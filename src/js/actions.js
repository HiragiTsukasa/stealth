// ===================== ゲームの中の行動（2026-11-28 Shuji「チョークスリーパー、上手投げができない」「飛び越しとかもできない」「ドア開ける、覗く、担ぐ、隠すも追加して」） =====================
// 近くにあるもの（敵・倒れた敵・木箱・ドア・低い遮蔽物）に合わせて、右側に行動ボタンが出る。押すと、モーション一覧と同じ動きをその場で再生する。
// しくみ:
//  - 動きの座標（モーションを作った場所）を、相手や物の実際の位置と向きに合わせる。始まりの約 0.4〜0.9 秒で、プレイヤーを相手のまわりを回るように合わせる位置へ寄せる
//  - 動きの中の相手役（制圧の人形）が世界の敵の代わりをする。始まりは世界の敵の今の姿勢から 0.5 秒かけて動きの姿勢へつなぎ、終わりは相手役の姿勢をそのまま世界の敵へ写す
//  - 動きの終わりに体がずれている分（腰の位置・向き）は世界の位置へ移し、前の姿勢もその分だけ戻しながら操作の姿勢へつなぐ（体は 1 フレームも飛ばない）
//  - ドアは動きの中のドアの開く角度で世界のドアを動かし、木箱は動きの中のふたの角度で世界のふたを動かす（動きの中のドア・木箱は見せない）
{const V=THREE.Vector3,ACT=window.ACT={on:null,carry:null,bake:null,opts:[]};const ss=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x);};
 const wr=a=>Math.atan2(Math.sin(a),Math.cos(a));
 const l2w=(O,h,lx,lz)=>[O[0]+lx*Math.cos(h)+lz*Math.sin(h),O[1]-lx*Math.sin(h)+lz*Math.cos(h)];
 const w2l=(O,h,x,z)=>{const dx=x-O[0],dz=z-O[1];return[dx*Math.cos(h)-dz*Math.sin(h),dx*Math.sin(h)+dz*Math.cos(h)];};
 const est=e=>e.st||(e.down?'down':'stand');
 const PARTS=['pel','ch','nk','aL','eL','hL','tL','kL','fL','aR','eR','hR','tR','kR','fR'];
 // 相手役の姿勢を世界の敵へ写す（位置・向きも）
 const takePose=(src,dst)=>{src.g.updateMatrixWorld(true);const p=new V(),q=new THREE.Quaternion(),sc=new V();src.g.matrixWorld.decompose(p,q,sc);dst.g.position.copy(p);dst.g.quaternion.copy(q);
  for(const k of PARTS){dst[k].position.copy(src[k].position);dst[k].quaternion.copy(src[k].quaternion);}dst.g.updateMatrixWorld(true);};
 // 世界の敵の今の姿勢を覚える（始まりのつなぎ用）
 const snap=e=>{e.g.updateMatrixWorld(true);const S={M:e.g.matrixWorld.clone()};for(const k of PARTS)S[k]=[e[k].position.clone(),e[k].quaternion.clone()];return S;};
 // 覚えた姿勢へ w の重さで寄せる（腰は世界での位置・向き、ほかの関節は回転）
 const blendSnap=(d,S,w)=>{if(w<=0)return;d.g.updateMatrixWorld(true);const pm=new THREE.Matrix4().compose(S.pel[0],S.pel[1],new V(1,1,1));
  const loc=d.g.matrixWorld.clone().invert().multiply(S.M.clone().multiply(pm));const p=new V(),q=new THREE.Quaternion(),sc=new V();loc.decompose(p,q,sc);
  d.pel.position.lerp(p,w);d.pel.quaternion.slerp(q,w);for(const k of PARTS){if(k!=='pel')d[k].quaternion.slerp(S[k][1],w);}d.g.updateMatrixWorld(true);};
 // ---------- ゲーム用のモーション（一覧のものの写し。1 回だけ再生、小道具は世界に合わせて置く） ----------
 const placeProps=(P,A,c)=>{P.fade=1;P.g.scale.setScalar(GS);P.g.position.set(root.position.x,0,root.position.z);P.g.rotation.y=(c.flip?Math.PI:0)+(window.HEADING||0);P.g.visible=true;P.g.updateMatrixWorld(true);};
 const gclip=(id,base,o={})=>{const b=CLIPS[base];const c=CLIPS[id]={...b,id,loop:false,_seam:undefined,...o};const up=o.upd||b.upd;
  c.upd=(t,P,s)=>{const A=ACT.on&&ACT.on.clip===id?ACT.on:null;if(A)placeProps(P,A,c);up&&up(t,P,s);if(A&&A.after)A.after(t,P);};return c;};
 // 背後から絞める（2026-11-29 Shuji「背後から絞める時の最初の忍足あれけして」）: ゲームでは忍び足（しゃがんで忍び寄る 1.25 秒）を飛ばし、
 // 立ったまま 2 歩（右・左）で寄り、2 歩目で両手を前へ上げ始めて腕を回す。一覧の動きの 0.6 秒目から始まるように時間をずらす（1.6 秒目からは一覧と同じ）
 const CKS=.6;
 // 腕を回す間（1.3〜1.6 秒）、手の目標（相手の首）へ寄せる下の腕は 前へ上げたまま（垂らした腕から一気に寄せると肘が速く曲がるため）。締めている間に下ろしておく（見えない）
 const CKUP={aL:[-.7,-.1,.3],aR:[-.7,.1,-.3],eL:-1.2,eR:-1.2};
 gclip('g_choke','choke',{dur:CK.T-CKS,upd:(t,P,s)=>CLIPS.choke.upd(t+CKS,P,s)});
 C2('g_choke',{mod:CK.mod,k:[[CKS,{pz:-.24,fL:STEP('L',.075,-.22,.2),fR:STEP('R',-.075,-.26,-.2)}],
  [.85,{pz:-.21,fR:STEP('R',-.075,-.22,-.2,.04)}],[1.05,{pz:-.17,fR:STEP('R',-.075,-.18,-.2)}],
  [1.3,{pz:-.1,fL:STEP('L',.075,-.12,.2,.04),aL:[-.3,-.1,.22],aR:[-.3,.1,-.22],eL:-.75,eR:-.75,gL:.45,gR:.45}],[1.45,{pz:-.04,lean:.15,fL:STEP('L',.075,-.04,.2),...CKUP}],...CK.k.filter(([t])=>t>=1.6).map(([t,k])=>[t,t===1.6?{...k,...CKUP}:t===2.2?{...k,aL:DEF_POSE.aL,aR:DEF_POSE.aR,eL:DEF_POSE.eL,eR:DEF_POSE.eR,gL:DEF_POSE.gL,gR:DEF_POSE.gR}:k])]});
 {const p=CLIPS.g_choke.pose;CLIPS.g_choke.pose=(t,s)=>p(t+CKS,s);}
 if(!MOTIONS.find(m=>m.id==='g_choke'))MOTIONS.push({id:'g_choke',name:'背後から絞める（ゲーム用・忍び足なし）',cat:'制圧'});
 gclip('g_throw','throw_d');gclip('g_throw','throw_d');gclip('g_stash','stash');gclip('g_peek','door',{flip:0,name:'ドアを少し開けて覗く'});
 // ---------- 仰向けの相手を転がしてから担ぐ（倒れた敵は仰向けなので、担ぐ前にうつ伏せへ転がす） ----------
 // 動きの座標: プレイヤーの前を横切って寝ている（頭は左 +x）。仰向けは うつ伏せ（担ぐの始まりの姿勢）を体の縦の軸まわりに半回転したもの
 const LIEF={P:[-.06,.11,.34],R:[1.52,Math.PI/2,0],C:[0,0,0],H:[0,.6,0],LF:[-.46,.06,.29],RF:[-.47,.06,.39],LK:[0,-1,0],RK:[0,-1,0],LH:[.06,.05,.16],RH:[.06,.05,.52],LP:[0,1,0],RP:[0,1,0],flat:0,fk:1};
 const SUP={...LIEF,S:Math.PI,H:[0,0,0],LF:[-.46,.06,.39],RF:[-.47,.06,.29],LK:[0,1,0],RK:[0,1,0],LH:[.06,.05,.52],RH:[.06,.05,.16],LP:[0,0,1],RP:[0,0,-1]};
 const ROLL=1.7;
 // 転がす: 奥の肩と腰を手前へ引き起こす（奥の側が持ち上がって手前へ回り、うつ伏せになる）。腰は少し浮く
 const rollK=t=>{const u=ss((t-.75)/.6);if(u<=0)return{...SUP};if(u>=1)return{...LIEF};const K=d3Mix(SUP,LIEF,u);K.S=Math.PI*(1-u);K.P=[K.P[0],K.P[1]+.06*Math.sin(Math.PI*u),K.P[2]-.02*Math.sin(Math.PI*u)];
  for(const k of['LH','RH','LF','RF']){const a=SUP[k],b=LIEF[k];if(Math.abs(a[2]-b[2])>.05)K[k]=[K[k][0],K[k][1]+(k[1]==='H'?.18:.08)*Math.sin(Math.PI*u),K[k][2]];}K.flat=0;K.fk=1;return K;};
 const SQ1={...CRCH,lean:.8,h:.52,fL:[.1,.06,.3,.3,'toe'],fR:[-.1,-.06,-.3,.3,'toe'],hd:[.2,0,0]};
 const RSQ=[[0,{...DEF_POSE}],[.55,SQ1]];
 clip('g_lift','制圧','仰向けの相手を転がして担ぐ',{dur:ROLL+3.0,loop:false,props:withD3()});
 CLIPS.g_lift.pose=(t,s)=>{if(t>=ROLL){CLIPS.lift.pose(t-ROLL+1.0,s);return;}const P=KP(t,RSQ);P.wL=0;P.wR=0;solveP(s,P);
  // 手: 体の横 → 奥の肩（左手）と奥の腰（右手）→ 転がす間はそこについていく → 背中の服をつかむ（担ぐの始まりと同じ持ち方）
  const g=ss((t-.3)/.4);if(g<=0)return;
  // 転がす間の手は、奥の肩・腰から 背中のつかむ所へ、上を通る弧でなめらかに動かす（相手の点にぴったり付けると、点が肩の近くを通るときに肘が急に曲がり伸びした）
  const K0=rollK(.7);const gr=ss((t-.75)/.85);
  for(const[k,sg]of[['L',1],['R',-1]]){const far=new V(...d3At(K0,d=>k==='L'?wp3(d.ch,[.12,.1,0]):wp3(d.pel,[.1,-.02,0])));const grab=new V(...d3At(LIEF,d=>wp3(d.ch,[sg*.09,.06,-.09])));
   const rest=c2r(s,[sg*.15,.2,.18]);const tgt=rest.lerp(far.lerp(grab,gr).add(new V(0,.07*Math.sin(Math.PI*gr),0)),g);const pole=new V(sg*1,-.25,-.1);/* 担ぐ（subdue.js の lift）の始まりと同じ肘の向き */const r=arm3(s,k,tgt,pole,1);
   s['arm'+k]=slerpE(s['arm'+k],r.arm,g);s['fore'+k]=lerpV2(s['fore'+k],r.fore,g);s['grip'+k]=.9*g;}};
 CLIPS.g_lift.upd=(t,P)=>{if(t>=ROLL){CLIPS.lift.upd(t-ROLL+1.0,P);return;}poseD3(P.d,rollK(t));};
 gclip('g_lift','g_lift');
 // ---------- 担いだ相手を降ろす（担ぐを逆に再生: 頭の上へ放り上げ → 受け止めて前へ下ろし、うつ伏せに寝かせる → 立つ） ----------
 clip('g_drop','制圧','担いだ相手を降ろす',{dur:3.6,loop:false,props:withD3()});
 CLIPS.g_drop.pose=(t,s)=>CLIPS.lift.pose(4.0-t,s);CLIPS.g_drop.upd=(t,P)=>CLIPS.lift.upd(4.0-t,P);
 gclip('g_drop','g_drop');
 // ---------- ドアを押し開ける（新しく作った動き）: 手のひらをドアの端の近くに当てて押す → ドアは向こうへ大きく開く ----------
 // 動きの座標: プレイヤーは原点で +z を向く。ドアは z=DZ、sg=+1 はちょうつがいが左（+x）で右手で押す、sg=-1 は左右反対（左手）
 const DZ=.3,PUSHA=t=>.35*ss((t-.55)/.45)+1.1*ss((t-.75)/.9)*(t>.75?1:0),OPA=t=>Math.min(1.45,PUSHA(t));
 for(const sg of[1,-1]){const H=sg>0?'R':'L',O=sg>0?'L':'R',id='g_open'+(sg>0?'R':'L');
  const pt=(a,y)=>[sg*(.3-.5*Math.cos(a)),y,DZ+.5*Math.sin(a)-.035];
  const ft=(x,z,yaw)=>[x,z,yaw,0,'mid'];const fH=(z,lift)=>[-sg*.07,z,-sg*.12,0,'mid',lift||0],fO=(z,lift)=>[sg*.07,z,sg*.12,0,'mid',lift||0];
  const k0={['f'+H]:fH(-.01),['f'+O]:fO(.01)};
  clip(id,'操作',sg>0?'ドアを押し開ける（右手）':'ドアを押し開ける（左手）',{dur:2.0,loop:false,props:P=>{const c=0x6b6f78,z=DZ/GS;bx(P.g,.5/GS,1.4/GS,.08/GS,-.55/GS,.7/GS,z,c);bx(P.g,.5/GS,1.4/GS,.08/GS,.55/GS,.7/GS,z,c);bx(P.g,.6/GS,.12/GS,.08/GS,0,1.34/GS,z,c);
   const dg=new THREE.Group();dg.position.set(sg*.3/GS,0,z);P.g.add(dg);bx(dg,.6/GS,1.28/GS,.03/GS,-sg*.3/GS,.64/GS,0,0x8a6a48);P.door=dg;}});
  C2(id,{dur:2.0,loop:false,
   upd:(t,P)=>{P.door.rotation.y=sg*OPA(t);},
   // 押している手は、ドアの面の上の一点（ちょうつがいから .5）についていく
   mod:(t,P)=>{if((P['w'+H]||0)>0){const a=Math.min(OPA(t),.42);P['t'+H]=pt(a,.62);}},
   k:[[0,{...k0}],
    // 手を伸ばしてドアの端の近くに手のひらを当てる
    [.35,{lean:.08,['w'+H]:1,['p'+H]:[-sg*.6,-.5,-.3],['h'+H]:[0,0,-sg*.4],['g'+H]:.12,hd:[.05,0,0]}],[.55,{lean:.1}],
    // 押しながら、押す手の側の足を半歩前へ
    [.95,{lean:.16,pz:.07,ch:[.04,sg*.12,0],['f'+H]:fH(.15,.03)}],[1.1,{['f'+H]:fH(.16)}],
    // 手を離す（ドアは向こうへ大きく開いていく）→ 手を下ろし、反対の足をそろえる
    [1.3,{['w'+H]:0,['g'+H]:.3,lean:.08,ch:[0,0,0]}],[1.6,{pz:.11,['f'+O]:fO(.1,.03)}],[2.0,{lean:.02,hd:[-.02,0,0],pz:.11,['f'+O]:fO(.11),['f'+H]:fH(.12)}]]});
  gclip(id,id);}
 // ---------- 乗り越える: 走って片手をつき、脚を横へ振って越える（一覧の「段差を乗り越える」と同じ動き）。高さ hb の段に合わせる ----------
 const vaultPose=(t,s,hb)=>{const dh=hb-.39,v=RUNV(),bz=.12+v*(1.05-t);const r=S0();walkLike(r,t,{...RUN,SL:legLen()*2.2});const k=dh/standPy(1);
  const p=S0();solveP(p,{...DEF_POSE,...KP(t,[[.7,{h:1.02,lean:.35,free:1,fL:[.08,.05,.2,.5,'toe',.02],fR:[-.08,-.25,-.2,.6,'toe',.12+dh*.5],wL:1,tL:[.12,.41+dh,bz],pL:[.5,-.4,-.3],gL:.2,aR:[-.9,0,-.4],eR:-.9,lv:1}],
   [.95,{h:1.38+k,lean:.25,prz:.35,px:-.04,fL:[-.02,.0,.4,-.2,'mid',.46+dh],fR:[-.12,-.02,.1,-.1,'mid',.42+dh],tL:[.12,.41+dh,bz],kL:[-.6,.5],kR:[-.9,.5],aR:[-.6,0,-.9],eR:-.6}],
   [1.15,{h:1.2+k*.8,lean:.15,prz:.2,px:-.02,fL:[.0,.3,.3,-.2,'mid',.25+dh*.8],fR:[-.1,.24,-.1,-.2,'mid',.3+dh*.8],wL:.0,aL:[-.4,0,.5],eL:-.6}],[1.32,{h:.86,lean:.3,prz:0,px:0,fL:[.07,.18,.12,0,'mid'],fR:[-.07,.04,-.12,.5,'toe',.06],aR:[-.8,0,-.2],eR:-1.2,aL:[.4,0,.2],eL:-1.0}]]),scroll:0});
  const w=t<.55?0:t<.72?ss((t-.55)/.17):t<1.3?1:t<1.5?1-ss((t-1.3)/.2):0;const o=mixS(r,p,w);Object.assign(s,o);s.scroll=v;s.fin=1;};
 clip('g_vault','地形','高めの段を乗り越える（腰の高さ）',{dur:2.2,loop:false,props:P=>{P.box=bx(P.g,1.0/GS,.55/GS,.3/GS,0,.275/GS,0,0x8a7a62);}});
 CLIPS.g_vault.pose=(t,s)=>{const A=ACT.on||ACT.lastA;vaultPose(t,s,A&&A.vh||.55);};CLIPS.g_vault.upd=(t,P)=>{P.box.position.z=(.12+RUNV()*(1.05-t))/GS;};
 gclip('g_vault','g_vault');
 for(const id of['g_lift','g_drop','g_openR','g_vault'])if(!MOTIONS.find(m=>m.id===id))MOTIONS.push({id,name:CLIPS[id].name,cat:CLIPS[id].cat});
 // ---------- 担いでいる間の速さ（決定 2026-11-28 Shuji「dで」: 案D。「担ぎ時の移動、かなり遅いな」）----------
 // 歩き: しゃがみ歩きの足の運びを 1.2 倍（約 0.45 m/秒）。スティックをいっぱいに倒すと、しゃがみダッシュより歩幅を縮めた重い小走り（約 0.89 m/秒）
 window.CARRYW={...LOWSTEP,TS:LOWSTEP.TS/1.2};window.CRUNC={...CRUN,T:.52,slK:1.1,bob:.018,lean:.85,h:.64};
 clip('g_carryrun','制圧','担いで小走り',{dur:2*CRUNC.T,props:withD3()});
 CLIPS.g_carryrun.pose=(t,s)=>{walkLike(s,t,{...CRUNC,SL:legLen()*CRUNC.slK});fmArms(s);};CLIPS.g_carryrun.upd=(t,P)=>d3OnChest(P,FMC);
 if(!MOTIONS.find(m=>m.id==='g_carryrun'))MOTIONS.push({id:'g_carryrun',name:'担いで小走り',cat:'制圧'});
 // ---------- 動きの終わりのずれを世界の位置へ移す（前の姿勢は同じだけ戻す） ----------
 const motion0=motion;motion=(id,t)=>{const s=motion0(id,t);const B=ACT.bake;
  if(B&&id===B.id){s.yaw=(s.yaw||0)-B.dyaw;s.rx=(s.rx||0)-B.dx/GS;s.rz=(s.rz||0)-B.dz/GS;}
  if(id==='pad'){s.rx=s.rx||0;s.rz=s.rz||0;if(ACT.carry||(ACT.on&&ACT.on.fromCarry))fmArms(s);}/* 担いでいる操作の姿勢から隠す・降ろすへつなぐ間も、前の姿勢は担いだ腕のまま */
  return s;};
 // ---------- 始める・進める・終える ----------
 const arcPos=(A,u)=>{const C=A.C||A.O;const r0=Math.hypot(A.p0[0]-C[0],A.p0[1]-C[1]),r1=Math.hypot(A.O[0]-C[0],A.O[1]-C[1]);
  if(Math.min(r0,r1)<.15)return[A.p0[0]+(A.O[0]-A.p0[0])*u,A.p0[1]+(A.O[1]-A.p0[1])*u];
  const a0=Math.atan2(A.p0[0]-C[0],A.p0[1]-C[1]),a1=Math.atan2(A.O[0]-C[0],A.O[1]-C[1]);const a=a0+wr(a1-a0)*u,r=r0+(r1-r0)*u;return[C[0]+r*Math.sin(a),C[1]+r*Math.cos(a)];};
 ACT.start=A=>{A.p0=[TPS.pos.x,TPS.pos.z];A.h0=PAD.Y;const d=Math.hypot(A.O[0]-A.p0[0],A.O[1]-A.p0[1]);A.Ta=A.Ta||Math.max(.4,Math.min(.9,d*.8+Math.abs(wr(A.h-A.h0))*.12));A.drift=[0,0];
  PAD.md='low';if(PAD.firing)PAD.stopFire();ACT.on=A;if(A.begin)A.begin(A);selectMotion(A.clip);if(A.t0)mt=A.t0;window.padRefresh&&padRefresh();};
 const actStep=(A,dt)=>{const t=mt,u=ss(Math.min(1,(t-(A.t0||0))/A.Ta));const h=A.h0+wr(A.h-A.h0)*u;
  if(A.scroll){A.drift[0]+=Math.sin(h)*A.scroll*dt;A.drift[1]+=Math.cos(h)*A.scroll*dt;}
  const p=arcPos(A,u);TPS.pos.x=p[0]+A.drift[0];TPS.pos.z=p[1]+A.drift[1];
  PAD.Y=PAD.C=PAD.H=PAD.tgt=h;PAD.vY=PAD.vC=PAD.vH=0;PAD.lk=0;window.HEADING=h;
  if(A.step)A.step(t,dt);if(t>=A.Tend)actEnd(A);};
 const actEnd=A=>{const s=motion0(A.clip,A.Tend);const yaw=s.yaw||0,tot=HEADING+yaw,px=s.pxo||0,pz=s.pzo||0;
  const dx=px*Math.cos(tot)+pz*Math.sin(tot),dz=-px*Math.sin(tot)+pz*Math.cos(tot);
  if(A.end)A.end(A);
  ACT.camOff.x-=dx;ACT.camOff.z-=dz;
  window.__tp=1;// 確かめ用の記録に「ここで世界の位置を移した」と知らせる（体そのものは動かない）
  TPS.pos.x+=dx;TPS.pos.z+=dz;PAD.Y=PAD.C=PAD.H=PAD.tgt=tot;PAD.vY=PAD.vC=PAD.vH=0;window.HEADING=tot;
  ACT.bake={id:A.clip,dx,dz,dyaw:yaw,t:0};if(A.st){PAD.st=PAD.sst=A.st;}PAD.L=[];PAD.key=null;
  ACT.lastA=A;ACT.on=null;selectMotion('pad');window.padRefresh&&padRefresh();};
 ACT.busy=()=>!!(ACT.on||ACT.carry);
 // カメラが追う点: 世界の位置を移した分だけ元の所から始めて、0.5 秒ほどで追いつく
 ACT.camOff=new V();const camPt=new V();ACT.camP=dt=>{ACT.camOff.multiplyScalar(Math.exp(-dt*6));return camPt.copy(TPS.pos).add(ACT.camOff);};
 // ---------- それぞれの行動 ----------
 const ePos=e=>[e.g.position.x,e.g.position.z];
 // 立っている敵: 背後から → チョークスリーパー、正面から → 上手投げ
 const subdue=(e,back)=>{const ry=e.g.rotation.y,E=ePos(e);const h=back?ry:ry+Math.PI;const O=l2w(E,h,0,back?-.2:-.46);const S=snap(e);
  return{clip:back?'g_choke':'g_throw',O,h,C:E,Tend:back?CLIPS.g_choke.dur:CLIPS.throw_d.dur,e,
   begin:()=>{e.g.visible=false;e.st='busy';},after:(t,P)=>{if(t<.5)blendSnap(P.d,S,1-ss(t/.5));},
   end:()=>{if(PROPS&&PROPS.d)takePose(PROPS.d,e);e.g.visible=true;e.st='down';e.down=1;e.col.h=.12;}};};
 // 倒れた敵を担ぐ: 腰の位置と頭の向きに、動きの中の寝ている姿勢を合わせる
 const lift=e=>{e.g.updateMatrixWorld(true);const pp=e.pel.getWorldPosition(new V()),ph=e.head.getWorldPosition(new V());let ux=ph.x-pp.x,uz=ph.z-pp.z;const ul=Math.hypot(ux,uz)||1;ux/=ul;uz/=ul;
  const h=Math.atan2(-uz,ux);const o=l2w([0,0],h,SUP.P[0],SUP.P[2]);const O=[pp.x-o[0],pp.z-o[1]];const S=snap(e);
  return{clip:'g_lift',O,h,C:[pp.x,pp.z],Tend:CLIPS.g_lift.dur,e,st:'crouch',
   begin:()=>{e.g.visible=false;e.st='busy';PAD.wp=null;},after:(t,P)=>{if(t<.6)blendSnap(P.d,S,1-ss(t/.6));},
   end:()=>{e.g.position.set(0,0,0);e.g.quaternion.identity();e.g.visible=true;e.st='carried';ACT.carry=e;}};};
 const drop=e=>({fromCarry:1,clip:'g_drop',O:[TPS.pos.x,TPS.pos.z],h:PAD.Y,Ta:.3,Tend:CLIPS.g_drop.dur,e,st:'stand',
   begin:()=>{e.g.visible=false;ACT.carry=null;e.st='busy';},end:()=>{if(PROPS&&PROPS.d)takePose(PROPS.d,e);e.g.visible=true;e.st='down';}});
 // 木箱に隠す: 木箱の手前（ふたのちょうつがいの反対側）に立つ。反対側から来たときは、閉じているふたのちょうつがいを反対の辺へ付け替える（閉じている間は見た目は同じ）
 const CRD=.52,CRH=.34;
 const crSide=(cr,p)=>{const l=w2l([cr.g.position.x,cr.g.position.z],cr.g.rotation.y,p[0],p[1]);return l[1]<0?1:-1;};
 const setHinge=(cr,side)=>{cr.side=side;cr.lid.rotation.order='YXZ';if(side>0){cr.lid.position.z=CRD/2;cr.lid.rotation.set(0,0,0);}else{cr.lid.position.z=-CRD/2;cr.lid.rotation.set(0,Math.PI,0);}};
 const stashO=(cr,side)=>{const h=cr.g.rotation.y+(side>0?0:Math.PI);const o=l2w([0,0],h,.01,.66);return{h,O:[cr.g.position.x-o[0],cr.g.position.z-o[1]]};};
 const stash=(cr,e)=>{const side=crSide(cr,[TPS.pos.x,TPS.pos.z]);const{h,O}=stashO(cr,side);
  return{fromCarry:1,clip:'g_stash',O,h,C:[cr.g.position.x,cr.g.position.z],Tend:CLIPS.stash.dur,e,st:'stand',
   begin:()=>{setHinge(cr,side);e.g.visible=false;ACT.carry=null;e.st='busy';},
   after:(t,P)=>{if(P.crate)P.crate.visible=false;cr.lid.rotation.x=P.lid.rotation.x;},
   end:()=>{if(PROPS&&PROPS.d)takePose(PROPS.d,e);e.g.visible=true;e.st='hidden';cr.lid.rotation.x=0;cr.used=1;}};};
 // ドア: 覗く（取っ手の側＝ドアの表から）・押し開ける（どちらの側からも）
 const doorL=(dr,p)=>w2l([dr.x,dr.z],dr.ry,p[0],p[1]);
 const peek=dr=>{const O=l2w([dr.x,dr.z],dr.ry,0,-.32);
  return{clip:'g_peek',O,h:dr.ry,C:[dr.x,dr.z],Tend:CLIPS.door.dur,
   begin:()=>{dr.busy=1;},after:(t,P)=>{P.g.visible=false;dr.hinge.rotation.y=dr.ry+(P.door?P.door.rotation.y:0);},end:()=>{dr.busy=0;dr.hinge.rotation.y=dr.ry;}};};
 const openD=dr=>{const sg=doorL(dr,[TPS.pos.x,TPS.pos.z])[1]<0?1:-1;const h=dr.ry+(sg>0?0:Math.PI);const O=l2w([dr.x,dr.z],h,0,-DZ);
  return{clip:sg>0?'g_openR':'g_openL',O,h,C:[dr.x,dr.z],Tend:2.0,
   begin:()=>{dr.busy=1;dr.col.h=0;},after:(t,P)=>{P.g.visible=false;dr.ang=sg*OPA(t);dr.hinge.rotation.y=dr.ry+dr.ang;},
   end:()=>{dr.busy=0;dr.ang=sg*1.45;dr.hinge.rotation.y=dr.ry+dr.ang;dr.openT=0;setPanelCol(dr);}};};
 // 開いたドアの板にも当たり判定を置く。開いたドアは 3.5 秒たつと（近くに人がいなければ）ゆっくり閉まる（ドアクローザー）
 const setPanelCol=dr=>{const b=dr.ry+(dr.ang||0);const hx=dr.hinge.position.x,hz=dr.hinge.position.z;const ex=hx-.6*Math.cos(b),ez=hz+.6*Math.sin(b);
  if(!dr.pc){dr.pc={h:1.4,door:1};TPS.boxes.push(dr.pc);}Object.assign(dr.pc,{x0:Math.min(hx,ex)-.03,x1:Math.max(hx,ex)+.03,z0:Math.min(hz,ez)-.03,z1:Math.max(hz,ez)+.03,h:Math.abs(dr.ang||0)>.3?1.4:0});};
 const doorTick=dt=>{for(const dr of TPS.doors){if(dr.busy||!dr.ang)continue;dr.openT=(dr.openT||0)+dt;
  const near=Math.hypot(TPS.pos.x-dr.x,TPS.pos.z-dr.z)<1.0;if(dr.openT>3.5&&!near){dr.closing=(dr.closing||0)+dt/1.4;const k=1-ss(Math.min(1,dr.closing));const a0=dr.a0??(dr.a0=dr.ang);dr.ang=a0*k;dr.hinge.rotation.y=dr.ry+dr.ang;
   if(dr.closing>=1){dr.ang=0;dr.closing=0;dr.a0=null;dr.openT=0;dr.col.h=1.4;dr.hinge.rotation.y=dr.ry;}setPanelCol(dr);}}};
 // ---------- その場から乗り越える（新しく作った動き。2026-11-28 Shuji「段差ベタ付けでも乗り越えるようにして」「3で入れて」）----------
 // 段の前で前へかがんで両手を段の上につく → 少し沈んでため → 両手で体を支えて跳び、脚をたたんで段の上を越える → 向こう側へ下りてひざで受ける → 立つ
 // 動きの座標: プレイヤーは原点で +z を向く。段の中心は z=D0（体の半径 + 段の厚さの半分）、高さ hb、厚さ th
 const vaultSPose=(t,s,hb,th)=>{const D0=.2+th/2,F=D0+th/2,SP=standPy(1),H=y=>y/SP;const ft=(x,z,yaw,lift)=>[x,z,yaw,0,'mid',lift||0];
  const P=KP(t,[[0,{...DEF_POSE,fL:ft(.07,.01,.12),fR:ft(-.07,-.01,-.12)}],
   // 前へかがんで両手を段の上へ
   [.38,{lean:.55,h:.88,ext:1,ch:[.1,0,0],hd:[-.35,0,0],wL:1,wR:1,tL:[.13,hb+.03,D0-.07],tR:[-.13,hb+.03,D0-.07],pL:[.5,-.3,-.6],pR:[-.5,-.3,-.6],gL:.3,gR:.3,lv:1}],
   // 沈んでため
   [.58,{lean:.6,h:.74,fL:ft(.07,.03,.12),fR:ft(-.07,0,-.12)}],
   // 両手で支えて跳び、深く前へかがんで脚をたたみ、足の裏を段の上にかすらせて越える（腰は段より少し上まで。肩が下がるので手は段についたまま届く）
   // 脚はたたみ切らない（腰と足の間を 20cm ほど残す。たたみ切ると脚の向きが反転して飛んだ）。腕は少しだけ伸ばして支える（担ぐ・隠すと同じ）
   [.88,{free:1,lean:.9,h:H(hb+.2),pz:D0-.1,ext:1.22,hd:[-.28,0,0],tL:[.13,hb+.03,D0],tR:[-.13,hb+.03,D0],fL:ft(.08,D0-.16,.1,hb+.02),fR:ft(-.08,D0-.2,-.1,hb+.04),kL:[.4,0],kR:[-.4,0]}],
   // 向こう側へ（手はまだ段の上）
   [1.1,{lean:.6,h:H(hb+.12),pz:F,ext:1.18,hd:[-.25,0,0],fL:ft(.08,F+.1,.1,.16),fR:ft(-.08,F+.02,-.1,.2),gL:.1,gR:.1}],
   // 下りてひざで受ける（手は段から離す）
   [1.32,{free:0,lean:.38,h:.74,pz:F+.26,ext:1,wL:0,wR:0,hd:[0,0,0],fL:ft(.08,F+.3,.12),fR:ft(-.08,F+.2,-.12),kL:[.15,0],kR:[-.15,0]}],
   // 立つ
   [1.8,{...DEF_POSE,pz:F+.27,fL:ft(.07,F+.29,.12),fR:ft(-.07,F+.25,-.12)}]]);
  solveP(s,P);};
 clip('g_vaultS','地形','その場から段を乗り越える',{dur:1.8,loop:false,props:P=>{P.box=bx(P.g,1.0/GS,.55/GS,.3/GS,0,.275/GS,(.2+.15)/GS,0x8a7a62);}});
 /* 段の高さ・厚さは、行動の間は ACT.on、終わってから前の姿勢として混ぜる間は ACT.lastA から（2026-11-28: 終わった瞬間に既定の厚さへ戻り、体が 22cm 飛んでいた） */
 CLIPS.g_vaultS.pose=(t,s)=>{const A=ACT.on||ACT.lastA;vaultSPose(t,s,A&&A.vh||.55,A&&A.vth||.3);};
 gclip('g_vaultS','g_vaultS');
 if(!MOTIONS.find(m=>m.id==='g_vaultS'))MOTIONS.push({id:'g_vaultS',name:'その場から段を乗り越える',cat:'地形'});
 // 乗り越える: 向いている先の、高さ .25〜.6・厚さ .6 以下の段
 const vaultFind=()=>{const P=TPS.pos,h=PAD.Y,f=[Math.sin(h),Math.cos(h)];let best=null;
  for(const b of TPS.boxes){if(b.enemy||b.door||b.h<.25||b.h>.6)continue;const cx=(b.x0+b.x1)/2,cz=(b.z0+b.z1)/2,wx=b.x1-b.x0,wz=b.z1-b.z0;
   for(const ax of[0,1]){const th=ax?wz:wx,len=ax?wx:wz;if(th>.62)continue;const n=ax?[0,Math.sign(cz-P.z)||1]:[Math.sign(cx-P.x)||1,0];if(f[0]*n[0]+f[1]*n[1]<.7)continue;
    const dc=ax?Math.abs(cz-P.z):Math.abs(cx-P.x),lat=ax?P.x-cx:P.z-cz;if(Math.abs(lat)>len/2-.12)continue;if(dc>2.0)continue;if(!best||dc<best.dc)best={b,n,dc,lat,ax,cx,cz,th};}}
  return best;};
 const vault=V0=>{const v=RUNV(),hh=Math.atan2(V0.n[0],V0.n[1]);
  // 段のすぐ近く（.85m より近い）: その場から両手をついて越える（2026-11-28 Shuji「段差ベタ付けでも乗り越えるようにして」）
  if(V0.dc<.85){const D0=.2+V0.th/2;const O=V0.ax?[TPS.pos.x,V0.cz-V0.n[1]*D0]:[V0.cx-V0.n[0]*D0,TPS.pos.z];
   return{clip:'g_vaultS',O,h:hh,C:null,Ta:.3,Tend:CLIPS.g_vaultS.dur,vh:V0.b.h,vth:V0.th,after:(t,P)=>{if(P.box)P.box.visible=false;}};}const t0=Math.max(0,Math.min(.45,1.05-(V0.dc-.12)/v));
  // 動きの始まり t0 で、段の中心が体の前 .12+v(1.05-t0) に来る位置
  const ahead=.12+v*(1.05-t0);const O=V0.ax?[TPS.pos.x,V0.cz-V0.n[1]*ahead]:[V0.cx-V0.n[0]*ahead,TPS.pos.z];
  return{clip:'g_vault',O,h:hh,C:null,Ta:.3,Tend:1.62,t0,scroll:v,vh:V0.b.h,begin:A=>{},after:(t,P)=>{if(P.box)P.box.visible=false;}};};
 // ---------- 近くのものから、出せる行動を選ぶ ----------
 const ctxOpts=()=>{const o=[];if(ACT.on)return o;const P=[TPS.pos.x,TPS.pos.z],h=PAD.Y,f=[Math.sin(h),Math.cos(h)];
  if(ACT.carry){for(const cr of TPS.crates){if(cr.used)continue;const{O}=stashO(cr,crSide(cr,P));if(Math.hypot(O[0]-P[0],O[1]-P[1])<1.1){o.push(['隠す',()=>stash(cr,ACT.carry)]);break;}}
   o.push(['降ろす',()=>drop(ACT.carry)]);return o;}
  if(WALL.mode!=='free'||PAD.sst==='prone'||(PAD.wp&&(PAD.md==='aim'||PAD.firing)))return o;
  // 立っている敵
  let be=null,bd=1.25;for(const e of TPS.enemies){if(est(e)!=='stand')continue;const E=ePos(e),dx=E[0]-P[0],dz=E[1]-P[1],d=Math.hypot(dx,dz);if(d>=bd||d<.05)continue;if((dx*f[0]+dz*f[1])/d<.2)continue;be=e;bd=d;}
  if(be){const ry=be.g.rotation.y,E=ePos(be);const back=(P[0]-E[0])*Math.sin(ry)+(P[1]-E[1])*Math.cos(ry)<0;o.push([back?'絞める':'投げる',()=>subdue(be,back)]);}
  // 倒れた敵
  for(const e of TPS.enemies){if(est(e)!=='down'||e.down<1)continue;const pp=e.pel.getWorldPosition(new V());if(Math.hypot(pp.x-P[0],pp.z-P[1])<1.25){o.push(['担ぐ',()=>lift(e)]);break;}}
  if(o.length)return o;
  // ドア
  for(const dr of TPS.doors){if(dr.busy||dr.ang)continue;const l=doorL(dr,P);if(Math.abs(l[0])>.45||Math.abs(l[1])>1.3||Math.abs(l[1])<.2)continue;
   const toD=[dr.x-P[0],dr.z-P[1]],dl=Math.hypot(...toD);if((toD[0]*f[0]+toD[1]*f[1])/dl<.3)continue;
   if(l[1]<0)o.push(['覗く',()=>peek(dr)]);o.push(['開ける',()=>openD(dr)]);return o;}
  const vf=vaultFind();if(vf)o.push(['乗り越える',()=>vault(vf)]);
  return o;};
 // ---------- 行動ボタン（右側、下げるボタンの上。出る・消えるはふわっと） ----------
 {const st=document.createElement('style');st.textContent=`#ctx{position:fixed;right:18px;bottom:calc(222px + env(safe-area-inset-bottom));display:flex;flex-direction:column-reverse;gap:8px;z-index:6;pointer-events:none}
  #ctx .cb{pointer-events:auto;min-width:104px;height:46px;padding:0 14px;border-radius:23px;display:flex;align-items:center;justify-content:center;background:rgba(240,178,58,.92);color:#1a1300;font:700 15px -apple-system,"Hiragino Sans",sans-serif;border:1.5px solid #f0b23a;box-shadow:0 2px 8px rgba(0,0,0,.35);opacity:0;transform:translateX(16px);transition:opacity .22s,transform .22s;touch-action:none}
  #ctx .cb.on{opacity:1;transform:none}#ctx .cb:active{transform:scale(.94)}`;document.head.appendChild(st);}
 const ctx=document.createElement('div');ctx.id='ctx';document.body.appendChild(ctx);const btns=[0,1].map(i=>{const b=document.createElement('div');b.className='cb';b.id='ctx'+i;ctx.appendChild(b);
  b.addEventListener('pointerdown',e=>{e.stopPropagation();const op=ACT.opts[i];if(op&&!ACT.on){const A=op[1]();if(A)ACT.start(A);}});return b;});
 // 立って段へ押し込むと乗り越える（0.12 秒押し込み続けたら）。しゃがんで押し込むと今までどおり張り付く（2026-11-28 Shuji「3で入れて」）
 let pushT=0;const autoVault=dt=>{if(ACT.on||ACT.carry||curM!=='pad'||PAD.st!=='stand'||PAD.sst!=='stand'||WALL.mode!=='free'||PAD.m<=.5||(PAD.wp&&(PAD.md==='aim'||PAD.firing))){pushT=0;return;}
  const vf=vaultFind();if(!vf||vf.dc>vf.th/2+.17+.1){pushT=0;return;}pushT+=dt;if(pushT>.12){pushT=0;ACT.start(vault(vf));}};
 const ctxUpd=()=>{ACT.opts=ctxOpts();btns.forEach((b,i)=>{const op=ACT.opts[i];if(op){if(b.textContent!==op[0])b.textContent=op[0];b.classList.add('on');}else b.classList.remove('on');});};
 // ---------- 毎フレーム ----------
 const up0=PAD.update;PAD.update=(dt,cam,tgt)=>{const A=ACT.on;let sv=null;
  if(A){sv=[PAD.sx,PAD.sy,PAD.m];PAD.sx=PAD.sy=PAD.m=0;PAD.md='low';PAD.firing=false;}
  else if(ACT.carry){PAD.st='crouch';PAD.wp=null;PAD.md='low';PAD.firing=false;}
  up0(dt,cam,tgt);if(sv)[PAD.sx,PAD.sy,PAD.m]=sv;
  if(ACT.bake&&(ACT.bake.t+=dt)>.6)ACT.bake=null;
  // 覗いている途中（ドアが開き切っている間）に指で見回している間は、覗いたまま待つ（指を離すと閉めて戻る）
  if(A&&A.clip==='g_peek'&&PK.d&&mt>2.2&&mt<3.4)mt=Math.max(2.2,mt-dt);
  if(A)actStep(A,dt);else autoVault(dt);doorTick(dt);ctxUpd();};
 // 担いでいる相手は、毎フレーム プレイヤーの肩の上に置く（体の位置が決まったあと）
 const tp0=TPS.post;const WP={n:scene};TPS.post=(s,dt)=>{tp0(s,dt);const e=ACT.carry;if(e&&!ACT.on){WP.d=e;d3OnChest(WP,FMC);}};
 // ドアを覗いている間のカメラ（決定 2026-11-28 Shuji「bで入れて」: 目線）: ドアが開く 0.9〜1.7 秒でカメラが目の位置へ入り、隙間の向こうを見る。閉め始める 3.7〜4.5 秒で元のカメラへ戻る
 // 覗いている間は、画面をドラッグして自分で見回せる（2026-11-29 Shuji「覗く時のカメラ移動は自分でさせて」）。左右 ±60°・上下 ±30°。覗いている間のドラッグはいつものカメラを回さない
 const PK={yaw:0,pit:0,sy:0,sp:0,d:null};const peeking=()=>ACT.on&&ACT.on.clip==='g_peek';
 addEventListener('pointerdown',e=>{if(!peeking()||e.target!==canvas)return;PK.d={id:e.pointerId,x:e.clientX,y:e.clientY};e.stopPropagation();},true);
 addEventListener('pointermove',e=>{const D=PK.d;if(!D||e.pointerId!==D.id)return;if(!peeking()){PK.d=null;return;}PK.yaw=Math.max(-1.05,Math.min(1.05,PK.yaw-(e.clientX-D.x)*.006));PK.pit=Math.max(-.52,Math.min(.52,PK.pit-(e.clientY-D.y)*.006));D.x=e.clientX;D.y=e.clientY;e.stopPropagation();},true);
 const pkUp=e=>{if(PK.d&&e.pointerId===PK.d.id){PK.d=null;e.stopPropagation();}};addEventListener('pointerup',pkUp,true);addEventListener('pointercancel',pkUp,true);
 {const rig0=window.camRig;window.camRig=dt=>{rig0(dt);const A=ACT.on;if(!A||A.clip!=='g_peek'){PK.yaw=PK.pit=PK.sy=PK.sp=0;return;}const t=mt;const w=ss((t-.9)/.8)*(1-ss((t-3.7)/.8));
  // 見回す向きは指に少し遅れて付いていく。閉め始めたら正面へ戻す
  const back=ss((t-3.5)/.6);const k=1-Math.exp(-dt*14);PK.sy+=(PK.yaw*(1-back)-PK.sy)*k;PK.sp+=(PK.pit*(1-back)-PK.sp)*k;if(w<=0)return;
  root.updateMatrixWorld(true);const eye=B.head.localToWorld(new V(0,.02,.12));const q=B.head.getWorldQuaternion(new THREE.Quaternion());const f=new V(0,0,1).applyQuaternion(q);f.y=0;f.normalize();f.applyAxisAngle(new V(0,1,0),PK.sy);
  const pos=eye.clone().addScaledVector(f,.08),look=eye.clone().addScaledVector(f,3).add(new V(0,-.15+3*Math.tan(PK.sp),0));const L=controls.target.clone().lerp(look,w);camera.position.lerp(pos,w);camera.lookAt(L);};}
 window.__ACTdbg={ctxOpts,vaultFind,SUP,LIEF,PK,lift,peek,doorL,openD,get mt(){return mt;}};/* lift・peek・doorL・openD は親指 1 本の操作（thumb.js）が使う */
}
