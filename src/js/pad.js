// ===================== 操作（パッド）: 姿勢 × 動き × 武器 × 構え =====================
// 毎フレームの処理の順番（この順に1回ずつ。あとのファイルで関数を包み直さない）
//  1. wallPre  : 壁際の状態（普段 / 立ちの張り付き / しゃがみ壁際 / 角で構える）の出入りと、壁際でのスティックの読み方（cover.js）
//  2. 普段の動きの帯（idle / turn / walk / run）と、頭・胸・腰の向きのばね
//  3. wallBand : 壁際にいるときは、壁際の帯に置き換える（cover.js）
//  4. 姿勢の切り替え: 帯などが変わったら補間の段を1つ積む（いま画面に出ている姿勢から次の姿勢へつなぐ）
// 姿勢は padEval → padLower2（体）→ padWeapon（銃）で作る。どの状態の姿勢も、この下の振り分けが唯一の入口
// heading lives outside the clips (window.HEADING) so catalog actions keep the facing the pad left them in
window.HEADING=0;
const PAD={st:'stand',sst:'stand',wp:null,md:'low',firing:false,band:'idle',sx:0,sy:0,m:0,
 H:0,C:0,Y:0,vH:0,vC:0,vY:0,tgt:0,key:null,bw:1,fireT:0,shotN:0,act:false,L:[],hsw:1,lastSt:'stand'};
window.PAD=PAD;
const wrapA=a=>{while(a>Math.PI)a-=2*Math.PI;while(a<-Math.PI)a+=2*Math.PI;return a;};
// 帯の名前
//  普段: idle / turn / walk / run
//  立ちの張り付き: cov（止まる・端でのぞく）/ covm（壁沿いに横歩き）
//  しゃがみ壁際: cwidle（止まる）/ cwend（壁の端・のぞく）/ cwwalk（壁沿いに進む）/ cwturn（進む向きを変える）
//  角で構える: caturn（角へ出る・戻る。銃は下げたまま）/ caim（角で構える）
// ws は壁の側（立ちの張り付きは横歩きの向き、しゃがみ壁際は壁が体の左 +1 / 右 -1）。これも切り替えの条件に入れて、補間を必ず通す
const WALLMV={cov:1,covm:1,cwidle:2,cwend:2,cwwalk:2,cwturn:2};
function padO(){const wp=PAD.wp,mv=PAD.band;const w=WALLMV[mv];
 return{st:PAD.sst,mv,wp,md:wp?(mv==='caturn'?'low':PAD.firing?'fire':PAD.md):'low',ws:w===1?COV.dirL:w===2?CW.side:0,hold:wp==='hg'&&w===1?COVHOLD.hg:''};}
const okey=o=>o.st+'|'+o.mv+'|'+(o.wp||'-')+'|'+o.md+'|'+o.ws+(o.hold?'|'+o.hold:'');
// lower body with an in-place stepping variant for turning on the spot
function padLower(s,t,o){const aim=o.wp&&o.md!=='low';const turn=o.mv==='turn';const f=turn?.12:1;
 if(o.st==='stand'){if(o.mv==='walk'||turn)walkLike(s,t,{...WALK,SL:legLen()*(aim?.75:1)*f,...(o.wp?AIMWALK:{})});
  else if(o.mv==='run')walkLike(s,t,{...RUN,SL:legLen()*(RUN.slK||2.2),...(o.wp?{arm:0}:{})});else M2.idle(s,t);}
 else if(o.st==='crouch'){const G=o.mv==='run'?CRUN:SNEAK;if((o.mv==='walk'||turn)&&!aim){solveP(s,lowWalkPose(t,f));}else if(o.mv!=='idle')walkLike(s,t,{...G,SL:legLen()*(G.slK||.72)*f,...(o.wp?{...AIMWALK,lean:o.md==='low'?.62:.5,chestX:o.md==='low'?.12:0,arm:0}:{})});else M2.crouch(s,t);}
 else{const P={...DEF_POSE,...PRN};if(o.mv!=='idle'){crawlMod(t,P);if(o.wp)P.scroll*=.45;if(turn)P.scroll=0;}solveP(s,P);}}
// ---- 振り分け（体）: 壁際・角の帯はそれぞれの姿勢へ、それ以外は普段の姿勢（carry.js の baseLower）へ ----
function padLower2(s,t,o){switch(o.mv){
 case 'cov':case 'covm':covLower(s,t,o);return;
 case 'cwidle':case 'cwend':cwLower(s,t,o);return;
 case 'cwwalk':case 'cwturn':crouchWallSolve(s,t,o.mv==='cwturn'?.12:1,o.ws);return;
 case 'caturn':baseLower(s,t,{...o,mv:'turn'});return;
 case 'caim':caLower(s,t,o);return;}
 baseLower(s,t,o);}
