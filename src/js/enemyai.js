// ===================== 敵の見張り 第1弾: 視界と警戒度（2026-12-02 Shuji「1で進めて」） =====================
// 状態: calm（持ち場で立ち、ときどき見回す）→ sus（不審「？」: 立ち止まってそちらを向く）
//     → search（「！」: 最後に見た位置へ歩いて行き、着いたら見回す）→ back（持ち場へ歩いて戻る）
// 視界: 距離 8m・左右 50°・箱や壁で遮られたら見えない。しゃがんでいる相手は見つかる距離が半分
// 警戒度 g（0〜1）: 見えている間、近いほど速く上がる。見えないとゆっくり下がる
window.EAI={on:true};
{
 const RANGE=8,HALF=.87,WALK=1.05,TURN=2.6,R=.17;
 const upSpd=d=>Math.max(.35,1.6-(d/RANGE)*1.3),DOWN=.22;
 // 「？」「！」の札（頭の上に出す）
 const mark=t=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');
  x.font='bold 48px sans-serif';x.textAlign='center';x.textBaseline='middle';
  x.strokeStyle='#000';x.lineWidth=6;x.strokeText(t,32,34);x.fillStyle=t==='！'?'#ff5a4a':'#ffd24a';x.fillText(t,32,34);
  const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),depthTest:false}));sp.scale.setScalar(.34);sp.renderOrder=9;return sp;};
 // 線分が箱で遮られるか（高さも見る。敵の当たり・倒れた敵は除く）
 const blocked=(a,b)=>{const d={x:b.x-a.x,y:b.y-a.y,z:b.z-a.z};
  for(const bx of TPS.boxes){if(bx.enemy||bx.h<.25)continue;let t0=.02,t1=.98,ok=true;
   for(const[a0,a1,oa,da]of[[bx.x0,bx.x1,a.x,d.x],[0,bx.h,a.y,d.y],[bx.z0,bx.z1,a.z,d.z]]){
    if(Math.abs(da)<1e-9){if(oa<a0||oa>a1){ok=false;break;}continue;}
    let u0=(a0-oa)/da,u1=(a1-oa)/da;if(u0>u1)[u0,u1]=[u1,u0];t0=Math.max(t0,u0);t1=Math.min(t1,u1);if(t0>t1){ok=false;break;}}
   if(ok)return true;}
  return false;};
 // 視界: 敵の目から相手の頭と胸へ（どちらかが通れば見えている）
 const canSee=e=>{const eye=e.head.getWorldPosition(new THREE.Vector3());
  const P=TPS.pos,crouch=PAD.st!=='stand';const rng=crouch?RANGE*.5:RANGE;
  const dx=P.x-e.g.position.x,dz=P.z-e.g.position.z;const dist=Math.hypot(dx,dz);
  if(dist>rng)return 0;
  const ang=Math.abs(((a)=>Math.atan2(Math.sin(a),Math.cos(a)))(Math.atan2(dx,dz)-e.g.rotation.y));
  if(ang>HALF)return 0;
  for(const h of(crouch?[.7,.45]:[1.25,.9])){if(!blocked(eye,new THREE.Vector3(P.x,h,P.z)))return dist;}
  return 0;};
 // 箱から押し出す（歩く敵が壁・箱・プレイヤーにめり込まない）
 const pushOut=e=>{const p=e.g.position;
  for(const b of TPS.boxes){if(b===e.col||b.enemy&&b===e.col||b.h<.3)continue;if(b.enemy)continue;
   const cx=Math.max(b.x0,Math.min(p.x,b.x1)),cz=Math.max(b.z0,Math.min(p.z,b.z1));
   let dx=p.x-cx,dz=p.z-cz;const d=Math.hypot(dx,dz);
   if(d<R){if(d<1e-6){dx=1;dz=0;}p.x=cx+dx/(d||1)*R;p.z=cz+dz/(d||1)*R;}}
  const dx=p.x-TPS.pos.x,dz=p.z-TPS.pos.z,d=Math.hypot(dx,dz);
  if(d<.34&&d>1e-6){p.x=TPS.pos.x+dx/d*.34;p.z=TPS.pos.z+dz/d*.34;}};
 const wrapA2=a=>Math.atan2(Math.sin(a),Math.cos(a));
 // 向きを回す（1 秒に TURN まで）。戻り値: 残りの角度
 const face=(e,ty,dt)=>{const d=wrapA2(ty-e.g.rotation.y);const mx=TURN*dt;e.g.rotation.y+=Math.max(-mx,Math.min(mx,d));return Math.abs(d);};
 // 目標へ歩く。着いたら true。歩きの足は単純な左右の踏みかえ
 const walkTo=(e,tx,tz,dt)=>{const p=e.g.position;const dx=tx-p.x,dz=tz-p.z,d=Math.hypot(dx,dz);
  const ty=Math.atan2(dx,dz);const rem=face(e,ty,dt);
  if(d<.25)return true;
  if(rem<1.0){const v=WALK*dt;p.x+=dx/d*Math.min(v,d);p.z+=dz/d*Math.min(v,d);}
  pushOut(e);
  e.col.x0=p.x-.16;e.col.x1=p.x+.16;e.col.z0=p.z-.16;e.col.z1=p.z+.16;
  e.aiT=(e.aiT||0)+dt;const u=e.aiT*3.6,sw=Math.sin(u),lift=Math.max(0,Math.sin(u))*.05,lift2=Math.max(0,-Math.sin(u))*.05;
  poseD3(e,d3Stand(0,0,0,{k:{LF:[.07,.095+lift,.12*sw],RF:[-.07,.095+lift2,-.12*sw],
   LA:[.05+.25*sw,0,.12],RA:[.05-.25*sw,0,-.12]},C:[.06,0,0]}));
  return false;};
 // 立って見回す（calm と search の到着後）: 頭と胸をゆっくり左右へ
 const lookPose=(e,t,wide)=>{const sw=Math.sin(t*(wide?1.1:.5))*(wide?.75:.3);
  poseD3(e,d3Stand(0,0,0,{H:[0,sw,0],C:[0,sw*.3,0]}));};
 const tick=dt=>{if(!EAI.on)return;
  for(const e of TPS.enemies){
   if(e.down||e.st&&e.st!=='stand')continue;/* 倒れた・制圧中などは AI を触らない */
   if(!e.home){e.home={x:e.g.position.x,z:e.g.position.z,ry:e.g.rotation.y};e.ai='calm';e.g2=0;e.aiT=0;
    e.mQ=mark('？');e.mB=mark('！');e.head.add(e.mQ);e.head.add(e.mB);e.mQ.position.y=.42;e.mB.position.y=.42;e.mQ.visible=e.mB.visible=false;}
   const dist=canSee(e);const see=dist>0;
   if(see){e.last={x:TPS.pos.x,z:TPS.pos.z};e.g2=Math.min(1,e.g2+upSpd(dist)*dt);}
   else e.g2=Math.max(0,e.g2-DOWN*dt);
   e.aiT+=dt;
   switch(e.ai){
    case 'calm':
     lookPose(e,e.aiT,false);
     if(e.g2>.2){e.ai='sus';e.aiT=0;}
     break;
    case 'sus':/* 立ち止まってそちらを向く */
     if(e.last)face(e,Math.atan2(e.last.x-e.g.position.x,e.last.z-e.g.position.z),dt);
     poseD3(e,d3Stand(0,0,0,{H:[-.04,0,0]}));
     if(e.g2>=1){e.ai='search';e.aiT=0;}
     else if(e.g2<=0){e.ai='back';e.aiT=0;}
     break;
    case 'search':/* 最後に見た位置へ歩いて確かめる */
     if(see&&e.g2>=1)e.aiT=Math.min(e.aiT,0);/* 見えている間は見回しの時計を進めない */
     if(!e.arrived){if(walkTo(e,e.last.x,e.last.z,dt)){e.arrived=true;e.aiT=0;}}
     else{lookPose(e,e.aiT,true);
      if(see){e.arrived=false;}/* また見えたら新しい位置へ */
      else if(e.aiT>3.2){e.ai='back';e.arrived=false;e.aiT=0;}}
     break;
    case 'back':/* 持ち場へ戻る */
     if(e.g2>.25){e.ai='sus';e.aiT=0;break;}
     if(walkTo(e,e.home.x,e.home.z,dt)){if(face(e,e.home.ry,dt)<.06){e.ai='calm';e.aiT=0;}else poseD3(e,d3Stand(0,0,0));}
     break;}
   e.mQ.visible=e.ai==='sus'||(e.ai==='back'&&e.g2>0);
   e.mB.visible=e.ai==='search';
  }};
 // TPS はこのファイルより後に読み込まれるので、そろってからつなぐ
 const hook=()=>{if(window.TPS&&TPS.updWorld){const _uw=TPS.updWorld;TPS.updWorld=dt=>{_uw(dt);tick(dt);};}else setTimeout(hook,100);};hook();
 EAI.state=i=>{const e=TPS.enemies[i];return e&&e.home?{ai:e.ai,g:+(e.g2||0).toFixed(2),x:+e.g.position.x.toFixed(2),z:+e.g.position.z.toFixed(2)}:null;};
}
