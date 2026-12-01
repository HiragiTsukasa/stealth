// ===================== 壁の角で構える（案C 角で銃を支える）: 壁際の端で構えると、角の縁に支える手を当てて構える =====================
// 立ちの張り付き・しゃがみ壁際のどちらでも、壁の端にいるときに構える（撃つ）と入る（入るのは cover.js の wallPre）。構えを下げると壁際へ戻る
// 右利きで自然な側（構える向きから見て壁が左）では支える手を角の縁に当てる。逆側は銃が壁に当たらない所まで体を出し、カメラは左肩越し
// 帯: caturn（角へ出る・戻る。銃は下げたまま）/ caim（角で構える）。体と銃の振り分けは pad.js
const CA={on:false,ret:false,st:'stand',c:null,e:null,n:null,nat:true,off:0,pos:null,yaw0:0,lean:0,save:null,appr:true};window.CA=CA;
// 角からの位置（e: 壁の端の先へ, n: 壁から離れる向き）と傾け
const CAT={stand:{rf:[-.19,.29,.08],hg:[-.15,.35,.2]},crouch:{rf:[-.24,.28,.08],hg:[-.12,.28,.3]}};window.CAT=CAT;
const caAimed=()=>!!PAD.wp&&(PAD.md!=='low'||PAD.firing);
const caD=()=>[CA.e[0]*.34-CA.n[0]*.94,CA.e[1]*.34-CA.n[1]*.94];// 角を回り込んだ先の向き
function caTarget(){const T=CAT[CA.st][PAD.wp||'rf'];const ce=T[0]+((CA.nat||PAD.wp==='rf'||(CA.topH||9)<1.2)?0:CA.st==='crouch'?.36:.3)+(CA.pushE||0),cn=T[1];/* ライフル系は左肩に持ち替えるので逆側の余計な出しなし。拳銃は持ち替えないので今までどおり端の外へ */// pushE: 銃が壁の端より外に出るよう、壁の端の外へずらす量（caClearance）
 CA.pos=[CA.c[0]+CA.e[0]*ce+CA.n[0]*cn,CA.c[1]+CA.e[1]*ce+CA.n[1]*cn];
 const D=caD(),en=[CA.c[0]+D[0]*4.5,CA.c[1]+D[1]*4.5];CA.yaw0=Math.atan2(en[0]-CA.pos[0],en[1]-CA.pos[1]);CA.lean=((CA.nat||PAD.wp==='rf')?1:-1)*T[2];/* ライフル系の逆側は反転が傾けも鏡写しにする。拳銃は今までどおり */}
function caStart(st,c,e,n,save){Object.assign(CA,{on:true,ret:false,st,c,e,n,topH:(save&&save.d&&save.d.h)||9,off:0,pitch:0,lim:null,pushE:0,pushT:0,dOff:0,dPit:0,farT:0,aimT:0,save,hi:null,appr:true,pyS:null,swapT0:performance.now()});const D=caD(),left=[D[1],-D[0]];CA.nat=(-n[0]*left[0]-n[1]*left[1])>0;caTarget();}
function caEnd(){PAD.caNat=CA.nat;if(!CA.nat&&PAD.wp==='rf')PAD.swapRet=performance.now();/* 戻りの持ち替えの印 */const S=CA.save;CA.on=false;CA.ret=false;WALL.lf=null;
 if(S.k==='cov')Object.assign(COV,S.d,{on:true,push:0,away:0,peek:0,mv:false,edge:false});else Object.assign(CW,S.d,{on:true,push:0,away:0,mv:false,turn:false});}
