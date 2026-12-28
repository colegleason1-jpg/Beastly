"""Draw a map, then check the returning tree using only the pixels of the map."""
import base64
from pathlib import Path
import os
from playwright.sync_api import sync_playwright

out=Path(os.getenv("SHOT_DIR","dist"))
out.mkdir(exist_ok=True,parents=True)
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv("CHROMIUM","/usr/bin/chromium"))
    p=browser.new_page(reduced_motion="reduce")
    p.on("pageerror",lambda e:print(e.stack))
    p.set_content(Path("web/spells/orpheus.html").read_text())
    result=p.evaluate("""async()=>{
      const data=await mapPng(state)
      const art=await readArtwork(data)
      const route=generations(state.song)
      let step
      do{step=route.next()}while(!step.done)
      const {songs,entry}=step.value
      const url=await new Promise(r=>{
        const f=new FileReader(); f.onload=()=>r(f.result); f.readAsDataURL(data)
      })
      return [url,art?.kind,String(art?.song)===String(songs[entry]),
        String(art&&listenTo(art.score))===String(songs[entry+1])]
    }""")
    (out/"Saturn.png").write_bytes(base64.b64decode(result[0].split(',')[1]))
    print(result[1:],flush=True)
    assert all(result[2:])
    browser.close()
