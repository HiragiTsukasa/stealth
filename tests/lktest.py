import asyncio,json,sys
from playwright.async_api import async_playwright
exec(open('tests/covt.py').read().split('async def main')[0])
ST="""()=>{const P=TPS.pos,C=__camC;return JSON.stringify({帯:PAD.band,張り付き:COV.on,しゃがみ壁際:CW.on,端:COV.on?covEnd():CW.end,角で構え:CA.on,構え:PAD.md,ボタン薄い:document.querySelector('#aimB').classList.contains('walllock'),壁カメラ:+(C.cw||0).toFixed(2),カメラ向き:+C.yaw.toFixed(2),端の調整:[+C.wOff.toFixed(2),+C.wUp.toFixed(2)],位置:[+P.x.toFixed(2),+P.z.toFixed(2)]})}"""
async def main():
    wp,st=sys.argv[1],sys.argv[2]
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader'])
        pg=await b.new_page(viewport={'width':390,'height':760});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto('http://localhost:8765/index.html');await pg.wait_for_timeout(5000)
        await pg.click(f'[data-wp={wp}]');await pg.wait_for_timeout(500)
        await pg.evaluate("TPS.pos.set(2.2,0,9.4)");await pg.wait_for_timeout(300)
        if st=='crouch': await pg.click('[data-st=crouch]');await pg.wait_for_timeout(1500)
        for i in range(45):
            await pg.evaluate(STICK,[1,0,.7]);await pg.wait_for_timeout(100)
        await pg.evaluate("Object.assign(PAD,{sx:0,sy:0,m:0})");await pg.wait_for_timeout(2500)
        print('張り付いた（途中）',await pg.evaluate(ST));await pg.screenshot(path=f'.serve/lk_{wp}_{st}_1.png')
        # 画面をドラッグして自由に回す
        await pg.mouse.move(200,300);await pg.mouse.down();await pg.mouse.move(80,300,steps=8);await pg.mouse.up();await pg.wait_for_timeout(1500)
        print('ドラッグでカメラを回す',await pg.evaluate(ST));await pg.screenshot(path=f'.serve/lk_{wp}_{st}_2.png')
        await pg.evaluate("document.querySelector('#aimB').dispatchEvent(new PointerEvent('pointerdown'))");await pg.wait_for_timeout(1500)
        print('途中で構えを押す',await pg.evaluate(ST))
        # 端へ（カメラ基準なので、壁沿いの +z の向きへ倒す）
        for i in range(85):
            await pg.evaluate(STICK,[0,1,.7]);await pg.wait_for_timeout(100)
        await pg.evaluate("Object.assign(PAD,{sx:0,sy:0,m:0})");await pg.wait_for_timeout(3000)
        print('端に着いた',await pg.evaluate(ST));await pg.screenshot(path=f'.serve/lk_{wp}_{st}_3.png')
        await pg.mouse.move(200,300);await pg.mouse.down();await pg.mouse.move(40,380,steps=8);await pg.mouse.up();await pg.wait_for_timeout(2000)
        print('端でドラッグ（大きく）',await pg.evaluate(ST));await pg.screenshot(path=f'.serve/lk_{wp}_{st}_4.png')
        await pg.click('#aimB');await pg.wait_for_timeout(5000)
        print('端で構える',await pg.evaluate(ST))
        print('エラー',errs[:3]);await b.close()
asyncio.run(main())
