"""Chromium regression for creative review and illustrative seat pricing."""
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
            page.goto(f"http://127.0.0.1:{server.server_port}/relay/")
            expect(page.locator("#status")).to_have_text("In review")
            expect(page.locator("#version-title")).to_have_text("Alpine / Poster 03")
            expect(page.locator("#cost")).to_have_text("$60 / month")
            page.locator("#cycle").select_option("12")
            expect(page.locator("#terms")).to_have_text("$576 billed annually · Save $144 per year")
            assert page.evaluate("Array.from({length:100},(_,i)=>i+1).every(n=>price(n,12)===12*n && price(n,15)===15*n)")
            assert page.evaluate("[0,101,2.2,-1,NaN].every(n=>price(n,15)===null) && price(4,99)===null")
            for value in ("0", "101", "2.5", ""):
                page.locator("#seats").fill(value)
                expect(page.locator("#cost")).to_have_text("Enter 1–100 whole seats")
            page.locator("#seats").fill("4")
            page.locator("#rev").click()
            expect(page.locator("#feedback")).to_contain_text("Add an actionable revision note")
            expect(page.locator("#status")).to_have_text("In review")
            page.locator('[data-version="1"]').click()
            expect(page.locator("#poster svg")).to_have_attribute("aria-label", "Alpine poster version 1 with layered mountain peaks and orange sun")
            page.locator("#note").fill("<img src=x onerror=alert(1)> Increase footer margin.")
            page.locator("#rev").click()
            expect(page.locator("#status")).to_have_text("Edits requested")
            expect(page.locator("#ok")).to_be_disabled()
            expect(page.locator("#project-status")).to_have_text("In review")
            expect(page.locator("#comments img")).to_have_count(0)
            page.locator('[data-version="2"]').click()
            expect(page.locator("#status")).to_have_text("In review")
            page.locator("#note").fill("Improve contrast.")
            page.locator("#rev").click()
            page.locator('[data-version="3"]').click()
            expect(page.locator("#status")).to_have_text("In review")
            page.locator("#note").fill("Ready for production.")
            page.locator("#ok").click()
            expect(page.locator("#status")).to_have_text("Approved")
            expect(page.locator("#project-status")).to_have_text("Approved")
            expect(page.locator("#events tr")).to_have_count(3)
            with page.expect_download() as download:
                page.locator("#export").click()
            records = json.loads(download.value.path().read_text())
            assert [r["version"] for r in records] == [1, 2, 3]
            assert [r["decision"] for r in records] == ["Edits requested", "Edits requested", "Approved"]
            assert records[2]["comment"] == "Ready for production."
            assert all(r["timestamp"] for r in records)
            page.locator('[data-version="1"]').click()
            expect(page.locator("#status")).to_have_text("Edits requested")
            expect(page.locator("#project-status")).to_have_text("Approved")
            page.locator('[data-version="3"]').click()
            page.evaluate("scrollTo(0,0)")
            page.screenshot(path=str(evidence / "relay-desktop.png"), full_page=True)
            for width in (768, 390):
                page.set_viewport_size({"width": width, "height": 844})
                assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), f"Overflow at {width}px"
            page.screenshot(path=str(evidence / "relay-mobile.png"), full_page=True)
            page.locator("#reset").click()
            expect(page.locator("#status")).to_have_text("In review")
            expect(page.locator("#export")).to_be_disabled()
            expect(page.locator("#events tr")).to_have_count(0)
            page.locator("#ok").click()
            page.reload()
            expect(page.locator("#status")).to_have_text("In review")
            assert not errors, errors
            assert not writes, writes
            browser.close()
        print("Relay: version switching, review transitions, required notes, safe rendering, JSON export, 200 valid pricing cases, invalid inputs, responsive layout and session reset passed.")
    finally:
        server.shutdown()
        server.server_close()

if __name__ == "__main__":
    main()
