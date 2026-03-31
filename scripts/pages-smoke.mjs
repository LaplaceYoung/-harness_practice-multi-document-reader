import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const siteDir = path.resolve(__dirname, "..", "site");
const port = 4317;

const MIME_TYPES = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
};

function resolveFilePath(urlPath) {
  const pathname = urlPath === "/" ? "/index.html" : urlPath;
  const normalized = path.normalize(path.join(siteDir, pathname));
  if (!normalized.startsWith(siteDir)) {
    return null;
  }
  return normalized;
}

const server = createServer(async (req, res) => {
  try {
    const filePath = resolveFilePath(req.url || "/");
    if (!filePath) {
      res.writeHead(403);
      res.end("Forbidden");
      return;
    }

    const info = await stat(filePath);
    if (!info.isFile()) {
      res.writeHead(404);
      res.end("Not Found");
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const payload = await readFile(filePath);
    res.writeHead(200, {
      "content-type": MIME_TYPES[ext] || "application/octet-stream",
    });
    res.end(payload);
  } catch {
    res.writeHead(404);
    res.end("Not Found");
  }
});

await new Promise((resolve) => {
  server.listen(port, "127.0.0.1", resolve);
});

try {
  const baseUrl = `http://127.0.0.1:${port}`;
  const home = await fetch(`${baseUrl}/`);
  if (!home.ok) {
    throw new Error(`Pages smoke failed: homepage returned ${home.status}`);
  }

  const html = await home.text();
  const requiredMarkers = [
    "A multi-document reader delivered through harness engineering.",
    "Reader Atelier",
    "./assets/anthropic-collaboration.png",
  ];

  for (const marker of requiredMarkers) {
    if (!html.includes(marker)) {
      throw new Error(`Pages smoke failed: missing marker "${marker}"`);
    }
  }

  const asset = await fetch(`${baseUrl}/assets/anthropic-collaboration.png`);
  if (!asset.ok) {
    throw new Error(`Pages smoke failed: asset returned ${asset.status}`);
  }

  console.log("Pages smoke: PASS");
} finally {
  server.close();
}
