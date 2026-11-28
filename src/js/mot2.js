// ===================== motion engine v2 (procedural, physically grounded) =====================
const M2={};const _q1=new THREE.Quaternion(),_q2=new THREE.Quaternion(),_e1=new THREE.Euler(),_m4=new THREE.Matrix4();
const TAU2=Math.PI*2,ss=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);},lerp=(a,b,t)=>a+(b-a)*t,cl=(x,a,b)=>Math.max(a,Math.min(b,x));
const fr=x=>x-Math.floor(x);
const herm2=(p0,p1,m0,m1,t)=>{const t2=t*t,t3=t2*t;return(2*t3-3*t2+1)*p0+(t3-2*t2+t)*m0+(-2*t3+3*t2)*p1+(t3-t2)*m1;};
// foot geometry in foot-local space (sole height, heel z, ball z, toe z)
var FG=null;function footGeo(){if(FG)return FG;const b=new THREE.Box3();const f=B.footL;f.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(f.matrixWorld).invert();
 f.traverse(m=>{if(m.isMesh&&m.visible&&m.geometry){m.geometry.computeBoundingBox();b.union(m.geometry.boundingBox.clone().applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv,m.matrixWorld)));}});
 FG={sole:b.min.y,top:b.max.y,heel:b.min.z+.012,toe:b.max.z-.01,ball:b.min.z+(b.max.z-b.min.z)*.7};return FG;}
function pelQ(s){return _q1.setFromEuler(_e1.set(s.lean||0,s.pry||0,s.prz||0,'XYZ')).clone();}
function pelP(s){return new V3(s.pxo||0,s.py,s.pzo||0);}
// foot world quaternion from yaw/pitch/roll (pitch + = toe down)
function footQ(yaw,pitch,roll){return new THREE.Quaternion().setFromEuler(new THREE.Euler(pitch,yaw,roll||0,'YXZ'));}
// ankle position so that the given pivot of the foot touches point C
function ankleFor(C,q,piv){if(piv==='ankle')return C.clone();const g=footGeo();const z=piv==='heel'?g.heel:piv==='toe'?g.toe:piv==='ball'?g.ball:(g.heel+g.ball)/2;return C.clone().sub(new V3(0,g.sole,z).applyQuaternion(q));}
// 3D two-bone leg IK; A ankle target (root space), fq foot world quat, poleW knee direction
function leg3(s,k,A,fq,poleW){const Rp=pelQ(s),P=pelP(s);const hipL=B['thigh'+k].position,L1_=B['shin'+k].position.length(),L2_=B['foot'+k].position.length();
 const H=P.clone().add(hipL.clone().applyQuaternion(Rp));const D=A.clone().sub(H);let d=D.length();const dmax=L1_+L2_-1e-4;if(d>dmax){if(window.__clamp)window.__clamp.push([k,+(d/dmax).toFixed(3)]);d=dmax;}const dir=D.normalize();
 const a=(L1_*L1_+d*d-L2_*L2_)/(2*d),h=Math.sqrt(Math.max(0,L1_*L1_-a*a));let pp=(poleW||new V3(0,0,1).applyQuaternion(Rp)).clone();pp.sub(dir.clone().multiplyScalar(pp.dot(dir)));if(pp.lengthSq()<1e-8)pp.set(0,0,1);pp.normalize();
 const Kn=H.clone().addScaledVector(dir,a).addScaledVector(pp,h);const d1=Kn.clone().sub(H).normalize(),Akn=H.clone().addScaledVector(dir,d),d2=Akn.clone().sub(Kn).normalize();
 const X=new V3().crossVectors(pp,d1).normalize(),Y=d1.clone().negate(),Z=new V3().crossVectors(X,Y).normalize();const Wt=new THREE.Quaternion().setFromRotationMatrix(_m4.makeBasis(X,Y,Z));
 const lt=Rp.clone().invert().multiply(Wt);_e1.setFromQuaternion(lt,'XYZ');s['thigh'+k]=[_e1.x,_e1.y,_e1.z];
 s['_kn'+k]=Kn; const kn=Math.acos(cl(d1.dot(d2),-1,1));s['shin'+k]=[kn,0,0];const Ws=Wt.clone().multiply(new THREE.Quaternion().setFromAxisAngle(new V3(1,0,0),kn));
 const lf=Ws.invert().multiply(fq);_e1.setFromQuaternion(lf,'XYZ');s['foot'+k]=[_e1.x,_e1.y,_e1.z];return d/dmax;}
