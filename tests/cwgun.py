import asyncio,json
from playwright.async_api import async_playwright
exec(open('tests/covt.py').read().split('async def main')[0])
ST="""()=>{const D=window.__dbg,B=D.B,T=D.T,V=T.Vector3;D.root.updateMatrixWorld(true);let inWall=0,tot=0;
 const G=lastS&&lastS.gunType&&D.GUN[lastS.gunType];if(G&&G.g.visible!==false){G.g.updateMatrixWorld(true);G.g.traverse(m=>{if(m.isMesh){const pos=m.geometry.attributes.position;for(let k=0;k<pos.count;k+=5){const p=new V().fromBufferAttribute(pos,k).applyMatrix4(m.matrixWorld);tot++;
   for(const b of TPS.boxes){if(b.h<.5)continue;if(p.x>b.x0+.003&&p.x<b.x1-.003&&p.z>b.z0+.003&&p.z<b.z1-.003&&p.y<b.h)inWall++;}}}});}
 return JSON.stringify({状態:PAD.band,しゃがみ壁際:CW.on?(CW.side>0?'左に壁':'右に壁'):'なし',のぞき:+CW.ep.toFixed(2),カメラ:__c.camera.position.toArray().map(v=>+v.toFixed(2)),'銃が壁に入る点':inWall+'/'+tot,表示:document.getElementById('pstate').textContent})}"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader'])
        for wp in [None,'hg','rf']:
            pg=await b.new_page(viewport={'width':390,'height':760});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
            await pg.goto('http://localhost:8765/index.html');await pg.wait_for_timeout(5000)
            if wp: await pg.click(f'[data-wp={wp}]')
            await pg.click('[data-st=crouch]');await pg.wait_for_timeout(1500)
            await pg.evaluate("TPS.pos.set(2.2,0,8.4)");await pg.wait_for_timeout(300)
            name=wp or '素手';print('==',name)
            async def go(w,ms,lab):
                for i in range(ms//100):
                    await pg.evaluate(STICK,w);await pg.wait_for_timeout(100)
                print(' ',lab,await pg.evaluate(ST));await pg.screenshot(path=f'.serve/g_{name}_{lab}.png')
            await go([1,0,.7],6000,'壁へ押し込む')
            await go([0,0,0],1500,'壁際で止まる')
            await pg.evaluate("Object.assign(PAD,{sx:0,sy:-1,m:.7})")
            for i in range(110):
                await pg.evaluate("Object.assign(PAD,{sx:0,sy:-1,m:.7})");await pg.wait_for_timeout(100)
            print('  画面の上へ倒して壁沿いに',await pg.evaluate(ST));await pg.screenshot(path=f'.serve/g_{name}_壁沿い.png')
            for i in range(30):
                await pg.evaluate("Object.assign(PAD,{sx:0,sy:-1,m:.7})");await pg.wait_for_timeout(100)
            print('  端で倒し続ける',await pg.evaluate(ST));await pg.screenshot(path=f'.serve/g_{name}_のぞき.png')
            await pg.evaluate("Object.assign(PAD,{sx:0,sy:0,m:0})");await pg.wait_for_timeout(1200)
            if wp:
                await pg.click('#aimB');await pg.wait_for_timeout(1500)
                print('  構える',await pg.evaluate(ST))
            if errs: print('エラー',errs[:2])
            await pg.close()
        await b.close()
asyncio.run(main())
