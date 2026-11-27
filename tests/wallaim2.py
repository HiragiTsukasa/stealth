# 壁際の 3 点を実際の操作で確かめる（2026-11-27 の Shuji の指摘）
#  A. 張り付き中に壁沿いを歩いても、カメラが後ろへ回らない（ドラッグしなければカメラの向きは変わらない）
#  B. 壁沿いのしゃがみ歩きは止まらずに流れる（進む速さの最小と最大）。普段のしゃがみ歩きと比べる
#  C. 壁の端で構える（角で構える）: スティックの左右・上下、画面のドラッグで狙いが動く（ドラッグは開けた側＝右へ。壁の側へは狙えない）。レティクル（画面の中央）と銃の向きのずれ、カメラが壁に埋まっていないか
# 使い方: python3 tests/wallaim2.py <hg|rf> <stand|crouch>
import asyncio,sys,json,os
sys.path.insert(0,os.path.dirname(__file__))
from touch import *
wp,st=sys.argv[1],sys.argv[2]
END=int(os.environ.get('END','1'))  # 1: +z の端（右利きで自然な側）、-1: -z の端（逆側）
SHOT=os.environ.get('SHOT','')
AIM="""()=>{const D=__dbg,V=D.T.Vector3;D.root.updateMatrixWorld(true);const G=D.GUN[lastS.gunType];const mz=G.g.localToWorld(new V(...G.muz)),bk=G.g.localToWorld(new V(G.muz[0],G.muz[1],G.muz[2]-.3));
 const bore=mz.clone().sub(bk).normalize();const cam=__c.camera;const cd=new V();cam.getWorldDirection(cd);
 // レティクル（画面の中央の先 15m）と、銃口から 15m 先のずれ（度）
 const aimPt=mz.clone().addScaledVector(bore,15);const toAim=aimPt.clone().sub(cam.position).normalize();const off=Math.acos(Math.min(1,toAim.dot(cd)))*57.3;
 // カメラが壁や物の中にないか（カメラの位置が箱の中）
 const P=cam.position;let inBox=TPS.boxes.some(b=>P.x>b.x0&&P.x<b.x1&&P.z>b.z0&&P.z<b.z1&&P.y<b.h);
 return{帯:PAD.band,'狙いの左右(度)':+(Math.atan2(bore.x,bore.z)*57.3).toFixed(1),'狙いの上下(度)':+(Math.asin(bore.y)*57.3).toFixed(1),'レティクルと銃の向きのずれ(度)':+off.toFixed(1),カメラが箱の中:inBox,'CA':[+(CA.off||0).toFixed(2),+(CA.pitch||0).toFixed(2)]};}"""
