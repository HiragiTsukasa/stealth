// ===================== 制圧モーション（相手役は 3 頭身、2026-11-28 作り直し） =====================
// 相手役の姿勢は KD（キー）→ poseD3。プレイヤーの手を相手の体の一点に合わせるときは、見えない相手役 D3X を同じ時刻の姿勢にして位置を読む
const D3X=makeD3();
const d3At=(K,fn)=>{poseD3(D3X,K);return fn(D3X);};
const wp3=(o,p=[0,0,0])=>o.localToWorld(new THREE.Vector3(...p)).toArray();
// ---------- 背後からチョークスリーパー ----------
// 忍び寄る → 右腕を首に回し、左手で右手首を握って締める → 後ろへ引いて重心を崩す → 相手がもがく → 力が抜ける → 抱えたまま座らせ、仰向けに寝かせる → 離れる
const CK={T:6.4};
const CKD=[[0,d3Stand(0,.2,0,{H:[0,.25,0]})],[.9,d3Stand(0,.2,0,{H:[0,-.2,0]})],[1.35,d3Stand(0,.2,0,{H:[.05,-.1,0]})],
 // 首に腕が回る: 後ろへ引かれ、のけぞる。頭はプレイヤーの頭の左へ。両手はプレイヤーの腕をつかむ
 [1.7,{P:[.06,.47,.16],R:[-.3,0,-.05],C:[-.12,0,-.2],H:[-.1,0,-.35],LF:[.12,D3.ank,.3],RF:[-.02,D3.ank,.24],LK:[.2,0,1],RK:[-.1,0,1],grab:1}],
 [2.3,{P:[.07,.45,.15],R:[-.34,.05,-.08],C:[-.14,.05,-.22],H:[-.05,.1,-.4],LF:[.15,D3.ank+.05,.36],RF:[0,D3.ank,.3]}],
 [2.9,{P:[.06,.44,.15],R:[-.36,-.05,-.04],C:[-.12,-.05,-.2],H:[-.08,-.1,-.38],LF:[.1,D3.ank,.32],RF:[-.04,D3.ank+.05,.38]}],
 // 力が抜ける: 腕が落ち、頭が前へ
 [3.5,{P:[.06,.43,.15],R:[-.28,0,-.06],C:[.05,0,-.15],H:[.4,0,-.3],LF:[.12,D3.ank,.34],RF:[-.02,D3.ank,.33],grab:0}],
 // 座らせる
 [4.4,{P:[.05,.13,.27],R:[-.45,0,0],C:[.2,0,-.05],H:[.45,0,-.15],LF:[.12,.06,.53],RF:[-.04,.06,.54],LK:[0,1,.6],RK:[0,1,.6],sit:1}],
 // 仰向けに寝かせる（頭はプレイヤーの方）
 [5.1,{P:[.05,.1,.56],R:[-1.52,0,0],C:[0,0,0],H:[0,.5,0],LF:[.12,.06,.9],RF:[-.03,.06,.91],LK:[0,1,0],RK:[0,1,0],sit:1,lie:1}],[6.4,{}]];
// 相手役の手: grab の間はプレイヤーの右の前腕（肘と手首の間）をつかむ。ほかは体の横へ垂らす／床へ
function ckDummy(t,P){const K=KD(t,CKD);const g=K.grab||0;
 if(g>0){root.updateMatrixWorld(true);P.n.updateMatrixWorld(true);const e=B.foreR.getWorldPosition(new THREE.Vector3()),h=B.handR.getWorldPosition(new THREE.Vector3());
  const a=P.n.worldToLocal(e.clone().lerp(h,.35)).toArray(),b=P.n.worldToLocal(e.clone().lerp(h,.85)).toArray();
  const hang=(sg)=>[K.P[0]+sg*.16,K.P[1]+.02,K.P[2]+.06];const mix=(x,y)=>x.map((v,i)=>v+(y[i]-v)*g);
  K.LH=mix(hang(1),b);K.RH=mix(hang(-1),a);K.LP=[.6,-.6,.3];K.RP=[-.6,-.6,.3];}
 else if(K.lie){K.LH=[K.P[0]+.2,.05,K.P[2]-.02];K.RH=[K.P[0]-.2,.05,K.P[2]-.02];K.LP=[.3,1,0];K.RP=[-.3,1,0];}
 else if(K.sit){K.LH=[K.P[0]+.17,.05,K.P[2]+.04];K.RH=[K.P[0]-.17,.05,K.P[2]+.04];}
 poseD3(P.d,K);return K;}
