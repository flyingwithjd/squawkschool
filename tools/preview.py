"""Serve local edits with fresh module URLs, leaving release files untouched."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from io import BytesIO
from pathlib import Path
from secrets import token_hex
from urllib.parse import urlsplit
import json
import subprocess
import re
import sys

ROOT = Path(__file__).resolve().parents[1]
BUILD = token_hex(5).encode()
STAMP = re.compile(rb'(?<=\?v=)[0-9a-f]{10}\b|(?<=<meta name="build" content=")[0-9a-f]{10}(?=")')


# Use exactly the routes the static release will contain. A typo in a
# script or image URL should still produce a real 404.
ROUTES = set(json.loads(subprocess.check_output([
    "node", "--input-type=module", "-e",
    "import {coursePaths} from './tools/course-paths.mjs'; console.log(JSON.stringify([...await coursePaths()]))"
], cwd=ROOT)))


class Preview(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def send_head(self):
        file = Path(self.translate_path(self.path))
        path = urlsplit(self.path).path
        if path.removesuffix("/index.html").rstrip("/") in ROUTES:
            file = ROOT / "index.html"
        elif path.endswith("/"):
            file /= "index.html"
        if path == "/build.txt":
            return self.send_preview(file, BUILD + b"\n")
        if file.suffix not in {".html", ".js", ".css"} or not file.is_file():
            return super().send_head()

        # Keep preload links, dynamic imports and entry points in sync. An
        # earlier release may still be cached at the same localhost port.
        return self.send_preview(file, STAMP.sub(BUILD, file.read_bytes()))

    def send_preview(self, file, body):
        self.send_response(200)
        self.send_header("Content-Type", self.guess_type(str(file)))
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        return BytesIO(body)


if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8765
    with ThreadingHTTPServer(("127.0.0.1", port), Preview) as server:
        print(f"Preview http://127.0.0.1:{server.server_port}/  build {BUILD.decode()}", flush=True)
        server.serve_forever()