// ---- 振り分け（銃）----
function padWeapon(s,t,o){if(!o.wp)return;
 if(o.mv==='caturn'&&o.wp==='rf'&&o.st!=='prone'){caLowReady(s,t,o);return;}
 if(WALLMV[o.mv]===2&&o.md==='low'){cwCarry(s,t,o);return;}// しゃがみ壁際: 壁側の手は壁、銃は反対の手で片手持ち
 if(o.wp==='hg'&&o.md==='low'&&(o.mv==='cov'||o.mv==='covm')){carryPose(s,t,o,CARRY.hgcov[o.hold]||CARRY.hgcov.A);return;}// 立ちの張り付き中の拳銃
 const mv={cwwalk:'walk',cwturn:'turn',caturn:'turn',caim:'idle'}[o.mv]||o.mv;if(o.mv==='caim')caPitch(s,CA.pitch||0);baseWeapon(s,t,mv===o.mv?o:{...o,mv});
 if(o.mv==='caim'&&o.wp==='hg'&&s.head)s.head=[s.head[0]-(CA.pitch||0)*.8,s.head[1],s.head[2]];}
function padEval(t,o){const s=S0();padLower2(s,t,o);padWeapon(s,o.md==='fire'?PAD.fireT:t,o);return s;}
window.__padEval=padEval;// 調整用（テストから姿勢だけを計算する）
window.__GAIT={WALK,RUN,SNEAK,CRUN};
// 補間の段（PAD.L）を古い順に重ねる。新しい段は 0→1 で乗っていき、乗り切ったらそれより古い段は捨てる。
// 途中で次の切り替えが来ても、いま出ている重ね合わせの上に新しい段を足すだけなので、姿勢は飛ばない
const smooth01=x=>x*x*(3-2*x);
function padChain(t,L){let r=null;for(const l of L){const b=l.snap?structuredClone(l.snap):padEval(t,l.o);if(!r){r=b;continue;}const e=smooth01(l.bw),a=r;r=blendS(a,b,e);gunBlendFix(r,a,b,e);}return r;}
CLIPS.pad={id:'pad',cat:'-',name:'操作',dur:1e6,loop:true,v2:true,pose:(t,s)=>{
 if(!PAD.L.length)PAD.L=[{o:padO(),bw:1}];const L=PAD.L;
 // 段が4つ以上たまったら、古い2つをその時点の姿勢にまとめる（計算を軽く保つ）
 if(L.length>3){const r=padChain(t,L.slice(0,2));L.splice(0,2,{snap:r,bw:1});}
 const r=padChain(t,L);const o=L[L.length-1].o;
 Object.assign(s,r);
 // turning order: head leads, chest follows, hips spring round last (heading = hips)
 const lk=PAD.lk||0;const dC=Math.max(-.6,Math.min(.6,(PAD.C-PAD.Y)*lk)),dH=Math.max(-.5,Math.min(.5,(PAD.H-PAD.C)*lk));
 if(PAD.sst==='prone'){s.head=[s.head[0],s.head[1]+(PAD.H-PAD.Y)*.4,s.head[2]];}
 else if(!o.wp){s.chq=[s.chq[0],s.chq[1]+dC,s.chq[2]];s.head=[s.head[0],s.head[1]+dH,s.head[2]];}
 else{s.yaw=(s.yaw||0)+dC;s.head=[s.head[0],s.head[1]+dH*.5,s.head[2]];}
 // 頭を世界に対して安定させる（構え中・壁際では切る）。入り切りは重み PAD.hsw でなめらかに
 if(PAD.hsw>.001&&s.head&&s.neck){const h0=s.head.slice();headSteady(s);const w=PAD.hsw;s.head=h0.map((v,i)=>v+wrapA(s.head[i]-v)*w);}
 // 仕上げ: 人の可動域に収め、関節が回る速さに上限をかける（どの状態・どの切り替えでも、最後に必ず通る）
 jointLimits(s);jointRate(s);
 const a=s.yaw||0,x=s.scrollX||0,z=s.scroll||0;s.scrollX=x*Math.cos(a)+z*Math.sin(a);s.scroll=-x*Math.sin(a)+z*Math.cos(a);}};