// highest pelvis y for which the foot target is still reachable (leg 99.5% straight)
function pyLimit(s,k,A){const Rp=pelQ(s);const h=B['thigh'+k].position.clone().applyQuaternion(Rp);const r=(B['shin'+k].position.length()+B['foot'+k].position.length())*.995;
 const dx=(s.pxo||0)+h.x-A.x,dz=(s.pzo||0)+h.z-A.z;const q=r*r-dx*dx-dz*dz;return q>0?A.y+Math.sqrt(q)-h.y:A.y-h.y;}
// stand height: pelvis height with straight legs (ankle under hip)
function legLen(){return B.shinL.position.length()+B.footL.position.length();}
function hipDrop(){return -B.thighL.position.y;}
function standPy(f){return -footGeo().sole+legLen()*f+hipDrop();}
// ---------- gait foot (one foot), u in [0,1) from heel strike; returns {C,piv,pitch,y(ankle lift)} ----------
// st: stance fraction, SL: stride length (per cycle), side x, clearance, run flag
function gaitFoot(u,o){const st=o.st,SL=o.SL,x=o.x,yaw=o.yaw||0;const hz=o.hs??SL*st*(o.hsK??.5),toz=hz-SL*st;const g=footGeo();
 if(u<st){const v=u/st;const z=hz-SL*st*v;// contact moves with ground
  if(!o.run){if(v<.12){const w=ss(v/.12);return{A:ankleFor(new V3(x,0,z+(g.heel-(g.heel+g.ball)/2)*0),footQ(yaw,lerp(-o.hsP,0,w),0),'heel'),pitch:lerp(-o.hsP,0,w),q:footQ(yaw,lerp(-o.hsP,0,w),0),stance:1};}
   if(v<.62){return{A:ankleFor(new V3(x,0,z),footQ(yaw,0,0),'heel'),q:footQ(yaw,0,0),stance:1};}
   const w=(v-.62)/.38,p=o.toP*w*w;const dd=g.toe-g.heel;return{A:ankleFor(new V3(x+Math.sin(yaw)*dd,0,z+Math.cos(yaw)*dd),footQ(yaw,p,0),'toe'),q:footQ(yaw,p,0),stance:1};}
  else{const p=v<.2?lerp(-o.hsP,0,ss(v/.2)):v>.55?o.toP*((v-.55)/.45)**1.5:0;const dm=(g.heel+g.ball)/2-g.heel,dt=g.toe-g.heel,sy=Math.sin(yaw),cy=Math.cos(yaw);return{A:v<.55?ankleFor(new V3(x+sy*dm,0,z+cy*dm),footQ(yaw,p,0),'mid'):ankleFor(new V3(x+sy*dt,0,z+cy*dt),footQ(yaw,p,0),'toe'),q:footQ(yaw,p,0),stance:1};}}
 // swing: from toe-off ankle to next heel strike ankle
 const w=(u-st)/(1-st);const a0=gaitFoot(st-1e-4,o).A,a1=gaitFoot(0,{...o}).A;const e=ss(w);
 if(o.run){// running swing: heel recovery toward the buttock first (foot stays behind the hip), then the knee drives forward,
  // the shank swings out and the foot paws back to land under the body moving with the ground
  const vg=SL*(1-st);const w0=.18;let z;if(w<w0)z=a0.z-vg*w;else{const zb=a0.z-vg*w0;z=herm2(zb,a1.z,-vg*(1-w0)*.6,-vg*(1-w0),(w-w0)/(1-w0));}
  const H=o.recH||.15;const y=lerp(a0.y,a1.y,e)+H*Math.pow(Math.sin(Math.PI*Math.pow(w,.75)),1.15);
  const p=w<.45?lerp(o.toP,o.toP*.9+.25,ss(w/.45)):lerp(o.toP*.9+.25,-o.hsP,ss((w-.45)/.55));
  return{A:new V3(lerp(a0.x,a1.x,e),y,z),q:footQ(yaw,p,0),stance:0};}
 const A=new V3(lerp(a0.x,a1.x,e),lerp(a0.y,a1.y,e)+o.clr*Math.sin(Math.PI*Math.min(1,w*1.08))**(o.run?.8:1.2)+(o.run?o.kick*Math.max(0,Math.sin(Math.PI*Math.min(1,w*(o.kw||1.6)))):0),herm2(a0.z,a1.z,-o.SL/o.T*(1-o.st)*o.T,-o.SL/o.T*(1-o.st)*o.T,w));
 const p=w<.35?lerp(o.toP,-.08,ss(w/.35)):lerp(-.08,-o.hsP,ss((w-.35)/.65));return{A,q:footQ(yaw,p,0),stance:0};}
