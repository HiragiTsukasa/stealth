# 自動エイム 見せ方の比較ページ（ゲームそのものに、的・自動エイム・誤差のある射撃・見せ方 3 案を重ねる。ゲームのソースは変えない）
# build_pp.py のあとに実行する
import re
s=open('dist/posture-proto.html').read().replace("__padTo();frame();","window.__classic=1;/* 比較・試作ページは前の操作のまま（親指 1 本の操作 thumb.js を使わない） */__padTo();frame();",1)
if 'TPS.shotDir=' in s:
    # 自動エイムを本体に入れた（2026-11-28、src/js/autoaim.js）ので、このページは作り直さない（dist/review-autoaim.html は決める前のもの）
    print('skip: 自動エイムは本体に入れ済み');raise SystemExit
a="__padTo();frame();"
assert s.count(a)==1
inj=r"""
{
const st=document.createElement('style');st.textContent=`#aabar{position:fixed;left:8px;right:8px;top:calc(8px + env(safe-area-inset-top));z-index:50;display:flex;flex-direction:column;gap:5px;font-family:-apple-system,"Hiragino Sans",sans-serif}
 #aabar .row{display:grid;gap:5px}#aabar .r3{grid-template-columns:repeat(3,1fr)}#aabar .r2{grid-template-columns:repeat(2,1fr)}
 #aabar .b{padding:7px 3px;border-radius:10px;background:rgba(20,22,27,.8);border:1px solid #4a505c;color:#e8eaee;font-size:12px;text-align:center;transition:background .2s,border-color .2s}
 #aabar .b.on{background:#f2a93b;border-color:#f2a93b;color:#1b1b1b}
 #aabar .d{padding:6px 9px;border-radius:10px;background:rgba(20,22,27,.75);color:#d8dbe1;font-size:11.5px;line-height:1.5}#aabar .d b{color:#f2a93b}
 #pstate,#wpG,#stG,#reticle{display:none!important}
 #aaov{position:fixed;inset:0;pointer-events:none;z-index:7}
 #aaov .circ{position:absolute;border:2px solid rgba(255,255,255,.95);border-radius:50%;box-shadow:0 0 3px #000,inset 0 0 3px #000;transition:opacity .2s}
 #aaov .dot{position:absolute;width:6px;height:6px;margin:-3px;border-radius:50%;background:#ff4d4d;box-shadow:0 0 2px #000}
 #aaov .brk{position:absolute;border:3px solid #ffd24a;filter:drop-shadow(0 0 2px #000)}
 #aaov .pct{position:absolute;font:700 13px -apple-system,"Hiragino Sans",sans-serif;color:#ffd24a;text-shadow:0 0 3px #000,0 0 2px #000;white-space:nowrap}
 #aaov .hit{position:absolute;font:700 14px -apple-system,"Hiragino Sans",sans-serif;color:#fff;text-shadow:0 0 3px #e33,0 0 2px #000;transition:transform .5s,opacity .5s}
 #aahud{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(200px + env(safe-area-inset-bottom));z-index:8;padding:5px 12px;border-radius:14px;background:rgba(0,0,0,.55);color:#eee;font:12px -apple-system,"Hiragino Sans",sans-serif;pointer-events:none;white-space:nowrap}`;
document.head.appendChild(st);
const bar=document.createElement('div');bar.id='aabar';document.body.appendChild(bar);
const ov=document.createElement('div');ov.id='aaov';document.body.appendChild(ov);
const hud=document.createElement('div');hud.id='aahud';document.body.appendChild(hud);
const S={v:'A',sw:'flick',sc:'nat',wp:'rf',demo:1};
const SWD={flick:'<b>フリック</b>：画面を左右に軽くはらうと、その向きの隣の的へ切り替わる（はらっている間はカメラが指に少し付いてくる）',drag:'<b>ドラッグで選ぶ</b>：ドラッグしている間は狙いとカメラが指に付いて自由に動き、離したとき一番近い的に吸い付く'};
const DESC={A:'<b>案A 吸い付く円</b>：レティクルが的に吸い付き、誤差の大きさを円で見せる。構え続けると円が縮む（撃つと円の中のどこかに飛ぶ）',
 B:'<b>案B ロックオン枠と命中率</b>：狙っている的を角カッコで囲み、いま撃ったときの命中率を数字で出す。画面の中央には何も出さない',
 C:'<b>案C 足元の輪だけ</b>：画面には何も出さず、狙っている的の足元に輪を出す。輪の色で誤差を見せる（橙＝広い、緑＝狭い）'};
const mk=(cls,items,key)=>{const r=document.createElement('div');r.className='row '+cls;items.forEach(([v,n])=>{const d=document.createElement('div');d.className='b';d.textContent=n;d.dataset.k=key;d.dataset.v=v;d.onclick=()=>{S[key]=v;apply(key);};r.appendChild(d);});bar.appendChild(r);};
mk('r2',[['flick','切り替え: フリック'],['drag','切り替え: ドラッグで選ぶ']],'sw');
mk('r2',[['nat','角で構える'],['free','普段の構え']],'sc');
mk('r2',[['rf','ライフル'],['hg','拳銃']],'wp');
const desc=document.createElement('div');desc.className='d';bar.appendChild(desc);
const V=THREE.Vector3;

// ---------- 的（立っている人形） ----------
const TG=[];
const mkTarget=(x,z,sc)=>{const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);const m=new THREE.MeshStandardMaterial({color:0x8a2f2f,roughness:.8}),dk=new THREE.MeshStandardMaterial({color:0x2a2a30,roughness:.9}),sk=new THREE.MeshStandardMaterial({color:0xd9b38c,roughness:.8});
 const bx=(w,h,d,y,mat,xo=0)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);b.position.set(xo,y,0);b.castShadow=true;g.add(b);return b;};
 bx(.1,.44,.1,.22,dk,.07);bx(.1,.44,.1,.22,dk,-.07);const body=bx(.32,.42,.2,.65,m);const hd=new THREE.Mesh(new THREE.SphereGeometry(.15,16,12),sk);hd.position.y=1.0;hd.castShadow=true;g.add(hd);
 const ring=new THREE.Mesh(new THREE.RingGeometry(.32,.4,40),new THREE.MeshBasicMaterial({color:0x40ff70,transparent:true,opacity:0,depthWrite:false}));ring.rotation.x=-Math.PI/2;ring.position.y=.02;g.add(ring);
 const t={g,body,hd,ring,mat:m,sc,flash:0,pos:()=>new V(x,.72,z)};TG.push(t);return t;};
// 角で構える場面: 左の廊下の壁（x=-3.2、z=6〜12）の -z の端を回り込んだ向こう（開けている）。壁に垂直（-x）から壁の延長（-z）までの 90° の中に 3 体
mkTarget(-7.0,5.6,'nat');mkTarget(-7.2,2.0,'nat');mkTarget(-4.3,0.2,'nat');
window.__mkTarget=mkTarget;window.__aaE=()=>{const e=piv(),L=AA.lock;const p=L?L.pos():e;return[+e.y.toFixed(2),+(Math.atan2(p.y-e.y,Math.hypot(p.x-e.x,p.z-e.z))).toFixed(2),+(borePitch()||0).toFixed(2),+e.distanceTo(p).toFixed(1)];};// 確かめ用
// 普段の構えの場面: (0,0) から -z の方向に 3 体（柱の陰にもう 1 体）
mkTarget(-2.6,-10,'free');mkTarget(1.6,-12,'free');mkTarget(4.4,-10,'free');mkTarget(0,-8.6,'free');

// ---------- 見えるか（壁や箱にさえぎられない） ----------
const segBlocked=(p0,p1)=>{const d=p1.clone().sub(p0);for(const b of TPS.boxes){if(b.h<.2)continue;let t0=0,t1=1,ok=true;
 for(const[a0,a1,o,dd]of[[b.x0,b.x1,p0.x,d.x],[0,b.h,p0.y,d.y],[b.z0,b.z1,p0.z,d.z]]){if(Math.abs(dd)<1e-9){if(o<a0||o>a1){ok=false;break;}continue;}let u0=(a0-o)/dd,u1=(a1-o)/dd;if(u0>u1)[u0,u1]=[u1,u0];t0=Math.max(t0,u0);t1=Math.min(t1,u1);if(t0>t1){ok=false;break;}}
 if(ok&&t1>.02&&t0<.98)return true;}return false;};

// ---------- 自動エイム ----------
const AA={lock:null,t:0,base:0,shots:0,hits:0,lastShot:0,sw:0};window.__AA=AA;
window.__aaDbg=()=>TG.filter(t=>t.sc==='nat').map(t=>{const e=eye(),p=t.pos(),dx=p.x-e.x,dz=p.z-e.z,L=Math.hypot(dx,dz);return{t:[p.x,p.z],eye:[+e.x.toFixed(2),+e.y.toFixed(2),+e.z.toFixed(2)],dist:+L.toFixed(1),blocked:segBlocked(e,p),n:+((dx/L)*-CA.n[0]+(dz/L)*-CA.n[1]).toFixed(2),e:+((dx/L)*CA.e[0]+(dz/L)*CA.e[1]).toFixed(2),inRange:inRange(t)};});
const RANGE={rf:20,hg:12},E0={rf:3,hg:5},EMIN={rf:.5,hg:1.5};
const err=()=>{const k=PAD.sst==='crouch'?.7:1,w=PAD.wp||'rf';return(EMIN[w]+(E0[w]-EMIN[w])*Math.exp(-AA.t/.25))*k;};// 度
// 見えるか・どこを狙うかは銃口の位置から（角で構えるときは体の中心が角の手前にあるので、体の中心からだと角の向こうがほとんど隠れる）
const eye=()=>{const G=PAD.wp&&GUN[PAD.wp];if(G&&G.g.visible&&aimedNow()){G.g.updateMatrixWorld(true);const m=G.g.localToWorld(new V(...G.muz));return m;}return new V(TPS.pos.x,PAD.sst==='crouch'?.75:1.05,TPS.pos.z);};
const inRange=t=>{const e=eye(),p=t.pos(),dx=p.x-e.x,dz=p.z-e.z,L=Math.hypot(dx,dz);if(L>RANGE[PAD.wp])return false;if(segBlocked(e,p))return false;
 if(CA.on){const d=[dx/L,dz/L];return d[0]*-CA.n[0]+d[1]*-CA.n[1]>-.05&&d[0]*CA.e[0]+d[1]*CA.e[1]>-.05;}
 const yaw=Math.atan2(dx,dz);return Math.abs(wrapA(yaw-AA.base))<30*Math.PI/180;};
const aimedNow=()=>PAD.wp&&(PAD.md!=='low'||PAD.firing)&&(CA.on?PAD.band==='caim':!COV.on&&!CW.on);
const pickNearest=()=>{const c=TG.filter(inRange);if(!c.length)return null;const fy=PAD.Y;c.sort((a,b)=>{const ya=Math.atan2(a.pos().x-TPS.pos.x,a.pos().z-TPS.pos.z),yb=Math.atan2(b.pos().x-TPS.pos.x,b.pos().z-TPS.pos.z);return Math.abs(wrapA(ya-fy))-Math.abs(wrapA(yb-fy));});return c[0];};
// dir: +1 = 画面の右の的へ、-1 = 左の的へ（画面の右は向きの角度が小さくなる側）
const switchTo=dir=>{const c=TG.filter(inRange);if(c.length<2||!AA.lock)return;const yaw=t=>Math.atan2(t.pos().x-TPS.pos.x,t.pos().z-TPS.pos.z);const y0=yaw(AA.lock);
 let best=null,bd=9;for(const t of c){if(t===AA.lock)continue;const d=wrapA(y0-yaw(t))*dir;if(d>0&&d<bd){bd=d;best=t;}}if(best){AA.lock=best;AA.t=0;}};
const boreBl=()=>{const G=GUN[PAD.wp];if(!G||!G.g.visible)return 0;G.g.updateMatrixWorld(true);const mz=G.g.localToWorld(new V(...G.muz)),bk=G.g.localToWorld(new V(G.muz[0],G.muz[1],G.muz[2]-.3));return wrapA(Math.atan2(mz.x-bk.x,mz.z-bk.z)-PAD.Y);};
let wasAim=false,stickLatch=0;
const borePitch=()=>{const G=GUN[PAD.wp];if(!G||!G.g.visible)return null;G.g.updateMatrixWorld(true);const mz=G.g.localToWorld(new V(...G.muz)),bk=G.g.localToWorld(new V(G.muz[0],G.muz[1],G.muz[2]-.3));return Math.asin(Math.max(-1,Math.min(1,(mz.y-bk.y)/mz.distanceTo(bk))));};
// ---------- 画面のドラッグで切り替える ----------
/* 狙いの向きを計る起点（銃口ではなく、銃身の延長の上で体の縦の軸にいちばん近い点）。
   銃口から計ると、近い的では狙いを変えるたびに銃口が動いて向きがまた変わり、上下・左右に毎フレーム振れていた（角のすぐそばの敵でカメラが暴れた原因） */
const pivRaw=()=>{const G=GUN[PAD.wp];if(!G||!G.g.visible||!aimedNow())return eye();G.g.updateMatrixWorld(true);const mz=G.g.localToWorld(new V(...G.muz)),bk=G.g.localToWorld(new V(G.muz[0],G.muz[1],G.muz[2]-.3));const b=mz.clone().sub(bk).normalize();const h=Math.hypot(b.x,b.z)||1;const k=((mz.x-TPS.pos.x)*b.x+(mz.z-TPS.pos.z)*b.z)/(h*h);return mz.clone().addScaledVector(b,-Math.max(0,k));};
const piv=()=>AA.pv?AA.pv.clone():pivRaw();
const pivUpd=dt=>{const r=pivRaw();if(!AA.pv||!aimedNow())AA.pv=r;else AA.pv.lerp(r,Math.min(1,dt*8));};
const lockYaw=()=>{if(!AA.lock)return PAD.Y;const e=piv(),p=AA.lock.pos();return Math.atan2(p.x-e.x,p.z-e.z);};
const aimYawNow=()=>AA.drag?(S.sw==='drag'?AA.drag.base+AA.drag.off:lockYaw()+AA.drag.off):lockYaw();
const nearestTo=(yaw,maxDeg)=>{let best=null,bd=maxDeg*Math.PI/180;for(const t of TG){if(!inRange(t))continue;const p=t.pos(),e=piv(),d=Math.abs(wrapA(Math.atan2(p.x-e.x,p.z-e.z)-yaw));if(d<bd){bd=d;best=t;}}return best;};
canvas.addEventListener('pointerdown',e=>{if(!aimedNow())return;S.demo=0;AA.drag={id:e.pointerId,lx:e.clientX,acc:0,off:0,base:lockYaw()};});
addEventListener('pointermove',e=>{const D=AA.drag;if(!D||e.pointerId!==D.id)return;const dx=e.clientX-D.lx;D.lx=e.clientX;dragMove(dx);});
const dragMove=dx=>{const D=AA.drag;if(!D)return;
 if(S.sw==='flick'){D.acc+=dx;D.off=Math.max(-.15,Math.min(.15,-D.acc*.004));if(Math.abs(D.acc)>45&&!D.done){switchTo(D.acc>0?1:-1);D.done=1;D.acc=0;D.off=0;}if(D.done)D.off=0;}/* フリック 1 回で切り替えは 1 回 */
 else{D.off-=dx*.003;D.off=Math.max(-1.6,Math.min(1.6,D.off));}};
const dragEnd=()=>{const D=AA.drag;if(!D)return;if(S.sw==='drag'){const t=nearestTo(D.base+D.off,25);if(t&&t!==AA.lock){AA.lock=t;AA.t=0;}}AA.drag=null;};
addEventListener('pointerup',e=>{if(AA.drag&&e.pointerId===AA.drag.id)dragEnd();});addEventListener('pointercancel',e=>{if(AA.drag&&e.pointerId===AA.drag.id)dragEnd();});
const up0=PAD.update;
PAD.update=(dt,cam,tgtV)=>{
 const aim=aimedNow();
 if(aim&&!wasAim){AA.base=PAD.Y;AA.lock=null;AA.t=0;AA.pc=0;AA.pv=null;}wasAim=aim;pivUpd(dt);
 if(aim){// スティックの左右で、隣の的へ切り替える（倒して戻すと 1 回）。体は動かさない
  const sx=PAD.sx;if(Math.abs(sx)>.6&&!stickLatch){stickLatch=1;switchTo(sx>0?1:-1);S.demo=0;}if(Math.abs(sx)<.3)stickLatch=0;
  // 狙っている的が一瞬見えなくなっても（体の向きを変える途中で銃口が動くなど）0.6 秒は狙い続ける
  if(AA.lock&&!inRange(AA.lock))AA.lost=(AA.lost||0)+dt;else AA.lost=0;
  if(!AA.drag&&(!AA.lock||AA.lost>.6)){AA.lock=pickNearest();AA.t=0;AA.lost=0;}
  if(!CA.on){PAD.sx=PAD.sy=PAD.m=0;}else{PAD.sx=PAD.sy=0;}
  if(AA.lock||AA.drag){const e=piv(),p=AA.lock?AA.lock.pos():e.clone().add(new V(Math.sin(PAD.Y),0,Math.cos(PAD.Y)).multiplyScalar(8)),yaw=aimYawNow(),bl=boreBl(),pit=AA.drag&&S.sw==='drag'?0:Math.atan2(p.y-e.y,Math.hypot(p.x-e.x,p.z-e.z));
   // 上下は、実際の銃口の上下の向きを見て、ずれを少しずつ詰める（構えの姿勢そのものに少し上向きのくせがあるため、計算で一度決めるだけだと 3° ほどずれた）
   if(CA.on&&CA.lim){CA.off=wrapA(yaw-bl-CA.yaw0);const bp=borePitch();if(bp!=null&&!(AA.drag&&S.sw==='drag'))AA.pc=Math.max(-.15,Math.min(.15,(AA.pc||0)+(pit-bp)*Math.min(1,dt*4)));CA.pitch=pit+(AA.pc||0);CA.dOff=0;CA.dPit=0;}
   else if(!CA.on){PAD.tgt=PAD.H+wrapA(yaw-bl-PAD.H);}
   AA.t+=dt;}
 }else{AA.lock=null;AA.drag=null;}
 up0(dt,cam,tgtV);
 // 的に吸い付いている間は、体の向きを速い 1 段のばね（0.3 秒ほどで止まる）で回す（普段の 3 段のばねだと、切り替えてから的が中央に来るまで 1 秒ほどかかった）
 if(aim&&(AA.lock||AA.drag)){const want=CA.on?CA.yaw0+CA.off:PAD.tgt;if(AA.ys==null){AA.ys=PAD.Y;AA.yv=PAD.vY||0;}
  // 1 フレームを 6 つに分けて計算する（長いフレームで 1 回に計算すると、速いばねは不安定になって体が大きく振れた）
  const g=AA.ys+wrapA(want-AA.ys),w=14,N=6,h=dt/N;for(let i=0;i<N;i++){const acc=w*w*(g-AA.ys)-2*w*AA.yv;AA.yv+=acc*h;AA.ys+=AA.yv*h;}
  PAD.Y=PAD.C=PAD.H=AA.ys;PAD.vY=PAD.vC=PAD.vH=AA.yv;PAD.lk=0;window.HEADING=PAD.Y;}
 else AA.ys=null;
 // 撃った瞬間: 誤差の円の中のどこかへ飛ぶ。的の体か頭に当たれば命中
 if(aim&&PAD.firing&&PAD.shotN>AA.lastShot){AA.lastShot=PAD.shotN;AA.shots++;
  const e=eye(),tgt=AA.lock?AA.lock.pos():e.clone().add(new V(Math.sin(PAD.Y),0,Math.cos(PAD.Y)).multiplyScalar(15));const d=tgt.clone().sub(e).normalize();
  const up=new V(0,1,0),r1=new V().crossVectors(d,up).normalize(),r2=new V().crossVectors(r1,d);const ang=err()*Math.PI/180*Math.sqrt(Math.random()),th=Math.random()*6.283;
  const dir=d.clone().addScaledVector(r1,Math.tan(ang)*Math.cos(th)).addScaledVector(r2,Math.tan(ang)*Math.sin(th)).normalize();
  let hit=false;if(AA.lock){const t=AA.lock;for(const[c,r]of[[t.g.position.clone().add(new V(0,.65,0)),.2],[t.g.position.clone().add(new V(0,1.0,0)),.15]]){const v=c.clone().sub(e),tt=v.dot(dir);if(tt>0&&v.clone().addScaledVector(dir,-tt).length()<r){hit=true;break;}}}
  if(hit){AA.hits++;AA.lock.flash=1;pop('命中',AA.lock.pos());}else pop('はずれ',e.clone().addScaledVector(dir,e.distanceTo(tgt)));}
 if(!PAD.firing)AA.lastShot=PAD.shotN;
 AA.lastShot=Math.min(AA.lastShot,PAD.shotN);};
const pops=[];const pop=(txt,P)=>{const el=document.createElement('div');el.className='hit';el.textContent=txt;if(txt==='はずれ'){el.style.color='#bbb';el.style.textShadow='0 0 3px #000';}ov.appendChild(el);pops.push({el,P:P.clone(),t:0});};

// ---------- 見せ方 ----------
const proj=p=>{const v=p.clone().project(camera);return{x:(v.x*.5+.5)*innerWidth,y:(-v.y*.5+.5)*innerHeight,z:v.z};};
const pxPerRad=()=>innerHeight/2/Math.tan(camera.fov*Math.PI/360);
const el=(cls)=>{const d=document.createElement('div');d.className=cls;ov.appendChild(d);return d;};
const circ=el('circ'),dot=el('dot'),pct=el('pct'),cand=el('circ');cand.style.borderStyle='dashed';cand.style.borderColor='rgba(255,210,74,.95)';const brk=[0,1,2,3].map(()=>el('brk'));
let last=performance.now();
(function draw(){requestAnimationFrame(draw);const now=performance.now(),dt=Math.min(.05,(now-last)/1000);last=now;
 const aim=aimedNow(),L=AA.lock;const showA=S.v==='A'&&aim,showB=S.v==='B'&&aim&&L;
 circ.style.opacity=showA?1:0;dot.style.opacity=showA?1:0;pct.style.opacity=showB?1:0;brk.forEach(b=>b.style.opacity=showB?1:0);
 const free=showA&&AA.drag&&S.sw==='drag';const cd=free?nearestTo(AA.drag.base+AA.drag.off,25):null;cand.style.opacity=cd?1:0;if(cd){const c2=proj(cd.pos());Object.assign(cand.style,{left:(c2.x-16)+'px',top:(c2.y-16)+'px',width:'32px',height:'32px'});}
 if(showA){const c=(L&&!free)?proj(L.pos()):{x:innerWidth/2,y:innerHeight/2};const r=Math.max(6,Math.tan(err()*Math.PI/180)*pxPerRad()*(L?15/Math.max(3,eye().distanceTo(L.pos())):1));
  Object.assign(circ.style,{left:(c.x-r)+'px',top:(c.y-r)+'px',width:2*r+'px',height:2*r+'px'});Object.assign(dot.style,{left:c.x+'px',top:c.y+'px'});}
 if(showB){const a=proj(L.g.position.clone().add(new V(0,1.18,0))),b=proj(L.g.position.clone());const h=Math.abs(b.y-a.y),w=h*.55,cx=(a.x+b.x)/2,cy=(a.y+b.y)/2,k=Math.min(14,h*.25);
  const box=[[cx-w/2,cy-h/2,'borderRight','borderBottom'],[cx+w/2-k,cy-h/2,'borderLeft','borderBottom'],[cx-w/2,cy+h/2-k,'borderRight','borderTop'],[cx+w/2-k,cy+h/2-k,'borderLeft','borderTop']];
  box.forEach(([x,y,n1,n2],i)=>{const s=brk[i].style;s.left=x+'px';s.top=y+'px';s.width=k+'px';s.height=k+'px';s.borderStyle='solid';s.borderWidth='3px';s.borderColor='#ffd24a';s[n1]='none';s[n2]='none';});
  const d=eye().distanceTo(L.pos()),rt=Math.atan2(.2,d)*180/Math.PI,p=Math.round(Math.min(1,(rt/err())**2)*100);pct.textContent='命中率 '+p+'%';pct.style.left=(cx+w/2+6)+'px';pct.style.top=(cy-h/2)+'px';}
 for(const t of TG){const on=S.v==='C'&&aim&&t===L;const e=err();const g=Math.max(0,Math.min(1,(E0[PAD.wp||'rf']-e)/(E0[PAD.wp||'rf']-EMIN[PAD.wp||'rf'])));
  t.ring.material.opacity+=((on?.85:0)-t.ring.material.opacity)*.25;t.ring.material.color.setRGB(1-.75*g,.55+.45*g,.15+.3*g);const sc=1+.6*(1-g);t.ring.scale.setScalar(sc);
  t.flash=Math.max(0,t.flash-dt*4);t.mat.emissive.setRGB(t.flash,t.flash*.9,t.flash*.9);}
 for(let i=pops.length-1;i>=0;i--){const p=pops[i];p.t+=dt;const c=proj(p.P);p.el.style.left=(c.x-18)+'px';p.el.style.top=(c.y-30-p.t*30)+'px';p.el.style.opacity=Math.max(0,1-p.t/.9);if(p.t>.9){p.el.remove();pops.splice(i,1);}}
 hud.textContent=aim?(AA.drag&&S.sw==='drag'?'ドラッグ中: 離すと一番近い的に吸い付く':L?'自動で狙っています（スティック左右・画面の'+(S.sw==='flick'?'フリック':'ドラッグ')+'で切り替え）':'範囲に的がいない（範囲の真ん中を向く）')+'　命中 '+AA.hits+' / '+AA.shots:'「構え」で自動エイム、「撃つ」で撃つ';})();

// ---------- 自動の実演（スティックやボタンに触ると止まる） ----------
let ph=0,pt=0,ph1=[0,0,0],sw=0;const stick=(w,m)=>{const c=camera.position,t=controls.target;const fx=t.x-c.x,fz=t.z-c.z,fl=Math.hypot(fx,fz);const f=[fx/fl,fz/fl],r=[-f[1],f[0]];const sx=w[0]*r[0]+w[1]*r[1],sy=-(w[0]*f[0]+w[1]*f[1]);const l=Math.hypot(sx,sy)||1;return[sx/l*m,sy/l*m,m];};
['#stk','#aimB','#fireB','#lowB'].forEach(q=>{const e=document.querySelector(q);if(e)e.addEventListener('pointerdown',()=>{S.demo=0;});});
const reset=()=>{ph=0;pt=0;CA.on=false;COV.on=false;CW.on=false;PAD.md='low';PAD.firing=false;PAD.sx=PAD.sy=PAD.m=0;PAD.wp=S.wp;PAD.st='stand';AA.hits=0;AA.shots=0;
 if(S.sc==='free'){TPS.pos.set(0,0,0);PAD.H=PAD.C=PAD.Y=PAD.tgt=Math.PI;}else TPS.pos.set(-2.4,0,8.0);};
const apply=(key)=>{bar.querySelectorAll('.b').forEach(d=>d.classList.toggle('on',S[d.dataset.k]===d.dataset.v));desc.innerHTML=SWD[S.sw]+'<br>見せ方は A（吸い付く円）。自動で 構える → 撃つ → 画面の操作で次の的へ切り替える をくり返します（画面・スティック・ボタンに触ると止まり、自分で操作できます）';if(key==='sw')AA.drag=null;if(key==='sc'||key==='wp'){S.demo=1;reset();}};
setInterval(()=>{if(!S.demo)return;const dt=.05;pt+=dt;
 if(S.sc==='free'){if(ph===0){PAD.md='aim';ph=3;pt=0;}}
 else{if(ph===0){if(!COV.on&&!CW.on)[PAD.sx,PAD.sy,PAD.m]=stick([-1,0],.7);else{ph=1;pt=0;PAD.sx=PAD.sy=PAD.m=0;}if(pt>12)reset();return;}
  if(ph===1){if(pt<.6)return; if(!covEnd()){if(pt<.7)ph1=stick([0,-1],.7);[PAD.sx,PAD.sy,PAD.m]=ph1;}else{PAD.sx=PAD.sy=PAD.m=0;ph=2;pt=0;}if(pt>15)reset();return;}
  if(ph===2){if(pt>.6){PAD.md='aim';ph=3;pt=0;}return;}}
 if(ph===3){// 構えて 1.2 秒待つ → 撃つ（1.4 秒）→ 離す → 次の的へ
  const c=pt%4.4;if(c<1.2){PAD.firing=false;}else if(c<2.6){if(!PAD.firing)PAD.startFire();}else{PAD.stopFire();
   if(c>2.8&&!sw&&AA.lock){sw=1;const others=TG.filter(t=>t!==AA.lock&&inRange(t));if(others.length){const tg=others[Math.floor(Math.random()*others.length)];const dy=wrapA(Math.atan2(tg.pos().x-TPS.pos.x,tg.pos().z-TPS.pos.z)-lockYaw());
    AA.drag={id:-1,lx:0,acc:0,off:0,base:lockYaw()};const px=-(S.sw==='flick'?Math.sign(dy)*60:dy/.003),n=S.sw==='flick'?4:16;let k=0;const iv=setInterval(()=>{if(!AA.drag||AA.drag.id!==-1){clearInterval(iv);return;}dragMove(px/n);k++;if(k>=n){clearInterval(iv);setTimeout(dragEnd,S.sw==='flick'?100:300);}},40);}}}
   if(c<1)sw=0;}},50);
window.__aaS=S;setTimeout(()=>{apply('sc');},300);
}
"""
s=s.replace(a,inj+a)
s=re.sub(r"<title>[^<]*</title>","<title>自動エイム 切り替えの比較</title>",s,count=1)
open('dist/review-autoaim.html','w').write(s);print('ok')
