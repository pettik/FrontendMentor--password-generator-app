import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { once } from "node:events";
import { servePublicFile } from "../scripts/server.js";

test("the local server serves app files and keeps project internals private", async (context) => {
  const server = createServer(servePublicFile);
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  context.after(() => new Promise((resolve) => {
    server.closeAllConnections();
    server.close(resolve);
  }));
  const base = `http://127.0.0.1:${server.address().port}`;

  for (const [path, type] of [
    ["/", "text/html"],
    ["/styles.css", "text/css"],
    ["/script.js", "text/javascript"],
    ["/password-generator.js", "text/javascript"],
    ["/assets/images/icon-copy.svg", "image/svg+xml"],
    ["/assets/fonts/static/JetBrainsMono-Bold.ttf", "font/ttf"],
  ]) {
    const response = await fetch(`${base}${path}`);
    assert.equal(response.status, 200, path);
    assert.ok(response.headers.get("content-type").startsWith(type), path);
    assert.equal(response.headers.get("x-content-type-options"), "nosniff");
    assert.ok((await response.arrayBuffer()).byteLength > 0);
  }

  for (const path of ["/.git/config", "/package.json", "/README.md", "/tests/server.test.js", "/missing", "/assets/..%2f.git/config", "/assets/..%5cpackage.json", "/assets/%zz"]) {
    const response = await fetch(`${base}${path}`);
    assert.equal(response.status, 404, path);
    await response.body?.cancel();
  }

  const head = await fetch(base, { method: "HEAD" });
  assert.equal(head.status, 200);
  assert.equal(await head.text(), "");

  const post = await fetch(base, { method: "POST" });
  assert.equal(post.status, 405);
  assert.equal(post.headers.get("allow"), "GET, HEAD");
  await post.body?.cancel();
});
