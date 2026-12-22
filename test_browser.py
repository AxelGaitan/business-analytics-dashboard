"""Exercise the deployed static dashboard in Chromium without mocking the model."""
import csv
import io
import tempfile
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parent
EVIDENCE = ROOT / "evidence"

def main():
    server = ThreadingHTTPServer(("127.0.0.1", 0),
        partial(SimpleHTTPRequestHandler, directory=str(ROOT / "dist")))
    Thread(target=server.serve_forever, daemon=True).start()
    try:
        EVIDENCE.mkdir(exist_ok=True)
        with sync_playwright() as p:
            browser = p.chromium.launch()
            page = browser.new_page(viewport={"width": 1440, "height": 1000}, accept_downloads=True)
            errors = []
            page.on("pageerror", lambda error: errors.append(str(error)))
            page.goto(f"http://127.0.0.1:{server.server_port}/")
            expect(page.locator("#cards article").first).to_contain_text("$1,834,448")
            expect(page.locator("#rows tr")).to_have_count(4)
            page.screenshot(path=str(EVIDENCE / "desktop.png"), full_page=True)
            for period in ("3", "6", "12"):
                page.locator("#period").select_option(period)
                for region in ("", "North", "South", "East", "West"):
                    page.locator("#region").select_option(region)
                    for channel in ("", "Online", "In-store"):
                        page.locator("#channel").select_option(channel)
                        for metric in ("sales", "profit"):
                            page.locator("#metric").select_option(metric)
                            expect(page.locator("#plot g")).to_have_count(int(period))
                            expect(page.locator("#rows tr")).to_have_count(4)
                            assert not any(x in page.locator("#cards").inner_text() for x in ("NaN", "undefined", "Infinity"))
            page.locator("#period").select_option("3")
            page.locator("#region").select_option("North")
            page.locator("#channel").select_option("Online")
            page.locator("#metric").select_option("profit")
            expect(page.locator("#trendTitle")).to_have_text("Monthly gross profit")
            page.locator("#plot g").first.focus()
            expect(page.locator("#hint")).to_contain_text("Oct")
            with page.expect_download() as download:
                page.locator("#csv").click()
            with tempfile.TemporaryDirectory() as tmp:
                path = Path(tmp) / "data.csv"
                download.value.save_as(path)
                rows = list(csv.DictReader(io.StringIO(path.read_text())))
                assert len(rows) == 24
                assert {r["Year"] for r in rows} == {"2024", "2025"}
                assert all(r["Region"] == "North" and r["Channel"] == "Online" for r in rows)
                assert all(int(r["Revenue USD"])-int(r["COGS USD"]) == int(r["Gross profit USD"]) for r in rows)
                total = sum(int(r["Revenue USD"]) for r in rows if r["Year"] == "2025")
                expect(page.locator("#cards article").first).to_contain_text(f"${total:,}")
            page.locator("#reset").click()
            expect(page.locator("#cards article").first).to_contain_text("$1,834,448")
            page.emulate_media(media="print")
            page.pdf(path=str(EVIDENCE / "annual-report.pdf"), prefer_css_page_size=True, print_background=True)
            page.emulate_media(media="screen")
            for width in (768, 390):
                page.set_viewport_size({"width": width, "height": 844})
                assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), f"Horizontal overflow at {width}px"
            page.screenshot(path=str(EVIDENCE / "mobile.png"), full_page=True)
            assert not errors, errors
            browser.close()
        print("90 real browser states, CSV, reset, chart focus, print and responsive widths verified")
    finally:
        server.shutdown()
        server.server_close()

if __name__ == "__main__":
    main()
