"""Print the founding tree, its city and its rose using the portable edition."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

out=Path(os.getenv('SHOT_DIR','dist'))
out.mkdir(exist_ok=True,parents=True)
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'))
    page=browser.new_page(viewport={'width':600,'height':720},reduced_motion='reduce')
    page.set_content(Path('dist/Physis.html').read_text())
    tree=page.evaluate('plate(grow(founder),833)')
    page.goto('about:blank')
    page.set_content(Path('dist/Physis-Amphion.html').read_text())
    city=page.evaluate("""()=>{
      document.documentElement.style.setProperty('--dock','0px')
      measure()
      advance(1.5)
      paint()
      return canvas.toDataURL()
    }""")
    rose=page.evaluate('glassOf(score)')
    assert rose==Path('dist/Physis-Rose.svg').read_text()
    page.goto('about:blank')
    page.set_viewport_size({'width':1804,'height':840})
    page.set_content("""<!doctype html>
      <style>
        body{margin:0;background:#bc9759;display:flex;gap:2px;color:#fff4d2}
        article{width:600px;background:#09142c;text-align:center}
        section,img,svg{width:100%;height:720px;display:block}
        section:last-of-type{background:radial-gradient(#414e72,#100f24 66%)}
        footer{height:119px;border-top:1px solid #ae804f;background:#0d1127;display:grid;place-content:center;gap:9px}
        h2{font:italic 34px Georgia;letter-spacing:-.03em;margin:0}
        b{font:600 13px system-ui;letter-spacing:.22em;color:#f4bf74}
      </style>""" + ''.join(
      '<article><section>'+picture+'</section><footer><b>'+k+'</b><h2>'+caption+'</h2></footer></article>'
      for picture,k,caption in [
       (tree,'I &nbsp; PHYSIS','One stroke'),
       ('<img src="'+city+'">','II &nbsp; AMPHION','Ten bridges'),
       (rose,'III &nbsp; THE ROSE','Forty-eight steps in glass')]))
    page.screenshot(path=out/'Correspondence.png')
    browser.close()
