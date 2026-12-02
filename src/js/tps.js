// ===================== TPS sandbox: terrain, world movement, follow camera =====================
{const TPS=window.TPS={pos:new THREE.Vector3(0,0,0),boxes:[]};
 floor.visible=false;ring.visible=false;camera.fov=50;camera.updateProjectionMatrix();
 // ground with a grid
 {const cv=document.createElement('canvas');cv.width=cv.height=256;const g=cv.getContext('2d');g.fillStyle='#3a3f47';g.fillRect(0,0,256,256);
  g.strokeStyle='rgba(255,255,255,.10)';g.lineWidth=3;g.strokeRect(0,0,256,256);g.strokeStyle='rgba(255,255,255,.05)';g.lineWidth=1;for(let i=1;i<4;i++){g.beginPath();g.moveTo(i*64,0);g.lineTo(i*64,256);g.stroke();g.beginPath();g.moveTo(0,i*64);g.lineTo(256,i*64);g.stroke();}
  const tx=new THREE.CanvasTexture(cv);tx.wrapS=tx.wrapT=THREE.RepeatWrapping;tx.repeat.set(30,30);tx.colorSpace=THREE.SRGBColorSpace;tx.anisotropy=8;
  const gnd=new THREE.Mesh(new THREE.PlaneGeometry(60,60),new THREE.MeshStandardMaterial({map:tx,roughness:.95}));gnd.rotation.x=-Math.PI/2;gnd.receiveShadow=true;scene.add(gnd);}
 scene.fog=new THREE.Fog(0x2a2d33,14,34);
 const M={wall:new THREE.MeshStandardMaterial({color:0x6b7280,roughness:.9}),low:new THREE.MeshStandardMaterial({color:0x8a7a62,roughness:.85}),crate:new THREE.MeshStandardMaterial({color:0x9a7b4f,roughness:.8}),pillar:new THREE.MeshStandardMaterial({color:0x58606c,roughness:.9}),dark:new THREE.MeshStandardMaterial({color:0x4b525c,roughness:.9})};
 const box=(x,z,w,d,h,m,ry=0)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),M[m]);b.position.set(x,h/2,z);b.rotation.y=ry;b.castShadow=b.receiveShadow=true;scene.add(b);
  const c=Math.abs(Math.cos(ry)),s=Math.abs(Math.sin(ry));const hw=(w*c+d*s)/2,hd=(w*s+d*c)/2;TPS.boxes.push({x0:x-hw,x1:x+hw,z0:z-hd,z1:z+hd,h});return b;};
 // perimeter
 box(0,20,40,.6,2.2,'wall');box(0,-20,40,.6,2.2,'wall');box(20,0,.6,40,2.2,'wall');box(-20,0,.6,40,2.2,'wall');
 // a corridor of tall walls
 box(3.2,7,.35,8,1.6,'wall');box(-3.2,9,.35,6,1.6,'wall');box(0,12.2,6.7,.35,1.6,'wall');
 // waist-high cover (crouch behind) and knee-high cover (prone behind)
 box(-.6,4.2,2.4,.3,.55,'low');box(1.6,2.6,1.4,.3,.55,'low');box(-6,3,3,.3,.32,'low');box(6.5,-2,.3,3,.55,'low');
 // crates
 box(1.8,9.5,.6,.6,.6,'crate');box(2.3,9.6,.5,.5,1.0,'crate');box(-1.8,6,.6,.6,.6,'crate',.4);box(-7.5,-4,.7,.7,.7,'crate');box(-7,-4.8,.6,.6,1.2,'crate',.3);box(8,6,.7,.7,.7,'crate');
 // pillars
 for(const[x,z]of[[-4,-6],[0,-7],[4,-6],[-10,6],[10,10],[11,-8]])box(x,z,.5,.5,1.8,'pillar');
 // a long low barrier and an L-shaped building
 box(-11,-12,6,.3,.4,'low');box(10,-13,6,.35,1.8,'dark');box(12.85,-10.5,.35,5,1.8,'dark');
 // ---------- 何もしない敵とドア（2026-11-28 Shuji「とりあえず何もしない敵と適当なドアをプロトにいくつか入れて」） ----------
 // 敵: 制圧モーションと同じ 3 頭身の相手役（makeD3）。立っているだけ。ぶつかる（体の幅の当たり）
 TPS.enemies=[];
 for(const[x,z,ry]of[[-2.6,-10,0],[1.6,-12,.4],[4.4,-10,-.5],[-6.5,7.5,Math.PI/2],[7,4,Math.PI],[-12,-6,2.2]]){const d=makeD3();d.g.position.set(x,0,z);d.g.rotation.y=ry;scene.add(d.g);poseD3(d,d3Stand(0,0,0));
  d.g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});TPS.enemies.push(d);const r=.16;TPS.boxes.push({x0:x-r,x1:x+r,z0:z-r,z1:z+r,h:1.0,enemy:1});}
 // ドア: 壁（高さ 1.6）に戸口（幅 .6・高さ 1.4）を開け、閉じたドア（ドアを覗くモーションと同じ寸法）を付ける。閉じている間はぶつかる
 TPS.doors=[];
 const DOORM=new THREE.MeshStandardMaterial({color:0x8a6a48,roughness:.7}),KNOBM=new THREE.MeshStandardMaterial({color:0x999999,metalness:.6,roughness:.4});
 const door=(x,z,ry,lenL,lenR)=>{const c=Math.cos(ry),s=Math.sin(ry);const at=(lx,lz)=>[x+lx*c+lz*s,z-lx*s+lz*c];const W=.6,T=.35;
  {const p=at(-(W/2+lenL/2),0);box(p[0],p[1],lenL,T,1.6,'wall',ry);}{const p=at(W/2+lenR/2,0);box(p[0],p[1],lenR,T,1.6,'wall',ry);}
  const top=new THREE.Mesh(new THREE.BoxGeometry(W,.2,T),M.wall);top.position.set(x,1.5,z);top.rotation.y=ry;top.castShadow=top.receiveShadow=true;scene.add(top);
  // ちょうつがいは右（+x）側、取っ手は左。ドアの板は壁の厚みの真ん中
  const hg=new THREE.Group();const hp=at(W/2,0);hg.position.set(hp[0],0,hp[1]);hg.rotation.y=ry;scene.add(hg);
  const pn=new THREE.Mesh(new THREE.BoxGeometry(W,1.4,.04),DOORM);pn.position.set(-W/2,.7,0);pn.castShadow=pn.receiveShadow=true;hg.add(pn);
  for(const sz of[-1,1]){const k=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,.06,12),KNOBM);k.rotation.x=Math.PI/2;k.position.set(-W+.06,.48,sz*.05);hg.add(k);}
  const hw=Math.abs(c)*W/2+Math.abs(s)*.03,hd=Math.abs(s)*W/2+Math.abs(c)*.03;const col={x0:x-hw,x1:x+hw,z0:z-hd,z1:z+hd,h:1.4,door:1};TPS.boxes.push(col);TPS.doors.push({hinge:hg,col,x,z,ry});};
 // 取っ手の側（ドアの表 = 覗ける側）を広場へ向ける
 door(-2,-16,Math.PI,3,3);door(-14.5,3,-Math.PI/2,3,3);door(14,4,Math.PI/2,2.5,2.5);
 // 隠せる箱（2026-11-28）: 降ろして隠すモーションと同じ木箱（ふた付き、高さ .34）。ぶつかる（低い遮蔽物と同じ扱い）
 const CRM=new THREE.MeshStandardMaterial({color:0x7a5c3a,roughness:.85}),LIDM=new THREE.MeshStandardMaterial({color:0x8a6a48,roughness:.8});TPS.crates=[];
 const crate=(x,z,ry)=>{const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;scene.add(g);const W=1.22,D=.52,H=.34;
  const part=(w,h,d,px,py,pz,m)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);b.position.set(px,py,pz);b.castShadow=b.receiveShadow=true;g.add(b);return b;};
  part(W,.03,D,0,.015,0,CRM);part(W,H,.03,0,H/2,-D/2,CRM);part(W,H,.03,0,H/2,D/2,CRM);part(.03,H,D,-W/2,H/2,0,CRM);part(.03,H,D,W/2,H/2,0,CRM);
  const lid=new THREE.Group();lid.position.set(0,H,D/2);g.add(lid);const lb=new THREE.Mesh(new THREE.BoxGeometry(W+.02,.03,D+.02),LIDM);lb.position.set(0,0,-D/2);lb.castShadow=lb.receiveShadow=true;lid.add(lb);
  const c=Math.abs(Math.cos(ry)),s2=Math.abs(Math.sin(ry));const hw=(W*c+D*s2)/2,hd=(W*s2+D*c)/2;TPS.boxes.push({x0:x-hw,x1:x+hw,z0:z-hd,z1:z+hd,h:H+.03,crate:1});TPS.crates.push({g,lid});};
 crate(-4.5,-12.5,0);crate(8.5,-4,Math.PI/2);crate(-9,9,.3);
 // 撃つ（2026-11-28 Shuji「銃も撃てるように」）: 弾は銃口から銃身の向きへまっすぐ（40m まで）。最初に当たった敵か壁・箱に当たる。
 // 敵に当たると、その敵は後ろへ倒れて仰向けに寝る（もう当たらず、ぶつからない）。当たった所に小さな火花
 const sparks=[];const SPM=new THREE.MeshBasicMaterial({color:0xffd27a,transparent:true});
 const spark=(p,big)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(big?.06:.035,8,6),SPM.clone());m.position.copy(p);scene.add(m);sparks.push({m,t:0});};
 const rayBox=(o,d,b,maxT)=>{let t0=0,t1=maxT;for(const[a0,a1,oa,da]of[[b.x0,b.x1,o.x,d.x],[0,b.h,o.y,d.y],[b.z0,b.z1,o.z,d.z]]){if(Math.abs(da)<1e-9){if(oa<a0||oa>a1)return null;continue;}let u0=(a0-oa)/da,u1=(a1-oa)/da;if(u0>u1)[u0,u1]=[u1,u0];t0=Math.max(t0,u0);t1=Math.min(t1,u1);if(t0>t1)return null;}return t0;};
 const raySph=(o,d,c,r)=>{const v=c.clone().sub(o);const t=v.dot(d);if(t<0)return null;const q=v.lengthSq()-t*t;if(q>r*r)return null;return t-Math.sqrt(r*r-q);};
 TPS.onShot=type=>{const G=GUN[type];if(!G||!G.g.visible)return;G.g.updateMatrixWorld(true);const o=G.g.localToWorld(new THREE.Vector3(...G.muz)),bk=G.g.localToWorld(new THREE.Vector3(G.muz[0],G.muz[1],G.muz[2]-.3));let d=o.clone().sub(bk).normalize();if(TPS.shotDir){const d2=TPS.shotDir(o);if(d2)d=d2;}// 自動エイムで吸い付いているときは的へ（autoaim.js）
  let best=40,hit=null;for(const b of TPS.boxes){if(b.enemy||b.h<.2)continue;const t=rayBox(o,d,b,best);if(t!=null&&t>.02&&t<best){best=t;hit=null;}}
  for(const e of TPS.enemies){if(e.down)continue;e.g.updateMatrixWorld(true);for(const[c,r]of[[e.head.getWorldPosition(new THREE.Vector3()),.17],[e.ch.localToWorld(new THREE.Vector3(0,.08,0)),.13],[e.pel.getWorldPosition(new THREE.Vector3()),.12]]){const t=raySph(o,d,c,r);if(t!=null&&t<best){best=t;hit=e;}}}
  const P=o.clone().addScaledVector(d,best);if(best<40)spark(P,!!hit);
  if(window.SE){const wk=(window.THUMB&&THUMB.dbg.wk)||type;SE.play(wk==='sr'?'shot_sr':wk==='hg'?'shot_hg':'shot_rf');
   if(best<40)SE.play(hit?'hit_enemy':'impact_wall',{pos:P,vol:.9});}
  if(hit){hit.down=1e-6;hit.st='down';hit.col.h=.12;hit.fallYaw=Math.atan2(d.x,d.z);}};
 // 倒れる: 立ち → 0.6 秒で仰向け（撃たれた向きへ倒れる）
 TPS.updWorld=dt=>{for(let i=sparks.length-1;i>=0;i--){const s=sparks[i];s.t+=dt;s.m.material.opacity=Math.max(0,1-s.t/.25);s.m.scale.setScalar(1+s.t*4);if(s.t>.25){scene.remove(s.m);sparks.splice(i,1);}}
  for(const e of TPS.enemies){if(!e.down||e.down>=1)continue;e.down=Math.min(1,e.down+dt/.6);
   if(e.down>=1&&window.SE)SE.play('enemy_down',{pos:e.g.position});/* 倒れ切った瞬間にどさっ */
   const u=e.down*e.down;const ST=d3Stand(0,0,0);
   const LY={P:[0,.11,-.42],R:[-1.52,0,0],C:[0,0,0],H:[.3,.4,0],LF:[.1,.05,.02],RF:[-.12,.05,.05],LK:[0,1,0],RK:[0,1,0],LH:[.3,.05,-.5],RH:[-.32,.05,-.45],LP:[0,1,0],RP:[0,1,0],flat:0};
   poseD3(e,d3Mix(ST,LY,u));}};
 for(const e of TPS.enemies)e.col=TPS.boxes.find(b=>b.enemy&&Math.abs((b.x0+b.x1)/2-e.g.position.x)<1e-6&&Math.abs((b.z0+b.z1)/2-e.g.position.z)<1e-6);
 // shadows follow the character
 Object.assign(key.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:.5,far:20});key.shadow.camera.updateProjectionMatrix();key.shadow.mapSize.set(2048,2048);scene.add(key.target);
 const KO=key.position.clone();
 const R=.17;// body radius for collisions
 TPS.post=(s,dt)=>{TPS.updWorld&&TPS.updWorld(dt);// integrate the ground speed of the current pose into world movement, then resolve collisions
  const a=window.HEADING||0,x0=s.scrollX||0,z0=s.scroll||0;const wx=x0*Math.cos(a)+z0*Math.sin(a),wz=-x0*Math.sin(a)+z0*Math.cos(a);
  const P=TPS.pos;const busy=window.ACT&&ACT.on;// 行動の間は位置を行動の側で決める（当たり判定もしない）（actions.js）
  if(!busy){P.x+=wx*dt;P.z+=wz*dt;
  for(let it=0;it<2;it++)for(const b of TPS.boxes){if(b.h<.2)continue;const cx=Math.max(b.x0,Math.min(P.x,b.x1)),cz=Math.max(b.z0,Math.min(P.z,b.z1));const dx=P.x-cx,dz=P.z-cz,d=Math.hypot(dx,dz);
   if(d<R){if(d>1e-6){P.x=cx+dx/d*R;P.z=cz+dz/d*R;}else{const l=P.x-b.x0,r=b.x1-P.x,n=P.z-b.z0,f=b.z1-P.z,m=Math.min(l,r,n,f);if(m===l)P.x=b.x0-R;else if(m===r)P.x=b.x1+R;else if(m===n)P.z=b.z0-R;else P.z=b.z1+R;}}}
  // しゃがみは上体を前へ倒すので、体の前（頭・持っている銃）にも当たり判定を置く
  if(PAD.sst==='crouch'&&!(window.CA&&CA.on)){const fx=Math.sin(a),fz=Math.cos(a),FO=window.CRFO??.22;for(let it=0;it<2;it++)for(const b of TPS.boxes){if(b.h<.2)continue;const qx=P.x+fx*FO,qz=P.z+fz*FO;
   const cx=Math.max(b.x0,Math.min(qx,b.x1)),cz=Math.max(b.z0,Math.min(qz,b.z1));const dx=qx-cx,dz=qz-cz,d=Math.hypot(dx,dz);if(d<R&&d>1e-6){P.x+=dx/d*(R-d);P.z+=dz/d*(R-d);}}}
  wallPost(P,dt);}// 壁際の位置合わせ（cover.js）
  root.position.x+=P.x;root.position.z+=P.z;
  key.position.set(P.x+KO.x,KO.y,P.z+KO.z);key.target.position.set(P.x,0,P.z);
  // camera follows the body (the user can still orbit by dragging); aiming swings it behind the shoulder
  const tgt=controls.target;const dx=P.x-tgt.x,dz=P.z-tgt.z;const k=1-Math.exp(-dt*10);tgt.x+=dx*k;tgt.z+=dz*k;camera.position.x+=dx*k;camera.position.z+=dz*k;
  const aiming=PAD.wp&&(PAD.md==='aim'||PAD.firing)&&curM==='pad';
  if(aiming&&!window.__camDrag){const off=camera.position.clone().sub(tgt);const sp=new THREE.Spherical().setFromVector3(off);const want=(window.HEADING||0)+Math.PI;let d=want-sp.theta;d=Math.atan2(Math.sin(d),Math.cos(d));sp.theta+=d*(1-Math.exp(-dt*5));
   sp.radius+=((PAD.sst==='prone'?2.8:3.0)-sp.radius)*(1-Math.exp(-dt*4));camera.position.copy(tgt).add(new THREE.Vector3().setFromSpherical(sp));}
  else if(!window.__camDrag){const off=camera.position.clone().sub(tgt);const sp=new THREE.Spherical().setFromVector3(off);sp.radius+=(4.3-sp.radius)*(1-Math.exp(-dt*2.5));camera.position.copy(tgt).add(new THREE.Vector3().setFromSpherical(sp));}};
 camera.position.set(.8,2.0,-4.0);controls.target.set(0,.64,0);controls.maxDistance=7;controls.minDistance=1.2;controls.maxPolarAngle=Math.PI*.49;controls.update();}
