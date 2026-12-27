import { createServer } from "node:http";
import { servePublicFile } from "./server.js";

const port = Number(process.env.PORT ?? 5173);
const server = createServer(servePublicFile);

server.on("error", (error) => {
  console.error(error.code === "EADDRINUSE"
    ? `Port ${port} is already in use. Set PORT to use another port.`
    : error.message);
  process.exitCode = 1;
});

server.listen(port, "127.0.0.1", () => {
  console.log(`Password Generator is running at http://localhost:${port}`);
});
