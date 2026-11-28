// ===================== 相手役（3 頭身、プレイヤーと同じ寸法）（2026-11-28 Shuji「相手も自分と同じスケールの3頭身でやるべき」） =====================
// 寸法はプレイヤーの立ち姿から測った値（体の座標、プレイヤーの足もとが原点、前が +z、左が +x）。
// 姿勢は キー（腰の位置と向き・胸・頭）＋ 手と足首の目標位置（IK）で決める。肘・膝の向きは pole で指定
const D3={hip:.506,pelY:.536,chY:.11,nkY:.13,hdY:.2,shX:.134,shY:.096,LU:.139,LF:.122,hipX:.066,hipY:-.03,LT:.216,LS:.196,ank:.095};
function makeD3(col=0x34465f){const g=new THREE.Group(),m=pmat(col,.7),m2=pmat(0x1f2633,.75),sk=pmat(0xe9b896,.6),hr=pmat(0x2a1d16,.8),bk=pmat(0x111111,.5);
 const mk=(geo,mat,par,p,s)=>{const o=new THREE.Mesh(geo,mat);o.castShadow=true;if(p)o.position.set(...p);if(s)o.scale.set(...s);par.add(o);return o;},gp=(par,p)=>{const o=new THREE.Group();o.position.set(...p);par.add(o);return o;};
 const d={g};d.pel=gp(g,[0,D3.pelY,0]);d.pel.rotation.order='YXZ';mk(new THREE.CapsuleGeometry(.095,.04,6,12),m2,d.pel,[0,0,0],[1,1,.85]);
 d.ch=gp(d.pel,[0,D3.chY*.3,0]);d.ch.rotation.order='YXZ';mk(new THREE.CapsuleGeometry(.105,.07,6,12),m,d.ch,[0,.085,0],[1,1,.8]);mk(new THREE.CylinderGeometry(.045,.05,.05,12),sk,d.ch,[0,.17,0]);
 d.nk=gp(d.ch,[0,D3.chY*.7+D3.nkY,0]);d.nk.rotation.order='YXZ';
 // 頭: プレイヤーと同じくらいの大きな頭（横 .36・高さ .32・奥行き .33）に、髪・目・鼻
 const hd=gp(d.nk,[0,D3.hdY,.005]);mk(new THREE.SphereGeometry(.17,24,18),sk,hd,[0,0,0],[1.06,.95,.98]);mk(new THREE.SphereGeometry(.175,24,18,0,Math.PI*2,0,Math.PI*.55),hr,hd,[0,.012,-.012],[1.07,.98,1.0]);
 for(const sg of[1,-1])mk(new THREE.SphereGeometry(.017,10,8),bk,hd,[sg*.062,-.005,.158],[1,1.35,.6]);mk(new THREE.SphereGeometry(.016,10,8),sk,hd,[0,-.04,.168]);
 d.head=hd;
 for(const[k,sg]of[['L',1],['R',-1]]){const a=gp(d.ch,[sg*D3.shX,D3.shY+D3.chY*.7-D3.chY*.3+.002,0]);mk(new THREE.CapsuleGeometry(.04,D3.LU-.05,4,8),m,a,[0,-D3.LU/2,0]);
  const e=gp(a,[0,-D3.LU,0]);mk(new THREE.CapsuleGeometry(.036,D3.LF-.05,4,8),m,e,[0,-D3.LF/2,0]);const h=gp(e,[0,-D3.LF,0]);mk(new THREE.SphereGeometry(.042,10,8),sk,h,[0,-.02,0],[.9,1.1,1]);
  const t=gp(d.pel,[sg*D3.hipX,D3.hipY,0]);mk(new THREE.CapsuleGeometry(.055,D3.LT-.07,4,8),m2,t,[0,-D3.LT/2,0]);const kn=gp(t,[0,-D3.LT,0]);mk(new THREE.CapsuleGeometry(.048,D3.LS-.06,4,8),m2,kn,[0,-D3.LS/2,0]);
  const f=gp(kn,[0,-D3.LS,0]);mk(new THREE.BoxGeometry(.085,.06,.17),bk,f,[0,-.06,.035]);
  d['a'+k]=a;d['e'+k]=e;d['h'+k]=h;d['t'+k]=t;d['k'+k]=kn;d['f'+k]=f;}
 return d;}
