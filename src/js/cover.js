
// ===================== wall cover (type C): push into a tall wall to put your back to it, shimmy along, peek at the ends =====================
const COV={on:false,n:null,t:null,ax:'x',face:0,a0:0,a1:0,along:0,side:1,cs:1,push:0,away:0,peek:0,mv:false,edge:false,dirL:1,lookL:1,peekS:-1};
window.COV=COV;const COVR=.17,COV_EDGE=.12;
function covStick(cam,tgtV){const fx=tgtV.x-cam.position.x,fz=tgtV.z-cam.position.z,fl=Math.hypot(fx,fz)||1;const f=[fx/fl,fz/fl],r=[-f[1],f[0]];
 return[f[0]*(-PAD.sy)+r[0]*PAD.sx,f[1]*(-PAD.sy)+r[1]*PAD.sx];}
function covFind(P,maxd){let best=null;for(const b of TPS.boxes){if(b.h<1.2)continue;
 const cx=Math.max(b.x0,Math.min(P.x,b.x1)),cz=Math.max(b.z0,Math.min(P.z,b.z1));const dx=P.x-cx,dz=P.z-cz,d=Math.hypot(dx,dz)-COVR;if(d>maxd||(best&&d>=best.d))continue;
 const ix=P.x>b.x0&&P.x<b.x1,iz=P.z>b.z0&&P.z<b.z1;let n;if(ix&&!iz)n=[0,Math.sign(dz)];else if(iz&&!ix)n=[Math.sign(dx),0];else continue;
 if((n[0]===0?b.x1-b.x0:b.z1-b.z0)<.8)continue;best={b,n,d};}return best;}
// local sign (+1 = the body's left, +x) of a world direction along the wall, for the current facing
const covLocal=(wx,wz)=>{const a=window.HEADING||0;return Math.sign(wx*Math.cos(a)-wz*Math.sin(a))||1;};
// 壁の端にいるか（-1: a0 側, 1: a1 側, 0: 端ではない）と、端へ向かう向き（t 方向の ±1）
const covEnd=()=>{if(!COV.on)return 0;const lo=COV.a0+COV_EDGE+.04,hi=COV.a1-COV_EDGE-.04;return COV.along<=lo?-1:COV.along>=hi?1:0;};
const covEndCs=()=>{const e=covEnd();if(!e)return 0;const tAx=COV.ax==='x'?COV.t[0]:COV.t[1];return e*(Math.sign(tAx)||1);};window.covEnd=covEnd;window.covEndCs=covEndCs;
window.COVpre=(dt,cam,tgtV)=>{if(!window.TPS)return;const P=TPS.pos;let iw=covStick(cam,tgtV);const m=PAD.m;
 // in cover the stick follows the wall-view camera (fixed along the wall), so the peek camera turning never flips the controls
 // 張り付き中は自由視点なのでスティックはカメラ基準。壁の端（画角固定）にいる間だけ、壁沿いの向き（端へ向かう向きが画面の上）で固定
 if(COV.on){const ce=covEndCs();if(ce){const f=[COV.t[0]*ce,COV.t[1]*ce],r=[-f[1],f[0]];iw=[f[0]*(-PAD.sy)+r[0]*PAD.sx,f[1]*(-PAD.sy)+r[1]*PAD.sx];}}
 const aimed=PAD.wp&&(PAD.md!=='low'||PAD.firing);const ok=PAD.st==='stand'&&PAD.sst==='stand'&&curM==='pad'&&!aimed;
 if(!COV.on&&window.__cwToCov&&ok){const w=window.__cwToCov;window.__cwToCov=null;const n=w.n,t=[-n[1],n[0]];
  Object.assign(COV,{on:true,n,t,ax:w.ax,face:w.face,a0:w.a0,a1:w.a1,along:w.ax==='x'?P.x:P.z,push:0,away:0,peek:0,mv:false,edge:false});const cx=camera.position.x-P.x,cz=camera.position.z-P.z;COV.cs=w.cs||-(Math.sign(cx*t[0]+cz*t[1])||1);COV.side=w.dir||COV.cs;PAD.tgt=PAD.H+wrapA(Math.atan2(n[0],n[1])-PAD.H);}
 if(!COV.on){COV.peek=0;
  const c=ok&&m>.5?covFind(P,.03):null;
  if(c&&iw[0]*c.n[0]+iw[1]*c.n[1]<-.6){COV.push+=dt;if(COV.push>.3){const b=c.b,n=c.n,t=[-n[1],n[0]];
    Object.assign(COV,{on:true,n,t,ax:n[0]===0?'x':'z',push:0,away:0,peek:0,mv:false,edge:false});
    if(COV.ax==='x'){COV.face=n[1]>0?b.z1:b.z0;COV.a0=b.x0;COV.a1=b.x1;COV.along=P.x;}else{COV.face=n[0]>0?b.x1:b.x0;COV.a0=b.z0;COV.a1=b.z1;COV.along=P.z;}
    // keep the camera on the side it is already on, looking along the wall
    const cx=camera.position.x-P.x,cz=camera.position.z-P.z;COV.cs=-(Math.sign(cx*t[0]+cz*t[1])||1);COV.side=COV.cs;
    PAD.tgt=PAD.H+wrapA(Math.atan2(n[0],n[1])-PAD.H);}}
  else COV.push=0;return;}
 // in cover
 const n=COV.n,t=COV.t,lat=(iw[0]*t[0]+iw[1]*t[1])*m,away=(iw[0]*n[0]+iw[1]*n[1])*m;
 if(!ok){if(PAD.st==='crouch'&&!aimed)window.__covToCW={n:COV.n,ax:COV.ax,face:COV.face,a0:COV.a0,a1:COV.a1,dir:COV.side,cs:COV.cs};COV.on=false;return;}
 if(away>.6){COV.away+=dt;if(COV.away>.25){COV.on=false;COV.mv=false;return;}}else COV.away=0;
 let mv=false,pk=0;
 if(Math.abs(lat)>.25){COV.side=Math.sign(lat);const tAx=COV.ax==='x'?t[0]:t[1],sAx=COV.side*tAx;
  const atEdge=(COV.along<=COV.a0+COV_EDGE+.01&&sAx<0)||(COV.along>=COV.a1-COV_EDGE-.01&&sAx>0);
  if(atEdge)pk=1;else mv=true;}
 else if(COV.edge&&COV.peek>.5)pk=0;
 COV.mv=mv;COV.edge=pk>0;COV.peek+=(pk-COV.peek)*(1-Math.exp(-dt*6));
 COV.dirL=covLocal(t[0]*COV.side,t[1]*COV.side);COV.lookL=covLocal(t[0]*COV.cs,t[1]*COV.cs);
 PAD.tgt=PAD.H+wrapA(Math.atan2(n[0],n[1])-PAD.H);};
