# 実際の操作（画面のスティックとボタンをタッチで押す）で、壁際と普段の動きを確かめる
# 使い方: python3 tests/play.py <素手|hg|rf> <stand|crouch> <wall|free> [端 +1|-1]
#  wall: 壁へ押し込む → 壁沿いに端へ（倒したまま）→ のぞく → 離す → 端で構える → 下げて戻る → 途中で構えを押す（無効のはず）
#        → 立ち⇄しゃがみの切り替え → 壁から離れる → 構えたまま壁へ押し込む（下げて張り付くはず）
#  free: 小さく倒す（向き変え）⇄歩く⇄走るを境目付近で行き来、止まる、構え⇄下げる、撃つ、姿勢の切り替え
# 結果: 各段階の成否と、飛び（1フレームだけ極端に動いたところ）の数・中身。スクリーンショットは .serve/play_*.png
import asyncio,json,sys,os
sys.path.insert(0,os.path.dirname(__file__))
from touch import *
wp,st,mode=sys.argv[1],sys.argv[2],sys.argv[3];end=int(sys.argv[4]) if len(sys.argv)>4 else 1
WP={'素手':None,'none':None,'hg':'hg','rf':'rf'}[wp]
ON="(COV.on||CW.on)"
S="""()=>{const P=TPS.pos;return{帯:PAD.band,壁:COV.on?'立ち張り付き':CW.on?'しゃがみ壁際':CA.on?'角で構え':'なし',のぞき:+(COV.on?COV.peek:CW.ep).toFixed(2),構え:PAD.md,位置:[+P.x.toFixed(2),+P.z.toFixed(2)],表示:document.getElementById('pstate').textContent}}"""
PEN=r"""()=>{window.__pen={max:0};const D=window.__dbg,V=D.T.Vector3;setInterval(()=>{if(!window.lastS||!lastS.gunType)return;const G=D.GUN[lastS.gunType];if(!G.g.visible)return;D.root.updateMatrixWorld(true);let c=0;
 const bx={};G.g.traverse(m=>{if(m.isMesh){const pos=m.geometry.attributes.position;for(let k=0;k<pos.count;k+=4){const p=new V().fromBufferAttribute(pos,k).applyMatrix4(m.matrixWorld);for(const b of TPS.boxes){if(b.h<.5)continue;if(p.x>b.x0+.005&&p.x<b.x1-.005&&p.z>b.z0+.005&&p.z<b.z1-.005&&p.y<b.h){c++;bx[b.h>=1.2&&(b.x1-b.x0>.8||b.z1-b.z0>.8)?'壁':'箱・柱']=1;}}}}});
 if(c>__pen.max){__pen.max=c;__pen.at=PAD.key;}if(c){const k=PAD.key;__pen.by=__pen.by||{};__pen.by[k]=Math.max(__pen.by[k]||0,c);}if(c>40){(__pen.log=__pen.log||[]).push([c,Object.keys(bx).join('+'),PAD.L.map(l=>l.o?l.o.mv+(l.o.ws||'')+':'+l.bw.toFixed(2):'snap').join(','),+PAD.Y.toFixed(2)]);if(__pen.log.length>30)__pen.log.shift();}},120);}"""
res=[]
def log(lab,ok,info=''):
    res.append((lab,ok));print(('○' if ok else '×'),lab,json.dumps(info,ensure_ascii=False) if info!='' else '',flush=True)
