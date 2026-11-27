// ===================== 壁の角で構える（案C 角で銃を支える）: 壁際の端で構えると、角の縁に支える手を当てて構える =====================
// 立ちの張り付き・しゃがみ壁際のどちらでも、壁の端にいるときに構える（撃つ）と入る（入るのは cover.js の wallPre）。構えを下げると壁際へ戻る
// 右利きで自然な側（構える向きから見て壁が左）では支える手を角の縁に当てる。逆側は銃が壁に当たらない所まで体を出し、カメラは左肩越し
// 帯: caturn（角へ出る・戻る。銃は下げたまま）/ caim（角で構える）。体と銃の振り分けは pad.js
const CA={on:false,ret:false,st:'stand',c:null,e:null,n:null,nat:true,off:0,pos:null,yaw0:0,lean:0,save:null,appr:true};window.CA=CA;
// 角からの位置（e: 壁の端の先へ, n: 壁から離れる向き）と傾け
const CAT={stand:{rf:[-.19,.29,.08],hg:[-.15,.35,.2]},crouch:{rf:[-.24,.28,.08],hg:[-.12,.28,.3]}};window.CAT=CAT;
const caAimed=()=>!!PAD.wp&&(PAD.md!=='low'||PAD.firing);
const caD=()=>[CA.e[0]*.34-CA.n[0]*.94,CA.e[1]*.34-CA.n[1]*.94];// 角を回り込んだ先の向き
function caTarget(){const T=CAT[CA.st][PAD.wp||'rf'];const ce=T[0]+(CA.nat?0:CA.st==='crouch'?.36:.3),cn=T[1];
 CA.pos=[CA.c[0]+CA.e[0]*ce+CA.n[0]*cn,CA.c[1]+CA.e[1]*ce+CA.n[1]*cn];
 const D=caD(),en=[CA.c[0]+D[0]*4.5,CA.c[1]+D[1]*4.5];CA.yaw0=Math.atan2(en[0]-CA.pos[0],en[1]-CA.pos[1]);CA.lean=(CA.nat?1:-1)*T[2];}
function caStart(st,c,e,n,save){Object.assign(CA,{on:true,ret:false,st,c,e,n,off:0,pitch:0,offN:null,dOff:0,dPit:0,save,hi:null,appr:true,pyS:null});const D=caD(),left=[D[1],-D[0]];CA.nat=(-n[0]*left[0]-n[1]*left[1])>0;caTarget();}
function caEnd(){const S=CA.save;CA.on=false;CA.ret=false;WALL.lf=null;
 if(S.k==='cov')Object.assign(COV,S.d,{on:true,push:0,away:0,peek:0,mv:false,edge:false});else Object.assign(CW,S.d,{on:true,push:0,away:0,mv:false,turn:false});}
// 毎フレーム: 構えている間はスティックで狙う（左右: 開けた側へ、銃口が壁に垂直＝手前まで、壁の側へはほとんど振れない。上下: ±25°）。ドラッグでも狙える（caAimDrag）。構えを下げたら元の壁際へ戻る
const CA_YAW=3.6,CA_PIT=.44;// 左右: 開けた側へ、銃口が壁に垂直になる所まで（caNearLimit）。CA_YAW は念のための上限
// 手前の限界: 銃口が壁にちょうど垂直（壁から真っすぐ離れる向き）になる所。構えた姿勢では体と銃口の向きが少しずれるので、実際の銃口の向きから計算する（決定 2026-11-27「垂直 90 度まで」）
function caNearLimit(){const G=GUN[PAD.wp||'rf'];if(!G||!G.g.visible)return null;G.g.updateMatrixWorld(true);const mz=G.g.localToWorld(new V3(...G.muz)),bk=G.g.localToWorld(new V3(G.muz[0],G.muz[1],G.muz[2]-.3));
 const bl=wrapA(Math.atan2(mz.x-bk.x,mz.z-bk.z)-PAD.Y);let o=Math.atan2(CA.n[0],CA.n[1])-bl-CA.yaw0;if(CA.nat){while(o>0)o-=2*Math.PI;while(o<=-2*Math.PI)o+=2*Math.PI;}else{while(o<0)o+=2*Math.PI;while(o>=2*Math.PI)o-=2*Math.PI;}return o;}
const caClamp=()=>{const s=CA.nat?1:-1;const nl=CA.offN??(s>0?-CA_YAW:CA_YAW);CA.off=Math.max(s>0?Math.max(-CA_YAW,nl):-.05,Math.min(s>0?.05:Math.min(CA_YAW,nl),CA.off));CA.pitch=Math.max(-CA_PIT,Math.min(CA_PIT,CA.pitch||0));};
// ドラッグで動かした分は、すぐには入れず 0.1 秒ほどかけて入れる（指の動きの知らせが飛び飛びでも、狙いが段にならない）
function caAimDrag(dx,dy){CA.dOff=(CA.dOff||0)-dx*.005;CA.dPit=(CA.dPit||0)-dy*.004;}window.caAimDrag=caAimDrag;
function caUpdate(dt){if(PAD.sst!==CA.st&&PAD.st!==CA.st){CA.on=false;return;}
 if(!CA.ret&&!caAimed())CA.ret=true;if(CA.ret&&caAimed())CA.ret=false;
 if(!CA.ret){caTarget();{const k=1-Math.exp(-dt*25),a=(CA.dOff||0)*k,b=(CA.dPit||0)*k;CA.off+=a;CA.pitch=(CA.pitch||0)+b;CA.dOff=(CA.dOff||0)-a;CA.dPit=(CA.dPit||0)-b;}if(PAD.band==='caim'){const nl=caNearLimit();/* 限界は今の銃口の向きから計算するので、そのまま使うと体の向きと限界が揺れ合う。ゆっくり追わせる */if(nl!=null)CA.offN=CA.offN==null?nl:CA.offN+(nl-CA.offN)*Math.min(1,dt*1.5);CA.off-=PAD.sx*Math.abs(PAD.sx)*1.6*dt;CA.pitch=(CA.pitch||0)-PAD.sy*Math.abs(PAD.sy)*1.0*dt;}caClamp();}}
