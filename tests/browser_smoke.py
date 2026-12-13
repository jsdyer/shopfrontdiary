"""Exercise the built starter at a project subpath in Chromium."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import gzip
import json
import shutil
import tempfile
import threading
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def main():
    screenshots = ROOT / "browser-checks"
    screenshots.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory() as temporary:
        shutil.copytree(ROOT / "dist", Path(temporary) / "example-tool")
        city = Path(temporary) / "licencestreets"
        (city / "data").mkdir(parents=True)
        (city / "config.json").write_text(json.dumps({"files":[["business-licences",2024,9999]]}))
        (city / "data/index.json").write_text(json.dumps({"streets":[["GRANVILLE ST","test",2]],"totals":{"2025":1,"2026":1}}))
        (city / "data/status.json").write_text(json.dumps({"checked_at":"2026-01-02T00:00:00Z"}))
        rows = [[2025, "608", "", "Example store", "Shop", "25-123", "Issued", 0],
                [2026, "608", "2", "Another shop", "Retail", "26-124", "Cancelled", 0]]
        (city / "data/test.bin").write_bytes(gzip.compress(json.dumps({"GRANVILLE ST":rows}).encode()))
        server = ThreadingHTTPServer(("127.0.0.1", 0), partial(QuietHandler, directory=temporary))
        threading.Thread(target=server.serve_forever, daemon=True).start()
        try:
            with sync_playwright() as p:
                browser = p.chromium.launch(executable_path=__import__("os").environ.get("CHROMIUM_PATH"))
                page = browser.new_page(viewport={"width": 1280, "height": 1000})
                errors = []
                page.on("pageerror", lambda error: errors.append(str(error)))
                page.goto(f"http://127.0.0.1:{server.server_port}/example-tool/")
                page.wait_for_function("document.querySelector('#metadata').textContent.includes('retrieved')")
                address_url = f"http://127.0.0.1:{server.server_port}/example-tool/?city=Halifax&address=48+Upper+Water&edition=1899%E2%80%931900#history"
                page.goto(address_url)
                page.locator('#timeline strong').wait_for()
                assert page.locator('#address').input_value() == 'Halifax · 48 Upper Water'
                assert 'No listing transcribed' in page.locator('#timeline tr').filter(has=page.locator('strong')).inner_text()
                page.goto(f"http://127.0.0.1:{server.server_port}/example-tool/")
                page.wait_for_function("document.querySelector('#metadata').textContent.includes('retrieved')")
                assert page.locator('link[rel=icon]').get_attribute('href') == './shop.svg'
                page.locator('#next').press('Enter')
                first = page.locator('#door').input_value()
                page.locator('#next').press('Enter')
                assert page.locator('#door').input_value() != first
                page.locator('#prev').press('Enter')
                assert page.locator('#door').input_value() == first
                page.locator('#prev').click()
                assert page.locator('#pairs tbody tr').count() > 1
                page.locator('#evidence').select_option('Printed vacancy')
                assert '100–102 Upper Water' in page.locator('#pairs').inner_text()
                assert page.locator('#pairs tbody tr').count() == 2
                page.locator('#compare-city').select_option('Vancouver')
                assert 'No addresses match' in page.locator('#pairs').inner_text()
                page.locator('#evidence').select_option('Both editions')
                assert '413 Hastings W' in page.locator('#pairs').inner_text()
                assert 'Printed page 751' in page.locator('#pairs').inner_text()
                page.locator('#earlier').select_option('1908')
                assert page.locator('#later').input_value() == '1909'
                page.locator('#search').fill('oyster')
                assert 'Rialto' in page.locator('#matches').inner_text()
                page.locator('#matches a[href="#history"]').click()
                assert '1899–1900' in page.locator('#timeline').inner_text()
                page.locator('#city').select_option('Vancouver')
                page.locator('#search').fill('608 Granville')
                assert 'Provincial Delicatessen' in page.locator('#timeline').inner_text()
                page.locator('#search').fill('<img src=x>')
                assert 'No matches' in page.locator('#matches').inner_text()
                page.screenshot(path=str(screenshots / "desktop.png"), full_page=True)
                page.set_viewport_size({"width": 320, "height": 844})
                assert page.evaluate("document.documentElement.scrollWidth <= window.innerWidth")
                page.screenshot(path=str(screenshots / "mobile.png"), full_page=True)
                assert not errors, errors
                for slug,city,address in [('370-main-winnipeg','Winnipeg','370 Main'),('156-notre-dame-montreal','Montréal','156 Notre Dame'),('48-king-east-toronto','Toronto','48 King East'),('413-hastings-west','Vancouver','413 Hastings W'),('608-granville','Vancouver','608 Granville'),('80-upper-water','Halifax','80 Upper Water')]:
                    page.goto(f'http://127.0.0.1:{server.server_port}/example-tool/{slug}.html')
                    page.locator('#timeline tbody tr').first.wait_for()
                    assert page.locator('link[rel=icon]').get_attribute('href') == './shop.svg'
                    assert page.locator('#door').input_value() == address
                    assert page.locator('#pairs tbody tr').count() == 1
                    assert page.locator('#pairs .column-name').first.is_visible()
                    assert page.locator('#search').input_value() == address
                    assert page.locator('#city').input_value() == city
                    assert page.locator('#compare-city').input_value() == city
                    assert page.locator('#address').input_value() == city + ' · ' + address
                    assert page.locator('.place-evidence li a').count() > 1
                    assert page.locator('link[rel="canonical"]').get_attribute('href') == 'https://coolcode.ca/shopfrontdiary/' + slug + '.html'
                    assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth')
                assert page.locator('#hat-story').evaluate('d=>d.open')
                assert page.locator('#hat-story li').count() == 5
                page.get_by_text('Follow number 90').click()
                page.locator('#timeline').get_by_text('G J Heisler & Co').wait_for()
                assert 'W Cunningham' in page.locator('#timeline').inner_text()
                assert page.locator('#hat-story').evaluate('d=>d.open')
                page.locator('#search').fill('Hiseler')
                assert page.locator('#matches tbody tr').count() == 2
                page.locator('#compare-city').select_option('Winnipeg')
                page.locator('#door').select_option('370 Main')
                page.locator('#pairs td a').first.click()
                page.locator('#timeline tbody tr').first.wait_for()
                assert page.locator('#address').input_value() == 'Winnipeg · 370 Main'
                assert 'Boyd' in page.locator('#timeline').inner_text()
                assert not errors, errors
                page.locator('nav a[href="#licences"]').click()
                page.locator("#historic-door").select_option("608 Granville")
                page.locator("#modern-rows td").first.wait_for()
                assert "Provincial Delicatessen" in page.locator("#earlier-shops").inner_text()
                assert "Another shop" in page.locator("#modern-rows").inner_text()
                assert page.locator("#modern-rows tbody tr").count() == 2
                page.locator("#year-strip button").first.click()
                assert page.locator("#modern-rows tbody tr").count() == 1
                page.locator("#issued").check()
                page.locator("#year-strip button").last.click()
                assert "No recorded licences" in page.locator("#modern-rows").inner_text()
                page.locator("#historic-door").select_option("612 Granville")
                assert "0 licence rows" in page.locator("#modern-status").inner_text()
                page.locator("#modern-number").fill('608')
                page.locator("#modern-lookup button").first.click()
                assert "Your comparison" in page.locator("#compare-note").inner_text()
                assert page.locator("#modern-rows tbody tr").count() == 2
                assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
                page.screenshot(path=str(screenshots/"licences.png"),full_page=True)
                page.locator('#licences a[href="#street-comparison"]').click()
                page.locator('#street-comparison').wait_for()
                assert not errors,errors
                browser.close()
            print("Browser checks passed: project subpath, filters, records and mobile layout")
        finally:
            server.shutdown()


if __name__ == "__main__":
    main()