SPD="""(ms)=>new Promise(res=>{const o=[];let last=TPS.pos.clone(),t0=performance.now();const iv=setInterval(()=>{const p=TPS.pos;const d=Math.hypot(p.x-last.x,p.z-last.z);o.push(d);last=p.clone();if(performance.now()-t0>ms){clearInterval(iv);res(o);}},0);})"""
async def main():
    async with async_playwright() as p:
        g=await open_game(p);res=[]
        def log(lab,ok,info=''):
            res.append(ok);print(('○' if ok else '×'),lab,json.dumps(info,ensure_ascii=False),flush=True)
        await g.pg.evaluate("(()=>{window.__spd=[];const oh=__recHook;window.__recHook=(dt)=>{oh(dt);const F=__rec.f;if(F.length>1){const a=F[F.length-1];a.P=[TPS.pos.x,TPS.pos.z];}};})()")
        await g.tap(f'[data-wp={wp}]')
        if st=='crouch':await g.tap('[data-st=crouch]')
        await g.wait(1000);await g.teleport(2.2,8.0 if END>0 else 6.0);await g.wait(500)
        ok=await g.hold([1,0],"COV.on||CW.on",30000);await g.release();await g.wait(1500);log('張り付く',ok)
        # A. 壁沿いを歩く間のカメラの向き
        y0=await g.st("__camC.yaw");n0=await g.nframes()
        await g.hold([0,END],"false",4000,steer=False)
        y1=await g.st("__camC.yaw");
        sp=await g.pg.evaluate(f"(()=>{{const F=__rec.f.slice({n0});const o=[];for(let i=1;i<F.length;i++){{if(!F[i].P||!F[i-1].P||F[i].b!=='{'cwwalk' if st=='crouch' else 'covm'}'||F[i-1].b!==F[i].b)continue;o.push(Math.hypot(F[i].P[0]-F[i-1].P[0],F[i].P[1]-F[i-1].P[1])/F[i].dt);}}return o;}})()")
        dy=abs((y1-y0+3.14159)%(6.28318)-3.14159)*57.3
        log('A. 壁沿いを歩いてもカメラの向きは変わらない（ドラッグなし）',dy<3,{'カメラの向きの変化(度)':round(dy,1)})
        if st=='crouch' and sp:
            s2=sorted(sp[3:]) if len(sp)>6 else sorted(sp)
            log('B. 壁沿いのしゃがみ歩きの進む速さ（止まらない）',s2[0]>0.15*s2[-1],{'最小(m/秒)':round(s2[0],2),'中央':round(s2[len(s2)//2],2),'最大':round(s2[-1],2),'フレーム数':len(s2)})
        # 端まで行って構える
        await g.hold([0,END],"(COV.on&&covEnd())||(CW.on&&CW.end)",40000,steer=False);await g.release();await g.wait(800)
        await g.tap('#aimB');ok=await g.until("CA.on&&PAD.band==='caim'",20000);await g.wait(2000)
        a0=await g.st(AIM);log('C. 端で構えると角で構える',ok,a0)
        if SHOT:await g.pg.screenshot(path=f'{SHOT}/aim_{wp}_{st}_0.png')
        # スティックで右へ・左へ・上へ・下へ
        for lab,(sx,sy) in [('右',(1,0)),('左',(-1,0)),('上',(0,-1)),('下',(0,1))]:
            await g.stick(sx,sy,.9);await g.wait(1500);await g.release();await g.wait(1200)
            a=await g.st(AIM);d=(a['狙いの左右(度)']-a0['狙いの左右(度)'],a['狙いの上下(度)']-a0['狙いの上下(度)'])
            want={'右':d[0]!=0,'左':True,'上':d[1]>3,'下':True}[lab]
            atlim=False
            log(f'C. スティックを{lab}へ倒すと狙いが動く'+('（壁の側の端にいるので動かない）' if atlim else ''),abs(d[0])>3 or abs(d[1])>3 or atlim,{'左右の変化(度)':round(d[0],1),'上下の変化(度)':round(d[1],1),**{k:a[k] for k in['レティクルと銃の向きのずれ(度)','カメラが箱の中','CA']}})
            a0=a
        # 画面のドラッグ（スティックやボタンのない所）
        await g.pg.mouse.move(200,330);await g.pg.mouse.down();await g.pg.mouse.move(280,260,steps=10);await g.pg.mouse.up();await g.wait(1500)
        a=await g.st(AIM);d=(a['狙いの左右(度)']-a0['狙いの左右(度)'],a['狙いの上下(度)']-a0['狙いの上下(度)'])
        log('C. 画面を右上へドラッグすると狙いが動く（右と上）',abs(d[0])>3 and abs(d[1])>3,{'左右の変化(度)':round(d[0],1),'上下の変化(度)':round(d[1],1),**{k:a[k] for k in['レティクルと銃の向きのずれ(度)','カメラが箱の中','CA']}})
        if SHOT:await g.pg.screenshot(path=f'{SHOT}/aim_{wp}_{st}_1.png')
        # 範囲の両端（Shuji の絵）: 左へ倒し続ける → 壁の端の面に沿って真っすぐ向こう（壁に垂直、-n）。右へ倒し続ける → 壁の延長方向（e）
        ANG="""(w)=>{const D=__dbg,V=D.T.Vector3;D.root.updateMatrixWorld(true);const G=D.GUN[lastS.gunType];const mz=G.g.localToWorld(new V(...G.muz)),bk=G.g.localToWorld(new V(G.muz[0],G.muz[1],G.muz[2]-.3));const b=mz.sub(bk);const l=Math.hypot(b.x,b.z);
         const d=w==='n'?[-CA.n[0],-CA.n[1]]:[CA.e[0],CA.e[1]];let c=0;G.g.traverse(m=>{if(m.isMesh){const pos=m.geometry.attributes.position;for(let k=0;k<pos.count;k+=4){const p=new V().fromBufferAttribute(pos,k).applyMatrix4(m.matrixWorld);for(const bx of TPS.boxes){if(bx.h<.5)continue;if(p.x>bx.x0+.005&&p.x<bx.x1-.005&&p.z>bx.z0+.005&&p.z<bx.z1-.005&&p.y<bx.h)c++;}}}});
         return[+(Math.acos(Math.max(-1,Math.min(1,(b.x*d[0]+b.z*d[1])/l)))*57.3).toFixed(1),c];}"""
        nat=await g.st('CA.nat')  # 逆側（壁が狙いの右）では左右が入れ替わる
        for lab,sx,w,name in ([('左','-1','n','壁に垂直（壁の端の面に沿って真っすぐ向こう）'),('右','1','e','壁の延長方向')] if nat else [('右','1','n','壁に垂直（壁の端の面に沿って真っすぐ向こう）'),('左','-1','e','壁の延長方向')]):
            await g.stick(float(sx),0,1);await g.wait(9000);await g.release();await g.wait(1500)
            a=await g.st(AIM);ang,pen=await g.pg.evaluate(ANG,w)
            log(f'C. スティックを{lab}へ倒し続けると、{name}まで狙える（銃は壁に入らない）',ang<3 and pen==0,{'向きの差(度)':ang,'銃が壁や物に入る点':pen,**{k:a[k] for k in['レティクルと銃の向きのずれ(度)','カメラが箱の中','CA']}})
            if SHOT:await g.pg.screenshot(path=f'{SHOT}/aim_{wp}_{st}_{w}.png')

        J=await g.joints(0);pops=await g.pops(0)
        log('飛び',not pops,pops[:3]);log('可動域',not J['可動域'],{k:v['n'] for k,v in J['可動域'].items()})
        await g.tap('#lowB');ok=await g.until("(COV.on||CW.on)&&!CA.on",20000);log('下げると壁際へ戻る',ok)
        log('エラー',not g.errs,g.errs[:3])
        print('まとめ',f"{sum(res)}/{len(res)}");await g.browser.close()
asyncio.run(main())
