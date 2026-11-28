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
function ckDummy(t,P){window.__P3=P;const K=KD(t,CKD);const g=K.grab||0;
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
// ---------- 正面から上手投げ（2026-11-28 作り直し 2 回目。Shuji「全くもってできていない」） ----------
// 相撲の上手投げの流れ: 向き合って寄る → 胸を合わせて四つに組む（左手は相手の右腕の上から帯＝上手、右手は相手の左わきの下から帯）
// → 左足を後ろへ大きく引いて体を左へ開き（約 100°回る）、上手で相手を自分のまわりへ振り回す → 相手はつんのめって前へ手をつき、
// プレイヤーの左前へうつ伏せに倒れる → プレイヤーは前かがみで追い、手を離して起き上がる → 元の向きへ戻る
// 角度: プレイヤーの向き th、相手のいる方向 ph（プレイヤーから見た方位、0 が正面 +z）、相手の向き ps
const UT={T:5.6};
const utTh=t=>KD(t,[[0,{v:0}],[1.85,{v:0}],[2.45,{v:1.25}],[2.85,{v:1.75}],[4.6,{v:1.75}],[5.6,{v:0}]]).v;
// プレイヤーの足（向き th、足幅 w、前後 f）
const utFt=(th,k,w=.08,f=0,lift=0)=>{const sg=k==='L'?1:-1,c=Math.cos(th),s=Math.sin(th);return[sg*w*c+f*s,-sg*w*s+f*c,th+sg*.12,0,'mid',lift];};
// 相手の姿勢: 方位 ph・距離 r・腰の高さ y・向き ps・前かがみ ln・横倒し rl。足は腰の下から左右へ（fb: 前後、ly: 浮き）
function utO(ph,r,y,ps,ln,rl,o={}){const x=r*Math.sin(ph),z=r*Math.cos(ph),c=Math.cos(ps),s=Math.sin(ps);
 const ft=(sg,fb,ly)=>[x+sg*.08*c+fb*s,D3.ank+ly,z-sg*.08*s+fb*c];
 return{P:[x,y,z],R:[ln,ps,rl],C:o.C||[0,0,0],H:o.H||[0,0,0],LF:ft(1,o.lfb||0,o.lly||0),RF:ft(-1,o.rfb||0,o.rly||0),LK:o.LK,RK:o.RK,grab:o.grab??1,flat:o.flat??1,reach:o.reach||0,lie:o.lie||0};}
const UTD=[[0,utO(0,.46,D3.pelY,Math.PI,0,0,{grab:0})],
 [.6,utO(0,.36,.52,Math.PI,.12,0,{grab:0,lfb:.04,rfb:-.04})],
 // 四つに組む: 胸を合わせ、頭は自分の左へ
 [1.1,utO(0,.31,.48,Math.PI,.26,0,{C:[.08,0,-.22],H:[-.15,0,-.6],lfb:.05,rfb:-.08})],
 [1.85,utO(.02,.31,.48,Math.PI-.03,.26,0,{C:[.08,0,-.22],H:[-.15,0,-.6],lfb:.04,rfb:-.09})],
 // 振り回される: 右足が浮き、体が回り始める
 [2.45,utO(1.15,.38,.45,Math.PI+1.15-.05,.32,.05,{C:[.1,0,-.25],H:[-.1,0,-.7],lfb:.06,rfb:-.12,rly:.06})],
 // つんのめる: 前へ倒れ、手を前へ伸ばす
 [2.85,utO(1.75,.36,.32,1.75+2.05,1.05,.2,{C:[.15,0,0],H:[.2,0,-.2],lfb:-.18,rfb:-.3,lly:.02,rly:.12,grab:0,reach:1,flat:0})],
 // 手をつく
 [3.15,utO(2.0,.42,.18,2.0+1.7,1.35,.25,{C:[.1,0,0],H:[.15,0,0],lfb:-.36,rfb:-.38,lly:-.03,rly:-.03,reach:1,LK:[0,-1,0],RK:[0,-1,0],flat:0})],
 // うつ伏せに倒れて止まる
 [3.5,utO(2.05,.45,.11,2.05+1.6,1.52,.3,{C:[0,0,0],H:[.1,-.4,0],lfb:-.4,rfb:-.42,lly:-.04,rly:-.04,reach:0,lie:1,LK:[0,-1,0],RK:[0,-1,0],flat:0})],
 [4.8,{H:[.05,-.5,0]}],[5.6,{}]];
function utDummy(t,P){window.__P3=P;const K=KD(t,UTD);const g=K.grab||0;const c=Math.cos(K.R[1]),s=Math.sin(K.R[1]);const loc=(lx,ly,lz)=>[K.P[0]+lx*c+lz*s,K.P[1]+ly,K.P[2]-lx*s+lz*c];
 // 組んでいる間: 相手の右手（差し手）はプレイヤーの左わきの下から帯、左手（上手）はプレイヤーの右腕の上から帯
 const relL=loc(.17,.05,.05),relR=loc(-.17,.05,.05);let LH=relL,RH=relR;
 if(g>0){LH=mixA(relL,pW(P,'pelvis',[-.1,-.02,-.03]),g);RH=mixA(relR,pW(P,'pelvis',[.1,-.02,-.04]),g);}
 // 手をつく: 床の前方へ
 const rc=K.reach||0;if(rc>0&&g<=0){const fl=(lx)=>{const q=loc(lx,0,.3);return[q[0],.04,q[2]];};LH=mixA(LH,fl(.13),rc);RH=mixA(RH,fl(-.13),rc);}
 if(K.lie){const q1=loc(.2,0,.1),q2=loc(-.2,0,.12);LH=[q1[0],.05,q1[2]];RH=[q2[0],.05,q2[2]];}
 K.LH=LH;K.RH=RH;K.LP=[0,-1,0];K.RP=[0,-1,0];poseD3(P.d,K);return K;}
clip('throw_d','制圧','正面から上手投げ',{dur:UT.T,props:withD3()});
C2('throw_d',{dur:UT.T,props:withD3(),
 // 体全体の向きは yaw で回す（腰の pry で回すと、前かがみが元の向きのまま残る）。キーの足・手の目標は床に対しての位置なので、体の向きの分だけ戻して渡す
 mod:(t,P)=>{const th=utTh(t);const c=Math.cos(th),s=Math.sin(th);const loc=v=>[v[0]*c-v[2]*s,v[1],v[0]*s+v[2]*c];
  for(const f of['fL','fR']){const a=P[f];if(a){const q=loc([a[0],0,a[1]]);P[f]=[q[0],q[2],a[2]-th,...a.slice(3)];}}
  const w=t<.75?0:t<1.1?ss((t-.75)/.35):t<2.9?1:t<3.3?1-ss((t-2.9)/.4):0;if(w<=0)return;
  const K=KD(t,UTD);const q=d3At(K,d=>({up:wp3(d.pel,[-.1,-.02,-.06]),sh:wp3(d.pel,[.1,-.02,.0])}));
  P.wL=w;P.wR=w;P.tL=loc(q.up);P.tR=loc(q.sh);P.pL=[.8,.4,-.3];P.pR=[-.7,-.6,-.2];P.gL=.95;P.gR=.95;},
 post:(t,s)=>{s.yaw=utTh(t);},
 k:[[0,{lean:.04,aL:[-.25,0,.2],aR:[-.25,0,-.2],eL:-.6,eR:-.6,fL:utFt(0,'L'),fR:utFt(0,'R')}],
  [.6,{lean:.2,h:.95,fL:utFt(0,'L',.08,.08,.03)}],
  // 四つ: 腰を落として前へ、頭は自分の左（相手の頭と左右にずれる）
  [1.1,{lean:.34,h:.89,ch:[.06,0,-.18],hd:[.0,-.1,-.5],lv:1,fR:utFt(0,'R',.09,-.06)}],
  [1.85,{lean:.34,h:.88,fL:utFt(0,'L',.09,.08),fR:utFt(0,'R',.09,-.06)}],
  // 左足を後ろへ大きく引いて体を開く（右足を軸に回る）
  [2.45,{lean:.45,h:.82,ch:[.08,.25,-.12],fL:utFt(1.25,'L',.12,-.12,.04),fR:utFt(.7,'R',.09,-.02)}],
  // 振り切る: 前へかがみ、上手で相手を下へ
  [2.85,{lean:.72,h:.76,ch:[.15,.2,0],hd:[.25,0,.1],fL:utFt(1.75,'L',.12,-.12),fR:utFt(1.3,'R',.1,.0)}],
  [3.3,{lean:.62,h:.8}],
  // 手を離して起き上がる
  [4.0,{...DEF_POSE,lean:.1,hd:[.3,0,0],lv:1,fL:utFt(1.75,'L',.1,-.1),fR:utFt(1.75,'R',.09,0)}],[4.6,{}],
  // 元の向きへ戻る（足を踏みかえる）
  [5.1,{fR:utFt(.9,'R',.08,0,.03),fL:utFt(1.75,'L',.1,-.1)}],[5.6,{hd:[-.02,0,0],lean:.04,fL:utFt(0,'L',.08,0,.03),fR:utFt(0,'R',.08,0)}]]});
CLIPS.throw_d.upd=(t,P)=>utDummy(t,P);
renameM('throw_d','正面から上手投げ');
// ---------- 相手役を 3 頭身にした、引きずる・武器を奪う・振りほどく（プレイヤーの動きはそのまま、相手役の動きを作り直し） ----------
const pW=(P,b,o=[0,0,0])=>{root.updateMatrixWorld(true);P.n.updateMatrixWorld(true);return P.n.worldToLocal(B[b].localToWorld(new THREE.Vector3(...o))).toArray();};
const mixA=(x,y,g)=>x.map((v,i)=>v+(y[i]-v)*g);
// 引きずる: 気を失った相手の脇の下に手を入れ、上体を起こして後ろ向きに引く。相手の頭はプレイヤー側、脚は床の上を引きずられる
CLIPS.drag.props=withD3();
CLIPS.drag.upd=(t,P)=>{const hL=pW(P,'handL'),hR=pW(P,'handR');const m=[(hL[0]+hR[0])/2,(hL[1]+hR[1])/2,(hL[2]+hR[2])/2];
 const z=m[2]+.24;const K={P:[m[0],.12,z],R:[-.85,0,0],C:[.1,0,0],H:[.25,.35,.55+.05*Math.sin(t*3)],LF:[m[0]+.08,.06,z+.4],RF:[m[0]-.06,.06,z+.41],LK:[0,1,.2],RK:[0,1,.2],flat:0,
  LH:[m[0]+.2,.1,z-.05],RH:[m[0]-.2,.1,z-.05],LP:[.5,1,0],RP:[-.5,1,0]};poseD3(P.d,K);};
// 武器を奪う: 拳銃を向けてくる相手の手首を両手でとらえ、外へひねって奪う。相手は手を押さえて下がり、両手を上げる
const DAK=[[0,{...d3Stand(0,.46,Math.PI),gun:1,aim:1}],[1.15,{...d3Stand(0,.44,Math.PI,{lean:.05}),aim:1}],
 [1.6,{...d3Stand(.02,.43,Math.PI-.25,{lean:-.12,H:[-.25,0,.1]}),aim:1}],[2.0,{...d3Stand(.02,.44,Math.PI-.15,{lean:-.18,H:[-.2,0,0]}),aim:0}],
 [2.5,{...d3Stand(0,.62,Math.PI,{lean:-.08,dh:.02}),up:0}],[3.0,{...d3Stand(0,.64,Math.PI,{lean:-.03}),up:1}],[4.6,{up:1}]];
CLIPS.disarm.props=withD3(0x5a3434,P=>{P.dg=bx(P.d.hR,.03/1,.1,.17,0,-.05,.06,0x151617);P.dg.scale.setScalar(.7);});
CLIPS.disarm.upd=(t,P)=>{const K=KD(t,DAK);const c=Math.cos(K.R[1]),s=Math.sin(K.R[1]);const loc=(lx,ly,lz)=>[K.P[0]+lx*c+lz*s,K.P[1]+ly,K.P[2]-lx*s+lz*c];
 // 構えた右手（体の右前、胸の高さ）。プレイヤーにつかまれている間（1.15〜2.0 秒）はプレイヤーの両手の間へ
 const aimH=loc(-.05,.13,.25);const g=t<1.0?0:t<1.2?ss((t-1)/.2):t<1.95?1:t<2.2?1-ss((t-1.95)/.25):0;let rh=aimH;
 if(g>0){const a=pW(P,'handL'),b=pW(P,'handR');rh=mixA(aimH,[(a[0]+b[0])/2,(a[1]+b[1])/2-.01,(a[2]+b[2])/2+.03],g);}
 const up=K.up||0,ai=K.aim||0;const rest=loc(-.15,-.12,.05),hold=loc(-.08,.0,.12);
 K.RH=ai>0?mixA(hold,rh,Math.min(1,ai*1.0)):mixA(hold,loc(-.13,.36,.06),up);K.RP=[0,-1,0];
 K.LH=ai>0?mixA(loc(.15,-.1,.03),loc(.02,.05,.14),Math.max(0,1-ai)):mixA(loc(.03,.0,.12),loc(.13,.36,.06),up);K.LP=[0,-1,0];
 poseD3(P.d,K);P.dg.visible=t<1.95;};
// 振りほどく: 背後から抱きつかれる → 腰を落とし、右ひじを後ろへ → 相手はのけぞって離れる → プレイヤーは振り向いて構える
const ESK=[[0,{P:[.06,D3.pelY,-.17],R:[.12,0,0],C:[.06,0,-.1],H:[.1,-.5,-.35],LF:[.09,D3.ank,-.2],RF:[-.05,D3.ank,-.22],hug:1}],[1.2,{P:[.06,.5,-.16],R:[.18,0,0],H:[.12,-.5,-.35]}],
 [1.45,{P:[.02,.52,-.24],R:[-.25,0,.05],C:[-.1,0,0],H:[-.45,-.1,0],hug:0}],[1.9,{P:[.04,.5,-.38],R:[-.2,0,.12],C:[.0,0,0],H:[.35,0,0],LF:[.11,D3.ank,-.34],RF:[-.04,D3.ank,-.46]}],
 [2.6,{P:[.04,.48,-.44],R:[.15,0,.05],C:[.15,0,0],H:[.15,0,0],LF:[.1,D3.ank,-.42],RF:[-.04,D3.ank,-.5]}],[4.4,{P:[.03,D3.pelY-.02,-.46],R:[.05,0,0],C:[0,0,0],H:[0,0,0],LF:[.1,D3.ank,-.44],RF:[-.04,D3.ank,-.48]}]];
CLIPS.escape.props=withD3(0x5a3434);
CLIPS.escape.upd=(t,P)=>{const K=KD(t,ESK);const g=K.hug||0;
 const hugL=pW(P,'pelvis',[.075,.1,.1]),hugR=pW(P,'pelvis',[-.075,.1,.1]);
 const loc=(lx,ly,lz)=>[K.P[0]+lx,K.P[1]+ly,K.P[2]+lz];const face=t>1.6&&t<2.7;
 K.LH=mixA(face?loc(.06,.32,.12):loc(.16,.02,.08),hugL,g);K.RH=mixA(face?loc(-.06,.33,.12):loc(-.16,.02,.08),hugR,g);K.LP=[.6,-.3,-.4];K.RP=[-.6,-.3,-.4];
 poseD3(P.d,K);};
// ---------- 担ぎ方の案（2026-11-28 Shuji「人の担ぎ方が変、担ぎ方の案出して」） ----------
// 相手役はプレイヤーの胸の骨に対して置く（歩いて胸が揺れても一緒に動く）。o: 腰の位置、r: 腰の向き（オイラー YXZ）、手足の目標も胸に対して
function d3OnChest(P,sp,only){root.updateMatrixWorld(true);P.n.updateMatrixWorld(true);const Q=B.chest.getWorldQuaternion(new THREE.Quaternion()),gq=P.n.getWorldQuaternion(new THREE.Quaternion()).invert();
 const ql=gq.clone().multiply(Q);const L=v=>P.n.worldToLocal(B.chest.localToWorld(new THREE.Vector3(...v).divideScalar(B.chest.getWorldScale(new THREE.Vector3()).x).multiplyScalar(1))).toArray();
 const qp=ql.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(...sp.r,'YXZ')));const e=new THREE.Euler().setFromQuaternion(qp,'YXZ');
 const dir=v=>new THREE.Vector3(...v).applyQuaternion(ql).toArray();
 const K={P:L(sp.o),R:[e.x,e.y,e.z],C:sp.C||[0,0,0],H:sp.H||[0,0,0],flat:0,fk:1};
 for(const k of['LH','RH','LF','RF'])if(sp[k])K[k]=L(sp[k]);for(const k of['LP','RP','LK','RK'])if(sp[k])K[k]=dir(sp[k]);for(const k of['LT','RT'])if(sp[k]!=null)K[k]=sp[k];
 if(only)return K;poseD3(P.d,K);return K;}
