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
 else if(o.st==='crouch'){const cy=window.ACT&&ACT.carry;/* 担いでいる間（決定 2026-11-28 案D）: 歩きは足の運びを 1.2 倍、いっぱいに倒すと重い小走り（actions.js の CARRYW / CRUNC） */const G=o.mv==='run'?(cy?CRUNC:CRUN):SNEAK;if((o.mv==='walk'||turn)&&!aim){const bs=cy?CARRYW:LOWSTEP;const po=(o.mv!=='walk'&&!cy)?{...bs,lean:.55,ch:.2,h:.58,hr:.02}:bs;/* その場の振り向きは前傾を浅く（歩きの深い前傾に潜って戻る頭の揺れを防ぐ。2026-12-01 Shuji「振り向き時の左右の揺れ」） */solveP(s,lowWalkPose(t,f,false,po));}else if(o.mv!=='idle')walkLike(s,t,{...G,SL:legLen()*(G.slK||.72)*f,...(o.wp?{...AIMWALK,lean:o.md==='low'?.62:.5,chestX:o.md==='low'?.12:0,arm:0}:{})});else M2.crouch(s,t);}
 else{const P={...DEF_POSE,...PRN};if(o.mv!=='idle'){crawlMod(t,P);if(o.wp)P.scroll*=.45;if(turn)P.scroll=0;}solveP(s,P);}}
// ---- 振り分け（体）: 壁際・角の帯はそれぞれの姿勢へ、それ以外は普段の姿勢（carry.js の baseLower）へ ----
function padLower2(s,t,o){switch(o.mv){
 case 'cov':case 'covm':covLower(s,t,o);return;
 case 'cwidle':case 'cwend':cwLower(s,t,o);return;
 case 'cwwalk':case 'cwturn':crouchWallSolve(s,t,o.mv==='cwturn'?.12:1,o.ws);return;
 case 'caturn':{const far=window.CA&&CA.on&&CA.pos&&Math.hypot(TPS.pos.x-CA.pos[0],TPS.pos.z-CA.pos[1])>.12;baseLower(s,t,{...o,mv:far?'walk':'turn'});return;}
 case 'caim':caLower(s,t,o);return;}
 baseLower(s,t,o);}
// ---- 振り分け（銃）----
function padWeapon(s,t,o){if(!o.wp)return;
 if(o.mv==='caturn'&&o.wp==='rf'&&o.st!=='prone'){caLowReady(s,t,o);return;}
 if(WALLMV[o.mv]===2&&o.md==='low'){cwCarry(s,t,o);return;}// しゃがみ壁際: 壁側の手は壁、銃は反対の手で片手持ち
 if(o.wp==='hg'&&o.md==='low'&&(o.mv==='cov'||o.mv==='covm')){carryPose(s,t,o,CARRY.hgcov[o.hold]||CARRY.hgcov.A);return;}// 立ちの張り付き中の拳銃
 const mv={cwwalk:'walk',cwturn:'turn',caturn:'turn',caim:'idle'}[o.mv]||o.mv;if(o.mv==='caim')caPitch(s,CA.pitch||0);baseWeapon(s,t,mv===o.mv?o:{...o,mv});
 if(o.mv==='caim'&&o.wp==='hg'&&s.head)s.head=[s.head[0]-(CA.pitch||0)*.8,s.head[1],s.head[2]];}
const MIR_PAIRS=[['armL','armR'],['foreL','foreR'],['handL','handR'],['thighL','thighR'],['shinL','shinR'],['footL','footR'],['_knL','_knR'],['gripL','gripR'],['shOL','shOR']];
const MIR_ANG=['armL','armR','foreL','foreR','handL','handR','thighL','thighR','shinL','shinR','footL','footR','neck','head','chq'];
const MIR_NEG=['pry','prz','ry','rz','pxo','scrollX','yaw','gunRoll'];
// 姿勢の左右反転（2026-12-01 Shuji「これ場所によって逆の手に持たすことはできないの？」で採用。壁が右にある角では左肩で構える）
function mirrorPose(s){const A=v=>Array.isArray(v)&&v.length>=3?[v[0],-v[1],-v[2],...v.slice(3)]:v;
 for(const[a,b]of MIR_PAIRS){const t=s[a];s[a]=s[b];s[b]=t;}
 for(const k of MIR_ANG)if(s[k])s[k]=A(s[k]);
 for(const k of MIR_NEG)if(typeof s[k]==='number')s[k]=-s[k];
 if(s.gunP)s.gunP=[-s.gunP[0],s.gunP[1],s.gunP[2]];
 if(s.gunR)s.gunR=A(s.gunR);return s;}
