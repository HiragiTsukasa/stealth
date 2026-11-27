
// ===================== 壁の角で構える（案C 角で銃を支える）: 壁際の端で構えると、角の縁に支える手を当てて構える =====================
// 立ちの張り付き・しゃがみ壁際のどちらでも、壁の端にいるときに構える（撃つ）と入る。構えを下げると壁際へ戻る
// 右利きで自然な側（構える向きから見て壁が左）では支える手を角の縁に当てる。逆側は銃が壁に当たらない所まで体を出し、カメラは左肩越し
const CA={on:false,ret:false,st:'stand',c:null,e:null,n:null,nat:true,off:0,pos:null,yaw0:0,lean:0,save:null};window.CA=CA;
// 角からの位置（e: 壁の端の先へ, n: 壁から離れる向き）と傾け
const CAT={stand:{rf:[-.19,.29,.08],hg:[-.15,.35,.2]},crouch:{rf:[-.24,.28,.08],hg:[-.12,.28,.3]}};window.CAT=CAT;
const caAimed=()=>!!PAD.wp&&(PAD.md!=='low'||PAD.firing);
const caD=()=>[CA.e[0]*.34-CA.n[0]*.94,CA.e[1]*.34-CA.n[1]*.94];// 角を回り込んだ先の向き
function caTarget(){const T=CAT[CA.st][PAD.wp||'rf'];const ce=T[0]+(CA.nat?0:CA.st==='crouch'?.36:.3),cn=T[1];
 CA.pos=[CA.c[0]+CA.e[0]*ce+CA.n[0]*cn,CA.c[1]+CA.e[1]*ce+CA.n[1]*cn];
 const D=caD(),en=[CA.c[0]+D[0]*4.5,CA.c[1]+D[1]*4.5];CA.yaw0=Math.atan2(en[0]-CA.pos[0],en[1]-CA.pos[1]);CA.lean=(CA.nat?1:-1)*T[2];}
function caStart(st,c,e,n,save){Object.assign(CA,{on:true,ret:false,st,c,e,n,off:0,save,hi:null});const D=caD(),left=[D[1],-D[0]];CA.nat=(-n[0]*left[0]-n[1]*left[1])>0;caTarget();}
function caEnd(){const S=CA.save;CA.on=false;CA.ret=false;
 if(S.k==='cov')Object.assign(COV,S.d,{on:true,push:0,away:0,peek:0,mv:false,edge:false});else Object.assign(CW,S.d,{on:true,push:0,away:0,mv:false});}
// 毎フレーム: 構えている間は左右で狙いを少し振れる（壁の側へはほとんど振れない）。構えを下げたら元の壁際へ戻る
function caUpdate(dt){if(PAD.sst!==CA.st&&PAD.st!==CA.st){CA.on=false;return;}
 if(!CA.ret&&!caAimed())CA.ret=true;if(CA.ret&&caAimed())CA.ret=false;
 if(!CA.ret){caTarget();const s=CA.nat?1:-1;CA.off=Math.max(s>0?-.6:0,Math.min(s>0?.03:.6,CA.off-PAD.sx*Math.abs(PAD.sx)*1.4*dt));}}
function caBand(){const P=TPS.pos;
 if(CA.ret){PAD.tgt=PAD.H+wrapA(CA.save.tgt-PAD.H);const d=Math.hypot(P.x-CA.save.p[0],P.z-CA.save.p[1]);
  if(d<.03&&Math.abs(wrapA(CA.save.tgt-PAD.Y))<.12){caEnd();return CA.save.k==='cov'?'cov':'cwidle';}return 'turn';}
 const y=CA.yaw0+CA.off;PAD.tgt=PAD.H+wrapA(y-PAD.H);const d=Math.hypot(P.x-CA.pos[0],P.z-CA.pos[1]);
 // 角の位置へ向かっている間は銃を下げたまま（着いてから構える）。着いたあとの小さな狙い直しは足を踏まずに体ごと回す
 CA.appr=d>.05||Math.abs(wrapA(y-PAD.Y))>.5;return CA.appr?'turn':'idle';}
{const _po=padO;padO=function(){const o=_po();if(window.CA&&CA.on&&!CA.ret&&CA.appr&&o.wp&&o.md!=='low')o.md='low';return o;};}
// 張り付き中（壁の端以外）は銃を構えられない。構え・撃つボタンも薄くする
function caLock(){const lock=(COV.on&&!covEnd())||(CW.on&&!CW.end);if(lock&&PAD.wp&&(PAD.md!=='low'||PAD.firing)){PAD.md='low';PAD.firing=false;}
 for(const q of['#aimB','#fireB']){const b=document.querySelector(q);if(b)b.classList.toggle('walllock',!!(lock&&PAD.wp));}return lock;}
{const st=document.createElement('style');st.textContent='.walllock{opacity:.3!important;pointer-events:none!important;transition:opacity .2s}';document.head.appendChild(st);}
{const _pre=window.COVpre;window.COVpre=(dt,cam,tgtV)=>{
  if(CA.on){caUpdate(dt);return;}caLock();
  if(COV.on&&caAimed()&&PAD.st==='stand'&&PAD.sst==='stand'&&curM==='pad'){const lo=COV.a0+COV_EDGE+.04,hi=COV.a1-COV_EDGE-.04;const end=COV.along<=lo?-1:COV.along>=hi?1:0;
   if(end){const ea=end>0?COV.a1:COV.a0;const c=COV.ax==='x'?[ea,COV.face]:[COV.face,ea],e=COV.ax==='x'?[end,0]:[0,end];
    caStart('stand',c,e,COV.n.slice(),{k:'cov',d:{...COV},p:[TPS.pos.x,TPS.pos.z],tgt:Math.atan2(COV.n[0],COV.n[1])});COV.on=false;return;}}
  _pre(dt,cam,tgtV);};}
{const _cb=window.CWband;window.CWband=(band,dt,cam,tgtV)=>{
  if(CA.on)return caBand();
  if(CW.on&&CW.end&&caAimed()&&PAD.st==='crouch'&&curM==='pad'){const t=CW.t,dA=CW.dir*(CW.ax==='x'?t[0]:t[1]),sg=Math.sign(dA)||1;const ea=sg>0?CW.a1:CW.a0;
   const c=CW.ax==='x'?[ea,CW.face]:[CW.face,ea],e=CW.ax==='x'?[sg,0]:[0,sg];
   caStart('crouch',c,e,CW.n.slice(),{k:'cw',d:{...CW},p:[TPS.pos.x,TPS.pos.z],tgt:Math.atan2(t[0]*CW.dir,t[1]*CW.dir)});CW.on=false;return caBand();}
  return _cb(band,dt,cam,tgtV);};}
