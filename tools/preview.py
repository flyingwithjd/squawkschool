"""Serve local edits with fresh module URLs, leaving release files untouched."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from io import BytesIO
from pathlib import Path
from secrets import token_hex
from urllib.parse import urlsplit
import re
import sys

ROOT = Path(__file__).resolve().parents[1]
BUILD = token_hex(5).encode()
STAMP = re.compile(rb'(?<=\?v=)[0-9a-f]{10}\b|(?<=<meta name="build" content=")[0-9a-f]{10}(?=")')


class Preview(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def send_head(self):
        file = Path(self.translate_path(self.path))
        if urlsplit(self.path).path.endswith("/"):
            file /= "index.html"
        if file.suffix not in {".html", ".js", ".css"} or not file.is_file():
            return super().send_head()

        # Keep preload links, dynamic imports and entry points in sync. An
        # earlier release may still be cached at the same localhost port.
        body = STAMP.sub(BUILD, file.read_bytes())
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