// 毎フレーム: 構えている間はスティックで狙う（左右: 壁に垂直＝壁の端の面に沿って真っすぐ向こうから、壁の延長方向までの 90°。上下: ±25°）。ドラッグでも狙える（caAimDrag）。構えを下げたら元の壁際へ戻る
const CA_PIT=.44;
// 銃が壁に入らないように: 銃のどこかが壁の面より奥（または面から 2cm 以内）で、壁の端の面から 3cm 外より内側にあれば、その分だけ体を壁の端の外へずらす。
// 余裕が 2cm を超えたら少しずつ戻す（壁に垂直へ向けるほど外へ出る）
function caClearance(dt){const G=GUN[PAD.wp||'rf'];if(!G||!G.g.visible)return;if((CA.topH||9)<1.2){if(CA.pushE)CA.pushE=0;CA.pushT=(CA.pushT||0)+dt;return;}/* 低い壁は押し出さない（銃は上から出す）。戻し方式は構え上げ中に体が出て戻るスライドになった（2026-12-01 Shuji） */G.g.updateMatrixWorld(true);const c=CA.c,n=CA.n,e=CA.e,v=new V3();let need=0,slack=9;
 G.g.traverse(m=>{if(!m.isMesh)return;const pos=m.geometry.attributes.position;for(let k=0;k<pos.count;k+=6){v.fromBufferAttribute(pos,k).applyMatrix4(m.matrixWorld);if(v.y>2.2||v.y>(CA.topH||9))continue;/* 壁の上端より高い所は当たらない（2026-12-01 低い壁は上から銃を出す） */
  const dn=(v.x-c[0])*n[0]+(v.z-c[1])*n[1],de=(v.x-c[0])*e[0]+(v.z-c[1])*e[1];if(dn<.02){need=Math.max(need,.03-de);slack=Math.min(slack,de-.03);}}});
 // （2026-11-30 一度「ずらした量を減らさない」にしたが、Shuji「壁端での身体の動きが違う」で元に戻した。狙いが壁から離れたら 角へ戻って縁に手を当てる。カメラの方で付いていかないようにする）
 // 押し出しは両側とも 増えるだけで戻さない（2026-12-01 Shuji「右端の場合、体が左右にスライドしてる」。戻しがあると狙いに合わせて行き来していた）
 const p=CA.pushE||0;if(need>0)CA.pushE=Math.min(.45,p+need*Math.min(1,dt*12));CA.pushT=CA.pushE-p>.001?0:(CA.pushT||0)+dt;return;
 /* 以前の戻し: else if(slack>.02&&p>0)CA.pushE=Math.max(0,p-Math.min(slack-.02,p)*Math.min(1,dt*3)); */CA.pushE=Math.min(.45,CA.pushE||0);CA.pushT=CA.pushE-p>.001?0:(CA.pushT||0)+dt;/* pushT: ずらしが止まってからの時間（カメラが落ち着いたかを見る） */}
// 左右の範囲（決定 2026-11-27、Shuji の絵）: 壁の端の面に沿って真っすぐ向こう（壁に垂直、-n）から、壁の延長方向（e）までの 90°。
// 構えた姿勢では体と銃口の向きが少しずれるので、両端とも実際の銃口の向きから計算する
function caLimits(){if((CA.topH||9)<1.2){const yn=wrapA(Math.atan2(-CA.n[0],-CA.n[1])-CA.yaw0);return[yn-1.25,yn+1.25];}/* 低い壁は角の扇ではなく壁の正面 ±1.25rad（銃は壁の上から出すので正面全体を狙える。2026-12-01） */const G=GUN[PAD.wp||'rf'];if(!G||!G.g.visible)return null;G.g.updateMatrixWorld(true);const mz=G.g.localToWorld(new V3(...G.muz)),bk=G.g.localToWorld(new V3(G.muz[0],G.muz[1],G.muz[2]-.3));
 const bl=wrapA(Math.atan2(mz.x-bk.x,mz.z-bk.z)-PAD.Y);const off=(dx,dz)=>wrapA(Math.atan2(dx,dz)-bl-CA.yaw0);
 const a=off(-CA.n[0],-CA.n[1]),b=off(CA.e[0],CA.e[1]);const P=TPS.pos;let g2=off(CA.c[0]-P.x,CA.c[1]-P.z);/* 今の位置から角をかすめる向き（押し出し後はここまで撃てる） */const ctr=(a+b)/2;g2+=.08*Math.sign(ctr-g2);/* 角の分の余裕 */return[Math.min(a,b,g2),Math.max(a,b,g2)];}
