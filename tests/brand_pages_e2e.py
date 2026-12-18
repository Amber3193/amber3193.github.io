"""Brand pages smoke test: mobile/tablet/desktop, zh/en, metadata and key routes."""
import functools, http.server, threading
from playwright.sync_api import sync_playwright
ROOT = __import__("os").path.dirname(__import__("os").path.dirname(__import__("os").path.abspath(__file__)))
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT))
threading.Thread(target=srv.serve_forever, daemon=True).start()
base = f"http://127.0.0.1:{srv.server_port}"
bad = []
with sync_playwright() as p:
    browser = p.chromium.launch()
    for path in ("/work/", "/services/"):
        for lang in ("zh", "en"):
            for width, height in ((390,844),(320,640),(1280,800)):
                page = browser.new_page(viewport={"width":width,"height":height}, locale="zh-CN" if lang=="zh" else "en-US")
                errors=[]
                page.route("https://**/*", lambda route: route.abort())
                page.on("pageerror", lambda e: errors.append(str(e)))
                page.goto(base + path + "?lang=" + lang, wait_until="networkidle")
                page.wait_for_timeout(100)
                page.wait_for_function("window.__AMBER_OBSERVABILITY__ === true")
                if page.locator('script[src*="observability.js"]').count() != 1: bad.append(f"{path} missing shared observability loader")
                overflow=page.evaluate("Math.max(document.documentElement.scrollWidth,document.body.scrollWidth)-innerWidth")
                if overflow > 0: bad.append(f"{path} {lang} {width}px horizontal overflow {overflow}")
                if not page.title(): bad.append(f"{path} missing title")
                if page.locator("h1").count()!=1: bad.append(f"{path} expected one h1")
                if not page.locator('a[href^="/services/"], a[href^="mailto:"]').count(): bad.append(f"{path} missing next-step link")
                if errors: bad.append(f"{path} {lang} JS errors: {errors[:2]}")
                page.close()
    cfg = __import__("urllib.request", fromlist=["urlopen"]).urlopen(base + "/assets/observability.js").read().decode()
    for required in ("autocapture: false", "capture_pageview: true", "capture_pageleave: true", "web_vitals: true", "disable_session_recording: true", "sendDefaultPii: false", "beforeBreadcrumb", "[redacted]"):
        if required not in cfg: bad.append(f"observability privacy/config missing {required}")
    browser.close()
srv.shutdown()
if bad:
    print("\n".join("FAIL "+x for x in bad)); raise SystemExit(1)
print("Brand pages passed: /work/ and /services/, zh/en, 390/320/1280px.")
