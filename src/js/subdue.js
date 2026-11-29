// ===================== 制圧モーション（相手役は 3 頭身、2026-11-28 作り直し） =====================
// 相手役の姿勢は KD（キー）→ poseD3。プレイヤーの手を相手の体の一点に合わせるときは、見えない相手役 D3X を同じ時刻の姿勢にして位置を読む
const D3X=makeD3();
const d3At=(K,fn)=>{poseD3(D3X,K);return fn(D3X);};
const wp3=(o,p=[0,0,0])=>o.localToWorld(new THREE.Vector3(...p)).toArray();
// ---------- 背後からチョークスリーパー ----------
// 忍び寄る → 右腕を首に回し、左手で右手首を握って締める → 後ろへ引いて重心を崩す → 相手がもがく → 力が抜ける → 抱えたまま座らせ、仰向けに寝かせる → 離れる
const CK={T:6.4};
const CKD=[[0,{...d3Stand(0,.2,0,{H:[0,.25,0]}),grab:0,sit:0,lie:0}],[.9,d3Stand(0,.2,0,{H:[0,-.2,0]})],[1.35,{...d3Stand(0,.2,0,{H:[.05,-.1,0]}),grab:0}],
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
function ckDummy(t,P){window.__P3=P;const K=KD(t,CKD);const g=K.grab||0,sw=K.sit||0,lw=K.lie||0;
 // 手はいつも目標位置へ（IK）。体の横に垂らす → 座る・寝るときは床 → 締められている間はプレイヤーの前腕、を重さで混ぜてつなぐ（2026-11-28: 切り替わる瞬間に手が飛んでいた）
 const nat=d3At({...K,LH:undefined,RH:undefined},d=>[wp3(d.hL),wp3(d.hR)]);const mix=(x,y,w)=>x.map((v,i)=>v+(y[i]-v)*w);
 let LH=nat[0],RH=nat[1],LP=[.5,-.4,-.7],RP=[-.5,-.4,-.7];
 if(sw>0){LH=mix(LH,[K.P[0]+.17,.05,K.P[2]+.04],sw);RH=mix(RH,[K.P[0]-.17,.05,K.P[2]+.04],sw);}
 if(lw>0){LH=mix(LH,[K.P[0]+.2,.05,K.P[2]-.02],lw);RH=mix(RH,[K.P[0]-.2,.05,K.P[2]-.02],lw);LP=mix(LP,[.3,1,0],lw);RP=mix(RP,[-.3,1,0],lw);}
 if(g>0){root.updateMatrixWorld(true);P.n.updateMatrixWorld(true);const e=B.foreR.getWorldPosition(new THREE.Vector3()),h=B.handR.getWorldPosition(new THREE.Vector3());
  const a=P.n.worldToLocal(e.clone().lerp(h,.35)).toArray(),b=P.n.worldToLocal(e.clone().lerp(h,.85)).toArray();LH=mix(LH,b,g);RH=mix(RH,a,g);LP=mix(LP,[.6,-.6,.3],g);RP=mix(RP,[-.6,-.6,.3],g);}
 K.LH=LH;K.RH=RH;K.LP=LP;K.RP=RP;poseD3(P.d,K);return K;}
clip('choke','制圧','背後からチョークスリーパー',{dur:CK.T,props:withD3()});
// 2026-11-29: 手の動き（mod）とキー（k）を CK に置いて、ゲーム用（actions.js の g_choke）でも使う
C2('choke',{dur:CK.T,props:withD3(),
 // 締めている間（1.45〜3.6 秒）、右手は相手ののどを横切って相手の左の首すじへ、左手は右手首へ。相手の首の位置は見えない相手役から読む
 mod:CK.mod=(t,P)=>{const w=t<1.3?0:t<1.6?ss((t-1.3)/.3):t<3.8?1:t<4.6?1-ss((t-3.8)/.8):0;if(w<=0)return;
  const K=KD(t,CKD);const q=d3At(K,d=>{const nk=d.nk;return{th:wp3(nk,[.0,.03,.075]),side:wp3(nk,[.085,.04,.04]),sh:wp3(d.ch,[0,.12,.02])};});
  const lo=t>3.8?1-w:0;const tR=q.side,tL=[(q.side[0]+q.th[0])/2,q.th[1]-.01,q.th[2]-.02];
  P.wR=w;P.wL=w;P.tR=tR;P.tL=tL;P.pR=[-.5,-.3,-.8];P.pL=[.6,-.5,-.4];P.gR=.9;P.gL=.9;P.hR=[0,0,-.4];},
 k:CK.k=[[0,{...SNEAKP(),pz:-.36,fL:STEP('L',.075,-.3,.2),fR:STEP('R',-.075,-.42,-.2)}],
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
// ---------- 正面から上手投げ（2026-11-28 作り直し 3 回目。Shuji「もっとダイナミックに」） ----------
// 寄る → 四つに組む → 押し合う → 腰を落として右へ一瞬ためる → 左足を大きく引いて一気に 130°以上体を開き、上手で相手を振り回す
// → 相手は足が地面から浮き、体が水平になって宙を回り、空中で転がって背中から床へ叩きつけられて弾む → プレイヤーは片ひざが床に付くほど沈んで振り切る
// → 起き上がり、元の向きへ戻る。角度: プレイヤーの向き th、相手の方位 ph（プレイヤーから見て、0 が正面 +z）、相手の向き ps、転がり S
const UT={T:5.2};
const utTh=t=>KD(t,[[0,{v:0}],[1.5,{v:0}],[1.75,{v:-.28}],[2.2,{v:1.6}],[2.55,{v:2.3}],[3.9,{v:2.3}],[5.2,{v:0}]]).v;
const utFt=(th,k,w=.08,f=0,lift=0)=>{const sg=k==='L'?1:-1,c=Math.cos(th),s=Math.sin(th);return[sg*w*c+f*s,-sg*w*s+f*c,th+sg*.12,0,'mid',lift];};
// 相手の姿勢。o.lf / o.rf / o.lh / o.rh は腰に対しての位置（宙にいる間の手足）。ないときは足は床、手は体の横
function utO(ph,r,y,ps,ln,rl,o={}){const x=r*Math.sin(ph),z=r*Math.cos(ph);const S=o.S||0;
 const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(ln,ps,rl,'YXZ')).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),S));
 const W=v=>new THREE.Vector3(...v).applyQuaternion(q).add(new THREE.Vector3(x,y,z)).toArray();const c=Math.cos(ps),s=Math.sin(ps);
 const gf=(sg,fb)=>[x+sg*.08*c+fb*s,D3.ank,z-sg*.08*s+fb*c];
 const K={P:[x,y,z],R:[ln,ps,rl],S,C:o.C||[0,0,0],H:o.H||[0,0,0],LF:o.lf?W(o.lf):gf(1,o.lfb||0),RF:o.rf?W(o.rf):gf(-1,o.rfb||0),
  LK:o.LK||(o.lf?W([0,0,1]).map((v,i)=>v-[x,y,z][i]):undefined),RK:o.RK||(o.rf?W([0,0,1]).map((v,i)=>v-[x,y,z][i]):undefined),grab:o.grab??1,flat:o.lf?0:1,lie:o.lie||0};
 if(o.lh){K.LHw=W(o.lh);K.RHw=W(o.rh);K.LH=K.LHw;K.RH=K.RHw;K.LP=W([0,0,-1]).map((v,i)=>v-[x,y,z][i]);K.RP=K.LP;}/* LH/RH: 担ぐの宙の手（d3Mix で混ぜる）。上手投げは utDummy で上書き */
 return K;}
