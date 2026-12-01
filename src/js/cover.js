
// ===================== 壁際の状態（1か所で管理）=====================
// 状態は 普段（free）/ 立ちの張り付き（cov, COV）/ しゃがみ壁際（cw, CW）/ 角で構える（ca, CA。cornaim.js）のどれか1つ。
// 出入りはすべてこのファイルの wallPre（毎フレーム、向きのばねの前）で決める。帯は wallBand、位置は wallPost。
// 壁際でのスティック: 倒し始めたときの基準（カメラの向き、または壁の端では「端へ向かう向きが画面の上」）を、指を離すまで保つ。
// カメラが回っても、端に着いても、倒している指の意味は変わらない（端の方へ倒し続ければ、そのままのぞき込む）
const WALL={lf:null,cf:[0,1],get mode(){return window.CA&&CA.on?'ca':COV.on?'cov':CW.on?'cw':'free';}};window.WALL=WALL;
const STICK_ON=.15;
const camF=(cam,tgtV)=>{const fx=tgtV.x-cam.position.x,fz=tgtV.z-cam.position.z,fl=Math.hypot(fx,fz)||1;return[fx/fl,fz/fl];};
const stickW=f=>{const r=[-f[1],f[0]];return[f[0]*(-PAD.sy)+r[0]*PAD.sx,f[1]*(-PAD.sy)+r[1]*PAD.sx];};
// 壁の端で、端へ向かう向き（世界）。端でないときは null
function wallEndF(){if(COV.on){const ce=covEndCs();return ce?[COV.t[0]*ce,COV.t[1]*ce]:null;}if(CW.on&&CW.end)return[CW.t[0]*CW.dir,CW.t[1]*CW.dir];return null;}
// 倒し始めたときのカメラ基準を、指を離すまで保つ。壁の端でも同じ（2026-11-28: 端の画角をやめてカメラが壁の正面のままになったので、「端へ向かう向きが画面の上」もやめた）
function wallStick(){if(PAD.m<=STICK_ON||WALL.mode==='free'){WALL.lf=null;return stickW(WALL.cf);}if(!WALL.lf)WALL.lf=WALL.cf.slice();return stickW(WALL.lf);}
// 壁に入った瞬間: 押し込んでいる指はそのまま（カメラ基準）で読み続ける
const wallLatch=()=>{WALL.lf=PAD.m>STICK_ON?WALL.cf.slice():null;};
// スティックの壁沿いの成分（lat）と壁から離れる成分（away）。倒した量は1回だけ掛ける（以前は2回掛けていて、7割倒しても離れられなかった）
const latAway=(iw,t,n)=>{const l=Math.hypot(iw[0],iw[1]);if(l<1e-6)return[0,0];const m=Math.min(1,PAD.m),u=[iw[0]/l,iw[1]/l];return[(u[0]*t[0]+u[1]*t[1])*m,(u[0]*n[0]+u[1]*n[1])*m];};
const aimedNow=()=>!!PAD.wp&&(PAD.md!=='low'||PAD.firing);
// 壁へ押し込んで入るときは、銃を構えていれば下げる（張り付き中は壁の端以外で構えられない）
const lowerGun=()=>{if(PAD.wp){PAD.md='low';PAD.firing=false;}};

// ===================== 立ちの張り付き（COV）: 背の高い壁へ押し込むと背中をつける。横歩き、端でのぞく =====================
const COV={on:false,n:null,t:null,ax:'x',face:0,a0:0,a1:0,along:0,side:1,cs:1,push:0,away:0,peek:0,mv:false,edge:false,dirL:1,lookL:1,peekS:-1};
window.COV=COV;const COVR=.17,COV_EDGE=.12;
// 端の区切り: 止まる位置（壁の端から COV_EDGE）。その手前 COV_ZONE は「壁の端」（画角固定・構えられる）。
// 横歩きは止まる位置の COV_STOP 手前でやめる（歩きから止まりへの補間で少し進み、止まる位置にそっと着く）
const COV_ZONE=.1,COV_STOP=.06;
function covFind(P,maxd){let best=null;for(const b of TPS.boxes){if(b.h<1.2)continue;
 const cx=Math.max(b.x0,Math.min(P.x,b.x1)),cz=Math.max(b.z0,Math.min(P.z,b.z1));const dx=P.x-cx,dz=P.z-cz,d=Math.hypot(dx,dz)-COVR;if(d>maxd||(best&&d>=best.d))continue;
 const ix=P.x>b.x0&&P.x<b.x1,iz=P.z>b.z0&&P.z<b.z1;let n;if(ix&&!iz)n=[0,Math.sign(dz)];else if(iz&&!ix)n=[Math.sign(dx),0];else continue;
 if((n[0]===0?b.x1-b.x0:b.z1-b.z0)<.8)continue;best={b,n,d};}return best;}