function chestTw(s,x,y,z){s.chq=[x,y,z];}
// ---------------- locomotion ----------------
function walkLike(s,t,o){const T=o.T,ph=fr(t/T);const uL=ph,uR=fr(ph+.5);const SL=o.SL;const sw=o.sw;
 const fL=gaitFoot(uL,{...o,x:sw,yaw:o.toeOut}),fR=gaitFoot(uR,{...o,x:-sw,yaw:-o.toeOut});
 // pelvis
 if(o.dz){fL.A.z+=o.dz;fR.A.z+=o.dz;}
 const c2=Math.cos(TAU2*2*(ph-(o.run?.19:.15)));s.py=standPy(o.h)+(o.run?-o.bob:o.bob)*c2;s.lean=o.lean;
 s.pxo=o.sway*Math.cos(TAU2*(ph-.3));s.pzo=o.dz||0;s.pry=-o.rot*Math.cos(TAU2*ph);s.prz=o.obl*Math.cos(TAU2*(ph-.3));
 {const lim=Math.min(pyLimit(s,'L',fL.A),pyLimit(s,'R',fR.A));const k=.012;s.py=-k*Math.log(Math.exp(-s.py/k)+Math.exp(-lim/k));}
 const Rp=pelQ(s);const pole=new V3(0,0,1).applyQuaternion(Rp);
 leg3(s,'L',fL.A,fL.q,pole.clone().add(new V3(.12,0,0)));leg3(s,'R',fR.A,fR.q,pole.clone().add(new V3(-.12,0,0)));
 // chest counter-rotation & lateral counter-tilt
 chestTw(s,o.chestX||0,o.rot*(o.chRot||1.6)*Math.cos(TAU2*ph),-s.prz*.8);
 // arms: opposite to legs with lag
 const aL=Math.cos(TAU2*(ph-.5-o.lag)),aR=Math.cos(TAU2*(ph-o.lag));
 s.armL=[-o.arm*aL+o.armB,0,o.armOut];s.armR=[-o.arm*aR+o.armB,0,-o.armOut];
 s.foreL=[o.el-o.elA*Math.max(0,aL),0,0];s.foreR=[o.el-o.elA*Math.max(0,aR),0,0];
 s.handL=[o.hand||0,0,0];s.handR=[o.hand||0,0,0];s.gripL=s.gripR=o.grip??.25;if(o.trig!==undefined){s.trig=o.trig;s.pull=o.trig;}
 // head stabilisation: cancel trunk yaw & pitch
 s.neck=[o.neck||0,0,0];s.head=[-(o.lean+(o.chestX||0)+(o.neck||0))+(o.gaze||0),-(s.pry+s.chq[1])*.85,-(s.prz+s.chq[2])*.7];
 s.scroll=o.dz!==undefined?0:SL/T;s.fin=1;return s;}
