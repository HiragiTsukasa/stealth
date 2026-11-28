// ===================== clips rebuilt on the v2 pose solver =====================
const G_=()=>GS;
const STD={};
const CRCH={h:.56,lean:.48,fL:[.07,.11,.12,.32,'toe'],fR:[-.07,.09,-.12,.32,'toe'],kL:[.55,0],kR:[-.55,0],ch:[.06,0,0],nk:-.2,hd:[.08,0,0],lv:1,aL:[-.7,-.1,.28],aR:[-.55,.1,-.3],eL:-.95,eR:-1.05,hL:[.25,0,0],hR:[.25,0,0],gL:.4,gR:.4};
const AY=.032;// ankle height when the instep lies on the floor
const PRN={free:1,h:.3,lean:1.32,pz:.02,fL:[.08,-.47,.12,2.95,'ankle',AY],fR:[-.08,-.47,-.12,2.95,'ankle',AY],kL:[.4,-1],kR:[-.4,-1],ch:[-.42,0,0],nk:-.55,hd:[-.15,0,0],lv:0,
 wL:1,wR:1,tL:[.13,.045,.3],tR:[-.13,.045,.3],pL:[.6,-.6,-.2],pR:[-.6,-.6,-.2],hL:[-.05,0,.1],hR:[-.05,0,-.1],gL:.15,gR:.15,fLw:1,fRw:1,yL:-.25,yR:.25};
// --- 基本 ---
C2('prone',{dur:4,k:[[0,PRN],[2,{...PRN,hd:[-.1,.18,0]}],[4,PRN]]});
// army crawl: alternate elbow pull + opposite knee push, body slides on the ground
// army crawl: limbs plant and move with the ground (no sliding), opposite elbow/knee pairs
function crawlLimb(u,st,z0,SL,lift){if(u<st){return{z:z0-SL*(u/st),y:0};}const w=(u-st)/(1-st);return{z:herm2(z0-SL,z0,-SL/st*(1-st),-SL/st*(1-st),w),y:lift*Math.sin(Math.PI*w)};}
function crawlMod(t,P,z0=0){const T=1.8,u=t/T,st=.6,SL=.16;P.scroll=SL/(st*T);
 const hL=crawlLimb(fr(u),st,.38,SL,.04),hR=crawlLimb(fr(u+.5),st,.38,SL,.04);
 const fl=crawlLimb(fr(u+.5),st,-.4,SL,.025),frr=crawlLimb(fr(u),st,-.4,SL,.025);
 P.tL=[.14,.04+hL.y,hL.z];P.tR=[-.14,.04+hR.y,hR.z];
 const kl=cl((fl.z+.56)/.16,0,1),kr=cl((frr.z+.56)/.16,0,1);
 P.fL=[.1+.1*kl,fl.z+.03,.12+.9*kl,2.95-.25*kl,'ankle',AY+fl.y,-.5*kl];P.fR=[-.1-.1*kr,frr.z+.03,-.12-.9*kr,2.95-.25*kr,'ankle',AY+frr.y,.5*kr];
 P.kL=[.6+1.4*kl,-1.2];P.kR=[-.6-1.4*kr,-1.2];const c=Math.cos(TAU2*u);P.prz=-.05*c;P.pry=.05*c;P.ch=[-.42,-.07*c,0];P.hd=[-.15,.05*c,0];
 if(z0){P.pz+=z0;for(const k of['tL','tR'])P[k]=[P[k][0],P[k][1],P[k][2]+z0];for(const k of['fL','fR'])P[k]=[P[k][0],P[k][1]+z0,...P[k].slice(2)];P.scroll=0;}}
C2('crawl',{dur:1.8,mod:(t,P)=>crawlMod(t,P),k:[[0,{...PRN,h:.32}]]});
const KNEEL={free:1,h:.62,lean:.08,fL:[.075,.17,.12,0,'mid'],fR:[-.07,-.2,-.15,1.25,'toe'],kL:[.2,0],kR:[-.1,0],ch:[.02,0,0],lv:1};
var _kh={};function kneelH(lean,fz=.17,bz=-.2){const key=lean+'|'+fz+'|'+bz;if(_kh[key])return _kh[key];const s=S0();s.lean=lean;s.pry=0;s.prz=0;kneelLegs(s,{fz,bz});return _kh[key]=s.py/standPy(1);}
C2('stance',{dur:9,k:[[0,{}],[.8,{}],[1.5,{...CRCH,aL:[-.6,-.1,.25],eL:-.9}],[3.0,CRCH],[3.6,{...CRCH,h:.42,lean:.95,fL:[.07,.11,.12,.6,'toe'],fR:[-.07,.09,-.12,.6,'toe'],wL:1,wR:1,tL:[.12,.03,.32],tR:[-.12,.03,.32],pL:[.6,-.4,-.4],pR:[-.6,-.4,-.4],nk:-.4,lv:0,hd:[-.1,0,0]}],
 [3.95,{h:.36,lean:1.15,fL:[.08,-.22,.2,1.0,'toe',.07],fR:[-.08,-.22,-.2,1.0,'toe',.07]}],[4.3,PRN],[5.6,PRN],[5.95,{h:.36,lean:1.15,fL:[.08,-.22,.2,1.0,'toe',.07],fR:[-.08,-.22,-.2,1.0,'toe',.07],free:1}],[6.3,{...CRCH,h:.42,lean:.95,fL:[.07,.11,.12,.6,'toe'],fR:[-.07,.09,-.12,.6,'toe'],wL:1,wR:1,tL:[.12,.03,.32],tR:[-.12,.03,.32],pL:[.6,-.4,-.4],pR:[-.6,-.4,-.4],nk:-.4,lv:0,hd:[-.1,0,0]}],[7.0,{...CRCH,wL:0,wR:0}],[8.0,{...DEF_POSE,lv:0,wL:0,wR:0}],[9,{}]]});
// turn in place: twist the upper body from the hips, twist the neck further, then the hips/legs unwind like a spring and catch up (two 180° turns)
function ftAt(k,a,lift=0){const x=k==='L'?.07:-.07;return[x*Math.cos(a),-x*Math.sin(a),a+(k==='L'?.12:-.12),0,'mid',lift];}
{const HALF=[[.3,0,Math.PI],[2.5,Math.PI,2*Math.PI]],DUR=4.7,SW=.28,CH=.55,NK=1.15;
 // damped spring 0->1 (slight overshoot, settles)
 const spring=u=>{if(u<=0)return 0;const z=.8,w=4.6,wd=w*Math.sqrt(1-z*z);return 1-Math.exp(-z*w*u)*(Math.cos(wd*u)+z*w/wd*Math.sin(wd*u));};
 const ang=t=>{let Y=0,C=0,H=0;for(const[ts,a0,a1]of HALF){if(t<ts){break;}const d=a1-a0,u=t-ts;
   H=a0+d*ss(u/.8);C=a0+d*ss((u-.1)/1.0);Y=a0+d*spring(u-.34);}
  return{Y,C,H};};
 // steps follow the hips: each foot re-places itself when the hips have rotated past it
 const steps=[];for(const[ts,a0,a1]of HALF){const d=a1-a0;['L','R','L','R'].forEach((k,i)=>{const s0=ts+.36+i*.19;const tt=s0+SW;const y=a0+d*spring(tt-ts-.34);steps.push({k,s0,s1:tt,tgt:i>=2?a1:Math.min(a1,y+.25)});});}
 const footAng=(k,t)=>{let a=0,lift=0;for(const s of steps){if(s.k!==k)continue;if(t>=s.s1){a=s.tgt;continue;}if(t>s.s0){const u=(t-s.s0)/SW;a=a+(s.tgt-a)*ss(u);lift=.03*Math.sin(Math.PI*u);}break;}return{a,lift};};
 C2('turn',{dur:DUR,loop:true,k:[[0,{}]]});
 CLIPS.turn.pose=(t,s)=>{const{Y,C,H}=ang(t);const L=footAng('L',t),R=footAng('R',t);
  const P={...DEF_POSE,h:.975,lean:.03,pry:Y,fL:ftAt('L',L.a,L.lift),fR:ftAt('R',R.a,R.lift),ch:[0,C-Y,0],nk:.02,hd:[-.02,H-C,0],lv:0};
  solveP(s,P);};}
// ---------- shared helpers ----------
const W2=v=>v*GS;               // prop-local -> world
const FEET0={fL:[.07,.01,.12,0,'mid'],fR:[-.07,-.01,-.12,0,'mid']};
const ARMS0={aL:[.03,0,.08],aR:[.03,0,-.08],eL:-.2,eR:-.2,hL:[.08,0,0],hR:[.08,0,0],wL:0,wR:0,fLw:0,fRw:0};
const breathe=(t,P,a=1)=>{const b=Math.sin(t*TAU2/4)*a;P.ch=[P.ch[0]-.012*b,P.ch[1],P.ch[2]];P.h=P.h-.002*b;};
// --- 遮蔽・隠密 ---
// back flat to the wall, palms on the wall, glance left then right
const WALLP={h:.975,lean:-.06,pz:-.035,fL:[.08,.07,.18,0,'mid'],fR:[-.08,.05,-.18,0,'mid'],wL:1,wR:1,tL:[.2,.33,-.13],tR:[-.2,.33,-.13],pL:[.6,0,.4],pR:[-.6,0,.4],hL:[-.3,0,.6],hR:[-.3,0,-.6],gL:.1,gR:.1,ch:[-.03,0,0],nk:.0,hd:[0,0,0]};
C2('wall',{dur:6,mod:(t,P)=>breathe(t,P),k:[[0,WALLP],[1.2,{hd:[0,.75,.05]}],[2.6,{hd:[0,.75,.05]}],[3.4,{hd:[0,-.75,-.05]}],[4.8,{hd:[0,-.75,-.05]}],[5.6,{hd:[0,0,0]}],[6,{}]]});
// sidestep along the wall (back to wall), feet never cross
C2('shimmy',{dur:1.4,mod:(t,P)=>{const T=1.4,u=t/T,st=.62,SL=.11;const v=SL/(st*T);P.scrollX=v;
 const L=crawlLimb(fr(u),st,.16,SL,.03),R=crawlLimb(fr(u+.5),st,-.03,SL,.03);P.fL=[L.z,.07,.18,0,'mid',L.y];P.fR=[R.z,.05,-.18,0,'mid',R.y];
 P.px=(L.z+R.z)/2-.065;P.prz=.04*Math.cos(TAU2*u);P.tL=[P.px+.2,.33,-.13];P.tR=[P.px-.2,.33,-.13];P.hd=[0,.65,.05];},k:[[0,WALLP]],
 upd:(t,P)=>{if(P.seams)P.seams.forEach((m,i)=>{m.position.x=((i*.6-t*(.11/(.62*1.4))/GS)%6+6)%6-3;});}});
// hide behind a wall edge on the right, lean out past the edge, look, come back
C2('peek',{dur:5,flip:1,props:P=>{bx(P.g,1.6/GS*1,1.3/GS,.12/GS,(-.08+.8)/GS,.65/GS,.25/GS,0x6b6f78);},
 k:[[0,{fL:[.09,0,.1,0,'mid'],fR:[-.06,-.02,-.2,0,'mid'],ch:[0,0,0],wL:1,tL:[.07,.42,.13],pL:[.5,-.4,-.6],hL:[-.4,0,.4],gL:.1,aR:[-.2,.2,-.15],eR:-.9,hd:[0,0,0]}],
  [.6,{}],[1.5,{px:-.035,prz:.22,pry:-.12,ch:[0,-.1,.12],hd:[-.05,-.4,.15],wR:1,tR:[-.085,.42,.15],pR:[-.5,-.4,-.6],hR:[-.4,0,-.4],gR:.1,fR:[-.06,-.02,-.2,0,'mid'],fL:[.09,0,.1,0,'toe']}],
  [2.4,{hd:[-.05,-.55,.18]}],[3.3,{hd:[0,-.3,.15]}],[4.1,{px:0,prz:0,pry:0,ch:[0,0,0],hd:[0,0,0],wR:0,fL:[.09,0,.1,0,'mid']}],[5,{}]]});
// crouch hidden behind a box, rise to look over it with hands on top, duck back down
C2('lowcover',{dur:5,props:P=>{bx(P.g,.75/GS,.6/GS,.29/GS,0,.3/GS,.33/GS,0x7a5c3a);},mod:(t,P)=>breathe(t,P,.6),
 k:[[0,{...CRCH,hd:[.12,.3,0]}],[1.0,{hd:[.12,-.3,0]}],[1.6,{...CRCH,h:.66,lean:.32,wL:1,wR:1,tL:[.13,.47,.24],tR:[-.13,.47,.24],pL:[.6,-.5,-.5],pR:[-.6,-.5,-.5],hL:[-.5,0,.3],hR:[-.5,0,-.3],fL:[.07,.11,.12,.2,'toe'],fR:[-.07,.09,-.12,.2,'toe'],hd:[.25,0,0]}],
  [2.6,{hd:[.25,.35,0]}],[3.4,{hd:[.25,-.35,0]}],[4.0,{...CRCH,wL:0,wR:0,hd:[.12,0,0]}],[5,{}]]});
// locker behind the character: turn, open, turn back, step in backwards, door shuts, wait, door opens, step out
{const LZ=-.355,stepL=(t,z,lift)=>[.07,z,.12,0,'mid',lift||0],stepR=(t,z,lift)=>[-.07,z,-.12,0,'mid',lift||0];
 C2('locker',{dur:7,props:P=>{const c=0x5d6b7a,z=LZ/GS,w=.5/GS,d=.42/GS,h=1.3/GS;bx(P.g,w,h,.03/GS,0,h/2,z-d/2,c);bx(P.g,.03/GS,h,d,-w/2,h/2,z,c);bx(P.g,.03/GS,h,d,w/2,h/2,z,c);bx(P.g,w,.03/GS,d,0,h,z,c);
  const dg=new THREE.Group();dg.position.set(-w/2,0,z+d/2);P.g.add(dg);bx(dg,w,h-.02/GS,.02/GS,w/2,h/2,0,c);for(let i=0;i<4;i++)bx(dg,w*.55,.012/GS,.012/GS,w/2,h*.8+i*.04/GS,.015/GS,0x3a434d);P.door=dg;window.__PD=P;},
  upd:(t,P)=>{P.door.rotation.y=K([[0,0],[1.5,0],[1.9,-1.9],[3.2,-1.9],[3.6,0],[4.6,0],[5.0,-1.9],[6.2,-1.9],[6.6,0],[7,0]],t);},
  k:[[0,{pry:0}],[.3,{pry:.3,fR:[-.02,.06,1.2,0,'mid',.03]}],[.5,{pry:.9,fR:[-.02,.06,1.4,0,'mid']}],[.75,{pry:1.6,fL:[.02,-.07,2.2,0,'mid',.03]}],[1.0,{pry:2.6,fL:[.0,-.07,3.0,0,'mid']}],[1.2,{pry:3.14,fR:[.07,.01,3.26,0,'mid',.03]}],[1.35,{fR:[.07,.01,3.26,0,'mid'],fL:[-.07,-.01,3.02,0,'mid']}],
   [1.55,{wR:1,tR:[.18,.5,-.3],pR:[-.2,-.5,1],hR:[0,-.6,0]}],[1.95,{tR:[.05,.48,-.1],lean:-.02}],[2.2,{wR:0}],
   // turn back to face out
   [2.45,{pry:2.6,fL:[-.02,.06,2.6,0,'mid',.03]}],[2.7,{pry:1.8,fL:[.0,.07,1.7,0,'mid']}],[2.95,{pry:.8,fR:[-.02,-.06,.6,0,'mid',.03]}],[3.15,{pry:0,fR:[-.07,-.01,-.12,0,'mid'],fL:[.07,.01,.12,0,'mid']}],
   // two steps backwards into the locker
   [3.4,{pz:-.08,fL:[.07,-.13,.12,0,'mid',.03]}],[3.6,{pz:-.17,fL:[.07,-.23,.12,0,'mid'],fR:[-.07,-.12,-.12,0,'mid',.03]}],[3.8,{pz:-.25,fR:[-.07,-.27,-.12,0,'mid']}],
   [4.0,{pz:-.27,lean:-.03,hd:[-.02,.3,0]}],[4.6,{hd:[-.02,-.3,0]}],[5.0,{hd:[-.02,0,0]}],
   [5.25,{pz:-.17,fR:[-.07,-.12,-.12,0,'mid',.03]}],[5.45,{pz:-.08,fR:[-.07,-.01,-.12,0,'mid'],fL:[.07,-.12,.12,0,'mid',.03]}],[5.65,{pz:0,fL:[.07,.01,.12,0,'mid']}],[7,{}]]});}