// local sign (+1 = the body's left, +x) of a world direction along the wall, for the current facing
const covLocal=(wx,wz)=>{const a=window.HEADING||0;return Math.sign(wx*Math.cos(a)-wz*Math.sin(a))||1;};
// 壁の端にいるか（-1: a0 側, 1: a1 側, 0: 端ではない）と、端へ向かう向き（t 方向の ±1）
const covEnd=()=>{if(!COV.on)return 0;const lo=COV.a0+COV_EDGE+COV_ZONE,hi=COV.a1-COV_EDGE-COV_ZONE;return COV.along<=lo?-1:COV.along>=hi?1:0;};
const covEndCs=()=>{const e=covEnd();if(!e)return 0;const tAx=COV.ax==='x'?COV.t[0]:COV.t[1];return e*(Math.sign(tAx)||1);};window.covEnd=covEnd;window.covEndCs=covEndCs;
// 立ちの張り付きに入る: w は壁（n, ax, face, a0, a1）、cs はカメラのいる側（t 方向の ±1）、side は横歩きの向き
function covEnter(w,cs,side){const n=w.n,t=[-n[1],n[0]],P=TPS.pos;
 Object.assign(COV,{on:true,n,t,ax:w.ax,face:w.face,a0:w.a0,a1:w.a1,along:w.ax==='x'?P.x:P.z,push:0,away:0,peek:0,mv:false,edge:false,cs,side:side||cs});
 COV.dirL=covLocal(t[0]*COV.side,t[1]*COV.side);COV.lookL=covLocal(t[0]*COV.cs,t[1]*COV.cs);PAD.tgt=PAD.H+wrapA(Math.atan2(n[0],n[1])-PAD.H);}
const wallOf=(b,n)=>n[0]===0?{n,h:b.h,ax:'x',face:n[1]>0?b.z1:b.z0,a0:b.x0,a1:b.x1}:{n,h:b.h,ax:'z',face:n[0]>0?b.x1:b.x0,a0:b.z0,a1:b.z1};
// カメラのいる側（t 方向の ±1 の逆）: 壁沿いのどちら側からカメラが見ているか
const camSide=t=>{const P=TPS.pos,cx=camera.position.x-P.x,cz=camera.position.z-P.z;return-(Math.sign(cx*t[0]+cz*t[1])||1);};
function covStep(dt,iw){const m=PAD.m,n=COV.n,t=COV.t,[lat,away]=latAway(iw,t,n);
 if(away>.6){COV.away+=dt;if(COV.away>.25){COV.on=false;COV.mv=false;return;}}else COV.away=0;
 let mv=false,pk=0;
 if(Math.abs(lat)>(COV.mv||COV.edge?.2:.3)){COV.side=Math.sign(lat);const tAx=COV.ax==='x'?t[0]:t[1],sAx=COV.side*tAx;
  const dist=sAx<0?COV.along-(COV.a0+COV_EDGE):(COV.a1-COV_EDGE)-COV.along;
  if(dist<=COV_STOP)pk=1;else mv=true;}
 COV.mv=mv;COV.edge=pk>0;COV.peek+=(pk-COV.peek)*(1-Math.exp(-dt*6));
 COV.dirL=covLocal(t[0]*COV.side,t[1]*COV.side);COV.lookL=covLocal(t[0]*COV.cs,t[1]*COV.cs);
 PAD.tgt=PAD.H+wrapA(Math.atan2(n[0],n[1])-PAD.H);}
// eyes: rotate the eyeballs toward where the head is looking so the gaze leads round the corner
function covEyes(dt){const L=faceL&&faceL.cur&&faceL.cur.list;if(!L||!L.groups)return;
 const want=!COV.on?0:COV.peek>.05?COV.dirL*.55*COV.peek:COV.mv?COV.dirL*.35:COV.lookL*.3;COV.gz=(COV.gz||0)+(want-(COV.gz||0))*(1-Math.exp(-dt*10));
 const q=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),COV.gz);
 for(const g of L.groups){if(!g.userData.q0)g.userData.q0=g.quaternion.clone();g.quaternion.copy(q).multiply(g.userData.q0);}}