const caClamp=()=>{const s=CA.nat?1:-1;const L=CA.lim||(s>0?[-1.2,.05]:[-.05,1.2]);CA.off=Math.max(L[0],Math.min(L[1],CA.off));CA.pitch=Math.max(-CA_PIT,Math.min(CA_PIT,CA.pitch||0));};
// ドラッグで動かした分は、すぐには入れず 0.1 秒ほどかけて入れる（指の動きの知らせが飛び飛びでも、狙いが段にならない）
function caAimDrag(dx,dy){CA.dOff=(CA.dOff||0)-dx*.005;CA.dPit=(CA.dPit||0)-dy*.004;}window.caAimDrag=caAimDrag;
function caUpdate(dt){if(PAD.sst!==CA.st&&PAD.st!==CA.st){CA.on=false;return;}
 if(!CA.ret&&!caAimed())CA.ret=true;if(CA.ret&&caAimed())CA.ret=false;
 if(!CA.ret){caTarget();{const k=1-Math.exp(-dt*25),a=(CA.dOff||0)*k,b=(CA.dPit||0)*k;CA.off+=a;CA.pitch=(CA.pitch||0)+b;CA.dOff=(CA.dOff||0)-a;CA.dPit=(CA.dPit||0)-b;}if(PAD.band==='caim'){caClearance(dt);const nl=caLimits();/* 範囲は今の銃口の向きから計算するので、そのまま使うと体の向きと範囲が揺れ合う。ゆっくり追わせる */if(nl){if(!CA.lim)CA.lim=nl;else{const k=Math.min(1,dt*1.5);CA.lim=[CA.lim[0]+(nl[0]-CA.lim[0])*k,CA.lim[1]+(nl[1]-CA.lim[1])*k];}}CA.off-=PAD.sx*Math.abs(PAD.sx)*1.6*dt;CA.pitch=(CA.pitch||0)-PAD.sy*Math.abs(PAD.sy)*1.0*dt;/* ロック中の敵へ構えごと追従。範囲（角の扇）の外へ出たら構えを解除（2026-12-01 Shuji「範囲外ならもはや構えなくていい。範囲内ならきちんと敵に追従」） */CA.aimT=(CA.aimT||0)+dt;/* 追従と解除は、構えが落ち着いてから（1.2 秒）。のぞき（FPS）中は触らない（視点と喧嘩する） */if(window.AA&&AA.lock&&AA.lock.g&&(CA.aimT||0)>1.2&&!(window.THUMB&&THUMB.dbg&&THUMB.dbg.u>0.01)){/* 高い壁も対象（2026-12-01 扇の端を『今の位置から角をかすめる向き』まで動的に広げ、銃口が本当に敵を向けるようにした） */const tp=AA.lock.g.position,P0=TPS.pos;const ty=Math.atan2(tp.x-P0.x,tp.z-P0.z);const Gg=GUN[PAD.wp||'rf'];let far=false,dyaw=0;if(Gg&&Gg.g.visible){Gg.g.updateMatrixWorld(true);const mz=Gg.g.localToWorld(new V3(...Gg.muz)),bk=Gg.g.localToWorld(new V3(Gg.muz[0],Gg.muz[1],Gg.muz[2]-.3));dyaw=wrapA(ty-Math.atan2(mz.x-bk.x,mz.z-bk.z));far=Math.abs(dyaw)>.3;}/* off の座標は銃口と体のずれを含むので、絶対角ではなく『いまの銃口から敵までのずれ』の分だけ回す *//* 範囲外の判定は扇の表ではなく、実際の銃口の向きと敵の方向のずれで（扇は控えめで、狙えている敵まで範囲外になる） */CA.farT=far?(CA.farT||0)+dt:0;if(CA.farT>.7){PAD.md='low';PAD.firing=false;}else{const k=Math.min(1,dt*5);const sg=(window.CA&&CA.on&&!CA.nat&&PAD.wp==='rf')?-1:1;/* 鏡写し（左肩）の間は off と銃口の回る向きが逆 */if(Math.abs(dyaw)>.04)CA.off+=sg*dyaw*k;const d=Math.hypot(tp.x-P0.x,tp.z-P0.z),tpit=Math.atan2(.9-(CA.st==='crouch'?.75:1.25),d);/* 敵の胸(0.9)と自分の銃の高さの差 */CA.pitch=(CA.pitch||0)+(Math.max(-CA_PIT,Math.min(CA_PIT,tpit))-(CA.pitch||0))*k;}}}caClamp();}}
function caBand(){const P=TPS.pos;
 if(CA.ret){PAD.tgt=PAD.H+wrapA(CA.save.tgt-PAD.H);const d=Math.hypot(P.x-CA.save.p[0],P.z-CA.save.p[1]);
  if(d<.10&&Math.abs(wrapA(CA.save.tgt-PAD.Y))<.12){caEnd();return CA.save.k==='cov'?'cov':'cwidle';}return 'caturn';}
 const y=CA.yaw0+CA.off;PAD.tgt=PAD.H+wrapA(y-PAD.H);const d=Math.hypot(P.x-CA.pos[0],P.z-CA.pos[1]),dy=Math.abs(wrapA(y-PAD.Y));
 // 角の位置へ向かっている間は銃を下げたまま（着いてから構える）。着いたあとの小さな狙い直しは足を踏まずに体ごと回す（着いたら少し離れても構えたまま）
 // 構えたあとは、狙いを大きく振っても構え直しに戻らない（位置が離れたときだけ）
 // 構えたあと 銃が壁に入らないよう構える位置を壁の外へずらす（pushE、最大 0.45m）ぶんは、構え直しにしない（構えたまま caPost でなめらかに寄る）。
 // 以前は ずらしが 0.12m を超えると 銃を下げて角へ出直し、また構えていた（狙撃銃・小銃。2026-11-30 tests/wall_weapons.py で見つけた）
 const swp=!CA.nat&&PAD.wp==='rf'&&CA.swapT0&&performance.now()-CA.swapT0<1700;/* 持ち替え待ちはライフル系だけ */CA.appr=swp||(CA.appr?(d>.05||dy>.5):d>.12+(CA.pushE||0));return CA.appr?'caturn':'caim';}