const WALK={T:1.05,st:.62,sw:.066,toeOut:.1,hsP:.3,toP:.6,clr:.035,lean:.04,bob:.006,sway:.012,rot:.08,obl:.05,arm:.26,armB:.02,armOut:.1,lag:.04,el:-.2,elA:.22,h:1.0,gaze:.02};
const RUN={slK:2.8,T:.62,st:.38,sw:.085,toeOut:.06,hsP:.08,toP:.6,clr:.085,kick:.1,kw:1.2,recH:.21,run:1,lean:.42,chestX:.06,bob:.02,sway:.01,rot:.1,obl:.035,arm:.85,armB:-.02,armOut:.1,lag:.03,el:-1.5,elA:.15,h:.97,hsK:.3,neck:-.1,gaze:.03,grip:.9,trig:1,chRot:2.4};
const SNEAK={T:.85,slK:.8,st:.7,sw:.08,toeOut:.14,hsP:-.05,toP:.3,clr:.06,lean:.72,bob:.006,sway:.024,rot:.07,obl:.03,arm:.07,armB:-.62,armOut:.24,lag:.06,el:-1.15,elA:.08,h:.64,chestX:.12,neck:-.15,gaze:-.02,grip:.5,trig:.6};
// crouch dash: stays low, quicker steps and a longer reach, arms pumping a little
const CRUN={...SNEAK,T:.5,slK:1.45,st:.62,hsP:0,lean:.8,bob:.014,sway:.016,rot:.09,arm:.4,armB:-.3,el:-1.35,h:.66,hsK:.45,clr:.08};
function strideFor(o){return o.SL;}
M2.walk=(s,t)=>walkLike(s,t,{...WALK,SL:legLen()*1.0});
M2.run=(s,t)=>walkLike(s,t,{...RUN,SL:legLen()*2.2});
M2.sneak=(s,t)=>walkLike(s,t,{...SNEAK,SL:legLen()*.62});
// idle: relaxed contrapposto, breathing, very slow sway (no fidgeting)
M2.idle=(s,t)=>{const br=Math.sin(t*TAU2/4.2),sw=Math.sin(t*TAU2/9.5);
 s.py=standPy(.985)-.002*(br+1);s.lean=.02;s.pxo=-.012+.004*sw;s.pzo=0;s.pry=.04;s.prz=-.035;const Rp=pelQ(s),pole=new V3(0,0,1).applyQuaternion(Rp);
 leg3(s,'R',ankleFor(new V3(-.06,0,-.005),footQ(-.12,0,0),'mid'),footQ(-.12,0,0),pole);leg3(s,'L',ankleFor(new V3(.075,0,.035),footQ(.16,0,0),'mid'),footQ(.16,0,0),pole.clone().add(new V3(.25,0,0)));
 chestTw(s,-.012*br,-.05,.03);s.shO=[0,.004*(br+1),0];
 s.armL=[.04,0,.075+.004*br];s.armR=[.02,0,-.09-.004*br];s.foreL=[-.22,0,0];s.foreR=[-.18,0,0];s.handL=[.1,0,0];s.handR=[.08,0,0];s.gripL=s.gripR=.3;
 s.neck=[.02,0,0];s.head=[-.03+.006*br,-.06+.03*sw,.015];s.scroll=0;s.fin=1;return s;};
// crouch idle: balanced squat, heels slightly up, forearms near knees
M2.crouch=(s,t)=>{const br=Math.sin(t*TAU2/3.6);
 s.py=standPy(.985)*.52+.003*br;s.lean=.5;s.pxo=0;s.pzo=-.02;s.pry=0;s.prz=0;const Rp=pelQ(s),pole=new V3(0,0,1).applyQuaternion(Rp);
 leg3(s,'L',ankleFor(new V3(.08,0,.12),footQ(.22,.32,0),'toe'),footQ(.22,.32,0),pole.clone().add(new V3(.5,0,0)));leg3(s,'R',ankleFor(new V3(-.08,0,.03),footQ(-.22,.38,0),'toe'),footQ(-.22,.38,0),pole.clone().add(new V3(-.5,0,0)));
 chestTw(s,.05-.01*br,0,0);s.armL=[-.75,-.1,.28];s.armR=[-.55,.1,-.3];s.foreL=[-.9,0,0];s.foreR=[-1.0,0,0];s.handL=[.2,0,0];s.handR=[.2,0,0];s.gripL=.4;s.gripR=.4;
 s.neck=[-.25,0,0];s.head=[-(.5+.05+-.25)+.08+.004*br,0,0];s.scroll=0;s.fin=1;return s;};