// 位置: 角の構える位置へ（戻るときは元の壁際の位置へ）なめらかに寄せる
{const _post=window.COVpost;window.COVpost=(P,dt)=>{_post(P,dt);if(!CA.on)return;const g=CA.ret&&Math.abs(wrapA(CA.save.tgt-PAD.Y))<.6?CA.save.p:CA.pos;/* 戻るときは先に向きを変えてから壁へ下がる（銃口を壁に向けたまま下がらない） */const k=1-Math.exp(-dt*4.5);P.x+=(g[0]-P.x)*k;P.z+=(g[1]-P.z)*k;};}
// 下半身: 構えて止まったら、構えの立ち方（しゃがみは片膝）に外側の足へ体重を乗せる傾けを足す。ライフルは傾けない
{const _pl=padLower2;padLower2=function(s,t,o){if(window.CA&&CA.on&&!CA.ret&&o.md!=='low'&&o.mv==='idle'&&o.st!=='prone'&&window.WALLAIM_P){const W=WALLAIM_P;
  const P=W.leanPS(o.st==='crouch'?W.kneelP(o.wp):W.standP(o.wp),CA.lean);solveP(s,P);s.gunRoll=-(P.prz||0);return;}_pl(s,t,o);};}
// 角での構えの前後（向きを変えている間）にライフルを下げたときは、胸の前の横持ちではなく、銃口を前下・壁と反対へ向けたローレディ（横持ちだと銃口が壁に入る）
{const _pw=padWeapon;padWeapon=function(s,t,o){if(window.CA&&CA.on&&o.wp==='rf'&&o.md==='low'&&o.st!=='prone'){const Y=window.HEADING||0,dw=[Math.sin(Y)+CA.n[0]*.8,Math.cos(Y)+CA.n[1]*.8];const py=Math.max(-.6,Math.min(.6,wrapA(Math.atan2(dw[0],dw[1])-Y))),sd=Math.sign(py)||1;/* 銃口は今の向きから壁と反対側へ */
  /* 銃口の先に腰の高さの箱などがあるときは、銃口を上げた持ち方にする */const P0=TPS.pos,fy=Y+py;const blk=[.35,.65,.95].some(r=>[-.5,0,.5].some(da=>{const qx=P0.x+Math.sin(fy+da)*r,qz=P0.z+Math.cos(fy+da)*r;return TPS.boxes.some(b=>b.h>.2&&b.h<1.2&&qx>b.x0-.15&&qx<b.x1+.15&&qz>b.z0-.15&&qz<b.z1+.15);}));
  CA.hi=CA.hi==null?(blk?1:0):CA.hi+((blk?1:0)-CA.hi)*.3;const up=CA.hi;
  window.RFLOW=o.st==='crouch'?{g:[-.05,-.07,.32],d:[Math.sin(py)*.94,-.28+.7*up,Math.cos(py)*.94],up:[0,.95,.3-.6*up]}:{g:[-.03,.1+.06*up,.2-.04*up],d:[Math.sin(py)*.8,-.6+1.1*up,Math.cos(py)*.8],up:[0,.8,.6-1.1*up]};
  try{carryPose(s,t,{...o,st:'crouch',mv:'cwidle'});}finally{window.RFLOW=null;}return;}_pw(s,t,o);};}
