// ===================== realistic prone family + natural weapon carry =====================
// references: TC 3-22.9 prone (body 25-30deg off the line of fire, support elbow under the rifle, legs spread, toes out),
// FM 21-75 low crawl (body flat, push both arms forward + pull the firing-side leg up, then pull with the arms / push with that leg),
// classic low ready / patrol carry (stock at the shoulder pocket or under the armpit, muzzle angled down across the body, arms relaxed),
// one-handed pistol carry (arm hanging along the thigh, muzzle down and slightly forward, finger off the trigger).
const withExt=(ext,fn)=>{const LU0=LU,LF0=LF;LU*=ext;LF*=ext;try{return fn();}finally{LU=LU0;LF=LF0;}};
const qBasis=(d,up)=>{const Z=new V3(...d).normalize(),Y=new V3(...up);Y.sub(Z.clone().multiplyScalar(Y.dot(Z))).normalize();const X=new V3().crossVectors(Y,Z);return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X,Y,Z));};
const pelPos=s=>new V3(s.pxo||0,s.py,s.pzo||0);
// world (root space) -> pelvis local
const w2p=(s,W)=>W.clone().sub(pelPos(s)).applyQuaternion(pelQ(s).invert());
const qw2p=(s,q)=>pelQ(s).invert().multiply(q);
// chest local -> pelvis local (spine only: call foldChest first)
const qc2p=(s,q)=>chQ(s).multiply(q);
function foldChest(s){s.spine=(s.spine||0)+((s.chq&&s.chq[0])||0);s.chq=[0,0,0];}
function setGun(s,wp,q,P){const e=new THREE.Euler().setFromQuaternion(q,'YXZ');s.gunType=wp;s.gunP=[P.x,P.y,P.z];s.gunR=[e.x,e.y,e.z];s.gunHold=null;}
// place gun (pelvis local) from a desired grip point of hand k, then solve the hands onto it
function gunFromGrip(wp,q,gripP,k='R'){const G=GUN[wp];return gripP.clone().sub(new V3(...G[k].c).multiplyScalar(PROP.gun).applyQuaternion(q));}
// elbow position for a target/pole (same construction as armIK), in world space
function elbowW(s,k,T,pole){const S=shP(s,k);const d0=new V3().subVectors(T,S);const d=Math.min(d0.length(),LU+LF-.003);const dir=d0.normalize();
 const a=(LU*LU+d*d-LF*LF)/(2*d),h=Math.sqrt(Math.max(0,LU*LU-a*a));const P=new V3(...pole);const pp=P.sub(dir.clone().multiplyScalar(P.dot(dir))).normalize();
 return S.addScaledVector(dir,a).addScaledVector(pp,h).applyQuaternion(pelQ(s)).add(pelPos(s));}
// arm IK that never puts the elbow through the floor: rotate the pole about the arm axis by the smallest angle that lifts the
// elbow to minY (solved analytically so it is continuous frame to frame)
function armIKF(s,k,T,pole,qd,minY=.04){const S=shP(s,k);const d0=new V3().subVectors(T,S);const d=Math.min(d0.length(),LU+LF-.003);const dir=d0.clone().normalize();
 const a=(LU*LU+d*d-LF*LF)/(2*d),h=Math.sqrt(Math.max(0,LU*LU-a*a));const P0=new V3(...pole);const p0=P0.sub(dir.clone().multiplyScalar(P0.dot(dir))).normalize();const p1=new V3().crossVectors(dir,p0);
 const Rp=pelQ(s),wy=v=>v.clone().applyQuaternion(Rp).y;const A=S.clone().addScaledVector(dir,a).applyQuaternion(Rp).add(pelPos(s)).y;
 const B=wy(p0),C=wy(p1);let th=0;if(h>1e-4&&A+h*B<minY){const kk=(minY-A)/h,R=Math.hypot(B,C),ph=Math.atan2(C,B);if(kk>=R)th=ph;else{const ac=Math.acos(kk/R);const c1=wrapA(ph-ac),c2=wrapA(ph+ac);th=Math.abs(c1)<Math.abs(c2)?c1:c2;}}
 const pp=p0.clone().multiplyScalar(Math.cos(th)).addScaledVector(p1,Math.sin(th));armIK(s,k,T,pp.toArray(),qd);}
function handsOn(s,wp,q,P,o){const G=GUN[wp];const T=gunTargets(s,G,q,P);withExt(o.ext,()=>{if(o.R!==false)armIKF(s,'R',T.R.W,o.pR,T.R.qd,o.minR||.04);if(o.L!==false)armIKF(s,'L',T.L.W,o.pL,T.L.qd,o.minL||.04);});
 s.armExt=o.ext;s.gripR=o.R===false?s.gripR:1;s.gripL=o.L===false?s.gripL:1;}
const muzzleY=(s,q,P,wp)=>{const W=P.clone().add(new V3(...GUN[wp].muz).multiplyScalar(PROP.gun).applyQuaternion(q)).applyQuaternion(pelQ(s)).add(pelPos(s));return W.y;};
// ---------- standing / crouching carry ----------
const CARRY={
 // rifle carried muzzle down along the right side of the body (in the body's own plane, not across it): firing hand on the
 // grip at the lower chest, stock up by the armpit, support hand under the handguard, muzzle tipped just far enough forward
 // to clear the ground (the rifle is about as long as the character is tall)
 rf:{stand:{w:1,g:[-.125,.12,.1],d:[.02,-.83,.56],up:[0,.56,.83],ext:1.3,pR:[-.7,-.5,-.6],pL:[.4,-1,.15]},
     run:{w:1,g:[-.12,.15,.11],d:[.02,-.78,.63],up:[0,.63,.78],ext:1.3,pR:[-.7,-.5,-.6],pL:[.4,-1,.15]},
     crouch:{w:1,g:[-.125,.14,.15],d:[.02,-.68,.73],up:[0,.73,.68],ext:1.3,pR:[-.7,-.5,-.5],pL:[.4,-1,.2]}},
 hg:{stand:{w:1,g:[-.11,.0,.18],d:[-.05,-.75,.66],up:[0,.66,.75],ext:1.3,pR:[-.35,-.5,-1],pL:[.6,-.9,.2]},
     run:{w:1,g:[-.1,.04,.17],d:[-.05,-.85,.52],up:[0,.52,.85],ext:1.3,pR:[-.35,-.5,-1],pL:[.6,-.9,.2]},
     crouch:{w:1,g:[-.1,.05,.23],d:[-.05,-.7,.71],up:[0,.71,.7],ext:1.3,pR:[-.4,-.5,-1],pL:[.6,-.9,.2]},
     // 低いしゃがみ歩き（背中ほぼ水平）: 胸の下、肩の真下あたりで両手で持ち、銃口は前下へ
     crlow:{w:1,g:[-.04,-.07,.23],d:[0,-.5,.87],up:[0,.87,.5],ext:1.3,pR:[-.5,-.6,-.2],pL:[.5,-.6,-.2]}}};
CARRY.rf.crlow=CARRY.rf.crouch;
// 立ちの張り付き中の拳銃の持ち方（案。COVHOLD.hg で選ぶ。プレビュー: dist/review-covhold.html）
//  A: 普段と同じ（両手で腰の前に下げる） B: 胸元に引く（両手、銃口は前下。手首が可動域の 8 割以内に収まる位置と向き） C: 片手で体の横に下げ、反対の手のひらは壁に
CARRY.hgcov={A:CARRY.hg.stand,
 B:{w:1,g:[-.06,.1,.25],d:[0,-.343,.939],up:[0,.939,.343],ext:1.3,pR:[-.7,-.7,-.3],pL:[.7,-.7,-.3]},
 C:{w:1,g:[-.21,-.13,.02],d:[.02,-.97,.24],up:[0,.24,.97],ext:1.3,pR:[-.4,.2,-1],one:true}};
