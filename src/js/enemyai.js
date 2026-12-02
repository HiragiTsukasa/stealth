// ===================== 敵の見張り（一通り）（2026-12-02 Shuji「一通り入れてみて」） =====================
// 状態: calm（持ち場で見回す／巡回ルートを歩く）→ sus（不審「？」: 立ち止まってそちらを向く）
//     → search（「！」: 最後に見た・聞いた位置へ歩いて確かめる）→ combat（「！」: 銃を抜いて撃ってくる）→ back（持ち場へ戻る）
// 視界: 距離 8m・左右 50°・箱や壁で遮られたら見えない。しゃがんでいる相手は見つかる距離が半分
// 警戒度 g2（0〜1）: 見えている間、近いほど速く上がる。見えないとゆっくり下がる。満タンで見えていると戦闘
// 物音: 銃声（14m、壁越しは 8m）と足音（走り 5m・歩き 2.2m・しゃがみ歩き 1m）で気づく
// 死体発見: 倒れた仲間が視界に入ると駆けつけて調べる。以後は警戒が速くなり銃を抜いたまま（alerted）
// 仲間への伝達: 戦闘に入った敵は 12m 以内の仲間を呼ぶ（呼ばれた仲間はこちらの位置へ確かめに来る）
// 被弾: 撃たれると画面が赤くなり、体力が尽きると「見つかってしまった…」→ タップでやり直し
window.EAI={on:true,hp:100};
{
 const RANGE=8,HALF=.87,WALK=1.05,RUN=2.1,TURN=2.6,R=.17,PAUSE=2.4;
 const upSpd=d=>Math.max(.35,1.6-(d/RANGE)*1.3),DOWN=.22;
 // 巡回ルート（敵の並び順で指定。最初の点が持ち場）
 const ROUTES={1:[[1.6,-12],[5.5,-12.5],[5.5,-15.5],[1.0,-15.5]],3:[[-6.5,7.5],[-6,11.5]],5:[[-12,-6],[-9.5,-8.5],[-14,-8]]};
 // 「？」「！」の札（頭の上に出す）
 const mark=t=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');
  x.font='bold 48px sans-serif';x.textAlign='center';x.textBaseline='middle';
  x.strokeStyle='#000';x.lineWidth=6;x.strokeText(t,32,34);x.fillStyle=t==='！'?'#ff5a4a':'#ffd24a';x.fillText(t,32,34);
  const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),depthTest:false}));sp.scale.setScalar(.34);sp.renderOrder=9;return sp;};
 // 敵の拳銃（右手に持たせる小さな形。腕の先＝手の -Y が銃口の向き）
 const mkGun=()=>{const g=new THREE.Group();const m=new THREE.MeshStandardMaterial({color:0x22252b,roughness:.5});
  const bx=(w,h,d,x,y,z)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);b.position.set(x,y,z);b.castShadow=true;g.add(b);};
  bx(.024,.11,.032,0,-.10,.008);bx(.02,.04,.045,0,-.045,.02);
  const mz=new THREE.Object3D();mz.position.set(0,-.155,.008);g.add(mz);g.muz=mz;return g;};
 // 線分が箱で遮られるか（高さも見る。敵の当たり・倒れた敵は除く）
 const blocked=(a,b)=>{const d={x:b.x-a.x,y:b.y-a.y,z:b.z-a.z};
  for(const bx of TPS.boxes){if(bx.enemy||bx.h<.25)continue;let t0=.02,t1=.98,ok=true;
   for(const[a0,a1,oa,da]of[[bx.x0,bx.x1,a.x,d.x],[0,bx.h,a.y,d.y],[bx.z0,bx.z1,a.z,d.z]]){
    if(Math.abs(da)<1e-9){if(oa<a0||oa>a1){ok=false;break;}continue;}
    let u0=(a0-oa)/da,u1=(a1-oa)/da;if(u0>u1)[u0,u1]=[u1,u0];t0=Math.max(t0,u0);t1=Math.min(t1,u1);if(t0>t1){ok=false;break;}}
   if(ok)return true;}
  return false;};
 const wrapA2=a=>Math.atan2(Math.sin(a),Math.cos(a));
 // 視界: 敵の目から相手の頭と胸へ（どちらかが通れば見えている）。alerted は距離 1.25 倍
 const canSee=e=>{const eye=e.head.getWorldPosition(new THREE.Vector3());
  const P=TPS.pos,crouch=PAD.st!=='stand';let rng=crouch?RANGE*.5:RANGE;if(e.alerted)rng*=1.25;
  const dx=P.x-e.g.position.x,dz=P.z-e.g.position.z;const dist=Math.hypot(dx,dz);
  if(dist>rng)return 0;
  const ang=Math.abs(wrapA2(Math.atan2(dx,dz)-e.g.rotation.y));
  if(ang>HALF)return 0;
  for(const h of(crouch?[.7,.45]:[1.25,.9])){if(!blocked(eye,new THREE.Vector3(P.x,h,P.z)))return dist;}
  return 0;};
 // 箱から押し出す（歩く敵が壁・箱・プレイヤーにめり込まない）
 const pushOut=e=>{const p=e.g.position;
  for(const b of TPS.boxes){if(b.enemy||b.h<.3)continue;
   const cx=Math.max(b.x0,Math.min(p.x,b.x1)),cz=Math.max(b.z0,Math.min(p.z,b.z1));
   let dx=p.x-cx,dz=p.z-cz;const d=Math.hypot(dx,dz);
   if(d<R){if(d<1e-6){dx=1;dz=0;}p.x=cx+dx/(d||1)*R;p.z=cz+dz/(d||1)*R;}}
  const dx=p.x-TPS.pos.x,dz=p.z-TPS.pos.z,d=Math.hypot(dx,dz);
  if(d<.34&&d>1e-6){p.x=TPS.pos.x+dx/d*.34;p.z=TPS.pos.z+dz/d*.34;}};
 // 向きを回す（1 秒に TURN×sp まで）。戻り値: 残りの角度
 const face=(e,ty,dt,sp=1)=>{const d=wrapA2(ty-e.g.rotation.y);const mx=TURN*sp*dt;e.g.rotation.y+=Math.max(-mx,Math.min(mx,d));return Math.abs(d);};
 // 目標へ歩く／走る。着いたら true。足の位相は歩き専用の時計 wkT（見回しの時計と混ぜない。2026-12-02 Shuji「足や手を動かさず水平移動しただけ」）
 const walkTo=(e,tx,tz,dt,run)=>{const p=e.g.position;const dx=tx-p.x,dz=tz-p.z,d=Math.hypot(dx,dz);
  const ty=Math.atan2(dx,dz);const rem=face(e,ty,dt,run?1.6:1);
  if(d<.25)return true;
  if(rem<1.0){const v=(run?RUN:WALK)*dt;p.x+=dx/d*Math.min(v,d);p.z+=dz/d*Math.min(v,d);}
  pushOut(e);
  e.col.x0=p.x-.16;e.col.x1=p.x+.16;e.col.z0=p.z-.16;e.col.z1=p.z+.16;
  e.wkT=(e.wkT||0)+dt*(run?11:6.8);
  const sw=Math.sin(e.wkT),st=run?.18:.13,am=run?.55:.3,lf=run?.08:.055;
  poseD3(e,d3Stand(0,0,0,{lean:run?.16:.04,k:{
   LF:[.07,.095+Math.max(0,Math.sin(e.wkT))*lf,st*sw],RF:[-.07,.095+Math.max(0,-Math.sin(e.wkT))*lf,-st*sw],
   LA:[.05+am*sw,0,.12],RA:[.05-am*sw,0,-.12],LE:run?.9:.35,RE:run?.9:.35},C:[.06,0,0]}));
  return false;};
 // 立って見回す（calm と search の到着後）: 頭と胸をゆっくり左右へ
 const lookPose=(e,t,wide)=>{const sw=Math.sin(t*(wide?1.1:.5))*(wide?.75:.3);
  poseD3(e,d3Stand(0,0,0,{H:[0,sw,0],C:[0,sw*.3,0]}));};
 // 両手で拳銃を前へ構える
 const aimPose=e=>poseD3(e,d3Stand(0,0,0,{lean:.06,H:[.02,0,0],k:{RH:[-.05,.68,.30],LH:[.03,.66,.29],RP:[-.5,-.2,-.8],LP:[.5,-.3,-.8]}}));
 // ---------- 被弾とやり直しの画面 ----------
 let vg=null,ov=null,dmgF=0,regenT=9;
 const mkUI=()=>{vg=document.createElement('div');vg.id='eaiVg';
  vg.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:25;box-shadow:inset 0 0 90px 30px rgba(205,25,25,.85);opacity:0';
  document.body.appendChild(vg);
  ov=document.createElement('div');ov.id='eaiOver';
  ov.style.cssText='position:fixed;inset:0;z-index:41;background:rgba(8,6,8,.78);display:none;align-items:center;justify-content:center;flex-direction:column;gap:22px;color:#eee;font-family:-apple-system,"Hiragino Sans",sans-serif;opacity:0;transition:opacity .7s';
  ov.innerHTML='<div style="font-size:21px;letter-spacing:.12em">見つかってしまった…</div><div id="eaiRetry" style="border:1px solid #888;border-radius:22px;padding:10px 34px;font-size:16px">もう一度</div>';
  document.body.appendChild(ov);
  ov.addEventListener('pointerdown',ev=>{ev.stopPropagation();reset();},true);};
 const hurt=d=>{if(EAI.dead)return;EAI.hp=Math.max(0,EAI.hp-d);dmgF=1;regenT=0;window.SE&&SE.play('hurt');
  if(EAI.hp<=0){EAI.dead=true;window.SE&&SE.play('dead');ov.style.display='flex';requestAnimationFrame(()=>ov.style.opacity=1);}};
 const reset=()=>{window.SE&&SE.play('retry');EAI.hp=100;EAI.dead=false;dmgF=0;regenT=9;ov.style.opacity=0;setTimeout(()=>ov.style.display='none',700);
  TPS.pos.set(0,0,0);window.__tp=1;
  for(const e of TPS.enemies){if(!e.home||e.down)continue;
   e.g.position.set(e.home.x,0,e.home.z);e.g.rotation.y=e.home.ry;e.ai='calm';e.g2=0;e.aiT=0;e.wi=0;e.wait=0;e.lostT=0;e.last=null;e.alerted=false;e.arrived=false;
   e.col.x0=e.home.x-.16;e.col.x1=e.home.x+.16;e.col.z0=e.home.z-.16;e.col.z1=e.home.z+.16;poseD3(e,d3Stand(0,0,0));}};
 EAI.reset=reset;
 // ---------- 敵の射撃（曳光・発砲炎・命中判定） ----------
 const FX=[];const scn=()=>TPS.enemies[0].g.parent;
 const tracer=(a,b)=>{const g=new THREE.BufferGeometry().setFromPoints([a,b]);
  const l=new THREE.Line(g,new THREE.LineBasicMaterial({color:0xffe08a,transparent:true,opacity:.9}));scn().add(l);FX.push({m:l,t:0,life:.1});};
 const flash=p=>{const m=new THREE.Mesh(new THREE.SphereGeometry(.05,8,6),new THREE.MeshBasicMaterial({color:0xffd27a,transparent:true}));m.position.copy(p);scn().add(m);FX.push({m,t:0,life:.08});};
 const shoot=(e,dist)=>{const mz=e.gun.muz.getWorldPosition(new THREE.Vector3());flash(mz);window.SE&&SE.play('shot_hg',{pos:mz,vol:.9});
  const crouch=PAD.st!=='stand';const tgt=new THREE.Vector3(TPS.pos.x,crouch?.5:.85,TPS.pos.z);
  let p=Math.max(.12,Math.min(.75,.8-dist*.07));if(crouch)p*=.75;if(EAI._pspd>1.2)p*=.65;
  if(Math.random()<p){tracer(mz,tgt);hurt(11+Math.random()*5);}
  else{const a=Math.random()*Math.PI*2,r=.25+dist*.05;tgt.x+=Math.cos(a)*r;tgt.y+=Math.random()*.4-.1;tgt.z+=Math.sin(a)*r;tracer(mz,tgt);}};
 // 戦闘に入った敵が 12m 以内の仲間を呼ぶ
 const shout=from=>{for(const o of TPS.enemies){if(o===from||o.down||!o.home||o.st&&o.st!=='stand')continue;
  if(Math.hypot(o.g.position.x-from.g.position.x,o.g.position.z-from.g.position.z)>12)continue;
  o.g2=Math.max(o.g2,.95);o.last={x:TPS.pos.x,z:TPS.pos.z};o.alerted=true;
  if(o.ai==='calm'||o.ai==='back'){o.ai='sus';o.aiT=0;}}};
 // 銃声（プレイヤーが撃ったとき）: 14m、壁越しは 8m
 const noise=()=>{const P=TPS.pos;
  for(const e of TPS.enemies){if(e.down||!e.home||e.st&&e.st!=='stand')continue;
   const d=Math.hypot(P.x-e.g.position.x,P.z-e.g.position.z);
   const eye=e.head.getWorldPosition(new THREE.Vector3());
   const rad=blocked(eye,new THREE.Vector3(P.x,1.0,P.z))?8:14;
   if(d<rad){e.g2=Math.max(e.g2,.85);e.last={x:P.x,z:P.z};
    if(e.ai!=='combat'){e.ai='search';e.arrived=false;e.aiT=0;}}}};/* 銃声は音のした場所まで確かめに来る */
 let pp=null;
 const tick=dt=>{
  // 曳光・発砲炎のあと片付け（切っていても消えるように）
  for(let i=FX.length-1;i>=0;i--){const f=FX[i];f.t+=dt;f.m.material.opacity=Math.max(0,1-f.t/f.life);if(f.t>f.life){f.m.parent&&f.m.parent.remove(f.m);FX.splice(i,1);}}
  if(!EAI.on)return;
  const P=TPS.pos;
  // プレイヤーの足音の大きさ（移動の速さから）
  EAI._pspd=pp?Math.hypot(P.x-pp.x,P.z-pp.z)/Math.max(dt,1e-4):0;pp={x:P.x,z:P.z};
  // 体力の回復と赤い画面
  regenT+=dt;if(regenT>4&&EAI.hp<100&&!EAI.dead)EAI.hp=Math.min(100,EAI.hp+6*dt);
  dmgF=Math.max(0,dmgF-dt*1.6);if(vg)vg.style.opacity=Math.min(1,dmgF*.75+(1-EAI.hp/100)*.4).toFixed(2);
  if(EAI.dead)return;// やられたら敵も止める（タップでやり直し）
  const crouch=PAD.st!=='stand';
  const stepRad=EAI._pspd>2.2?5:(EAI._pspd>.4?(crouch?1.0:2.2):0);
  for(const e of TPS.enemies){
   if(e.down||e.st&&e.st!=='stand'){if(e.home){e.mQ.visible=e.mB.visible=false;}continue;}/* 倒れた・制圧中などは AI を触らない */
   if(!e.home){const i=TPS.enemies.indexOf(e);e.route=ROUTES[i]&&ROUTES[i].map(p=>({x:p[0],z:p[1]}));
    e.home={x:e.g.position.x,z:e.g.position.z,ry:e.g.rotation.y};e.ai='calm';e.g2=0;e.aiT=0;e.wi=0;e.wait=0;e.lostT=0;e.bT=0;e.found=new Set();
    e.gun=mkGun();e.hR.add(e.gun);e.gun.visible=false;
    e.mQ=mark('？');e.mB=mark('！');e.head.add(e.mQ);e.head.add(e.mB);e.mQ.position.y=.42;e.mB.position.y=.42;e.mQ.visible=e.mB.visible=false;}
   const dist=canSee(e);const see=dist>0;
   if(see){e.last={x:P.x,z:P.z};e.g2=Math.min(1,e.g2+upSpd(dist)*(e.alerted?1.7:1)*dt);}
   else if(e.ai!=='combat')e.g2=Math.max(0,e.g2-(e.alerted?.12:DOWN)*dt);
   // 足音（近くで動かれると少しずつ気づく）
   if(!see&&stepRad>0&&e.ai!=='combat'){const d2=Math.hypot(P.x-e.g.position.x,P.z-e.g.position.z);
    if(d2<stepRad){e.g2=Math.min(1,e.g2+.6*dt);e.last={x:P.x,z:P.z};}}
   // 倒れた仲間を見つける（0.3 秒ごと）
   e.bT+=dt;if(e.bT>.3){e.bT=0;const eye=e.head.getWorldPosition(new THREE.Vector3());
    for(const b of TPS.enemies){if(b===e||!b.down||b.down<1||e.found.has(b))continue;
     const bp=b.g.position;const dx=bp.x-e.g.position.x,dz=bp.z-e.g.position.z,d=Math.hypot(dx,dz);
     if(d>RANGE||Math.abs(wrapA2(Math.atan2(dx,dz)-e.g.rotation.y))>HALF)continue;
     if(blocked(eye,new THREE.Vector3(bp.x,.15,bp.z)))continue;
     e.found.add(b);e.g2=1;e.last={x:bp.x,z:bp.z};e.alerted=true;
     if(e.ai!=='combat'){e.ai='search';e.arrived=false;e.aiT=0;}break;}}
   // 見えていて警戒度が満タンなら戦闘へ
   if(see&&e.g2>=1&&e.ai!=='combat'){e.ai='combat';e.aiT=0;e.lostT=0;e.fireT=.7;e.alerted=true;shout(e);window.SE&&SE.play('spot',{pos:e.g.position});}
   e.aiT+=dt;
   switch(e.ai){
    case 'calm':
     if(e.route){/* 巡回: 点から点へ歩き、着いたら少し見回す */
      if(e.wait>0){e.wait-=dt;lookPose(e,e.aiT,false);}
      else{const wp=e.route[e.wi];if(walkTo(e,wp.x,wp.z,dt,false)){e.wait=PAUSE;e.wi=(e.wi+1)%e.route.length;}}}
     else lookPose(e,e.aiT,false);
     if(e.g2>.2){e.ai='sus';e.aiT=0;window.SE&&SE.play('sus_q',{pos:e.g.position});}
     break;
    case 'sus':/* 立ち止まってそちらを向く */
     if(e.last)face(e,Math.atan2(e.last.x-e.g.position.x,e.last.z-e.g.position.z),dt);
     poseD3(e,d3Stand(0,0,0,{H:[-.04,0,0]}));
     if(e.g2>=1){e.ai='search';e.arrived=false;e.aiT=0;window.SE&&SE.play('spot',{pos:e.g.position,vol:.8});}
     else if(e.g2<=0){e.ai='back';e.aiT=0;}
     break;
    case 'search':/* 最後に見た・聞いた位置へ走って確かめる */
     if(!e.arrived){if(walkTo(e,e.last.x,e.last.z,dt,e.g2>=.9)){e.arrived=true;e.aiT=0;}}
     else{lookPose(e,e.aiT,true);
      if(see){e.arrived=false;}/* また見えたら新しい位置へ */
      else if(e.aiT>3.2){e.ai='back';e.arrived=false;e.aiT=0;}}
     break;
    case 'combat':{/* 銃を抜いて撃ってくる。遠ければ走って詰める */
     const dx=P.x-e.g.position.x,dz=P.z-e.g.position.z,d=Math.hypot(dx,dz);
     if(see){e.lostT=0;e.g2=1;}else e.lostT+=dt;
     if(e.lostT>2){e.ai='search';e.arrived=false;e.aiT=0;break;}
     if(see&&d>6.8){walkTo(e,P.x,P.z,dt,true);e.fireT=Math.max(e.fireT,.5);}
     else{const rem=face(e,Math.atan2(dx,dz),dt,2.2);aimPose(e);
      e.fireT-=dt;
      if(e.fireT<=0&&see&&rem<.18){shoot(e,d);e.fireT=1.4+Math.random()*.5;}}
     break;}
    case 'back':/* 持ち場へ戻る */
     if(e.g2>.25){e.ai='sus';e.aiT=0;break;}
     if(walkTo(e,e.home.x,e.home.z,dt,false)){if(face(e,e.home.ry,dt)<.06){e.ai='calm';e.wi=0;e.wait=0;e.aiT=0;}else poseD3(e,d3Stand(0,0,0));}
     break;}
   e.mQ.visible=e.ai==='sus'||(e.ai==='back'&&e.g2>0);
   e.mQ.material.opacity=.45+.55*e.g2;
   e.mB.visible=e.ai==='search'||e.ai==='combat';
   e.gun.visible=e.ai==='combat'||!!e.alerted;
  }};
 // TPS はこのファイルより後に読み込まれるので、そろってからつなぐ
 const hook=()=>{if(window.TPS&&TPS.updWorld){mkUI();
   const _uw=TPS.updWorld;TPS.updWorld=dt=>{_uw(dt);tick(dt);};
   const _os=TPS.onShot;TPS.onShot=t=>{_os(t);if(EAI.on)noise();};}
  else setTimeout(hook,100);};hook();
 EAI.state=i=>{const e=TPS.enemies[i];return e&&e.home?{ai:e.ai,g:+(e.g2||0).toFixed(2),x:+e.g.position.x.toFixed(2),z:+e.g.position.z.toFixed(2),al:!!e.alerted}:null;};
}
