import asyncio,sys,itertools
from playwright.async_api import async_playwright
TS=[float(x) for x in sys.argv[1].split(',')];CAM=sys.argv[2] if len(sys.argv)>2 else ''
COMBO=[c.split('_') for c in sys.argv[3].split(',')] if len(sys.argv)>3 else [(o,s,w) for o in 'ABC' for s in ['stand','crouch'] for w in ['rf','hg'] if not(o=='C' and s=='crouch')]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader'])
        pg=await b.new_page(viewport={'width':390,'height':760});err=[];pg.on('pageerror',lambda e:err.append(str(e)))
        await pg.goto('http://localhost:8765/index.html');await pg.wait_for_timeout(5000)
        for o,s,w in COMBO:
            await pg.evaluate(f"Object.assign(__waS,{{opt:'{o}',st:'{s}',wp:'{w}',cam:'"+__import__('os').environ.get('CAMSEL','side')+"'});__waApply()");await pg.wait_for_timeout(1200);
            if CAM: await pg.evaluate(CAM)
            for t in TS:
                await pg.evaluate(f"window.__fz={t}");await pg.wait_for_timeout(int(__import__("os").environ.get("WT","500")))
                await pg.screenshot(path=f'.serve/w2_{o}_{s}_{w}_{t}.png')
        print('err',err[:3]);await b.close()
asyncio.run(main())