window.COVHOLD={hg:'B'};window.CARRY=CARRY;// 調整用に外から見えるように// 決定 2026-11-27: 案B
// low: 持ち方を外から渡すとき。ライフルは しゃがみ・横持ちの形（角で構える前後のローレディ、案の比較ページ）、拳銃は CARRY.hg と同じ形の表（張り付き中）。o.ws があれば しゃがみ壁際（壁の側）
function carryPose(s,t,o,low){foldChest(s);const key=o.st==='crouch'?((o.mv==='walk'||o.mv==='turn'||o.mv==='cwidle'||o.mv==='cwend')?'crlow':'crouch'):o.mv==='run'?'run':'stand';const C=(o.wp==='hg'&&low)||CARRY[o.wp][key];
 // gentle sway so the gun is carried, not bolted to the chest
 const sw=Math.sin(t*2.1)*.006;
 let q=qc2p(s,qBasis(C.d,C.up));let P=c2p(s,new V3(C.g[0],C.g[1]+sw,C.g[2]));
 if(o.wp==='rf'){// held across the chest in the body's own plane: stock up by the right shoulder, firing hand on the grip in front of
  // the chest, barrel slanting down toward the left hip, support hand under the handguard at the left waist (nothing sticks forward)
  const qy=new THREE.Quaternion().setFromEuler(new THREE.Euler(0,s.pry||0,0));const K={stand:{g:[-.03,.12,.11],d:[.85,-.47,.1]},run:{g:[-.03,.15,.12],d:[.86,-.42,.12]},crouch:{g:[-.03,.08,.22],d:[.84,-.36,.26]},crlow:{g:[-.03,.12,.11],d:[.85,-.47,.1]}}[key];
  const lf=key==='run'?Math.max(0,(s.lean||0)-.15):0;let qx=new THREE.Quaternion().setFromAxisAngle(new V3(1,0,0),lf*.8);
  // 低いしゃがみ歩き: 立ちと同じ「体の前で横に持つ」形を、倒した上体と一緒に前へ倒す（腰を軸に胸の傾きぶん回す）
  // 低いしゃがみ歩き: 膝より前（首の下あたり）で横に持つ。銃身は左へ、少し下・少し前。位置と向きは水平な腰の向き基準で直接決める
  const LOW=low||{g:[-.03,-.08,.33],d:[.93,-.15,.33],up:[0,.6,.8]};
  const qW=key==='crlow'?qy.clone().multiply(qBasis(LOW.d,LOW.up)):qy.clone().multiply(qx).multiply(qBasis(K.d,[.42,.78,.45]));q=qw2p(s,qW);
  const g=new V3(...(key==='crlow'?LOW.g:K.g));g.z+=lf*.5;g.y-=lf*.12;const Pw=g.applyQuaternion(qy).add(pelPos(s));Pw.y+=sw;
  let Pg=gunFromGrip('rf',q,w2p(s,Pw));const my=muzzleY(s,q,Pg,'rf');if(my<.04)Pg.add(new V3(0,.04-my,0).applyQuaternion(pelQ(s).invert()));
  setGun(s,'rf',q,Pg);handsOn(s,'rf',q,Pg,{ext:1.3,pR:[-1,-.6,-.4],pL:[.6,-1,.1]});s.trig=0;s.pull=0;return;}
 if(C.w){// level frame (pelvis position + pelvis yaw): pistol hanging along the thigh, rifle held low in a crouch
  const qy=new THREE.Quaternion().setFromEuler(new THREE.Euler(0,s.pry||0,0));q=qw2p(s,qy.clone().multiply(qBasis(C.d,C.up)));const Pw=new V3(...C.g).applyQuaternion(qy).add(pelPos(s));Pw.y+=sw;P=w2p(s,Pw);}
 // keep the muzzle off the floor
 let Pg=gunFromGrip(o.wp,q,P);const my=muzzleY(s,q,Pg,o.wp);if(my<.04){const lift=new V3(0,.04-my,0).applyQuaternion(pelQ(s).invert());P.add(lift);Pg=gunFromGrip(o.wp,q,P);}
 setGun(s,o.wp,q,Pg);handsOn(s,o.wp,q,Pg,{ext:C.ext,pR:C.pR,pL:C.pL,L:C.one?false:true});
 s.trig=0;s.pull=0;}
// 左手でグリップ（右手の握る所）を握るときの手の目標: 右手の握りを銃の左右で反対にしたもの
function leftGripTarget(G,q,P){const H=G.R,Hm={c:[-H.c[0],H.c[1],H.c[2]],f:[-H.f[0],H.f[1],H.f[2]],pn:[-H.pn[0],H.pn[1],H.pn[2]]};const{qd,pn}=handQ(q,Hm,true);
 const c=new V3(...Hm.c).multiplyScalar(PROP.gun).applyQuaternion(q).add(P);return{W:c.sub(new V3(0,-.055*PROP.hands,0).applyQuaternion(qd)).addScaledVector(pn,-.022*PROP.hands),qd};}
// ---------- しゃがみ壁際の銃持ち（決定 2026-11-27）: 壁側の手は素手と同じく壁に添え、銃は反対の手で片手持ち ----------
// 値は体の向きの水平な枠（腰の位置・腰の向き）。銃は壁の左右に関係なく常に右手で持つ（2026-12-01 Shuji「左右に方向転換するたびに武器持ち替えてて変な挙動」で変更。壁が右のときは壁に手を添えない）
const CWHOLD={hg:{g:[-.1,-.06,.24],d:[0,-.5,.87],up:[0,.87,.5],pole:[-1,-.8,-.2]},// 拳銃: 胸元、銃口は前下
 rf:{g:[-.07,-.07,.3],d:[-.26,-.32,.91],up:[0,.95,.3],pole:[-1,-.8,-.2]}};// ライフル: グリップを持ち、銃口は前下・壁と反対へ少し
function cwCarry(s,t,o){const free='R',m=1,C=CWHOLD[o.wp],G=GUN[o.wp];foldChest(s);
 const sw=Math.sin(t*2.1)*.006,qy=new THREE.Quaternion().setFromEuler(new THREE.Euler(0,s.pry||0,0));
 const dL=new V3(C.d[0]*m,C.d[1],C.d[2]).applyQuaternion(qy),uL=new V3(...C.up).applyQuaternion(qy);const Pw=new V3(C.g[0]*m,C.g[1]+sw,C.g[2]).applyQuaternion(qy).add(pelPos(s));
 // 壁際で向きを変えている途中など体が壁の方を向いていても、銃口は壁の方へ向けない（体の座標は HEADING だけ回っている）。
 // グリップの位置は体に対して動かさない（壁から離そうとグリップを押すと、肩の近くまで押し込まれて肘が曲がり切る）
 if(CW.n){const Y=new V3(0,1,0),H=window.HEADING||0,nL=new V3(CW.n[0],0,CW.n[1]).applyAxisAngle(Y,-H);
  const a=dL.dot(nL);
  if(a<.1){// 銃口が壁を向いたら、前下がりの角度は保ったまま 水平の向きだけ壁と平行へ寄せる
   // （以前は壁の法線を足して向きを起こしていたため、壁に正対すると銃が上や横へ振り回されて「固定されていない」ように見えた。2026-12-01 Shuji の低い壁のスクショで判明）
   const hor=dL.clone();hor.y=0;hor.addScaledVector(new V3(nL.x,0,nL.z),-hor.dot(nL));
   if(hor.lengthSq()<1e-4)hor.set(-nL.z,0,nL.x);
   hor.normalize().multiplyScalar(Math.sqrt(Math.max(.05,1-dL.y*dL.y)));dL.set(hor.x,dL.y,hor.z).normalize();}}
 const q=qw2p(s,qBasis(dL.toArray(),uL.toArray()));
 let Pg=gunFromGrip(o.wp,q,w2p(s,Pw));const my=muzzleY(s,q,Pg,o.wp);if(my<.04)Pg.add(new V3(0,.04-my,0).applyQuaternion(pelQ(s).invert()));
 setGun(s,o.wp,q,Pg);
 // 持つ手の目標: 右手はいつものグリップの握り。左手で持つときは、グリップの握りを銃の左右で反対にしたもの
 const T=gunTargets(s,G,q,Pg).R;
 // 肘の向きは決めた向きのまま（床よけの計算は肘の向きが途中で入れ替わることがあり、手が飛ぶ。しゃがみ壁際の高さでは肘は床に届かない）
 // 肘の向きは水平な体の向きの枠で「外・下」に決めてから骨盤の枠へ（骨盤が大きく前に倒れるしゃがみでは、骨盤の枠で決めると向きを変える途中で肘が裏返る）
 const poleL=new V3(C.pole[0]*m,C.pole[1],C.pole[2]).applyQuaternion(qy).applyQuaternion(pelQ(s).invert());
 withExt(1.3,()=>armIK(s,free,T.W,poleL.toArray(),T.qd));s.armExt=1.3;s['grip'+free]=1;s.trig=0;s.pull=0;
 // 壁が右のときは壁側の手＝銃の手になる。銃を持たせた腕を壁へ当て直すと手が銃から離れるので、当て直さない
 // （2026-12-01 Shuji の決定「銃は常に右手」の続き。壁が右のときは壁に手を添えない）
 if(s._whK!==free)cwWallHand(s);}