// vent: crouch, kneel, reach into the vent, sprawl prone and crawl in
const ventWall2=P=>{const c=0x6b6f78,z=.6/GS,ow=.62/GS,oh=.66/GS;bx(P.g,2.4/GS,(1.3-.5)/GS,.1/GS,0,(oh+.8/GS/2*1)-(0)+0*0,z,c);
 P.g.children[P.g.children.length-1].position.y=oh+(.8/GS)/2;bx(P.g,(2.4/GS-ow)/2,oh,.1/GS,-(ow/2+(2.4/GS-ow)/4),oh/2,z,c);bx(P.g,(2.4/GS-ow)/2,oh,.1/GS,(ow/2+(2.4/GS-ow)/4),oh/2,z,c);
 const g=pmat(0x3a3d44,.6);bx(P.g,ow,.02/GS,.6/GS,0,.01/GS,z+.35/GS,g);bx(P.g,.02/GS,oh,.6/GS,-ow/2,oh/2,z+.35/GS,g);bx(P.g,.02/GS,oh,.6/GS,ow/2,oh/2,z+.35/GS,g);bx(P.g,ow,.02/GS,.6/GS,0,oh,z+.35/GS,g);
 const gr=bx(P.g,ow*.95,oh*.95,.015/GS,ow*.55,oh/2,z-.06/GS,0x4a4e55);gr.rotation.y=-1.2;};
C2('vent_in',{dur:7,flip:1,props:ventWall2,mod:(t,P)=>{if(t>3.6){const u=t-3.6;/* はい始めは 0.5 秒かけてほふく前進の形へ（2026-11-28: 以前は 3.6 秒で手足が 1 コマに 5〜13cm 飛んだ） */const Q={...P};crawlMod(u,Q,u*.16/(.6*1.8));const w=Math.min(1,u/.5),e=w*w*(3-2*w);Object.assign(P,lerpV2(P,Q,e));}},
 k:[[0,{}],[.6,{}],[1.3,{...CRCH}],[2.0,{...CRCH,h:.42,lean:.95,fL:[.07,.11,.12,.6,'toe'],fR:[-.07,.09,-.12,.6,'toe'],wL:1,wR:1,tL:[.12,.03,.32],tR:[-.12,.03,.32],pL:[.6,-.4,-.4],pR:[-.6,-.4,-.4],nk:-.4,lv:0,hd:[-.1,0,0],fLw:1,fRw:1}],
  [2.5,{h:.36,lean:1.15,fL:[.08,-.22,.2,1.0,'toe',.07],fR:[-.08,-.22,-.2,1.0,'toe',.07],free:1}],[3.0,{...PRN}],[3.6,{...PRN,h:.32}],[7,{}]]});

C2('vent',{dur:1.8,props:P=>{const c=0x8a8f98,H=.68/GS,Wd=.7/GS;bx(P.g,Wd,.03/GS,6,0,H,0,c);bx(P.g,.03/GS,H,6,-Wd/2,H/2,0,c);bx(P.g,.03/GS,H,6,Wd/2,H/2,0,c);
 P.ribs=[];for(let i=0;i<8;i++){const r=new THREE.Group();P.g.add(r);bx(r,Wd,.02/GS,.02/GS,0,H,0,0x5a5e66);bx(r,.02/GS,H,.02/GS,-Wd/2,H/2,0,0x5a5e66);bx(r,.02/GS,H,.02/GS,Wd/2,H/2,0,0x5a5e66);P.ribs.push(r);}
 /* 通気口の壁と天井は半透明に（2026-11-28: 不透明だと、どこから見ても中のキャラが見えなかった） */P.g.traverse(m=>{if(m.isMesh){m.material=m.material.clone();m.material.transparent=true;m.material.opacity=.22;m.material.depthWrite=false;m.castShadow=false;}});},
 upd:(t,P)=>{const v=.16/(.6*1.8)/GS;P.ribs.forEach((r,i)=>{r.position.z=((i*.75-t*v)%6+6)%6-3;});},mod:(t,P)=>crawlMod(t,P),k:[[0,{...PRN,h:.32}]]});
// door: hand on the knob, ease it open a crack, lean in and look through, close it again
{const KN=()=>[W2(.45-.82),W2(1.0)*.0+.48,W2(.55-.07)];
 C2('door',{dur:5,flip:1,props:P=>{const c=0x6b6f78,z=.32/GS;bx(P.g,.5/GS,1.4/GS,.08/GS,-.55/GS,.7/GS,z,c);bx(P.g,.5/GS,1.4/GS,.08/GS,.55/GS,.7/GS,z,c);bx(P.g,.6/GS,.12/GS,.08/GS,0,1.34/GS,z,c);
  const dg=new THREE.Group();dg.position.set(.3/GS,0,z);P.g.add(dg);bx(dg,.6/GS,1.28/GS,.03/GS,-.3/GS,.64/GS,0,0x8a6a48);cyl(dg,.012/GS,.07/GS,-.54/GS,.48/GS,-.035/GS,0x999999,[PI/2,0,0]);P.door=dg;window.__PD=P;},
  upd:(t,P)=>{P.door.rotation.y=K([[0,0],[1.1,0],[1.9,-.42],[3.6,-.42],[4.3,0],[5,0]],t);},
  mod:(t,P)=>{const a=K([[0,0],[1.1,0],[1.9,-.42],[3.6,-.42],[4.3,0],[5,0]],t);const hx=.3-.54*Math.cos(a)-.035*Math.sin(a),hz=.32+.54*Math.sin(a)-.035*Math.cos(a);P.tR=[hx,.47,hz-.05];P.pz=Math.min(0,(hz-.05)-.22)*.5;},
  k:[[0,{fL:[.07,.04,.12,0,'mid'],fR:[-.07,.02,-.12,0,'mid']}],[.5,{}],[1.0,{wR:1,pR:[-.6,-.5,-.4],hR:[0,-.6,0],gR:.7,lean:.05}],[1.9,{lean:.16,pry:.12,px:-.09,ch:[.06,.2,0],nk:.06,hd:[-.12,.5,.18],fL:[.07,.04,.12,0,'toe']}],
   [3.5,{hd:[-.1,.62,.2]}],[4.2,{lean:.05,pry:0,px:0,ch:[0,0,0],nk:.02,hd:[0,0,0],fL:[.07,.04,.12,0,'mid']}]/* 2026-11-28 Shuji「のぞいていない」: 体を隙間（ノブ側）へ寄せ、顔を隙間の向こうへ向けて覗き込む（以前は体が隙間から離れていた。このモーションは左右反転で再生するので、向きの符号に注意） */,[4.6,{wR:0,gR:.3}],[5,{}]]});}
// --- 地形 ---
function mixS(a,b,w){return w<=0?a:w>=1?b:blendS(a,b,w);}
const RUNV=()=>legLen()*2.2/RUN.T, WALKV=()=>legLen()*1.0/WALK.T;
// speed vault over a waist-high box: run, plant the hand, legs swing over, land, run on
C2('vault',{dur:2.2,loop:true,props:P=>{P.box=bx(P.g,1.0/GS,.39/GS,.3/GS,0,.195/GS,0,0x7a5c3a);},
 upd:(t,P)=>{P.box.position.z=(.12+RUNV()*(1.05-t))/GS;},
 pose:null,k:[[0,{}]]});
CLIPS.vault.pose=(t,s)=>{const v=RUNV(),bz=.12+v*(1.05-t);const r=S0();walkLike(r,t,{...RUN,SL:legLen()*2.2});
 const p=S0();solveP(p,{...DEF_POSE,...KP(t,[[.7,{h:1.02,lean:.35,free:1,fL:[.08,.05,.2,.5,'toe',.02],fR:[-.08,-.25,-.2,.6,'toe',.12],wL:1,tL:[.12,.41,bz],pL:[.5,-.4,-.3],gL:.2,aR:[-.9,0,-.4],eR:-.9,lv:1}],
  [.95,{h:1.38,lean:.25,prz:.35,px:-.04,fL:[-.02,.0,.4,-.2,'mid',.46],fR:[-.12,-.02,.1,-.1,'mid',.42],tL:[.12,.41,bz],kL:[-.6,.5],kR:[-.9,.5],aR:[-.6,0,-.9],eR:-.6}],
  [1.15,{h:1.2,lean:.15,prz:.2,px:-.02,fL:[.0,.3,.3,-.2,'mid',.25],fR:[-.1,.24,-.1,-.2,'mid',.3],wL:.0,aL:[-.4,0,.5],eL:-.6}],[1.32,{h:.86,lean:.3,prz:0,px:0,fL:[.07,.18,.12,0,'mid'],fR:[-.07,.04,-.12,.5,'toe',.06],aR:[-.8,0,-.2],eR:-1.2,aL:[.4,0,.2],eL:-1.0}]]),scroll:0});
 // the vault pose is in box-relative time; feet/hands move with the ground in between via the box target
 const w=t<.55?0:t<.72?ss((t-.55)/.17):t<1.3?1:t<1.5?1-ss((t-1.3)/.2):0;const o=mixS(r,p,w);Object.assign(s,o);s.scroll=v;s.fin=1;};
// duck under a bar: walking, sink and bend forward, pass under, straighten
C2('duck',{dur:2.4,props:P=>{P.bar=new THREE.Group();P.g.add(P.bar);const hy=.86/GS;cyl(P.bar,.025/GS,1.3/GS,0,hy,0,0x8a8f98,[0,0,PI/2]);bx(P.bar,.04/GS,hy,.04/GS,-.65/GS,hy/2,0,0x5a5e66);bx(P.bar,.04/GS,hy,.04/GS,.65/GS,hy/2,0,0x5a5e66);},
 upd:(t,P)=>{P.bar.position.z=(WALKV()*(1.2-t))/GS;},k:[[0,{}]]});
CLIPS.duck.pose=(t,s)=>{const w=K([[0,0],[.55,0],[.95,1],[1.45,1],[1.85,0],[2.4,0]],t);const o={...WALK,SL:legLen()*1.0};
 o.h=lerp(1.0,.66,w);o.lean=lerp(.04,.62,w);o.chestX=lerp(0,.25,w);o.gaze=lerp(.02,-.35,w);o.arm=lerp(.26,.12,w);o.armB=lerp(.02,-.35,w);o.el=lerp(-.2,-.7,w);o.clr=lerp(.035,.045,w);walkLike(s,t,o);};
// climb up onto a chest-high block: jump, catch the edge, scramble, knee up, stand on top
{const EY=.62,EZ=.2;// block top height & front face (world)
 C2('climb',{dur:4.6,loop:false,props:P=>{bx(P.g,1.4/GS,EY/GS,.8/GS,0,EY/2/GS,(EZ+.4)/GS,0x6b6f78);},
  k:[[0,{fL:[.07,-.05,.12,0,'mid'],fR:[-.07,-.08,-.12,0,'mid']}],[.4,{}],[.75,{h:.8,lean:.25,fL:[.07,-.05,.12,.0,'mid'],fR:[-.07,-.08,-.12,0,'mid'],aL:[-1.2,0,.2],aR:[-1.2,0,-.2],eL:-.6,eR:-.6}],
   [1.05,{free:1,h:1.2,lean:.05,pz:.0,fL:[.07,.0,.12,.4,'toe',.06],fR:[-.07,-.04,-.12,.4,'toe',.04],wL:1,wR:1,tL:[.12,EY+.02,EZ+.03],tR:[-.12,EY+.02,EZ+.03],pL:[.5,-.3,-.6],pR:[-.5,-.3,-.6],gL:.8,gR:.8,hL:[.6,0,0],hR:[.6,0,0],lv:1}],
   [1.6,{h:1.2,lean:.1,fL:[.07,.15,.1,-.3,'toe',.2],fR:[-.07,.12,-.1,.1,'toe',.08]}],[2.2,{h:1.45,lean:.35,pz:.07,fL:[.07,.17,.1,-.6,'toe',.32],fR:[-.07,.14,-.1,0,'toe',.18],tL:[.13,EY+.01,EZ+.08],tR:[-.13,EY+.01,EZ+.08],ch:[.1,0,0]}],
   [2.7,{h:1.75,lean:.7,pz:.18,fL:[.07,.3,.12,.6,'toe',EY],fR:[-.07,.1,-.1,.4,'toe',.32],kL:[.1,0],tL:[.14,EY+.01,EZ+.18],tR:[-.14,EY+.01,EZ+.18]}],
   [3.2,{h:1.95,lean:.55,pz:.3,fL:[.07,.36,.12,0,'mid',EY],fR:[-.07,.22,-.12,.8,'toe',EY],wL:.0,wR:.0,aL:[-.4,0,.2],aR:[-.4,0,-.2],eL:-.6,eR:-.6}],
   [3.8,{h:(EY+.536)/.5445,lean:.03,pz:.4,fL:[.07,.42,.12,0,'mid',EY],fR:[-.07,.38,-.12,0,'mid',EY],aL:[.03,0,.08],aR:[.03,0,-.08],eL:-.2,eR:-.2,ch:[0,0,0],lv:0}],[4.6,{}]]});}

