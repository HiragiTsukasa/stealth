
// ===================== 低いしゃがみ歩き（背中ほぼ水平・膝はつけない）: 壁際の移動と普段のしゃがみ歩きで共通 =====================
const LOWSTEP={TS:.62,FZ:.15,BZ:-.1,lean:1.12,ch:.38,h:.62,hr:.04,pit:.55,lift:.05,TSc:.5};// TSc: 壁沿いの流れる歩き方の1歩の時間（歩幅を縮めて速さは同じ）
const _ss=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x);},_dss=x=>(x<=0||x>=1)?0:6*x*(1-x);
// 1歩ごと: 少し溜めてから腰が前へ出て、後ろの足が体の下を通って前へ。前にあった足は腰が越えるにつれかかとが上がる。f は歩幅の倍率（その場の向き変えでは小さく）
// cont=true: 止まらずに流れる歩き方（壁沿いのしゃがみ歩き）。腰は一定の速さで進み、後ろの足は1歩の間ずっと振り出す
function lowStepCont(t,P,o,f){const TS=o.TSc,kk=o.TSc/o.TS,FZ=o.FZ*f*kk,BZ=o.BZ*f*kk,D=FZ-BZ;const u=t/TS,k=Math.floor(u),w=u-k;const swR=(k%2===0);
 const X=D*w;P.scroll=D/TS;const sw=_ss(w),lift=o.lift*.8*Math.sin(Math.PI*w);const zSt=FZ-X,zSw=BZ+2*D*sw-X;
 const pitOf=z=>o.pit*Math.min(1,Math.max(0,(-z+.02)/.16));const pitSt=pitOf(zSt),pitSw=pitOf(BZ)*(1-_ss(Math.min(1,w*1.6)));
 const fp=(x,yaw,q)=>[x,q[0],yaw,q[1],'toe',q[2]];const st=[zSt,pitSt,0],swg=[zSw,pitSw,lift];
 if(swR){P.fR=fp(-.08,-.12,swg);P.fL=fp(.08,.12,st);}else{P.fL=fp(.08,.12,swg);P.fR=fp(-.08,-.12,st);}
 P.h=o.h+o.hr*.6*Math.sin(Math.PI*w);P.prz=.03*(swR?1:-1)*Math.sin(Math.PI*w);return{swR,b:w};}
function lowStep(t,P,o=LOWSTEP,f=1,cont=false){if(cont)return lowStepCont(t,P,o,f);const TS=o.TS,FZ=o.FZ*f,BZ=o.BZ*f,D=FZ-BZ;const u=t/TS,k=Math.floor(u),w=u-k;const swR=(k%2===0);
 const a=(w-.15)/.75,X=D*_ss(a);P.scroll=D*_dss(a)/(.75*TS);
 const b=(w-.25)/.62,sw=_ss(b),lift=o.lift*Math.sin(Math.PI*Math.min(1,Math.max(0,b)));
 const zSt=FZ-X,zSw=BZ+2*D*sw-X;
 // かかとの上がり（つま先を軸に）: 後ろの足ほど上がる。振り出す足は、支えていた最後の角度（後ろの端 BZ での角度）から下ろしていく（歩の切り替わりで角度が飛ばない）
 const pitOf=z=>o.pit*Math.min(1,Math.max(0,(-z+.02)/.16));const pitSt=pitOf(zSt),pitSw=pitOf(BZ)*(1-_ss(b*1.4));
 const fp=(x,yaw,q)=>[x,q[0],yaw,q[1],'toe',q[2]];const st=[zSt,pitSt,0],swg=[zSw,pitSw,lift];
 if(swR){P.fR=fp(-.08,-.12,swg);P.fL=fp(.08,.12,st);}else{P.fL=fp(.08,.12,swg);P.fR=fp(-.08,-.12,st);}
 P.h=o.h+o.hr*Math.sin(Math.PI*Math.min(1,Math.max(0,(w-.18)/.78)));P.prz=.03*(swR?1:-1)*Math.sin(Math.PI*Math.min(1,Math.max(0,b)));
 return {swR,b};}