const UTD=[[0,utO(0,.46,D3.pelY,Math.PI,0,0,{grab:0})],
 [.5,utO(0,.36,.52,Math.PI,.15,0,{grab:0,lfb:.04,rfb:-.04})],
 // 四つに組む
 [.95,utO(0,.31,.48,Math.PI,.26,0,{C:[.08,0,-.22],H:[-.15,0,-.6],lfb:.05,rfb:-.08})],
 // 押し合う（相手が押し込んでくる → こらえる）
 [1.2,utO(-.03,.29,.47,Math.PI-.03,.32,0,{C:[.1,0,-.22],H:[-.15,0,-.6],lfb:.0,rfb:-.14})],
 [1.5,utO(.02,.31,.47,Math.PI+.02,.28,0,{C:[.08,0,-.22],H:[-.15,0,-.6],lfb:.06,rfb:-.08})],
 // ため: 右へ一瞬ひねられて、相手の重心が左足に乗る
 [1.75,utO(-.3,.32,.46,Math.PI-.3,.3,-.05,{C:[.08,0,-.22],H:[-.15,0,-.6],lfb:.04,rfb:-.1})],
 // 振り回す: 足が浮き、体が持ち上がる
 [2.0,utO(.75,.5,.6,Math.PI+.75,.35,.15,{C:[.05,0,-.3],H:[-.3,0,-.8],lf:[.1,-.32,-.12],rf:[-.08,-.3,-.18],lh:[.2,.2,.05],rh:[-.2,.2,.05]})],
 // 宙: 体が水平になり、脚が振り上がる
 [2.1,utO(1.2,.58,.64,1.2+Math.PI/2+.9,.85,.25,{S:.4,C:[-.05,0,-.1],H:[-.3,0,-.4],lf:[.1,-.3,-.2],rf:[-.08,-.3,-.25],lh:[.25,.16,0],rh:[-.25,.16,0],grab:.5})],
 [2.22,utO(1.7,.52,.6,1.7+Math.PI/2+.35,1.25,.3,{S:.9,C:[-.1,0,.1],H:[-.3,0,.2],lf:[.12,-.3,-.25],rf:[-.1,-.28,-.3],lh:[.3,.12,-.05],rh:[-.32,.1,-.05],grab:0})],
 // 空中で転がり、背中が下に
 [2.42,utO(2.25,.57,.42,2.25+Math.PI/2+.1,1.45,.1,{S:2.3,C:[-.15,0,0],H:[-.4,0,0],lf:[.12,-.3,-.18],rf:[-.1,-.3,-.12],lh:[.3,.05,-.1],rh:[-.3,.05,-.1],grab:0})],
 // 叩きつけられる → 弾む → 止まる（仰向け、手足を投げ出す）
 [2.55,utO(2.45,.58,.12,2.45+Math.PI/2,1.52,0,{S:Math.PI,H:[-.25,0,0],lf:[.14,-.38,0],rf:[-.12,-.4,.03],lh:[.33,.06,.04],rh:[-.33,.04,.06],grab:0,lie:1})],
 [2.68,utO(2.5,.59,.19,2.5+Math.PI/2,1.45,.05,{S:Math.PI,H:[-.4,0,0],lf:[.14,-.36,.08],rf:[-.12,-.38,.1],lh:[.33,.1,.08],rh:[-.33,.1,.08],grab:0,lie:1})],
 [2.85,utO(2.52,.59,.11,2.52+Math.PI/2,1.53,0,{S:Math.PI,H:[-.1,.4,0],lf:[.15,-.39,-.02],rf:[-.13,-.4,0],lh:[.34,.03,0],rh:[-.34,.03,.02],grab:0,lie:1})],
 [4.4,utO(2.52,.59,.11,2.52+Math.PI/2,1.53,0,{S:Math.PI,H:[-.05,.5,0],lf:[.15,-.39,-.02],rf:[-.13,-.4,0],lh:[.34,.03,0],rh:[-.34,.03,.02],grab:0,lie:1})],[5.2,{}]];