// 2 本の骨の IK（体の座標の目標 T、肘・膝を向ける向き pole（体の座標）、長さ l1 l2）。上の骨・下の骨のローカルの回転を決める（骨は -Y 方向へ伸びる）
const _v1=new THREE.Vector3(),_v2=new THREE.Vector3(),_qa=new THREE.Quaternion(),_qb=new THREE.Quaternion(),_m3=new THREE.Matrix4();
function ik2D3(d,up,lo,T,pole,l1,l2){const S=up.getWorldPosition(new THREE.Vector3());const gq=d.g.getWorldQuaternion(new THREE.Quaternion());const gs=d.g.getWorldScale(new THREE.Vector3()).x;
 const Tw=d.g.localToWorld(new THREE.Vector3(...T));const D=Tw.clone().sub(S);const L1=l1*gs,L2=l2*gs;let dd=Math.min(D.length(),L1+L2-1e-5);dd=Math.max(dd,Math.abs(L1-L2)+1e-4);const dir=D.normalize();
 const a=(L1*L1+dd*dd-L2*L2)/(2*dd),h=Math.sqrt(Math.max(0,L1*L1-a*a));const pp=new THREE.Vector3(...pole).applyQuaternion(gq);pp.sub(dir.clone().multiplyScalar(pp.dot(dir)));if(pp.lengthSq()<1e-8)pp.set(0,0,1).applyQuaternion(gq);pp.normalize();
 const E=S.clone().addScaledVector(dir,a).addScaledVector(pp,h),W=S.clone().addScaledVector(dir,dd);
 const Y1=S.clone().sub(E).normalize(),X=new THREE.Vector3().crossVectors(Y1,pp).normalize(),Z1=new THREE.Vector3().crossVectors(X,Y1);
 const Q1=new THREE.Quaternion().setFromRotationMatrix(_m3.makeBasis(X,Y1,Z1));const pq=up.parent.getWorldQuaternion(new THREE.Quaternion());up.quaternion.copy(pq.invert().multiply(Q1));
 const Y2=E.clone().sub(W).normalize(),Z2=new THREE.Vector3().crossVectors(X,Y2).normalize(),X2=new THREE.Vector3().crossVectors(Y2,Z2);
 const Q2=new THREE.Quaternion().setFromRotationMatrix(_m3.makeBasis(X2,Y2,Z2));lo.quaternion.copy(Q1.clone().invert().multiply(Q2));up.updateMatrixWorld(true);}