// ---------- 担ぐ: 両肩に担ぐ（消防士搬送）（決定 2026-11-28 Shuji「担ぎ方は両肩で、担いでいる間は強制しゃがみ姿勢で、もっと肩や背中できちんと担いでいる感じを出して」） ----------
// プレイヤーは前へかがんだしゃがみ姿勢。相手は背中と両肩の上に横向きに乗る（腹がプレイヤーの背中に付く）。
// 相手の腰はプレイヤーの右肩の上、上体と頭は左へ垂れ、両腕は左肩の前へだらりと下がる。脚は右肩から胸の前へ垂れ、プレイヤーの右腕で抱える。左手は相手の手首を握る
// しゃがみは操作のしゃがみ歩きと同じ（背中はほぼ地面と平行、2026-11-28 Shuji「しゃがみ姿勢ってもっと背中は地面と平行レベルじゃないの？」）。
// 胸の骨の座標: +y が前、+z が下、-z が上、+x が左。相手は平らな背中の上に横向きにうつ伏せで乗る
const FMC={o:[-.12,.13,-.17],r:[0,0,-Math.PI/2-.08],C:[.45,0,0],H:[.65,0,.1],
 // 腕と頭は左肩の先から下へ垂れる。右手はプレイヤーの左手が握る（同じ点）
 LH:[.31,.06,.27],RH:[.2,.17,.23],LP:[0,-1,0],RP:[0,-1,0],
 // 脚は右肩の先から下へ垂れる。プレイヤーの右腕が抱える
 LF:[-.24,.24,.27],RF:[-.3,.16,.29],LK:[0,1,0],RK:[0,1,0]};
