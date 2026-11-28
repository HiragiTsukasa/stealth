// ===================== 自動エイム（2026-11-28 Shuji「銃のエイム、壁際と同じ、オートエイムにして」） =====================
// 比較ページ（build_review_autoaim.py）で決めた形をゲームに入れた: 見せ方は案A「吸い付く円」、切り替えはスティックの左右とフリック（画面を左右に軽くはらう）
//  - 構えると、範囲の中で向いている向きにいちばん近い、立っている敵に吸い付く（範囲: 普段は正面の左右 30°、角で構えるときは角の向こうの 90°。ライフル 20m・拳銃 12m。壁や箱に隠れた敵は狙わない）
//  - 撃つと、誤差の円の中のどこかへ飛ぶ（ライフル 3°→0.5°、拳銃 5°→1.5°、構え続けると 0.25 秒ほどで縮む。しゃがむと 0.7 倍）
//  - 吸い付いている間は体の向きを速い 1 段のばねで回す。狙う向きは銃身の延長の上で体の縦の軸にいちばん近い点から計る（近い敵でカメラが暴れない）
//  - 範囲に敵がいないときは今までと同じ（スティックで向きを変えられる）
{const V=THREE.Vector3;
 {const st=document.createElement('style');st.textContent=`#reticle{display:none!important}
  #aaov{position:fixed;inset:0;pointer-events:none;z-index:4}
  #aaov .circ{position:absolute;border:2px solid rgba(255,255,255,.95);border-radius:50%;box-shadow:0 0 3px #000,inset 0 0 3px #000;transition:opacity .2s}
  #aaov .dot{position:absolute;width:6px;height:6px;margin:-3px;border-radius:50%;background:#ff4d4d;box-shadow:0 0 2px #000;transition:opacity .2s}`;document.head.appendChild(st);}
 const ov=document.createElement('div');ov.id='aaov';document.body.appendChild(ov);
 const TG=()=>TPS.enemies.filter(e=>!e.down&&!e.st||e.st==='stand');
 const tpos=e=>e.ch.localToWorld(new V(0,.08,0));
 const segBlocked=(p0,p1)=>{const d=p1.clone().sub(p0);for(const b of TPS.boxes){if(b.h<.2||b.enemy)continue;let t0=0,t1=1,ok=true;
  for(const[a0,a1,o,dd]of[[b.x0,b.x1,p0.x,d.x],[0,b.h,p0.y,d.y],[b.z0,b.z1,p0.z,d.z]]){if(Math.abs(dd)<1e-9){if(o<a0||o>a1){ok=false;break;}continue;}let u0=(a0-o)/dd,u1=(a1-o)/dd;if(u0>u1)[u0,u1]=[u1,u0];t0=Math.max(t0,u0);t1=Math.min(t1,u1);if(t0>t1){ok=false;break;}}
  if(ok&&t1>.02&&t0<.98)return true;}return false;};
 const AA=window.AA={lock:null,t:0,base:0,lastShot:0};
 const RANGE={rf:20,hg:12},E0={rf:3,hg:5},EMIN={rf:.5,hg:1.5};
 const err=()=>{const k=PAD.sst==='crouch'?.7:1,w=PAD.wp||'rf';return(EMIN[w]+(E0[w]-EMIN[w])*Math.exp(-AA.t/.25))*k;};// 度
 const aimedNow=()=>!!PAD.wp&&(PAD.md!=='low'||PAD.firing)&&(CA.on?PAD.band==='caim':!COV.on&&!CW.on)&&!(window.ACT&&ACT.busy());
 const muz=()=>{const G=PAD.wp&&GUN[PAD.wp];if(G&&G.g.visible){G.g.updateMatrixWorld(true);return[G.g.localToWorld(new V(...G.muz)),G.g.localToWorld(new V(G.muz[0],G.muz[1],G.muz[2]-.3))];}return null;};
 const eye=()=>{const m=aimedNow()&&muz();return m?m[0]:new V(TPS.pos.x,PAD.sst==='crouch'?.75:1.05,TPS.pos.z);};
 const inRange=t=>{const e=eye(),p=tpos(t),dx=p.x-e.x,dz=p.z-e.z,L=Math.hypot(dx,dz);if(L>RANGE[PAD.wp])return false;if(segBlocked(e,p))return false;
  if(CA.on){const d=[dx/L,dz/L];return d[0]*-CA.n[0]+d[1]*-CA.n[1]>-.05&&d[0]*CA.e[0]+d[1]*CA.e[1]>-.05;}
  return Math.abs(wrapA(Math.atan2(dx,dz)-AA.base))<30*Math.PI/180;};
 const yawTo=t=>{const p=tpos(t);return Math.atan2(p.x-TPS.pos.x,p.z-TPS.pos.z);};
 const pickNearest=()=>{const c=TG().filter(inRange);if(!c.length)return null;c.sort((a,b)=>Math.abs(wrapA(yawTo(a)-PAD.Y))-Math.abs(wrapA(yawTo(b)-PAD.Y)));return c[0];};
 // dir: +1 = 画面の右の的へ、-1 = 左の的へ（画面の右は向きの角度が小さくなる側）
 const switchTo=dir=>{const c=TG().filter(inRange);if(c.length<2||!AA.lock)return;const y0=yawTo(AA.lock);let best=null,bd=9;
  for(const t of c){if(t===AA.lock)continue;const d=wrapA(y0-yawTo(t))*dir;if(d>0&&d<bd){bd=d;best=t;}}if(best){AA.lock=best;AA.t=0;}};
 const boreBl=()=>{const m=muz();if(!m)return 0;return wrapA(Math.atan2(m[0].x-m[1].x,m[0].z-m[1].z)-PAD.Y);};
 const borePitch=()=>{const m=muz();if(!m)return null;return Math.asin(Math.max(-1,Math.min(1,(m[0].y-m[1].y)/m[0].distanceTo(m[1]))));};
 // 狙いの向きを計る起点: 銃身の延長の上で体の縦の軸にいちばん近い点
 const pivRaw=()=>{const m=aimedNow()&&muz();if(!m)return eye();const[mz,bk]=m;const b=mz.clone().sub(bk).normalize();const h=Math.hypot(b.x,b.z)||1;const k=((mz.x-TPS.pos.x)*b.x+(mz.z-TPS.pos.z)*b.z)/(h*h);return mz.clone().addScaledVector(b,-Math.max(0,k));};
 const piv=()=>AA.pv?AA.pv.clone():pivRaw();
 const pivUpd=dt=>{const r=pivRaw();if(!AA.pv||!aimedNow())AA.pv=r;else AA.pv.lerp(r,Math.min(1,dt*8));};
 const lockYaw=()=>{if(!AA.lock)return PAD.Y;const e=piv(),p=tpos(AA.lock);return Math.atan2(p.x-e.x,p.z-e.z);};
 const aimYawNow=()=>lockYaw()+(AA.drag?AA.drag.off:0);
 // フリック: 吸い付いている間、画面を左右に軽くはらうと隣の的へ（はらっている間はカメラが指に少し付く。1 回のはらいで切り替えは 1 回）
 canvas.addEventListener('pointerdown',e=>{if(!aimedNow()||!AA.lock)return;AA.drag={id:e.pointerId,lx:e.clientX,acc:0,off:0};});
 addEventListener('pointermove',e=>{const D=AA.drag;if(!D||e.pointerId!==D.id)return;const dx=e.clientX-D.lx;D.lx=e.clientX;
  D.acc+=dx;D.off=Math.max(-.15,Math.min(.15,-D.acc*.004));if(Math.abs(D.acc)>45&&!D.done){switchTo(D.acc>0?1:-1);D.done=1;D.acc=0;}if(D.done)D.off=0;});
 const dragEnd=e=>{if(AA.drag&&e.pointerId===AA.drag.id)AA.drag=null;};addEventListener('pointerup',dragEnd);addEventListener('pointercancel',dragEnd);
 let wasAim=false,stickLatch=0;
 const up0=PAD.update;
 PAD.update=(dt,cam,tgtV)=>{const aim=aimedNow();
  if(aim&&!wasAim){AA.base=PAD.Y;AA.lock=null;AA.t=0;AA.pc=0;AA.pv=null;}wasAim=aim;pivUpd(dt);let sv=null;
  if(aim){if(AA.lock&&!inRange(AA.lock))AA.lost=(AA.lost||0)+dt;else AA.lost=0;
   if(AA.lock&&!TG().includes(AA.lock))AA.lost=1;// 倒れた敵からはすぐ離れる
   if(!AA.drag&&(!AA.lock||AA.lost>.6)){const n=pickNearest();if(n!==AA.lock){AA.lock=n;AA.t=0;}AA.lost=0;}
   if(AA.lock){// スティックの左右で隣の的へ（倒して戻すと 1 回）。吸い付いている間は体を動かさない
    const sx=PAD.sx;if(Math.abs(sx)>.6&&!stickLatch){stickLatch=1;switchTo(sx>0?1:-1);}if(Math.abs(sx)<.3)stickLatch=0;
    sv=[PAD.sx,PAD.sy,PAD.m];if(!CA.on)PAD.sx=PAD.sy=PAD.m=0;else PAD.sx=PAD.sy=0;
    const e=piv(),p=tpos(AA.lock),yaw=aimYawNow(),bl=boreBl(),pit=Math.atan2(p.y-e.y,Math.hypot(p.x-e.x,p.z-e.z));
    // 上下は、実際の銃口の上下の向きを見て、ずれを少しずつ詰める（上限 ±0.15 rad）
    if(CA.on&&CA.lim){CA.off=wrapA(yaw-bl-CA.yaw0);const bp=borePitch();if(bp!=null)AA.pc=Math.max(-.15,Math.min(.15,(AA.pc||0)+(pit-bp)*Math.min(1,dt*4)));CA.pitch=pit+(AA.pc||0);CA.dOff=0;CA.dPit=0;}
    else if(!CA.on)PAD.tgt=PAD.H+wrapA(yaw-bl-PAD.H);
    AA.t+=dt;}
   else{AA.base=PAD.Y;stickLatch=0;}// 範囲に敵がいない: 今までと同じくスティックで向きを変えられる（範囲は向いている向きについていく）
  }else{AA.lock=null;AA.drag=null;}
  up0(dt,cam,tgtV);if(sv)[PAD.sx,PAD.sy,PAD.m]=sv;
  // 吸い付いている間は、体の向きを速い 1 段のばね（w=14、1 フレームを 6 つに分けて計算）
  if(aim&&AA.lock){const want=CA.on?CA.yaw0+CA.off:PAD.tgt;if(AA.ys==null){AA.ys=PAD.Y;AA.yv=PAD.vY||0;}
   const g=AA.ys+wrapA(want-AA.ys),w=14,N=6,h=dt/N;for(let i=0;i<N;i++){const acc=w*w*(g-AA.ys)-2*w*AA.yv;AA.yv+=acc*h;AA.ys+=AA.yv*h;}
   PAD.Y=PAD.C=PAD.H=AA.ys;PAD.vY=PAD.vC=PAD.vH=AA.yv;PAD.lk=0;window.HEADING=PAD.Y;}
  else AA.ys=null;};
 // 撃った弾の向き: 吸い付いているときは、銃口から的へ、誤差の円の中のどこか（TPS.onShot が使う）
 TPS.shotDir=o=>{if(!aimedNow()||!AA.lock)return null;const d=tpos(AA.lock).sub(o).normalize();const up=new V(0,1,0),r1=new V().crossVectors(d,up).normalize(),r2=new V().crossVectors(r1,d);
  const ang=err()*Math.PI/180*Math.sqrt(Math.random()),th=Math.random()*6.283;return d.addScaledVector(r1,Math.tan(ang)*Math.cos(th)).addScaledVector(r2,Math.tan(ang)*Math.sin(th)).normalize();};
 // 見せ方 A: 吸い付く円（誤差の大きさ）と赤い点。的がいないときは画面の中央
 const el=c=>{const d=document.createElement('div');d.className=c;ov.appendChild(d);return d;};const circ=el('circ'),dot=el('dot');
 const proj=p=>{const v=p.clone().project(camera);return{x:(v.x*.5+.5)*innerWidth,y:(-v.y*.5+.5)*innerHeight};};
 const pxPerRad=()=>innerHeight/2/Math.tan(camera.fov*Math.PI/360);
 const sm={x:null,y:null,r:null};
 (function draw(){requestAnimationFrame(draw);const aim=aimedNow(),L=AA.lock;circ.style.opacity=aim?1:0;dot.style.opacity=aim?1:0;if(!aim){sm.x=null;return;}
  const m=muz();const c=L?proj(tpos(L)):m?proj(m[0].clone().add(m[0].clone().sub(m[1]).normalize().multiplyScalar(15))):{x:innerWidth/2,y:innerHeight/2};const r=Math.max(6,Math.tan(err()*Math.PI/180)*pxPerRad()*(L?15/Math.max(3,eye().distanceTo(tpos(L))):1));
  // 的を切り替えたとき円がポンと飛ばないよう、少しだけ追わせる
  if(sm.x==null){sm.x=c.x;sm.y=c.y;sm.r=r;}else{sm.x+=(c.x-sm.x)*.45;sm.y+=(c.y-sm.y)*.45;sm.r+=(r-sm.r)*.45;}
  Object.assign(circ.style,{left:(sm.x-sm.r)+'px',top:(sm.y-sm.r)+'px',width:2*sm.r+'px',height:2*sm.r+'px'});Object.assign(dot.style,{left:sm.x+'px',top:sm.y+'px'});})();
 window.__AAdbg={aimedNow,inRange,TG,tpos,err};
}