// hold the back on the wall face and stop at the wall ends (runs after the world move + collisions)
// eyes: rotate the eyeballs toward where the head is looking so the gaze leads round the corner
function covEyes(dt){const L=faceL&&faceL.cur&&faceL.cur.list;if(!L||!L.groups)return;
 const want=!COV.on?0:COV.peek>.05?COV.dirL*.55*COV.peek:COV.mv?COV.dirL*.35:COV.lookL*.3;COV.gz=(COV.gz||0)+(want-(COV.gz||0))*(1-Math.exp(-dt*10));
 const q=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),COV.gz);
 for(const g of L.groups){if(!g.userData.q0)g.userData.q0=g.quaternion.clone();g.quaternion.copy(q).multiply(g.userData.q0);}}
window.COVpost=(P,dt)=>{covEyes(dt);if(window.CWpost)CWpost(P,dt);if(!COV.on)return;const n=COV.n,k=1-Math.exp(-dt*16);
 const lo=COV.a0+COV_EDGE,hi=COV.a1-COV_EDGE;
 if(COV.ax==='x'){P.x=Math.max(lo,Math.min(hi,P.x));P.z+=(COV.face+n[1]*COVR-P.z)*k;COV.along=P.x;}
 else{P.z=Math.max(lo,Math.min(hi,P.z));P.x+=(COV.face+n[0]*COVR-P.x)*k;COV.along=P.z;}};
// lower body + hands for the cover states: back flat, palms on the wall; sidestep without crossing the feet
function covLower(s,t,o){const P={...DEF_POSE,...WALLP,fL:WALLP.fL.slice(),fR:WALLP.fR.slice(),ch:WALLP.ch.slice(),hd:WALLP.hd.slice()};
 if(o.mv==="covm"){const T=.65,u=t/T,st=.62,SL=.17,d=COV.dirL;P.scrollX=d*SL/(st*T);
  const L=crawlLimb(fr(u),st,.16,SL,.035),R=crawlLimb(fr(u+.5),st,-.03,SL,.035);
  if(d>0){P.fL=[L.z,.07,.18,0,'mid',L.y];P.fR=[R.z,.05,-.18,0,'mid',R.y];}else{P.fR=[-L.z,.05,-.18,0,'mid',L.y];P.fL=[-R.z,.07,.18,0,'mid',R.y];}
  P.px=d*((L.z+R.z)/2-.065);P.prz=.04*Math.cos(TAU2*u);P.hd=[0,d*.6,d*.05];}
 else{breathe(t,P);P.hd=[0,COV.lookL*.45,COV.lookL*.04];}
 // peek: lean the upper body out past the wall end (toward the edge), head turned round the corner
 const pk=COV.peek;if(pk>.001){const e=COV.dirL,ps=COV.peekS;
  P.px+=e*.05*pk;P.prz=(P.prz||0)+ps*e*.2*pk;P.ch=[P.ch[0],P.ch[1]+e*.3*pk,P.ch[2]+ps*e*.14*pk];
  // face turned round the corner: chest twists a little, the head does most of it, eyes go the rest of the way
  P.hd=[P.hd[0]*(1-pk)+.04*pk,P.hd[1]*(1-pk)+e*1.25*pk,P.hd[2]*(1-pk)+ps*e*.1*pk];}
 P.tL=[P.px+.2,.33,-.13];P.tR=[P.px-.2,.33,-.13];
 solveP(s,P);s.scrollX=P.scrollX||0;}
{const _pl2=padLower2;padLower2=function(s,t,o){if(o.mv==='cov'||o.mv==='covm'){covLower(s,t,o);return;}_pl2(s,t,o);};}
window.__cov={covFind,covStick,get curM(){return curM;},eyes:()=>faceL.cur&&faceL.cur.list.groups};