// lower body + hands for the cover states: back flat, palms on the wall; sidestep without crossing the feet
// o.ws は横歩きの向き（体の左 +1 / 右 -1）。のぞきは COV.peek（なめらかに変わる値）
function covLower(s,t,o){const P={...DEF_POSE,...WALLP,fL:WALLP.fL.slice(),fR:WALLP.fR.slice(),ch:WALLP.ch.slice(),hd:WALLP.hd.slice()};const d=o.ws||COV.dirL;
 if(o.mv==="covm"){const T=.65,u=t/T,st=.62,SL=.17;P.scrollX=d*SL/(st*T);
  const L=crawlLimb(fr(u),st,.16,SL,.035),R=crawlLimb(fr(u+.5),st,-.03,SL,.035);
  if(d>0){P.fL=[L.z,.07,.18,0,'mid',L.y];P.fR=[R.z,.05,-.18,0,'mid',R.y];}else{P.fR=[-L.z,.05,-.18,0,'mid',L.y];P.fL=[-R.z,.07,.18,0,'mid',R.y];}
  P.px=d*((L.z+R.z)/2-.065);P.prz=.04*Math.cos(TAU2*u);P.hd=[0,d*.6,d*.05];}
 else{breathe(t,P);P.hd=[0,COV.lookL*.45,COV.lookL*.04];}
 // peek: lean the upper body out past the wall end (toward the edge), head turned round the corner
 const pk=COV.peek;if(pk>.001){const e=d,ps=COV.peekS;
  P.px+=e*.05*pk;P.prz=(P.prz||0)+ps*e*.2*pk;P.ch=[P.ch[0],P.ch[1]+e*.3*pk,P.ch[2]+ps*e*.14*pk];
  // face turned round the corner: chest twists a little, the head does most of it, eyes go the rest of the way
  P.hd=[P.hd[0]*(1-pk)+.04*pk,P.hd[1]*(1-pk)+e*1.25*pk,P.hd[2]*(1-pk)+ps*e*.1*pk];}
 P.tL=[P.px+.2,.33,-.13];P.tR=[P.px-.2,.33,-.13];
 solveP(s,P);s.scrollX=P.scrollX||0;}
window.__cov={covFind,get curM(){return curM;},eyes:()=>faceL.cur&&faceL.cur.list.groups};

// ===================== しゃがみ壁際（CW）: 立ちと同じく、壁へ押し込むと入る。立ちの張り付き中にしゃがむと切り替わる =====================
// 入ったあとは壁と平行に向き、スティックの壁沿いの成分で進む。壁と反対へ倒すと離れる。壁の端で止まり、指を掛け、進む方向へ倒し続けるとのぞく
const CW={on:false,cs:1,side:1,n:null,t:null,ax:'x',face:0,a0:0,a1:0,ahead:9,dir:1,end:false,eh:0,ep:0,push:0,away:0,mv:false,turn:false};window.CW=CW;
// 壁の端の区切り: 体の中心から端までが CWD+CW_ENDZ 以下で「壁の端」（歩くのをやめ、補間で少し進んで止まる）
const CW_ENDZ=.08;
function cwFindPush(P,maxd){let best=null;for(const b of TPS.boxes){if(b.h<.5)continue;
 const cx=Math.max(b.x0,Math.min(P.x,b.x1)),cz=Math.max(b.z0,Math.min(P.z,b.z1));const dx=P.x-cx,dz=P.z-cz,d=Math.hypot(dx,dz)-COVR;if(d>maxd||(best&&d>=best.d))continue;
 const ix=P.x>b.x0&&P.x<b.x1,iz=P.z>b.z0&&P.z<b.z1;let n;if(ix&&!iz)n=[0,Math.sign(dz)];else if(iz&&!ix)n=[Math.sign(dx),0];else continue;
 if((n[0]===0?b.x1-b.x0:b.z1-b.z0)<.8)continue;best={...wallOf(b,n),d};}return best;}