function utDummy(t,P){window.__P3=P;const K=KD(t,UTD);const g=K.grab||0;const c=Math.cos(K.R[1]),s=Math.sin(K.R[1]);const loc=(lx,ly,lz)=>[K.P[0]+lx*c+lz*s,K.P[1]+ly,K.P[2]-lx*s+lz*c];
 const relL=K.LHw||loc(.17,.05,.05),relR=K.RHw||loc(-.17,.05,.05);let LH=relL,RH=relR;
 if(g>0){LH=mixA(relL,pW(P,'pelvis',[-.1,-.02,-.03]),g);RH=mixA(relR,pW(P,'pelvis',[.1,-.02,-.04]),g);}
 K.LH=LH;K.RH=RH;if(!K.LP){K.LP=[0,-1,0];K.RP=[0,-1,0];}poseD3(P.d,K);return K;}
clip('throw_d','制圧','正面から上手投げ',{dur:UT.T,props:withD3()});
C2('throw_d',{dur:UT.T,props:withD3(),
 mod:(t,P)=>{const th=utTh(t);const c=Math.cos(th),s=Math.sin(th);const loc=v=>[v[0]*c-v[2]*s,v[1],v[0]*s+v[2]*c];
  for(const f of['fL','fR']){const a=P[f];if(a){const q=loc([a[0],0,a[1]]);P[f]=[q[0],q[2],a[2]-th,...a.slice(3)];}}
  // 帯を持つ: 組んでから宙へ放るまで（.7〜2.25 秒）
  const w=t<.6?0:t<.95?ss((t-.6)/.35):t<2.15?1:t<2.4?1-ss((t-2.15)/.25):0;if(w<=0)return;
  const K=KD(t,UTD);const q=d3At(K,d=>({up:wp3(d.pel,[-.1,-.02,-.06]),sh:wp3(d.pel,[.1,-.02,.0])}));
  P.wL=w;P.wR=w;P.tL=loc(q.up);P.tR=loc(q.sh);P.pL=[.8,.4,-.3];P.pR=[-.7,-.6,-.2];P.gL=.95;P.gR=.95;},
 post:(t,s)=>{s.yaw=utTh(t);},
 k:[[0,{lean:.04,aL:[-.25,0,.2],aR:[-.25,0,-.2],eL:-.6,eR:-.6,fL:utFt(0,'L'),fR:utFt(0,'R')}],
  [.5,{lean:.2,h:.95,fL:utFt(0,'L',.08,.08,.03)}],
  [.95,{lean:.34,h:.89,ch:[.06,0,-.18],hd:[0,-.1,-.5],lv:1,fR:utFt(0,'R',.09,-.06)}],
  // 押し込まれてこらえる → 押し返す
  [1.2,{lean:.28,h:.88,pz:-.03,fR:utFt(0,'R',.09,-.12)}],[1.5,{lean:.36,h:.86,pz:0,fL:utFt(0,'L',.09,.08)}],
  // ため: 腰を落として右へひねる
  [1.75,{lean:.42,h:.8,ch:[.08,-.25,-.18],fL:utFt(-.28,'L',.1,.08),fR:utFt(-.28,'R',.1,-.06)}],
  // 一気に開く: 左足を大きく後ろへ振り、右足のつま先で回る
  [2.2,{lean:.62,h:.76,ch:[.12,.35,-.1],hd:[.15,.1,-.3],fL:utFt(1.6,'L',.13,-.16,.05),fR:[-.02,.03,1.1,.5,'toe']}],
  // 振り切る: 片ひざが床に付くほど沈む
  [2.55,{...KNEEL,free:0,lean:.7,h:.58,ch:[.18,.25,0],hd:[.3,0,0],lv:1,fL:utFt(2.3,'L',.12,-.16),fR:[-.08,.0,1.7,1.2,'toe']}],
  [3.0,{lean:.62,h:.6}],
  // 起き上がる
  [3.7,{...DEF_POSE,lean:.1,hd:[.3,0,0],lv:1,fL:utFt(2.3,'L',.1,-.1),fR:utFt(2.3,'R',.09,0)}],[4.1,{}],
  [4.7,{fR:utFt(1.2,'R',.08,0,.03),fL:utFt(2.3,'L',.1,-.1)}],[5.2,{hd:[-.02,0,0],lean:.04,fL:utFt(0,'L',.08,0,.03),fR:utFt(0,'R',.08,0)}]]});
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
// 相手の腹を、首の後ろの両肩の上（肩甲骨のあたり）に横向きに乗せる。上体は肩の高さのまま左へ渡り、頭と腕は左肩の外へ垂れる。
// 脚は右肩の外でひざを曲げて垂れる（床に着かないよう、たたんで小さく）。プレイヤーは右腕で脚を、左手で相手の手首を、肩の高さで握る
const FMC={o:[-.1,.06,-.19],r:[0,0,-Math.PI/2-.05],C:[.18,0,0],H:[1.0,0,.1],
 LH:[.3,.12,.18],RH:[.22,.16,.08],LP:[0,-1,0],RP:[0,-1,0],
 LF:[-.27,-.06,.1],RF:[-.3,.02,.12],LK:[0,1,-.6],RK:[0,1,-.6]};
