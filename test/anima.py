"""Drive Anima offline, recover a song from the artwork and test the editor handoff."""
import json
import os
import tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

with sync_playwright() as pw, tempfile.TemporaryDirectory() as scratch:
    b = pw.chromium.launch(executable_path=os.getenv("CHROMIUM", "/usr/bin/chromium"))
    errors = []
    def page(offline=True):
        p = b.new_page(offline=offline, reduced_motion='reduce', has_touch=True,
                       viewport={"width": 390, "height": 844})
        p.set_default_timeout(16000)
        p.on("pageerror", lambda e: errors.append(str(e)))
        if offline:
            p.on("request", lambda r: errors.append(r.url[:90]) if r.url.startswith('http') else None)
        return p

    def save(p, locator):
        with p.expect_download() as event:
            locator.click()
        return event.value.path().read_bytes()

    def shot(p, label):
        if os.getenv("SHOT_DIR"):
            p.screenshot(path=str(Path(os.environ["SHOT_DIR"]) / (label + ".png")), full_page=True)

    def widths(p):
        for w in [320, 390, 820, 1200, 390]:
            p.set_viewport_size({"width": w, "height": 844})
            assert p.evaluate('document.documentElement.scrollWidth <= innerWidth'), w

    p = page()
    p.set_content(Path('dist/Anima.html').read_text())
    get = p.locator
    widths(p)
    expect(get('#pause')).to_have_text('Play')
    get('#twins').click()
    expect(get('#content')).to_contain_text('28 of 96 beats')
    get('.pair button').first.click()
    expect(get('.pair button').first).to_have_text('Stop')
    get('.pair button').last.click()
    expect(get('.pair button').first).to_have_text('Hear')
    assert save(p, get('.pair a').first) != save(p, get('.pair a').last)
    shot(p, "Anima-gardens")
    get('#abundant').click()
    expect(get('#content')).to_contain_text("Flowers stay full")
    widths(p)
    get('#close').click()
    expect(get('#step')).to_have_text('1')
    get('#shift').click()
    get('#beat').evaluate('(b)=>{ for(let n=0; n<64; n++) b.click() }')
    get('.voices button').nth(2).click()
    expect(get('#identity')).to_have_text('Moth 2')
    if 'Asleep' in get('#story').inner_text():
        get('#beat').click()
    expect(get('#story')).to_contain_text('Given the same inputs')
    shot(p, "Anima-mobile")
    p.set_viewport_size({"width":1200, "height":820})
    shot(p, "Anima-desktop")
    get('#all').click()
    snapshot = get('section').inner_text()
    get('#keep').click()
    art = Path(scratch) / 'portrait.png'
    art.write_bytes(save(p, get('dialog a').nth(0)))
    music = save(p, get('dialog a').nth(1))
    replay = Path(scratch) / 'world.json'
    replay.write_bytes(save(p, get('dialog a').nth(2)))
    assert json.loads(replay.read_text())['changes'] == [1]
    get('#close').click()
    get('#next').click()
    expect(get('#gen')).to_have_text('2')
    expect(get('#weights')).to_have_text('0')
    get('#beat').click()
    expect(get('#weights')).to_have_text('48')
    get('#read').set_input_files(replay)
    expect(get('#note')).to_contain_text('Restored')
    assert get('section').inner_text() == snapshot
    get('#keep').click()
    assert music == save(p, get('dialog a').nth(1))
    get('#close').click()
    get('#read').set_input_files(art)
    expect(get('#note')).to_contain_text('picture has seeded')
    box = get('#pond').bounding_box()
    p.mouse.move(box['x'] + 80, box['y'] + 200)
    p.mouse.down()
    p.mouse.move(box['x'] + 290, box['y'] + 300, steps=16)
    p.mouse.up()
    expect(get('#note')).to_contain_text('follow your line')
    get('#hear').click()
    expect(get('#step')).not_to_have_text('0')
    get('#pause').click()
    get('#hear').click()
    assert not errors, errors
    p.close()
    print('Twin scores, sound, gestures, shifts, births, mobile and offline replay passed.', flush=True)

    sources = [(art, music)]
    pocket = page()
    pocket.set_content(Path('dist/Hermes.html').read_text())
    pocket.get_by_text('Lantern moths', exact=True).click()
    pocket.locator('#run').click()
    pocket_art = Path(scratch) / 'pocket.png'
    pocket_art.write_bytes(save(pocket, pocket.get_by_text('↓ PNG', exact=True)))
    sources.append((pocket_art, save(pocket, pocket.locator('#files a').first)))
    pocket.close()
    if os.getenv('ANIMA_FILM'):
        for ext in ['png', 'mp4']:
            sources.append((Path('dist/Anima.' + ext), Path('dist/Anima.mid').read_bytes()))
    for file, expected in sources:
        tree = page()
        tree.set_content(Path('dist/Orpheus.html').read_text())
        tree.locator('#art').set_input_files(file)
        expect(tree.locator('#hint')).to_contain_text('Both rings agree', timeout=24000)
        tree.locator('#keep').click()
        assert save(tree, tree.locator('#heard')) == expected, file
        tree.close()
        print(file.name, 'recovered byte-identical MIDI', flush=True)
    for address in [None] + ([os.environ['TEST_URL']] if os.getenv('TEST_URL') else []):
        app = page(offline=not address)
        if address:
            app.goto(address.split('#')[0] + '#hermes')
        else:
            app.set_content(Path('dist/Athanor.html').read_text())
            app.locator('.hermes-link[href="#hermes"]').click()
        app.get_by_text('Seed Anima', exact=True).click()
        expect(app.locator('#pond')).to_be_visible()
        widths(app)
        app.locator('#home').click()
        app.get_by_text('Lantern moths', exact=True).click()
        app.locator('#run').click()
        app.get_by_text('Continue Anima', exact=True).click()
        expect(app.locator('#step')).to_have_text('72')
        app.locator('#grow').click()
        expect(app.frame_locator('#stage iframe').locator('#era')).to_be_visible(timeout=15000)
        app.close()
        print('Hermes to Anima to Orpheus passed in', address or 'offline Athanor', flush=True)
    assert not errors, errors
    b.close()