// ---------------- pose DSL: keyframed poses solved with IK (feet planted, hands on targets) ----------------
function chestQW(s){const Rp=pelQ(s);const c=s.chq||[0,0,0];return Rp.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler((s.spine||0)+c[0],c[1],c[2],'XYZ')));}
function shoulderW(s,k){const Rp=pelQ(s);const O=pelP(s).add(new V3(0,CH_Y,0).applyQuaternion(Rp));return O.add(shPc(s,k).applyQuaternion(chestQW(s)));}
// arm 2-bone IK in root space. T hand(wrist) target, pole = elbow direction
function arm3(s,k,T,poleW,ext=1){const Qc=chestQW(s);const S=shoulderW(s,k);const l1=LU*ext,l2=LF*ext;const D=T.clone().sub(S);let d=Math.min(D.length(),l1+l2-1e-4);const dir=D.normalize();
 const a=(l1*l1+d*d-l2*l2)/(2*d),h=Math.sqrt(Math.max(0,l1*l1-a*a));const pp=poleW.clone().normalize();pp.sub(dir.clone().multiplyScalar(pp.dot(dir)));
 /* 肘を向ける向きが、肩から手への向きとほぼ重なると、肘の向きが決まらず 1 コマで反対側へ飛んでいた（2026-11-28: 背後から制圧）。
    重なりそうなときは「外・下」へ向ける控えの向きをなめらかに混ぜる */
 {const pl=pp.length();if(pl<.4){const fb=new V3(k==='L'?.6:-.6,-1,-.3).applyQuaternion(Qc);fb.sub(dir.clone().multiplyScalar(fb.dot(dir)));if(fb.lengthSq()>1e-8)pp.addScaledVector(fb.normalize(),(.4-pl)*2.5);}}
 if(pp.lengthSq()<1e-8)pp.set(0,0,-1);pp.normalize();
 const E=S.clone().addScaledVector(dir,a).addScaledVector(pp,h);const d1=E.clone().sub(S).normalize(),d2=S.clone().addScaledVector(dir,d).sub(E).normalize();
 const X=new V3().crossVectors(d1,pp).normalize();const Y=d1.clone().negate(),Z=new V3().crossVectors(X,Y).normalize();
 const Wa=new THREE.Quaternion().setFromRotationMatrix(_m4.makeBasis(X,Y,Z));const la=Qc.clone().invert().multiply(Wa);_e1.setFromQuaternion(la,'XYZ');
 const ang=Math.acos(cl(d1.dot(d2),-1,1));return{arm:[_e1.x,_e1.y,_e1.z],fore:[-ang,0,0]};}