// vertical ladder: hands and feet grip rungs (IK), opposite hand/foot move together, rungs scroll down
{const SP=()=>.3*GS,T=1.6,YF=()=>.26,YH=()=>.26+4*.3*GS,LZ=.19;
 const rung=(u,st,Y0,lift)=>{const v=2*SP()/T;if(u<st)return{y:Y0-v*u*T,z:0};const w=(u-st)/(1-st);return{y:herm2(Y0-v*st*T,Y0,-v*(1-st)*T,-v*(1-st)*T,w),z:-lift*Math.sin(Math.PI*w)};};
 C2('ladder',{dur:T,flip:1,props:P=>{P.lad=new THREE.Group();P.g.add(P.lad);const z=(LZ+.01)/GS;bx(P.lad,.03/GS,14,.03/GS,-.14/GS,0,z,0x8a8f98);bx(P.lad,.03/GS,14,.03/GS,.14/GS,0,z,0x8a8f98);for(let i=0;i<70;i++)cyl(P.lad,.012/GS,.28/GS,0,-4+i*.3,z,0x8a8f98,[0,0,PI/2]);},
  upd:(t,P)=>{const v=2*SP()/T/GS;P.lad.position.y=(((YH()/GS-v*t)+4)%.3+.3)%.3;},
  mod:(t,P)=>{const u=t/T,st=.55;const hL=rung(fr(u),st,YH(),.05),hR=rung(fr(u+.5),st,YH(),.05),fL=rung(fr(u+.5),st,YF(),.06),fR2=rung(fr(u),st,YF(),.06);
   P.tL=[.1,hL.y,LZ-.035+hL.z];P.tR=[-.1,hR.y,LZ-.035+hR.z];P.fL=[.07,LZ-.02+fL.z,.0,-.15,'ball',fL.y];P.fR=[-.07,LZ-.02+fR2.z,0,-.15,'ball',fR2.y];
   const c=Math.cos(TAU2*u);P.prz=.03*c;P.ch=[0,.04*c,0];},
  k:[[0,{free:1,ext:1.3,h:1.2,lean:-.04,pz:-.12,wL:1,wR:1,pL:[.4,-.7,-.4],pR:[-.4,-.7,-.4],gL:.85,gR:.85,hL:[.2,0,0],hR:[.2,0,0],kL:[.2,0],kR:[-.2,0],hd:[.15,0,0],lv:0,nk:.05}]]});}
// hang from a ledge and move hand over hand sideways, feet brushing the wall
{const EY=1.25,EZ=.1,T=1.6;
 C2('ledge',{dur:T,flip:1,props:P=>{bx(P.g,4/GS,EY/GS,.3/GS,0,EY/2/GS,(EZ+.15)/GS,0x6b6f78);P.marks=[];for(let i=0;i<10;i++)P.marks.push(bx(P.g,.03/GS,.04/GS,.3/GS,0,EY/GS,(EZ+.15)/GS,0x4a4e57));},
  upd:(t,P)=>{const v=.12/(.55*T)/GS;P.marks.forEach((m,i)=>{m.position.x=((i*.6-t*v)%6+6)%6-3;});},
  mod:(t,P)=>{const u=t/T,st=.55,SL=.12;const L=crawlLimb(fr(u),st,.17,SL,.04),R=crawlLimb(fr(u+.5),st,-.01,SL,.04);P.scrollX=SL/(st*T);
   P.tL=[L.z,EY-.01+L.y*.6,EZ-.01];P.tR=[R.z,EY-.01+R.y*.6,EZ-.01];P.px=(L.z+R.z)/2-.08;const c=Math.cos(TAU2*u);P.prz=.08*c;P.ch=[0,0,-.05*c];
   P.fL=[.08+P.px*.5,EZ-.05,.0,.9,'toe',.42+.02*c];P.fR=[-.08+P.px*.5,EZ-.05,0,.9,'toe',.42-.02*c];},
  k:[[0,{free:1,ext:1.15,h:(EY-.27*1.15-.196+.02)/.5445,lean:-.08,pz:-.04,wL:1,wR:1,pL:[.6,-.5,-.5],pR:[-.6,-.5,-.5],gL:.9,gR:.9,hL:[.4,0,0],hR:[.4,0,0],kL:[.1,0],kR:[-.1,0],hd:[.2,0,0],lv:0}]]});}
// drop down from a ledge: crouch at the edge, step off, absorb the landing, stand
{const BY=.5,BZ=-.2;// top height, box centre
 C2('drop',{dur:3.2,loop:false,props:P=>{bx(P.g,.9/GS,BY/GS,.7/GS,0,BY/2/GS,BZ/GS,0x6b6f78);},
  k:[[0,{free:1,h:(BY+.5445)/.5445,fL:[.07,.06,.12,0,'mid',BY],fR:[-.07,.03,-.12,0,'mid',BY]}],[.6,{}],[1.0,{h:(BY+.38)/.5445,lean:.3,aL:[-.4,0,.3],aR:[-.4,0,-.3],eL:-.5,eR:-.5,lv:1}],
   [1.25,{h:(BY+.5)/.5445,lean:.15,pz:.12,fL:[.07,.08,.12,.6,'toe',BY],fR:[-.07,.2,-.12,-.1,'mid',BY+.06],aL:[-.9,0,.6],aR:[-.9,0,-.6],eL:-.4,eR:-.4}],
   [1.5,{h:(BY*.6+.52)/.5445,lean:.05,pz:.28,fL:[.07,.26,.12,.3,'toe',BY*.5],fR:[-.07,.33,-.12,.2,'toe',BY*.35],aL:[-1.1,0,.8],aR:[-1.1,0,-.8]}],
   [1.68,{h:.6,lean:.5,pz:.36,fL:[.08,.42,.15,0,'mid'],fR:[-.08,.38,-.15,0,'mid'],aL:[-.9,0,.4],aR:[-.9,0,-.4],eL:-.9,eR:-.9,ch:[.15,0,0]}],
   [1.95,{h:.72,lean:.35,ch:[.08,0,0]}],[2.6,{h:.985,lean:.02,ch:[0,0,0],aL:[.03,0,.08],aR:[.03,0,-.08],eL:-.2,eR:-.2}],[3.2,{}]]});}
// climb through a window: walk up, hands on the sill, hop a knee up, swing through, step down and walk away
{const SY=.36,WZ=.25,OH=.86;
 C2('window',{dur:5,loop:false,upd:()=>{},props:P=>{const c=0x6b6f78,z=WZ/GS,ow=.42/GS,th=.12/GS;bx(P.g,2.4/GS,SY/GS,th,0,SY/2/GS,z,c);bx(P.g,2.4/GS,.4/GS,th,0,(SY+OH+.2)/GS,z,c);
  bx(P.g,(2.4/GS-ow)/2,OH/GS,th,-(ow/2+(2.4/GS-ow)/4),(SY+OH/2)/GS,z,c);bx(P.g,(2.4/GS-ow)/2,OH/GS,th,(ow/2+(2.4/GS-ow)/4),(SY+OH/2)/GS,z,c);},
  k:[[0,{pz:-.35,fL:[.07,-.34,.12,0,'mid'],fR:[-.07,-.36,-.12,0,'mid']}],[.35,{pz:-.25,fR:[-.07,-.22,-.12,0,'mid',.04]}],[.6,{pz:-.17,fR:[-.07,-.1,-.12,0,'mid'],fL:[.07,-.18,.12,0,'mid',.04]}],[.85,{pz:-.08,fL:[.07,.0,.12,0,'mid']}],
   [1.2,{pz:-.07,lean:.25,wL:1,wR:1,tL:[.12,SY+.03,WZ-.04],tR:[-.12,SY+.03,WZ-.04],pL:[.6,-.4,-.5],pR:[-.6,-.4,-.5],gL:.8,gR:.8,hL:[.5,0,0],hR:[.5,0,0],lv:1}],
   [1.6,{free:1,h:1.25,pz:.0,lean:.7,nk:-.3,fL:[.07,.15,.12,.2,'toe',SY+.02],fR:[-.07,-.05,-.12,.4,'toe',.0],kL:[.3,.2]}],
   [2.1,{h:1.4,pz:.1,lean:.95,nk:-.4,fL:[.08,.2,.12,.0,'mid',SY+.02],fR:[-.09,.1,-.3,.2,'toe',SY+.15],kR:[-.6,.2],prz:-.1}],
   [2.6,{h:1.35,pz:.3,lean:.6,nk:-.1,fL:[.08,.25,.12,.5,'toe',SY+.02],fR:[-.08,.48,-.12,-.1,'mid',.12],tL:[.12,SY+.03,WZ+.02],tR:[-.12,SY+.03,WZ+.02],prz:0}],
   [3.0,{free:0,h:.985,pz:.5,lean:.1,fR:[-.07,.55,-.12,0,'mid'],fL:[.07,.45,.12,.3,'toe',.08],wL:0,wR:0,aL:[-.2,0,.15],aR:[-.2,0,-.15],eL:-.4,eR:-.4,lv:0}],
   [3.3,{pz:.6,fL:[.07,.66,.12,0,'mid']}],[3.6,{pz:.72,fR:[-.07,.8,-.12,0,'mid']}],[3.9,{pz:.85,fL:[.07,.9,.12,0,'mid']}],[4.3,{pz:.9,fR:[-.07,.88,-.12,0,'mid'],aL:[.03,0,.08],aR:[.03,0,-.08],eL:-.2,eR:-.2}],[5,{}]]});}
// --- 制圧 --- (the dummy guard is scaled to the same build as the player)
const DSC=.75,DW=v=>v*GS*DSC;
const withDummy2=(col,extra)=>P=>{P.sg=new THREE.Group();P.sg.scale.setScalar(DSC);P.g.add(P.sg);P.d=makeDummy(col);P.sg.add(P.d.g);if(extra)extra(P);};
const STEP=(k,x,z,yaw,lift)=>[x,z,yaw,0,'mid',lift||0];
// rear naked choke: creep up, wrap the neck, pull him back off balance, lower him down
/* 古い背後から制圧（2026-11-28 subdue.js で 3 頭身の相手役で作り直し） */clip('choke_old','-','-',{dur:5.4});C2('choke_old',{dur:5.4,props:withDummy2(),k:[[0,{...SNEAKP(),pz:-.38,fL:STEP('L',.075,-.3,.2),fR:STEP('R',-.075,-.42,-.2)}],
  [.45,{pz:-.3,fR:STEP('R',-.075,-.25,-.2,.04)}],[.7,{pz:-.22,fR:STEP('R',-.075,-.16,-.2)}],[1.0,{pz:-.14,fL:STEP('L',.075,-.08,.2,.04)}],[1.2,{pz:-.1,fL:STEP('L',.075,-.04,.2)}],
  [1.45,{...DEF_POSE,pz:-.06,fL:STEP('L',.075,-.04,.2),fR:STEP('R',-.075,-.16,-.2),wL:1,wR:1,tR:[.05,.72,.2],pR:[-.6,-.3,-.2],tL:[-.02,.8,.1],pL:[.5,-.6,-.4],hR:[0,0,-.6],gR:.8,gL:.3,lv:1}],/* 左肘は外・下へ（2026-11-28: 以前の [.6,.2,-.6] は、手を下ろす途中で肩から手への線と真反対になり、3.4 秒で肘が飛んだ） */
  [1.7,{lean:-.06,tR:[.04,.7,.17],tL:[-.03,.78,.08]}],[2.8,{lean:-.14,pz:-.1,fR:STEP('R',-.075,-.22,-.2),ch:[-.05,0,0]}],[3.15,{lean:-.08}],
  [4.0,{...CRCH,pz:-.1,fL:[.07,.03,.12,.3,'toe'],fR:[-.07,-.08,-.12,.3,'toe'],pry:-.5,wL:1,wR:1,tR:[-.25,.15,.08],tL:[-.15,.18,.12],pR:[-.6,-.3,-.4],pL:[.6,-.3,-.4]}],
  [4.6,{...DEF_POSE,pz:-.1,pry:-.3,fL:STEP('L',.075,-.04,.2),fR:STEP('R',-.075,-.16,-.2)}],[5.4,{}]]});
function SNEAKP(){return{h:.72,lean:.42,ch:[.12,0,0],aL:[-.3,-.1,.22],aR:[-.3,.1,-.22],eL:-.75,eR:-.75,gL:.45,gR:.45,lv:1,hd:[-.05,0,0]};}
CLIPS.choke_old.upd=(t,P)=>poseDummy(P.d,KF(t,[[0,{...DS,pos:[0,.95,.32]}],[1.4,{...DS,pos:[0,.95,.32]}],[1.7,{...DS,pos:[0,.93,.3],rot:[-.12,0,0],aL:[-1.6,0,.3],eL:-1.8,aR:[-1.6,0,-.3],eR:-1.8,hd:[-.3,0,0]}],[2.6,{...DS,pos:[0,.9,.28],rot:[-.22,0,.08],aL:[-1.2,0,.5],eL:-2.0,aR:[-1.8,0,-.4],eR:-1.5,tL:-.3,kL:.4,hd:[-.4,0,0]}],[3.1,{...DS,pos:[0,.86,.27],rot:[-.25,0,0],aL:[.1,0,.2],eL:-.1,aR:[.1,0,-.2],eR:-.1,kL:.3,kR:.3,hd:[.5,0,0]}],[4.0,{...DLB,pos:[-.75,.18,.15],rot:[-1.5,-PI/2,0]}],[5.4,{...DLB,pos:[-.75,.18,.15],rot:[-1.5,-PI/2,0]}]]));
// hip throw: grab, step in and turn, load him over the hip, throw down, kneel to pin
/* 古い正面から投げる（2026-11-28 subdue.js で作り直し） */clip('throw_d_old','-','-',{dur:4.4});C2('throw_d_old',{dur:4.4,props:withDummy2(),k:[[0,{aL:[-.4,0,.25],aR:[-.4,0,-.25],eL:-1.1,eR:-1.1,lean:.08,gL:.6,gR:.6}],
  [.8,{wL:1,wR:1,tL:[.13,.6,.24],tR:[-.12,.62,.24],pL:[.7,-.5,-.3],pR:[-.7,-.5,-.3],gL:.9,gR:.9}],
  [1.15,{fR:ftAt('R',.5),pry:.3}],[1.4,{fL:ftAt('L',1.1),pry:.8,h:.9,lean:.2,tL:[.16,.6,.22],tR:[-.02,.64,.24]}],[1.6,{fR:ftAt('R',1.2),pry:1.15,h:.82,lean:.35,tL:[.2,.58,.16],tR:[.05,.66,.2]}],
  [1.9,{h:.78,lean:.7,tL:[.22,.32,.2],tR:[.24,.4,.32]}],[2.4,{...KNEEL,free:0,h:.62,pry:1.2,fL:[.02,.1,1.3,0,'mid'],fR:[-.12,.0,1.1,1.2,'toe'],wL:1,wR:1,tL:[.2,.13,.26],tR:[.3,.12,.4],pL:[.6,-.4,.4],pR:[-.6,-.4,.4]}],
  [3.6,{}],[4.0,{...DEF_POSE,pry:1.2,fL:[.02,.1,1.3,0,'mid'],fR:[-.06,-.02,1.1,0,'mid']}],[4.4,{}]]});