// 普段のしゃがみ歩きの上半身: 背中は水平、顔は前、腕は肩の下で軽く前後に振る
function lowWalkPose(t,f=1,cont=false,o=LOWSTEP){const P={...DEF_POSE,lean:o.lean??LOWSTEP.lean,ch:[o.ch??LOWSTEP.ch,0,0],/* lean/ch を引数から（2026-12-01 振り向きの浅い前傾用） */nk:-.02,lv:1,hd:[0,0,0],kL:[.2,0],kR:[-.2,0]};
 const r=lowStep(t,P,o,f,cont);const sw=Math.sin(Math.PI*Math.min(1,Math.max(0,r.b)))*(r.swR?1:-1)*f;
 // 手は肩の真下あたりへ楽に下ろし、肘は軽く曲げて外へ。指は軽く握る
 Object.assign(P,{wL:1,wR:1,tL:[.12,.24,.19+.03*sw],tR:[-.12,.24,.19-.03*sw],pL:[.8,-.2,-.6],pR:[-.8,-.2,-.6],hL:[.35,0,.1],hR:[.35,0,-.1],gL:.55,gR:.55});return P;}
M2.sneak=(s,t)=>{solveP(s,lowWalkPose(t));};
// ===================== しゃがみ壁際（操作用）: 壁沿いでは壁側の手のひらを壁へ、壁の端では指を角に掛けてのぞく =====================
const CWD=.26;// 体の中心から壁の面までの距離
// 手のひらを壁へ向け、指を fd の向きへ。side=+1 は壁が体の左（+x）、-1 は右。左手は手のボーンの -x、右手は +x が手のひら側
function palmToWall(s,k,side,fd,grip){const Qc=chestQW(s);const aw=Qc.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(...s['arm'+k],'XYZ'))).multiply(new THREE.Quaternion().setFromAxisAngle(new V3(1,0,0),s['fore'+k][0]));
 const f=(fd||new V3(0,.3,1)).clone().normalize(),x=new V3(k==='L'?-side:side,0,0),y=f.clone().negate(),z=new V3().crossVectors(x,y);
 const Dq=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,z));const e=new THREE.Euler().setFromQuaternion(aw.clone().invert().multiply(Dq),'XYZ');s['hand'+k]=[e.x,e.y,e.z];s['grip'+k]=grip??.05;}
function cwArm(P,side,tz,ty,off){const k=side>0?'L':'R';P['w'+k]=1;P['t'+k]=[side*(CWD-.01-(off||0)),ty,tz];P['p'+k]=[side*.8,-.3,.1];return k;}
// 壁に添えた手を覚えておく（銃を持つときは、銃の持ち方を当てたあとで壁の手を当て直す: cwWallHand）
function wallHandRec(s,P,k,side,fd,grip){s._whK=k;s._whT=P['t'+k].slice();s._whP=P['p'+k].slice();s._whS=side;s._whF=fd?[fd.x,fd.y,fd.z]:null;s._whG=grip??.05;}
function cwWallHand(s){const k=s._whK;if(!k||!s._whT)return;const r=arm3(s,k,new V3(...s._whT),new V3(...s._whP),s.armExt||1);s['arm'+k]=r.arm;s['fore'+k]=r.fore;
 palmToWall(s,k,s._whS,s._whF?new V3(...s._whF):undefined,s._whG);}
// 壁沿いのしゃがみ歩き
// 壁沿いのしゃがみ歩きは止まらずに流れる歩き方（決定 2026-11-27「普通の歩行にして」）
function crouchWallSolve(s,t,f,side){const P=lowWalkPose(t,f,true);const k=cwArm(P,side,.42,.24);solveP(s,P);palmToWall(s,k,side);wallHandRec(s,P,k,side);}
// 壁の端: 止まって指を角に掛け（eh）、体と頭を少し出してのぞく（ep）。ahead は体の中心から壁の端までの前方距離
function crouchWallEndSolve(s,t,side,ahead,eh,ep){const P=lowWalkPose(LOWSTEP.TS*2-1e-4,1);P.scroll=0;
 const hw=Math.min(.42,ahead-.12),k=cwArm(P,side,hw+(ahead-.04-hw)*eh,.24,.012*eh);
 const look=Math.sin(t*1.3)*.1*ep;
 P.px=(P.px||0)+side*.03*ep;P.pz=.05*ep;P.prz=(P.prz||0)-side*.16*ep;P.ch=[LOWSTEP.ch-.05*ep,side*.25*ep,-side*.1*ep];P.hd=[-.05*ep,side*(1.05*ep)+look,-side*.12*ep];
 solveP(s,P);palmToWall(s,k,side,new V3(0,.05,1),.05+.45*eh);wallHandRec(s,P,k,side,new V3(0,.05,1),.05+.45*eh);}
