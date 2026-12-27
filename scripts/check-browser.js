import { execFile } from "node:child_process";
import { once } from "node:events";
import { access, mkdir, mkdtemp, readFile, rm } from "node:fs/promises";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { servePublicFile } from "./server.js";

const run = promisify(execFile);
const root = fileURLToPath(new URL("../", import.meta.url));
const candidates = [
  process.env.BROWSER_PATH,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
].filter(Boolean);
let browser;
for (const candidate of candidates) {
  try { await access(candidate); browser = candidate; break; } catch { /* Try the next installed browser. */ }
}
if (!browser) throw new Error("Install Chrome or Edge, or set BROWSER_PATH to an installed Chromium browser.");

const index = await readFile(join(root, "index.html"), "utf8");
const harness = index
  .replace("<head>", '<head><script>window.browserErrors = []; window.addEventListener("error", (event) => window.browserErrors.push(event.message)); window.addEventListener("unhandledrejection", (event) => window.browserErrors.push(String(event.reason)));</script>')
  .replace("</body>", '<script type="module" src="/__tests__/browser-check.js"></script></body>');

const server = createServer(async (request, response) => {
  const url = new URL(request.url, "http://localhost");
  if (url.pathname === "/__tests__") {
    const width = Number(url.searchParams.get("width"));
    const height = Number(url.searchParams.get("height"));
    // A fixed-size iframe also tests phone widths below the browser's minimum window size.
    response.writeHead(200, { "Content-Type": "text/html; charset=utf-8" }).end(`<!doctype html>
      <html lang="en" style="background:#08070b"><head><title>Browser checks</title></head>
      <body style="margin:0"><iframe title="Password Generator" src="/__test_app__"
        style="display:block;border:0;width:${width}px;height:${height}px"></iframe></body></html>`);
  } else if (url.pathname === "/__test_app__") {
    response.writeHead(200, { "Content-Type": "text/html; charset=utf-8" }).end(harness);
  } else if (request.url === "/__tests__/browser-check.js") {
    response.writeHead(200, { "Content-Type": "text/javascript; charset=utf-8" })
      .end(await readFile(join(root, "tests/browser-check.js")));
  } else {
    await servePublicFile(request, response);
  }
});

const work = await mkdtemp(join(tmpdir(), "password-generator-browser-"));
const screenshots = join(root, "docs/screenshots");

try {
  await mkdir(screenshots, { recursive: true });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const address = `http://127.0.0.1:${server.address().port}/__tests__`;

  for (const [width, height, screenshot] of [
    [1440, 1024, "desktop.png"],
    [375, 812, "mobile.png"],
    [320, 740],
    [280, 720],
    [768, 1024],
  ]) {
    const args = [
      "--headless=new", "--disable-gpu", "--no-first-run", "--no-default-browser-check",
      "--disable-background-networking", "--hide-scrollbars", "--force-device-scale-factor=1",
      `--user-data-dir=${join(work, `profile-${width}`)}`,
      `--window-size=${width},${height}`, "--virtual-time-budget=8000", "--dump-dom",
      ...(screenshot ? [`--screenshot=${join(screenshots, screenshot)}`] : []), `${address}?width=${width}&height=${height}`,
    ];
    const { stdout } = await run(browser, args, { timeout: 45000, maxBuffer: 2 * 1024 * 1024, windowsHide: true });
    const encoded = stdout.match(/data-browser-report="([A-Za-z0-9+/=]+)"/)?.[1];
    if (!encoded) throw new Error(`Browser checks did not finish at ${width}px.`);
    const report = JSON.parse(Buffer.from(encoded, "base64").toString("utf8"));
    if (report.width !== width || report.height !== height) {
      throw new Error(`Expected ${width} x ${height} viewport, received ${report.width} x ${report.height}.`);
    }
    console.log(`${report.width} x ${report.height}: ${report.results.filter((result) => result.passed).length}/${report.results.length} browser checks passed`);
    for (const failure of report.results.filter((result) => !result.passed)) {
      console.error(`  ${failure.name}: ${failure.error}`);
    }
    if (!report.passed) process.exitCode = 1;
  }
  console.log("Screenshots: docs/screenshots/desktop.png and docs/screenshots/mobile.png");
} finally {
  server.closeAllConnections();
  await new Promise((done) => server.close(done));
  // Remove only the unique directory created by this run, inside the OS temp directory.
  if (dirname(resolve(work)) === resolve(tmpdir()) && basename(work).startsWith("password-generator-browser-")) {
    await rm(work, { recursive: true, force: true, maxRetries: 3, retryDelay: 200 });
  }
}