function padEval(t,o){const s=S0();padLower2(s,t,o);padWeapon(s,o.md==='fire'?PAD.fireT:t,o);
 /* 逆側の角（壁が右）はライフル系だけ左肩（拳銃は持ち替えない。2026-12-01 Shuji）。
    CA が終わっても戻り 2.2 秒は古い caim/caturn 層の鏡写しを保つ（生の CA.on で見ると、混ざり途中の層が 1 コマで反転して手と銃が飛ぶ。2026-12-01 毎フレーム検査で判明） */
 /* 依託（2026-12-01 Shuji 案E）: 低い壁の構えは、銃の前の握り（被筒）を壁の上端の高さへ沈めて乗せ、握っている手を付け直す */
 if(o.mv==='caim'&&o.wp==='rf'&&window.CA&&CA.on&&(CA.topH||9)<1.2&&s.gunType&&s.gunP){
  const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(s.gunR[0],s.gunR[1],s.gunR[2]||0,'YXZ'));
  const hp=new V3(0,-.01,.27).multiplyScalar(PROP.gun).applyQuaternion(q).add(new V3(...s.gunP));
  const wy=hp.clone().applyQuaternion(pelQ(s)).add(pelPos(s)).y;const dl=(CA.topH+.035)-wy;
  if(Math.abs(dl)>.004){const off=new V3(0,dl,0).applyQuaternion(pelQ(s).invert());
   s.gunP=[s.gunP[0]+off.x,s.gunP[1]+off.y,s.gunP[2]+off.z];
   const G=GUN[s.gunType],P=new V3(...s.gunP);withExt(s.armExt||1,()=>{const T=gunTargets(s,G,q,P);
   for(const k of['R','L']){if((s['grip'+k]||0)<.9)continue;const pl=s['_pole'+k];if(!pl)continue;armIK(s,k,T[k].W,pl,T[k].qd);}});}}
 if(o.wp==='rf'&&(o.mv==='caim'||o.mv==='caturn')&&window.CA&&(CA.on?!CA.nat:(PAD.caNat===false&&performance.now()-(PAD.swapRet||0)<2200)))mirrorPose(s);
 return s;}
