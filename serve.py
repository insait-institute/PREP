"""Local preview with byte ranges, which browsers need to play and seek video. Usage: serve.py [PORT] [ADDRESS]."""
import os
import re
import sys
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer


class Handler(SimpleHTTPRequestHandler):
    def send_head(self):
        m = re.fullmatch(r"bytes=(\d*)-(\d*)", self.headers.get("Range", ""))
        path = self.translate_path(self.path)
        if not m or not os.path.isfile(path):
            return super().send_head()
        size = os.path.getsize(path)
        a, b = m.groups()
        start = int(a) if a else size - int(b)
        end = min(int(b), size - 1) if a and b else size - 1
        if not 0 <= start <= end:
            self.send_error(416)
            return None
        self.send_response(206)
        self.send_header("Content-Type", self.guess_type(path))
        self.send_header("Content-Range", f"bytes {start}-{end}/{size}")
        self.send_header("Content-Length", str(end - start + 1))
        self.send_header("Accept-Ranges", "bytes")
        self.end_headers()
        self.left = end - start + 1
        f = open(path, "rb")
        f.seek(start)
        return f

    def copyfile(self, source, out):
        left = getattr(self, "left", None)
        if left is None:
            return super().copyfile(source, out)
        while left:
            chunk = source.read(min(65536, left))
            out.write(chunk)
            left -= len(chunk)
        self.left = None


os.chdir(os.path.dirname(os.path.abspath(__file__)))
port, addr = int(sys.argv[1]) if len(sys.argv) > 1 else 8000, sys.argv[2] if len(sys.argv) > 2 else "127.0.0.1"
ThreadingHTTPServer((addr, port), Handler).serve_forever()