// ===================== しゃがみ壁際（操作）: 立ちと同じく、壁へ押し込むと入る。立ちの張り付き中にしゃがむと切り替わる =====================
// 入ったあとは壁と平行に向き、スティックの壁沿いの成分で進む。壁と反対へ倒すと離れる。壁の端で止まり、指を掛け、進む方向へ倒し続けるとのぞく
const CW={on:false,cs:1,side:1,n:null,t:null,ax:'x',face:0,a0:0,a1:0,ahead:9,dir:1,end:false,eh:0,ep:0,push:0,away:0,mv:false};window.CW=CW;
function cwFindPush(P,maxd){let best=null;for(const b of TPS.boxes){if(b.h<.5)continue;
 const cx=Math.max(b.x0,Math.min(P.x,b.x1)),cz=Math.max(b.z0,Math.min(P.z,b.z1));const dx=P.x-cx,dz=P.z-cz,d=Math.hypot(dx,dz)-COVR;if(d>maxd||(best&&d>=best.d))continue;
 const ix=P.x>b.x0&&P.x<b.x1,iz=P.z>b.z0&&P.z<b.z1;let n;if(ix&&!iz)n=[0,Math.sign(dz)];else if(iz&&!ix)n=[Math.sign(dx),0];else continue;
 if((n[0]===0?b.x1-b.x0:b.z1-b.z0)<.8)continue;best={n,ax:n[0]===0?'x':'z',face:n[0]===0?(n[1]>0?b.z1:b.z0):(n[0]>0?b.x1:b.x0),a0:n[0]===0?b.x0:b.z0,a1:n[0]===0?b.x1:b.z1,d};}return best;}
// 壁に入る: w は壁の情報（n, ax, face, a0, a1）、dir は壁沿いに進む向き（t 方向の ±1）
function cwEnter(w,dir,cs){const n=w.n,t=[-n[1],n[0]];Object.assign(CW,{on:true,n,t,ax:w.ax,face:w.face,a0:w.a0,a1:w.a1,dir:dir||1,cs:cs||dir||1,push:0,away:0,end:false,mv:false});cwFace();}
function cwFace(){const t=CW.t,n=CW.n,fx=t[0]*CW.dir,fz=t[1]*CW.dir;const a=Math.atan2(fx,fz);PAD.tgt=PAD.H+wrapA(a-PAD.H);
 // 壁が体の左（+1）か右（-1）か: 左向きベクトル (cos a, -sin a) と、体から壁への向き (-n)
 CW.side=Math.sign(-(n[0]*Math.cos(a)-n[1]*Math.sin(a)))||1;}