CLIPS.throw_d_old.upd=(t,P)=>poseDummy(P.d,KF(t,[[0,{...DS,pos:[0,.95,.6],rot:[0,PI,0],aL:[-.3,0,.3],aR:[-.3,0,-.3],eL:-.8,eR:-.8}],[.9,{...DS,pos:[0,.95,.5],rot:[.1,PI,0],aL:[-1.3,0,.2],aR:[-1.3,0,-.2],eL:-.3,eR:-.3}],[1.5,{...DS,pos:[.05,1.0,.4],rot:[.6,PI+.6,0],aL:[-1.3,0,.4],aR:[-1.6,0,-.2],eL:-.3,eR:-.2,tL:-.4,tR:-.2}],[1.85,{...DS,pos:[.25,1.25,.4],rot:[2.2,PI+1.2,-.3],aL:[-1.8,0,.8],aR:[-1.6,0,-.6],tL:-.6,tR:-.3,kL:.5,kR:.6}],[2.2,{...DLB,pos:[.55,.17,.75],rot:[-1.5,PI/2,0],tL:-.2,kL:.6}],[4.4,{...DLB,pos:[.55,.17,.75],rot:[-1.5,PI/2,0],tL:-.2,kL:.6}]]));
// fireman's lift: squat with a straight back, roll him onto the shoulders, drive up with the legs
const CARRY_D2={...DS,pos:[-.02,1.5,.06],rot:[-1.57,PI/2,0],sp:.2,aL:[.6,0,.2],aR:[.6,0,-.2],eL:-.2,eR:-.2,tL:.25,tR:.25,kL:.5,kR:.5,hd:[.3,0,0]};
const CARRY_P={lean:.12,wR:1,tR:[-.16,.74,.1],pR:[-.6,-.6,-.2],gR:.9,hR:[.3,0,0],aL:[.03,0,.1],eL:-.3};
C2('lift',{dur:4.6,loop:false,props:withDummy2(),k:[[0,{}],[.5,{}],[1.1,{...CRCH,lean:.55,fL:[.11,.11,.3,.3,'toe'],fR:[-.11,.05,-.3,.3,'toe'],wL:1,wR:1,tL:[.1,.1,.26],tR:[-.12,.1,.2],pL:[.6,-.3,-.3],pR:[-.6,-.3,-.3],gL:.9,gR:.9}],
  [1.6,{tL:[.08,.14,.22],tR:[-.12,.16,.16]}],[2.2,{h:.8,lean:.45,tL:[.1,.45,.15],tR:[-.12,.5,.1],fL:[.11,.11,.3,0,'mid'],fR:[-.11,.05,-.3,0,'mid']}],
  [2.9,{h:.985,...CARRY_P,wL:0,fL:[.09,.11,.15,0,'mid'],fR:[-.09,.05,-.15,0,'mid'],lv:1}],[4.6,{}]]});
CLIPS.lift.upd=(t,P)=>poseDummy(P.d,KF(t,[[0,{...DLB,pos:[0,.15,.5],rot:[-1.5,PI/2,0]}],[1.4,{...DLB,pos:[0,.15,.5],rot:[-1.5,PI/2,0]}],[2.2,{...DLB,pos:[0,.75,.32],rot:[-.6,PI/2,0],sp:.4,tL:-.3,tR:-.3,kL:.6,kR:.6,aL:[.3,0,.3],aR:[.3,0,-.3]}],[2.9,CARRY_D2],[4.6,CARRY_D2]]));
C2('carry',{dur:WALK.T*1.15,props:withDummy2(),upd:(t,P,s)=>{const d={...CARRY_D2};d.pos=[d.pos[0],d.pos[1]+((s?s.py:.54)-standPy(1))/(GS*DSC),d.pos[2]];poseDummy(P.d,d);},k:[[0,{}]]});
CLIPS.carry.pose=(t,s)=>{walkLike(s,t,{...WALK,T:WALK.T*1.15,SL:legLen()*.85,lean:.12,arm:.0,h:.96});const P={...DEF_POSE,...CARRY_P};const r=arm3(s,'R',new V3(-.16,.74+(s.py-standPy(1)),.1),new V3(-.6,-.6,-.2),1);s.armR=r.arm;s.foreR=r.fore;s.gripR=.9;s.handR=[.3,0,0];};
// lower him into the crate and close the lid
C2('stash',{dur:5.6,loop:false,props:withDummy2(0x2c3a5c,P=>{const c=0x7a5c3a,g=P.sg;bx(g,1.2,.06,.7,.8,.03,.35,c);bx(g,1.2,.62,.04,.8,.33,.0,c);bx(g,1.2,.62,.04,.8,.33,.7,c);bx(g,.04,.62,.7,.2,.33,.35,c);bx(g,.04,.62,.7,1.4,.33,.35,c);P.lid=new THREE.Group();P.lid.position.set(.8,.65,.0);g.add(P.lid);bx(P.lid,1.2,.05,.7,0,0,.35,c);}),
 k:[[0,{...CARRY_P}],[.5,{}],[.8,{fR:STEP('R',-.03,.05,.4,.03),pry:.3}],[1.1,{fR:STEP('R',-.02,.06,.7),fL:STEP('L',.09,-.05,.8,.03),pry:.7}],[1.3,{fL:STEP('L',.1,-.06,.9)}],
  [2.0,{...CRCH,pry:.8,fL:[.1,-.06,.9,.3,'toe'],fR:[-.02,.06,.7,.3,'toe'],lean:.6,wL:1,wR:1,tL:[.32,.2,.22],tR:[.2,.22,.08],pL:[.6,-.3,-.3],pR:[-.6,-.3,-.3]}],
  [2.4,{tL:[.33,.16,.22],tR:[.22,.17,.1]}],[2.8,{wR:0,aR:[-.3,0,-.2],eR:-.5,tL:[.3,.3,.06],pL:[.6,-.1,-.5]}]/* 左肘は外・後ろへ（2026-11-28: 以前の [.5,-.5,.3] は肩から手への線とほぼ同じ向きで、3.4 秒で腕が一瞬ねじれた） */,[3.3,{tL:[.33,.3,.15]}],[4.2,{...DEF_POSE,pry:.7,fL:[.1,-.06,.9,0,'mid'],fR:[-.02,.06,.7,0,'mid']}],[5.6,{}]]});
CLIPS.stash.upd=(t,P)=>{poseDummy(P.d,KF(t,[[0,CARRY_D2],[1.2,CARRY_D2],[2.0,{...DLB,pos:[.5,.8,.3],rot:[-1.2,PI/2,.4],tL:-.6,tR:-.6,kL:.9,kR:.9}],[2.6,{...DLB,pos:[.65,.22,.35],rot:[-1.5,PI/2,0],tL:-1.9,tR:-1.9,kL:2.4,kR:2.4,aL:[-1.2,0,.2],aR:[-1.2,0,-.2],eL:-2.2,eR:-2.2,hd:[.4,0,0]}],[5.6,{...DLB,pos:[.65,.22,.35],rot:[-1.5,PI/2,0],tL:-1.9,tR:-1.9,kL:2.4,kR:2.4,aL:[-1.2,0,.2],aR:[-1.2,0,-.2],eL:-2.2,eR:-2.2,hd:[.4,0,0]}]]));P.lid.rotation.x=K([[0,-2.0],[2.9,-2.0],[3.5,0],[5.6,0]],t);};
// disarm: trap the gun hand, twist it off line, strip the gun, step back and cover him
C2('disarm',{dur:4.6,props:withDummy2(0x3a2c2c,P=>{P.dg=bx(P.d.hR,.03,.1,.17,0,-.05,.06,0x151617);}),
 k:[[0,{aL:[-.35,0,.3],aR:[-.35,0,-.3],eL:-1.3,eR:-1.3,gL:.3,gR:.3,lean:.04}],[.8,{}],[1.15,{fL:STEP('L',.08,.09,.2,.03),pz:.03,wL:1,wR:1,tL:[.02,.58,.2],tR:[-.06,.56,.2],pL:[.6,-.5,-.3],pR:[-.6,-.5,-.3],gL:.9,gR:.9,lean:.12}],
  [1.3,{fL:STEP('L',.08,.12,.2)}],[1.6,{pry:.35,prz:.05,tL:[.08,.62,.18],tR:[-.02,.52,.15]}],[2.0,{pry:.1,pz:-.02,tL:[.06,.55,.1],tR:[-.03,.5,.1],fL:STEP('L',.08,.03,.2,.03)}],[2.3,{pz:-.06,fL:STEP('L',.075,.01,.12),wL:0,wR:0}],[4.6,{}]]});
CLIPS.disarm.post=(t,s)=>{const w=KF(t,[[1.95,{w:0}],[2.5,{w:1}],[4.6,{w:1}]]).w;if(w>0)aimBlend(s,'hg',w);if(t<1.9){s.gunHold=null;s.gunType=null;}};
{const old=CLIPS.disarm.pose;CLIPS.disarm.pose=(t,s)=>{old(t,s);CLIPS.disarm.post(t,s);};}
CLIPS.disarm.upd=(t,P)=>{poseDummy(P.d,KF(t,[[0,{...DS,pos:[0,.95,.7],rot:[0,PI,0],aR:[-1.55,0,-.05],eR:0}],[.8,{...DS,pos:[0,.95,.7],rot:[0,PI,0],aR:[-1.55,0,-.05],eR:0}],[1.3,{...DS,pos:[0,.95,.68],rot:[-.15,PI,.1],aR:[-1.9,0,-.6],eR:-.3,hd:[-.2,0,0]}],[1.7,{...DS,pos:[0,.95,.7],rot:[-.25,PI,.15],aR:[-1.3,0,-.8],eR:-1.0}],[2.3,{...DS,pos:[0,.95,.85],rot:[-.1,PI,0]}],[2.9,{...DS,pos:[0,.95,.85],rot:[-.05,PI,0],aL:[-2.6,0,.6],aR:[-2.6,0,-.6],eL:-1.4,eR:-1.4}],[4.6,{...DS,pos:[0,.95,.85],rot:[-.05,PI,0],aL:[-2.6,0,.6],aR:[-2.6,0,-.6],eL:-1.4,eR:-1.4}]]));P.dg.visible=t<1.9;};
// escape a rear bear hug: drop the weight, elbow back, turn out and face him
C2('escape',{dur:4.4,props:withDummy2(0x3a2c2c),k:[[0,{aL:[-.5,0,.4],aR:[-.5,0,-.4],eL:-1.2,eR:-1.2}],[.5,{prz:.1,ch:[0,.15,0]}],[.9,{prz:-.1,ch:[0,-.15,0]}],[1.2,{h:.82,lean:.25,ch:[0,.25,0],aR:[-1.2,.2,-.3],eR:-2.3,fR:STEP('R',-.1,-.04,-.25)}],
  [1.45,{ch:[0,-.45,0],aR:[.6,.1,-.3],eR:-2.2}],[1.9,{h:.75,lean:.4,ch:[0,0,0],aR:[-.3,0,-.2],eR:-.6,fL:STEP('L',.15,.08,.4,.03),pz:.04}],[2.15,{fL:STEP('L',.16,.12,.6),px:.06,pry:.8}],
  [2.45,{fR:STEP('R',.02,.2,2.2,.04),pry:1.9,h:.92,lean:.15,px:.03,pz:.08}],[2.75,{fR:STEP('R',-.03,.22,3.0),fL:STEP('L',.1,.08,3.4,.03),pry:3.0,px:0,pz:.13}],[3.0,{fL:STEP('L',.06,.04,3.3),pry:3.14,aL:[-1.1,0,.3],aR:[-1.1,0,-.3],eL:-1.8,eR:-1.8,h:.9,lean:.12,gL:.9,gR:.9}],[4.4,{}]]});
CLIPS.escape.upd=(t,P)=>poseDummy(P.d,KF(t,[[0,{...DS,pos:[0,.95,-.3],aL:[-1.4,-.3,.2],aR:[-1.4,.3,-.2],eL:-1.4,eR:-1.4}],[1.3,{...DS,pos:[0,.95,-.3],rot:[.1,0,.1],aL:[-1.4,-.3,.2],aR:[-1.4,.3,-.2],eL:-1.4,eR:-1.4}],[1.6,{...DS,pos:[0,.95,-.42],rot:[-.3,0,0],aL:[-.8,0,.4],aR:[-.8,0,-.4],eL:-.5,eR:-.5,hd:[-.5,0,0]}],[2.4,{...DS,pos:[.05,.9,-.5],rot:[-.2,0,.15],aL:[-.2,0,.3],aR:[-1.0,0,-.3],eL:-.2,eR:-1.6,hd:[.3,0,0]}],[4.4,{...DS,pos:[.05,.95,-.5],rot:[0,0,0],aL:[-.6,0,.3],aR:[-.6,0,-.3],eL:-1.2,eR:-1.2}]]));
// drag a body backwards by the armpits
C2('drag',{dur:WALK.T*1.6,props:withDummy2(),upd:(t,P,s)=>{root.updateMatrixWorld(true);const m=B.handL.localToWorld(new V3()).add(B.handR.localToWorld(new V3())).multiplyScalar(.5);P.sg.updateMatrixWorld(true);const v=P.sg.worldToLocal(m);
  poseDummy(P.d,{...DLB,pos:[v.x,Math.max(.12,v.y-.5),v.z+.45],rot:[-1.05,0,0],aL:[-2.7,0,.35],aR:[-2.7,0,-.35],eL:-.1,eR:-.1,tL:.25,tR:.25,kL:.15,kR:.1,hd:[-.35,0,0]});},k:[[0,{}]]});
CLIPS.drag.pose=(t,s)=>{walkLike(s,-t,{...WALK,T:WALK.T*1.6,SL:legLen()*.5,h:.8,lean:.45,chestX:.15,arm:0,gaze:-.2,sw:.08});s.scroll=-s.scroll;for(const k of['L','R']){const r=arm3(s,k,new V3(k==='L'?.12:-.12,.3,.34),new V3(k==='L'?.6:-.6,-.5,-.3),1);s['arm'+k]=r.arm;s['fore'+k]=r.fore;s['grip'+k]=.9;s['hand'+k]=[.4,0,0];}};
// --- 銃: keep the tuned upper body, rebuild the legs with IK so knees/toes never sink into the floor ---
function toFinal(s){if(!s.fin){s.py=ANKs+(s.py-ANK)*KL;s.scroll=(s.scroll||0)*KL;s.fin=1;}}
function kneelLegs(s,o={}){toFinal(s);const fqL=footQ(.12,0,0),fqR=footQ(-.15,1.25,0);const AL=ankleFor(new V3(.075,0,o.fz??.17),fqL,'mid'),AR=ankleFor(new V3(-.07,0,o.bz??-.2),fqR,'toe');
 let lo=.1,hi=standPy(1);for(let i=0;i<18;i++){s.py=(lo+hi)/2;const Rp=pelQ(s),pole=new V3(0,0,1).applyQuaternion(Rp);leg3(s,'R',AR,fqR,pole.clone().add(new V3(-.1,0,0)));if(s._knR.y>.035)hi=s.py;else lo=s.py;}
 s.py=hi;const Rp=pelQ(s),pole=new V3(0,0,1).applyQuaternion(Rp);leg3(s,'R',AR,fqR,pole.clone().add(new V3(-.1,0,0)));leg3(s,'L',AL,fqL,pole.clone().add(new V3(.2,0,0)));}
function proneLegs(s){toFinal(s);s.py=.165;s.pzo=.03;const Rp=pelQ(s),pole=new V3(0,0,1).applyQuaternion(Rp);for(const[k,x,y]of[['L',.09,.15],['R',-.09,-.15]]){const q=footQ(y,2.95,0);leg3(s,k,new V3(x,AY,-.47),q,pole.clone().add(new V3(x*4,-1,0)));}}
function crouchLegs(s,w){toFinal(s);const p=w;const qL=footQ(.12,.3*(1-p),0),qR=footQ(-.12,.3*(1-p),0);const AL=ankleFor(new V3(.07,0,.11),qL,'toe'),AR=ankleFor(new V3(-.07,0,.09),qR,'toe');
 const lim=Math.min(pyLimit(s,'L',AL),pyLimit(s,'R',AR));if(s.py>lim)s.py=lim;const Rp=pelQ(s),pole=new V3(0,0,1).applyQuaternion(Rp);leg3(s,'L',AL,qL,pole.clone().add(new V3(.5*(1-p),0,0)));leg3(s,'R',AR,qR,pole.clone().add(new V3(-.5*(1-p),0,0)));}