// 肩の向き（オイラー角 XYZ）を「最短の回り方」で混ぜる（2026-11-28: キーの腕の向きと、手を目標へ届かせる計算の腕の向きを数字のまま混ぜていて、
// 同じ向きでも数字の表し方が入れ替わる瞬間に腕が一瞬で回っていた。背後から制圧で 1 コマに肘が 24cm 飛んだ）
const _sq1=new THREE.Quaternion(),_sq2=new THREE.Quaternion(),_se=new THREE.Euler();
function slerpE(a,b,t){_sq1.setFromEuler(_se.set(a[0],a[1],a[2],'XYZ'));_sq2.setFromEuler(_se.set(b[0],b[1],b[2],'XYZ'));_sq1.slerp(_sq2,t);_se.setFromQuaternion(_sq1,'XYZ');return[_se.x,_se.y,_se.z];}
function lerpV2(a,b,t){if(Array.isArray(a))return a.map((x,i)=>typeof x==='number'?x+(b[i]-x)*t:(t<.5?x:b[i]));if(typeof a==='number')return a+(b-a)*t;if(a&&typeof a==='object'){const o={};for(const k in a)o[k]=b&&k in b?lerpV2(a[k],b[k],t):a[k];for(const k in b)if(!(k in o))o[k]=b[k];return o;}return t<.5?a:b;}
// keyframes: [[t,pose],...]; each pose inherits from the previous one
// canonical foot: when the foot is flat or toe-down, express it by the toe-tip contact so interpolation never slides the sole
function canonFoot(f){if(!f||f[4]==='toe'||f[4]==='ankle'||f[3]<0)return f;const g=footGeo();const z=f[4]==='heel'?g.heel:f[4]==='ball'?g.ball:(g.heel+g.ball)/2;const d=g.toe-z;return[f[0]+Math.sin(f[2])*d,f[1]+Math.cos(f[2])*d,f[2],f[3],'toe',f[5]||0,f[6]||0];}
// 足の向きの値を「足首の位置」で表し直す（着き方の違うキーの間を、足首が連続に動くように補間するため）
function footToAnkle(f){if(!f||f[4]==='ankle')return f;const A=ankleFor(new V3(f[0],f[5]||0,f[1]),footQ(f[2],f[3],f[6]||0),f[4]||'mid');return[A.x,A.z,f[2],f[3],'ankle',A.y,f[6]||0];}
function KP(t,keys,ease=ss){let full=[];let acc={};for(const[k,p]of keys){acc={...acc,...p};if(acc.fL)acc.fL=canonFoot(acc.fL);if(acc.fR)acc.fR=canonFoot(acc.fR);full.push([k,acc]);}
 // あとのキーで初めて出てくる値は、それより前のキーでは決まった初期値（DEF_POSE など）とみなして補間する
 // （2026-11-28: 以前は区間の頭で一気にその値になり、手の向き・骨盤の傾き・頭の向きが 1 コマで飛んでいた。倒れる・乗り越える・正面から投げる・降ろして隠す）
 {const DK={...DEF_POSE,fLw:0,fRw:0,yL:0,yR:0,lv:0};const all=new Set();for(const[,p]of full)for(const k in p)all.add(k);for(const e of full){let c=null;for(const k of all)if(!(k in e[1])&&k in DK){if(!c)c=e[1]={...e[1]};c[k]=Array.isArray(DK[k])?DK[k].slice():DK[k];}}}
 if(t<=full[0][0])return full[0][1];for(let i=0;i<full.length-1;i++){const[a,pa]=full[i],[b,pb]=full[i+1];if(t<=b){const r0=(t-a)/(b-a),u=ease(r0);
   // 足の着き方（つま先・かかと・足首など）が違うキーの間は、両方を足首の位置で表して補間する（以前は区間の真ん中で基準点が切り替わり、足と脚が 1 コマで 10〜18cm 飛んだ）
   let qa=pa,qb=pb;for(const f of['fL','fR'])if(pa[f]&&pb[f]&&pa[f][4]!==pb[f][4]){if(qa===pa)qa={...pa};if(qb===pb)qb={...pb};qa[f]=footToAnkle(pa[f]);qb[f]=footToAnkle(pb[f]);}
   const o=lerpV2(qa,qb,u);
  // a foot whose contact point moves between keys is stepped (lifted), never slid along the floor
  for(const f of['fL','fR'])if(qa[f]&&qb[f]&&!o.free){const d=Math.hypot(qb[f][0]-qa[f][0],qb[f][1]-qa[f][1])+.06*Math.abs(qb[f][2]-qa[f][2]);if(d>.012){o[f]=o[f].slice();o[f][5]=(o[f][5]||0)+Math.min(.045,.02+d*.3)*Math.sin(Math.PI*Math.min(1,r0*1.05));}}
  return o;}}return full[full.length-1][1];}
const DEF_POSE={h:.985,lean:.02,pry:0,prz:0,px:0,pz:0,fL:[.07,.01,.12,0,'mid'],fR:[-.07,-.01,-.12,0,'mid'],kL:[.15,0],kR:[-.15,0],ch:[0,0,0],nk:.02,hd:[-.02,0,0],
 aL:[.03,0,.08],aR:[.03,0,-.08],eL:-.2,eR:-.2,hL:[.08,0,0],hR:[.08,0,0],gL:.3,gR:.3,wL:0,wR:0,tL:[.15,.4,.15],tR:[-.15,.4,.15],pL:[.4,-.3,-1],pR:[-.4,-.3,-1],ext:1};