// 壁に入る: w は壁の情報（n, ax, face, a0, a1）、dir は壁沿いに進む向き（t 方向の ±1）
function cwEnter(w,dir,cs){const n=w.n,t=[-n[1],n[0]];Object.assign(CW,{on:true,n,t,h:w.h||9,ax:w.ax,face:w.face,a0:w.a0,a1:w.a1,dir:dir||1,cs:cs||dir||1,push:0,away:0,end:false,mv:false,turn:false,ahead:9,ahs:{}});cwFace();}
function cwFace(){const t=CW.t,n=CW.n,fx=t[0]*CW.dir,fz=t[1]*CW.dir;const a=Math.atan2(fx,fz);PAD.tgt=PAD.H+wrapA(a-PAD.H);
 // 壁が体の左（+1）か右（-1）か: 左向きベクトル (cos a, -sin a) と、体から壁への向き (-n)
 CW.side=Math.sign(-(n[0]*Math.cos(a)-n[1]*Math.sin(a)))||1;}
function cwStep(dt,iw){const m=PAD.m,n=CW.n,t=CW.t,[lat,away]=latAway(iw,t,n);const k=1-Math.exp(-dt*6);
 if(away>.6){CW.away+=dt;if(CW.away>.25){CW.on=false;CW.mv=false;return;}}else CW.away=0;
 if(Math.abs(lat)>.3&&Math.sign(lat)!==CW.dir){CW.dir=Math.sign(lat);CW.end=false;}
 cwFace();
 const P=TPS.pos,dA=CW.dir*(CW.ax==='x'?t[0]:t[1]);// 進む向き（座標軸の向き）
 const along=CW.ax==='x'?P.x:P.z,endA=dA>0?CW.a1:CW.a0;CW.ahead=(endA-along)*dA;CW.ahs[CW.side]=CW.ahead;// 壁の側ごとに覚える（補間で消えていく古い姿勢は、自分の側の値を使う）
 const fwd=Math.abs(lat)>(CW.mv||CW.end?.2:.3)?1:0;// 進む向きへ倒しているか
 CW.end=CW.ahead<=CWD+CW_ENDZ+(CW.end?.02:0);CW.mv=!CW.end&&fwd>0;
 CW.eh+=((CW.end?1:0)-CW.eh)*k;CW.ep+=((CW.end&&fwd>0?1:0)-CW.ep)*(1-Math.exp(-dt*4));
 const dy=Math.abs(wrapA(PAD.tgt-PAD.Y));CW.turn=CW.turn?dy>.25:dy>.5;}
// 壁際の姿勢: 止まる・壁の端（指を角に掛ける eh、のぞく ep）は同じ姿勢の作り方で、値がなめらかに変わるだけ
function cwLower(s,t,o){const side=o.ws||CW.side;// 銃を持っていても同じ（銃は padWeapon で反対の手に）
 crouchWallEndSolve(s,t,side,Math.max(CWD,(CW.ahs||{})[side]??CW.ahead),CW.eh,CW.ep);}