const FMP={hR:[-.2,.2,.19],pR:[-.6,0,1],hL:[.2,.17,.23],pL:[.6,0,1]};
const c2r=(s,v)=>c2p(s,new V3(...v)).applyQuaternion(pelQ(s)).add(pelPos(s));
function fmArms(s){for(const k of['L','R']){const r=arm3(s,k,c2r(s,FMP['h'+k]),new V3(...FMP['p'+k]),1);s['arm'+k]=r.arm;s['fore'+k]=r.fore;s['grip'+k]=.95;}}
const carryUpd=(t,P)=>d3OnChest(P,FMC);
CLIPS.carry.props=withD3();CLIPS.carry.dur=2*LOWSTEP.TSc;CLIPS.carry.upd=carryUpd;
CLIPS.carry.pose=(t,s)=>{const P=lowWalkPose(t,.8,true);P.wL=0;P.wR=0;solveP(s,P);fmArms(s);};
// ---------- 担ぐ・降ろして隠す（両肩に担ぐ、担いでいる間はしゃがみ） ----------
// 2 つの姿勢 KA（床の上など、体の座標）と KB（背中の上）を混ぜる。腰の向きは最短の回り方で混ぜる
function d3Mix(KA,KB,w){if(w<=0)return KA;if(w>=1)return KB;const o={...KB};
 for(const k of['P','C','H','LH','RH','LF','RF','LP','RP','LK','RK'])if(KA[k]&&KB[k])o[k]=mixA(KA[k],KB[k],w);
 const qa=new THREE.Quaternion().setFromEuler(new THREE.Euler(...KA.R,'YXZ')),qb=new THREE.Quaternion().setFromEuler(new THREE.Euler(...KB.R,'YXZ'));const e=new THREE.Euler().setFromQuaternion(qa.slerp(qb,w),'YXZ');o.R=[e.x,e.y,e.z];
 o.fk=1;o.flat=0;return o;}