PAD.update=(dt,cam,tgtV)=>{PAD.dt=dt;PAD.tick=(PAD.tick||0)+1;
 wallPre(dt,cam,tgtV);const inWall=WALL.mode!=='free';
 // stick -> world direction relative to the camera（境目には少し余裕を持たせ、指が境目にあっても行ったり来たりしない）
 const m=inWall?0:PAD.m,pb=PAD.band,mov0=pb==='turn'||pb==='walk'||pb==='run';let band='idle';
 if(m>(mov0?.15:.2)){const fx=tgtV.x-cam.position.x,fz=tgtV.z-cam.position.z,fl=Math.hypot(fx,fz)||1;const f=[fx/fl,fz/fl],r=[-f[1],f[0]];
  const dx=f[0]*(-PAD.sy)+r[0]*PAD.sx,dz=f[1]*(-PAD.sy)+r[1]*PAD.sx;PAD.tgt=PAD.H+wrapA(Math.atan2(dx,dz)-PAD.H);
  const tw=(pb==='walk'||pb==='run')?.38:.46,wr=pb==='run'?.78:.86;
  band=m<tw?'turn':m<wr?'walk':(PAD.st!=='stand'&&PAD.wp&&PAD.md!=='low')?'walk':'run';}
 // layered springs: head fastest, chest next, hips last with a little overshoot
 const mov=band==='walk'||band==='run';const N=4,h=dt/N;
 for(let i=0;i<N;i++){const sp=(x,v,g,w,z)=>{const a=w*w*(g-x)-2*z*w*v;v+=a*h;x+=v*h;return[x,v];};
  [PAD.H,PAD.vH]=sp(PAD.H,PAD.vH,PAD.tgt,11,1);[PAD.C,PAD.vC]=sp(PAD.C,PAD.vC,PAD.H,7.5,.95);[PAD.Y,PAD.vY]=sp(PAD.Y,PAD.vY,PAD.C,PAD.band==='caim'?10:mov?6:4.6,PAD.band==='caim'?.95:.72);}// 角で構えている間は狙いに速く付いていく
 // head/chest lead only for sharp turns (> ~60deg at once); ordinary steering turns the head with the body
 {const d=Math.abs(PAD.tgt-PAD.Y);const k=Math.min(1,Math.max(0,(d-1.0)/.6));PAD.lk=Math.max(k,(PAD.lk||0)*Math.exp(-dt*1.2));}
 {const d=Math.abs(PAD.tgt-PAD.Y),v=Math.abs(PAD.vY);const busy=pb==='turn'?(d>.05||v>.2):(d>.1||v>.35);
  if(band==='idle'&&busy)band='turn';if(band==='turn'&&!busy)band='idle';}
 if(WALL.mode!=='free')band=wallBand(band,dt);
 PAD.band=band;window.HEADING=PAD.Y;
 // stand<->prone goes through the crouch so the body folds instead of tipping over like a plank
 if(PAD.sst!==PAD.st&&PAD.bw>=1){const far=(PAD.sst==='stand'&&PAD.st==='prone')||(PAD.sst==='prone'&&PAD.st==='stand');PAD.sst=far?'crouch':PAD.st;}
 // 切り替え: 補間の段を積む（姿勢が変わるときは長め）
 const o=padO(),k=okey(o);
 if(k!==PAD.key){if(PAD.key){const ost=PAD.lastSt,lo=PAD.lastO||o;
  // 壁際に入る・出る・壁の左右が入れ替わる（壁に添える手と銃を持つ手が入れ替わる）ときは、腕が大きく動くので長めにつなぐ
  // 立ちの張り付き⇄しゃがみ壁際（姿勢も壁の手も変わる）も同じ
  const wallChg=(!!WALLMV[lo.mv])!==(!!WALLMV[o.mv])||(lo.ws&&o.ws&&lo.ws!==o.ws)||((lo.mv==='caturn')!==(o.mv==='caturn'))||(WALLMV[lo.mv]&&WALLMV[o.mv]&&WALLMV[lo.mv]!==WALLMV[o.mv]);
  // 前のつなぎの途中なら、その残り時間より短くしない（新しい段が乗り切ると古い段は消えるので、短いと前のゆっくりしたつなぎが縮む）
  const last=PAD.L[PAD.L.length-1],rem=last&&last.bw<1?(1-last.bw)*last.dur:0;
  PAD.L.push({o,bw:0,dur:Math.max(rem,wallChg?.7:ost!==o.st?(ost==='prone'||o.st==='prone'?.5:.35):.3)});}else PAD.L=[{o,bw:1}];PAD.key=k;}
 else if(PAD.L.length)PAD.L[PAD.L.length-1].o=o;
 PAD.lastO=o;
 PAD.lastSt=o.st;
 for(const l of PAD.L)if(l.bw<1)l.bw=Math.min(1,l.bw+dt/l.dur);
 for(let i=PAD.L.length-1;i>0;i--)if(PAD.L[i].bw>=1){PAD.L.splice(0,i);break;}
 PAD.bw=PAD.L.length>1?PAD.L[PAD.L.length-1].bw:1;
 PAD.hsw+=((headSteadyOn(o)?1:0)-PAD.hsw)*(1-Math.exp(-dt*8));
 if(PAD.firing&&PAD.wp){PAD.fireT+=dt;const F=FIRE[PAD.wp],u=PAD.fireT%F.dur,n=Math.floor(PAD.fireT/F.dur)*F.times.length+F.times.filter(x=>x<=u).length;if(n>PAD.shotN&&PAD.cur==="pad")fire(PAD.wp);PAD.shotN=n;}};