// ===================== 毎フレーム: 出入りと、壁際での動き =====================
function wallPre(dt,cam,tgtV){WALL.cf=camF(cam,tgtV);if(!window.TPS)return;
 const P=TPS.pos,m=PAD.m,pad=curM==='pad';
 if(CA.on){caUpdate(dt);return;}// 角で構えている間（cornaim.js）
 caLock();
 const iw=wallStick();
 // --- 立ちの張り付き ---
 if(COV.on){
  if(!pad||PAD.st==='prone'){COV.on=false;return;}
  if(PAD.st==='crouch'){// 張り付いたまましゃがむ: しゃがみ壁際へ（向きはカメラが見ている壁沿いの向き）
   COV.on=false;cwEnter({n:COV.n,ax:COV.ax,face:COV.face,a0:COV.a0,a1:COV.a1},COV.side,COV.cs);return;}
  // 壁の端で構える: 角で構えるへ
  const end=covEnd();if(end&&aimedNow()){const ea=end>0?COV.a1:COV.a0;const c=COV.ax==='x'?[ea,COV.face]:[COV.face,ea],e=COV.ax==='x'?[end,0]:[0,end];
   caStart('stand',c,e,COV.n.slice(),{k:'cov',d:{...COV},p:[P.x,P.z],tgt:Math.atan2(COV.n[0],COV.n[1])});COV.on=false;return;}
  covStep(dt,iw);return;}
 // --- しゃがみ壁際 ---
 if(CW.on){
  if(!pad||PAD.st==='prone'){CW.on=false;return;}
  if(PAD.st==='stand'){// 壁際で立つ: 立ちの張り付きへ
   CW.on=false;covEnter({n:CW.n,ax:CW.ax,face:CW.face,a0:CW.a0,a1:CW.a1},CW.cs,CW.dir);return;}
  if((CW.end||(CW.h||9)<1.2)&&aimedNow()){const t=CW.t,dA=CW.dir*(CW.ax==='x'?t[0]:t[1]),sg=Math.sign(dA)||1;const ea=sg>0?CW.a1:CW.a0;
   // 低い壁は端でなくても その場で構える: 体が動かないよう、角の代わりに「今の位置から構えの基準ぶん先」を基準点に
   const T0=((window.CAT&&CAT.crouch[PAD.wp||'rf'])||[-.2])[0];const along=CW.ax==='x'?P.x:P.z;
   const ca=CW.end?ea:along-sg*T0;
   const c=CW.ax==='x'?[ca,CW.face]:[CW.face,ca],e=CW.ax==='x'?[sg,0]:[0,sg];
   caStart('crouch',c,e,CW.n.slice(),{k:'cw',d:{...CW},p:[P.x,P.z],tgt:Math.atan2(t[0]*CW.dir,t[1]*CW.dir)});CW.on=false;return;}
  cwStep(dt,iw);return;}
 // --- 普段: 壁へ押し込み続けると入る（約 0.3 秒） ---
 const st=pad&&PAD.st===PAD.sst?PAD.st:null;let c=null;
 if(st==='stand'&&m>.5)c=covFind(P,.03);
 else if(st==='crouch'&&m>.5){// しゃがみは体の前（頭・銃）が先に壁に当たるので、体の前の当たり判定の位置でも触れているかを見る
  const H0=window.HEADING||0,FO=window.CRFO??.22,Q={x:P.x+Math.sin(H0)*FO,z:P.z+Math.cos(H0)*FO};c=cwFindPush(Q,.03)||cwFindPush(P,.03);}
 if(c&&iw[0]*c.n[0]+iw[1]*c.n[1]<-.6){WALL.push=(WALL.push||0)+dt;lowerGun();// 壁に触れて押し込み始めたら、銃は先に下げる
  if(WALL.push>.3){WALL.push=0;const w=c.b?wallOf(c.b,c.n):c,cs=camSide([-c.n[1],c.n[0]]);
   if(st==='stand')covEnter(w,cs,cs);else cwEnter(w,cs,cs);wallLatch();}}
 else WALL.push=0;}
// 壁際の帯（向きのばねのあと）
function wallBand(band,dt){if(CA.on)return caBand();
 if(COV.on)return COV.mv?'covm':'cov';
 if(CW.on)return CW.turn?'cwturn':CW.end?'cwend':CW.mv?'cwwalk':'cwidle';
 return band;}
// 位置（世界の移動と当たり判定のあと）: 壁との距離を一定に、壁の端の手前で止める。角で構えるときは角の位置へ寄せる
function wallPost(P,dt){covEyes(dt);
 if(CW.on){const n=CW.n,k=1-Math.exp(-dt*6);const dA=CW.dir*(CW.ax==='x'?CW.t[0]:CW.t[1]);
  if(CW.ax==='x'){P.z+=(CW.face+n[1]*CWD-P.z)*k;const lim=(dA>0?CW.a1:CW.a0)-dA*CWD;if((lim-P.x)*dA<0)P.x=lim;}
  else{P.x+=(CW.face+n[0]*CWD-P.x)*k;const lim=(dA>0?CW.a1:CW.a0)-dA*CWD;if((lim-P.z)*dA<0)P.z=lim;}}
 if(COV.on){const n=COV.n,k=1-Math.exp(-dt*16);const lo=COV.a0+COV_EDGE,hi=COV.a1-COV_EDGE;
  if(COV.ax==='x'){P.x=Math.max(lo,Math.min(hi,P.x));P.z+=(COV.face+n[1]*COVR-P.z)*k;COV.along=P.x;}
  else{P.z=Math.max(lo,Math.min(hi,P.z));P.x+=(COV.face+n[0]*COVR-P.x)*k;COV.along=P.z;}}
 if(CA.on)caPost(P,dt);}
window.wallPost=wallPost;