const FMP={hR:[-.2,.12,.02],pR:[-1,-.1,-.1],hL:[.22,.16,.08],pL:[1,-.1,-.1]};
const c2r=(s,v)=>c2p(s,new V3(...v)).applyQuaternion(pelQ(s)).add(pelPos(s));
function fmArms(s){for(const k of['L','R']){const r=arm3(s,k,c2r(s,FMP['h'+k]),new V3(...FMP['p'+k]),1);s['arm'+k]=r.arm;s['fore'+k]=r.fore;s['grip'+k]=.95;}}
const carryUpd=(t,P)=>d3OnChest(P,FMC);
CLIPS.carry.props=withD3();CLIPS.carry.dur=2*LOWSTEP.TSc;CLIPS.carry.upd=carryUpd;
CLIPS.carry.pose=(t,s)=>{const P=lowWalkPose(t,.8,true);P.wL=0;P.wR=0;P.h+=.05;solveP(s,P);fmArms(s);};/* 担いでいる重さで、腰は少しだけ高く（脚で支える） */
// ---------- 担ぐ・降ろして隠す（両肩に担ぐ、担いでいる間はしゃがみ） ----------
// 2 つの姿勢 KA（床の上など、体の座標）と KB（背中の上）を混ぜる。腰の向きは最短の回り方で混ぜる
function d3Mix(KA,KB,w){if(w<=0)return KA;if(w>=1)return KB;const o={...KB};
 for(const k of['P','C','H','LH','RH','LF','RF','LP','RP','LK','RK'])if(KA[k]&&KB[k])o[k]=mixA(KA[k],KB[k],w);
 const qa=new THREE.Quaternion().setFromEuler(new THREE.Euler(...KA.R,'YXZ')),qb=new THREE.Quaternion().setFromEuler(new THREE.Euler(...KB.R,'YXZ'));const e=new THREE.Euler().setFromQuaternion(qa.slerp(qb,w),'YXZ');o.R=[e.x,e.y,e.z];
 o.fk=1;o.flat=0;return o;}