const lerpP=(A,Bp,u)=>{if(u<=0)return A;if(u>=1)return Bp;const a={...A},b={...Bp};for(const f of['fL','fR'])if(a[f]&&b[f]&&a[f][4]!==b[f][4]){a[f]=footToAnkle(a[f]);b[f]=footToAnkle(b[f]);}return lerpV2(a,b,u);};
// 床にうつ伏せ（プレイヤーの前を横切る向き、頭は左 +x）
const LIE_F={P:[-.06,.11,.34],R:[1.52,Math.PI/2,0],C:[0,0,0],H:[0,.6,0],LF:[-.46,.06,.29],RF:[-.47,.06,.39],LK:[0,-1,0],RK:[0,-1,0],LH:[.06,.05,.16],RH:[.06,.05,.52],LP:[0,1,0],RP:[0,1,0],flat:0,fk:1};
// 担ぐ: 横にしゃがみ、相手の背中の服をつかんで背中の上へ引き上げ、両肩に乗せる → しゃがんだまま担いで止まる
{const T=4.6;const SQ=[[0,{...DEF_POSE}],[.5,{...DEF_POSE}],[1.2,{...CRCH,lean:.8,h:.52,fL:[.1,.06,.3,.3,'toe'],fR:[-.1,-.06,-.3,.3,'toe'],hd:[.2,0,0]}],[1.5,{lean:.85,h:.5}]];
 const grab=(K,sg)=>d3At(K,d=>wp3(d.ch,[sg*.09,.06,-.09]));
 CLIPS.lift.props=withD3();CLIPS.lift.dur=T;CLIPS.lift.loop=false;
 CLIPS.lift.pose=(t,s)=>{const PA=KP(t,SQ);const PB=lowWalkPose(0,0,true);PB.wL=0;PB.wR=0;const u=ss((t-1.5)/1.1);const P=lerpP(PA,PB,u);P.wL=0;P.wR=0;solveP(s,P);
  // 手: つかむ（0.9〜1.5 秒は相手の背中）→ 担ぐ持ち方へ
  const g=t<.8?0:t<1.3?ss((t-.8)/.5):1,c=ss((t-1.5)/1.0);if(g<=0)return;
  for(const[k,sg]of[['L',1],['R',-1]]){const a=new V3(...grab(LIE_F,sg)),b=c2r(s,FMP['h'+k]);const T2=a.clone().lerp(b,c);const rest=c2r(s,[sg*.15,.2,.18]);const tgt=rest.lerp(T2,g);
   const pole=new V3(sg*.6,-.3,-.4).lerp(new V3(...FMP['p'+k]),c);const r=arm3(s,k,tgt,pole,1);s['arm'+k]=slerpE(s['arm'+k],r.arm,g);s['fore'+k]=lerpV2(s['fore'+k],r.fore,g);s['grip'+k]=.95*g;}};
 CLIPS.lift.upd=(t,P)=>{const w=ss((t-1.5)/1.1);if(w<=0){poseD3(P.d,LIE_F);return;}const KB=d3OnChest(P,FMC,1);poseD3(P.d,d3Mix(LIE_F,KB,w));};}