clip('choke','制圧','背後からチョークスリーパー',{dur:CK.T,props:withD3()});
C2('choke',{dur:CK.T,props:withD3(),
 // 締めている間（1.45〜3.6 秒）、右手は相手ののどを横切って相手の左の首すじへ、左手は右手首へ。相手の首の位置は見えない相手役から読む
 mod:(t,P)=>{const w=t<1.3?0:t<1.6?ss((t-1.3)/.3):t<3.8?1:t<4.6?1-ss((t-3.8)/.8):0;if(w<=0)return;
  const K=KD(t,CKD);const q=d3At(K,d=>{const nk=d.nk;return{th:wp3(nk,[.0,.03,.075]),side:wp3(nk,[.085,.04,.04]),sh:wp3(d.ch,[0,.12,.02])};});
  const lo=t>3.8?1-w:0;const tR=q.side,tL=[(q.side[0]+q.th[0])/2,q.th[1]-.01,q.th[2]-.02];
  P.wR=w;P.wL=w;P.tR=tR;P.tL=tL;P.pR=[-.5,-.3,-.8];P.pL=[.6,-.5,-.4];P.gR=.9;P.gL=.9;P.hR=[0,0,-.4];},
 k:[[0,{...SNEAKP(),pz:-.36,fL:STEP('L',.075,-.3,.2),fR:STEP('R',-.075,-.42,-.2)}],
  [.4,{pz:-.3,fR:STEP('R',-.075,-.25,-.2,.04)}],[.7,{pz:-.22,fR:STEP('R',-.075,-.16,-.2)}],[1.0,{pz:-.14,fL:STEP('L',.075,-.08,.2,.04)}],[1.25,{pz:-.1,fL:STEP('L',.075,-.04,.2)}],
  // 立ち上がって腕を回す。頭は相手の頭の右へ（左右に並ぶ）、胸は相手の背中へ
  [1.6,{...DEF_POSE,pz:-.06,px:-.02,lean:.0,prz:.04,ch:[.02,0,.1],hd:[0,-.15,.12],fL:STEP('L',.075,-.04,.2),fR:STEP('R',-.075,-.18,-.2),lv:1}],
  // 後ろへ引いて重心を崩す（体を少し反らし、右足を引く）
  [2.2,{lean:-.08,pz:-.09,fR:STEP('R',-.075,-.26,-.2,.03)}],[2.9,{lean:-.12,ch:[0,.06,.12]}],[3.5,{lean:-.06,ch:[.02,0,.1]}],
  // 抱えたまましゃがみ、座らせる → 寝かせる
  [4.4,{...CRCH,pz:-.12,px:0,prz:0,fL:[.08,-.04,.15,.3,'toe'],fR:[-.08,-.14,-.15,.3,'toe'],hd:[.15,0,0],ch:[.06,0,0]}],
  [5.0,{lean:.55,h:.6}],
  [5.7,{...DEF_POSE,pz:-.24,fL:STEP('L',.075,-.22,.2),fR:STEP('R',-.075,-.32,-.2)}],[6.4,{pz:-.34,fR:STEP('R',-.075,-.44,-.2,.03)}]]});
CLIPS.choke.upd=(t,P)=>ckDummy(t,P);
const renameM=(id,name)=>{const m=MOTIONS.find(x=>x.id===id);if(m)m.name=name;if(CLIPS[id])CLIPS[id].name=name;};
renameM('choke','背後からチョークスリーパー');
// ---------- 正面から上手投げ ----------
// 組む（左手で相手の右腕の上から帯を取る＝上手、右手は相手の左腕）→ 左へ体を開いて回り込みながら上手で引く → 相手は前のめりに崩れてプレイヤーの左へ倒れる → 構え直す
const UT={T:4.6};
const utFeet=(x,z,yaw,o={})=>{const c=Math.cos(yaw),s=Math.sin(yaw);const R=(lx,lz)=>[x+lx*c+lz*s,lz*0,z-lx*s+lz*c];const a=R(.08,o.lz||0),b=R(-.08,o.rz||0);return{LF:[a[0],D3.ank+(o.ly||0),a[2]],RF:[b[0],D3.ank+(o.ry||0),b[2]]};};
const UTD=[[0,{P:[-.04,D3.pelY,.46],R:[0,Math.PI,0],...utFeet(-.04,.46,Math.PI)}],
 // 組む: 前かがみ、頭はプレイヤーの頭の右（相手から見て左）
 [.8,{P:[-.1,.5,.31],R:[.22,Math.PI,0],C:[.1,0,-.2],H:[-.05,0,-.42],...utFeet(-.1,.34,Math.PI,{lz:.05,rz:-.06}),grab:1}],
 [1.15,{P:[-.08,.49,.29],R:[.3,Math.PI-.15,0],C:[.12,0,-.2],H:[-.05,0,-.42],...utFeet(-.08,.33,Math.PI,{lz:.05,rz:-.06})}],
 // 引かれて前のめり、右足が浮く
 [1.5,{P:[.08,.45,.22],R:[.75,Math.PI-.7,.15],C:[.15,0,0],H:[.1,0,-.1],...utFeet(.0,.3,Math.PI-.4,{lz:.08,rz:-.1,ry:.12})}],
 // 宙を回って倒れる
 [1.8,{P:[.3,.3,.2],R:[1.25,Math.PI-1.3,.45],C:[.1,0,.1],H:[.2,0,0],LF:[.05,.25,.34],RF:[-.02,.35,.25],grab:0,flat:0}],
 // うつ伏せから横向きに倒れて止まる（頭は左奥へ）
 [2.1,{P:[.6,.11,.3],R:[1.5,Math.PI-1.75,.4],C:[0,0,.05],H:[.1,-.3,0],LF:[.22,.06,.38],RF:[.2,.06,.22],LK:[0,-1,0],RK:[0,-1,0],lie:1}],
 [3.4,{H:[.05,-.4,0]}],[4.6,{}]];