async def hold(g,w,cond,ms,m=.7,steer=True):return await g.hold(w,cond,ms,m,steer)
async def main():
    async with async_playwright() as p:
        g=await open_game(p);tag=f"{wp}_{st}_{mode}_{end}"
        await g.pg.evaluate(PEN)
        if WP:await g.tap(f'[data-wp={WP}]')
        if st=='crouch':await g.tap('[data-st=crouch]')
        await g.wait(1200)
        if mode=='wall':
            await g.teleport(2.2,8.0 if end>0 else 6.0);await g.wait(800)
            ok=await hold(g,[1,0],ON,30000);await g.release();await g.wait(1200);log('壁へ押し込むと張り付く',ok and await g.st(ON),await g.st(S))
            # 端へ: 画面を見て端の方へ倒し、そのまま倒し続ける（カメラが回っても指は動かさない）
            ok=await hold(g,[0,end],"(COV.on?COV.peek:CW.ep)>.8",60000,steer=False)
            log('端の方へ倒し続けると、端でのぞく',ok,await g.st(S));await g.pg.screenshot(path=f'.serve/play_{tag}_peek.png')
            await g.wait(2000);s=await g.st(S);log('倒し続けても壁から離れない（のぞいたまま）',s['壁']!='なし' and s['のぞき']>.8,s)
            await g.release();ok=await g.until("(COV.on?COV.peek:CW.ep)<.15",4000);log('指を離すとのぞきから戻る',ok and await g.st(ON),await g.st(S))
            # 指を離したあとも、画面を見て端の方へ倒し直すと再びのぞく（2026-11-28 から端でもカメラ基準。以前は「端の向きが画面の上」）
            ok=await hold(g,[0,end],"(COV.on?COV.peek:CW.ep)>.8",8000,steer=False);await g.release();await g.wait(1000)
            log('端で端の方へ倒し直すと、またのぞく',ok,await g.st(S))
            if WP:
                await g.tap('#aimB');ok=await g.until("CA.on&&PAD.band==='caim'",15000);await g.wait(1500)
                log('端で構えると、角で構える',ok,await g.st(S));await g.pg.screenshot(path=f'.serve/play_{tag}_corner.png')
                await g.stick(.8,0,.8);await g.wait(1200);await g.release();await g.wait(800)
                await g.tap('#lowB');ok=await g.until(f"{ON}&&!CA.on",20000);await g.wait(1000);log('下げると壁際へ戻る',ok,await g.st(S))
                ok=await hold(g,[0,-end],"PAD.band==='covm'||PAD.band==='cwwalk'",8000,steer=False);await g.wait(1500);await g.release();await g.wait(800)
                lockd=await g.st("document.querySelector('#aimB').classList.contains('walllock')")
                await g.pg.evaluate("document.querySelector('#aimB').dispatchEvent(new PointerEvent('pointerdown'))");await g.wait(1000)
                s=await g.st(S);log('壁の途中では構えられない（ボタンが薄い）',lockd and s['構え']=='low' and s['壁']!='なし',s)
            other='crouch' if st=='stand' else 'stand'
            await g.tap(f'[data-st={other}]');ok=await g.until("CW.on" if other=='crouch' else "COV.on",6000);await g.wait(1500);log(f'壁際で{"しゃがむ" if other=="crouch" else "立つ"}と、そのまま切り替わる',ok,await g.st(S))
            await g.tap(f'[data-st={st}]');ok=await g.until("COV.on" if st=='stand' else "CW.on",6000);await g.wait(1500);log('元の姿勢に戻しても壁際のまま',ok,await g.st(S))
            ok=await hold(g,[-1,0],"!"+ON,8000);await g.wait(1500);await g.release();log('壁と反対へ倒すと離れる',ok,await g.st(S))
            if WP:
                await g.tap('#aimB');await g.wait(800)
                ok=await hold(g,[1,0],ON,20000);await g.release();await g.wait(1000);s=await g.st(S)
                log('構えたまま壁へ押し込むと、銃を下げて張り付く',ok and s['構え']=='low',s)
        else:
            await g.teleport(0,-2);await g.wait(500)
            for r in range(3):
                for m in [.3,.5,.4,.46,.35,.9,.8,.88,.5]:
                    await g.stick(1,-.4,m);await g.wait(300)
                await g.release();await g.wait(500)
            log('小さく倒す⇄歩く⇄走るを行き来',True,await g.st(S))
            if WP:
                for i in range(2):
                    await g.tap('#aimB');await g.wait(900);await g.tap('#lowB');await g.wait(900)
                await g.tap('#aimB');await g.wait(300);await g.tap('#lowB');await g.wait(250);await g.tap('#aimB');await g.wait(1500)
                await g.stick(0,-1,.7);await g.wait(1500);await g.stick(1,0,.35);await g.wait(1200);await g.release();await g.wait(600)
                await g.press('#fireB');await g.wait(2500);await g.unpress();await g.wait(800);await g.tap('#lowB');await g.wait(1000)
                log('構え⇄下げる、構えて歩く、撃つ',True,await g.st(S))
            for s2 in (['crouch','stand','prone','stand'] if st=='stand' else ['stand','crouch','prone','crouch']):
                await g.tap(f'[data-st={s2}]');await g.wait(1800)
            await g.stick(0,-1,.7);await g.wait(800);await g.tap('[data-st=crouch]' if st=='stand' else '[data-st=stand]');await g.wait(1200);await g.release();await g.wait(1000)
            log('姿勢の切り替え（立ち・しゃがみ・伏せ、歩きながらも）',True,await g.st(S))
        pops=await g.pops(0);n=await g.nframes()
        pen=await g.st("JSON.stringify(__pen)")
        fast=await g.st("(()=>{let mx=0,at='';const F=__rec.f;for(let i=1;i<F.length;i++){const a=F[i-1].p.cam,b=F[i].p.cam;if(!a||!b||F[i].tp)continue;const v=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])/Math.max(.004,F[i].dt);if(v>mx){mx=v;at=F[i].k;}}return{最大:+mx.toFixed(1),そのとき:at}})()")
        print('（参考）カメラの速さの最大（キャラから見て、m/秒）',json.dumps(fast,ensure_ascii=False))
        log(f'飛び（{n} フレーム中）',len(pops)==0,{'数':len(pops),'中身':pops[:8]})
        J=await g.joints(0)
        LEG={'thighL','thighR','shinL','shinR','footL','footR'}
        fastj={k:v for k,v in J['速さ'].items() if v[0]>(1500 if k in LEG else 720)}
        log('関節の回る速さ（腕・頭 720度/秒、脚 1500度/秒）以下',not fastj,fastj)
        log('人の可動域を超えたフレームがない',not J['可動域'],{k:{'フレーム数':v['n'],'状態':dict(sorted(v['keys'].items(),key=lambda x:-x[1])[:4])} for k,v in J['可動域'].items()})
        if WP and mode=='wall':log('銃が壁に入った点（最大）',json.loads(pen)['max']==0,json.loads(pen))
        log('エラー',not g.errs,g.errs[:3])
        await g.browser.close()
        print('まとめ',f"{sum(1 for _,o in res if o)}/{len(res)}")
asyncio.run(main())