PAD.startFire=()=>{if(!PAD.wp||PAD.firing)return;PAD.firing=true;PAD.md='aim';PAD.fireT=Math.max(0,FIRE[PAD.wp].times[0]-.1);PAD.shotN=0;};
PAD.stopFire=()=>{PAD.firing=false;};

// ===================== 人の可動域と、関節の回る速さ =====================
// 可動域（関節の角度、目安）: 肘 0〜150°（伸ばしすぎなし）、手首 曲げ 80°・ねじり 100°、肩のねじり 110°、首と頭（胸に対して）左右 85°・上下 72°・傾き 45°
// 手首を戻したときは、握っている銃も手と一緒に回し、もう片方の手を銃に付け直す（手と銃がずれない）
const ROM={elbow:150,wristSwing:80,wristTwist:100,shTwist:110,nkYaw:85,nkPitch:72,nkRoll:45};
const JD=Math.PI/180,_q=()=>new THREE.Quaternion(),_eQ=(a,o)=>_q().setFromEuler(new THREE.Euler(a[0],a[1],a[2],o||'XYZ'));
const _qE=(q,o)=>{const e=new THREE.Euler().setFromQuaternion(q,o||'XYZ');return[e.x,e.y,e.z];};
// 骨の長い軸（Y）まわりのねじりと、それ以外の曲げに分ける（q = 曲げ × ねじり）
function swingTwistY(q){const t=new THREE.Quaternion(0,q.y,0,q.w);if(t.lengthSq()<1e-12)t.set(0,0,0,1);t.normalize();const sw=q.clone().multiply(t.clone().invert());return[sw,t];}
function clampAngle(q,max){const w=Math.min(1,Math.abs(q.w)),a=2*Math.acos(w);if(a<=max)return q;const r=_q();return r.slerp(q,max/a);}
function jointLimits(s){
 for(const k of['L','R']){
  // 肘
  const f=s['fore'+k];if(f){const x=Math.max(-ROM.elbow*JD,Math.min(0,f[0]));if(x!==f[0])s['fore'+k]=[x,f[1],f[2]];}
  // 肩のねじり
  const a=s['arm'+k];if(a){const[sw,tw]=swingTwistY(_eQ(a));const t2=clampAngle(tw,ROM.shTwist*JD);if(t2!==tw)s['arm'+k]=_qE(sw.multiply(t2));}
  // 手首
  const h=s['hand'+k];if(h){const q0=_eQ(h);const[sw,tw]=swingTwistY(q0);const s2=clampAngle(sw,ROM.wristSwing*JD),t2=clampAngle(tw,ROM.wristTwist*JD);
   if(s2!==sw||t2!==tw){const q1=s2.clone().multiply(t2);s['hand'+k]=_qE(q1);if((s['grip'+k]||0)>.9&&s.gunType&&s.gunP&&s.gunR)gunFollowHand(s,k,q0,q1);}}}
 // 首と頭（胸に対して）
 if(s.neck&&s.head){const qn=_eQ(s.neck),qh=_eQ(s.head),e=new THREE.Euler().setFromQuaternion(qn.clone().multiply(qh),'YXZ');
  const y=Math.max(-ROM.nkYaw*JD,Math.min(ROM.nkYaw*JD,e.y)),x=Math.max(-ROM.nkPitch*JD,Math.min(ROM.nkPitch*JD,e.x)),z=Math.max(-ROM.nkRoll*JD,Math.min(ROM.nkRoll*JD,e.z));
  if(y!==e.y||x!==e.x||z!==e.z){const q=_q().setFromEuler(new THREE.Euler(x,y,z,'YXZ'));s.head=_qE(qn.invert().multiply(q));}}}