// 姿勢: P 腰の位置、R 腰の向き（オイラー YXZ: [前後, 左右の向き, 横倒し]）、C 胸（腰に対して）、H 頭（胸に対して）
// LH/RH 手の目標、LP/RP 肘を向ける向き、LF/RF 足首の目標、LK/RK 膝を向ける向き（どれも体の座標）。手を指定しないときは LA/RA（肩の回転）と LE/RE（肘の曲げ）
const D3DEF={P:[0,D3.pelY,0],R:[0,0,0],C:[0,0,0],H:[0,0,0],LA:[.05,0,.12],RA:[.05,0,-.12],LE:.15,RE:.15,LK:null,RK:null,flat:1};
function poseD3(d,K){K={...D3DEF,...K};d.pel.position.set(...K.P);d.pel.rotation.set(K.R[0],K.R[1],K.R[2],'YXZ');if(K.S)d.pel.quaternion.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),K.S));/* S: 体の縦の軸まわりに転がる（空中で背中を下へ向けるなど） */d.ch.rotation.set(K.C[0],K.C[1],K.C[2],'YXZ');d.nk.rotation.set(K.H[0],K.H[1],K.H[2],'YXZ');
 d.g.updateMatrixWorld(true);const yq=new THREE.Quaternion().setFromEuler(new THREE.Euler(0,K.R[1],0,'YXZ'));const pq=d.pel.quaternion;
 for(const[k,sg]of[['L',1],['R',-1]]){
  if(K[k+'H']){const pole=K[k+'P']||new THREE.Vector3(sg*.5,-.4,-.7).applyQuaternion(d.ch.getWorldQuaternion(new THREE.Quaternion()).premultiply(d.g.getWorldQuaternion(new THREE.Quaternion()).invert())).toArray();ik2D3(d,d['a'+k],d['e'+k],K[k+'H'],pole,D3.LU,D3.LF);d['h'+k].quaternion.identity();}
  else{d['a'+k].rotation.set(...K[k+'A']);d['a'+k].quaternion.setFromEuler(new THREE.Euler(...K[k+'A'],'XYZ'));d['e'+k].quaternion.setFromAxisAngle(new THREE.Vector3(1,0,0),-(K[k+'E']||0));d['h'+k].quaternion.identity();}
  if(K[k+'F']){const pole=K[k+'K']||new THREE.Vector3(sg*.1,0,1).applyQuaternion(K.fk?pq:yq).toArray();ik2D3(d,d['t'+k],d['k'+k],K[k+'F'],pole,D3.LT,D3.LS);
   // 足の裏を床に平らに（体の向きだけ）。flat=0 なら すねに沿わせる
   const f=d['f'+k];if(K.flat){const want=d.g.getWorldQuaternion(new THREE.Quaternion()).multiply(yq.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(K[k+'T']||0,0,0))));f.quaternion.copy(d['k'+k].getWorldQuaternion(new THREE.Quaternion()).invert().multiply(want));}else f.quaternion.setFromAxisAngle(new THREE.Vector3(1,0,0),K[k+'T']??1.4);/* 寝ているときは足首を伸ばす（つま先が脚の先へ） */}
  else{d['t'+k].quaternion.identity();d['k'+k].quaternion.identity();d['f'+k].quaternion.identity();}}
 d.g.updateMatrixWorld(true);}
// 立っている相手（体の座標の x z に、向き yaw で）。腰の高さ dh だけ下げると膝が曲がる
function d3Stand(x,z,yaw=0,o={}){const c=Math.cos(yaw),s=Math.sin(yaw),dh=o.dh||0;const R=(lx,lz)=>[x+lx*c+lz*s,0,z-lx*s+lz*c];const fL=R(.07,.0),fR=R(-.07,.0);
 return{P:[x,D3.pelY-dh,z],R:[o.lean||0,yaw,0],C:o.C||[0,0,0],H:o.H||[0,0,0],LF:[fL[0],D3.ank,fL[2]],RF:[fR[0],D3.ank,fR[2]],...o.k};}
// 小道具: 相手役（P.d）を体の座標で置く
const withD3=(col,extra)=>P=>{P.n=new THREE.Group();P.n.scale.setScalar(1/GS);P.g.add(P.n);P.d=makeD3(col);P.n.add(P.d.g);if(extra)extra(P);};
// キーの補間（相手役用）。KP と同じなめらかな曲線で、配列を混ぜる
function KD(t,keys){let acc={};const full=keys.map(([k,p])=>{acc={...acc,...p};return[k,acc];});if(t<=full[0][0])return full[0][1];
 for(let i=0;i<full.length-1;i++){const[a,pa]=full[i],[b,pb]=full[i+1];if(t<=b){const u=ss((t-a)/(b-a));const o={};for(const k of new Set([...Object.keys(pa),...Object.keys(pb)])){const va=pa[k],vb=pb[k];
   if(Array.isArray(va)&&Array.isArray(vb))o[k]=va.map((x,j)=>x+(vb[j]-x)*u);else if(typeof va==='number'&&typeof vb==='number')o[k]=va+(vb-va)*u;else o[k]=u<.5?(va??vb):(vb??va);}return o;}}
 return full[full.length-1][1];}