// ---------- prone ----------
const PRB={...PRN,h:.18,lean:1.5,ch:[-.36,0,0],nk:-.2,hd:[-.05,0,0],lv:1,wL:1,wR:1,tL:[.115,.03,.34],tR:[-.115,.03,.34],pL:[.5,-1,-.3],pR:[-.5,-1,-.3],gL:.06,gR:.06,
 fLw:1,fRw:1,yL:-.18,yR:.18,fL:[.1,-.46,.22,2.95,'ankle',AY,0],fR:[-.1,-.46,-.22,2.95,'ankle',AY,0]};
const PR_A=-.35;// rifle: body angled off the line of fire, legs to the support side
const PRA_RF={...PRB,h:.2,pry:PR_A,ch:[-.4,0,0],fL:rotF([.17,-.45,.55,2.95,'ankle',AY+.03,-.9],PR_A,0),fR:rotF([-.15,-.47,-.45,2.95,'ankle',AY+.03,.9],PR_A,0)};
const PRA_HG={...PRB,h:.18,ch:[0,0,0],/* 2026-11-28 Shuji「拳銃匍匐撃ち、反りすぎ」: 胸の反り -.45 → -.2。胸は低く、頭だけ起こして腕の先の銃を見る */fL:[.13,-.45,.45,2.95,'ankle',AY+.03,-.8],fR:[-.13,-.45,-.45,2.95,'ankle',AY+.03,.8]};
// alternating crawl (MGS style): one arm reaches forward while the other pulls back to the chest; the opposite leg draws its knee up
// out to the side and then pushes. Pull/push phases overlap, so a planted hand or foot always drives the body at a constant speed.
const LC={T:.95,st:.6,SL:.17,hz0:.13,fz0:-.46};
function crawlArm(u,z0,SL,lift){if(u<LC.st){return{z:z0+SL*(1-u/LC.st),y:0};}const w=(u-LC.st)/(1-LC.st);return{z:herm2(z0,z0+SL,-SL/LC.st*(1-LC.st),-SL/LC.st*(1-LC.st),w),y:lift*Math.sin(Math.PI*w)};}
function crawlLeg(u,z0,SL){// push (planted, extending) then recover (knee out, sliding up)
 if(u<LC.st){const w=u/LC.st;const e=ss(Math.min(1,w/.55));return{z:z0+SL*(1-w),out:1-e,lift:0};}const w=(u-LC.st)/(1-LC.st);return{z:herm2(z0,z0+SL,-SL/LC.st*(1-LC.st),-SL/LC.st*(1-LC.st),w),out:ss(w),lift:.015*Math.sin(Math.PI*w)};}
// fast crawl: same alternating elbows and knees, quicker and with a longer pull
const LCF={T:.6,SL:.21};
function lowCrawl(t,P,F){const T=F?F.T:LC.T,SL=F?F.SL:LC.SL,u=t/T;
 const aR=crawlArm(fr(u),LC.hz0,SL,.04),aL=crawlArm(fr(u+.5),LC.hz0,SL,.04);
 const lL=crawlLeg(fr(u),LC.fz0,SL),lR=crawlLeg(fr(u+.5),LC.fz0,SL);// left leg pushes with the right arm pull
 P.scroll=SL/(LC.st*T);P.h=.17;P.ch=[-.3,0,0];P.nk=-.25;P.hd=[-.02,0,0];
 // shoulders roll a little toward the pulling arm
 const sway=Math.sin(2*Math.PI*u);P.prz=.05*sway;P.ch=[-.3,-.08*sway,0];
 // drive the elbows: each elbow is planted beside the chest line and slides from far forward back to the ribs (pull),
 // then lifts and reaches forward again; the forearm lies flat ahead of it, angled slightly inward
 const arm=(k,a)=>{const sg=k==='L'?1:-1;const ez=.13+(a.z-LC.hz0),ey=.04+a.y*.8;const E=new V3(sg*.125,ey,ez);const H=new V3(sg*.085,.03+a.y,ez+.112);
  const S=new V3(sg*.13,.14,.21);const pole=E.clone().sub(S.clone().add(H).multiplyScalar(.5));return{H:H.toArray(),p:pole.toArray()};};
 const AR=arm('R',aR),AL=arm('L',aL);P.tR=AR.H;P.tL=AL.H;P.pR=AR.p;P.pL=AL.p;
 const leg=(k,l)=>{const sg=k==='L'?1:-1;const o=l.out;return[sg*(.1+.08*o),l.z,sg*(.22+.9*o),2.95,'ankle',AY+.025*o+l.lift,-sg*.95*o];};
 P.fL=leg('L',lL);P.fR=leg('R',lR);P.kL=[.15+.9*lL.out,0];P.kR=[-.15-.9*lR.out,0];
 return{hz:aR.z,hy:aR.y};}
// aimed creep: the body straightens onto the line of fire and the legs do the same alternating knee-out push as the crawl,
// only slower and shorter; the gun stays on the eye, the elbows drag with the chest
function aimCreep(t,P,T=2.6,SL=.12){const u=t/T;const lL=crawlLeg(fr(u),LC.fz0,SL),lR=crawlLeg(fr(u+.5),LC.fz0,SL);
 P.scroll=SL/(LC.st*T);P.pry=0;const sway=Math.sin(2*Math.PI*u);P.prz=0;
 const leg=(k,l)=>{const sg=k==='L'?1:-1;const o=l.out;return[sg*(.11+.07*o),l.z,sg*(.22+.85*o),2.95,'ankle',AY+.025*o+l.lift,-sg*.9*o];};
 P.fL=leg('L',lL);P.fR=leg('R',lR);P.kL=[.15+.9*lL.out,0];P.kR=[-.15-.9*lR.out,0];}
function proneLower(s,t,o){const aim=o.wp&&o.md!=='low';let P;
 if(aim||(o.wp&&o.mv==='idle')){P={...DEF_POSE,...(o.wp==='rf'?PRA_RF:PRA_HG),...(o.wp==='hg'&&aim?PRHG_BODY():{})};if(o.mv!=='idle'){aimCreep(t,P,1.6,.13);if(o.mv==='turn')P.scroll=0;}}
 else{P={...DEF_POSE,...PRB};const hold=o.wp?CRAWLHOLD[o.wp]:null;if(o.mv!=='idle'&&hold==='C'){aimCreep(t,P,1.25,.2);if(o.mv==='turn')P.scroll=0;}else if(o.mv!=='idle'){const c=lowCrawl(t,P,o.mv==='run'?LCF:null);if(o.mv==='turn')P.scroll=0;s._lc=c;}else{const b=Math.sin(t*TAU2/4);P.ch=[P.ch[0]-.01*b,0,0];}}
 solveP(s,P);s._proneP=P;}
