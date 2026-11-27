import asyncio,json,sys
from playwright.async_api import async_playwright
exec(open('tests/covt.py').read().split('async def main')[0])
ST="""()=>{const P=TPS.pos;return JSON.stringify({帯:PAD.band,立ち張り付き:COV.on,しゃがみ壁際:CW.on,狙いずらし:+CA.off.toFixed(2),目標向き:+(CA.yaw0||0).toFixed(2),角で構え:CA.on?(CA.ret?'戻り中':(CA.nat?'自然な側':'逆側')):'なし',位置:[+P.x.toFixed(2),+P.z.toFixed(2)],向き:+PAD.Y.toFixed(2),構え:PAD.md,表示:(document.getElementById('pstate')||{}).textContent})}"""
async def main():
    wp,st,endz=sys.argv[1],sys.argv[2],float(sys.argv[3])
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader'])
        pg=await b.new_page(viewport={'width':390,'height':760});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto('http://localhost:8765/index.html');await pg.wait_for_timeout(5000)
        await pg.click(f'[data-wp={wp}]');await pg.wait_for_timeout(500)
        await pg.evaluate(f"TPS.pos.set(2.2,0,{endz-1.3 if endz>7 else endz+1.3})");await pg.wait_for_timeout(300)
        await pg.evaluate("Object.assign(PAD,{sx:0,sy:0,m:0})");await pg.wait_for_timeout(600)
        if st=='crouch': await pg.click('[data-st=crouch]');await pg.wait_for_timeout(1200)
        for i in range(45):
            await pg.evaluate(STICK,[1,0,.7]);await pg.wait_for_timeout(100)
        print('壁へ押し込む',await pg.evaluate(ST))
        sg=1 if endz>7 else -1
        for i in range(95):
            await pg.evaluate(f"Object.assign(PAD,{{sx:{sys.argv[4]},sy:{sys.argv[5]},m:.7}})");await pg.wait_for_timeout(100)
        await pg.evaluate("Object.assign(PAD,{sx:0,sy:0,m:0})");await pg.wait_for_timeout(800)
        print('壁の端まで移動',await pg.evaluate(ST));await pg.screenshot(path=f'.serve/ca_{wp}_{st}_{endz}_1.png')
        await pg.evaluate("""()=>{window.__pen={max:0,n:0,body:0};const D=window.__dbg,V=D.T.Vector3;setInterval(()=>{if(!window.lastS||!lastS.gunType)return;const G=D.GUN[lastS.gunType];D.root.updateMatrixWorld(true);let c=0;G.g.traverse(m=>{if(m.isMesh){const pos=m.geometry.attributes.position;for(let k=0;k<pos.count;k+=4){const p=new V().fromBufferAttribute(pos,k).applyMatrix4(m.matrixWorld);for(const b of TPS.boxes){if(b.h<.5)continue;if(p.x>b.x0+.003&&p.x<b.x1-.003&&p.z>b.z0+.003&&p.z<b.z1-.003&&p.y<b.h){c++;window.__bx=TPS.boxes.indexOf(b);window.__bp=[+p.x.toFixed(2),+p.y.toFixed(2),+p.z.toFixed(2),CA.hi];}}}}});
 let bc=0;for(const n of['handL','handR','foreL','foreR','head','chest']){const p=D.B[n].getWorldPosition(new V());for(const b of TPS.boxes){if(b.h<.5)continue;if(p.x>b.x0&&p.x<b.x1&&p.z>b.z0&&p.z<b.z1&&p.y<b.h)bc++;}}
 if(c||bc)(__pen.log=__pen.log||[]).push([window.__bx,window.__bp,c,bc,PAD.band,CA.on?(CA.ret?'R':'A'):'-',+PAD.Y.toFixed(2),+TPS.pos.x.toFixed(2),+TPS.pos.z.toFixed(2),+PAD.bw.toFixed(2)]);__pen.max=Math.max(__pen.max,c);__pen.body=Math.max(__pen.body,bc);__pen.n++;},60);}""")
        await pg.click('#aimB');await pg.wait_for_timeout(6000)
        print('構える',await pg.evaluate(ST));await pg.screenshot(path=f'.serve/ca_{wp}_{st}_{endz}_2.png')
        await pg.evaluate("Object.assign(PAD,{sx:.8,sy:0,m:0})");await pg.wait_for_timeout(1500);await pg.evaluate("Object.assign(PAD,{sx:0,sy:0,m:0})");await pg.wait_for_timeout(4000)
        print('右へ狙いを振る',await pg.evaluate(ST))
        await pg.click('#lowB');await pg.wait_for_timeout(6000)
        print('構えを下げる',await pg.evaluate(ST));await pg.screenshot(path=f'.serve/ca_{wp}_{st}_{endz}_3.png')
        print('銃が壁に入った点（最大）',await pg.evaluate("JSON.stringify(__pen)"))
        await pg.click('#aimB');await pg.wait_for_timeout(6000)
        await pg.evaluate("()=>{window.camRig=null;window.__camDrag=1;const P=TPS.pos,c=__c.camera,o=__c.controls;window.__CA=CA;}")
        for i,(ox,oy,oz) in enumerate([(-1.6,1.6,1.2),(1.4,1.3,2.2)]):
            await pg.evaluate(f"()=>{{const P=TPS.pos,c=__c.camera,o=__c.controls;o.target.set(P.x+.2,.55,P.z);c.position.set(P.x+{ox},{oy},P.z+{oz});o.update();}}");await pg.wait_for_timeout(1500)
            await pg.screenshot(path=f'.serve/ca_{wp}_{st}_{endz}_v{i}.png')
        print('エラー',errs[:3]);await b.close()
asyncio.run(main())