// 手首を戻した分だけ、銃を握る所を中心に回す。もう片方の手も銃を握っていれば付け直す
// 戻した量が小さいときは、付け直しも少しだけ（入る・切れるの境目で手が跳ねない）
function gunFollowHand(s,k,q0,q1){const amt=Math.min(1,_eQ(s['hand'+k]).angleTo(q0)/(6*JD));const chain=q=>chestQW(s).multiply(_eQ(s['arm'+k])).multiply(_q().setFromAxisAngle(new THREE.Vector3(1,0,0),s['fore'+k][0])).multiply(q);
 const Rp=pelQ(s),Ri=Rp.clone().invert();const dW=chain(q1).multiply(chain(q0).invert());const dL=Ri.clone().multiply(dW).multiply(Rp);// 骨盤の枠での回転
 const G=GUN[s.gunType],qg=_q().setFromEuler(new THREE.Euler(s.gunR[0],s.gunR[1],s.gunR[2]||0,'YXZ')),P=new THREE.Vector3(...s.gunP);
 const H=k==='L'&&s._gmL===1?G.R:G[k];const c=new THREE.Vector3(...H.c).multiplyScalar(PROP.gun).applyQuaternion(qg).add(P);
 const qn=dL.clone().multiply(qg),Pn=P.clone().sub(c).applyQuaternion(dL).add(c);s.gunR=_qE(qn,'YXZ');s.gunP=[Pn.x,Pn.y,Pn.z];
 const o=k==='L'?'R':'L';if((s['grip'+o]||0)>.9){const T=o==='L'&&s._gmL===1?leftGripTarget(G,qn,Pn):gunTargets(s,G,qn,Pn)[o];const pole=s['_pole'+o]||(o==='L'?[.5,-.6,-.2]:[-.5,-.6,-.2]);
  const a0=s['arm'+o].slice(),f0=s['fore'+o].slice(),h0=s['hand'+o].slice();withExt(s.armExt||1,()=>armIK(s,o,T.W,pole,T.qd));
  if(amt<1){const sl=(a,b)=>_qE(_eQ(a).slerp(_eQ(b),amt));s['arm'+o]=sl(a0,s['arm'+o]);s['fore'+o]=sl(f0,s['fore'+o]);s['hand'+o]=sl(h0,s['hand'+o]);}
  const h=s['hand'+o];if(h){const[sw,tw]=swingTwistY(_eQ(h));s['hand'+o]=_qE(clampAngle(sw,ROM.wristSwing*JD).multiply(clampAngle(tw,ROM.wristTwist*JD)));}}}
// 関節の回る速さの上限（度/秒）。何かの理由で姿勢の計算が一瞬で大きく変わっても、腕などが暴れない
const RATE={armL:720,armR:720,foreL:720,foreR:720,handL:720,handR:720,neck:500,head:500,chq:400};
// 銃も同じく（回転 450°/秒、位置 3m/秒。骨盤の枠で）。同じ銃を持ち続けている間だけ
function jointRate(s){const dt=PAD.dt||1/60;if(PAD.jrTick!==PAD.tick){PAD.jrPrev=PAD.jrCur;PAD.jrTick=PAD.tick;}const prev=PAD.jrPrev,cur={};
 for(const k in RATE){const v=s[k];if(!v||v.length!==3)continue;let q=_eQ(v);if(prev&&prev[k]){const p=prev[k],a=p.angleTo(q),mx=RATE[k]*JD*dt;if(a>mx){q=p.clone().slerp(q,mx/a);s[k]=_qE(q);}}cur[k]=q;}
 if(s.gunType&&s.gunR&&s.gunP){const q=_eQ(s.gunR,'YXZ'),P=new THREE.Vector3(...s.gunP);const pg=prev&&prev.gun;
  if(pg&&pg.t===s.gunType){const a=pg.q.angleTo(q),mx=450*JD*dt;if(a>mx){const q2=pg.q.clone().slerp(q,mx/a);s.gunR=_qE(q2,'YXZ');q.copy(q2);}
   const d=P.distanceTo(pg.P),mp=3*dt;if(d>mp){P.copy(pg.P).lerp(P,mp/d);s.gunP=[P.x,P.y,P.z];}}
  cur.gun={t:s.gunType,q,P};}
 PAD.jrCur=cur;}
