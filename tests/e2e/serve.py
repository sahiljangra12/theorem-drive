"""Serve dist/ under /theorem-drive/ the way GitHub Pages does, including the 404 page."""
import functools, http.server, pathlib, sys, threading
R = pathlib.Path(__file__).parents[2]/"dist"
class H(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, ".js": "text/javascript", ".webmanifest": "application/manifest+json", ".woff2": "font/woff2"}
    def translate_path(self, p): p = p.split("?")[0].split("#")[0]; return super().translate_path(p[len("/theorem-drive"):] if p.startswith("/theorem-drive") else "/__none__")
    def send_error(self, code, *a, **k):
        if code == 404 and (R/"404.html").exists(): b = (R/"404.html").read_bytes(); self.send_response(404); self.send_header("Content-Type", "text/html"); self.send_header("Content-Length", str(len(b))); self.end_headers(); self.wfile.write(b)
        else: super().send_error(code, *a, **k)
    def log_message(self, *a): pass
def start(port=4173): s = http.server.ThreadingHTTPServer(("127.0.0.1", port), functools.partial(H, directory=str(R))); threading.Thread(target=s.serve_forever, daemon=True).start(); return f"http://127.0.0.1:{port}/theorem-drive"
if __name__ == "__main__": print(start(int(sys.argv[1]) if len(sys.argv) > 1 else 4173)); threading.Event().wait()
