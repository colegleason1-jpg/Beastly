"""Draw a pond in Athanor. Read its music back with no HTML or image metadata."""
from pathlib import Path
import os
import tempfile
from playwright.sync_api import sync_playwright, expect

with sync_playwright() as pw, tempfile.TemporaryDirectory() as folder:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM", "/usr/bin/chromium"))
    p = browser.new_page(viewport={"width": 390, "height": 844}, has_touch=True, reduced_motion="reduce")
    errors = []
    p.on("pageerror", lambda error: errors.append(str(error)))
    p.set_default_timeout(20000)
    expect.set_options(timeout=16000)
    p.goto(os.getenv("TEST_URL", "http://127.0.0.1:3000/"))
    get = p.frame_locator("#stage iframe").locator

    def save(page, selector):
        with page.expect_download() as pending:
            page.click(selector)
        return pending.value.path().read_bytes()

    def launch(name):
        p.locator('nav a[href="#forge"]').click()
        p.get_by_role("button", name="Play " + name, exact=True).tap()

    launch("Nereid")
    expect(get("#stats")).to_have_text("8 koi · 9 threads")
    p.click("#expand")
    get("#print").tap()
    expect(get("#delay")).to_have_value("3")
    get("#delay").press("ArrowRight")
    expect(get("#ticks")).to_have_text("4 ticks")
    get("#undo").tap()
    expect(get("#delay")).to_have_value("3")
    get("#print").tap()
    box = get("#pond").bounding_box()
    x, y, w, h = (box[k] for k in ("x", "y", "width", "height"))
    p.mouse.move(x + w*.5, y + h*.85)
    p.mouse.down()
    p.mouse.move(x + w*.5, y + h*.15, steps=6)
    p.mouse.up()
    expect(get("#stats")).to_contain_text("2 threads")
    expect(get("#hint")).to_contain_text("Your loop")
    get("#sound").tap()
    expect(get("#sound")).to_have_attribute("aria-pressed", "true")
    get("#run").tap()
    get("#keep").tap()
    pond = Path(folder)/"pond.png"
    pond.write_bytes(save(p, "#save-print"))
    mid = save(p, "#save-midi")
    p.click("#save-pond")
    expect(get("#stats")).to_contain_text("2 threads")
    html = save(p, "#download")
    p.get_by_role("button", name="Checks", exact=True).click()
    p.click("#launch")
    expect(p.locator("#result")).to_contain_text("Passed · 6 steps")
    p.get_by_role("button", name="Preview", exact=True).click()
    p.click("#launch")
    get("#keep").click()
    p.click("#to-city")
    expect(get("#stats")).to_contain_text("2 bridges")
    get("#cut").click()
    expect(get("#stats")).to_contain_text("1 bridge")
    get("#rose").click()
    get("#art").set_input_files(pond)
    expect(get("#stats")).to_contain_text("2 bridges")
    get("#keep").click()
    assert save(p, "#save-midi") == mid
    rose = Path(folder)/"Rose.svg"
    rose.write_bytes(save(p, "#save-rose"))
    p.click("#to-pond")
    expect(get("#stats")).to_contain_text("2 threads")
    get("#keep").click()
    p.click("#to-vesper")
    expect(get("#count")).to_have_text("2 threads")
    get("#save").click()
    assert save(p, "#save-midi") == mid
    p.click("#to-pond")
    expect(get("#stats")).to_contain_text("2 threads")
    launch("Physis")
    get("#keep").click()
    tree = save(p, "#save-midi")
    p.click("#to-pond")
    expect(get("#stats")).to_contain_text("10 threads")
    get("#keep").click()
    assert save(p, "#save-midi") == tree
    print("Gesture, forks, checks and identical MIDI across all four instruments passed.", flush=True)

    offline = browser.new_page(viewport={"width": 390, "height": 815}, reduced_motion="reduce")
    offline.on("pageerror", lambda error: errors.append(str(error)))
    offline.set_content(html.decode())
    offline.click("#print")
    screen = Path(folder)/"capture.png"
    offline.screenshot(path=screen)
    offline.click("#print")
    unrelated = Path(folder)/"live.png"
    offline.screenshot(path=unrelated)
    offline.locator("#art").set_input_files(unrelated)
    expect(offline.locator("#hint")).to_contain_text("No score found")
    expect(offline.locator("#stats")).to_contain_text("2 threads")
    # Opaque cut through the upper rim including the start bell.
    assert offline.evaluate("""() => {
        const c=picture(1200).getContext('2d')
        c.fillStyle='#faf1df'
        c.fillRect(0,0,1200,115)
        const recovered=scanPrint(c.getImageData(0,0,1200,1200))
        return recovered?.repaired >= 20 &&
          String(midi(phrase(recovered.score)))===String(midi(phrase(score)))
    }""")
    for art in [screen, rose, pond]:
        offline.click("#print")
        offline.locator("#delay").press("ArrowRight")
        offline.locator("#art").set_input_files(art)
        expect(offline.locator("#hint")).to_contain_text("144 stones")
        offline.click("#keep")
        assert save(offline, "#midi") == mid
        offline.click("#close")
    offline.click("#keep")
    living = save(offline, "#html")
    offline.goto("about:blank")
    offline.set_content(living.decode())
    expect(offline.locator("#stats")).to_contain_text("2 threads")
    assert offline.locator("#from option").count() == 8
    # The optional film test uses an actual H.264 print from scripts/nereid.py.
    if os.getenv("NEREID_FILM"):
        p.click("#save-pond")
        expect(get("#stats")).to_contain_text("10 threads")
        get("#art").set_input_files(os.environ["NEREID_FILM"])
        expect(get("#hint")).to_contain_text("Found the score at")
        expect(get("#stats")).to_contain_text("9 threads")
        get("#keep").click()
        assert save(p, "#save-midi") == Path("dist/Nereid.mid").read_bytes()
        print("The supplied film yielded identical MIDI from video pixels.", flush=True)
    assert not errors, errors
    print("Original PNG, scaled screenshot, SVG, erased rim and offline copy passed.", flush=True)
    browser.close()
