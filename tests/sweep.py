import asyncio,json,sys
from playwright.async_api import async_playwright
JS=open('tests/tune.py').read().split('JS=r"""')[1].split('"""')[0]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader'])
        pg=await b.new_page(viewport={'width':390,'height':760});err=[];pg.on('pageerror',lambda e:err.append(str(e)))
        await pg.goto('http://localhost:8765/index.html');await pg.wait_for_timeout(5000)
        bad=0
        for o in sys.argv[1]:
         for st in ['stand','crouch']:
          for wp in ['rf','hg']:
            await pg.evaluate(f"Object.assign(__waS,{{opt:'{o}',st:'{st}',wp:'{wp}'}});__waApply();window.__fz=3");await pg.wait_for_timeout(600)
            key=o if o=='B' else o+('H' if wp=='hg' else '')
            Q=await pg.evaluate(f"JSON.stringify(WALLAIM['{key}']['{st}'])")
            for i in range(30):
              T=i*.2
              r=json.loads(await pg.evaluate(JS,[o,st,wp,T,[json.loads(Q)]]))
              m=r['m']
              if m['gi'] or m['bi']: bad+=1;print(o,st,wp,round(T,1),'銃→壁',m['gi'],'体→壁',m['bi'])
        print('問題の数',bad,'err',err[:3]);await b.close()
asyncio.run(main())
