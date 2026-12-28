"""Close an audible tree-to-pond-to-tree loop on a phone-sized screen."""
from pathlib import Path
import os
import tempfile
from playwright.sync_api import sync_playwright, expect

with sync_playwright() as pw, tempfile.TemporaryDirectory() as folder:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM", "/usr/bin/chromium"))
    p = browser.new_page(viewport={"width": 390, "height": 844}, has_touch=True, reduced_motion="reduce")
    errors = []
    p.on("pageerror", lambda e: errors.append(str(e)))
    p.set_default_timeout(24000)
    expect.set_options(timeout=20000)
    p.goto(os.getenv("TEST_URL", "http://127.0.0.1:3000/"))
    get = p.frame_locator("#stage iframe").locator

    def save(page, selector):
        with page.expect_download() as event:
            page.click(selector)
        return event.value.path().read_bytes()

    for width in [320, 390, 480, 610, 720, 960, 1024, 1440, 390]:
        p.set_viewport_size({"width": width, "height": 844})
        assert p.evaluate("""()=>document.body.scrollWidth<=innerWidth &&
             document.querySelector('.shortcuts').getBoundingClientRect().right<=innerWidth"""), width
    p.get_by_role("button", name="Play Orpheus", exact=True).tap()
    expect(get("#era")).to_have_text("Season 1  ›")
    p.click("#expand")
    get("#edit").tap()
    expect(get("#finding")).to_contain_text("Season 77 comes back at 98")
    get("#atlas").tap()
    expect(get("#visit")).to_have_text("Plant season 77")
    get("#back").tap()
    get("#third").tap()
    expect(get("#new")).to_contain_text("18 seasons")
    expect(get("#finding")).to_contain_text("stay separate")
    get("#sixth").tap()
    expect(get("#finding")).to_contain_text("agree from season 2")
    get("#more").tap()
    expect(get("#page")).to_contain_text("13–24")
    get("#prev").tap()
    get("#revert").tap()
    get('[aria-label="D5 step 3"]').tap()
    expect(get("#new")).to_contain_text("18 seasons")
    get("#jump").tap()
    expect(get("#era")).to_contain_text("Season 13")
    get("#undo").tap()
    expect(get("#era")).to_contain_text("Season 1")
    box = get("#sky").bounding_box()
    for j, (x,y) in enumerate([(.5,.8),(.3,.6),(.55,.48),(.25,.4),(.5,.2)]):
        p.mouse.move(box["x"]+box["width"]*x,box["y"]+box["height"]*y)
        if not j:
            p.mouse.down()
    p.mouse.up()
    expect(get("#hint")).to_contain_text("Your stroke")
    get("#undo").tap()
    get("#sound").tap()
    expect(get("#sound")).to_have_attribute("aria-pressed", "true")
    get("#play").tap()
    get("#keep").tap()
    ring = Path(folder)/"ring.png"
    ring.write_bytes(save(p,"#save-print"))
    cycle = Path(folder)/"cycle.png"
    cycle.write_bytes(save(p,"#save-map"))
    parent = save(p,"#save-midi")
    child = save(p,"#save-child")
    assert parent == Path("dist/Orpheus.mid").read_bytes()
    assert child == Path("dist/Orpheus-child.mid").read_bytes() and child != parent
    p.click("#save-orchard")
    expect(get("#era")).to_contain_text("Season 1")
    source=save(p,"#download").decode()
    p.get_by_role("button", name="Checks", exact=True).click()
    p.click("#launch")
    expect(p.locator("#result")).to_contain_text("Passed · 9 steps")
    p.get_by_role("button", name="Preview", exact=True).click()
    p.click("#launch")
    get("#next").click()
    get("#keep").click()
    assert save(p,"#save-midi")==child
    print("Gesture, audible preview, intervention, jump, undo, checks and matching child passed.", flush=True)
    p.click("#to-pond")
    expect(get("#stats")).to_contain_text("10 threads")
    get("#art").set_input_files(ring)
    expect(get("#hint")).to_contain_text("144 stones")
    get("#keep").click()
    p.click("#to-grove")
    expect(get("#era")).to_be_visible()
    get("#keep").click()
    assert save(p,"#save-midi")==child
    p.click("#to-physis")
    expect(get("#generation")).to_be_visible()
    expect(get("#generation")).to_contain_text("Generation 1")
    get("#keep").click()
    inherited=save(p,"#save-midi")
    p.click("#to-grove")
    expect(get("#era")).to_be_visible()
    get("#art").set_input_files(ring)
    expect(get("#hint")).to_contain_text("Both rings agree")
    get("#keep").click()
    assert save(p,"#save-midi")==parent
    p.click("#to-physis")
    expect(get("#generation")).to_be_visible()
    get("#keep").click()
    assert save(p,"#save-midi")!=inherited
    print("Physis, Nereid and both generations of the same picture passed.", flush=True)

    off=browser.new_page(viewport={"width":360,"height":695},reduced_motion="reduce")
    off.on("pageerror", lambda e: errors.append(str(e)))
    off.set_content(source)
    off.click("#next")
    off.click("#keep")
    assert save(off,"#heard")==child
    standalone=save(off,"#html")
    off.goto("about:blank")
    off.set_content(standalone.decode())
    expect(off.locator("#era")).to_contain_text("Season 2")
    off.locator("#art").set_input_files(ring)
    expect(off.locator("#hint")).to_contain_text("Both rings agree")
    off.click("#next")
    off.locator("#art").set_input_files(cycle)
    expect(off.locator("#hint")).to_contain_text("Both rings agree")
    off.click("#edit")
    expect(off.locator("#finding")).to_contain_text("Season 1 comes back at 22")
    off.click("#close")
    if os.getenv("ORPHEUS_FILM"):
        off.click("#next")
        off.locator("#art").set_input_files(os.environ["ORPHEUS_FILM"])
        expect(off.locator("#hint")).to_contain_text("Both rings agree")
        off.click("#keep")
        assert save(off,"#heard")==parent
        assert save(off,"#child")==child
        off.click("#close")
    assert not errors, errors
    print("Standalone replay, print, saved generation and local file reading passed.", flush=True)
    browser.close()
