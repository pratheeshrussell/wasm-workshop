import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 8080;

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".wasm": "application/wasm",
  ".wat": "text/plain; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".map": "application/json; charset=utf-8",
  ".css": "text/css; charset=utf-8",
};

const server = http.createServer((req, res) => {
  // CRITICAL FOR SHARED WASM MEMORY (`SharedArrayBuffer`):
  // Browsers require Cross-Origin Isolation headers to enable shared WebAssembly.Memory
  res.setHeader("Cross-Origin-Opener-Policy", "same-origin");
  res.setHeader("Cross-Origin-Embedder-Policy", "require-corp");
  res.setHeader("Cross-Origin-Resource-Policy", "same-origin");
  res.setHeader("Cache-Control", "no-store");

  let reqPath = req.url.split("?")[0];
  if (reqPath === "/") {
    reqPath = "/index.html";
  }

  const filePath = path.join(__dirname, path.normalize(reqPath));
  if (!filePath.startsWith(__dirname)) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }

  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404, { "Content-Type": "text/plain" });
      res.end(`Not found: ${reqPath}`);
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || "application/octet-stream";
    res.writeHead(200, { "Content-Type": contentType });
    res.end(data);
  });
});

server.listen(PORT, () => {
  console.log("==================================================================");
  console.log(`🚀 Lab 03 Server running at: http://localhost:${PORT}`);
  console.log("✅ Cross-Origin Isolation headers enabled (COOP + COEP):");
  console.log("   - Cross-Origin-Opener-Policy: same-origin");
  console.log("   - Cross-Origin-Embedder-Policy: require-corp");
  console.log("   (Required by browsers for SharedArrayBuffer & Shared Wasm Memory)");
  console.log("==================================================================");
});