for(const[id,fn]of[['kneel_shoot',s=>kneelLegs(s)],['tranq',s=>kneelLegs(s)],['prone_shoot',s=>proneLegs(s)]]){const c=CLIPS[id];const old=c.pose;c.pose=(t,s)=>{old(t,s);const py0=s.py;fn(s);};c.v2=true;}
{const c=CLIPS.cover_shoot;const old=c.pose;c.pose=(t,s)=>{old(t,s);const w=KF(t,[[1.0,{w:0}],[1.4,{w:1}],[2.8,{w:1}],[3.3,{w:0}]]).w;crouchLegs(s,w);};c.v2=true;c.props=P=>{bx(P.g,.75/GS,.6/GS,.29/GS,0,.3/GS,.33/GS,0x7a5c3a);};}
// aim stances: keep the tuned pose; the raised rear heel must keep its toes on (not in) the floor
M2.hg_aim=(s,t)=>{const m=M2.hg_aim;delete M2.hg_aim;const r=motionRaw('hg_aim',t);M2.hg_aim=m;Object.assign(s,r);toFinal(s);
 const Rp=pelQ(s),pole=new V3(0,0,1).applyQuaternion(Rp);B.pelvis.position.set(0,s.py,0);B.pelvis.rotation.set(s.lean,s.pry,s.prz);
 for(const k of['L','R']){B['thigh'+k].rotation.set(...s['thigh'+k]);B['shin'+k].rotation.set(...s['shin'+k]);B['foot'+k].rotation.set(...s['foot'+k]);}
 root.position.set(0,0,0);root.rotation.set(0,0,0);root.updateMatrixWorld(true);const g=footGeo();
 for(const k of['L','R']){const f=B['foot'+k];const q=f.getWorldQuaternion(new THREE.Quaternion());const toe=f.localToWorld(new V3(0,g.sole,g.toe)),heel=f.localToWorld(new V3(0,g.sole,g.heel));
  const piv=toe.y<heel.y?'toe':'heel';const C=(piv==='toe'?toe:heel).clone();C.y=0;(s._fc=s._fc||{})[k]={C:C.clone(),q:q.clone(),piv};leg3(s,k,ankleFor(C,q,piv),q,pole.clone().add(new V3(k==='L'?.15:-.15,0,0)));}};
// aimed walking: steady pelvis (gun stays on target), legs step with planted feet
for(const id of['hg_walk','rf_walk']){M2[id]=(s,t)=>{const m=M2[id];delete M2[id];const r=motionRaw(id,t);M2[id]=m;Object.assign(s,r);toFinal(s);const py=s.py,lean=s.lean,pry=s.pry,prz=s.prz;
 const tmp=S0();walkLike(tmp,t,{...WALK,T:1.05,SL:legLen()*.7,h:py/standPy(1),bob:0,sway:0,rot:0,obl:0,lean});tmp.pry=pry;tmp.prz=prz;tmp.py=py;
 const T=1.05,ph=fr(t/T);const o={...WALK,T,SL:legLen()*.7};const fL=gaitFoot(ph,{...o,x:o.sw,yaw:o.toeOut}),fR=gaitFoot(fr(ph+.5),{...o,x:-o.sw,yaw:-o.toeOut});
 const lim=Math.min(pyLimit(s,'L',fL.A),pyLimit(s,'R',fR.A));if(s.py>lim)s.py=lim;const Rp=pelQ(s),pole=new V3(0,0,1).applyQuaternion(Rp);
 leg3(s,'L',fL.A,fL.q,pole.clone().add(new V3(.12,0,0)));leg3(s,'R',fR.A,fR.q,pole.clone().add(new V3(-.12,0,0)));s.scroll=o.SL/T;};}
// --- 投擲・ガジェット ---
// underhand toss: step in with the opposite foot, arm swings back then through, release low-forward, follow through
M2.throw=(s,t)=>{const u=t%THROW_P;const P={...DEF_POSE,...KP(u,[[0,{}],[.35,{fL:[.07,.01,.12,0,'mid',.03],aR:[.5,0,-.15],eR:-.25,ch:[0,-.2,0],pry:-.12,hd:[0,.15,0],lv:1}],[.75,{fL:[.08,.16,.15,0,'mid'],aR:[.95,0,-.12],eR:-.3,h:.94,lean:.08,ch:[.0,-.3,0],aL:[-.5,0,.25],eL:-.6}],
  [REL,{aR:[-1.05,0,-.1],eR:-.15,ch:[.05,.2,0],pry:.1,h:.93,lean:.15,aL:[.3,0,.25],hR:[-.3,0,0]}],[1.3,{aR:[-1.6,0,-.1],eR:-.4,ch:[.05,.3,0],pry:.15,fR:[-.07,-.01,-.12,.5,'toe']}],[2.0,{...DEF_POSE,fL:[.08,.16,.15,0,'mid'],fR:[-.07,.05,-.12,0,'mid',.0]}],[2.4,{fL:[.07,.01,.12,0,'mid'],fR:[-.07,-.01,-.12,0,'mid']}]])};solveP(s,P);s.gripR=u<REL?.7:.1;};
// overhand long throw: turn sideways, arm cocked high, step, whip through, release high-forward
C2('throw_over',{dur:2.4,stone:{rel:1.05,v:[0,3.2,6]},k:[[0,{}],[.5,{pry:-.6,fL:[.07,.04,-.2,0,'mid',.03],fR:[-.07,-.01,-.5,0,'mid'],aR:[-2.6,.3,-.5],eR:-1.6,aL:[-1.3,0,.5],eL:-.3,ch:[0,-.4,0],hd:[0,.75,0],lean:-.05}],
  [.85,{fL:[.09,.18,-.1,0,'mid'],aR:[-2.9,.4,-.55],eR:-1.9,ch:[-.08,-.55,0],h:.95}],[1.05,{pry:.35,ch:[.12,.45,0],lean:.25,aR:[-1.7,0,-.2],eR:-.2,aL:[-.2,0,.6],eL:-.7,hd:[0,-.4,0],fR:[-.07,-.01,-.5,.5,'toe']}],
  [1.35,{aR:[-.4,.3,-.3],eR:-.3,ch:[.15,.6,0],lean:.32,pry:.45}],[2.0,{...DEF_POSE,fL:[.09,.18,-.1,0,'mid'],fR:[-.06,.02,-.3,0,'mid']}],[2.4,{fL:[.07,.01,.12,0,'mid'],fR:[-.07,-.01,-.12,0,'mid']}]]});
// place a device on the floor: squat, set it down, arm it, stand
C2('trap',{dur:4,k:[[0,{aR:[-.6,0,-.15],eR:-1.2,gR:.6}],[.6,{}],[1.15,{...CRCH,fL:[.09,.11,.2,.3,'toe'],fR:[-.07,.06,-.2,.3,'toe'],wR:1,tR:[-.03,.05,.27],pR:[-.6,.2,-.3],hR:[.6,0,0],gR:.6,hd:[.35,0,0],lv:1}],
  [1.45,{tR:[-.03,.05,.27],gR:.2}],[1.9,{tR:[-.01,.06,.25],gR:.4}],[2.3,{wR:0,aR:[-.5,0,-.3],eR:-.9}],[3.2,{...DEF_POSE,fL:[.09,.11,.2,0,'mid'],fR:[-.07,.06,-.2,0,'mid']}],[4,{fL:[.07,.01,.12,0,'mid'],fR:[-.07,-.01,-.12,0,'mid']}]]});
CLIPS.trap.upd=(t,P)=>{if(t<1.45){root.updateMatrixWorld(true);const v=B.handR.localToWorld(new V3(0,-.07*PROP.hands,.02));P.g.worldToLocal(v);P.dev.position.copy(v);}else P.dev.position.set(-.03/GS,.016/GS,.27/GS);P.dev.scale.setScalar(.6);P.led.material.emissiveIntensity=t>2.0?(Math.sin(t*12)>0?3:0):0;};
// check the watch gadget: raise the left forearm, tap the face with the right hand
C2('watch',{dur:3.6,k:[[0,{}],[.6,{wL:1,tL:[.07,.6,.19],pL:[.8,-.4,0],hL:[0,0,-1.3],wR:1,tR:[-.0,.62,.19],pR:[-.8,-.5,-.2],hR:[.6,0,.3],gR:.6,nk:.25,hd:[.15,.05,0],lv:1}],
  [1.0,{tR:[.03,.63,.19]}],[1.3,{tR:[-.0,.64,.2]}],[1.6,{tR:[.03,.63,.19]}],[2.6,{}],[3.2,{wL:0,wR:0,nk:.02,hd:[0,0,0]}],[3.6,{}]]});
// binoculars: both hands bring them to the eyes (short chibi arms need a little reach), slow scan
C2('bino',{dur:5,mod:(t,P)=>{/* 見回すとき、両手も体の向きと一緒に回す（手は体の前の決まった所なので、回さないと双眼鏡から手が離れた） */const a=(P.pry||0)+((P.ch&&P.ch[1])||0);if(!a)return;const r=v=>[v[0]*Math.cos(a)+v[2]*Math.sin(a),v[1],-v[0]*Math.sin(a)+v[2]*Math.cos(a)];P.tL=r(P.tL);P.tR=r(P.tR);},
 k:[[0,{}],[.7,{ext:1.18,wL:1,wR:1,tL:[.085,.915,.245],tR:[-.085,.915,.245],pL:[.35,-1,-.1],pR:[-.35,-1,-.1],hL:[.2,0,-.6],hR:[.2,0,.6],gL:.75,gR:.75,lv:1,nk:.1,hd:[.16,0,0]}],
  [1.6,{pry:.25,ch:[0,.1,0],hd:[.16,.1,0]}],[3.0,{pry:-.25,ch:[0,-.1,0],hd:[.16,-.1,0]}],[3.8,{pry:0,ch:[0,0,0],hd:[.16,0,0]}]/* 頭を少し下へ傾けて双眼鏡と手を低めに（腕が短いので、目の高さまで上げると腕が真上へ伸びて見えた） */,[4.4,{ext:1,wL:0,wR:0,aL:[.03,0,.08],aR:[.03,0,-.08],nk:.02,hd:[-.02,0,0]}],[5,{}]]});
CLIPS.bino.upd=(t,P,s)=>{P.b.visible=t>.55&&t<4.3;};
// 双眼鏡の形（2026-11-28 Shuji「小さすぎ、変」）: 3 頭身の大きな顔に合わせて太く長く。筒 2 本・対物側を太く・接眼部・つなぎ。接眼部が目に当たる位置に
CLIPS.bino.props=P=>{P.b=new THREE.Group();const m=pmat(0x1c1e22,.45),r=pmat(0x34373d,.6);
 for(const x of[-.047,.047]){cyl(P.b,.034,.1,x,0,.03,m,[PI/2,0,0]);cyl(P.b,.041,.04,x,0,.095,m,[PI/2,0,0]);cyl(P.b,.028,.022,x,0,-.03,r,[PI/2,0,0]);}
 bx(P.b,.06,.026,.07,0,.004,.035,0x2a2c31);cyl(P.b,.012,.03,0,.026,.04,r,[0,0,PI/2]);
 hold(P,'head',P.b);P.b.position.set(0,.162,.182);};
// --- 変装・社交 ---
// change clothes: grab the lapels, shrug the jacket off, (outfit swaps), pull the new one on, straighten it
C2('change',{dur:3,k:[[0,{}],[.5,{wL:1,wR:1,tL:[.07,.68,.12],tR:[-.07,.68,.12],pL:[.8,-.5,-.2],pR:[-.8,-.5,-.2],gL:.9,gR:.9,lv:1}],[1.0,{tL:[.2,.6,-.02],tR:[-.2,.6,-.02],ch:[-.08,0,0],lean:-.03}],[1.3,{tL:[.16,.45,-.05],tR:[-.16,.45,-.05]}],
  [1.7,{tL:[.2,.6,-.02],tR:[-.2,.6,-.02]}],[2.1,{tL:[.07,.68,.12],tR:[-.07,.68,.12],ch:[0,0,0],lean:.02}],[2.4,{tL:[.08,.5,.12],tR:[-.08,.5,.12],gL:.6,gR:.6}],[2.8,{wL:0,wR:0}],[3,{}]]});
// working idle per outfit: idle body + the outfit's arm pose
M2.job_idle=(s,t)=>{M2.idle(s,t);const op=OUTPOSE[outfitId];if(op)for(const[k,v]of Object.entries(POSES[op]))s[k]=v;};
// serve: tray balanced on the left palm, the right hand sets a glass down on the table and returns
C2('serve',{dur:3.6,props:P=>{const tr=new THREE.Group();cyl(tr,.075,.006,0,0,0,pmat(0xc9ccd2,.3,{metalness:1}));hold(P,'handL',tr,[0,-.03,.06]);P.tr=tr;
  const gl=pmat(0xdfefff,.05,{transparent:true,opacity:.55});P.gl=new THREE.Group();cyl(P.gl,.022/GS,.07/GS,0,.035/GS,0,gl);P.g.add(P.gl);bx(P.g,.6/GS,.4/GS,.4/GS,-.05/GS,.2/GS,.45/GS,0x5d4636);},
 upd:(t,P)=>{if(t<1.25||t>3.4){root.updateMatrixWorld(true);const v=B.handR.localToWorld(new V3(0,-.06*PROP.hands,.03));P.g.worldToLocal(v);P.gl.position.copy(v).add(new V3(0,-.03/GS,0));}else P.gl.position.set(-.06/GS,.4/GS,.32/GS);},
 k:[[0,{wL:1,tL:[.15,.47,.14],pL:[.8,-.6,-.2],hL:[-.1,0,-1.4],gL:.05,wR:1,tR:[-.12,.47,.12],pR:[-.8,-.6,-.2],gR:.6,lv:1}],[.5,{}],[1.25,{lean:.12,tR:[-.06,.44,.32],pR:[-.6,-.5,-.4],hd:[.25,0,0]}],[1.5,{gR:.2}],[2.1,{lean:.02,tR:[-.12,.47,.12],hd:[0,0,0]}],
  [2.8,{gR:.6}],[3.2,{lean:.12,tR:[-.06,.44,.32],hd:[.25,0,0]}],[3.4,{gR:.6}],[3.6,{lean:.02,tR:[-.12,.47,.12],hd:[0,0,0]}]]});
// mop: both hands on the handle, figure-of-eight sweeps from the hips
C2('mop',{dur:2.4,props:P=>{P.h=cyl(P.g,.008/GS,1,0,0,0,0x8a6a48);P.hd=bx(P.g,.22/GS,.03/GS,.08/GS,0,0,0,0xd8d4c8);},
 upd:(t,P)=>{root.updateMatrixWorld(true);const a=toPx(P,B.handL.localToWorld(new V3(0,-.05,0))),b=toPx(P,B.handR.localToWorld(new V3(0,-.05,0)));const up=a.y>b.y?a:b,lo=a.y>b.y?b:a;const d=lo.clone().sub(up);if(d.y>-.01)d.y=-.01;d.normalize();
  const L=(lo.y-.02/GS)/-d.y;const tip=lo.clone().addScaledVector(d,L);const top=up.clone().addScaledVector(d,-.06/GS);const len=top.distanceTo(tip);P.h.scale.set(1,len,1);P.h.position.copy(top).add(tip).multiplyScalar(.5);P.h.quaternion.setFromUnitVectors(new V3(0,1,0),tip.clone().sub(top).normalize());P.hd.position.set(tip.x,.015/GS,tip.z);P.hd.rotation.y=Math.atan2(d.x,d.z);},
 mod:(t,P)=>{const a=TAU2*t/2.4,c=Math.sin(a),c2=Math.sin(2*a);P.pry=.18*c;P.ch=[.05,.15*c,0];P.tL=[.05+.08*c,.58,.16+.02*c2];P.tR=[-.01+.1*c,.38,.25+.03*c2];P.px=.012*c;},
 k:[[0,{h:.95,lean:.18,fL:[.09,.06,.25,0,'mid'],fR:[-.09,-.06,-.25,0,'mid'],wL:1,wR:1,pL:[.8,-.4,-.3],pR:[-.8,-.4,-.3],gL:.95,gR:.95,hL:[.3,0,-.3],hR:[.3,0,.3],lv:1,hd:[.25,0,0]}]]});
