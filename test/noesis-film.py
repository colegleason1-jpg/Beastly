"""Check that the closing plate, the MP4 and the pocket page carry the same world."""
from pathlib import Path
import os

from playwright.sync_api import expect, sync_playwright

root = Path(os.getenv("SHOT_DIR", "dist"))
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM', '/usr/bin/chromium'))
    expected = (root/'Noesis-linked.bin').read_bytes()
    for source in ['Noesis-garden.png','Noesis.mp4','Noesis-Dawn156.html']:
        p = browser.new_page(offline=True,reduced_motion='reduce')
        p.set_default_timeout(45000)
        f = root/source
        page = f if f.suffix=='.html' else Path('dist/Binah.html')
        p.set_content(page.read_text())
        if f!=page:
            p.locator('#file').set_input_files(f)
        expect(p.locator('#day')).to_have_text('156',timeout=45000)
        p.locator('#keep').click()
        with p.expect_download() as event:
            p.get_by_role('link',name='Seed',exact=True).click()
        assert event.value.path().read_bytes()==expected
        p.close()
        print('Recovered the same 144 bytes from', source,flush=True)
    browser.close()