window.__padEval=padEval;// 調整用（テストから姿勢だけを計算する）
window.__GAIT={WALK,RUN,SNEAK,CRUN};
// 補間の段（PAD.L）を古い順に重ねる。新しい段は 0→1 で乗っていき、乗り切ったらそれより古い段は捨てる。
// 途中で次の切り替えが来ても、いま出ている重ね合わせの上に新しい段を足すだけなので、姿勢は飛ばない
const smooth01=x=>x*x*(3-2*x);
function padChain(t,L){let r=null;for(const l of L){const b=l.snap?structuredClone(l.snap):padEval(t,l.o);if(!r){r=b;continue;}const e=smooth01(l.bw),a=r;r=blendS(a,b,e);for(const k of['_poleR','_poleL']){const pa=a[k],pb=b[k];if(pa&&pb)r[k]=[pa[0]+(pb[0]-pa[0])*e,pa[1]+(pb[1]-pa[1])*e,pa[2]+(pb[2]-pa[2])*e];else if(pa||pb)r[k]=(pa||pb).slice();}r._gmL=a._gmL;r._gmR=a._gmR;r._gmConfL=(a._gmL||0)!==(b._gmL||0)||((a.gripL||0)>=.9)!==((b.gripL||0)>=.9);r._gmConfR=(a._gmR||0)!==(b._gmR||0)||((a.gripR||0)>=.9)!==((b.gripR||0)>=.9);/* 片側の層だけ握っている（離す/持つ途中の）手も対象外: 貼り付けたまま 0.9 を割った瞬間に放すと段差になる（2026-12-02） *//* 肘の向きを混ぜ合わせにも運ばせる。握り方が両層で違う手は印を付け、当て直しの対象外に（段差で目標が飛ぶ。2026-12-02） */gunBlendFix(r,a,b,e);
 // 左肩への持ち替え（銃が体の左右をまたぐ混ぜ）と 左肩の構え上げでは、腕の角度の混ぜだと手が銃から離れて浮くので、
 // 混ぜた銃の上の点へ 位置だけ IK で付けたままにする（手首の角度は混ぜのまま借りる）。2026-12-01 Shuji「ここの部分、持ち替えながらじゃないの？」
 if(l.bw<1&&r.gunP&&r.gunR){
  const lp=(u,v,w)=>u.map((x,i)=>x+(v[i]-x)*w);
  const swapNow=(window.CA&&CA.on&&!CA.nat&&PAD.wp==='rf')||(performance.now()-(PAD.swapRet||0)<2200);/* 角の持ち替え中か、その戻りの直後だけ */
  const cross=swapNow&&a.gunP&&b.gunP&&a.gunP[0]*b.gunP[0]<-1e-4;
  const raise=!cross&&window.CA&&CA.on&&!CA.nat&&l.o&&l.o.mv==='caim'&&l.o.wp==='rf';
  if(cross||raise){
   const eA=smooth01(Math.min(1,l.bw/.45)),eB=smooth01(Math.max(0,(l.bw-.55)/.45));/* 先に運ぶ手 0〜45%、もう片方 55〜100%（重ねない） */
   if(cross&&a.gunR&&b.gunR){r.gunP=lp(a.gunP,b.gunP,eA);const qa=_eQ(a.gunR,'YXZ'),qb=_eQ(b.gunR,'YXZ');r.gunR=_qE(qa.slerp(qb,eA),'YXZ');}
   const q=_eQ(r.gunR,'YXZ'),P=new THREE.Vector3(...r.gunP);const G=GUN[r.gunType||'rf'];if(G){const T=gunTargets(r,G,q,P);
    const ex=r.armExt||1,LU0=LU,LF0=LF;LU*=ex;LF*=ex;
    const glue=(k,W,pole)=>{const h=r['hand'+k]?r['hand'+k].slice():null;armIK(r,k,W,pole||[k==='L'?.3:-.5,-1,.05],T.R.qd);if(h)r['hand'+k]=h;};
    try{
     if(cross){const EL=b.gunP[0]>0,C=EL?'L':'R',O=EL?'R':'L';/* 行き先が左なら左手が運ぶ、右なら右手が運ぶ */
      glue(C,T.L.W.clone().lerp(T.R.W,eA),b['_pole'+C]);/* 運ぶ手は 前の支え→後ろの握りへ 銃の上を滑る */
      if(l.bw<.45)glue(O,T.R.W,a['_pole'+O]);/* もう片方は 離すまで後ろの握りに付けたまま */
      else for(const k of['arm'+O,'fore'+O,'hand'+O])if(a[k]&&b[k]&&a[k].length===b[k].length)r[k]=lp(a[k],b[k],eB);}
     else{glue('L',T.R.W,b._poleL);glue('R',T.L.W,b._poleR);}/* 構え上げ: 左手は握り・右手は支えに付けたまま銃と一緒に上がる */
    }finally{LU=LU0;LF=LF0;}}}}
 }return r;}
CLIPS.pad={id:'pad',cat:'-',name:'操作',dur:1e6,loop:true,v2:true,pose:(t,s)=>{
 if(!PAD.L.length)PAD.L=[{o:padO(),bw:1}];const L=PAD.L;
 // 段が4つ以上たまったら、古い2つをその時点の姿勢にまとめる（計算を軽く保つ）
 if(L.length>3){const r=padChain(t,L.slice(0,2));L.splice(0,2,{snap:r,bw:1});}
 const r=padChain(t,L);const o=L[L.length-1].o;
 Object.assign(s,r);
 // turning order: head leads, chest follows, hips spring round last (heading = hips)
 const lk=PAD.lk||0;const wf=WALLMV[o.mv]?0:1;/* 壁際（張り付き・壁沿い・角）では先行を切る: 反転のたびに頭が体に対して 40° 往復して見得になっていた（2026-12-02 Shuji） */const dC=Math.max(-.35,Math.min(.35,(PAD.C-PAD.Y)*lk))*wf,dH=Math.max(-.3,Math.min(.3,(PAD.H-PAD.C)*lk))*wf;/* 先行の上限 .6/.5→.35/.3（2026-12-02 見得対策） */
 if(PAD.sst==='prone'){s.head=[s.head[0],s.head[1]+(PAD.H-PAD.Y)*.4,s.head[2]];}
 else if(!o.wp){s.chq=[s.chq[0],s.chq[1]+dC,s.chq[2]];s.head=[s.head[0],s.head[1]+dH,s.head[2]];}
 else{s.yaw=(s.yaw||0)+dC;s.head=[s.head[0],s.head[1]+dH*.5,s.head[2]];}
 // 頭を世界に対して安定させる（構え中・壁際では切る）。入り切りは重み PAD.hsw でなめらかに
 if(PAD.hsw>.001&&s.head&&s.neck){const h0=s.head.slice();headSteady(s);const w=PAD.hsw;s.head=h0.map((v,i)=>v+wrapA(s.head[i]-v)*w);}
 // 仕上げ: 人の可動域に収め、関節が回る速さに上限をかける（どの状態・どの切り替えでも、最後に必ず通る）
 if(!window.__noJL)jointLimits(s);if(!window.__noJR)jointRate(s);// __noJL / __noJR: 見比べ用に外から切れる
 // 速度制限で腕が銃に追いつかず、手が握りから浮くことがある（向き替えで最大 0.15m。2026-12-01 毎フレーム検査で判明）
 // → 仕上げの一番最後に、握っている手を最終の銃へ当て直す。角の持ち替え・構え上げの演出中は、手の置き場は演出が決めるので触らない
 if(s.gunType&&s.gunP&&s.gunR&&!s.gunHolster&&!s.gunHold&&GUN[s.gunType]&&
    !((window.CA&&CA.on&&!CA.nat&&PAD.wp==='rf')||(performance.now()-(PAD.swapRet||0)<2200))){
  const G=GUN[s.gunType];const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(s.gunR[0],s.gunR[1],s.gunR[2]||0,'YXZ'));const P=new V3(...s.gunP);
  withExt(s.armExt||1,()=>{const T=gunTargets(s,G,q,P);for(const k of['R','L']){if((s['grip'+k]||0)<.9)continue;if(s['_gmConf'+k])continue;/* 握り方が混ざり中の手は演出に任せる */
   const pl=s['_pole'+k];if(!pl)continue;
   const Tk=(k==='L'&&s._gmL===1)?leftGripTarget(G,q,P):T[k];armIK(s,k,Tk.W,pl,Tk.qd);}});}
 const a=s.yaw||0,x=s.scrollX||0,z=s.scroll||0;s.scrollX=x*Math.cos(a)+z*Math.sin(a);s.scroll=-x*Math.sin(a)+z*Math.cos(a);}};
