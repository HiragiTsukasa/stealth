import asyncio,sys,json
from playwright.async_api import async_playwright
JS=r"""(args)=>{let [opt,st,wp,T,grid]=args;const D=window.__dbg,B=D.B,TT=D.T,V=TT.Vector3;
 let wall=null;D.scene.traverse(m=>{if(m.isMesh&&m.material&&m.material.color&&m.material.color.getHex()===0x6b6f78&&!wall)wall=new TT.Box3().setFromObject(m);});
 const EN=WALLAIM_GEO.ENEMY(st),E=new V(EN[0],.92,EN[1]);
 const inb=p=>p.x>wall.min.x+.005&&p.x<wall.max.x-.005&&p.z>wall.min.z+.005&&p.z<wall.max.z-.005&&p.y<wall.max.y;
 const hit=p=>{const d=p.clone().sub(E);let t0=0,t1=1;for(const a of['x','y','z']){const lo=a==='y'?0:wall.min[a],hi=wall.max[a];if(Math.abs(d[a])<1e-9){if(E[a]<lo||E[a]>hi)return false;continue;}let u=(lo-E[a])/d[a],v=(hi-E[a])/d[a];if(u>v)[u,v]=[v,u];t0=Math.max(t0,u);t1=Math.min(t1,v);if(t0>t1)return false;}return true;};
 const meas=()=>{const s=wallAim(opt,st,wp,T);D.applyS(s);D.root.rotation.y=s.yaw||0;D.scene.updateMatrixWorld(true);
  let gi=0;const G=D.GUN[wp];let mz=null;G.g.updateMatrixWorld(true);G.g.traverse(m=>{if(m.isMesh){const pos=m.geometry.attributes.position;for(let k=0;k<pos.count;k+=3){const p=new V().fromBufferAttribute(pos,k).applyMatrix4(m.matrixWorld);if(inb(p))gi++;}}});
  mz=G.g.localToWorld(new V(...G.muz));const bi=[],vis=[];for(const n of['head','chest','pelvis','handL','handR','foreL','foreR','shinL','shinR','footL','footR','thighL','thighR','armL','armR']){if(!B[n])continue;const p=B[n].getWorldPosition(new V());if(inb(p))bi.push(n);if(!hit(p))vis.push(n);}
  const hl=B.handL.getWorldPosition(new V());return{gi,bi,vis,muzVis:!hit(mz),hl:[hl.x,hl.y,hl.z],head:B.head.getWorldPosition(new V()).toArray()};};
 const W=WALLAIM;const Q=W[opt==='B'?'B':opt+(wp==='hg'?'H':'')][st];const save=JSON.stringify(Q);let best=null;
 for(const g of grid){Object.assign(Q,g);let pre=0;if(opt==='A'){const T0=T;T=2.0;const m0=meas();pre=m0.gi+m0.bi.length*10;T=T0;}const m=meas();let sc=m.gi*2+m.bi.length*20+pre*2;
  const feet=['footL','footR','shinL','shinR'].filter(n=>m.vis.includes(n)).length;
  if(!m.vis.includes('head')&&opt!=='C')sc+=15;if(!m.muzVis)sc+=15;
  if(opt==='A'){sc+=feet*3+m.vis.filter(n=>['chest','pelvis','thighL','thighR'].includes(n)).length*1.5+Math.abs((g.lean||0)-.22)*6;}
  if(opt==='C'){const c=WALLAIM_GEO.CORNER[st];const dx=m.hl[0]-c[0],dz=m.hl[2]-c[1];const d=Math.hypot(dx,dz);sc+=Math.abs(d-.035)*60+feet*1.5+m.vis.filter(n=>['chest','pelvis'].includes(n)).length*2;}
  if(!best||sc<best.sc)best={sc,g,m};}
 Object.assign(Q,best.g);return JSON.stringify(best);}"""
def rng(a,b,n): return [round(a+(b-a)*i/(n-1),3) for i in range(n)]
async def main():
    combos=sys.argv[1].split(',')
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-unsafe-swiftshader'])
        pg=await b.new_page(viewport={'width':390,'height':760});err=[];pg.on('pageerror',lambda e:err.append(str(e)))
        await pg.goto('http://localhost:8765/index.html');await pg.wait_for_timeout(5000)
        for c in combos:
            o,s,w=c.split('_')
            await pg.evaluate(f"Object.assign(__waS,{{opt:'{o}',st:'{s}',wp:'{w}'}});__waApply();window.__fz=3");await pg.wait_for_timeout(800)
            if s=='stand': xs,zs=(rng(-.05,.35,9),rng(.05,.5,10)) if o=='A' else (rng(.14,.34,11),rng(-.06,.2,14))
            else: xs,zs=(rng(-.4,.05,10),rng(-.05,.4,10)) if o=='A' else (rng(-.3,.1,11),rng(.1,.46,13))
            leans=[.15,.22,.3] if o=='A' else ([.08] if w=='rf' else [.1,.2,.3])
            grid=[{'at':[x,z],'lean':l} for x in xs for z in zs for l in leans]
            r=json.loads(await pg.evaluate(JS,[o,s,w,3.0,grid]))
            print(c,'点数',round(r['sc'],2),'値',r['g'],'見える',r['m']['vis'],'銃→壁',r['m']['gi'],'体→壁',r['m']['bi'],'銃口見える',r['m']['muzVis'],'左手',[round(v,2) for v in r['m']['hl']])
        print('err',err[:3]);await b.close()
asyncio.run(main())
