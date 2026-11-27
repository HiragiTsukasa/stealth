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
 // shadows follow the character
 Object.assign(key.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:.5,far:20});key.shadow.camera.updateProjectionMatrix();key.shadow.mapSize.set(2048,2048);scene.add(key.target);
 const KO=key.position.clone();
 const R=.17;// body radius for collisions
 TPS.post=(s,dt)=>{// integrate the ground speed of the current pose into world movement, then resolve collisions
  const a=window.HEADING||0,x0=s.scrollX||0,z0=s.scroll||0;const wx=x0*Math.cos(a)+z0*Math.sin(a),wz=-x0*Math.sin(a)+z0*Math.cos(a);
  const P=TPS.pos;P.x+=wx*dt;P.z+=wz*dt;
  for(let it=0;it<2;it++)for(const b of TPS.boxes){if(b.h<.2)continue;const cx=Math.max(b.x0,Math.min(P.x,b.x1)),cz=Math.max(b.z0,Math.min(P.z,b.z1));const dx=P.x-cx,dz=P.z-cz,d=Math.hypot(dx,dz);
   if(d<R){if(d>1e-6){P.x=cx+dx/d*R;P.z=cz+dz/d*R;}else{const l=P.x-b.x0,r=b.x1-P.x,n=P.z-b.z0,f=b.z1-P.z,m=Math.min(l,r,n,f);if(m===l)P.x=b.x0-R;else if(m===r)P.x=b.x1+R;else if(m===n)P.z=b.z0-R;else P.z=b.z1+R;}}}
  // しゃがみは上体を前へ倒すので、体の前（頭・持っている銃）にも当たり判定を置く
  if(PAD.sst==='crouch'&&!(window.CA&&CA.on)){const fx=Math.sin(a),fz=Math.cos(a),FO=window.CRFO??.22;for(let it=0;it<2;it++)for(const b of TPS.boxes){if(b.h<.2)continue;const qx=P.x+fx*FO,qz=P.z+fz*FO;
   const cx=Math.max(b.x0,Math.min(qx,b.x1)),cz=Math.max(b.z0,Math.min(qz,b.z1));const dx=qx-cx,dz=qz-cz,d=Math.hypot(dx,dz);if(d<R&&d>1e-6){P.x+=dx/d*(R-d);P.z+=dz/d*(R-d);}}}
  wallPost(P,dt);// 壁際の位置合わせ（cover.js）
  root.position.x+=P.x;root.position.z+=P.z;
  key.position.set(P.x+KO.x,KO.y,P.z+KO.z);key.target.position.set(P.x,0,P.z);
  // camera follows the body (the user can still orbit by dragging); aiming swings it behind the shoulder
  const tgt=controls.target;const dx=P.x-tgt.x,dz=P.z-tgt.z;const k=1-Math.exp(-dt*10);tgt.x+=dx*k;tgt.z+=dz*k;camera.position.x+=dx*k;camera.position.z+=dz*k;
  const aiming=PAD.wp&&(PAD.md==='aim'||PAD.firing)&&curM==='pad';
  if(aiming&&!window.__camDrag){const off=camera.position.clone().sub(tgt);const sp=new THREE.Spherical().setFromVector3(off);const want=(window.HEADING||0)+Math.PI;let d=want-sp.theta;d=Math.atan2(Math.sin(d),Math.cos(d));sp.theta+=d*(1-Math.exp(-dt*5));
   sp.radius+=((PAD.sst==='prone'?2.8:3.0)-sp.radius)*(1-Math.exp(-dt*4));camera.position.copy(tgt).add(new THREE.Vector3().setFromSpherical(sp));}
  else if(!window.__camDrag){const off=camera.position.clone().sub(tgt);const sp=new THREE.Spherical().setFromVector3(off);sp.radius+=(4.3-sp.radius)*(1-Math.exp(-dt*2.5));camera.position.copy(tgt).add(new THREE.Vector3().setFromSpherical(sp));}};
 camera.position.set(.8,2.0,-4.0);controls.target.set(0,.64,0);controls.maxDistance=7;controls.minDistance=1.2;controls.maxPolarAngle=Math.PI*.49;controls.update();}
