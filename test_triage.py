"""Real Chromium regression for local ticket routing and human review."""
import json
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parent

def main():
    server = ThreadingHTTPServer(("127.0.0.1", 0), partial(SimpleHTTPRequestHandler, directory=str(ROOT / "dist")))
    Thread(target=server.serve_forever, daemon=True).start()
    evidence = ROOT / "evidence"
    evidence.mkdir(exist_ok=True)
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch()
            page = browser.new_page(viewport={"width": 1440, "height": 1000}, accept_downloads=True)
            errors, writes = [], []
            page.on("pageerror", lambda e: errors.append(str(e)))
            page.on("request", lambda r: writes.append(r.url) if r.method not in ("GET", "HEAD") else None)
            page.goto(f"http://127.0.0.1:{server.server_port}/triage/")
            expect(page.locator("#save")).to_be_disabled()
            for i, queue in enumerate(("Billing", "Shipping", "Access", "Manual", "Manual")):
                page.locator("#sample").select_option(index=i)
                page.locator("#run").click()
                expect(page.locator("#result")).to_have_text(queue)
                expect(page.locator("#route")).to_have_value(queue)
            for text, queue in (("INVOICE", "Billing"), ("Late parcel", "Shipping"), ("locked", "Access"), ("login invoice", "Manual"), ("hello", "Manual")):
                page.locator("#msg").fill(text)
                page.locator("#run").click()
                expect(page.locator("#result")).to_have_text(queue)
            page.locator("#msg").fill(" ")
            page.locator("#run").click()
            expect(page.locator("#save")).to_be_disabled()
            page.locator("#sample").select_option(index=0)
            page.locator("#run").click()
            page.locator("#route").select_option("Manual")
            page.locator("#reply").fill("")
            page.locator("#save").click()
            expect(page.locator("#count")).to_have_text("0")
            page.locator("#reply").fill("Please clarify the payment issue.")
            page.locator("#save").click()
            expect(page.locator("#count")).to_have_text("1")
            expect(page.locator("#manual")).to_have_text("1")
            expect(page.locator("#overrides")).to_have_text("1")
            expect(page.locator("#save")).to_be_disabled()
            page.locator("#msg").fill("<img src=x onerror=alert(1)> tracking")
            page.locator("#run").click()
            expect(page.locator("#result")).to_have_text("Shipping")
            page.locator("#save").click()
            expect(page.locator("#log tr")).to_have_count(2)
            expect(page.locator("#log img")).to_have_count(0)
            with page.expect_download() as download:
                page.locator("#download").click()
            records = json.loads(download.value.path().read_text())
            assert len(records) == 2
            assert records[0]["suggestion"] == "Billing"
            assert records[0]["queue"] == "Manual"
            assert records[0]["reply"] == "Please clarify the payment issue."
            assert records[1]["queue"] == "Shipping"
            assert all(r["reviewed"] for r in records)
            page.locator("#sample").select_option(index=2)
            page.locator("#run").click()
            page.screenshot(path=str(evidence / "triage-desktop.png"), full_page=True)
            page.locator("#msg").fill("new request")
            expect(page.locator("#save")).to_be_disabled()
            for width in (768, 390):
                page.set_viewport_size({"width": width, "height": 844})
                assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), f"Overflow at {width}px"
            page.screenshot(path=str(evidence / "triage-mobile.png"), full_page=True)
            page.locator("#clear").click()
            expect(page.locator("#count")).to_have_text("0")
            expect(page.locator("#download")).to_be_disabled()
            page.locator("#sample").select_option(index=1)
            page.locator("#run").click()
            page.locator("#save").click()
            page.reload()
            expect(page.locator("#count")).to_have_text("0")
            assert not errors, errors
            assert not writes, writes
            browser.close()
        print("Triage Desk: five sample routes, five extra classification cases, blank input, override, edited reply, safe text rendering, JSON export, invalidation, responsive layout, clear and volatile history passed.")
    finally:
        server.shutdown()
        server.server_close()

if __name__ == "__main__":
    main()