const toPx=(P,v)=>{P.g.updateMatrixWorld(true);return P.g.worldToLocal(v.clone());};
// fix a pipe: kneel, wrench on the nut, short pulls
C2('fix',{dur:2.4,kn:[.12,-.22],props:P=>{cyl(P.g,.03/GS,1.6/GS,0,.34/GS,.3/GS,0x7a7f88,[0,0,PI/2]);cyl(P.g,.05/GS,.08/GS,-.03/GS,.34/GS,.3/GS,0x5a5e66,[0,0,PI/2]);const w=new THREE.Group();bx(w,.025,.16,.012,0,-.1,0,0x9aa0a8);hold(P,'handR',w,[0,-.05,0]);},
 mod:(t,P)=>{const c=Math.sin(TAU2*t/2.4);P.tR=[-.04,.34+.05*c,.24];P.ch=[.12,-.08*c,0];},
 k:[[0,{...KNEEL,fL:[.075,.12,.12,0,'mid'],fR:[-.07,-.22,-.15,1.25,'toe'],wR:1,pR:[-.8,-.3,-.4],gR:.95,wL:1,tL:[.12,.33,.27],pL:[.8,-.3,-.4],gL:.8,lv:1,hd:[.3,0,0]}]]});
// cook: chop on a board at a counter, left hand steadies the food
C2('cook',{dur:2,props:P=>{bx(P.g,1.0/GS,.4/GS,.4/GS,0,.2/GS,.42/GS,0x5a5e66);bx(P.g,.26/GS,.015/GS,.16/GS,0,.408/GS,.3/GS,0x9a7a52);const l=new THREE.Group();bx(l,.012,.03,.2,0,-.06,.06,0x9aa0a8);hold(P,'handR',l,[0,-.03,0]);},
 mod:(t,P)=>{const u=(t*4)%1,ch=u<.35?Math.sin(Math.PI*u/.35):0;P.tR=[-.06+.01*Math.floor(t*4%4),.43+.06*(1-ch)*0+.05*ch,.3];},
 k:[[0,{lean:.15,wL:1,wR:1,tL:[.06,.43,.31],pL:[.8,-.4,-.3],pR:[-.8,-.4,-.3],hL:[.3,0,-.8],gL:.5,gR:.95,hR:[.4,0,.4],lv:1,hd:[.35,0,0],fL:[.08,.03,.15,0,'mid'],fR:[-.08,.0,-.15,0,'mid']}]]});
// conversation: open-palm gestures, weight shifts, nods
C2('talk',{dur:5,mod:(t,P)=>breathe(t,P),k:[[0,{}],[.6,{aR:[-.7,.3,-.25],eR:-1.3,hR:[-.2,.5,0],gR:.1,hd:[-.05,.05,0]}],[1.0,{aR:[-.8,.45,-.35],eR:-1.1,hd:[.04,.05,0]}],[1.5,{aL:[-.6,-.3,.25],eL:-1.2,hL:[-.2,-.5,0],gL:.1,aR:[-.55,.3,-.25],eR:-1.4,hd:[-.03,-.05,0]}],
  [2.1,{aR:[.03,0,-.08],eR:-.25,hR:[.08,0,0],gR:.3,hd:[.05,-.05,0],px:-.01,prz:-.02}],[2.8,{aL:[-.75,-.35,.3],eL:-1.0,hd:[-.03,-.08,.03]}],[3.4,{aL:[.03,0,.08],eL:-.2,hL:[.08,0,0],gL:.3,aR:[-.65,.4,-.3],eR:-1.25,hR:[-.2,.5,0],gR:.1,hd:[.06,0,0],px:0,prz:0}],[4.3,{}],[5,{...ARMS0,hd:[-.02,0,0]}]]});
// toast: raise the glass, then sip
C2('toast',{dur:4,k:[[0,{wR:1,tR:[-.1,.47,.12],pR:[-.8,-.5,-.2],gR:.65,lv:1}],[.7,{tR:[-.12,.86,.24],pR:[-.8,-.2,-.4],hd:[-.12,0,0]}],[1.3,{}],[1.9,{tR:[-.03,.82,.16],pR:[-.9,-.4,-.2],hd:[-.15,0,0],nk:-.05}],[2.6,{hd:[-.25,0,0],nk:-.1}],[3.3,{tR:[-.1,.47,.12],hd:[-.02,0,0],nk:.02}],[4,{}]]});
C2('blend',{dur:WALK.T*1.15,k:[[0,{}]]});CLIPS.blend.pose=(t,s)=>walkLike(s,t,{...WALK,T:WALK.T*1.15,SL:legLen()*.85,arm:.18,gaze:-.08,lean:.06});
// sit on a chair: reach back, lower with a forward lean, sit upright, hands on thighs; stand up again
{const SZ=-.04;C2('sit',{dur:7,props:P=>{const c=0x5d4636;bx(P.g,.32/GS,.04/GS,.3/GS,0,.27/GS,(SZ-.1)/GS,c);bx(P.g,.32/GS,.36/GS,.03/GS,0,.45/GS,(SZ-.25)/GS,c);for(const[x,z]of[[-.14,-.0],[.14,-.0],[-.14,-.22],[.14,-.22]])bx(P.g,.03/GS,.27/GS,.03/GS,x/GS,.135/GS,(SZ+z-.01)/GS,c);},
 k:[[0,{fL:[.08,.1,.15,0,'mid'],fR:[-.08,.08,-.15,0,'mid']}],[.6,{}],[1.3,{h:.7,lean:.55,pz:-.06,lv:1,aL:[-.4,0,.2],aR:[-.4,0,-.2],eL:-.6,eR:-.6}],[1.8,{free:1,h:(.29+.03)/.5445,lean:.05,pz:-.13,wL:1,wR:1,tL:[.08,.36,.06],tR:[-.08,.36,.06],pL:[.8,-.2,-.4],pR:[-.8,-.2,-.4],hL:[-.3,0,-.4],hR:[-.3,0,.4],gL:.3,gR:.3}],
  [3.0,{hd:[0,.25,0]}],[4.0,{hd:[0,-.2,0]}],[4.8,{hd:[0,0,0]}],[5.4,{free:0,h:.7,lean:.55,pz:-.06,wL:0,wR:0}],[6.2,{h:.985,lean:.02,pz:0,aL:[.03,0,.08],aR:[.03,0,-.08],eL:-.2,eR:-.2}],[7,{}]]});}
// bow (ojigi): hinge at the hips with a straight back, hands at the thighs, pause, rise
C2('bow',{dur:3.6,k:[[0,{}],[.5,{wL:1,wR:1,tL:[.06,.42,.1],tR:[-.06,.42,.1],pL:[.8,0,-.4],pR:[-.8,0,-.4],gL:.1,gR:.1}],[1.3,{lean:.62,pz:-.06,tL:[.06,.33,.2],tR:[-.06,.33,.2],hd:[.08,0,0]}],[2.1,{}],[2.9,{lean:.02,pz:0,tL:[.06,.42,.1],tR:[-.06,.42,.1],hd:[0,0,0]}],[3.6,{wL:0,wR:0}]]});
// --- 操作 ---
C2('terminal',{dur:3,props:P=>{bx(P.g,.6/GS,.4/GS,.36/GS,0,.2/GS,.42/GS,0x3a3d44);bx(P.g,.3/GS,.012/GS,.2/GS,0,.406/GS,.3/GS,0x22252a);const scr=bx(P.g,.3/GS,.2/GS,.01/GS,0,.51/GS,.41/GS,pmat(0x0a1a12,.3,{emissive:0x20ff80,emissiveIntensity:.5}));scr.rotation.x=-.25;P.scr=scr;},
 upd:(t,P)=>{P.scr.material.emissiveIntensity=.4+.15*Math.sin(t*23)*Math.sin(t*7);},mod:(t,P)=>{const a=Math.max(0,Math.sin(t*17)),b=Math.max(0,Math.sin(t*13+1.3));P.tL[1]=.43+.012*a;P.tR[1]=.43+.012*b;},
 k:[[0,{lean:.12,wL:1,wR:1,tL:[.07,.43,.28],tR:[-.07,.43,.28],pL:[.8,-.4,-.3],pR:[-.8,-.4,-.3],hL:[-.3,0,-.6],hR:[-.3,0,.6],gL:.35,gR:.35,lv:1,hd:[.3,0,0],fL:[.08,.03,.15,0,'mid'],fR:[-.08,.0,-.15,0,'mid']}],[1.5,{hd:[.3,.1,0]}],[3,{hd:[.3,0,0]}]]});
// pick a lock: kneel at the door, tension wrench in the left hand, rake with the right, door gives
C2('lockpick',{dur:4.4,flip:1,kn:[.14,-.2],k:[[0,{...KNEEL,wL:1,wR:1,tL:[-.2,.5,.26],tR:[-.24,.49,.26],pL:[.8,-.5,-.2],pR:[-.8,-.5,-.2],hL:[.3,0,0],hR:[.3,0,0],gL:.85,gR:.8,lv:1,hd:[.05,-.25,-.1],px:-.06,pry:-.15}]],
 mod:(t,P)=>{const a=Math.sin(t*9),b=Math.sin(t*5);P.tR=[-.24+.006*a,.49+.004*b,.26];P.hR=[.3,0,.25*a];}});
// open a safe: kneel, ear close, turn the dial, pull the handle
C2('safe',{dur:5,kn:[.12,-.22],k:[[0,{...KNEEL,wR:1,tR:[-.02,.38,.2],pR:[-.8,-.5,-.2],gR:.9,hR:[0,0,0],lv:1,hd:[.1,-.35,.3],lean:.2}],[3.0,{}],[3.4,{tR:[-.15,.36,.22],hd:[0,0,0]}],[4.0,{tR:[-.22,.38,.12]}],[4.6,{}],[5,{tR:[-.02,.38,.2],hd:[.1,-.35,.3]}]],
 mod:(t,P)=>{if(t<3.0){const a=Math.sin(t*2)*.6;P.hR=[0,0,a];}}});
// lever on a wall panel: reach up, grip, pull down with body weight, let go
{const LY=.62,LZ=.3,LL=.17;const knob=a=>[0,LY+LL*Math.cos(a),LZ+LL*Math.sin(a)];const ang=t=>K([[0,-.6],[1.0,-.6],[1.5,.6],[2.4,.6],[3,-.6]],t);
 C2('lever',{dur:3,props:P=>{bx(P.g,.36/GS,.5/GS,.06/GS,0,LY/GS,(LZ+.06)/GS,0x3a3d44);P.lv=new THREE.Group();P.lv.position.set(0,LY/GS,LZ/GS);P.g.add(P.lv);cyl(P.lv,.012/GS,LL/GS,0,LL/2/GS,0,0xb0b4ba);P.knob=new THREE.Mesh(new THREE.SphereGeometry(.025/GS,12,8),pmat(0xd02020,.4));P.knob.position.y=LL/GS;P.lv.add(P.knob);P.lamp=bx(P.g,.06/GS,.06/GS,.03/GS,.12/GS,(LY+.18)/GS,(LZ+.02)/GS,pmat(0x301010,.5,{emissive:0xff3030,emissiveIntensity:1.5}));},
  upd:(t,P)=>{const a=ang(t);P.lv.rotation.x=a;P.lamp.material.emissive.set(a>0?0x30ff60:0xff3030);},
  mod:(t,P)=>{const k=knob(ang(t));P.tR=[k[0]-.01,k[1]-.03,k[2]-.03];},
  k:[[0,{}],[.7,{wR:1,pR:[-.8,-.4,-.2],gR:.4,hR:[.3,0,0],lv:1,hd:[-.1,0,0]}],[1.0,{gR:.95}],[1.5,{h:.92,lean:.1,hd:[.15,0,0]}],[2.2,{h:.985,lean:.02}],[2.4,{gR:.3}],[2.8,{wR:0,hd:[0,0,0]}],[3,{}]]});}
// pick something up: squat (not bend), take it, stand and look at it, put it back
C2('pickup',{dur:4.6,k:[[0,{}],[.4,{}],[1.0,{...CRCH,lean:.4,fL:[.09,.06,.2,.2,'toe'],fR:[-.09,.0,-.2,.2,'toe'],wR:1,tR:[-.02,.03,.24],pR:[-.6,.2,-.3],hR:[.8,0,0],gR:.3,hd:[.4,0,0],lv:1}],[1.2,{gR:.75}],
  [1.9,{...DEF_POSE,fL:[.09,.06,.2,0,'mid'],fR:[-.09,.0,-.2,0,'mid'],wR:1,wL:1,tR:[-.04,.56,.17],tL:[.05,.55,.18],pR:[-.8,-.4,-.2],pL:[.8,-.4,-.2],hR:[-.6,0,.4],gR:.75,gL:.4,hd:[.35,.05,0],lv:1}],[3.0,{hd:[.35,-.05,0]}],
  [3.6,{...CRCH,lean:.4,fL:[.09,.06,.2,.2,'toe'],fR:[-.09,.0,-.2,.2,'toe'],wR:1,wL:0,tR:[-.02,.03,.24],pR:[-.6,.2,-.3],hR:[.8,0,0],gR:.75,hd:[.4,0,0],lv:1}],[3.9,{gR:.3}],[4.6,{...DEF_POSE,fL:[.07,.01,.12,0,'mid'],fR:[-.07,-.01,-.12,0,'mid']}]]});
CLIPS.pickup.props=P=>{P.it=bx(P.g,.08/GS,.01/GS,.11/GS,-.02/GS,.005/GS,.24/GS,0xeeeae0);};
CLIPS.pickup.upd=(t,P)=>{if(t>1.15&&t<3.85){root.updateMatrixWorld(true);const v=B.handR.localToWorld(new V3(0,-.08*PROP.hands,.02));P.g.worldToLocal(v);P.it.position.copy(v);P.it.rotation.set(1.2,0,0);}else{P.it.position.set(-.02/GS,.005/GS,.24/GS);P.it.rotation.set(0,0,0);}};
// --- 反応 ---
// startled: flinch (shoulders up, step back), then whip round to look behind
C2('surprise',{dur:3.6,loop:false,k:[[0,{}],[.5,{}],[.62,{h:.96,lean:-.08,ch:[-.06,0,0],aL:[-.4,0,.35],aR:[-.4,0,-.35],eL:-1.4,eR:-1.4,gL:.1,gR:.1,hd:[-.15,0,0]}],
  [.85,{h:.9,lean:.06,ch:[0,.4,0],pry:.4,hd:[0,.6,0],fL:ftAt('L',1.0)}],[1.1,{pry:1.4,ch:[0,.3,0],fR:ftAt('R',2.0),hd:[0,.3,0]}],[1.35,{pry:2.6,ch:[0,.1,0],fL:ftAt('L',3.14),hd:[0,.1,0]}],
  [1.6,{pry:3.14,ch:[0,0,0],fR:ftAt('R',3.14),h:.93,aL:[-.7,0,.3],aR:[-.7,0,-.3],eL:-1.5,eR:-1.5,hd:[0,0,0]}],[2.6,{}],[3.6,{h:.985,aL:[.03,0,.08],aR:[.03,0,-.08],eL:-.2,eR:-.2,gL:.3,gR:.3}]]});