const lerpP=(A,Bp,u)=>{if(u<=0)return A;if(u>=1)return Bp;const a={...A},b={...Bp};for(const f of['fL','fR'])if(a[f]&&b[f]&&a[f][4]!==b[f][4]){a[f]=footToAnkle(a[f]);b[f]=footToAnkle(b[f]);}return lerpV2(a,b,u);};
// 床にうつ伏せ（プレイヤーの前を横切る向き、頭は左 +x）
const LIE_F={P:[-.06,.11,.34],R:[1.52,Math.PI/2,0],C:[0,0,0],H:[0,.6,0],LF:[-.46,.06,.29],RF:[-.47,.06,.39],LK:[0,-1,0],RK:[0,-1,0],LH:[.06,.05,.16],RH:[.06,.05,.52],LP:[0,1,0],RP:[0,1,0],flat:0,fk:1};
// 担ぐ（2026-11-28 作り直し。Shuji「持ち上げると言うより、天に投げてキャッチする感じに」）:
// 横にしゃがんで背中の服をつかむ → 腰の高さまで一気に引き起こす → 反動で沈む → 全身で伸び上がって頭の上へ放り上げる（相手は宙で横向きに浮く）
// → 落ちてくる相手の下へ沈み込んで両肩で受け止める（ひざで衝撃を吸って一度沈み、戻る）→ しゃがんだまま担ぐ
const bump=(t,a,b)=>{const u=(t-a)/(b-a);return u<=0||u>=1?0:Math.sin(Math.PI*u);};
{const T=4.0;
 const SQ=[[0,{...DEF_POSE}],[.4,{...DEF_POSE}],[1.0,{...CRCH,lean:.8,h:.52,fL:[.1,.06,.3,.3,'toe'],fR:[-.1,-.06,-.3,.3,'toe'],hd:[.2,0,0]}],
  [1.5,{...DEF_POSE,h:.92,lean:.22,fL:[.1,.06,.3,0,'mid'],fR:[-.1,-.06,-.3,0,'mid'],hd:[0,0,0]}],[1.72,{h:.82,lean:.14}],
  [2.0,{h:1.0,lean:-.08,hd:[-.25,0,0],fL:[.1,.06,.3,.55,'toe'],fR:[-.1,-.06,-.3,.55,'toe']}]];
 // 相手（体の座標）。宙の手足は腰に対しての位置
 const AIR=[[1.0,LIE_F],[1.5,utO(0,.3,.42,Math.PI/2,1.3,0,{lf:[.08,-.3,.16],rf:[-.08,-.3,.18],lh:[.2,.05,.2],rh:[-.2,.05,.22],grab:0})],
  [1.72,utO(0,.28,.38,Math.PI/2,1.38,0,{lf:[.08,-.3,.17],rf:[-.08,-.3,.19],lh:[.2,.04,.21],rh:[-.2,.04,.22],grab:0})],
  // 顔の前を通って頭の上へ（2026-11-29 Shuji「手が背中まで貫通する瞬間がある」: 前は 1.5〜1.9 秒で相手の胴がプレイヤーの体の真ん中を通り、手が相手の背中側へ抜けていた → 体の前・腰の高さ → 顔の前 → 頭の上）
  [1.9,utO(0,.3,.95,Math.PI/2,1.45,0,{S:.08,lf:[.09,-.29,.15],rf:[-.09,-.3,.13],lh:[.23,.1,.17],rh:[-.23,.12,.16],grab:0})],
  [2.05,utO(Math.PI,.05,1.32,Math.PI/2,1.5,0,{S:.15,lf:[.1,-.28,.12],rf:[-.1,-.3,.06],lh:[.26,.18,.12],rh:[-.26,.2,.1],grab:0})],
  [2.22,utO(Math.PI,.12,1.1,Math.PI/2,1.55,-.05,{S:.05,lf:[.1,-.28,.16],rf:[-.1,-.3,.12],lh:[.26,.12,.16],rh:[-.26,.14,.14],grab:0})]];
 const KA=t=>{if(t<=1.0)return LIE_F;for(let i=0;i<AIR.length-1;i++){const[a,A]=AIR[i],[b,Bk]=AIR[i+1];if(t<=b){const u=ss((t-a)/(b-a));return d3Mix(A,Bk,u);}}return AIR[AIR.length-1][1];};
 const grab=(K,sg)=>d3At(K,d=>wp3(d.ch,[sg*.09,.06,-.09]));
 CLIPS.lift.props=withD3();CLIPS.lift.dur=T;CLIPS.lift.loop=false;
 CLIPS.lift.pose=(t,s)=>{const PA=KP(t,SQ);const PB=lowWalkPose(0,.8,true);PB.wL=0;PB.wR=0;PB.h+=.05;
  // 受け止めたらひざで沈み、戻る
  PB.h-=.09*bump(t,2.22,2.85);PB.lean+=.1*bump(t,2.22,2.85);
  const u=ss((t-2.05)/.25);const P=lerpP(PA,PB,u);P.wL=0;P.wR=0;solveP(s,P);
  // 手: つかむ → 相手の背中について引き起こし、放り上げる（2.0 秒で離す）→ 頭の上 → 落ちてくる相手を肩の上で受け止める持ち方へ
  const g=t<.75?0:t<1.0?ss((t-.75)/.25):1;if(g<=0)return;const K=KA(t);const rel=ss((t-1.92)/.15),cat=ss((t-2.06)/.38);/* 受け止める持ち方へは 0.38 秒で（手が相手を追って伸び切ったところから、肘を急に曲げない） */const ext=1+.35*bump(t,1.4,2.3);
  for(const[k,sg]of[['L',1],['R',-1]]){const on=new V3(...grab(K,sg));const hold=c2r(s,FMP['h'+k]);
   let tgt=on.clone().lerp(hold,cat);/* 放る間も手は相手の背中の服の所を追う（届かない高さでは腕を伸ばし切って下で待つ）。2026-11-29 Shuji「手が背中まで貫通する瞬間がある」: 手を頭の上の決まった点へ動かしていたので、上がってくる相手の胴の中を手が通り、背中側へ抜けていた */const rest=c2r(s,[sg*.15,.2,.18]);tgt=rest.lerp(tgt,g);
   // 手が相手の胴・太ももの中に入るときは、面の外へ押し出す（2026-11-29 Shuji「手が背中まで貫通する瞬間がある」）。
   // 届かない高さでは手は肩から目標への線の上で止まるので、その「実際に手が来る点」で調べる。押し出す量は入り込みの深さでなめらかに効かせる
   if(cat<1){const sg2=d3At(K,d=>[[wp3(d.pel),wp3(d.ch,[0,.17,0]),.14],[wp3(d.tL),wp3(d.kL),.09],[wp3(d.tR),wp3(d.kR),.09]]);
    const S=shoulderW(s,k),D=tgt.clone().sub(S),reach=(LU+LF)*ext*.98;let R=D.length()>reach?S.clone().addScaledVector(D.normalize(),reach):tgt.clone();let dep=0;
    for(const[a0,b0,r]of sg2){const A=new V3(...a0),ab=new V3(...b0).sub(A),u=Math.max(0,Math.min(1,R.clone().sub(A).dot(ab)/ab.lengthSq()));const c=A.addScaledVector(ab,u),v=R.clone().sub(c),dd=v.length();
     if(dd<r&&dd>1e-5){dep=Math.max(dep,r-dd);R=c.addScaledVector(v,r/dd);}}
    if(dep>0)tgt=tgt.clone().lerp(R,ss(dep/.03)*(1-cat));}
   // 届くぎりぎりでは肘の角度が急に変わる（腕が伸び切る手前はわずかな距離で肘が大きく曲がる）ので、目標の距離を伸び切りの手前でゆるやかに頭打ちにする
   {const S=shoulderW(s,k),D=tgt.clone().sub(S),L=D.length(),mx=(LU+LF)*ext,a0=.85*mx,w0=.13*mx;if(L>a0)tgt=S.clone().addScaledVector(D.normalize(),a0+w0*Math.tanh((L-a0)/w0));}
   const pole=new V3(sg*1,-.25,-.1).lerp(new V3(sg*.8,-.2,.3),rel)/* 肘は横へ張る（後ろ下向きだと、引き起こす間に肘が相手の胴に入っていた） */.lerp(new V3(...FMP['p'+k]),cat);const r=arm3(s,k,tgt,pole,ext);s['arm'+k]=slerpE(s['arm'+k],r.arm,g);s['fore'+k]=lerpV2(s['fore'+k],r.fore,g);s['grip'+k]=.95*g*(1-rel*(1-cat));}
  s.armExt=ext;};
 CLIPS.lift.upd=(t,P)=>{const c=ss((t-2.1)/.25);const K=KA(t);if(c<=0){poseD3(P.d,K);return;}const KB=d3OnChest(P,FMC,1);
  // 受け止めた瞬間、相手も少し弾む
  const k2=d3Mix(K,KB,c);if(t>2.22){const b=.03*bump(t,2.3,2.6);k2.P=[k2.P[0],k2.P[1]+b,k2.P[2]];}poseD3(P.d,k2);};}
