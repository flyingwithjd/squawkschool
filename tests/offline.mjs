// A visited lesson, and the rest of its unit, reopen offline. Online, the network always wins, and a
// new release discards the previous release's cache.
import assert from "node:assert/strict";
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { diagramTest } from "./viz-driver.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const first = fs.readFileSync(path.join(root, "build.txt"), "utf8").trim();
const second = first === "0123456789" ? "9876543210" : "0123456789";
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".webp": "image/webp", ".png": "image/png", ".woff2": "font/woff2", ".txt": "text/plain" };
let build = first, down = false;
const server = http.createServer((req, res) => {
  if (down) return req.socket.destroy();
  let file = path.join(root, decodeURIComponent(new URL(req.url, "http://x").pathname));
  try { if (fs.statSync(file).isDirectory()) file = path.join(file, "index.html"); } catch { res.writeHead(404); return res.end(); }
  const ext = path.extname(file);
  let body = fs.readFileSync(file);
  if (build !== first && /\.(html|js|css|txt)$/.test(ext)) body = body.toString().replaceAll(first, build);
  res.writeHead(200, { "content-type": types[ext] || "application/octet-stream", "cache-control": "max-age=600" });
  res.end(body);
});
await new Promise(r => server.listen(0, "127.0.0.1", r));
const base = "http://127.0.0.1:" + server.address().port;

try {
  await diagramTest(async ({ p }) => {
    build = first; down = false;
    await p.addInitScript(() => localStorage.setItem("sqs.offline", "1"));
    const names = () => p.evaluate(async () => (await caches.keys()).filter(n => n.startsWith("sqs-course-")));
    const cached = part => p.evaluate(async part => {
      for (const n of await caches.keys()) if ((await (await caches.open(n)).keys()).some(k => k.url.includes(part))) return true;
      return false;
    }, part);
    const until = async (fn, arg) => {
      for (let i = 0; i < 100; i++) { if (await fn(arg)) return; await p.waitForTimeout(200); }
      assert.fail("Timed out waiting for " + (arg || fn));
    };
    const lesson = () => p.locator("[data-viz=loadfactor] figure").waitFor({ timeout: 15000 });

    await p.goto(base + "/lesson/gl3/load/");
    await lesson();
    await until(cached, "/js/viz/loadfactor.js");
    await until(cached, "/css/learn.css");
    await until(cached, "/__shell");
    assert.deepEqual(await names(), ["sqs-course-" + first]);

    // The rest of the unit arrives while idle.
    for (const part of ["/js/viz/leftturn.js", "/js/viz/models-air.js", "/data/questions/gl3.js", "/vendor/three/"]) await until(cached, part);

    down = true;
    await p.reload();
    await lesson();
    await p.goto(base + "/lesson/gl3/drag/");
    await p.locator("[data-viz=dragcurve] figure").waitFor({ timeout: 15000 });
    await p.locator(".switch-lesson-view button").nth(1).click();
    await p.locator("[data-viz=experiment] .expt-chart").waitFor();
    down = false;

    // A release while the cache is warm: the next visit gets the new files.
    build = second;
    await p.goto(base + "/lesson/gl3/load/");
    await lesson();
    assert.equal(await p.locator('meta[name="build"]').getAttribute("content"), second);
    await until(async () => (await names()).join() === "sqs-course-" + second);
    await until(cached, "/js/viz/loadfactor.js?v=" + second);
    assert.equal(await cached("?v=" + first), false);

    // Other activities stay outside the worker's handling.
    await p.goto(base + "/landing/");
    assert.equal(await cached("/landing/"), false);
  }, { widths: "390" });
} finally {
  server.closeAllConnections();
  server.close();
}