// 銃を持っていても体と壁側の手は素手と同じ（決定 2026-11-27）。銃は反対の手で片手持ち（carry.js の cwCarry）

// ===================== しゃがみ張り付き（試作）: 低い壁に背中をつけてしゃがむ / 片膝立ち、見回し → 右の壁端からのぞき込み、しゃがみ横移動 =====================
{
 // 低い壁（腰の高さ）: 背中側。peek=true なら右側（キャラの右手側 = -x）で壁が終わる
 const lowWall=(P,peek)=>{const x0=peek?-.12:-2.2,x1=2.2;bx(P.g,(x1-x0)/GS,.92/GS,.3/GS,(x0+x1)/2/GS,.46/GS,-.32/GS,0x6b6f78);};
 // A: かかとを浮かせたしゃがみ。上体は起こして背中を壁へ、前腕を膝に乗せる
 const CW_A={h:.5,lean:-.04,pz:-.07,fL:[.1,.15,.2,.35,'toe'],fR:[-.1,.13,-.2,.35,'toe'],kL:[.6,0],kR:[-.6,0],ch:[-.06,0,0],nk:.04,hd:[0,0,0],
  wL:1,wR:1,tL:[.13,.27,.13],tR:[-.13,.27,.13],pL:[.6,-.3,-.6],pR:[-.6,-.3,-.6],hL:[.2,0,.2],hR:[.2,0,-.2],gL:.35,gR:.35};
 // B: 片膝立ち。壁側に腰を寄せ、右膝を床に、左膝を立てる。左前腕を立てた膝に、右手は床寄り
 const CW_B={...KNEEL,lean:-.02,pz:-.05,fL:[.08,.2,.15,0,'mid'],fR:[-.08,-.08,-.25,1.2,'toe'],kL:[.25,0],kR:[-.2,0],ch:[-.05,0,0],nk:.04,hd:[0,0,0],
  wL:1,wR:1,tL:[.1,.34,.14],tR:[-.16,.2,.06],pL:[.6,-.3,-.6],pR:[-.6,-.4,-.4],hL:[.2,0,.2],hR:[.1,0,-.2],gL:.35,gR:.4};
 // のぞき込み（右の壁端へ）: 上体を右へ傾けて肩と頭を端の外へ、胸を少しひねり、首を大きく回す（立ち張り付きと同じ向き）
 const PK=(base,o={})=>({px:-.07,prz:.2,ch:[base.ch[0],-.3,.14],hd:[.04,-1.25,.1],...o});
 const LOOK=(y)=>({hd:[0,y,0]});
 const mk=(id,name,base,kn)=>{clip(id,'遮蔽・隠密',name,{dur:8});addMotionAfter('shimmy',id,'遮蔽・隠密',name);
  C2(id,{dur:8,loop:true,...(kn?{kn}:{}),props:P=>lowWall(P,true),mod:(t,P)=>breathe(t,P,.6),
   k:[[0,base],[.9,LOOK(.7)],[2.0,LOOK(.7)],[2.8,LOOK(-.7)],[3.8,LOOK(-.7)],[4.4,{hd:[0,-.3,0]}],[5.2,PK(base)],[6.8,PK(base)],[7.6,{px:0,prz:0,ch:base.ch.slice(),hd:[0,0,0]}],[8,{}]]});};
 mk('cwall_a','しゃがみ張り付き A（かかと浮かせ）',CW_A);
 mk('cwall_b','しゃがみ張り付き B（片膝立ち）',CW_B,[.2,-.08]);
 // しゃがみ横移動: 背中を壁につけたまま左へ。足は交差させず、寄せて開くを繰り返す
 clip('cwall_mv','遮蔽・隠密','しゃがみ張り付き A 横移動',{dur:1.2});addMotionAfter('cwall_b','cwall_mv','遮蔽・隠密','しゃがみ張り付き A 横移動');
 C2('cwall_mv',{dur:1.2,loop:true,props:P=>{lowWall(P,false);P.seams=[];for(let i=0;i<10;i++)P.seams.push(bx(P.g,.03/GS,.92/GS,.02/GS,0,.46/GS,-.165/GS,0x50545c));},
  mod:(t,P)=>{const T=1.2,u=t/T,st=.6,SL=.12;P.scrollX=SL/(st*T);const L=crawlLimb(fr(u),st,.17,SL,.03),R=crawlLimb(fr(u+.5),st,-.03,SL,.03);
   P.fL=[L.z,.15,.2,.35,'toe',L.y];P.fR=[R.z,.13,-.2,.35,'toe',R.y];P.px=(L.z+R.z)/2-.07;P.prz=.035*Math.cos(TAU2*u);P.h=.5-.012*Math.abs(Math.sin(TAU2*u));
   P.tL=[P.px+.13,.27,.13];P.tR=[P.px-.13,.27,.13];P.hd=[0,.6,.04];},
  upd:(t,P)=>{if(P.seams)P.seams.forEach((m,i)=>{m.position.x=(((i*.6-t*(.12/(.6*1.2)))%6+6)%6-3)/GS;});},k:[[0,CW_A]]});

 // 片膝立ち歩き: 体は進行方向（+x）を向き、壁は体の左側。低い姿勢で前へ進み、一歩ごとに後ろの膝が床すれすれまで沈む。
 // 壁側（左）の腕は肩から進行方向の前へ伸ばし、手のひらを壁に当てて沿わせる
 {const WF=-.26;// 壁の表面（キャラの中心から左へ0.26）
  // 左手のひらを壁（体の左 = +x）へ向け、指を前やや上へ。腕の向きが変わっても毎フレーム手首を合わせる
  const palmWall=(s,fd,grip)=>{const Qc=chestQW(s);const aw=Qc.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(...s.armL,'XYZ'))).multiply(new THREE.Quaternion().setFromAxisAngle(new V3(1,0,0),s.foreL[0]));
   const f=(fd||new V3(0,.3,1)).clone().normalize(),x=new V3(-1,0,0),y=f.clone().negate(),z=new V3().crossVectors(x,y);
   const Dq=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,z));const hq=aw.clone().invert().multiply(Dq);const e=new THREE.Euler().setFromQuaternion(hq,'XYZ');s.handL=[e.x,e.y,e.z];s.gripL=grip??.05;};
  window.__palmWall=palmWall;
  // 片膝立ち歩き: 「片膝をつく → 後ろの足を前へ踏み出す → 反対の膝をつく」をくり返す（o で前傾・高さ・膝の落とし方を変える）
  const ss=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x);},dss=x=>(x<=0||x>=1)?0:6*x*(1-x);
  const kneelWalk=(id,name,after,o)=>{const TS=o.TS,TT=TS*2,FZ=o.FZ,BZ=o.BZ,D=FZ-BZ;
   clip(id,'遮蔽・隠密',name,{dur:TT,loop:true,
    props:P=>{bx(P.g,4.4/GS,.92/GS,.3/GS,0,.46/GS,(WF-.15)/GS,0x6b6f78);P.seams=[];for(let i=0;i<10;i++)P.seams.push(bx(P.g,.03/GS,.92/GS,.02/GS,0,.46/GS,(WF+.005)/GS,0x50545c));},
    upd:(t,P)=>{const v=D/TS;if(P.seams)P.seams.forEach((m,i)=>{m.position.x=(((i*.6-t*v)%6+6)%6-3)/GS;});}});
   addMotionAfter(after,id,'遮蔽・隠密',name);
   C2(id,{dur:TT,loop:true,k:[[0,{...CW_B,free:0,lean:o.lean,pz:0,ch:[o.ch,0,0],nk:-.02,lv:1,hd:[0,0,0],wL:1,wR:1,tL:o.tL,pL:[.8,-.3,.1],hL:[0,0,0],gL:.05,tR:o.tR,pR:[-.6,-.4,-.4],hR:[.2,0,-.2],gR:.4}]],
    mod:(t,P)=>{const u=t/TS,k=Math.floor(u),w=u-k;const swR=(k%2===0);
     const a=(w-.15)/.75,X=D*ss(a);P.scroll=D*dss(a)/(.75*TS);
     const b=(w-.25)/.62,sw=ss(b),lift=o.lift*Math.sin(Math.PI*Math.min(1,Math.max(0,b)));
     const zSt=FZ-X,zSw=BZ+2*D*sw-X;
     const pitSt=o.pit*Math.min(1,Math.max(0,(-zSt+.02)/.16)),pitSw=o.pit*(1-ss(b*1.4));
     const fp=(x,yaw,q)=>[x,q[0],yaw,q[1],'toe',q[2]];const st=[zSt,pitSt,0],swg=[zSw,pitSw,lift];
     if(swR){P.fR=fp(-.08,-.12,swg);P.fL=fp(.08,.12,st);}else{P.fL=fp(.08,.12,swg);P.fR=fp(-.08,-.12,st);}
     P.h=o.h+o.hr*Math.sin(Math.PI*Math.min(1,Math.max(0,(w-.18)/.78)));P.prz=.03*(swR?1:-1)*Math.sin(Math.PI*Math.min(1,Math.max(0,b)));},
    post:(t,s,P)=>{palmWall(s);s.scrollX=s.scroll;s.scroll=0;s.yaw=(s.yaw||0)+Math.PI/2;}});};
  // 壁際の移動: 低いしゃがみ歩き（背中ほぼ水平・膝はつけない）、左手のひらは壁に沿わせる
  kneelWalk('cwall_bmv','しゃがみ張り付き B 移動','cwall_mv',{...LOWSTEP,tL:[-WF-.01,.24,.42],tR:[-.12,.14,.3]});
  // しゃがみで壁の端に来たとき: 2歩進んで止まる → 壁に沿わせた左手を角へ滑らせ、指を角に引っ掛ける → 体と頭を少し端から出して左（壁の向こう）をのぞく → 戻る
  {const ST=LOWSTEP,TS=ST.TS,D=ST.FZ-ST.BZ,NW=2,TW=TS*NW,ZE=window.CWZE??.26,T1=TW+.6,T2=T1+.7,T3=T2+2.2,T4=T3+.7,TT=T4+.8;
   const travel=t=>{if(t>=TW)return D*NW;const u=t/TS,k=Math.floor(u),w=u-k;return k*D+D*_ss((w-.15)/.75);};
   const blend=(t,a,b)=>_ss((t-a)/(b-a));
   clip('cwall_peek','遮蔽・隠密','しゃがみ 壁の端でのぞく',{dur:TT,loop:true,
    props:P=>{const g=new THREE.Group();P.g.add(g);bx(g,4.4/GS,.92/GS,.3/GS,-2.2/GS,.46/GS,(WF-.15)/GS,0x6b6f78);P.wall=g;},
    upd:(t,P)=>{if(P.wall)P.wall.position.x=(ZE+D*NW-travel(t))/GS;}});
   addMotionAfter('cwall_bmv','cwall_peek','遮蔽・隠密','しゃがみ 壁の端でのぞく');
   C2('cwall_peek',{dur:TT,loop:true,k:[[0,{...CW_B,free:0,lean:ST.lean,pz:0,ch:[ST.ch,0,0],nk:-.02,lv:1,hd:[0,0,0],wL:1,wR:1,tL:[-WF-.01,.24,.42],pL:[.8,-.3,.1],hL:[0,0,0],gL:.05,tR:[-.12,.14,.3],pR:[-.6,-.4,-.4],hR:[.2,0,-.2],gR:.4}]],
    mod:(t,P)=>{lowStep(Math.min(t,TW-1e-4),P,ST);if(t>=TW)P.scroll=0;
     const eh=blend(t,TW,T1)*(1-blend(t,T3,T4)),ep=blend(t,T1,T2)*(1-blend(t,T3,T4)),look=Math.sin((t-T2)/(T3-T2)*Math.PI*2)*.12*(t>T2&&t<T3?1:0);
     // 手: 壁に沿わせた位置から、壁の端の角へ（手のひらは壁、指先が角を回り込む）
     const wend=ZE+D*NW-travel(t),hw=Math.min(.42,wend-.12);const hz=hw+(ZE-.04-hw)*eh;P.tL=[-WF-.01-.012*eh,.24,hz];
     // のぞき: 腰を少し左前へ、上体を左へ傾けて胸を少しひねり、頭を左へ回して角の先を見る
     P.px=(P.px||0)+.03*ep;P.pz=.05*ep;P.prz=(P.prz||0)-.2*ep;P.ch=[ST.ch-.05*ep,.25*ep,-.1*ep];P.hd=[-.05*ep,(1.05+look)*ep,-.12*ep];P.eh=eh;},
    post:(t,s,P)=>{palmWall(s,new V3(0,.05,1),.05+.45*(P.eh||0));s.scrollX=s.scroll;s.scroll=0;s.yaw=(s.yaw||0)+Math.PI/2;}});}
}
}