// hit from the front: head and chest snap back, stagger two steps back, regain balance
C2('hit',{dur:2.6,loop:false,k:[[0,{}],[.12,{lean:-.18,ch:[-.25,0,.05],nk:-.15,hd:[-.2,0,0],aL:[-.6,0,.6],aR:[-.3,0,-.8],eL:-.4,eR:-.3}],[.35,{lean:-.1,pz:-.06,fR:[-.08,-.12,-.2,0,'mid'],h:.94,ch:[-.15,.1,.0]}],
  [.6,{pz:-.13,fL:[.08,-.16,.2,0,'mid'],lean:.12,ch:[.1,-.1,0],h:.9,nk:.05,hd:[.05,0,0],aL:[-.3,0,.4],aR:[-.5,0,-.3],eL:-.9,eR:-1.2}],[.95,{pz:-.15,lean:.2,ch:[.12,0,0],h:.88,aR:[-.7,.3,-.2],eR:-1.6}],[1.8,{h:.985,lean:.03,ch:[0,0,0],aL:[.03,0,.08],aR:[.03,0,-.08],eL:-.2,eR:-.2,hd:[0,0,0],nk:.02}],[2.6,{}]]});
// collapse: knees buckle, drop to the knees, fall forward onto the hands, lie flat
const FLAT={free:1,h:.2,lean:1.52,pz:.05,fL:[.08,-.47,.3,3.0,'ankle',AY],fR:[-.08,-.47,-.3,3.0,'ankle',AY],kL:[.4,-1],kR:[-.4,-1],ch:[.0,0,0],nk:-.15,hd:[0,.6,.2],wL:1,wR:1,tL:[.17,.04,.18],tR:[-.17,.04,.22],pL:[.6,-.6,-.4],pR:[-.6,-.6,-.4],fLw:1,fRw:1,yL:-.6,yR:.6,gL:.2,gR:.2,lv:0};
C2('fall',{dur:3.6,loop:false,k:[[0,{}],[.25,{h:.9,lean:-.05,ch:[-.08,0,0],hd:[-.15,0,0],aL:[-.3,0,.4],aR:[-.3,0,-.4],eL:-.5,eR:-.5}],
  [.7,{free:1,h:.52,lean:.25,fL:[.08,.06,.15,.0,'mid'],fR:[-.08,-.02,-.15,.0,'mid'],kL:[.2,0],kR:[-.2,0]}],[.95,{h:.42,lean:.35,fL:[.08,-.25,.2,1.2,'toe'],fR:[-.08,-.25,-.2,1.2,'toe'],aL:[-.9,0,.3],aR:[-.9,0,-.3],eL:-.3,eR:-.3,hd:[.1,0,0]}],
  [1.25,{h:.3,lean:1.1,pz:.04,fL:[.08,-.42,.3,1.4,'toe'],fR:[-.08,-.42,-.3,1.4,'toe'],wL:1,wR:1,tL:[.15,.04,.3],tR:[-.15,.04,.3],pL:[.6,-.6,-.4],pR:[-.6,-.6,-.4],fLw:1,fRw:1,nk:-.4}],[1.6,FLAT],[3.6,FLAT]]});
// get up from lying face down: push up, bring a knee under, plant the foot, stand
C2('getup',{dur:4,loop:false,k:[[0,FLAT],[.5,{}],[1.1,{...PRN,h:.36,lean:1.0,ch:[-.2,0,0],tL:[.13,.04,.3],tR:[-.13,.04,.3],nk:-.3}],[1.6,{h:.42,lean:.75,fL:[.08,-.12,.2,1.0,'toe'],fR:[-.08,-.28,-.2,1.3,'toe'],kL:[.3,0],kR:[-.2,-1],ch:[0,0,0]}],
  [2.1,{free:0,...KNEEL,lean:.4,fL:[.075,.08,.12,0,'mid'],fR:[-.075,-.24,-.12,1.25,'toe'],wL:1,wR:0,tL:[.11,.33,.2],pL:[.6,-.3,-.4],aR:[-.3,0,-.3],eR:-.6,fLw:0,fRw:0,lv:1}],
  [2.8,{...DEF_POSE,h:.9,lean:.25,fL:[.075,.08,.12,0,'mid'],fR:[-.075,-.06,-.12,.4,'toe'],wL:0,lv:1}],[3.3,{h:.985,lean:.02,fR:[-.075,-.02,-.12,0,'mid']}],[4,{}]]});
// surrender: slowly raise open hands to head height, palms out
C2('surrender',{dur:4,k:[[0,{}],[.4,{}],[1.2,{wL:1,wR:1,tL:[.2,.9,.03],tR:[-.2,.9,.03],pL:[.8,-.6,0],pR:[-.8,-.6,0],hL:[-.4,0,0],hR:[-.4,0,0],gL:0,gR:0,lean:-.02,hd:[.05,0,0]}],[3.2,{}],[4,{...ARMS0,wL:0,wR:0,hd:[-.02,0,0]}]]});

C2('stop',{dur:3,loop:false,k:[[0,{}]]});
CLIPS.stop.pose=(t,s)=>{const r=S0();walkLike(r,t+.13,{...RUN,SL:legLen()*(RUN.slK||2.2)});if(t<1.0){Object.assign(s,r);return;}
 const p=S0();solveP(p,{...DEF_POSE,...KP(t,[[1.0,{h:.9,lean:.2,pz:0,fL:[.07,.18,.12,-.2,'heel',.03],fR:[-.07,-.25,-.12,.5,'toe',.1],aL:[-.6,0,.15],aR:[.5,0,-.15],eL:-1.3,eR:-1.2,lv:1}],
  [1.25,{h:.82,lean:-.1,pz:.12,fR:[-.08,.32,-.15,-.15,'heel'],aL:[-.9,0,.4],aR:[-.9,0,-.4],eL:-.7,eR:-.7}],[1.5,{h:.86,lean:-.04,pz:.24,fL:[.08,.3,.15,0,'mid'],fR:[-.08,.33,-.15,0,'mid']}],
  [2.2,{h:.985,lean:.02,pz:.27,aL:[.03,0,.08],aR:[.03,0,-.08],eL:-.2,eR:-.2}],[3,{}]])});const w=ss((t-1.0)/.25);Object.assign(s,mixS(r,p,w));s.scroll=r.scroll*(1-w);s.fin=1;};

// ---------- turning in other states: the same order (upper body -> neck -> hips/legs spring back) ----------
const TW={spring:(u,z=.8,w=4.6)=>{if(u<=0)return 0;const wd=w*Math.sqrt(1-z*z);return 1-Math.exp(-z*w*u)*(Math.cos(wd*u)+z*w/wd*Math.sin(wd*u));}};
// angles for a list of turns [[startTime,a0,a1],...]; k scales the timing (slower when crouched)
TW.ang=(t,list,k=1)=>{let Y=0,C=0,H=0;for(const[ts,a0,a1]of list){if(t<ts)break;const d=a1-a0,u=(t-ts)/k;H=a0+d*ss(u/.8);C=a0+d*ss((u-.1)/1.0);Y=a0+d*TW.spring(u-.34);}return{Y,C,H};};
TW.steps=(list,k=1,n=4,sw=.28)=>{const st=[];for(const[ts,a0,a1]of list){const d=a1-a0;for(let i=0;i<n;i++){const s0=ts+(.36+i*.19)*k,s1=s0+sw*k;const y=a0+d*TW.spring((s1-ts)/k-.34);st.push({k:i%2?'R':'L',s0,s1,tgt:i>=n-2?a1:Math.min(a1,y+.25)});}}return st;};
TW.foot=(st,k,t,lift=.03)=>{let a=0,l=0;for(const s of st){if(s.k!==k)continue;if(t>=s.s1){a=s.tgt;continue;}if(t>s.s0){const u=(t-s.s0)/(s.s1-s.s0);a=a+(s.tgt-a)*ss(u);l=lift*Math.sin(Math.PI*u);}break;}return{a,l};};
const rotF=(f,a,l)=>{const x=f[0]*Math.cos(a)+f[1]*Math.sin(a),z=-f[0]*Math.sin(a)+f[1]*Math.cos(a);return[x,z,f[2]+a,f[3],f[4],(f[5]||0)+l,f[6]||0];};
function addMotionAfter(after,id,cat,name){const i=MOTIONS.findIndex(m=>m.id===after);MOTIONS.splice(i+1,0,{id,name,cat});}
// crouched turn: same sequence, smaller quicker steps on the balls of the feet, slower overall
{const L=[[.3,0,Math.PI],[2.9,Math.PI,2*Math.PI]],K=1.25,ST=TW.steps(L,K);
 clip('turn_crouch','基本','しゃがみ旋回',{dur:5.6});addMotionAfter('turn','turn_crouch','基本','しゃがみ旋回');
 C2('turn_crouch',{dur:5.6,k:[[0,{}]]});
 CLIPS.turn_crouch.pose=(t,s)=>{const{Y,C,H}=TW.ang(t,L,K);const fl=TW.foot(ST,'L',t,.025),fr2=TW.foot(ST,'R',t,.025);
  solveP(s,{...DEF_POSE,...CRCH,pry:0,fL:rotF(CRCH.fL,fl.a-Y,fl.l),fR:rotF(CRCH.fR,fr2.a-Y,fr2.l),ch:[CRCH.ch[0],(C-Y)*.6,0],hd:[CRCH.hd[0],H-Y,0],lv:1});s.yaw=Y;};}
/* 2026-11-28: 体の向き Y は腰（pry）ではなく体全体（yaw）で回す。腰の角度は「前かがみを先に、向きを後に」掛ける順番なので、
   かがんだまま腰を回すと前かがみが横倒しに変わっていた。足の置き場所は体全体の向きの分を打ち消して、床に対して今までと同じ所に。
   頭は胸に対して H-C（水平に保つ処理が胸のひねりの分を引くので、体全体に対して H-Y を渡す） *//* 胸のひねりは 35% に（2026-11-28: 前へかがんだまま胸を大きくひねると、傾いた軸で回って上体が横倒しに見え、腕が突き出た） *//* 頭の左右: 水平に保つ処理（lv）が体の向き（Y と胸の C-Y）の分を引くので、その分を足して胸に対して H-C にする（2026-11-28: 以前は体が回った分だけ首が逆にねじれ、半周で頭が真後ろを向いた） */
// walking with 90° turns: head looks into the new direction, chest follows, hips swing round and the path bends.
// planted feet stay fixed on the (moving) ground while the body rotates above them
{const SEG=2.1,T=SEG*4,L=[0,1,2,3].map(i=>[i*SEG+.9,i*Math.PI/2,(i+1)*Math.PI/2]),KT=.9;
 const Yat=t=>TW.ang(((t%T)+T)%T,L,KT).Y+Math.floor(t/T)*2*Math.PI;
 let GT=null;const G=t=>{const v=legLen()*1.0/WALK.T;if(!GT||GT.v!==v){GT={v,a:[[0,0]]};const n=Math.ceil(T*2*240);let x=0,z=0;for(let i=1;i<=n;i++){const tt=(i-.5)/240-T;const y=Yat(tt+T)-2*Math.PI;x-=v*Math.sin(y)/240;z-=v*Math.cos(y)/240;GT.a.push([x,z]);}}
  const f=(t+T)*240,i0=Math.max(0,Math.min(GT.a.length-2,Math.floor(f))),w=f-i0;const a=GT.a[i0],b=GT.a[i0+1];return[a[0]+(b[0]-a[0])*w,a[1]+(b[1]-a[1])*w];};
 const ry=(p,a)=>new V3(p.x*Math.cos(a)+p.z*Math.sin(a),p.y,-p.x*Math.sin(a)+p.z*Math.cos(a));
 const qy=a=>new THREE.Quaternion().setFromAxisAngle(new V3(0,1,0),a);
 clip('turn_walk','基本','歩きながら方向転換',{dur:T});addMotionAfter('turn_crouch','turn_walk','基本','歩きながら方向転換');
 C2('turn_walk',{dur:T,k:[[0,{}]]});
 CLIPS.turn_walk.pose=(t,s)=>{const o={...WALK,SL:legLen()*1.0},Tw=o.T,v=o.SL/Tw;walkLike(s,t,o);const Y=Yat(t);const{C,H}=TW.ang(t,L,KT);s.yaw=Y;
  s.chq=[s.chq[0],s.chq[1]+(C-Y),s.chq[2]];s.head=[s.head[0],s.head[1]+(H-C),s.head[2]];
  const stanceLocal=(k,tt,u,tl)=>{const g=gaitFoot(u,{...o,x:k==='L'?o.sw:-o.sw,yaw:k==='L'?o.toeOut:-o.toeOut});const Ag=g.A.clone();Ag.z+=v*(tt-tl);
   const Yl=Yat(tl),g0=G(tl),g1=G(tt);const W=ry(Ag,Yl);W.x+=g1[0]-g0[0];W.z+=g1[1]-g0[1];return{A:ry(W,-Yat(tt)),q:qy(Yl-Yat(tt)).multiply(g.q)};};
  const Rp=pelQ(s),pole=new V3(0,0,1).applyQuaternion(Rp);
  for(const k of['L','R']){const u=fr(t/Tw+(k==='L'?0:.5));const tl=t-u*Tw;let A,q;
   if(u<o.st){({A,q}=stanceLocal(k,t,u,tl));}
   else{const g=gaitFoot(u,{...o,x:k==='L'?o.sw:-o.sw,yaw:k==='L'?o.toeOut:-o.toeOut});const tto=tl+o.st*Tw;const e=stanceLocal(k,tto,o.st-1e-4,tl);
    const g0=gaitFoot(o.st-1e-4,{...o,x:k==='L'?o.sw:-o.sw,yaw:k==='L'?o.toeOut:-o.toeOut});const w=ss((u-o.st)/(1-o.st));
    A=g.A.clone().add(e.A.clone().sub(g0.A).multiplyScalar(1-w));q=g.q.clone().slerp(e.q.clone().multiply(g0.q.clone().invert()).multiply(g.q),1-w);}
   leg3(s,k,A,q,pole.clone().add(new V3(k==='L'?.12:-.12,0,0)));}
  s.scroll=v*Math.cos(Y);s.scrollX=v*Math.sin(Y);};}
// aiming while turning: the upper body + gun turn as one unit toward the new direction, the feet catch up underneath
{const L=[[.5,0,Math.PI/2],[2.7,Math.PI/2,Math.PI],[4.9,Math.PI,3*Math.PI/2],[7.1,3*Math.PI/2,2*Math.PI]],T=9.3,ST=TW.steps(L,1);
 clip('turn_aim','銃','構えたまま旋回',{dur:T});addMotionAfter('hg_walk','turn_aim','銃','構えたまま旋回');
 C2('turn_aim',{dur:T,k:[[0,{}]]});
 CLIPS.turn_aim.pose=(t,s)=>{M2.hg_aim(s,t);const{C}=TW.ang(t,L,.85);s.yaw=C;const fc=s._fc;if(!fc)return;
  const Rp=pelQ(s),pole=new V3(0,0,1).applyQuaternion(Rp);
  for(const k of['L','R']){const f=TW.foot(ST,k,t,.03);const d=f.a-C;const c0=fc[k].C.clone();const cz=new V3(c0.x*Math.cos(d)+c0.z*Math.sin(d),0,-c0.x*Math.sin(d)+c0.z*Math.cos(d));cz.y=f.l;
   const q=new THREE.Quaternion().setFromAxisAngle(new V3(0,1,0),d).multiply(fc[k].q);leg3(s,k,ankleFor(cz,q,fc[k].piv),q,pole.clone().add(new V3(k==='L'?.15:-.15,0,0)));}};}