function solveP(s,P){const g=footGeo();s.fin=1;s.scroll=P.scroll||0;s.scrollX=P.scrollX||0;
 s.lean=P.lean;s.pry=P.pry;s.prz=P.prz;s.pxo=P.px;s.pzo=P.pz;s.py=standPy(1)*P.h;
 const foot=f=>{const q=footQ(f[2],f[3],f[6]||0);return{A:ankleFor(new V3(f[0],f[5]||0,f[1]),q,f[4]||'mid'),q};};
 const L=foot(P.fL),R=foot(P.fR);if(!P.free){const lim=Math.min(pyLimit(s,'L',L.A),pyLimit(s,'R',R.A));const k=.01;s.py=-k*Math.log(Math.exp(-s.py/k)+Math.exp(-lim/k));}
 const Rp=pelQ(s);const fw=new V3(0,0,1).applyQuaternion(Rp);
 leg3(s,'L',L.A,L.q,fw.clone().add(new V3(P.kL[0],P.kL[1]||0,0)));leg3(s,'R',R.A,R.q,fw.clone().add(new V3(P.kR[0],P.kR[1]||0,0)));
 {const mk=Math.min(s._knL.y,s._knR.y);if(mk<.032){s.py+=.032-mk;leg3(s,'L',L.A,L.q,fw.clone().add(new V3(P.kL[0],P.kL[1]||0,0)));leg3(s,'R',R.A,R.q,fw.clone().add(new V3(P.kR[0],P.kR[1]||0,0)));}}
 s.chq=P.ch.slice();s.neck=[P.nk,0,0];s.head=P.lv?[P.hd[0]-(P.lean+P.ch[0]+P.nk)*Math.min(1,P.lv),P.hd[1]-(P.pry+P.ch[1])*P.lv,P.hd[2]]:P.hd.slice();/* 頭を水平に保つ割合 lv は 0〜1 でなめらかに（以前は 0 か 1 かで切り替わった） */
 s.armExt=P.ext;for(const k of['L','R']){s['arm'+k]=P['a'+k].slice();s['fore'+k]=[P['e'+k],0,0];s['hand'+k]=P['h'+k].slice();s['grip'+k]=P['g'+k];
  const w=P['w'+k];if(w>0){const r=arm3(s,k,new V3(...P['t'+k]),new V3(...P['p'+k]),P.ext);s['arm'+k]=w>=1?r.arm:slerpE(s['arm'+k],r.arm,w);s['fore'+k]=lerpV2(s['fore'+k],r.fore,w);}
  const fw=P['f'+k+'w'];if(fw>0){// world hand orientation: fingers along yaw on the ground plane, palm down
   const Qc=chestQW(s);const aw=Qc.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(...s['arm'+k],'XYZ'))).multiply(new THREE.Quaternion().setFromAxisAngle(new V3(1,0,0),s['fore'+k][0]));
   const sg=k==='L'?1:-1;const Xw=new V3(0,sg,0),Yw=new V3(0,0,-1),Zw=new V3().crossVectors(Xw,Yw);const Qh=new THREE.Quaternion().setFromRotationMatrix(_m4.makeBasis(Xw,Yw,Zw));
   Qh.premultiply(new THREE.Quaternion().setFromAxisAngle(new V3(0,1,0),P['y'+k]||0));const lq=aw.invert().multiply(Qh);_e1.setFromQuaternion(lq,'XYZ');s['hand'+k]=lerpV2(s['hand'+k],[_e1.x,_e1.y,_e1.z],fw);}}
 return s;}
// helper: clip from keyframes over the default pose
function C2(id,o){const c=CLIPS[id];if(!c){console.warn("no clip",id);return;}c.f=null;c.v2=true;const keys=o.k;const kk=keys.map(([k,p],i)=>[k,i===0?{...DEF_POSE,...p}:p]);c.pose=(t,s)=>{let P=KP(t,kk);if(o.kn)P.h=kneelH(P.lean,o.kn[0],o.kn[1]);if(o.mod)o.mod(t,P,s);solveP(s,P);if(o.post)o.post(t,s,P);};if(o.dur)c.dur=o.dur;if(o.loop!==undefined)c.loop=o.loop;if(o.props)c.props=o.props;if(o.upd)c.upd=o.upd;if(o.stone)c.stone=o.stone;if(o.flip!==undefined)c.flip=o.flip;if(o.shots)c.shots=o.shots;}
M2.idleP=(t)=>{const s=S0();M2.idle(s,t);return s;};