// prone weapon handling
function proneWeapon(s,t,o){const r=o.md==='fire'?recoil(o.wp,t):0;
 if(o.md!=='low'){foldChest(s);
  if(o.wp==='rf'){shoulderRifle(s,r,SR_PRONE);}
  else{prhgGun(s,'AB',r);}/* 2026-11-28 決定: 伏せて拳銃で撃つは A（両ひじを床）と B（胸を低く、腕を前へ）の融合（PRHG.AB） */
  if(o.md==='fire'){const tm=FIRE[o.wp];const u=t%tm.dur;let dn=9,sn=9;for(const x of tm.times){if(x>u)dn=Math.min(dn,x-u);else sn=Math.min(sn,u-x);}const f=(a,b,x)=>ss((x-a)/(b-a));s.trig=Math.max(f(.24,.1,dn),f(.22,.1,sn));s.pull=Math.max(f(.07,0,dn),f(.09,0,sn));}
  return;}
 // weapon down: rifle laid on its side on the ground in front, pistol flat under the right palm
 foldChest(s);const P0=s._proneP;const hold=CRAWLHOLD[o.wp];const crawl=(o.mv==='walk'||o.mv==='run'||o.mv==='turn')&&hold!=='C';
 if(o.wp==='rf'&&(crawl||o.mv==='idle')){// rifle held as when standing (across the front, grip in the right hand, left hand on the handguard,
  // barrel slanting forward-left) but laid on the ground in front of the chest; while crawling each hand rides on its own elbow,
  // so the rifle swings and advances with the alternating elbows
  const hR=new V3(...P0.tR),hL=new V3(...P0.tL);const lift=Math.max(0,P0.tR[1]-.035),liftL=Math.max(0,P0.tL[1]-.035);
  const dz=crawl?(hR.z-hL.z):0;const a=.75+dz*1.4;const qW=new THREE.Quaternion().setFromAxisAngle(new V3(0,1,0),a).multiply(qBasis([0,0,1],[0,1,0]));
  const grip=new V3(-.07,.1+lift,(crawl?hR.z:.3)+.09);const q=qw2p(s,qW);const Pg=w2p(s,grip).sub(new V3(...GUN.rf.R.c).multiplyScalar(PROP.gun).applyQuaternion(q));
  setGun(s,'rf',q,Pg);headLookWorld(s,.05);const dn=new V3(0,-1,0).applyQuaternion(pelQ(s).invert());
  handsOn(s,'rf',q,Pg,{ext:1.3,pR:dn.clone().add(new V3(-.5,0,0)).toArray(),pL:dn.clone().add(new V3(.5,0,0)).toArray(),minR:.035,minL:.035});s.trig=0;s.pull=0;return;}
 if(crawl&&hold==='D'){// alternating elbow crawl with the gun carried on the forearms (FM high crawl: rifle cradled in the arms, muzzle off the ground)
  const dp=a=>new V3(...a).applyQuaternion(pelQ(s).invert()).toArray();const hR=new V3(...P0.tR),hL=new V3(...P0.tL);
  if(o.wp==='rf'){// pistol grip in the right fist, rifle lying across the forearms toward the left forearm, muzzle forward-left and off the ground
   const g=hR.clone().add(new V3(.01,.075,.0));const yaw=.3+(hR.z-hL.z)*.6;const qW=new THREE.Quaternion().setFromAxisAngle(new V3(0,1,0),yaw).multiply(qBasis([0,-.04,1],[-.25,1,0]));const q=qw2p(s,qW);const P=w2p(s,g).sub(new V3(...GUN.rf.R.c).multiplyScalar(PROP.gun).applyQuaternion(q));
   setGun(s,'rf',q,P);const T=gunTargets(s,GUN.rf,q,P);armIKF(s,'R',T.R.W,dp([-.5,-1,-.3]),T.R.qd);s.gripR=1;}
  else{// pistol upright in the right fist, the fist resting on its little-finger side, muzzle forward
   const g=hR.clone().add(new V3(.0,.04,.01));const qW=qBasis([.08,0,1],[-.12,1,0]);const q=qw2p(s,qW);const P=w2p(s,g).sub(new V3(...GUN.hg.R.c).multiplyScalar(PROP.gun).applyQuaternion(q));
   setGun(s,'hg',q,P);const T=gunTargets(s,GUN.hg,q,P);armIKF(s,'R',T.R.W,dp([-.5,-1,-.3]),T.R.qd);s.gripR=1;}
  s.armExt=1;s.trig=0;s.pull=0;return;}
 if(crawl&&o.wp==='rf'&&hold==='B'){// slung across the back, both hands free for the crawl
  const qc=qBasis([.45,-.89,0],[0,0,-1]);const q=qc2p(s,qc);const P=c2p(s,new V3(-.01,.02,-.12)).sub(new V3(0,0,.38*PROP.gun).applyQuaternion(q));/* 銃の真ん中を背中に（2026-11-28 案B1 で .55→.38） */setGun(s,'rf',q,P);s.trig=0;s.pull=0;return;}
 if(crawl&&o.wp==='hg'&&hold==='A'){// holstered on the right hip, both hands free for the crawl
  s.gunType='hg';s.gunP=[0,0,0];s.gunR=[0,0,0];s.gunHold=null;s.gunHolster='hg';s.trig=0;s.pull=0;return;}
 if(crawl&&o.wp==='rf'&&hold==='A'){// cradled across the crooks of both arms under the chest
  const qW=qBasis([.85,.05,.5],[0,1,-.3]);const Pw=new V3(-.32,.06,.2);setGun(s,'rf',qw2p(s,qW),w2p(s,Pw));s.trig=0;s.pull=0;return;}
 if(crawl&&o.wp==='hg'&&hold==='B'){// firing grip, pistol laid flat on its side under the fist
  const hz=P0.tR[2],lift=P0.tR[1]-.035;const dp=a=>new V3(...a).applyQuaternion(pelQ(s).invert()).toArray();const qW=qBasis([.1,0,1],[-1,0,0]);const g=new V3(-.085,.04+lift,hz+.02);const q=qw2p(s,qW),P=w2p(s,g).sub(new V3(...GUN.hg.R.c).multiplyScalar(PROP.gun).applyQuaternion(q));
  setGun(s,'hg',q,P);const T=gunTargets(s,GUN.hg,q,P);armIK(s,'R',T.R.W,dp([-.5,-1,-.25]),T.R.qd);s.gripR=1;s.armExt=1;s.trig=0;s.pull=0;return;}
 const hz=P0.tR[2],lift=P0.tR[1]-.035;const dp=a=>new V3(...a).applyQuaternion(pelQ(s).invert()).toArray();
 const extA=Math.max(1,.85/PROP.arms);
 if(o.wp==='rf'&&!crawl){// rifle upright on the ground along the right side of the head, butt beside the shoulder, hands in the firing grip
  const cg=(o.mv==='walk'||o.mv==='run')&&hold==='C'?creepGun(t):{z:0,y:0,roll:0,yaw:0,eL:0,eR:0};
  const yq=new THREE.Quaternion().setFromAxisAngle(new V3(0,1,0),cg.yaw||0);const qW=yq.clone().multiply(qBasis([0,.06,1],[cg.roll,1,0]));const Pw=new V3(-.16,.16+cg.y,-.03+cg.z);const q=qw2p(s,qW),P=w2p(s,Pw);setGun(s,'rf',q,P);
  handsOn(s,'rf',q,P,{ext:1.3,pR:dp([-.7,-1,-.2]),pL:dp([.5,-1,-.1]),minR:.04+.04*cg.eR,minL:.04+.04*cg.eL});}
 else if(o.wp==='rf'){// crawling (FM 21-75): firing hand grasps the sling at the upper swivel, handguard rests on the forearm
  // so the muzzle stays off the ground, and the butt drags on the ground behind
  const hW=new V3(-.085,.07+lift,hz);const B=new V3(-.12,.025,hz-.5*PROP.gun);const Z=hW.clone().sub(B).normalize();
  const qW=qBasis(Z.toArray(),[-.75,.65,0]);const Q=new V3(0,-.035,.5).multiplyScalar(PROP.gun);/* 前の握りの先（2026-11-28 案B1 で .6→.5） */const Pw=hW.clone().sub(Q.applyQuaternion(qW)).add(new V3(0,-.03,0));
  setGun(s,'rf',qw2p(s,qW),w2p(s,Pw));armIK(s,'R',w2p(s,hW),dp([-.5,-1,-.25]));s.armExt=1;s.gripR=.9;}
 else if(crawl){// pistol kept in the firing grip, canted outward and resting on the fist, muzzle forward and off the ground
  const qW=qBasis([.12,.04,1],[-.8,.6,0]);const g=new V3(-.085,.06+lift,hz+.02);const q=qw2p(s,qW),P=w2p(s,g).sub(new V3(...GUN.hg.R.c).multiplyScalar(PROP.gun).applyQuaternion(q));
  setGun(s,'hg',q,P);const T=gunTargets(s,GUN.hg,q,P);armIK(s,'R',T.R.W,dp([-.5,-1,-.25]),T.R.qd);s.gripR=1;s.armExt=1;}
 else if(!crawl){// pistol upright in both hands, resting just above the ground in front of the face
  const cg=(o.mv==='walk'||o.mv==='run')&&hold==='C'?creepGun(t):{z:0,y:0,roll:0,yaw:0,eL:0,eR:0};
  const yq=new THREE.Quaternion().setFromAxisAngle(new V3(0,1,0),cg.yaw||0);const qW=yq.clone().multiply(qBasis([0,-.1,1],[cg.roll,1,0]));const grip=new V3(-.02,.075+cg.y,.37+cg.z);const q=qw2p(s,qW),P=w2p(s,grip).sub(new V3(...GUN.hg.R.c).multiplyScalar(PROP.gun).applyQuaternion(q));setGun(s,'hg',q,P);
  handsOn(s,'hg',q,P,{ext:1.1,pR:dp([-.7,-1,-.2]),pL:dp([.7,-1,-.2]),minR:.04+.04*cg.eR,minL:.04+.04*cg.eL});}

 s.trig=0;s.pull=0;}