// 立ちの張り付き ⇄ しゃがみ壁際 の受け渡し
window.__covToCW=null;window.__cwToCov=null;
window.CWband=(band,dt,cam,tgtV)=>{if(!window.TPS)return band;const P=TPS.pos;const k=1-Math.exp(-dt*6);
 const armsOk=!PAD.wp||(PAD.md==='low'&&!PAD.firing);// 銃は下げていればOK（構えたら壁から離れる）
 const ok=PAD.st==='crouch'&&PAD.sst==='crouch'&&curM==='pad'&&armsOk;
 let iw=covStick(cam,tgtV);const m=PAD.m;
 // 壁際の間は、スティックの向きを壁沿いの視点（カメラの側）で固定。のぞきでカメラが回っても操作が入れ替わらない
 // 自由視点なのでカメラ基準。壁の端（画角固定）にいる間だけ、端へ向かう向きが画面の上で固定
 if(CW.on&&CW.end){const f=[CW.t[0]*CW.dir,CW.t[1]*CW.dir],r=[-f[1],f[0]];iw=[f[0]*(-PAD.sy)+r[0]*PAD.sx,f[1]*(-PAD.sy)+r[1]*PAD.sx];}
 if(!CW.on){CW.eh+=(0-CW.eh)*k;CW.ep+=(0-CW.ep)*k;CW.end=false;
  // 立ちの張り付きからしゃがんだ: そのまま壁際姿勢へ（向きはカメラが見ている壁沿いの向き）
  if(window.__covToCW&&PAD.st==='crouch'&&armsOk){const w=window.__covToCW;window.__covToCW=null;cwEnter(w,w.dir,w.cs);return 'cwidle';}
  if(!ok){CW.push=0;return band;}
  // しゃがみは体の前（頭・銃）が先に壁に当たるので、体の前の当たり判定の位置で触れているかを見る
  const H0=window.HEADING||0,FO=window.CRFO??.22,Q={x:P.x+Math.sin(H0)*FO,z:P.z+Math.cos(H0)*FO};
  const c=m>.5?(cwFindPush(Q,.03)||cwFindPush(P,.03)):null;
  if(c&&iw[0]*c.n[0]+iw[1]*c.n[1]<-.6){CW.push+=dt;if(CW.push>.3){const t=[-c.n[1],c.n[0]];const cx=cam.position.x-P.x,cz=cam.position.z-P.z;const cs=-(Math.sign(cx*t[0]+cz*t[1])||1);cwEnter(c,cs,cs);return 'cwidle';}}else CW.push=0;
  return band;}
 // 壁際姿勢の中
 if(PAD.st==='stand'&&PAD.sst!=='prone'&&armsOk){window.__cwToCov={n:CW.n,ax:CW.ax,face:CW.face,a0:CW.a0,a1:CW.a1,dir:CW.dir,cs:CW.cs};CW.on=false;return band;}
 if(!(PAD.st==='crouch'&&curM==='pad'&&armsOk)){CW.on=false;return band;}
 const n=CW.n,t=CW.t,lat=(iw[0]*t[0]+iw[1]*t[1])*m,away=(iw[0]*n[0]+iw[1]*n[1])*m;
 if(away>.6){CW.away+=dt;if(CW.away>.25){CW.on=false;CW.eh=CW.eh;return band;}}else CW.away=0;
 if(Math.abs(lat)>.25&&Math.sign(lat)!==CW.dir){CW.dir=Math.sign(lat);CW.end=false;}
 cwFace();
 const dA=CW.dir*(CW.ax==='x'?t[0]:t[1]);// 進む向き（座標軸の向き）
 const along=CW.ax==='x'?P.x:P.z,endA=dA>0?CW.a1:CW.a0;CW.ahead=(endA-along)*dA;
 const fwd=Math.abs(lat)>.25?1:0;// 進む向きへ倒しているか
 CW.end=CW.ahead<=CWD+.03;CW.mv=!CW.end&&fwd>0;
 CW.eh+=((CW.end?1:0)-CW.eh)*k;CW.ep+=((CW.end&&fwd>0?1:0)-CW.ep)*(1-Math.exp(-dt*4));
 if(Math.abs(wrapA(PAD.tgt-PAD.Y))>.5)return 'turn';
 return CW.end?'cwend':CW.mv?'walk':'cwidle';};
// 位置: 壁との距離を一定に、壁の端の手前で止める（世界の移動と当たり判定のあと）
window.CWpost=(P,dt)=>{if(!CW.on)return;const n=CW.n,k=1-Math.exp(-dt*6);const dA=CW.dir*(CW.ax==='x'?CW.t[0]:CW.t[1]);
 if(CW.ax==='x'){P.z+=(CW.face+n[1]*CWD-P.z)*k;const lim=(dA>0?CW.a1:CW.a0)-dA*CWD;if((lim-P.x)*dA<0)P.x=lim;}
 else{P.x+=(CW.face+n[0]*CWD-P.x)*k;const lim=(dA>0?CW.a1:CW.a0)-dA*CWD;if((lim-P.z)*dA<0)P.z=lim;}};
{const _pl3=padLower2;padLower2=function(s,t,o){
 if(o.wp&&(o.mv==='cwend'||o.mv==='cwidle')){crouchWallEndSolveW(s,t,CW.side,o.mv==='cwend'?CW.ep:0);return;}// 銃持ち: 腕は後で銃の持ち方に
 if(o.mv==='cwend'){crouchWallEndSolve(s,t,CW.side,Math.max(CWD,CW.ahead),CW.eh,CW.ep);return;}
 if(o.mv==='cwidle'){crouchWallEndSolve(s,t,CW.side,9,0,0);return;}
 if(o.st==='crouch'&&(o.mv==='walk'||o.mv==='turn')&&CW.on&&!o.wp){crouchWallSolve(s,t,o.mv==='turn'?.12:1,CW.side);return;}_pl3(s,t,o);};}
