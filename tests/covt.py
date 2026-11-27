import asyncio,json
from playwright.async_api import async_playwright
STICK="""(w)=>{// set the stick so the character heads in world direction w (as a finger on the stick would)
 const c=__c.camera.position,t=__c.controls.target;const fx=t.x-c.x,fz=t.z-c.z,fl=Math.hypot(fx,fz);const f=[fx/fl,fz/fl],r=[-f[1],f[0]];
 const sy=-(w[0]*f[0]+w[1]*f[1]),sx=w[0]*r[0]+w[1]*r[1];const l=Math.hypot(sx,sy)||1;Object.assign(PAD,{sx:sx/l,sy:sy/l,m:w[2]});}"""
INFO="""()=>{const D=window.__dbg,B=D.B,T=D.T;D.root.updateMatrixWorld(true);const h=B.head.getWorldPosition(new T.Vector3()),p=B.hips?B.hips.getWorldPosition(new T.Vector3()):D.root.position.clone();
 return {on:COV.on,band:PAD.band,mv:COV.mv,peek:+COV.peek.toFixed(2),side:COV.side,cs:COV.cs,pos:[+TPS.pos.x.toFixed(2),+TPS.pos.z.toFixed(2)],head:[+h.x.toFixed(3),+h.z.toFixed(3)],hip:[+p.x.toFixed(3),+p.z.toFixed(3)],H:+(window.HEADING||0).toFixed(2),lbl:(document.getElementById('pstate')||{}).textContent}}"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader'])
        pg=await b.new_page(viewport={'width':390,'height':760});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto('http://localhost:8765/index.html');await pg.wait_for_timeout(5000)
        await pg.evaluate("TPS.pos.set(2.2,0,7)")
        await pg.wait_for_timeout(500)
        async def go(w,ms,lab):
            for i in range(ms//100):
                await pg.evaluate(STICK,w);await pg.wait_for_timeout(100)
            r=await pg.evaluate(INFO);print(lab,json.dumps(r,ensure_ascii=False));return r
        await go([1,0,.7],7000,'push into wall')
        await go([0,0,0],1200,'release')
        await pg.screenshot(path='.serve/cv1.png')
        await go([0,1,.7],1500,'shimmy +z')
        await pg.screenshot(path='.serve/cv2.png')
        await go([0,1,.7],14000,'reach end')
        r=await go([0,1,.7],1200,'peek')
        await pg.screenshot(path='.serve/cv3.png')
        await go([0,-1,.7],1500,'shimmy -z')
        await pg.screenshot(path='.serve/cv4.png')
        await go([0,-1,.7],24000,'to other end')
        await go([0,-1,.7],1200,'peek other')
        await pg.screenshot(path='.serve/cv5.png')
        await go([-1,0,.8],800,'pull away')
        await go([-1,0,.8],800,'walking off')
        await pg.screenshot(path='.serve/cv6.png')
        await go([-1,0,.8],1500,'walking off2')
        await pg.screenshot(path='.serve/cv7.png')
        print('errs',errs)
        await b.close()
asyncio.run(main())