window.CRAWLHOLD=window.CRAWLHOLD||{rf:'D',hg:'D'};
// elbow creep with the gun held out: the elbows alternate like the legs. One elbow lifts and slides forward while the other
// stays planted and pulls (moving back with the ground); the gun in both hands follows the two forearms, so it shifts forward
// and swings a little toward the reaching side each step
function elbowPhase(u,SL,v){if(u<LC.st)return{z:SL/2-SL*(u/LC.st),l:0};const w=(u-LC.st)/(1-LC.st);return{z:herm2(-SL/2,SL/2,v,v,w),l:Math.sin(Math.PI*w)};}
function creepGun(t,T=1.25,SL=.2){const v=-SL/LC.st*(1-LC.st);const u=t/T;
 const R=elbowPhase(fr(u+.25),SL,v),L=elbowPhase(fr(u+.75),SL,v);// right elbow reaches with the left leg drawing up, and vice versa
 return{z:(R.z+L.z)/2,yaw:(R.z-L.z)*.9,y:.008*(R.l+L.l),roll:.06*(L.l-R.l),eL:L.l,eR:R.l,zL:L.z,zR:R.z};}
// rifle shouldered (standing / kneeling / moving): the butt sits in the firing shoulder pocket (shoulder raised and rolled
// forward into the stock), the head comes down and over toward the scope as far as it can without passing into the gun
// (cheek on the stock), with a few cm of eye relief in front of the eye
const SRP={er:.03,shY:.1,shZ:.07,pw:4};
// head-local point -> pelvis space (same chain as eyeR)
function headPtS(s,v){const n=s.neck||[0,0,0],h=s.head||[0,0,0];const e=v.clone().multiplyScalar(headScale*PROP.head).applyEuler(new THREE.Euler(h[0],h[1],h[2]));e.y+=.085*NY;e.applyEuler(new THREE.Euler(n[0],n[1],n[2]));return c2p(s,e.add(new V3(0,(.48-.22)*PROP.torso,0)));}
function p2head(s,p){const n=s.neck||[0,0,0],h=s.head||[0,0,0];const v=p.clone().sub(new V3(0,CH_Y,0)).applyQuaternion(chQ(s).invert()).sub(new V3(0,(.48-.22)*PROP.torso,0));
 v.applyQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler(n[0],n[1],n[2])).invert());v.y-=.085*NY;v.applyQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler(h[0],h[1],h[2])).invert());return v.multiplyScalar(1/(headScale*PROP.head));}
const HC=new V3(0,.1175,-.0155),HR=new V3(.12,.1055,.1045).multiplyScalar(.82),HRM=HR.clone().multiplyScalar(1.0);
const GS_=[];for(let z=0;z<=.42;z+=.03)for(const y of[.04,.07,.095])for(const x of[-.025,0,.025])GS_.push(new V3(x,y,z));
const SR_STAND={pk:[.01,.05,0],x0:[.4,.15,.3,.1],lo:[.2,.05,.25,-.3],hi:[.9,.25,.45,.45],tilt:.2,pR:[-.75,-.75,-.25],pL:null};
const SR_PRONE={shY:.06,pk:[.03,.02,.09],x0:[-.6,.12,.3,0,.2],lo:[-1.4,0,.15,-.3,.05],hi:[-.2,.3,.9,.45,.45],tilt:.2,pR:[-.6,.1,1],pL:[.3,.2,1],down:1};
function shoulderRifle(s,r,C=SR_STAND){const G=GUN.rf;const ext=Math.max(1,.85/PROP.arms)*(C.down?1.12:1);s.armExt=ext;s.shOR=[.02,C.shY??SRP.shY,C.shZ??SRP.shZ];
 const ex=-s.lean-G.kick*r-(s.aimPitch||0),ey=-(s.pry||0),ez=s.gunRoll||0;/* aimPitch: 上下の狙い（上が正。銃は肩の付け根を軸に上下する） */const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(ex,ey,ez,'YXZ'));
 const set=(x)=>{s.neck=[x[0],0,x[1]];s.head=[-(x[0]+(s.spine||0)+s.lean)+x[2]-(s.aimPitch||0)*.8,-(s.pry||0)*.9+x[3],x[4]??C.tilt];};
 const mkP=(k,rr=r)=>{const pk=C.pk||[.03,.05,.07];const B=shP(s,'R').add(new V3(pk[0]-.006*k,pk[1]-.012*k,pk[2]));const P=B.clone().sub(new V3(0,.035*PROP.gun,0).applyQuaternion(q));P.addScaledVector(new V3(0,0,1).applyQuaternion(q),-G.back*rr);
  if(C.down){const Rp=pelQ(s),pp=pelPos(s);let mn=9;for(const v of[[0,-.165,.3],[0,-.12,.27],[0,-.03,.68],[0,-.04,0]])/* 弾倉の下・前の握りの下・銃口の下・床尾（2026-11-28 案B1 の形） */{const w=P.clone().add(new V3(...v).multiplyScalar(PROP.gun).applyQuaternion(q)).applyQuaternion(Rp).add(pp);mn=Math.min(mn,w.y);}if(mn<.012)P.add(new V3(0,.012-mn,0).applyQuaternion(Rp.clone().invert()));}return P;};
 const penAt=(P,R=HR)=>{let w=0;for(const v of GS_){const p=P.clone().add(v.clone().multiplyScalar(PROP.gun).applyQuaternion(q));const l=p2head(s,p).sub(HC);const e=(l.x/R.x)**2+(l.y/R.y)**2+(l.z/R.z)**2;if(e<1)w=Math.max(w,1-Math.sqrt(e));}return w;};
 // the head pose (relative to the chest) is solved once per body attitude and then held, so moving (crawling, walking) cannot make it
 // jitter between solutions; a slightly inflated head volume gives the held pose some clearance
 // 区切りに余裕（呼吸などで区切りをまたいで行き来すると、頭と銃の位置が入れ替わって揺れる）: 前の区切りから 0.75 以上離れたときだけ変える
 C._fx=C._fx||{};const raw=[((s.lean||0)+(s.spine||0))*20,(s.pry||0)*20,(s.aimPitch||0)*20];if(!C._lk||raw.some((v,i)=>Math.abs(v-C._lk[i])>.75))C._lk=raw.map(Math.round);const key=C._lk.join('|');
 if(!C._fx[key]){let best=null;for(let k=0;k<=8;k++){const P=mkP(k,0);const EP=P.clone().add(new V3(0,.072*PROP.gun,(GUN.rf.sz-SRP.er)*PROP.gun).applyQuaternion(q));
   const f=(x)=>{set(x);return eyeR(s).distanceTo(EP)+20*penAt(P,HRM);};let x=C.x0.slice(),fx=f(x);
   for(const st of[.1,.05,.025,.0125,.006])for(let kk=0;kk<x.length;kk++)for(const sg of[1,-1]){const y=x.slice();y[kk]=Math.min(C.hi[kk],Math.max(C.lo[kk],y[kk]+sg*st));const fy=f(y);if(fy<fx){x=y;fx=fy;}}
   set(x);const pn=penAt(P);const sc=fx+(pn>.005?10:0)+.002*k;if(!best||sc<best.sc)best={x,k,sc};if(pn<=.005&&penAt(P,HRM)<=.005)break;}
  C._fx[key]=best;}
 const H=C._fx[key];set(H.x);
 // butt: stays where the held head clears it; slides down/out only if the body motion would bring it into the head
 let k=H.k;let P=mkP(k);while(k<8&&penAt(P)>.005){k+=.5;P=mkP(k);}
 s._pen=penAt(P);s._eyeGap=eyeR(s).distanceTo(P.clone().add(new V3(0,.072*PROP.gun,(GUN.rf.sz-SRP.er)*PROP.gun).applyQuaternion(q)));
 const LU0=LU,LF0=LF;LU*=ext;LF*=ext;try{const T=gunTargets(s,G,q,P);
 let pR=C.pR,pL=C.pL||s.poleL||[.3,-1,.05];if(C.down){const dn=new V3(0,-1,0).applyQuaternion(pelQ(s).invert());pR=dn.clone().add(new V3(-.45,0,0)).toArray();pL=dn.clone().add(new V3(.45,0,0)).toArray();}
 armIKF(s,'R',T.R.W,pR,T.R.qd,C.down?.035:-9);armIKF(s,'L',T.L.W,pL,T.L.qd,C.down?.035:-9);}finally{LU=LU0;LF=LF0;}
 s.gunType='rf';s.gunP=[P.x,P.y,P.z];s.gunR=[ex,ey,ez];s.gripL=1;s.gripR=1;s.gunHold=null;}