// ===================== weapons in any stance / movement =====================
// rifle through the scope: right eye behind the eyepiece, cheek down on the stock, gun level
function eyeR(s){const n=s.neck||[0,0,0],h=s.head||[0,0,0];const e=new V3(-.034,.104,.092).multiplyScalar(headScale*PROP.head).applyEuler(new THREE.Euler(h[0],h[1],h[2]));e.y+=.085*NY;e.applyEuler(new THREE.Euler(n[0],n[1],n[2]));return c2p(s,e.add(new V3(0,(.48-.22)*PROP.torso,0)));}
function scopePose(s,r=0){const G=GUN.rf;const ext=Math.max(1,.85/PROP.arms);s.armExt=ext;
 const lv=-(s.neck[0]+(s.spine||0)+s.lean);s.head=[lv+.1,-(s.pry||0)*.9+.06,.22];// cheek weld: head tipped onto the stock
 const ex=-s.lean-G.kick*r,ey=-(s.pry||0);const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(ex,ey,0,'YXZ'));
 const E=eyeR(s);const P=E.sub(new V3(0,.072*PROP.gun,GUN.rf.sz*PROP.gun).applyQuaternion(q));P.addScaledVector(new V3(0,0,1).applyQuaternion(q),-G.back*r);
 const LU0=LU,LF0=LF;LU*=ext;LF*=ext;try{const T=gunTargets(s,G,q,P);armIK(s,'R',T.R.W,s.poleR||G.poleR,T.R.qd);armIK(s,'L',T.L.W,s.poleL||G.poleL,T.L.qd);}finally{LU=LU0;LF=LF0;}
 s.gunType='rf';s.gunP=[P.x,P.y,P.z];s.gunR=[ex,ey,0];s.gripL=1;s.gripR=1;}
// shot timing per weapon
const FIRE={hg:{times:[.5,1.1,1.7],dur:2.4,k:16},rf:{times:[.6,1.5],dur:2.4,k:22}};
const recoil=(wp,t)=>{const F=FIRE[wp];const u=t%F.dur;let b=9;for(const x of F.times)if(x<=u)b=Math.min(b,u-x);return Math.exp(-b*F.k);};
// fold the chest twist into the spine so the gun solver (pelvis/spine based) sees the real chest
function settleForAim(s,st){s.spine=(s.spine||0)+((s.chq&&s.chq[0])||0);s.chq=[0,0,0];if(st==='crouch')s.spine-=.28;if(st==="stand")s.spine=s.spine*.5;}
function weaponLayer(s,t,o){if(!o.wp)return;const r=o.md==='fire'?recoil(o.wp,t):0;
 if(o.md==='low'){// low ready: gun in both hands, muzzle down in front
  settleForAim(s,o.st);s.neck=[.05,0,0];s.head=[-(s.lean+(s.spine||0)+.05)+.1,-(s.pry||0),0];gunPose(s,o.wp,o.wp==='hg'?-2.2:-7.5);s.gunHold=o.wp;return;}
 settleForAim(s,o.st);
 if(o.wp==='hg'&&o.st==='prone'){s.neck=[-.9,0,0];s.head=[-(s.neck[0]+(s.spine||0)+s.lean)+.05,0,0];hgAtEye(s,r);}
 else if(o.wp==='hg'){s.neck=[HGP.neck,0,0];s.head=[-(HGP.neck+(s.spine||0)+s.lean)+HGP.head,-(s.pry||0),0];s.shO=[.02,HGP.shy,HGP.shz];s.shOL=[.02,HGP.shy,HGP.shz+HGP.shzL];s.shOR=[.02,HGP.shy,HGP.shz];s.reach=HGP.reach;s.poleR=[HGP.pRx,HGP.pRy,0];s.poleL=[HGP.pLx,HGP.pLy,0];gunPose(s,'hg',r);}
 else{s.neck=[o.st==='prone'?-.9:.1,0,0];scopePose(s,r);}
 if(o.md==='fire'){const tm=FIRE[o.wp];const u=t%tm.dur;let dn=9,sn=9;for(const x of tm.times){if(x>u)dn=Math.min(dn,x-u);else sn=Math.min(sn,u-x);}const f=(a,b,x)=>ss((x-a)/(b-a));s.trig=Math.max(f(.24,.1,dn),f(.22,.1,sn));s.pull=Math.max(f(.07,0,dn),f(.09,0,sn));}}
// lower body generators
const AIMWALK={rot:.02,obl:.015,sway:.006,bob:.003,arm:0};
function lowerBody(s,t,o){const aim=o.wp&&o.md!=='low';
 if(o.st==='stand'){if(o.mv==='walk')walkLike(s,t,{...WALK,SL:legLen()*(aim?.75:1),...(o.wp?AIMWALK:{})});else if(o.mv==='run')walkLike(s,t,{...RUN,SL:legLen()*2.2,...(o.wp?{arm:0}:{})});else M2.idle(s,t);}
 else if(o.st==='crouch'){if(o.mv==='walk')walkLike(s,t,{...SNEAK,SL:legLen()*.62,...(o.wp?{...AIMWALK,lean:.32,chestX:0}:{})});else M2.crouch(s,t);}
 else{const P={...DEF_POSE,...PRN};if(o.mv==='walk'){crawlMod(t,P);if(o.wp){P.scroll*=.45;}}solveP(s,P);}}
function comboPose(s,t,o){lowerBody(s,t,o);weaponLayer(s,t,o);}
// representative combinations in the motion list (full free combination comes with the new UI)
const COMBOS=[['cb_cw_hg','しゃがみ歩き＋拳銃',{st:'crouch',mv:'walk',wp:'hg',md:'aim'}],['cb_cw_rf','しゃがみ歩き＋ライフル',{st:'crouch',mv:'walk',wp:'rf',md:'aim'}],
 ['cb_cw_hgf','しゃがみ歩きで撃つ（拳銃）',{st:'crouch',mv:'walk',wp:'hg',md:'fire'}],['cb_cr_rf','ほふく前進＋ライフル',{st:'prone',mv:'walk',wp:'rf',md:'aim'}],['cb_cr_hg','ほふく前進＋拳銃',{st:'prone',mv:'walk',wp:'hg',md:'aim'}],
 ['cb_w_low','歩く（拳銃を下げて）',{st:'stand',mv:'walk',wp:'hg',md:'low'}],['cb_r_rf','走る（ライフル携行）',{st:'stand',mv:'run',wp:'rf',md:'low'}],['cb_c_rf','しゃがみ構え（ライフル）',{st:'crouch',mv:'idle',wp:'rf',md:'fire'}]];
{let after='turn_aim';for(const[id,name,o]of COMBOS){const dur=o.mv==='walk'?(o.st==='prone'?1.8/(o.wp?.45:1)*.45*1:o.st==='crouch'?SNEAK.T:WALK.T)*(o.st==='prone'?1:2):o.mv==='run'?RUN.T*2:2.4;
 clip(id,'銃',name,{dur:Math.max(dur,o.md==='fire'?2.4:dur),...(o.md==='fire'?{shots:{type:o.wp,times:FIRE[o.wp].times}}:{})});CLIPS[id].pose=(t,s)=>comboPose(s,t,o);CLIPS[id].v2=true;addMotionAfter(after,id,'銃',name);after=id;}}
// rifle aiming everywhere goes through the scope
M2.rf_aim=(s,t)=>{M2.idle(s,t);const r=t<.5?0:(()=>{const u=(t-.5)%1.4;const k=u<.1?0:u<.2?.1:.2;return Math.exp(-(u-k)*24);})();s.fL=null;
 const P={...DEF_POSE,fL:[.08,.1,.3,0,'mid'],fR:[-.08,-.12,-.2,0,'mid'],pry:-.15,lean:.08};solveP(s,P);settleForAim(s,'stand');s.neck=[.1,0,0];scopePose(s,r);{const tm=trigTiming('rf_aim',t);s.trig=tm.trig;s.pull=tm.pull;}};
M2.rf_walk=(s,t)=>{walkLike(s,t,{...WALK,SL:legLen()*.7,...AIMWALK});settleForAim(s,'stand');s.neck=[.1,0,0];scopePose(s,0);};
{const c=CLIPS.prone_shoot;c.pose=(t,s)=>{solveP(s,{...DEF_POSE,...PRN,wL:0,wR:0});settleForAim(s,'prone');s.neck=[-.9,0,0];scopePose(s,Math.exp(-since(SHB,t)*24));};}
{const c=CLIPS.tranq;c.pose=(t,s)=>{solveP(s,{...DEF_POSE,...KNEEL,h:kneelH(.12),lean:.12});settleForAim(s,'crouch');s.spine+=.28;s.neck=[.1,0,0];scopePose(s,Math.exp(-since(SHT,t)*10)*1.6);};}

// handgun held out in front of the eyes in world terms (used lying prone, where the standing solver does not apply)
function hgAtEye(s,r){const G=GUN.hg;const ext=Math.max(1,.85/PROP.arms);s.armExt=ext;const Rp=pelQ(s),Ri=Rp.clone().invert();
 const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(-s.lean-G.kick*r,0,0,'YXZ'));const P=eyeP(s).add(new V3(0,-.045-.006*r,.2-G.back*r).applyQuaternion(Ri));
 const LU0=LU,LF0=LF;LU*=ext;LF*=ext;try{const T=gunTargets(s,G,q,P);armIK(s,'R',T.R.W,[-1.3,.3,0],T.R.qd);armIK(s,'L',T.L.W,[1.3,.3,0],T.L.qd);}finally{LU=LU0;LF=LF0;}
 s.gunType='hg';s.gunP=[P.x,P.y,P.z];s.gunR=[-s.lean-G.kick*r,0,0];s.gripL=1;s.gripR=1;}
// 通気口の専用モーション（通気口に入る・中をほふく）は外す（2026-11-28 Shuji「どうせ匍匐でしか行けないから専用のはいらない。要は激狭の場所なだけ」）。
// 通気口は「伏せでしか通れない狭い場所」として、ふつうのほふく前進で進む
for(const id of['vent_in','vent']){const i=MOTIONS.findIndex(m=>m.id===id);if(i>=0)MOTIONS.splice(i,1);delete CLIPS[id];}
// ===== ドアを少し開けて覗く 案（2026-11-28 Shuji「まだ覗いていない。難しいなら案出して」） =====
// ドアは手前（プレイヤー側）へ開く。隙間はドアの取っ手側の端と左の柱の間（-x 側）。3 頭身は頭が大きい（直径 約 .36）ので、
// 頭が通るまでドアを開け、顔が壁の面（z=.32）より向こうへ出るよう、体ごと隙間へ寄せる
function doorProps(P){const c=0x6b6f78,z=.32/GS;bx(P.g,.5/GS,1.4/GS,.08/GS,-.55/GS,.7/GS,z,c);bx(P.g,.5/GS,1.4/GS,.08/GS,.55/GS,.7/GS,z,c);bx(P.g,.6/GS,.12/GS,.08/GS,0,1.34/GS,z,c);
 const dg=new THREE.Group();dg.position.set(.3/GS,0,z);P.g.add(dg);bx(dg,.6/GS,1.28/GS,.03/GS,-.3/GS,.64/GS,0,0x8a6a48);cyl(dg,.012/GS,.07/GS,-.54/GS,.48/GS,-.035/GS,0x999999,[PI/2,0,0]);P.door=dg;window.__PD=P;}
const DOORV={
 A:{name:'ドアを開けて覗く 案A 柱に隠れて片目で覗く',ang:-.9,k:[[1.9,{lean:.22,px:-.3,pz:.05,h:.97,prz:-.12,ch:[.06,0,-.12],nk:.04,hd:[-.1,.15,-.15],fL:[-.22,.1,.1,0,'mid'],fR:[-.38,-.06,-.12,.3,'toe'],wL:1,tL:[-.34,.6,.26],pL:[.6,-.4,-.4],gL:.6}],[3.5,{hd:[-.1,.3,-.15]}]]},
 B:{name:'ドアを開けて覗く 案B しゃがんで低い所から覗く',ang:-1.0,k:[[1.9,{...CRCH,lean:.55,px:-.1,pz:.1,h:.6,ch:[.08,0,0],nk:-.05,hd:[-.1,.1,0],lv:1,fL:[-.02,.14,.1,.3,'toe'],fR:[-.18,-.04,-.12,.3,'toe'],wL:1,tL:[-.28,.32,.3],pL:[.6,-.4,-.4],gL:.6}],[3.5,{hd:[-.1,.3,0]}]]},
 C:{name:'ドアを開けて覗く 案C 半身を入れて覗く',ang:-1.3,k:[[1.9,{lean:.2,px:-.12,pz:.24,h:.97,ch:[.06,0,0],pry:-.25,nk:.05,hd:[-.1,.35,0],fL:[-.04,.32,.1,0,'mid'],fR:[-.2,.06,-.1,.3,'toe'],wL:1,tL:[-.3,.68,.34],pL:[.6,-.4,-.4],gL:.6}],[3.5,{hd:[-.1,.6,0]}]]}};
for(const[v,D]of Object.entries(DOORV)){const id='door_'+v;const A=t=>K([[0,0],[1.1,0],[1.9,D.ang],[3.6,D.ang],[4.3,0],[5,0]],t);
 clip(id,'遮蔽・隠密',D.name,{dur:5,flip:1});addMotionAfter(v==='A'?'door':'door_'+String.fromCharCode(v.charCodeAt(0)-1),id,'遮蔽・隠密',D.name);
 C2(id,{dur:5,flip:1,props:doorProps,upd:(t,P)=>{P.door.rotation.y=A(t);},
  mod:(t,P)=>{const a=A(t);const hx=.3-.54*Math.cos(a)-.035*Math.sin(a),hz=.32+.54*Math.sin(a)-.035*Math.cos(a);const w=t<1.0?ss(t/1.0):t<4.3?1:1-ss((t-4.3)/.3);P.wR=w;P.tR=[hx,.47,hz-.05];P.pR=[-.6,-.5,-.4];P.hR=[0,-.6,0];P.gR=.7;},
  k:[[0,{fL:[.07,.04,.12,0,'mid'],fR:[-.07,.02,-.12,0,'mid']}],[.5,{}],[1.0,{lean:.05}],...D.k,[4.2,{lean:.05,pry:0,px:0,pz:0,h:.985,ch:[0,0,0],nk:.02,hd:[0,0,0],wL:0,fL:[.07,.04,.12,0,'mid'],fR:[-.07,.02,-.12,0,'mid']}],[5,{}]]});}
// 双眼鏡を覗く は使わない（2026-11-28 Shuji「双眼鏡モーション、削除。使わない」）
{const i=MOTIONS.findIndex(m=>m.id==='bino');if(i>=0)MOTIONS.splice(i,1);delete CLIPS.bino;}