// 降ろして隠す: 担いだまましゃがんだ姿勢で木箱の前へ → 背中から木箱の中へ下ろして仰向けに寝かせる → 手を離し、ふたを閉めて立つ
{const T=5.6;const CR={xa:-.6,xb:.62,za:.28,zb:.8,h:.34};
 const IN_C={P:[-.08,.14,.54],R:[-1.45,-Math.PI/2,0],C:[0,0,0],H:[-.1,.6,0],LF:[-.42,.07,.47],RF:[-.44,.07,.6],LK:[0,1,0],RK:[0,1,0],LH:[.05,.2,.47],RH:[.04,.2,.62],LP:[0,0,-1],RP:[0,0,1],flat:0,fk:1};
 CLIPS.stash.props=withD3(undefined,P=>{const c=0x7a5c3a,g=new THREE.Group();P.n.add(g);const W=CR.xb-CR.xa,D=CR.zb-CR.za,cx=(CR.xa+CR.xb)/2,cz=(CR.za+CR.zb)/2;
  bx(g,W,.03,D,cx,.015,cz,c);bx(g,W,CR.h,.03,cx,CR.h/2,CR.za,c);bx(g,W,CR.h,.03,cx,CR.h/2,CR.zb,c);bx(g,.03,CR.h,D,CR.xa,CR.h/2,cz,c);bx(g,.03,CR.h,D,CR.xb,CR.h/2,cz,c);
  P.lid=new THREE.Group();P.lid.position.set(cx,CR.h,CR.zb);g.add(P.lid);bx(P.lid,W+.02,.03,D+.02,0,0,-D/2,0x8a6a48);});
 CLIPS.stash.dur=T;CLIPS.stash.loop=false;
 const ST2=[[0,{...DEF_POSE}],[3.3,{...DEF_POSE}],[4.2,{...DEF_POSE,h:.985,lean:.03}]];
 CLIPS.stash.pose=(t,s)=>{const PB=lowWalkPose(0,0,true);PB.wL=0;PB.wR=0;
  // 木箱の上へかがみ込む（背中はさらに前へ）
  const PD={...PB,lean:PB.lean+.25,h:PB.h-.04};const d=ss((t-.5)/1.0)*(1-ss((t-2.6)/.7));const stand=ss((t-3.0)/1.1);
  let P=lerpP(PB,PD,d);if(stand>0)P=lerpP(P,{...DEF_POSE},stand);P.wL=0;P.wR=0;solveP(s,P);
  // 手: 担ぐ持ち方 → 相手の胸の上（下ろしていく）→ 離す → 右手でふたの前の縁を押して閉める → 下ろす
  const lw=ss((t-.5)/1.4),rel=ss((t-2.2)/.4),lidT=ss((t-2.5)/.7);
  for(const[k,sg]of[['L',1],['R',-1]]){const hold=c2r(s,FMP['h'+k]);const KA=d3Mix(IN_C,IN_C,1);const onB=new V3(...d3At(IN_C,dd=>wp3(dd.ch,[sg*.07,.08,.1])));
   let tgt=hold.clone().lerp(onB,lw);let w=1-rel;
   /* 右手はそのまま、ふたの前の縁へ移って押し下げる（2.2〜3.1 秒）、それから離す */
   if(k==='L'){/* 左手は離したあと木箱の縁に置く */tgt=tgt.lerp(new V3(.22,CR.h+.03,CR.za+.02),rel);w=t<3.0?1:1-ss((t-3.0)/.4);}
   if(k==='R'){const a=-1.25*(1-lidT);const D=CR.zb-CR.za;const lid=new V3(-.15,CR.h+D*Math.sin(-a)+.02,CR.zb-D*Math.cos(-a));const m=ss((t-2.2)/.4);tgt=tgt.lerp(lid,m);w=t<3.0?1:1-ss((t-3.0)/.4);}
   if(w<=.01)continue;const r=arm3(s,k,tgt,new V3(sg*.6,-.3,-.4),1);s['arm'+k]=slerpE(s['arm'+k],r.arm,w);s['fore'+k]=lerpV2(s['fore'+k],r.fore,w);s['grip'+k]=.9*w;}};
 CLIPS.stash.upd=(t,P)=>{const w=ss((t-.5)/1.4);const KA=d3OnChest(P,FMC,1);poseD3(P.d,d3Mix(KA,IN_C,w));P.lid.rotation.x=1.25*(1-ss((t-2.5)/.7));};}
