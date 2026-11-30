// のぞいたとき目の前に出す銃（拳銃・小銃）。build_review_trigger.py が review-ads.html に埋め込む
// カメラの座標で作る（前＝-z、上＝+y、x＝右）。照準の線は y 0（照門の切り欠きの底・照星の上・ドットサイトの窓の真ん中）
// よその FPS のやり方: 照準器は実物より少し大きく・はっきり、手は親指をそろえて前へ（拳銃）、左手で前の覆いを握り親指を上へ（小銃）、
//   スーツの袖口から白いシャツの袖をのぞかせる、撃つと銃口が跳ね上がり拳銃はスライドが下がって戻る
const makeVM=(THREE,skin,suitM)=>{
 const V=THREE.Vector3;
 const std=(c,m,r,e)=>new THREE.MeshStandardMaterial({color:c,metalness:m,roughness:r,emissive:e});
 // 照らす向きで真っ黒にならないよう、どの色にも少し自分の明るさ（emissive）を足す
 const M={slide:std(0x3a3d43,.3,.4,0x111215),frame:std(0x2a2b30,0,.75,0x0c0c0e),sight:std(0x1d1e22,.15,.6,0x08080a),edge:std(0x575b62,.4,.35,0x16171a),
  rail:std(0x2a2c31,.1,.78,0x0c0d0f),slot:std(0x17181b,0,.9,0x070708),rubber:std(0x18191b,0,.9,0x060607),
  dot:new THREE.MeshBasicMaterial({color:0xf0f0e8}),trit:new THREE.MeshBasicMaterial({color:0x9dff70}),cuff:std(0xe9e9e4,0,.85,0x262626)};
 const add=(g,m)=>{g.add(m);return m;};
 // 角を丸めた四角を z0〜z1 に押し出す（中心 x,y）
 const rbox=(g,w,h,z0,z1,r,mat,x=0,y=0,bev=.0007)=>{const s=new THREE.Shape(),a=w/2,b=h/2;r=Math.max(bev,Math.min(r,a*.95,b*.95));
  s.moveTo(-a+r,-b);s.lineTo(a-r,-b);s.quadraticCurveTo(a,-b,a,-b+r);s.lineTo(a,b-r);s.quadraticCurveTo(a,b,a-r,b);s.lineTo(-a+r,b);s.quadraticCurveTo(-a,b,-a,b-r);s.lineTo(-a,-b+r);s.quadraticCurveTo(-a,-b,-a+r,-b);
  const d=Math.abs(z1-z0);const geo=new THREE.ExtrudeGeometry(s,{depth:Math.max(.0001,d-2*bev),bevelEnabled:true,bevelThickness:bev,bevelSize:bev*.7,bevelSegments:2,curveSegments:5});
  const m=new THREE.Mesh(geo,mat);m.position.set(x,y,Math.min(z0,z1)+bev);return add(g,m);};
 // 点を結んだ形を z0〜z1 に押し出す
 const pshape=(g,pts,z0,z1,mat,bev=.0004)=>{const s=new THREE.Shape();pts.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));
  const geo=new THREE.ExtrudeGeometry(s,{depth:Math.abs(z1-z0)-2*bev,bevelEnabled:bev>0,bevelThickness:bev,bevelSize:bev*.7,bevelSegments:1});const m=new THREE.Mesh(geo,mat);m.position.z=Math.min(z0,z1)+bev;return add(g,m);};
 const box=(g,w,h,d,mat,x,y,z)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);return add(g,m);};
 const disc=(g,r,mat,x,y,z)=>{const m=new THREE.Mesh(new THREE.CircleGeometry(r,20),mat);m.position.set(x,y,z);return add(g,m);};
 // 2 点を結ぶ丸い棒（指・手首）
 const cap=(g,a,b,r,mat=skin)=>{const A=new V(...a),Bv=new V(...b),d=Bv.clone().sub(A);const m=new THREE.Mesh(new THREE.CapsuleGeometry(r,d.length(),6,12),mat);m.position.copy(A).addScaledVector(d,.5);m.quaternion.setFromUnitVectors(new V(0,1,0),d.normalize());return add(g,m);};
 // 楕円の玉（手のひら）
 const ell=(g,p,rad,rx=0,ry=0,rz=0,mat=skin)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(1,20,14),mat);m.position.set(...p);m.scale.set(...rad);m.rotation.set(rx,ry,rz);return add(g,m);};
 // 手首から先の腕: 白いシャツの袖口・スーツの袖
 const arm=(g,a,dir,len=.45)=>{const d=new V(...dir).normalize(),A=new V(...a);
  const c=new THREE.Mesh(new THREE.CylinderGeometry(.0235,.0245,.022,16),M.cuff);c.position.copy(A).addScaledVector(d,.012);c.quaternion.setFromUnitVectors(new V(0,1,0),d);g.add(c);
  const s=new THREE.Mesh(new THREE.CylinderGeometry(.031,.036,len,16),suitM);s.position.copy(A).addScaledVector(d,.028+len/2);s.quaternion.setFromUnitVectors(new V(0,1,0),d);g.add(s);};

 // ================= 拳銃（3 ドットのアイアンサイト） =================
 // 照門（後ろの照準）は目から 30cm、照星（前）は 47cm。照門の上と照星の上を y 0 にそろえ（照星が切り欠きにちょうど収まる）、白い点 3 つが横一列に並ぶ
 const VH=new THREE.Group(),PH=new THREE.Group(),H=new THREE.Group(),SL=new THREE.Group();
 PH.position.set(0,-.10,-.31);H.position.set(0,.10,.31);VH.add(PH);PH.add(H);H.add(SL);/* PH: 撃ったとき跳ね上がる支点（握りのあたり） */
 {const zr=-.30,zf=-.485,yT=-.0085,sh=.029;
  // スライド（上の動く部分）
  rbox(SL,.0255,sh,zr,zf,.0035,M.slide,0,yT-sh/2);
  // 左右の滑り止めの溝（後ろと前）
  for(const s of[-1,1]){for(let i=0;i<7;i++)box(SL,.0005,.019,.0016,M.sight,s*.01285,yT-.0165,zr-.006-i*.0036);for(let i=0;i<5;i++)box(SL,.0005,.017,.0014,M.sight,s*.01285,yT-.0175,zf+.012+i*.0034);}
  // 後ろの面の板・上の排莢口（右寄りの少し暗い所）と銃身の端
  rbox(SL,.011,.012,zr+.0002,zr+.0010,.0015,M.edge,0,yT-.0185,.0002);
  box(SL,.011,.0006,.042,M.sight,.0035,yT+.0002,-.353);box(SL,.0095,.0007,.004,M.edge,.0035,yT+.0003,-.334);
  // 照門: 台形の台＋四角い切り欠き（幅 5.8mm・深さ 4mm）＋白い点 2 つ
  pshape(SL,[[-.0108,yT-.001],[.0108,yT-.001],[.0096,0],[.0029,0],[.0029,-.004],[-.0029,-.004],[-.0029,0],[-.0096,0]],zr-.0095,zr+.0003,M.sight);
  disc(SL,.00125,M.dot,-.0062,-.0025,zr+.0005);disc(SL,.00125,M.dot,.0062,-.0025,zr+.0005);
  // 照星: 細い柱（幅 3.6mm）、白い輪の中に緑に光る点（暗い所でも見える夜光）
  const zs=-.471;pshape(SL,[[-.002,yT-.001],[.002,yT-.001],[.0018,0],[-.0018,0]],zs-.007,zs,M.sight,.0002);
  disc(SL,.0014,M.dot,0,-.0039,zs+.0002);disc(SL,.00078,M.trit,0,-.0039,zs+.0003);
  // 下の枠（樹脂）・引き金の囲い
  rbox(H,.023,.0135,-.305,-.47,.003,M.frame,0,yT-sh-.0066);
  box(H,.006,.0035,.05,M.frame,0,-.066,-.362);box(H,.006,.02,.0035,M.frame,0,-.057,-.388);
  // 握り（少し後ろへ傾く）・上の張り出し・弾倉の底
  {const gp=new THREE.Group();gp.position.set(0,-.05,-.322);gp.rotation.x=-.33;H.add(gp);
   const s=new THREE.Shape(),a=.0145,b=.024,r=.008;s.moveTo(-a+r,-b);s.lineTo(a-r,-b);s.quadraticCurveTo(a,-b,a,-b+r);s.lineTo(a,b-r);s.quadraticCurveTo(a,b,a-r,b);s.lineTo(-a+r,b);s.quadraticCurveTo(-a,b,-a,b-r);s.lineTo(-a,-b+r);s.quadraticCurveTo(-a,-b,-a+r,-b);
   const geo=new THREE.ExtrudeGeometry(s,{depth:.083,bevelEnabled:false,curveSegments:5});geo.rotateX(-Math.PI/2);geo.translate(0,-.083,0);gp.add(new THREE.Mesh(geo,M.frame));
   rbox(gp,.022,.007,.016,.03,.003,M.frame,0,-.003);rbox(gp,.031,.006,-.026,.026,.002,M.sight,0,-.085);}
  // 右手: 握りの右と後ろを包む（手の甲・親指の付け根）。人差し指は引き金の囲いの横、残りの指は前へ回す
  ell(H,[.006,-.09,-.29],[.02,.04,.022],-.33,.25);
  cap(H,[.016,-.056,-.333],[.006,-.058,-.36],.0068);
  for(const y of[-.073,-.091,-.109])cap(H,[.02,y,-.334+(y+.073)*.33],[-.012,y,-.348+(y+.073)*.33],.0085);
  // 右の親指: 握りの後ろから左へ回り、枠の左を前へ
  cap(H,[.001,-.052,-.297],[-.019,-.044,-.334],.0072);cap(H,[-.019,-.044,-.334],[-.0195,-.042,-.364],.0066);
  // 左手: 握りの左の空いた所に手のひら、指は右手の指の上から前を包む、親指は右の親指の下で前へ
  ell(H,[-.012,-.094,-.298],[.014,.036,.024],-.33,-.35);
  for(const y of[-.069,-.086,-.103,-.119])cap(H,[-.021,y,-.35+(y+.069)*.33],[.026,y,-.337+(y+.069)*.33],.0088);
  cap(H,[-.027,-.064,-.315],[-.0215,-.0545,-.352],.0074);cap(H,[-.0215,-.0545,-.352],[-.0205,-.053,-.385],.0068);
  // 手首から先
  cap(H,[.022,-.105,-.292],[.045,-.16,-.22],.021);arm(H,[.045,-.16,-.22],[.3,-.55,1]);
  cap(H,[-.026,-.11,-.302],[-.052,-.165,-.232],.02);arm(H,[-.052,-.165,-.232],[-.36,-.55,1]);
 }
 // ================= 小銃（四角いホロサイト型のドットサイト） =================
 // 照準器の後ろの窓は目から 23.5cm。下 1/3 で前の照準の柱が窓の下の方に見える高さ（台を高くする）
 const VR=new THREE.Group();
 const yR=-.045;/* レールの上面 */
 {const zr=-.235,zf=-.287,W=.030,Hh=.023,yB=-Hh/2;
  // 窓のガラス: 縁に向かって青み、斜めに光の映り込み
  const cv=document.createElement('canvas');cv.width=cv.height=128;const c=cv.getContext('2d');const gr=c.createRadialGradient(64,64,24,64,64,92);gr.addColorStop(0,'rgba(150,200,255,0.02)');gr.addColorStop(1,'rgba(80,130,220,0.30)');c.fillStyle=gr;c.fillRect(0,0,128,128);
  const lg=c.createLinearGradient(0,0,128,128);lg.addColorStop(.22,'rgba(255,255,255,0)');lg.addColorStop(.3,'rgba(255,255,255,0.13)');lg.addColorStop(.36,'rgba(255,255,255,0)');lg.addColorStop(.42,'rgba(255,255,255,0.06)');lg.addColorStop(.46,'rgba(255,255,255,0)');c.fillStyle=lg;c.fillRect(0,0,128,128);
  const gm=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv),transparent:true,depthWrite:false});
  const fm=new THREE.MeshBasicMaterial({color:0x9fc4ff,transparent:true,opacity:.06,depthWrite:false});
  // 窓の下の本体（電池の箱）・後ろのボタン 2 つ・右の調整つまみ
  rbox(VR,.040,.0135,zr+.013,zf-.012,.003,M.sight,0,yB-.0135/2);
  for(const x of[-.0075,.0055]){rbox(VR,.0085,.0062,zr+.0128,zr+.0152,.0022,M.rubber,x,yB-.0068,.0005);}
  {const k=new THREE.Mesh(new THREE.CylinderGeometry(.0042,.0042,.004,14),M.edge);k.rotation.z=Math.PI/2;k.position.set(.0215,yB-.007,-.27);VR.add(k);}
  // 窓の囲い（左右の柱・上の屋根）。前と後ろの縁は少し明るく
  for(const s of[-1,1])rbox(VR,.0065,Hh+.006,zr+.007,zf-.006,.002,M.sight,s*(W/2+.00325),.003-.0001);
  rbox(VR,W+.013,.0058,zr+.007,zf-.006,.0026,M.sight,0,Hh/2+.0029);
  for(const z of[zr+.0068,zf-.0058]){box(VR,W+.004,.0012,.0012,M.edge,0,Hh/2+.0006,z);box(VR,.0012,Hh,.0012,M.edge,-W/2-.0006,0,z);box(VR,.0012,Hh,.0012,M.edge,W/2+.0006,0,z);}
  // ガラス
  {const m=new THREE.Mesh(new THREE.PlaneGeometry(W,Hh),gm);m.position.set(0,0,zr);m.renderOrder=3;VR.add(m);}
  {const m=new THREE.Mesh(new THREE.PlaneGeometry(W,Hh),fm);m.position.set(0,0,zf);m.renderOrder=2;VR.add(m);}
  // 台（高さを上げて下 1/3 にそろえる）と、すぐ外せる留め具のレバー（右）
  rbox(VR,.030,yB-.0135-yR,zr+.004,zf-.008,.003,M.rail,0,(yB-.0135+yR)/2);
  {const q=rbox(VR,.0045,.012,zr-.004,zr-.034,.0018,M.edge,.0175,yR+.007);q.rotation.z=-.08;}
  // 赤い点: 10m 先に浮かぶ点と、にじむ光（窓の外では見えない）
  const dotT=(()=>{const cv2=document.createElement('canvas');cv2.width=cv2.height=64;const c2=cv2.getContext('2d');const g2=c2.createRadialGradient(32,32,0,32,32,32);g2.addColorStop(0,'rgba(255,120,100,1)');g2.addColorStop(.14,'rgba(255,40,30,1)');g2.addColorStop(.3,'rgba(255,30,20,0.35)');g2.addColorStop(1,'rgba(255,0,0,0)');c2.fillStyle=g2;c2.fillRect(0,0,64,64);return new THREE.CanvasTexture(cv2);})();
  const dm=new THREE.MeshBasicMaterial({map:dotT,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
   // 窓の内側だけに映す（10m 先の点を、目から窓までの距離に縮めて形を切る）
  });
  const dot=new THREE.Mesh(new THREE.PlaneGeometry(.06,.06),dm);dot.position.set(0,0,zr-.001);dot.scale.setScalar(-(zr-.001)/10);dot.renderOrder=4;VR.add(dot);
  VR.userData.dot=dot;
 }
 // レール（溝）・上の本体・後ろの引き手・前の覆い（八角）・前の照準（窓の下の方に柱の先が見える）
 {rbox(VR,.0212,.0045,-.10,-.80,.0012,M.slot,0,yR-.0038);for(let z=-.105;z>-.80;z-=.01)rbox(VR,.0212,.0016,z,z-.0048,.0004,M.rail,0,yR-.0008,.0003);
  rbox(VR,.030,.03,-.095,-.42,.004,M.rail,0,yR-.021);
  box(VR,.036,.0055,.008,M.rail,0,yR-.004,-.096);box(VR,.009,.006,.02,M.rail,0,yR-.004,-.106);
  {const hg=new THREE.Mesh(new THREE.CylinderGeometry(.026,.026,.38,8),M.frame);hg.rotation.x=Math.PI/2;hg.rotation.y=Math.PI/8;hg.position.set(0,yR-.024,-.61);VR.add(hg);
   for(const s of[-1,1])for(let i=0;i<5;i++)rbox(VR,.001,.0045,-.45-i*.06,-.48-i*.06,.002,M.slot,s*.0242,yR-.024,.0003);}
  // 前の照準（たためる照準を立てた形）: 土台・左右の守り・真ん中の柱。柱の先は y -.025
  const zs=-.78;rbox(VR,.022,.007,zs+.012,zs-.012,.002,M.rail,0,yR+.0035);
  for(const s of[-1,1])pshape(VR,[[s*.011,yR+.006],[s*.0045,yR+.006],[s*.0045,-.0235],[s*.0075,-.0235]],zs-.003,zs+.003,M.sight,.0003);
  pshape(VR,[[-.0013,yR+.006],[.0013,yR+.006],[.0009,-.025],[-.0009,-.025]],zs-.0025,zs+.0025,M.sight,.0002);
 }
 // 左手: 前の覆いを下から握り、親指を上の左へ（よくある握り方）。右手は握り（画面の外）。腕と袖
 ell(VR,[-.03,-.088,-.47],[.016,.026,.042],.1,0,-.35);
 for(let i=0;i<4;i++){const z=-.445-i*.018;cap(VR,[-.03,-.1,z],[.006,-.103,z],.0082);cap(VR,[.006,-.103,z],[.024,-.085,z+.002],.0076);}
 cap(VR,[-.036,-.068,-.445],[-.025,-.053,-.505],.0078);cap(VR,[-.025,-.053,-.505],[-.018,-.049,-.535],.0072);
 cap(VR,[-.035,-.108,-.43],[-.07,-.165,-.35],.022);arm(VR,[-.07,-.165,-.35],[-.4,-.6,1],.5);
 ell(VR,[.012,-.16,-.165],[.02,.034,.04],.4);arm(VR,[.03,-.19,-.13],[.4,-.7,1],.4);
 // 撃ったとき: 跳ね上がる・後ろへ下がる（拳銃はスライドが下がって戻る）。k=1 で撃った瞬間、0 へ減っていく
 const upd=(wk,e,kick)=>{const v=wk==='hg'?VH:wk==='rf'?VR:null;VH.visible=VR.visible=false;if(!v||e<=.001)return;v.visible=true;
  const k=kick*kick;
  v.position.set(0,-(1-e)*.16,-(1-e)*.04+k*(wk==='hg'?.022:.016));v.rotation.set(-(1-e)*.35,0,0);
  if(wk==='hg'){PH.rotation.x=k*.16;const p=1-kick;SL.position.z=kick>0?.02*(p<.12?p/.12:Math.max(0,1-(p-.12)/.4)):0;}
  else VR.rotation.x+=k*.035;};
 return {VH,VR,upd};
};