// 降ろして隠す: 担いだまましゃがんだ姿勢で木箱の前へ → 背中から木箱の中へ下ろして仰向けに寝かせる → 手を離し、ふたを閉めて立つ
// 降ろして隠す（2026-11-28 作り直し。Shuji「担ぎ→隠しの遷移をちゃんとしたい」）: 担いで歩くと同じ姿勢から始まり、ふたは閉じている
// 担いだまま止まる → 左手で相手の手首を離し、ふたの縁を持って開ける → 前へかがみ、相手を肩から木箱の上へ送り出す（うつ伏せ）→ 中で仰向けに転がして寝かせる
// → 手を離して左手は縁、右手でふたを閉める → 立つ
{const T=5.0;const CR={xa:-.6,xb:.62,za:.4,zb:.92,h:.34};/* 担いでいる相手の頭が当たらないよう、木箱は少し前 */const D=CR.zb-CR.za,LIDO=1.25;
 const lidEdge=a=>new V3(.0,CR.h+D*Math.sin(a)+.02,CR.zb-D*Math.cos(a));
 const lidA=t=>LIDO*(ss((t-.35)/.5)-ss((t-2.75)/.55));
 // 木箱の上（うつ伏せ、頭は左 +x）→ 木箱の中（同じ向きのまま背中へ転がる）
 const K2={P:[-.05,.5,.64],R:[1.52,Math.PI/2,0],S:0,C:[0,0,0],H:[.35,0,0],LF:[-.43,.36,.6],RF:[-.45,.36,.69],LK:[0,-1,0],RK:[0,-1,0],LH:[.3,.28,.56],RH:[.3,.28,.72],LP:[0,0,-1],RP:[0,0,1],flat:0,fk:1};
 const K3={P:[-.07,.14,.66],R:[1.52,Math.PI/2,0],S:Math.PI,C:[0,0,0],H:[-.1,.6,0],LF:[-.42,.07,.59],RF:[-.44,.07,.72],LK:[0,1,0],RK:[0,1,0],LH:[.04,.2,.6],RH:[.04,.2,.72],LP:[0,0,-1],RP:[0,0,1],flat:0,fk:1};
 const mixS=(A,Bk,w)=>{const o=d3Mix(A,Bk,w);o.S=(A.S||0)+((Bk.S||0)-(A.S||0))*w;return o;};
 // 放り込む（2026-11-28 Shuji「隠す時も同じ感じに」）: 肩から木箱の上の宙へ放り上げ → 弧を描いて落ち、中で背中から着いて弾む
 const AIR2=[[1.45,{...K2,P:[-.04,.62,.42],R:[1.45,Math.PI/2,0],S:0}],[1.72,{...K2,P:[-.05,.9,.56],R:[1.4,Math.PI/2,.1],S:1.2,LF:[-.43,.8,.5],RF:[-.45,.82,.6],LH:[.3,.95,.52],RH:[.32,.92,.62]}],
  [1.92,{...K3,P:[-.06,.42,.64],S:2.6,LF:[-.42,.3,.58],RF:[-.44,.33,.7],LH:[.05,.5,.6],RH:[.05,.5,.72]}],[2.02,K3],[2.12,{...K3,P:[-.07,.21,.66],H:[-.3,.4,0]}],[2.3,K3]];
 const oppWorld=t=>{if(t<=AIR2[0][0])return AIR2[0][1];for(let i=0;i<AIR2.length-1;i++){const[a,A]=AIR2[i],[b,Bk]=AIR2[i+1];if(t<=b)return mixS(A,Bk,ss((t-a)/(b-a)));}return K3;};
 CLIPS.stash.props=withD3(undefined,P=>{const c=0x7a5c3a,g=new THREE.Group();P.n.add(g);const W=CR.xb-CR.xa,cx=(CR.xa+CR.xb)/2,cz=(CR.za+CR.zb)/2;
  bx(g,W,.03,D,cx,.015,cz,c);bx(g,W,CR.h,.03,cx,CR.h/2,CR.za,c);bx(g,W,CR.h,.03,cx,CR.h/2,CR.zb,c);bx(g,.03,CR.h,D,CR.xa,CR.h/2,cz,c);bx(g,.03,CR.h,D,CR.xb,CR.h/2,cz,c);
  P.lid=new THREE.Group();P.lid.position.set(cx,CR.h,CR.zb);g.add(P.lid);bx(P.lid,W+.02,.03,D+.02,0,0,-D/2,0x8a6a48);P.crate=g;});
 CLIPS.stash.dur=T;CLIPS.stash.loop=false;
 // 担いで歩くの最初と同じ姿勢
 const carryP=()=>{const P=lowWalkPose(0,.8,true);P.wL=0;P.wR=0;P.h+=.05;return P;};
 CLIPS.stash.pose=(t,s)=>{const PB=carryP();const PD={...PB,lean:PB.lean+.18,h:PB.h+.03};
  // 体: 担いだまま沈んでため（1.0〜1.35）→ 伸び上がって放る（1.6、半分立つ）→ 木箱の上へかがむ（2.0）→ 立つ（3.4〜4.4）
  const PU={...DEF_POSE,h:.86,lean:.3,hd:[-.2,0,0],fL:PB.fL,fR:PB.fR};
  let P=PB;P={...P,h:P.h-.07*bump(t,.9,1.5)};const up=bump(t,1.25,2.1);if(up>0)P=lerpP(P,PU,up);const ov=ss((t-1.8)/.4)*(1-ss((t-3.1)/.5));if(ov>0)P=lerpP(P,PD,ov);
  const stand=ss((t-3.3)/1.0);if(stand>0)P=lerpP(P,{...DEF_POSE},stand);P.wL=0;P.wR=0;solveP(s,P);
  const a=lidA(t);const opp=oppWorld(t);const onC=(sg)=>new V3(...d3At(opp,dd=>wp3(dd.ch,[sg*.08,.08,-.08])));
  const throwW=bump(t,1.15,1.95),rel=ss((t-1.55)/.15);
  // 左手: 手首 → ふたの縁（開ける）→ 相手の背中（放る）→ 前へ振り出す → 木箱の縁
  {let T2=c2r(s,FMP.hL);const m1=ss((t-.2)/.4),m2=ss((t-.85)/.3),m3=ss((t-1.75)/.35);
   T2=T2.lerp(lidEdge(a).add(new V3(.15,0,0)),m1*(1-m2));T2=T2.lerp(c2r(s,FMP.hL),m2);T2=T2.lerp(onC(1),ss((t-1.25)/.15)*(1-rel)).lerp(new V3(.14,.85,.42),rel*(1-m3));T2=T2.lerp(new V3(.22,CR.h+.03,CR.za+.02),m3);
   const w=1-ss((t-3.5)/.4);if(w>.01){const r=arm3(s,'L',T2,new V3(.6,-.6,-.2).lerp(new V3(...FMP.pL),(1-m1)*(1-ss((t-1.2)/.3))),1+.3*throwW);s.armL=slerpE(s.armL,r.arm,w);s.foreL=lerpV2(s.foreL,r.fore,w);s.gripL=.9*w*(1-rel*(1-m3));}}
  // 右手: 脚 → 相手の腰（放る）→ 前へ振り出す → ふたの縁（閉める）→ 離す
  {let T2=c2r(s,FMP.hR);const m3=ss((t-2.3)/.45),dn=ss((t-1.75)/.35);
   T2=T2.lerp(onC(-1),ss((t-1.25)/.15)*(1-rel)).lerp(new V3(-.14,.85,.42),rel*(1-dn)).lerp(c2r(s,[-.15,.15,.2]),dn*(1-m3));T2=T2.lerp(lidEdge(a).add(new V3(-.15,0,0)),m3);
   const w=1-ss((t-3.25)/.5);if(w>.01){const r=arm3(s,'R',T2,new V3(-.6,-.6,-.2).lerp(new V3(...FMP.pR),1-ss((t-1.2)/.3)),1+.3*throwW);s.armR=slerpE(s.armR,r.arm,w);s.foreR=lerpV2(s.foreR,r.fore,w);s.gripR=.9*w*(1-rel*(1-m3));}}};
 CLIPS.stash.upd=(t,P)=>{const u1=ss((t-1.3)/.2);let K=d3OnChest(P,FMC,1);
  const fr=ss((t-.2)/.4)*(1-ss((t-.85)/.3));if(fr>0){const dang=d3OnChest(P,{...FMC,RH:[.27,.1,.24]},1);K.RH=mixA(K.RH,dang.RH,fr);}
  K=u1<=0?K:mixS(K,oppWorld(t),u1);poseD3(P.d,K);P.lid.rotation.x=lidA(t);};
 // つなぎの確かめ用: 担いで歩いて木箱の前で止まり、そのまま隠す（歩いている間は木箱が近づいてくる。最後の 1 歩の終わりと隠すの始まりは同じ姿勢）
 {const TW=2*(2*LOWSTEP.TSc);clip('carry_stash','制圧','担いで歩いて隠す（つなぎ）',{dur:TW+T,loop:false});addMotionAfter('stash','carry_stash','制圧','担いで歩いて隠す（つなぎ）');
  C2('carry_stash',{dur:TW+T,loop:false,props:CLIPS.stash.props,k:[[0,{}]]});CLIPS.carry_stash.loop=false;
  let v=0;CLIPS.carry_stash.pose=(t,s)=>{if(t<TW){CLIPS.carry.pose(t,s);v=s.scroll||v;}else CLIPS.stash.pose(t-TW,s);};
  CLIPS.carry_stash.upd=(t,P,s)=>{if(t<TW){P.crate.position.z=(v||.4)*(TW-t);P.lid.rotation.x=0;carryUpd(t,P);}else{P.crate.position.z=0;CLIPS.stash.upd(t-TW,P);}};}
}