// 張り付き中（壁の端以外）は銃を構えられない。構え・撃つボタンも薄くする
function caLock(){const lock=(COV.on&&!covEnd())||(CW.on&&!CW.end&&(CW.h||9)>=1.2);/* 低い壁は端でなくても構えられる（2026-12-01） */if(lock&&PAD.wp&&(PAD.md!=='low'||PAD.firing)){PAD.md='low';PAD.firing=false;}
 for(const q of['#aimB','#fireB']){const b=document.querySelector(q);if(b)b.classList.toggle('walllock',!!(lock&&PAD.wp));}return lock;}
{const st=document.createElement('style');st.textContent='.walllock{opacity:.3!important;pointer-events:none!important;transition:opacity .2s}';document.head.appendChild(st);}
// 位置: 角の構える位置へ（戻るときは元の壁際の位置へ）なめらかに寄せる。戻るときは先に向きを変えてから壁へ下がる（銃口を壁に向けたまま下がらない）
function caPost(P,dt){const g=CA.ret&&Math.abs(wrapA(CA.save.tgt-PAD.Y))<.6?CA.save.p:CA.pos;const k=1-Math.exp(-dt*4.5);P.x+=(g[0]-P.x)*k;P.z+=(g[1]-P.z)*k;}
// 上下の狙い: 構えの計算に上下の角度を渡す（銃が上下を向き、手・頭が付いていく）。胸も少し反らす／かがめる。p は上向きが正。銃の構えの前に呼ぶ
function caPitch(s,p){if(!p)return;s.aimPitch=p;s.spine=(s.spine||0)-p*.4;}
// 体（caim）: 構えの立ち方（しゃがみは片膝）に、外側の足へ体重を乗せる傾けを足す。ライフルは傾けない
function caLower(s,t,o){if(o.st==='prone'||!window.WALLAIM_P){baseLower(s,t,{...o,mv:'idle'});return;}const W=WALLAIM_P;
 const P=W.leanPS(o.st==='crouch'?W.kneelP(o.wp):W.standP(o.wp),CA.lean);/* 低い壁も片膝のまま。銃は壁の上端に乗せる依託（pad.js）。2026-12-01 Shuji「このEのまま実装して」 */solveP(s,P);s.gunRoll=-(P.prz||0);}
// 銃（caturn のライフル）: 胸の前の横持ちではなく、銃口を前下・壁と反対へ向けたローレディ（横持ちだと銃口が壁に入る）
function caLowReady(s,t,o){const Y=window.HEADING||0,dw=[Math.sin(Y)+CA.n[0]*.8,Math.cos(Y)+CA.n[1]*.8];let py=Math.max(-.6,Math.min(.6,wrapA(Math.atan2(dw[0],dw[1])-Y)));/* 銃口は今の向きから壁と反対側へ */
 /* 体が壁の方を向くと左右が急に入れ替わるので、前の値からなめらかに（1 秒に 2.5 まで） */if(CA.pyS==null||!CA.on)CA.pyS=py;else{const mx=2.5*(PAD.dt||1/60);CA.pyS+=Math.max(-mx,Math.min(mx,py-CA.pyS));}py=CA.pyS;
 /* 銃口の先に腰の高さの箱などがあるときは、銃口を上げた持ち方にする */const P0=TPS.pos,fy=Y+py;const blk=[.35,.65,.95].some(r=>[-.5,0,.5].some(da=>{const qx=P0.x+Math.sin(fy+da)*r,qz=P0.z+Math.cos(fy+da)*r;return TPS.boxes.some(b=>b.h>.2&&b.h<1.2&&qx>b.x0-.15&&qx<b.x1+.15&&qz>b.z0-.15&&qz<b.z1+.15);}));
 const b2=blk||!CA.nat;/* 逆側は持ち替え中なので銃口を上げて持つ */CA.hi=CA.hi==null?(b2?1:0):CA.hi+((b2?1:0)-CA.hi)*.3;const up=CA.hi;
 const LOW=o.st==='crouch'?{g:[-.05,-.07,.32],d:[Math.sin(py)*.94,-.28+.7*up,Math.cos(py)*.94],up:[0,.95,.3-.6*up]}:{g:[-.03,.1+.06*up,.2-.04*up],d:[Math.sin(py)*.8,-.6+1.1*up,Math.cos(py)*.8],up:[0,.8,.6-1.1*up]};
 carryPose(s,t,{...o,st:'crouch',mv:'cwidle',ws:0},LOW);}
