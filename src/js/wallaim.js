
// ===================== 壁際から構える（2回目の案）=====================
// 調べた実際の技術をもとにした3案。デモの壁は右利きで自然な側（構える向きから見て壁が左、壁の右側からのぞく）
//  A 腰から傾ける : 足は揃えて壁の陰、外側の足に体重を乗せ、腰から上だけを横に傾ける（体はねじらない・反らない）
//  B スライス・ザ・パイ : 壁から離れて、横に小さく1歩ずつ回り込み、見える範囲を少しずつ広げる
//  C 角で銃を支える : 角まで出て、ライフルは支える手を角の縁に当てて銃を乗せる／拳銃は支える手の拳を角に当てる
// 立ち: 背中を壁につけ、左（+x）に壁の端。しゃがみ: 前（+z）を向き、左（+x）が壁、前に壁の端
{const ss=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x);};const lerp=(a,b,e)=>a+(b-a)*e;
 const XE=.33,WFZ=-.17;// 立ち: 壁の端（x）と壁の面（z）
 const CWX=.26,CZE=.46;// しゃがみ: 壁の面（x）と壁の端（z）
 const CORNER={stand:[XE,WFZ],crouch:[CWX,CZE]};
 const D={stand:[.34,-.94],crouch:[.94,.34]};// 敵のいる向き
 const thOf=(dx,dz)=>Math.atan2(dx,dz);
 const ENEMY=st=>{const c=CORNER[st],d=D[st];return[c[0]+d[0]*4.5,c[1]+d[1]*4.5];};
 window.WALLAIM_GEO={CORNER,D,ENEMY};
 // 世界 ⇄ 体の向き（yaw）の座標
 const toW=(th,x,z)=>[x*Math.cos(th)+z*Math.sin(th),-x*Math.sin(th)+z*Math.cos(th)];
 const toL=(th,x,z)=>[x*Math.cos(th)-z*Math.sin(th),x*Math.sin(th)+z*Math.cos(th)];
 const WA=window.WALLAIM={// 調整値（世界の x,z）
  A:{stand:{at:[.2,.1],lean:.22},crouch:{at:[-.2,.25],lean:.3}},
  AH:{stand:{at:[.15,.2],lean:.3},crouch:{at:[-.2,.25],lean:.3}},
  B:{stand:{pts:[[-.02,.32],[.15,.32],[.32,.32]]},crouch:{pts:[[-.46,.12],[-.46,.36],[-.46,.6]]}},
  C:{stand:{at:[.14,.12],lean:.08},crouch:{at:[-.02,.22],lean:.08}},
  CH:{stand:{at:[.18,.18],lean:.2},crouch:{at:[-.02,.34],lean:.3}},
  LS:1,GR:-1};// 傾ける向きの符号（体の右へ）
 // ---- 下半身の姿勢 ----
 function restP(st,t){if(st==='stand'){const P={...DEF_POSE,...WALLP,fL:WALLP.fL.slice(),fR:WALLP.fR.slice(),ch:WALLP.ch.slice()};breathe(t,P);P.hd=[0,.55,.04];return P;}
  const P=lowWalkPose(LOWSTEP.TS*2-1e-4,1);P.scroll=0;P.hd=[-.02,.25,0];return P;}
 function standP(wp){if(wp==='rf')return{...DEF_POSE,h:.965,lean:.08,pry:RF_ST,fL:rotF([.075,.13,.3,0,'mid'],RF_ST,0),fR:rotF([-.085,-.13,-.75,0,'mid'],RF_ST,0),kL:[.3,0],kR:[-.35,0],ch:[0,0,0],lv:1};
  return{...DEF_POSE,lean:.06,fL:[.1,.05,.15,0,'mid'],fR:[-.1,-.07,-.2,0,'mid'],ch:[0,0,0],lv:1};}
 function kneelP(wp){const P={...DEF_POSE,...KNEEL,h:kneelH(.12),lean:.12,fL:KNEEL.fL.slice(),fR:KNEEL.fR.slice(),ch:[0,0,0],lv:1};if(wp==='rf'){P.pry=RF_KN;P.fL=rotF(KNEEL.fL,RF_KN,0);P.fR=rotF(KNEEL.fR,RF_KN,0);}return P;}
 function lowP(){return{...DEF_POSE,h:.74,lean:.28,fL:[.1,.07,.15,0,'mid'],fR:[-.1,-.11,-.2,0,'mid'],kL:[.25,0],kR:[-.25,0],ch:[0,0,0],lv:1};}
 // 腰から傾ける: 胸を横に曲げ（L）、骨盤は少しだけ。外側の足に体重（骨盤を少しそちらへ）
 function leanP(P,L){if(!L)return P;const s=WA.LS;P={...P};P.prz=(P.prz||0)+s*L;P.px=(P.px||0)+s*L*.08;P._lean=s*L;return P;}
 // 体の位置 at（世界）と向き th に合わせて、足と骨盤を置く
 function placeP(P,th,at){const[lx,lz]=toL(th,at[0],at[1]);P={...P,fL:P.fL.slice(),fR:P.fR.slice()};P.fL[0]+=lx;P.fL[1]+=lz;P.fR[0]+=lx;P.fR[1]+=lz;P.px=(P.px||0)+lx;P.pz=(P.pz||0)+lz;return P;}
 // ---- 2つの姿勢のあいだを、足を1歩ずつ踏み替えてつなぐ ----
 const SKIP={fL:1,fR:1,px:1,pz:1};
 function stepBlend(A,ya,B,yb,e,order){const y=lerp(ya,yb,e);const P={};
  for(const k in B){if(SKIP[k])continue;const va=A[k],vb=B[k];if(typeof vb==='string'||vb==null||va==null||typeof va==='string')P[k]=e<.5&&va!=null?va:vb;else P[k]=Array.isArray(vb)?vb.map((x,i)=>lerp(va[i]??x,x,e)):lerp(va,vb,e);}
  const pa=toW(ya,A.px||0,A.pz||0),pb=toW(yb,B.px||0,B.pz||0);const pw=[lerp(pa[0],pb[0],e),lerp(pa[1],pb[1],e)];[P.px,P.pz]=toL(y,pw[0],pw[1]);
  const W={fL:order?[.45,1]:[0,.55],fR:order?[0,.55]:[.45,1]};
  for(const f of['fL','fR']){const a=A[f],b=B[f];const wa=toW(ya,a[0],a[1]),wb=toW(yb,b[0],b[1]);const u=ss((e-W[f][0])/(W[f][1]-W[f][0]));
   const dist=Math.hypot(wb[0]-wa[0],wb[1]-wa[1])+Math.abs((b[2]+yb)-(a[2]+ya))*.05;const lift=dist>.015?Math.sin(Math.PI*u)*Math.min(.05,.02+dist*.25):0;
   const w=[lerp(wa[0],wb[0],u),lerp(wa[1],wb[1],u)],l=toL(y,w[0],w[1]);
   P[f]=[l[0],l[1],lerp(a[2]+ya,b[2]+yb,u)-y,lerp(a[3]||0,b[3]||0,u),u<.5?a[4]:b[4],lerp(a[5]||0,b[5]||0,u)+lift,b[6]||0];}
  return{P,y};}
 // ---- 銃: 同じ体に「下げた持ち方」と「構え」を重ね、途中で銃口を少し下げた構えを通ってつなぐ ----
 function gunLayer(s,t,st,wp,g,kneel,lr){if(!wp)return s;
  // 下げた持ち方: しゃがみは壁際と同じく銃口を前へ。立ちのライフルは、壁際では胸の前で横持ち、壁から出たら銃口を前下へ向けた「ローレディ」（横持ちのままだと壁に当たる）
  const carry=(mode)=>{const a=structuredClone(s);const py=WA.PYA??.35;
   window.RFLOW=st==='crouch'?{g:[-.05,-.07,.32],d:[-.18,-.28,.94],up:[0,.95,.3]}:{g:[-.03,.1,.2],d:[Math.sin(py)*.86,-.5,Math.cos(py)*.86],up:[0,.86,.5]};
   const lowR=wp==='rf'&&(st==='crouch'||mode);try{carryPose(a,t,{wp,md:'low',st:lowR?'crouch':st,mv:lowR?'cwidle':(st==='stand'?'idle':'cwidle')});}finally{window.RFLOW=null;}return a;};
  let a;if(st==='stand'&&wp==='rf'&&lr>0){const a0=carry(0),a1=carry(1);if(lr>=1)a=a1;else{a=blendS(a0,a1,lr);if(window.gunBlendFix)gunBlendFix(a,a0,a1,lr);}}else a=carry(0);
  if(g<=0)return a;
  const b=structuredClone(s);
  if(wp==='rf'){foldChest(b);b.gunRoll=(WA.GR??1)*(s._prz||0);if(kneel)b.spine=(b.spine||0)-.05;else b.spine=(b.spine||0)*.5;b.poleL=kneel?[.25,-1,.2]:[.3,-1,.05];shoulderRifle(b,0);}
  else weaponLayer(b,t,{wp:'hg',md:'aim',mv:'idle',st:kneel?'crouch':'stand'});
  if(g>=1)return b;const r=blendS(a,b,g);
  if(window.gunBlendFix){const mid=b.gunR?{...b,gunR:[b.gunR[0]+.15,b.gunR[1],b.gunR[2]||0],gunP:[b.gunP[0],b.gunP[1]-.05,b.gunP[2]-.03]}:b;if(g<.5)gunBlendFix(r,a,mid,ss(g*2));else gunBlendFix(r,mid,b,ss(g*2-1));}
  return r;}
 // ---- 案ごとの流れ: キー（時刻, 位置, 向き, 傾け, 銃）を順につなぐ ----
 function keys(opt,st,wp,t){const c=CORNER[st],en=ENEMY(st);const thE=thOf(en[0]-c[0],en[1]-c[1]);
  const R={P:restP(st,t),y:0,g:0,k:'rest'};const R2={P:placeP(restP(st,t),0,st==='stand'?[0,.1]:[-.08,0]),y:0,g:0,k:'off'};
  const stance=(kn)=>kn?kneelP(wp):(st==='crouch'?lowP():standP(wp));
  const kneel=st==='crouch'&&opt!=='B';
  const at=(pos,th,L,g)=>{if(th===thE)th=thOf(en[0]-pos[0],en[1]-pos[1]);return{P:leanP(placeP(stance(kneel),th,pos),L),y:th,g,k:'aim'};};
  if(opt==='A'){const Q=(wp==='hg'?WA.AH:WA.A)[st];return[[0,R],[1.0,R],[1.35,R2],[2.0,at(Q.at,thE,0,0)],[2.5,at(Q.at,thE,Q.lean,1)],[4.0,at(Q.at,thE,Q.lean,1)],[4.45,at(Q.at,thE,0,0)],[5.1,R2],[5.45,R],[6,R]];}
  if(opt==='C'){const Q=(wp==='hg'?WA.CH:WA.C)[st];return[[0,R],[1.0,R],[1.35,R2],[2.2,at(Q.at,thE,Q.lean,1)],[4.2,at(Q.at,thE,Q.lean,1)],[5.05,R2],[5.4,R],[6,R]];}
  // B: 各位置から、角のすぐ外側（見えている範囲の端）へ銃口を向ける。最後は敵
  const Q=WA.B[st];const edge=(p,last)=>{if(last)return thOf(en[0]-p[0],en[1]-p[1]);const v=[c[0]-p[0],c[1]-p[1]];return thOf(v[0],v[1])+(st==='stand'?-1:1)*.06;};
  const ps=Q.pts;return[[0,R],[1.0,R],[1.35,R2],[2.0,at(ps[0],edge(ps[0]),0,1)],[2.3,at(ps[0],edge(ps[0]),0,1)],[2.8,at(ps[1],edge(ps[1]),0,1)],[3.2,at(ps[1],edge(ps[1]),0,1)],[3.7,at(ps[2],edge(ps[2],1),0,1)],[4.5,at(ps[2],edge(ps[2],1),0,1)],[5.25,R2],[5.55,R],[6,R]];}
 function wallAim(opt,st,wp,t){const K=keys(opt,st,wp,t);let i=0;while(i<K.length-2&&t>=K[i+1][0])i++;const[t0,A]=K[i],[t1,B]=K[i+1];const e=ss((t-t0)/(t1-t0));
  const lrA=A.k==='aim'?1:0,lrB=B.k==='aim'?1:0;const lr=lerp(lrA,lrB,ss(lrB>lrA?e*1.6:(e-.2)*1.6));
  let P,y,g;if(A===B||(A.k==='rest'&&B.k==='rest')){P=A.P;y=A.y;g=A.g;}
  else if(A.k!=='aim'&&B.k!=='aim'){// 壁から一歩離れる／戻る（向きは変えない）
   const o=stepBlend(A.P,A.y,B.P,B.y,e,B.k==='rest');P=o.P;y=o.y;g=0;}
  else{// 壁際から出るときは右足から、戻るときは左足から（向きを変える側の足を先に）
   const o=stepBlend(A.P,A.y,B.P,B.y,e,B.k==='rest');P=o.P;y=o.y;
   // 銃は体の向きが半分ほど変わってから上げ、戻るときは先に下げる
   g=A.g===B.g?A.g:B.g>A.g?ss((e-.3)/.7):ss(1-e/.45);}
  const s=S0();solveP(s,P);s._prz=P.prz||0;const kneel=st==='crouch'&&opt!=='B';const r=gunLayer(s,t,st,wp,g,kneel,lr);r.yaw=(r.yaw||0)+y;r.fin=1;window.__waW=g;return r;}
 window.wallAim=wallAim;
 window.WALLAIM_P={standP,kneelP,leanPS:(P,L)=>{P={...P};P.prz=(P.prz||0)+L;P.px=(P.px||0)+L*.08;return P;}};
 const props=(st)=>P=>{if(st==='stand')bx(P.g,2.83/GS,1.6/GS,1.43/GS,((XE-2.5)/2)/GS,.8/GS,((WFZ-1.6)/2)/GS,0x6b6f78);
  else bx(P.g,1.64/GS,.92/GS,2.66/GS,((CWX+1.9)/2)/GS,.46/GS,((CZE-2.2)/2)/GS,0x6b6f78);
  // 敵（角の向こうに立つ人）
  const e=ENEMY(st),g=new THREE.Group();P.g.add(g);g.position.set(e[0]/GS,0,e[1]/GS);const c=CORNER[st];g.rotation.y=Math.atan2(c[0]-e[0],c[1]-e[1]);
  const col=0x8a2f2f;bx(g,.09/GS,.42/GS,.09/GS,.07/GS,.21/GS,0,0x2a2a30);bx(g,.09/GS,.42/GS,.09/GS,-.07/GS,.21/GS,0,0x2a2a30);bx(g,.3/GS,.38/GS,.18/GS,0,.6/GS,0,col);
  const hd=new THREE.Mesh(new THREE.SphereGeometry(.13/GS,16,12),new THREE.MeshStandardMaterial({color:0xd9b38c,roughness:.8}));hd.position.y=.92/GS;hd.castShadow=true;g.add(hd);
  bx(g,.07/GS,.07/GS,.3/GS,.06/GS,.66/GS,.2/GS,0x1a1a1e);P.enemy=g;};
 const NM={A:'腰から傾ける',B:'スライス・ザ・パイ',C:'角で銃を支える'},SN={stand:'立ち',crouch:'しゃがみ'},WN={rf:'ライフル',hg:'拳銃'};
 for(const opt of['A','B','C'])for(const st of['stand','crouch'])for(const wp of['rf','hg']){
  const id=`wa_${opt}_${st}_${wp}`,name=`壁際構え 案${opt} ${NM[opt]}（${SN[st]}・${WN[wp]}）`;
  clip(id,'遮蔽・隠密',name,{dur:6,loop:true,props:props(st)});if(!MOTIONS.find(m=>m.id===id))MOTIONS.push({id,name,cat:'遮蔽・隠密'});
  CLIPS[id].pose=(t,s)=>{Object.assign(s,wallAim(opt,st,wp,t));};}
}