const rfTrig=(s,t)=>{const tm=FIRE.rf;const u=t%tm.dur;let dn=9,sn=9;for(const x of tm.times){if(x>u)dn=Math.min(dn,x-u);else sn=Math.min(sn,u-x);}const f=(a,b,x)=>ss((x-a)/(b-a));s.trig=Math.max(f(.24,.1,dn),f(.22,.1,sn));s.pull=Math.max(f(.07,0,dn),f(.09,0,sn));};
// unify: pad lower body + weapon
// rifle aimed while standing still / kneeling: bladed stance (TC 3-22.9) - support side toward the target, firing foot back and
// turned out, knees soft and weight forward; crouched aim becomes the kneeling position (sitting on the firing heel)
const RF_ST=-.6,RF_KN=-.45;
function rfAimLower(s,t,o){const br=Math.sin(t*TAU2/4.5);
 if(o.st==='stand'){const P={...DEF_POSE,h:.965,lean:.1,pry:RF_ST,fL:rotF([.075,.13,.3,0,'mid'],RF_ST,0),fR:rotF([-.085,-.13,-.75,0,'mid'],RF_ST,0),kL:[.3,0],kR:[-.35,0],ch:[.0-.006*br,0,0],lv:1};solveP(s,P);}
 else{const P={...DEF_POSE,...KNEEL,h:kneelH(.12),lean:.12,pry:RF_KN,fL:rotF(KNEEL.fL,RF_KN,0),fR:rotF(KNEEL.fR,RF_KN,0)};solveP(s,P);}}
// 拳銃でしゃがんで止まっているときも 片膝立ち（2026-11-30 Shuji「ハンドガンも膝立ち構えにして。arやsrと同じく。下半身だけ差し替えて」）。
// 脚は小銃と同じ片膝立ち（KNEEL）。腰は回さない（pry 0）ので 上半身は今までどおり正面を向いたまま（壁の角で構える拳銃の片膝立ち wallaim.js kneelP と同じ）
function hgKneelLower(s,t,o){const P={...DEF_POSE,...KNEEL,h:kneelH(.12),lean:.12,fL:KNEEL.fL.slice(),fR:KNEEL.fR.slice()};solveP(s,P);}
// 普段の姿勢（壁際・角の姿勢は pad.js の振り分けが受け持つ）
function baseLower(s,t,o){if(o.st==='prone'){proneLower(s,t,o);return;}if(o.wp==='rf'&&o.mv==='idle'){rfAimLower(s,t,o);return;}if(o.wp==='hg'&&o.st==='crouch'&&o.mv==='idle'){hgKneelLower(s,t,o);return;}padLower(s,t,o);}
function baseWeapon(s,t,o){if(!o.wp)return;if(o.st==='prone'){proneWeapon(s,t,o);return;}if(o.md==='low'){carryPose(s,t,o);return;}
 if(o.wp==='rf'){const r=o.md==='fire'?recoil('rf',t):0;
  if(o.mv==='idle'){foldChest(s);if(o.st==='crouch')s.spine=(s.spine||0)-.05;else s.spine=(s.spine||0)*.5;s.poleL=o.st==='crouch'?[.25,-1,.2]:[.3,-1,.05];}
  else{if(o.st==='crouch'){foldChest(s);s.spine-=.1;}else settleForAim(s,o.st);s.poleL=[.3,-1,.05];}
  shoulderRifle(s,r);if(o.md==='fire')rfTrig(s,t);return;}
 if(o.st==='crouch'&&o.mv!=='idle'){s.spine=(s.spine||0)-.1;weaponLayer(s,t,{...o,st:'sneak'});}else weaponLayer(s,t,o);}
// catalog clips use the same postures
if(CLIPS.prone)CLIPS.prone.pose=(t,s)=>{const P={...DEF_POSE,...PRB};const b=Math.sin(t*TAU2/4);P.ch=[P.ch[0]-.01*b,0,0];P.hd=[-.05,.2*Math.sin(Math.PI*t/4)**2,0];solveP(s,P);};
if(CLIPS.crawl){CLIPS.crawl.pose=(t,s)=>{const P={...DEF_POSE,...PRB};lowCrawl(t,P);solveP(s,P);};CLIPS.crawl.dur=LC.T*2;}
for(const[id,,o]of COMBOS)if(CLIPS[id])CLIPS[id].pose=(t,s)=>{const r=S0();baseLower(r,t,o);baseWeapon(r,t,o);Object.assign(s,r);};
// catalog rifle clips use the same shouldered hold (the old eye-locked scopePose put the rifle through the big head)
// 一覧用: 伏せて拳銃で撃つ（ゲームの伏せ×拳銃×撃つと同じ姿勢。2026-11-28 Shuji「拳銃匍匐撃ちが変。反りすぎ」で胸の反りを直したもの）
clip('prone_shoot_hg','銃','ほふく撃ち（拳銃）',{dur:2.4,shots:{type:'hg',times:FIRE.hg.times}});CLIPS.prone_shoot_hg.v2=true;addMotionAfter('prone_shoot','prone_shoot_hg','銃','ほふく撃ち（拳銃）');
CLIPS.prone_shoot_hg.pose=(t,s)=>{const o={st:'prone',mv:'idle',wp:'hg',md:'fire'};proneLower(s,t,o);proneWeapon(s,t,o);};
if(CLIPS.prone_shoot)CLIPS.prone_shoot.pose=(t,s)=>{solveP(s,{...DEF_POSE,...PRA_RF});foldChest(s);shoulderRifle(s,Math.exp(-since(SHB,t)*24),SR_PRONE);};
if(CLIPS.tranq)CLIPS.tranq.pose=(t,s)=>{rfAimLower(s,t,{st:'crouch'});foldChest(s);s.spine=(s.spine||0)-.05;s.poleL=[.25,-1,.2];shoulderRifle(s,Math.exp(-since(SHT,t)*10)*1.6);};
M2.rf_aim=(s,t)=>{const r=t<.5?0:(()=>{const u=(t-.5)%1.4;const k=u<.1?0:u<.2?.1:.2;return Math.exp(-(u-k)*24);})();rfAimLower(s,t,{st:'stand'});foldChest(s);s.spine=(s.spine||0)*.5;s.poleL=[.3,-1,.05];shoulderRifle(s,r);{const tm=trigTiming('rf_aim',t);s.trig=tm.trig;s.pull=tm.pull;}};
M2.rf_walk=(s,t)=>{walkLike(s,t,{...WALK,SL:legLen()*.7,...AIMWALK});settleForAim(s,'stand');s.poleL=[.3,-1,.05];shoulderRifle(s,0);};
// generic: tip the head the least it takes so no part of the rifle is inside it (used by the legacy reload clip)
function headAvoidGun(s){if(s.gunType!=='rf'||!s.gunP)return;const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(s.gunR[0],s.gunR[1],s.gunR[2]||0,'YXZ'));const P=new V3(...s.gunP);
 const pts=GS_.map(v=>P.clone().add(v.clone().multiplyScalar(PROP.gun).applyQuaternion(q)));const h0=s.head.slice(),n0=s.neck.slice();
 const pen=()=>{let w=0;for(const p of pts){const l=p2head(s,p).sub(HC);const e=(l.x/HR.x)**2+(l.y/HR.y)**2+(l.z/HR.z)**2;if(e<1)w=Math.max(w,1-Math.sqrt(e));}return w;};
 if(pen()<=.005)return;let best=null;
 for(let a=0;a<=1.0;a+=.05){for(const[dx,dz]of[[0,1],[0,-1],[1,0],[-1,0],[.7,.7],[.7,-.7],[-.7,.7],[-.7,-.7]]){s.head=[h0[0]+a*dx*.6,h0[1],h0[2]+a*dz*.6];s.neck=[n0[0]+a*dx*.3,n0[1],n0[2]+a*dz*.3];if(pen()<=.005){best=[s.head.slice(),s.neck.slice()];break;}}if(best)break;}
 if(best){s.head=best[0];s.neck=best[1];}else{s.head=h0;s.neck=n0;}}
