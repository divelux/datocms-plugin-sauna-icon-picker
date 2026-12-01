# Takes docs/preview.png (real IconPicker, preview harness) and docs/cover-1200x800.png. One headless Chromium, closed at the end.
import http.server, os, socketserver, threading
from functools import partial
from playwright.sync_api import sync_playwright

here = os.path.dirname(os.path.abspath(__file__))
root = os.path.dirname(here)
handler = partial(http.server.SimpleHTTPRequestHandler, directory=root)
http.server.SimpleHTTPRequestHandler.log_message = lambda *a: None
srv = socketserver.TCPServer(('127.0.0.1', 0), handler)
port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page(viewport={'width': 610, 'height': 420}, device_scale_factor=2)
    pg.goto(f'http://127.0.0.1:{port}/.preview-build/index.html')
    pg.wait_for_selector('[role=option]')
    pg.locator('.frame').screenshot(path=os.path.join(root, 'docs/preview.png'))
    pg2 = b.new_page(viewport={'width': 1200, 'height': 800}, device_scale_factor=1)
    pg2.goto(f'http://127.0.0.1:{port}/preview/cover/cover.html')
    pg2.wait_for_timeout(500)
    pg2.screenshot(path=os.path.join(root, 'docs/cover-1200x800.png'))
    b.close()
srv.shutdown()
print('ok')
