"""Print the same stroke now and one thousand generations later."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

out = Path(os.getenv('SHOT_DIR', 'dist'))
out.mkdir(exist_ok=True, parents=True)
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'))
    page = browser.new_page(viewport={'width':1260,'height':740}, reduced_motion='reduce')
    page.set_content(Path('web/spells/physis.html').read_text())
    print(page.evaluate("""()=>{
      const frame=document.createElement('section')
      const css=document.createElement('style')
      css.textContent=`
        body{background:#f5ebd0}
        section{display:grid;grid-template-columns:1fr 1fr;gap:3px;height:100vh;background:#c9a561}
        article{position:relative;overflow:hidden}
        h2{font:italic 32px Georgia,serif;letter-spacing:-.04em;position:absolute;top:24px;left:25px}
        aside{font:italic 22px Georgia,serif;position:absolute;bottom:25px;text-align:center;
              left:0;right:0;color:#ffe7b5;letter-spacing:-.01em}
      `
      document.head.append(css)
      document.body.replaceChildren(frame)
      function portrait(tree){
        const article=document.createElement('article')
        const view=document.createElement('div')
        const shadow=view.attachShadow({mode:'open'})
        shadow.innerHTML='<style>svg{width:100%;height:100%;display:block}</style>'+plate(tree,849)
        const title=document.createElement('h2')
        title.textContent='Generation '+(tree.seed.age+1).toLocaleString('en-US')
        const text=document.createElement('aside')
        text.textContent='Light '+Math.round(tree.crown.resource*100)+'%   ·   Water '+Math.round(tree.roots.resource*100)+'%'
        article.append(view,title,text)
        frame.append(article)
      }
      let seed=founder, gap=0,neutral=0
      portrait(grow(seed))
      for(let i=0;i<1000;i++){
        const t=grow(seed),base=grow({...seed,bias:0})
        gap+=Math.abs(t.crown.resource-t.roots.resource)
        neutral+=Math.abs(base.crown.resource-base.roots.resource)
        seed=successor(t)
      }
      portrait(grow(seed))
      return {generations:seed.age+1,feedbackGap:gap/1000,fixedGap:neutral/1000,relativeReduction:1-gap/neutral}
    }"""),flush=True)
    page.screenshot(path=out/'Lineage.png')
    browser.close()
