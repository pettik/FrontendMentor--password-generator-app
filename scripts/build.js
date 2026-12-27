import { copyFile, mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
// Copy only the app's public files, independent of other files in the workspace.
const files = [
  "index.html", "styles.css", "script.js", "password-generator.js",
  "assets/fonts/static/JetBrainsMono-Bold.ttf", "assets/fonts/README.txt",
  "assets/images/favicon-32x32.png", "assets/images/icon-arrow-right.svg",
  "assets/images/icon-check.svg", "assets/images/icon-copy.svg",
];

for (const file of files) {
  const destination = join(root, "dist", file);
  await mkdir(dirname(destination), { recursive: true });
  await copyFile(join(root, file), destination);
}

console.log(`Built ${files.length} public files in dist/. Ready for static hosting.`);
