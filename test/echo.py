"""Exercise Echo with a synthesized call, including a simulated browser mic."""
from pathlib import Path
import os
import tempfile
from playwright.sync_api import sync_playwright, expect

wav = Path("dist/Echo.wav").resolve()
with sync_playwright() as pw, tempfile.TemporaryDirectory() as folder:
    browser = pw.chromium.launch(
        executable_path=os.getenv("CHROMIUM", "/usr/bin/chromium"),
        args=["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream",
              "--use-file-for-fake-audio-capture=" + str(wav) + "%noloop"],
    )
    p = browser.new_page(viewport={"width": 390, "height": 844}, has_touch=True, reduced_motion="reduce")
    errors, uploads = [], []
    p.on("pageerror", lambda e: errors.append(str(e)))
    p.on("request", lambda r: uploads.append(r.url) if r.method != "GET" else None)
    p.set_default_timeout(24000)
    expect.set_options(timeout=18000)
    base = os.getenv("ECHO_URL", "http://127.0.0.1:3000/spells/orpheus.html#echo")
    p.goto(base)
    studio = p.locator("ath-echo")
    get = studio.locator
    status = get("#status")
    expect(status).to_contain_text("Synthesized example")
    for w, h in [(320, 600), (375, 718), (1150, 790), (390, 844)]:
        p.set_viewport_size({"width": w, "height": h})
        p.wait_for_function("w=>innerWidth===w",arg=w)
        assert get("dialog").evaluate("d=>d.scrollWidth<=innerWidth"), w
        assert p.locator("header").first.evaluate("d=>d.scrollWidth<=innerWidth"), w
    if os.getenv("SHOT_DIR"):
        p.screenshot(path=str(Path(os.environ["SHOT_DIR"]) / "Echo-mobile.png"))
    get("#hear").tap()
    expect(get("#hear")).to_have_text("Stop")
    get("#hear").tap()
    first = get("#roll button").first
    first.tap()
    get("#higher").tap()
    expect(first).to_have_text("B3")
    get("#remove").tap()
    expect(get("#roll button")).to_have_count(8)
    get("#undo").tap()
    get("#undo").tap()
    expect(first).to_have_text("A3")
    get("#clip").set_input_files({"name":"bad.wav","mimeType":"audio/wav","buffer":b"bad"})
    expect(status).to_contain_text("Could not read")
    get("#clip").set_input_files(wav)
    expect(status).to_contain_text("9 notes fitted")
    get("#practice").tap()
    get("#record").tap()
    expect(get("#record")).to_have_text("Stop")
    p.wait_for_timeout(7800)
    get("#record").tap()
    expect(status).to_contain_text("9 of 9 pitches matched")
    get("#keep").tap()

    def save(link, name):
        with p.expect_download() as event:
            get(link).tap()
        path = Path(folder) / name
        event.value.save_as(path)
        return path

    assert save("#mid", "call.mid").read_bytes() == Path("dist/Echo.mid").read_bytes()
    assert save("#wave", "call.wav").read_bytes() == wav.read_bytes()
    card = save("#print", "call.png")
    get("#plant").tap()
    expect(studio).to_have_count(0)
    assert p.evaluate("String(state.song)===String(exampleSong())")
    p.locator("#next").tap()
    p.locator("#art").set_input_files(card)
    expect(p.locator("#hint")).to_contain_text("Both rings agree")
    assert p.evaluate("String(state.song)===String(exampleSong())")
    if os.getenv('ECHO_FILM'):
        p.locator("#next").tap()
        p.locator("#art").set_input_files(os.environ['ECHO_FILM'])
        expect(p.locator("#hint")).to_contain_text("Both rings agree")
        assert p.evaluate("String(state.song)===String(exampleSong())")
        print("Both songs recovered from the compressed film",flush=True)
    p.locator("#hum").tap()
    get("#tree").tap()
    expect(get("#practice")).to_have_attribute("aria-pressed", "true")
    p.keyboard.press("Escape")
    expect(studio).to_have_count(0)
    print("Echo recording, pitch comparison, editing, MIDI, WAV and print recovery passed",flush=True)

    # Closing while access is pending must also release a late stream.
    p.evaluate("""()=>{
        window.stopped=false
        navigator.mediaDevices.getUserMedia=()=>new Promise(resolve=>{
          window.late=()=>resolve({getTracks:()=>[{stop:()=>{window.stopped=true}}]})
        })
    }""")
    p.locator("#hum").tap()
    get("#record").tap()
    p.wait_for_function("typeof window.late==='function'")
    get("#dismiss").tap()
    p.evaluate("late()")
    p.wait_for_function("stopped")
    p.evaluate("()=>{navigator.mediaDevices.getUserMedia=async()=>{throw Error('Denied')}}")
    p.locator("#hum").tap()
    get("#record").tap()
    expect(status).to_contain_text("Microphone unavailable")
    get("#clip").set_input_files(wav)
    expect(status).to_contain_text("9 notes fitted")

    # A sandbox can offer a song but cannot capture audio. File import and
    # mic interaction stay in the parent. The fork uses a fresh template.
    p.goto(os.getenv("TEST_URL", "http://127.0.0.1:3000/"))
    p.get_by_role("button",name="Play Orpheus",exact=True).tap()
    frame = p.frame_locator("#stage iframe").locator
    expect(frame("#era")).to_be_visible()
    parent = p.url
    p.locator("#expand").tap()
    frame("#hum").tap()
    expect(status).to_contain_text("Synthesized example")
    get("#clip").set_input_files(wav)
    expect(status).to_contain_text("9 notes fitted")
    get("#plant").tap()
    expect(studio).to_have_count(0)
    p.wait_for_function("url=>location.href!==url",arg=parent)
    expect(frame("#era")).to_be_visible()
    frame("#keep").tap()
    with p.expect_download() as event:
        p.locator("#save-midi").tap()
    assert event.value.path().read_bytes() == Path("dist/Echo.mid").read_bytes()
    assert not errors, errors
    assert not uploads, uploads
    print("Late permission, file fallback, editor fork and identical MIDI passed",flush=True)
    browser.close()