function caBand(){const P=TPS.pos;
 if(CA.ret){PAD.tgt=PAD.H+wrapA(CA.save.tgt-PAD.H);const d=Math.hypot(P.x-CA.save.p[0],P.z-CA.save.p[1]);
  if(d<.03&&Math.abs(wrapA(CA.save.tgt-PAD.Y))<.12){caEnd();return CA.save.k==='cov'?'cov':'cwidle';}return 'caturn';}
 const y=CA.yaw0+CA.off;PAD.tgt=PAD.H+wrapA(y-PAD.H);const d=Math.hypot(P.x-CA.pos[0],P.z-CA.pos[1]),dy=Math.abs(wrapA(y-PAD.Y));
 // 角の位置へ向かっている間は銃を下げたまま（着いてから構える）。着いたあとの小さな狙い直しは足を踏まずに体ごと回す（着いたら少し離れても構えたまま）
 // 構えたあとは、狙いを大きく振っても構え直しに戻らない（位置が離れたときだけ）
 CA.appr=CA.appr?(d>.05||dy>.5):d>.12;return CA.appr?'caturn':'caim';}
// 張り付き中（壁の端以外）は銃を構えられない。構え・撃つボタンも薄くする
function caLock(){const lock=(COV.on&&!covEnd())||(CW.on&&!CW.end);if(lock&&PAD.wp&&(PAD.md!=='low'||PAD.firing)){PAD.md='low';PAD.firing=false;}
 for(const q of['#aimB','#fireB']){const b=document.querySelector(q);if(b)b.classList.toggle('walllock',!!(lock&&PAD.wp));}return lock;}
{const st=document.createElement('style');st.textContent='.walllock{opacity:.3!important;pointer-events:none!important;transition:opacity .2s}';document.head.appendChild(st);}
// 位置: 角の構える位置へ（戻るときは元の壁際の位置へ）なめらかに寄せる。戻るときは先に向きを変えてから壁へ下がる（銃口を壁に向けたまま下がらない）
function caPost(P,dt){const g=CA.ret&&Math.abs(wrapA(CA.save.tgt-PAD.Y))<.6?CA.save.p:CA.pos;const k=1-Math.exp(-dt*4.5);P.x+=(g[0]-P.x)*k;P.z+=(g[1]-P.z)*k;}
// 上下の狙い: 構えの計算に上下の角度を渡す（銃が上下を向き、手・頭が付いていく）。胸も少し反らす／かがめる。p は上向きが正。銃の構えの前に呼ぶ
function caPitch(s,p){if(!p)return;s.aimPitch=p;s.spine=(s.spine||0)-p*.4;}
// 体（caim）: 構えの立ち方（しゃがみは片膝）に、外側の足へ体重を乗せる傾けを足す。ライフルは傾けない
function caLower(s,t,o){if(o.st==='prone'||!window.WALLAIM_P){baseLower(s,t,{...o,mv:'idle'});return;}const W=WALLAIM_P;
 const P=W.leanPS(o.st==='crouch'?W.kneelP(o.wp):W.standP(o.wp),CA.lean);solveP(s,P);s.gunRoll=-(P.prz||0);}
// 銃（caturn のライフル）: 胸の前の横持ちではなく、銃口を前下・壁と反対へ向けたローレディ（横持ちだと銃口が壁に入る）
function caLowReady(s,t,o){const Y=window.HEADING||0,dw=[Math.sin(Y)+CA.n[0]*.8,Math.cos(Y)+CA.n[1]*.8];let py=Math.max(-.6,Math.min(.6,wrapA(Math.atan2(dw[0],dw[1])-Y)));/* 銃口は今の向きから壁と反対側へ */
 /* 体が壁の方を向くと左右が急に入れ替わるので、前の値からなめらかに（1 秒に 2.5 まで） */if(CA.pyS==null||!CA.on)CA.pyS=py;else{const mx=2.5*(PAD.dt||1/60);CA.pyS+=Math.max(-mx,Math.min(mx,py-CA.pyS));}py=CA.pyS;
 /* 銃口の先に腰の高さの箱などがあるときは、銃口を上げた持ち方にする */const P0=TPS.pos,fy=Y+py;const blk=[.35,.65,.95].some(r=>[-.5,0,.5].some(da=>{const qx=P0.x+Math.sin(fy+da)*r,qz=P0.z+Math.cos(fy+da)*r;return TPS.boxes.some(b=>b.h>.2&&b.h<1.2&&qx>b.x0-.15&&qx<b.x1+.15&&qz>b.z0-.15&&qz<b.z1+.15);}));
 CA.hi=CA.hi==null?(blk?1:0):CA.hi+((blk?1:0)-CA.hi)*.3;const up=CA.hi;
 const LOW=o.st==='crouch'?{g:[-.05,-.07,.32],d:[Math.sin(py)*.94,-.28+.7*up,Math.cos(py)*.94],up:[0,.95,.3-.6*up]}:{g:[-.03,.1+.06*up,.2-.04*up],d:[Math.sin(py)*.8,-.6+1.1*up,Math.cos(py)*.8],up:[0,.8,.6-1.1*up]};
 carryPose(s,t,{...o,st:'crouch',mv:'cwidle',ws:0},LOW);}