if(CLIPS.reload_rf){const op=CLIPS.reload_rf.pose;CLIPS.reload_rf.pose=(t,s)=>{op(t,s);headAvoidGun(s);};}
// prone rifle: scope pulled back to the right eye (eye relief er). Not bound to the shoulder pocket: the rifle may cant and
// shift a little beside the face so that no part of it enters the big head, while the eye stays as close behind the eyepiece
// as possible.
const PSC={er:.025};
function proneScope(s,r){const G=GUN.rf;const ext=Math.max(1,.85/PROP.arms);s.armExt=ext;
 const ex=-s.lean-G.kick*r,ey=-(s.pry||0);
 const mkq=roll=>new THREE.Quaternion().setFromEuler(new THREE.Euler(ex,ey,roll,'YXZ'));
 const setH=x=>{s.neck=[x[0],0,x[1]];s.head=[-(x[0]+(s.spine||0)+s.lean)+x[2],-(s.pry||0)*.9+x[3],x[4]];};
 // x: neck pitch, neck roll, head pitch, head yaw, head roll, gun roll, gun dx, gun dy (gun frame)
 const place=x=>{setH(x);const q=mkq(x[5]);const eyeOff=new V3(0,.072*PROP.gun,(GUN.rf.sz-PSC.er)*PROP.gun).applyQuaternion(q);const P=eyeR(s).sub(eyeOff).add(new V3(x[6],x[7],0).applyQuaternion(q));
  const Rp=pelQ(s),pp=pelPos(s);let mn=9;for(const v of[[0,-.165,.3],[0,-.12,.27],[0,-.03,.68],[0,-.04,0]])/* 弾倉の下・前の握りの下・銃口の下・床尾（2026-11-28 案B1 の形） */{const w=P.clone().add(new V3(...v).multiplyScalar(PROP.gun).applyQuaternion(q)).applyQuaternion(Rp).add(pp);mn=Math.min(mn,w.y);}
  return{q,P,floor:Math.max(0,.012-mn)};};
 const pen=(q,P)=>{let w=0;for(const v of GS_){const p=P.clone().add(v.clone().multiplyScalar(PROP.gun).applyQuaternion(q));const l=p2head(s,p).sub(HC);const e=(l.x/HR.x)**2+(l.y/HR.y)**2+(l.z/HR.z)**2;if(e<1)w=Math.max(w,1-Math.sqrt(e));}return w;};
 const f=x=>{const{q,P,floor}=place(x);return Math.hypot(x[6],x[7])*1.5+20*pen(q,P)+20*floor;};
 let x=[-.45,.1,.35,.05,.2,.25,-.03,-.02],fx=f(x);const lo=[-1.2,0,.1,-.3,0,-.1,-.08,-.08],hi=[-.15,.3,.6,.4,.45,.7,.04,.04];
 for(const st of[.1,.05,.025,.0125,.006])for(let it=0;it<2;it++)for(let k=0;k<8;k++)for(const sg of[1,-1]){const y=x.slice();const sc=k>=6?.2:1;y[k]=Math.min(hi[k],Math.max(lo[k],y[k]+sg*st*sc));const fy=f(y);if(fy<fx){x=y;fx=fy;}}
 const{q,P,floor}=place(x);if(floor>0)P.add(new V3(0,floor,0).applyQuaternion(pelQ(s).invert()));
 P.addScaledVector(new V3(0,0,1).applyQuaternion(q),-G.back*r);
 const E=eyeR(s);s._eyeGap=E.distanceTo(P.clone().add(new V3(0,.072*PROP.gun,GUN.rf.sz*PROP.gun).applyQuaternion(q)));s._pen=pen(q,P);
 const LU0=LU,LF0=LF;LU*=ext;LF*=ext;try{const T=gunTargets(s,G,q,P);const dn=new V3(0,-1,0).applyQuaternion(pelQ(s).invert());
  armIKF(s,'R',T.R.W,dn.clone().add(new V3(-.45,0,0)).toArray(),T.R.qd,.035);armIKF(s,'L',T.L.W,dn.clone().add(new V3(.45,0,0)).toArray(),T.L.qd,.035);}finally{LU=LU0;LF=LF0;}
 const e=new THREE.Euler().setFromQuaternion(q,'YXZ');s.gunType='rf';s.gunP=[P.x,P.y,P.z];s.gunR=[e.x,e.y,e.z];s.gripL=1;s.gripR=1;s.gunHold=null;}

// 腕の IK で使った肘の向き（_poleL / _poleR）は、土台の armIK が記録する（build3.py で差し込み）。補間で腕を解き直すときに使う
// while blending between two poses that both hold the same gun, blend the gun itself and put the hands back on it
// (blending joint angles alone lets the hands drift off the gun)
function gunBlendFix(r,a,b,e){const ty=b.gunType;if(!ty||a.gunType!==ty||!a.gunP||!b.gunP||!a.gunR||!b.gunR)return;
 // 逆側の角（左肩・鏡写し）とその戻りの間は当て直さない: この関数は「右手=右の握り」の前提なので、
 // 鏡写しの姿勢に効かせると 1 コマで手が左右入れ替わる（2026-12-01 毎フレーム検査で判明）。手の置き場は持ち替えの演出が受け持つ
 if((window.CA&&CA.on&&!CA.nat&&PAD.wp==='rf')||(performance.now()-(PAD.swapRet||0)<2200))return;
 const qa=new THREE.Quaternion().setFromEuler(new THREE.Euler(a.gunR[0],a.gunR[1],a.gunR[2]||0,'YXZ')),qb=new THREE.Quaternion().setFromEuler(new THREE.Euler(b.gunR[0],b.gunR[1],b.gunR[2]||0,'YXZ'));
 const q=qa.clone().slerp(qb,e);const P=new V3(...a.gunP).lerp(new V3(...b.gunP),e);const eu=new THREE.Euler().setFromQuaternion(q,'YXZ');r.gunP=[P.x,P.y,P.z];r.gunR=[eu.x,eu.y,eu.z];r.gunType=ty;
 const ext=r.armExt||1;withExt(ext,()=>{const T=gunTargets(r,GUN[ty],q,P);for(const k of['R','L']){if((a['grip'+k]||0)<.9||(b['grip'+k]||0)<.9)continue;/* 両方とも銃を握っているときだけ（壁に添えた手との補間の途中では合わせ直さない） */const pa=a['_pole'+k],pb=b['_pole'+k];if(!pa||!pb)continue;
  // 握る所が違う（左手がグリップを握る／前を支える）2つの姿勢の間では合わせ直さない（関節の補間のまま）。同じなら、その握る所へ
  if((a['_gm'+k]||0)!==(b['_gm'+k]||0))continue;const Tk=(k==='L'&&b._gmL===1)?leftGripTarget(GUN[ty],q,P):T[k];
  const pole=new V3(...pa).normalize().lerp(new V3(...pb).normalize(),e);if(pole.lengthSq()<1e-6)pole.set(...pb);armIK(r,k,Tk.W,pole.toArray(),Tk.qd);}});};