function utDummy(t,P){const K=KD(t,UTD);const g=K.grab||0;
 if(g>0){root.updateMatrixWorld(true);P.n.updateMatrixWorld(true);const w=(b,o)=>P.n.worldToLocal(B[b].localToWorld(new THREE.Vector3(...o))).toArray();
  // 相手の左手はプレイヤーの右の二の腕、右手はプレイヤーの左わきの下から背中へ（差し手）
  const a=w('armR',[0,-.08,0]),b=w('pelvis',[.12,.12,-.02]);const hang=sg=>{const c=Math.cos(K.R[1]),s=Math.sin(K.R[1]);return[K.P[0]+sg*.15*c,K.P[1]+.05,K.P[2]-sg*.15*s+.04];};
  const mix=(x,y)=>x.map((v,i)=>v+(y[i]-v)*g);K.LH=mix(hang(1),a);K.RH=mix(hang(-1),b);K.LP=[-.5,-.6,.4];K.RP=[.6,-.6,.4];}
 else{const c=Math.cos(K.R[1]),s=Math.sin(K.R[1]);const L=K.lie?.07:K.P[1]-.15;K.LH=[K.P[0]+.18*c+.05*s,L,K.P[2]-.18*s+.05*c];K.RH=[K.P[0]-.18*c+.05*s,L,K.P[2]+.18*s+.05*c];}
 poseD3(P.d,K);return K;}
clip('throw_d','制圧','正面から上手投げ',{dur:UT.T,props:withD3()});
C2('throw_d',{dur:UT.T,props:withD3(),
 // 組んでいる間: 左手は相手の右腰（帯）、右手は相手の左腕のひじの上。投げ終わりまで持ったまま
 mod:(t,P)=>{const w=t<.35?0:t<.75?ss((t-.35)/.4):t<1.7?1:t<2.1?1-ss((t-1.7)/.4):0;if(w<=0)return;
  const K=KD(t,UTD);const q=d3At(K,d=>({belt:wp3(d.pel,[-.1,.02,.0]),arm:wp3(d.aL,[0,-.1,.0])}));
  P.wL=w;P.wR=w;P.tL=q.belt;P.tR=q.arm;P.pL=[.7,.2,-.4];P.pR=[-.7,-.5,-.3];P.gL=.95;P.gR=.9;},
 k:[[0,{lean:.04,aL:[-.25,0,.2],aR:[-.25,0,-.2],eL:-.6,eR:-.6}],
  // 前へ出て組む（左足を出す）。頭は相手の頭の左
  [.8,{pz:.03,lean:.22,h:.94,ch:[.06,0,.14],hd:[0,.15,.22],fL:STEP('L',.075,.12,.15,.03),lv:1}],
  [1.15,{lean:.26,pry:.15,fR:STEP('R',-.075,-.02,-.1)}],
  // 左へ体を開く: 左足を引いて回り、上手で引きつける
  [1.5,{pry:.75,lean:.4,h:.88,px:.02,fL:[.13,-.08,.9,0,'mid',.02],ch:[.1,.15,0]}],
  // 振り切る: 前へかがんで相手を地面へ
  [1.9,{pry:1.05,lean:.62,h:.8,ch:[.15,.2,0],fR:[-.04,.05,.6,.4,'toe']}],
  [2.4,{lean:.4,h:.86,ch:[.08,.1,0]}],
  // 構え直す（相手の方を向いたまま）
  [3.2,{...DEF_POSE,pry:1.0,fL:[.13,-.08,.9,0,'mid'],fR:[-.04,.05,.6,0,'mid'],hd:[.25,0,0],lv:1}],[3.9,{}],
  [4.6,{...DEF_POSE,fL:STEP('L',.075,.0,.15),fR:STEP('R',-.075,-.02,-.1)}]]});
CLIPS.throw_d.upd=(t,P)=>utDummy(t,P);
renameM('throw_d','正面から上手投げ');