PAD.update=(dt,cam,tgtV)=>{PAD.dt=dt;PAD.tick=(PAD.tick||0)+1;
 wallPre(dt,cam,tgtV);const inWall=WALL.mode!=='free';
 // stick -> world direction relative to the camera（境目には少し余裕を持たせ、指が境目にあっても行ったり来たりしない）
 const m=inWall?0:PAD.m,pb=PAD.band,mov0=pb==='turn'||pb==='walk'||pb==='run';let band='idle';if(m<=(mov0?.15:.2))PAD._lsa=null;
 if(m>(mov0?.15:.2)){const fx=tgtV.x-cam.position.x,fz=tgtV.z-cam.position.z,fl=Math.hypot(fx,fz)||1;const f=[fx/fl,fz/fl],r=[-f[1],f[0]];
  const dx=f[0]*(-PAD.sy)+r[0]*PAD.sx,dz=f[1]*(-PAD.sy)+r[1]*PAD.sx;const wy2=Math.atan2(dx,dz);{const sa=Math.atan2(PAD.sx,-PAD.sy);/* 画面上のスティックの向き */if(PAD._lsa==null||Math.abs(wrapA(sa-PAD._lsa))>.35){PAD._lw=wy2;PAD._lsa=sa;}PAD.tgt=PAD.H+wrapA(PAD._lw-PAD.H);}/* 向き固定（2026-12-02 Shuji「ディレイがある」→「普通に早めにして」）: 入力はカメラ基準のため、固定しないと目標がカメラの追従速度でしか回らず反転が遅い */
  const tw=(pb==='walk'||pb==='run')?.38:.46,wr=pb==='run'?.78:.86;
  band=m<tw?'turn':m<wr?'walk':(PAD.st!=='stand'&&PAD.wp&&PAD.md!=='low')?'walk':'run';}
 // layered springs: head fastest, chest next, hips last with a little overshoot
 const mov=band==='walk'||band==='run';const N=4,h=dt/N;
 for(let i=0;i<N;i++){const sp=(x,v,g,w,z)=>{const a=w*w*(g-x)-2*z*w*v;v+=a*h;x+=v*h;return[x,v];};
  [PAD.H,PAD.vH]=sp(PAD.H,PAD.vH,PAD.tgt,15.4,1);[PAD.C,PAD.vC]=sp(PAD.C,PAD.vC,PAD.H,10.5,.95);[PAD.Y,PAD.vY]=sp(PAD.Y,PAD.vY,PAD.C,PAD.band==='caim'?10:mov?8.4:6.4,/* 回転 1.4 倍（caim は据え置き） */PAD.band==='caim'?.95:.72);}// 角で構えている間は狙いに速く付いていく
 // head/chest lead only for sharp turns (> ~60deg at once); ordinary steering turns the head with the body
 {const d=Math.abs(PAD.tgt-PAD.Y);const k=Math.min(1,Math.max(0,(d-1.0)/.6));const l0=PAD.lk||0;PAD.lk=k>l0?l0+(k-l0)*(1-Math.exp(-dt*5)):Math.max(k,l0*Math.exp(-dt*1.2));/* 立ち上がりもなめらかに: 180° 反転で頭だけ一気に回る見得のような動きになっていた（2026-12-02 Shuji） */}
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
  PAD.L.push({o,bw:0,dur:Math.max(rem,wallChg?(((lo.mv!=='caturn'&&o.mv==='caturn'&&window.CA&&CA.on&&!CA.nat)||(lo.mv==='caturn'&&o.mv==='cov'&&PAD.caNat===false))?1.6:.7):ost!==o.st?(ost==='prone'||o.st==='prone'?.5:.35):.3)});}else PAD.L=[{o,bw:1}];PAD.key=k;}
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
// 銃を握っている手の手首・肩のねじりは制限しない（持ち方は姿勢ごとに調整済み）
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
  // 銃を握っている手は、肩のねじりと手首を制限しない（銃の持ち方は姿勢ごとに調整してあり、ここで手首を戻すと銃ごと回って持ち方が崩れた）
  const hold=(s['grip'+k]||0)>.9&&s.gunType;
  // 肩のねじり
  const a=s['arm'+k];if(a&&!hold){const[sw,tw]=swingTwistY(_eQ(a));const t2=clampAngle(tw,ROM.shTwist*JD);if(t2!==tw)s['arm'+k]=_qE(sw.multiply(t2));}
  // 手首
  const h=s['hand'+k];if(h&&!hold){const q0=_eQ(h);const[sw,tw]=swingTwistY(q0);const s2=clampAngle(sw,ROM.wristSwing*JD),t2=clampAngle(tw,ROM.wristTwist*JD);
   if(s2!==sw||t2!==tw)s['hand'+k]=_qE(s2.clone().multiply(t2));}}
 // 首と頭（胸に対して）
 if(s.neck&&s.head){const qn=_eQ(s.neck),qh=_eQ(s.head),e=new THREE.Euler().setFromQuaternion(qn.clone().multiply(qh),'YXZ');
  const y=Math.max(-ROM.nkYaw*JD,Math.min(ROM.nkYaw*JD,e.y)),x=Math.max(-ROM.nkPitch*JD,Math.min(ROM.nkPitch*JD,e.x)),z=Math.max(-ROM.nkRoll*JD,Math.min(ROM.nkRoll*JD,e.z));
  if(y!==e.y||x!==e.x||z!==e.z){const q=_q().setFromEuler(new THREE.Euler(x,y,z,'YXZ'));s.head=_qE(qn.invert().multiply(q));}}}
