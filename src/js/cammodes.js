// ===== TPS camera pattern preview: switchable camera rigs =====
// 構えのカメラの案（2026-11-27 Shuji「体で隠れる。TPS のカメラワークをなんとかして」。プレビュー: dist/review-aimcam.html）
//  A 今のまま（肩越し・近い） B 肩越し・引き（キャラは画面の左下に小さめ） C 頭の上越し（キャラは画面の下の真ん中、レティクルは頭の上）
// 2026-11-27 Shuji: B（肩越し・引き）に決定。「もう少しレティクルのまわりを見られるくらいまで視野を広げて」→ 視野（上下の画角 fov）違いの B1〜B3。標準は B2
window.AIMCAM={A:{back:1.35,side:.37,up:.14},B:{back:2.4,side:.5,up:.25},C:{back:2.0,side:.12,up:.55},
 B1:{back:2.2,side:.5,up:.25,fov:54},B2:{back:2.2,side:.5,up:.25,fov:60},B3:{back:2.2,side:.5,up:.25,fov:68}};window.AIMCAMSEL='B2';
{const MODES={
  A:{name:'中央＋構え寄り',desc:'通常は真後ろの中央視点。銃を構えた時だけ肩越しに一番寄り、体は左端へ',dist:3.4,up:.75,side:0,fov:50,follow:1,aim:{dist:1.35,side:.37,up:.24,tyA:.12,fov:48},aimCam:{back:1.35,side:.37,up:.14}}};
 window.CAMMODE='A';const C={yaw:Math.PI,ty:.62,dist:2,side:0,up:.3,fov:55,elev:.3,manual:0};let drag=null;
 controls.enabled=false;camera.clearViewOffset();camera.updateProjectionMatrix();
 C.wOff=0;C.wUp=0;canvas.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,lx:e.clientX,ly:e.clientY,id:e.pointerId,yaw:C.yaw,elev:C.elev,wo:C.wOff,wu:C.wUp};});
 addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const m=MODES[CAMMODE];if(m.fixed)return;
 /* 角で構えている間は、ドラッグで狙う（横: 狙いの向き、縦: 上下） */const ddx=e.clientX-drag.lx,ddy=e.clientY-drag.ly;drag.lx=e.clientX;drag.ly=e.clientY;/* のぞいている間（出入りの途中も）の指は のぞきの操作（thumb.js）だけが使う。以前は下へはらってやめる指で 角の狙いも 4.5° 下がっていた（2026-11-30 tests/wall_debug.py） */if(window.THUMB&&THUMB.dbg&&THUMB.dbg.u>0){drag.x=e.clientX;return;}
 if(window.CA&&CA.on&&!CA.ret&&PAD.band==='caim'){caAimDrag(ddx,ddy);drag.yaw=C.yaw;drag.x=e.clientX;return;}
 if((C.cwE||0)>.5){C.wOff=Math.max(-.45,Math.min(.45,drag.wo-(e.clientX-drag.x)*.006));C.wUp=Math.max(-.25,Math.min(.45,drag.wu+(e.clientY-drag.y)*.004));return;}C.yaw=drag.yaw-(e.clientX-drag.x)*.008;C.manual=1.5;if(C.pref!=null)C.pref=C.yaw;});
 addEventListener('pointerup',e=>{if(drag&&e.pointerId===drag.id)drag=null;});
 const camOccF=(p,P,ty)=>{let f=1;for(const oy of[.15,-.25]){const o=new THREE.Vector3(P.x,ty+oy,P.z),d=p.clone().sub(o);
     for(const b of TPS.boxes){if(b.h<.2)continue;let t0=0,t1=1,ok=true;for(const[a0,a1,oa,da]of[[b.x0,b.x1,o.x,d.x],[0,b.h,o.y,d.y],[b.z0,b.z1,o.z,d.z]]){
      if(Math.abs(da)<1e-9){if(oa<a0||oa>a1){ok=false;break;}continue;}let u0=(a0-oa)/da,u1=(a1-oa)/da;if(u0>u1)[u0,u1]=[u1,u0];t0=Math.max(t0,u0);t1=Math.min(t1,u1);if(t0>t1){ok=false;break;}}
      if(ok&&t0>0&&t0<f)f=t0;}}return f;};
 const PEEKCAM=window.PEEKCAM={e:1.0,n:2.6,y:1.3,le:-.4,ln:-3,ly:.6};window.__camC=C;window.camRig=(dt)=>{const m=MODES[CAMMODE];const P=window.ACT&&ACT.camP?ACT.camP(dt):TPS.pos;/* 行動の終わりに世界の位置を移すとき、カメラは飛ばずになめらかに追う（actions.js） */const aiming=PAD.wp&&(PAD.md==='aim'||PAD.firing)&&curM==='pad'&&(PAD.band!=='caturn'||!!(window.CA&&CA.on&&!CA.ret&&CA.yaw0!=null));/* 角へ戻る途中は銃を下げているので構えのカメラにしない。角へ出る途中は 構えのカメラ（置き場所は 角で構える向き CAI）へまっすぐ移す（2026-11-30: ふだんのカメラのままだと 体の向きの真後ろへ回り込もうとして キャラのまわりを最大 3m 回ってから 構えのカメラへ戻っていた。tests/wall_weapons.py で見つけた） */const a=(aiming&&m.aim)?{...m,...m.aim}:m;
  const ty=(PAD.sst==='prone'?.22:PAD.sst==='crouch'?.44:.64)+((aiming&&m.aim?m.aim.tyA:0)||0)+(m.tyAdd||0)*(PAD.sst==='prone'?.4:1);const k=1-Math.exp(-dt*6);
  C.ty+=(ty-C.ty)*k;C.dist+=(a.dist-C.dist)*k;C.side+=((a.side||0)-C.side)*k;C.up+=((a.up||0)+(PAD.sst==='prone'?.55:PAD.sst==='crouch'?.12:0)-C.up)*k;{const a0=aiming&&(AIMCAM[AIMCAMSEL]||{}).fov;const af=a0?a0+(64-a0)*(C.sideW||0):a0;/* 側方の混ざり具合で視野も 64 へ寄せる */C.fov+=((af||a.fov)-C.fov)*k;}/* 構えの視野は案ごと（AIMCAM の fov） */C.elev+=((a.elev??.25)-C.elev)*k;
  const H=window.HEADING||0;C.manual=Math.max(0,C.manual-dt);const yaw0=C.yaw;
  if(m.fixed){const want=Math.PI*.95;C.yaw+=Math.atan2(Math.sin(want-C.yaw),Math.cos(want-C.yaw))*k;}
  else if(C.manual||drag){C.fr=0;}
  else{// 後ろへの追従: 追従の速さ C.fr は動き出し・止まりでなめらかに変える。追従で回した先がふさがるときは、強さ C.fg をなめらかに 0 へ
   // （以前は「回す／元に戻す」をフレームごとに入れ替えていて、カクカクした）
   const moving=PAD.m>.4||aiming;/* 張り付き中（立ち・しゃがみ）は自由視点: 後ろへ回らない */const rate=(COV.on||CW.on)?0:aiming?5:moving?1.6*m.follow:0;C.fr=(C.fr||0)+(rate-(C.fr||0))*(1-Math.exp(-dt*4));
   const want=H+Math.PI;const d=Math.atan2(Math.sin(want-C.yaw),Math.cos(want-C.yaw));let step=d*(1-Math.exp(-dt*C.fr));
   let blk=false;if(!aiming&&Math.abs(step)>1e-5){const bp=y=>new THREE.Vector3(P.x+Math.sin(y)*C.dist,C.ty+C.up,P.z+Math.cos(y)*C.dist);blk=camOccF(bp(C.yaw+step*3),P,C.ty)<1&&camOccF(bp(C.yaw),P,C.ty)>=1;}
   C.fg=(C.fg??1)+((blk?0:1)-(C.fg??1))*(1-Math.exp(-dt*8));C.yaw+=step*C.fg;}
  // 壁際（立ちの張り付き・しゃがみ壁際・角で構える）の「戻る向き」C.pref（決定 2026-11-28 案B「のぞく前のカメラに戻す」）:
  // 壁に付いたときのカメラの向き（指で回したらその向き）。のぞいている間は裏で普段のカメラをこの向きに保ち、離すとこのカメラへ戻る。
  // 物をよけて回り込んだあとも、戻る向きまでの間がさえぎられなくなったら、なめらかに戻る（以前は、よけた向き＝壁沿いのまま戻らず、壁ぎわに張り付いた）
  {const wallOn=COV.on||CW.on||!!(window.CA&&CA.on);
   if(!wallOn)C.pref=null;
   else{if(C.pref==null)C.pref=C.yaw;const d=Math.atan2(Math.sin(C.pref-C.yaw),Math.cos(C.pref-C.yaw));
    const clr=y=>camOccF(new THREE.Vector3(P.x+Math.sin(y)*C.dist,C.ty+C.up,P.z+Math.cos(y)*C.dist),P,C.ty)>=1;
    const pathClear=()=>{const n=Math.max(1,Math.ceil(Math.abs(d)/(8*Math.PI/180)));for(let k=1;k<=n;k++)if(!clr(C.yaw+d*k/n))return false;return true;};
    if((C.cwE||0)>.5)C.yaw+=d*(1-Math.exp(-dt*4));/* のぞきのカメラで隠れている間 */
    else if(Math.abs(d)>1e-4&&!drag&&pathClear())C.yaw+=d*(1-Math.exp(-dt*2.5));}}
  const f=new THREE.Vector3(-Math.sin(C.yaw),0,-Math.cos(C.yaw));const right=new THREE.Vector3(-f.z,0,f.x);
  const tgt=new THREE.Vector3(P.x,C.ty,P.z).addScaledVector(right,C.side);
  let pos;if(m.elev!==undefined&&!(aiming&&m.aim)){pos=tgt.clone().addScaledVector(f,-C.dist*Math.cos(C.elev)).add(new THREE.Vector3(0,C.dist*Math.sin(C.elev),0));}
  else pos=tgt.clone().addScaledVector(f,-C.dist).add(new THREE.Vector3(0,C.up,0));
  // aiming: the camera looks along the bore so the centre reticle is where the gun points (converges at AIMD metres)
  // 構えのカメラへの寄り: 進み具合 awl を一定の速さで動かし、なめらかな曲線（動き出しと止まりがゆっくり）で重みにする
  C.awl=Math.max(0,Math.min(1,(C.awl||0)+(aiming?1:-1)*dt/.4));C.aw=C.awl*C.awl*(3-2*C.awl);let look=tgt;
  if(C.aw>.001&&window.lastS&&lastS.gunType){root.updateMatrixWorld(true);const G=GUN[lastS.gunType];const mz=G.g.localToWorld(new THREE.Vector3(...G.muz)),bk=G.g.localToWorld(new THREE.Vector3(G.muz[0],G.muz[1],G.muz[2]-.3));
   const dir=mz.clone().sub(bk).normalize();
   // 構え始め・下げる間は、銃口がまだ下を向いているので、そのまま銃口の向きを使うとカメラが上へ振れて見下ろしていた（2026-11-29 Shuji「タップした瞬間にカメラが上振れする」）。
   // 構えてから 0.15〜0.5 秒は「狙うつもりの向き」（左右は体の向き、上下は吸い付いた敵の胸へ、いなければ水平）から銃口の向きへなめらかに移す。下げ始めたら狙うつもりの向きへ戻す
   // 敵に照準を合わせて構えている間（角で構えるときを除く）は、ずっと「自分から敵への向き」でカメラを置く（2026-11-30 Shuji「レティクルが中央に収束している時のカメラが荒ぶってる」）。
   //   銃の向きを使うと、構え始めに下げていた銃が持ち上がる途中で横を向くのにつられて、カメラが横へ 40cm 大回りしてから戻っていた
   // 角で構える間（角へ出る caturn・構える caim）は「角で構える向き」（CA.yaw0+CA.off）でカメラを置く（2026-11-30 壁際の決まった確かめ tests/wall_weapons.py で見つけた）。
   //   銃の向きを使うと、角へ出る途中の 銃を壁と反対の前下へ向けたローレディにつられて、カメラが壁の外へ最大 3m 回り込んでから戻っていた
   const CAI=!!(window.CA&&CA.on&&aiming&&CA.yaw0!=null);
   // 角で構える間のカメラの基準の位置 PC: キャラの今の位置ではなく、角で構えて落ち着く位置（銃が壁に入らないためのずらし CA.pushE を除いた CA.pos）。
   //   キャラは構えたあと 銃が壁に入らないよう一歩外へ出て、狙いが壁から離れると角へ戻る（縁に手を当てる）。今の位置を基準にすると カメラもそれに付いて 1.2m 行き来していた（2026-11-30）
   const PC=CAI&&CA.pos?{x:CA.pos[0]-CA.e[0]*(CA.pushE||0),z:CA.pos[1]-CA.e[1]*(CA.pushE||0)}:P;
   C.ar=aiming?(C.ar||0)+dt:0;{const LK=window.AA&&AA.lock&&aiming&&!(window.CA&&CA.on);const w=(LK||CAI)?0:C.ar<.15?0:C.ar>.5?1:(u=>u*u*(3-2*u))((C.ar-.15)/.35);if(w<1){const hy=Math.hypot(dir.x,dir.z);let yw=hy>.5?Math.atan2(dir.x,dir.z):(window.HEADING||0);
    if(LK){const tp=AA.lock.ch.localToWorld(new THREE.Vector3(0,.08,0));yw=Math.atan2(tp.x-mz.x,tp.z-mz.z);}
    if(CAI){yw=CA.yaw0+(CA.off||0);if(window.AA&&AA.lock){const tp=AA.lock.ch.localToWorld(new THREE.Vector3(0,.08,0));yw=Math.atan2(tp.x-PC.x,tp.z-PC.z);}}/* 敵に照準を合わせているときは 角へ出る途中から 敵の方向で置く（構え終わってから敵の方へ回ると、カメラが 2 回動いた） */
    let pt=0;const L=window.AA&&AA.lock;if(L&&aiming){const tp=L.ch.localToWorld(new THREE.Vector3(0,.08,0));pt=Math.atan2(tp.y-mz.y,Math.hypot(tp.x-mz.x,tp.z-mz.z));}else if(!aiming&&C.ip!=null)pt=C.ip;
    const it=new THREE.Vector3(Math.sin(yw)*Math.cos(pt),Math.sin(pt),Math.cos(yw)*Math.cos(pt));dir.multiplyScalar(w).addScaledVector(it,1-w).normalize();}
    if(aiming)C.ip=Math.asin(Math.max(-1,Math.min(1,dir.y)));}
   // 角で構える間は 高さの基準を銃口ではなく 胸の少し上に（角へ出る途中は銃を下げているので、銃口の高さだとカメラが床近くまで下がってから上がっていた）
   const mzC=CAI?new THREE.Vector3(mz.x,B.chest.getWorldPosition(new THREE.Vector3()).y+.16,mz.z):mz;
   const AIMD=15;const ap=mzC.clone().addScaledVector(dir,AIMD);
   const rt=new THREE.Vector3().crossVectors(dir,new THREE.Vector3(0,1,0)).normalize();
   // 構えのカメラの位置（案は AIMCAM、選んでいるのは AIMCAMSEL）。角で構えて逆側（壁が右）のときは左肩越し
   // 後ろが壁などでふさがるときは、体の方へまっすぐ寄せる前に、ほかの位置（少し上・中寄り → 頭の真上寄り → 近め高め → 反対の肩）を順に試し、
   // 「さえぎられない」かつ「レティクルのまわり（狙う先の 6° 以内）に体がかぶらない」最初の位置を使う（以前はまっすぐ寄せて、カメラが体の中に入り画面が体で埋まった）
   const ac=AIMCAM[AIMCAMSEL]||AIMCAM.A,sg=(window.CA&&CA.on&&!CA.nat)?-1:1;const O=new THREE.Vector3(PC.x,mzC.y,PC.z);
   const sph=[['head',.17],['neck',.1],['chest',.21],['pelvis',.19]].map(([n,r])=>[B[n].getWorldPosition(new THREE.Vector3()),r]);
   const clear=pp=>{const d=ap.clone().sub(pp).normalize();for(const[c,r]of sph){const v=c.clone().sub(pp);const t=v.dot(d);if(t<=.05)return false;const perp=v.clone().addScaledVector(d,-t).length();if(Math.atan2(perp,t)<Math.atan2(r,t)+6*Math.PI/180)return false;}return true;};
   const at=c=>O.clone().addScaledVector(dir,-c[0]).addScaledVector(rt,c[1]*sg).add(new THREE.Vector3(0,c[2],0));
   // 角で構える間は 反対の肩越し（壁の側）を候補にしない（2026-11-30: 構えた直後は壁の側の肩越し、壁の外へ一歩出ると開いた側の肩越し…と 左右の肩越しを行ったり来たりして カメラが横へ 1.2m 往復していた。tests/wall_debug.py で見つけた）。
   //   開いた側がさえぎられるときは 反対へ移さず 体の方へ寄せる（下の pull）
   const cands=[[ac.back,ac.side,ac.up],[ac.back,ac.side*.5,ac.up+.2],[ac.back,.05,ac.up+.45],[ac.back*.8,.05,ac.up+.65]];if(!CAI)cands.push([ac.back,-Math.max(.25,ac.side),ac.up+.1]);
   // 一度選んだ置き場所は、さえぎられず 体のかぶりも少しの余裕（6° → 3°）で大丈夫な間は使い続ける（2026-11-30: 構えて腕や頭が少し動くと判定が境目で入れ替わり、
   //   構え終わってからカメラが 0.85m 動いていた。tests/wall_weapons.py で見つけた）
   const clearL=pp=>{const d=ap.clone().sub(pp).normalize();for(const[c,r]of sph){const v=c.clone().sub(pp);const t=v.dot(d);if(t<=.05)return false;const perp=v.clone().addScaledVector(d,-t).length();if(Math.atan2(perp,t)<Math.atan2(r,t)+3*Math.PI/180)return false;}return true;};
   // 角で構える間はさらに: 選んだ置き場所は 壁にさえぎられない限り（体のかぶりは見ない）使い続ける
   // 角で構え始めは、キャラが角の構える位置に着くまで 置き場所を決めない（2026-11-30: 決める前は 頭の後ろへ寄ってから肩越しへ回る、と 2 回動いていた）。
   //   その間カメラは前の位置で止めておき（thumb.js の cs）、決まったら 1 回だけなめらかに移る。長くても 2.5 秒で決める。基準は落ち着く位置 PC なので、そのあと キャラが一歩出て戻ってもカメラは動かない
   if(CAI&&!C.caSet){C.caHT=(C.caHT||0)+dt;if((PAD.band==='caim'&&Math.hypot(P.x-PC.x,P.z-PC.z)<.06)||C.caHT>2.5)C.caSet=true;}
   C.caHold=CAI&&!C.caSet;if(C.caHold){C.lastPick=null;C.pullPick=null;C.acc=null;C.acv=null;C.ap=null;}
   let pick=null,best=null,bestF=-1;if(C.lastPick){const pp=at(C.lastPick);if(camOccF(pp,PC,mz.y-.15)>=1&&(CAI||clearL(pp)))pick=C.lastPick;}
   if(!pick&&CAI&&C.pullPick){best=C.pullPick;bestF=camOccF(at(best),PC,mz.y-.15);}/* 体の方へ寄せると決めたら 角で構えている間は寄せたまま（キャラが一歩出て戻る間に 肩越しへ回って戻らない） */
   if(!pick&&!best)for(const c of cands){for(let ex=0;ex<=.4;ex+=.1){const cc=[c[0],c[1]+(c[1]>=0?ex:-ex),c[2]];const pp=at(cc),f=camOccF(pp,PC,mz.y-.15);if(f>=1&&clear(pp)){pick=cc;break;}if(f>bestF){bestF=f;best=cc;}}if(pick)break;}
   // どこもふさがるときは一番ましな位置で、体から 0.9m より近づけない
   C.lastPick=pick;if(!pick&&CAI)C.pullPick=best;if(!CAI)C.pullPick=null;let pull=1;if(!pick){pick=best;const L=at(pick).distanceTo(O);pull=Math.max(Math.min(1,.9/L),bestF-.1/L);}
   // 位置の切り替えはばねでなめらかに
   {const w=7;C.acv=C.acv||[0,0,0,0];const tg=[pick[0],pick[1],pick[2],pull];C.acc=C.acc||(CAI?tg.slice():[ac.back,ac.side,ac.up,1]);for(let k=0;k<4;k++){const a=w*w*(tg[k]-C.acc[k])-2*w*C.acv[k];C.acv[k]+=a*dt;C.acc[k]+=C.acv[k]*dt;}}
   let apos=at(C.acc).sub(O).multiplyScalar(Math.min(1,Math.max(.2,C.acc[3]))).add(O);
   // 側方カメラ（2026-12-01 Shuji「もっと回り込んで2人を側方で」→「必ずお互いを表示」→「近ければ側方、遠ければ肩越し。グラデーションは任せる」）
   //   敵まで 5m までは側方 100%、9m で肩越し 100%、間はなめらかに混ぜる（位置・注視・視野とも）。
   //   側方の置き場所は「2 人が画面の横に収まり（視野 64 の横幅から判定）、どちらも壁にふさがれない」角度を深い方から探す。なければ距離に関係なく肩越し
   C.sideW=0;
   if(CAI&&window.AA&&AA.lock){const tp=AA.lock.ch.getWorldPosition(new THREE.Vector3());
    const D=Math.hypot(tp.x-PC.x,tp.z-PC.z);
    const wD=(u=>u*u*(3-2*u))(Math.max(0,Math.min(1,(9-D)/4)));/* 5m 以下 1 → 9m 以上 0 */
    // 敵の方向に自分の頭・体がかぶる置き場所は使わない（2026-12-01 Shuji「敵の体と自分の頭が重ならないようにして」）
    const headOK=pp=>{const d=tp.clone().sub(pp);const L=d.length();d.normalize();
     for(const[c,r]of sph){const v=c.clone().sub(pp);const t=v.dot(d);if(t<=.05||t>=L)continue;const perp=v.clone().addScaledVector(d,-t).length();
      if(Math.atan2(perp,t)<Math.atan2(r,t)+3*Math.PI/180)return false;}return true;};
    if(wD>0){const ya=Math.atan2(dir.x,dir.z);
     const hHalf=Math.atan(Math.tan(32*Math.PI/180)*camera.aspect)-.04;
     let pk=null,pb=0;
     outer:for(const ang of[.9,.7,.5,.35]){for(const rr of[3.4,4.6]){for(const sd of[sg,-sg]){const ca=ya+Math.PI-sd*ang;
       const pp=new THREE.Vector3(PC.x+Math.sin(ca)*rr,mzC.y+.5,PC.z+Math.cos(ca)*rr);
       const vA=Math.atan2(PC.x-pp.x,PC.z-pp.z),vB=Math.atan2(tp.x-pp.x,tp.z-pp.z);
       let dd=vA-vB;while(dd>Math.PI)dd-=2*Math.PI;while(dd<-Math.PI)dd+=2*Math.PI;
       if(Math.abs(dd)>2*hHalf)continue;
       if(camOccF(pp,PC,mzC.y-.15)>=1&&camOccF(pp,{x:tp.x,z:tp.z},tp.y-.15)>=1&&headOK(pp)){pk=pp;pb=vB+dd/2;break outer;}}}}
     if(pk){const mix=apos.clone().lerp(pk,wD);
      if(headOK(mix)){apos.copy(mix);ap.lerp(new THREE.Vector3(pk.x+Math.sin(pb)*8,(mzC.y+tp.y)/2,pk.z+Math.cos(pb)*8),wD);C.sideW=wD;}}}}/* 混ぜた位置でかぶるなら肩越しのまま */
   if(!C.ap){C.ap=apos.clone();C.al=ap.clone();}{const kc=1-Math.exp(-dt*(PAD.firing?6:14));/* 撃っている間は反動でカメラが跳ねないよう、追従をゆるめる */C.ap.lerp(apos,kc);C.al.lerp(ap,kc);}
   pos=pos.clone().lerp(C.ap,C.aw);look=tgt.clone().lerp(C.al,C.aw);}else{C.ap=null;C.lastPick=null;C.pullPick=null;C.clrT=0;C.caHold=false;}
  // wall cover: camera slides to a view along the wall from behind the shoulder, swinging round the corner when peeking
  // 立ちの張り付き / しゃがみ壁際 のどちらでも同じカメラワーク（しゃがみは高さだけ低く）
  // 張り付き中は自由視点。壁の端でも画角は切り替えず、のぞいている間だけ角の向こうへ回り込む（決定 2026-11-28 案B。以前は端で壁の延長線上の画角に固定し、のぞいて離すとそこへ戻って壁ぎわに張り付いた）
  const ceS=(window.COV&&COV.on&&window.covEndCs)?covEndCs():0;
  const WS=ceS?{t:COV.t,n:COV.n,cs:ceS,side:COV.side,peek:COV.peek,ax:COV.ax,a0:COV.a0,a1:COV.a1,face:COV.face,low:0}
   :(window.CW&&CW.on&&CW.end)?{t:CW.t,n:CW.n,cs:CW.dir,side:CW.dir,peek:CW.ep,ax:CW.ax,a0:CW.a0,a1:CW.a1,face:CW.face,low:1}:null;
  if(!WS){C.wOff+=(0-C.wOff)*(1-Math.exp(-dt*3));C.wUp+=(0-C.wUp)*(1-Math.exp(-dt*3));}
  if(WS)C.ws=WS;const W=WS||C.ws;
  // 壁の端の画角への切り替えも同じく、動き出しと止まりがゆっくりの曲線で（以前は切り替えた瞬間にいちばん速く動いていた）
  C.cwl=Math.max(0,Math.min(1,(C.cwl||0)+(WS?1:-1)*dt/1.0));C.cw=C.cwl*C.cwl*(3-2*C.cwl);
  if(C.cw>.002&&W&&W.t){const t=W.t,n=W.n,cs=W.cs,pk=W.side===cs?W.peek:0;const HY=W.low?.55:.85,LY=W.low?-.25:-.1;
   // lens almost on the wall line so the wall reads as a thin strip at the edge; aimed a little out into the room to show it wide
   const cb=2.6,cn=.22,lf=.75,ln=W.low?-.16:-.3;// しゃがみはキャラが低く小さいので、少し中央寄りに
   const cp=new THREE.Vector3(P.x-t[0]*cs*cb+n[0]*cn,C.ty+HY,P.z-t[1]*cs*cb+n[1]*cn);
   const cl=new THREE.Vector3(P.x+t[0]*cs*lf-n[0]*ln,C.ty+LY,P.z+t[1]*cs*lf-n[1]*ln);
   // のぞき込み: 壁の端を軸にカメラが前方へ回り込み、壁の向こう側（隠れている側）を映す。キャラは画面の端
   const pq=W.peek>.001?1:0;if(pq>.001){const E=[t[0]*W.side,t[1]*W.side];const tAx=W.ax==='x'?t[0]:t[1];const endA=W.side*tAx>0?W.a1:W.a0;
    const K=W.ax==='x'?[endA,W.face]:[W.face,endA];
    const at=(e,m)=>[K[0]+E[0]*e+n[0]*m,K[1]+E[1]*e+n[1]*m];
    const c=at(PEEKCAM.e,PEEKCAM.n),l=at(PEEKCAM.le,PEEKCAM.ln);
    const sp=new THREE.Vector3(c[0],W.low?.85:PEEKCAM.y,c[1]),sl=new THREE.Vector3(l[0],W.low?.35:PEEKCAM.ly,l[1]);
    const e=pq*pq*(3-2*pq);cp.lerp(sp,e);cl.lerp(sl,e);}
   // 端の画角の中での調整: 横はキャラを中心に左右へ回す、縦は高さ
   {const Pc=new THREE.Vector3(P.x,0,P.z),ax=new THREE.Vector3(0,1,0);cp.sub(Pc).applyAxisAngle(ax,C.wOff).add(Pc);cl.sub(Pc).applyAxisAngle(ax,C.wOff).add(Pc);cp.y+=C.wUp;cl.y+=C.wUp*.3;}
   if(!C.cp){C.cp=cp.clone();C.cl=cl.clone();}const kk=1-Math.exp(-dt*6);C.cp.lerp(cp,kk);C.cl.lerp(cl,kk);
   {const pk=W.peek*W.peek*(3-2*W.peek);C.cwE=C.cw*pk;}pos=pos.clone().lerp(C.cp,C.cwE);look=look.clone().lerp(C.cl,C.cwE);C.fvc=62+12*W.peek;
   }
  else{C.cp=null;C.cwE=0;}
  // keep the camera's view of the character clear: first rise over the obstacle, only pull in if rising isn't enough (not while aiming: the lens stays on the bore)
  if(!(C.aw>.05)){
   // swing round the obstacle first (the follow would otherwise push the lens into the wall behind)
   // 回り込みは「回る速さ」をなめらかに上げ下げする（重なったフレームだけ一気に回すと、カクカク回る）
   {let want=0;const tg=new THREE.Vector3(P.x,0,P.z);const rel=pos.clone().sub(tg);
    if(camOccF(pos,P,C.ty)<1&&!(C.aw>.5)&&!((C.cwE||0)>.5)&&C.pref==null){/* 壁際では横へ回り込まない（向きはそのまま、上がる・寄るでよける。2026-11-28: 回り込むと壁沿いの向きになり壁ぎわに張り付いた） */for(const dy of[.25,-.25,.5,-.5,.8,-.8,1.1,-1.1,1.5,-1.5]){const r2=rel.clone().applyAxisAngle(new THREE.Vector3(0,1,0),dy);if(camOccF(tg.clone().add(r2),P,C.ty)>=1){want=Math.max(-2.5,Math.min(2.5,dy*5));break;}}}
    C.occV=(C.occV||0)+(want-(C.occV||0))*(1-Math.exp(-dt*(want?8:5)));if(C.aw>.5||(C.cwE||0)>.5)C.occV*=Math.exp(-dt*10);
    if(Math.abs(C.occV)>1e-4){const step=C.occV*dt;C.yaw+=step;pos=tg.clone().add(rel.applyAxisAngle(new THREE.Vector3(0,1,0),step));}}
   let lift=0,pull=1;if(camOccF(pos,P,C.ty)<1){lift=-1;for(const l of[.3,.6,.9,1.2,1.5]){if(camOccF(pos.clone().add(new THREE.Vector3(0,l,0)),P,C.ty)>=1){lift=l;break;}}
    if(lift<0){lift=0;const o=new THREE.Vector3(P.x,C.ty+.15,P.z),L=pos.distanceTo(o);pull=Math.max(Math.min(1,.6/L),camOccF(pos,P,C.ty)-.12/L);}}
   /* 上げる・寄せるは、ばね（動き出しも止まりもゆっくり）で。指数で近づけると最初のフレームでいきなり大きく動く */{const w=4.5,sp=(x,v,g)=>{const a=w*w*(g-x)-2*w*v;v+=a*dt;x+=v*dt;return[x,v];};[C.lift,C.liftV]=sp(C.lift||0,C.liftV||0,lift);[C.pull,C.pullV]=sp(C.pull??1,C.pullV||0,pull);C.pull=Math.min(1,Math.max(.1,C.pull));}
   const o=new THREE.Vector3(P.x,C.ty+.15,P.z);pos=o.clone().lerp(pos,C.pull).add(new THREE.Vector3(0,C.lift,0));}
  if(window.retUpd)retUpd();camera.position.copy(pos);controls.target.copy(look);camera.lookAt(look);{const FV=C.fov+((C.fvc||C.fov)-C.fov)*(C.cwE||0);if(Math.abs(camera.fov-FV)>.05){camera.fov=FV;camera.updateProjectionMatrix();}}};
 // UI
 const bar=document.createElement('div');bar.id='camBar';bar.innerHTML=Object.entries(MODES).map(([k,m])=>`<div data-m="${k}"><b>${k}</b>${m.name}</div>`).join('')+'<p id="camDesc"></p>';document.body.appendChild(bar);
 const st=document.createElement('style');st.textContent=`#camBar{position:fixed;left:8px;right:8px;top:calc(8px + env(safe-area-inset-top));z-index:30;display:flex;flex-wrap:wrap;gap:6px}
 #camBar div{flex:1;min-width:0;text-align:center;padding:8px 2px;border-radius:12px;background:rgba(20,22,27,.8);border:1px solid #4a505c;color:#e8eaee;font-size:12px;cursor:pointer;transition:all .2s}
 #camBar div b{display:block;font-size:15px}#camBar div.on{background:#4fb3ff;border-color:#4fb3ff;color:#001526}
 #camBar p{flex-basis:100%;margin:0;font-size:12px;line-height:1.45;color:#e8eaee;background:rgba(0,0,0,.55);border-radius:10px;padding:6px 10px}
 #top{display:none!important}#pstate{top:calc(118px + env(safe-area-inset-top))!important}#wpG{top:calc(170px + env(safe-area-inset-top))!important}`;document.head.appendChild(st);
 const sel=k=>{CAMMODE=k;[...bar.querySelectorAll('div')].forEach(d=>d.classList.toggle('on',d.dataset.m===k));document.getElementById('camDesc').textContent=MODES[k].desc;C.manual=0;};
 bar.querySelectorAll('div').forEach(d=>d.onclick=()=>sel(d.dataset.m));sel('A');bar.style.display='none';
 // reticle at the screen centre while aiming
 const ret=document.createElement('div');ret.id='reticle';ret.innerHTML='<i></i><i></i><i></i><i></i><b></b>';document.body.appendChild(ret);
 const rs=document.createElement('style');rs.textContent='#reticle{position:fixed;left:50%;top:50%;width:34px;height:34px;margin:-17px 0 0 -17px;pointer-events:none;z-index:6;opacity:0;transform:scale(1.6);transition:opacity .2s,transform .25s}#reticle.on{opacity:1;transform:scale(1)}#reticle i{position:absolute;background:#fff;box-shadow:0 0 2px #000,0 0 1px #000}#reticle i:nth-child(1){left:16px;top:0;width:2px;height:10px}#reticle i:nth-child(2){left:16px;bottom:0;width:2px;height:10px}#reticle i:nth-child(3){top:16px;left:0;height:2px;width:10px}#reticle i:nth-child(4){top:16px;right:0;height:2px;width:10px}#reticle b{position:absolute;left:15px;top:15px;width:4px;height:4px;border-radius:50%;background:#ff4d4d;box-shadow:0 0 2px #000}#reticle.fire{transform:scale(1.25)}';document.head.appendChild(rs);
 window.retUpd=()=>{const a=PAD.wp&&(PAD.md==='aim'||PAD.firing)&&curM==='pad'&&PAD.band!=='caturn';ret.classList.toggle('on',!!a);ret.classList.toggle('fire',!!(a&&PAD.firing));};}