function headLookWorld(s,pitchDown=0){const Qp=pelQ(s);const c=s.chq||[0,0,0];const Qc=new THREE.Quaternion().setFromEuler(new THREE.Euler((s.spine||0)+c[0],c[1],c[2]));
 const Qn=new THREE.Quaternion().setFromEuler(new THREE.Euler(...(s.neck||[0,0,0])));const want=new THREE.Quaternion().setFromEuler(new THREE.Euler(pitchDown,0,0,'YXZ'));
 const Qh=Qp.multiply(Qc).multiply(Qn).invert().multiply(want);const e=new THREE.Euler().setFromQuaternion(Qh,'XYZ');s.head=[e.x,e.y,e.z];}

// head held steady in the world (vestibular / gaze stabilisation): keeps looking toward the head-lead direction with only a small
// share of the trunk's yaw / roll leaking through; pitch keeps the pose's own gaze. Not applied while aiming (head is on the sights).
// 使うかどうか（構え中・壁際・角では使わない。壁際では頭はわざと壁沿いや角の向こうへ向ける）。切り替えは pad.js の重み PAD.hsw でなめらかに
function headSteadyOn(o){if(o.wp&&o.md!=='low')return false;return!['cov','covm','cwend','cwidle','cwwalk','cwturn','caturn','caim'].includes(o.mv);}/* 2026-12-01 Shuji「しゃがみ時の首が据わってない」: cwwalk/cwturn/caturn が抜けていて、壁際で頭を壁沿いへ向ける姿勢と毎フレーム喧嘩していた */
function headSteady(s){if(!s.head||!s.neck)return;
 const Qp=pelQ(s);const c=s.chq||[0,0,0];const Qc=new THREE.Quaternion().setFromEuler(new THREE.Euler((s.spine||0)+c[0],c[1],c[2]));
 const Qn=new THREE.Quaternion().setFromEuler(new THREE.Euler(...s.neck));const Qh=new THREE.Quaternion().setFromEuler(new THREE.Euler(...s.head));
 const Qpar=Qp.clone().multiply(Qc).multiply(Qn);const cur=new THREE.Euler().setFromQuaternion(Qpar.clone().multiply(Qh),'YXZ');
 const want=(Math.max(-.38,Math.min(.38,(PAD.H-PAD.Y)*(PAD.lk||0)))-(s.yaw||0));/* 先行の上限 1→.38: 180°反転で頭が 57° 先行して見得のようだった（2026-12-02 Shuji） */const leak=.12;
 const yaw=want+leak*Math.atan2(Math.sin(cur.y-want),Math.cos(cur.y-want));const roll=cur.z*.15;
 const tq=new THREE.Quaternion().setFromEuler(new THREE.Euler(cur.x,yaw,roll,'YXZ'));const nh=Qpar.invert().multiply(tq);const e=new THREE.Euler().setFromQuaternion(nh,'XYZ');s.head=[e.x,e.y,e.z];}
// ===== 伏せて拳銃で撃つ 案（2026-11-28 Shuji「腕ピンと伸ばしすぎ。もっとリアリティあるやつに。いくつか案を」） =====
// 実際の伏せ撃ち（拳銃）: A ひじで支える（両ひじを床に付け、前腕で銃を目の高さへ）／B 標準の伏せ撃ち（腕を前へ、ひじは少し曲げて外へ、
// 手の付け根を床に置き、頭を腕の間へ下げる）／C ロールオーバー（右半身を下に横向き、右腕は床に沿って前へ、銃は横に傾ける、左ひざを曲げて前へ）
// 銃の位置・向きは体の座標で決め、腰の座標へ直して両手を付ける
// 銃の位置は「両肩の真ん中から、決めた方向へ、肘を決めた角度だけ曲げたときに手が届く距離」で決める（目の前に置くと、3 頭身では顔が大きく肩から遠いので腕が伸び切った）
// bend: 肘の曲げ（度）、el: 肩から見た上下の角度（度、上が正）、yaw: 左右（度）、cant: 銃の横の傾き
// 2026-11-28 Shuji「a と b をうまいこと融合させて、それ以外はボツ」: 両ひじは床に付けて支え（A）、胸は低く腕は前へ（B）。銃は床から少し上、頭は腕の後ろへ下げて照準をのぞく
const PRHG={
 AB:{P:{h:.19,ch:[-.2,0,0],nk:-.4},bend:62,el:10,yaw:0,pitch:.03,cant:0,ext:1.25,pR:[-.8,-1,-.35],pL:[.8,-1,-.35],hd:.16}};
function PRHG_BODY(){return PRHG.AB.P;}
function prhgPose(s,t,v,r){const V0=PRHG[v];const P={...DEF_POSE,...PRA_HG,...V0.P};solveP(s,P);foldChest(s);prhgGun(s,v,r);
 const tm=FIRE.hg;const u=t%tm.dur;let dn=9,sn=9;for(const x of tm.times){if(x>u)dn=Math.min(dn,x-u);else sn=Math.min(sn,u-x);}const f=(a,b,x)=>ss((a-x)/(a-b));s.trig=Math.max(f(.24,.1,dn),f(.22,.1,sn));s.pull=Math.max(f(.07,0,dn),f(.09,0,sn));}
function prhgGun(s,v,r){const V0=PRHG[v];const G=GUN.hg;
 s.neck=[V0.P.nk-.3,0,0];s.head=[-(s.neck[0]+(s.spine||0)+s.lean)+V0.hd,0,0];
 const W=v3=>v3.applyQuaternion(pelQ(s)).add(pelPos(s));const SL=W(shP(s,'L')),SR=W(shP(s,'R'));const M=SL.clone().add(SR).multiplyScalar(.5),half=SL.distanceTo(SR)/2;
 const l1=LU*V0.ext,l2=LF*V0.ext,th=V0.bend*Math.PI/180;const d=Math.sqrt(l1*l1+l2*l2+2*l1*l2*Math.cos(th));const dc=Math.sqrt(Math.max(.01,d*d-half*half));
 const el=V0.el*Math.PI/180,yw=V0.yaw*Math.PI/180;const dir=new V3(Math.sin(yw)*Math.cos(el),Math.sin(el),Math.cos(yw)*Math.cos(el));
 // 手の中心（にぎり）がここに来るよう、銃の原点は少し下げる
 const Gw=M.clone().addScaledVector(dir,dc).add(new V3(0,.035,-G.back*r));
 const qW=new THREE.Quaternion().setFromEuler(new THREE.Euler(-V0.pitch-G.kick*r,0,V0.cant,'YXZ'));
 const q=qw2p(s,qW),Pp=w2p(s,Gw);const dp=a=>new V3(...a).applyQuaternion(pelQ(s).invert()).toArray();
 handsOn(s,'hg',q,Pp,{ext:V0.ext,pR:dp(V0.pR),pL:dp(V0.pL),minR:.03,minL:.03});setGun(s,'hg',q,Pp);}
// 一覧の「ほふく撃ち（拳銃）」がゲームの伏せ×拳銃×撃つと同じ姿勢（融合案）