// 関節の回る速さの上限（度/秒）。何かの理由で姿勢の計算が一瞬で大きく変わっても、腕などが暴れない
const RATE={armL:720,armR:720,foreL:720,foreR:720,handL:720,handR:720,neck:500,head:500,chq:400};
// 銃も同じく（回転 450°/秒、位置 3m/秒。骨盤の枠で）。同じ銃を持ち続けている間だけ
function jointRate(s){const dt=PAD.dt||1/60;if(PAD.jrTick!==PAD.tick){PAD.jrPrev=PAD.jrCur;PAD.jrTick=PAD.tick;}const prev=PAD.jrPrev,cur={};
 for(const k in RATE){const v=s[k];if(!v||v.length!==3)continue;let q=_eQ(v);if(prev&&prev[k]){const p=prev[k],a=p.angleTo(q),mx=RATE[k]*JD*dt;if(a>mx){q=p.clone().slerp(q,mx/a);s[k]=_qE(q);}}cur[k]=q;}
 if(s.gunType&&s.gunR&&s.gunP){const q=_eQ(s.gunR,'YXZ'),P=new THREE.Vector3(...s.gunP);const pg=prev&&prev.gun;
  if(pg&&pg.t===s.gunType){const a=pg.q.angleTo(q),mx=450*JD*dt;if(a>mx){const q2=pg.q.clone().slerp(q,mx/a);s.gunR=_qE(q2,'YXZ');q.copy(q2);}
   const d=P.distanceTo(pg.P),mp=3*dt;if(d>mp){const T=P.clone();P.copy(pg.P).lerp(T,mp/d);s.gunP=[P.x,P.y,P.z];}}
  cur.gun={t:s.gunType,q,P};}
 PAD.jrCur=cur;}
