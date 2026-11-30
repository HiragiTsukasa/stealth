// 手に持つ銃（拳銃・小銃。照準器付き）と のぞいたときの手。ゲームでは build_pp.py が thumb.js の前に入れる（review-ads・review-hands にも埋め込む）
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
 const ARMS=[];/* 袖口と袖（手に持っている銃に付けるときは、キャラの腕があるので隠す） */
 const arm=(g,a,dir,len=.45)=>{const d=new V(...dir).normalize(),A=new V(...a);
  const c=new THREE.Mesh(new THREE.CylinderGeometry(.0235,.0245,.022,16),M.cuff);c.position.copy(A).addScaledVector(d,.012);c.quaternion.setFromUnitVectors(new V(0,1,0),d);g.add(c);
  const s=new THREE.Mesh(new THREE.CylinderGeometry(.031,.036,len,16),suitM);s.position.copy(A).addScaledVector(d,.028+len/2);s.quaternion.setFromUnitVectors(new V(0,1,0),d);g.add(s);ARMS.push(c,s);};

 // ================= 拳銃（3 ドットのアイアンサイト） =================
 // 照門（後ろの照準）は目から 30cm、照星（前）は 47cm。照門の上と照星の上を y 0 にそろえ（照星が切り欠きにちょうど収まる）、白い点 3 つが横一列に並ぶ
 const HO=new THREE.Group();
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
 H.add(HO);/* 今までの手（丸い玉と棒の組み合わせ） */
  ell(HO,[.006,-.09,-.29],[.02,.04,.022],-.33,.25);
  cap(HO,[.016,-.056,-.333],[.006,-.058,-.36],.0068);
  for(const y of[-.073,-.091,-.109])cap(HO,[.02,y,-.334+(y+.073)*.33],[-.012,y,-.348+(y+.073)*.33],.0085);
  // 右の親指: 握りの後ろから左へ回り、枠の左を前へ
  cap(HO,[.001,-.052,-.297],[-.019,-.044,-.334],.0072);cap(HO,[-.019,-.044,-.334],[-.0195,-.042,-.364],.0066);
  // 左手: 握りの左の空いた所に手のひら、指は右手の指の上から前を包む、親指は右の親指の下で前へ
  ell(HO,[-.012,-.094,-.298],[.014,.036,.024],-.33,-.35);
  for(const y of[-.069,-.086,-.103,-.119])cap(HO,[-.021,y,-.35+(y+.069)*.33],[.026,y,-.337+(y+.069)*.33],.0088);
  cap(HO,[-.027,-.064,-.315],[-.0215,-.0545,-.352],.0074);cap(HO,[-.0215,-.0545,-.352],[-.0205,-.053,-.385],.0068);
  // 手首から先
  cap(HO,[.022,-.105,-.292],[.045,-.16,-.22],.021);arm(H,[.045,-.16,-.22],[.3,-.55,1]);
  cap(HO,[-.026,-.11,-.302],[-.052,-.165,-.232],.02);arm(H,[-.052,-.165,-.232],[-.36,-.55,1]);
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
  // 赤い点: 窓のガラスの上に、はっきりした赤い点（幅 約 1.2mm＝のぞいた画面で 5〜6 ピクセル）と、まわりに少しにじむ光。明るさの調整（トーンマップ）をかけず、色を薄めない
  const dotT=(()=>{const cv2=document.createElement('canvas');cv2.width=cv2.height=64;const c2=cv2.getContext('2d');const g2=c2.createRadialGradient(32,32,0,32,32,32);g2.addColorStop(0,'rgba(255,150,130,1)');g2.addColorStop(.12,'rgba(255,45,35,1)');g2.addColorStop(.22,'rgba(255,40,30,1)');g2.addColorStop(.32,'rgba(255,40,30,0.3)');g2.addColorStop(.6,'rgba(255,30,20,0.06)');g2.addColorStop(1,'rgba(255,0,0,0)');c2.fillStyle=g2;c2.fillRect(0,0,64,64);const t=new THREE.CanvasTexture(cv2);t.colorSpace=THREE.SRGBColorSpace;return t;})();
  const dm=new THREE.MeshBasicMaterial({map:dotT,transparent:true,depthWrite:false,toneMapped:false});
  const dot=new THREE.Mesh(new THREE.PlaneGeometry(.0055,.0055),dm);dot.position.set(0,0,zr-.0005);dot.renderOrder=4;VR.add(dot);
  VR.userData.dot=dot;
 }
 // ================= M4（M4A1）を模した小銃（2026-11-30 Shuji「ライフルの見た目m4を模して」） =================
 // 銃の座標で作る（前＝+z、銃身の中心 y .004、レールの上 y .041。銃床の後ろの端 z 0、銃口 z .805）。のぞく目の位置の座標へは 後ろ向きに回して置く（ホロサイトは レールの上 z .325〜.38 に載る）
 // 形: 伸び縮みする銃床と付け根の筒、下の本体（握り・引き金の囲い・弾倉を差す所）、少し反った 30 発の弾倉、上の本体（排莢口とふた・押し込みボタン・薬莢よけ・引き手）、
 //     上下左右にレールの付いた前の覆い、三角の前の照準（柱の先が窓の下の方に見える高さ）、銃身、鳥かご型の銃口
 const G4=new THREE.Group();G4.rotation.y=Math.PI;G4.position.set(0,-.086,.09);VR.add(G4);
 // 横から見た形（z, y の点）を 左右の厚み x0〜x1 で押し出す
 const side=(g,pts,x0,x1,mat,bev=.0006)=>{const sh=new THREE.Shape();pts.forEach(([z,y],i)=>i?sh.lineTo(z,y):sh.moveTo(z,y));const d=Math.abs(x1-x0);
  const geo=new THREE.ExtrudeGeometry(sh,{depth:Math.max(.0001,d-2*bev),bevelEnabled:bev>0,bevelThickness:bev,bevelSize:bev*.7,bevelSegments:1,curveSegments:6});geo.rotateY(-Math.PI/2);
  const m=new THREE.Mesh(geo,mat);m.position.x=Math.max(x0,x1)-bev;g.add(m);return m;};
 const cylZ=(g,r,z0,z1,mat,y=.004,seg=18)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,Math.abs(z1-z0),seg),mat);m.rotation.x=Math.PI/2;m.position.set(0,y,(z0+z1)/2);g.add(m);return m;};
 {const yb=.004,yt=.041;
  // レール（上の本体から前の覆いの先まで続く。刻みは凸）
  rbox(G4,.0212,.0045,.118,.52,.0012,M.slot,0,yt-.0033);for(let z=.122;z<.515;z+=.01)rbox(G4,.0212,.0016,z,z+.0048,.0004,M.rail,0,yt-.0008,.0003);
  // 上の本体
  rbox(G4,.025,(yt-.005)-(yb-.013),.118,.335,.003,M.slide,0,((yt-.005)+(yb-.013))/2);
  box(G4,.0008,.011,.05,M.sight,-.0127,yb+.007,.215);box(G4,.001,.005,.05,M.edge,-.0131,yb-.003,.215);/* 排莢口（右）とふた */
  {const fa=new THREE.Mesh(new THREE.CylinderGeometry(.005,.005,.012,12),M.edge);fa.rotation.z=Math.PI/2;fa.position.set(-.016,yb+.017,.15);G4.add(fa);}/* 押し込みボタン */
  box(G4,.004,.012,.014,M.slide,-.0135,yb+.017,.172);/* 薬莢よけ */
  box(G4,.03,.005,.007,M.rail,0,yt-.008,.122);box(G4,.008,.005,.02,M.rail,0,yt-.008,.13);/* 引き手（T 字） */
  // 下の本体
  side(G4,[[.12,yb-.013],[.345,yb-.013],[.345,yb-.03],[.337,yb-.07],[.27,yb-.07],[.262,yb-.038],[.16,yb-.038],[.12,yb-.026]],-.0115,.0115,M.slide);
  side(G4,[[.2,yb-.045],[.262,yb-.045],[.262,yb-.05],[.2,yb-.05]],-.003,.003,M.slide);side(G4,[[.258,yb-.038],[.263,yb-.038],[.263,yb-.05],[.258,yb-.05]],-.003,.003,M.slide);/* 引き金の囲い */
  side(G4,[[.232,yb-.038],[.237,yb-.038],[.232,yb-.044],[.226,yb-.043]],-.0015,.0015,M.edge);/* 引き金 */
  side(G4,[[.165,yb-.036],[.205,yb-.036],[.199,yb-.06],[.19,yb-.122],[.163,yb-.13],[.152,yb-.12],[.158,yb-.06]],-.0125,.0125,M.frame,.002);/* 握り */
  // 弾倉（30 発。下へ行くほど前へ反る）と底板
  side(G4,[[.273,yb-.066],[.334,yb-.066],[.344,yb-.12],[.362,yb-.188],[.327,yb-.197],[.312,yb-.13],[.273,yb-.072]],-.011,.011,M.frame,.0015);
  side(G4,[[.325,yb-.195],[.365,yb-.186],[.367,yb-.194],[.327,yb-.204]],-.012,.012,M.sight);
  // 銃床（伸び縮みするもの。縮めた位置）と付け根の筒、肩当て
  cylZ(G4,.0145,.03,.125,M.rail,yb+.002);
  side(G4,[[0,yb+.03],[.095,yb+.024],[.1,yb+.012],[.07,yb-.035],[.004,yb-.1],[0,yb-.1]],-.0185,.0185,M.frame,.002);
  side(G4,[[-.012,yb+.032],[0,yb+.032],[0,yb-.103],[-.012,yb-.103]],-.0195,.0195,M.rubber,.002);
  // 前の覆い（上下左右にレール）
  rbox(G4,.046,(yt-.004)-(yb-.024),.34,.52,.006,M.frame,0,((yt-.004)+(yb-.024))/2);
  for(const sg of[-1,1]){rbox(G4,.0045,.0212,.345,.515,.0012,M.slot,sg*.0245,yb);for(let z=.35;z<.51;z+=.01)rbox(G4,.0016,.0212,z,z+.0048,.0004,M.rail,sg*.0272,yb,.0003);}
  rbox(G4,.0212,.0045,.345,.515,.0012,M.slot,0,yb-.0265);for(let z=.35;z<.51;z+=.01)rbox(G4,.0212,.0016,z,z+.0048,.0004,M.rail,0,yb-.0292,.0003);
  // 銃身・三角の前の照準（柱の先 y .0715＝のぞくと窓の下の方に見える）・着剣の出っ張り・鳥かご型の銃口
  cylZ(G4,.0078,.52,.76,M.rail);
  rbox(G4,.022,.026,.53,.556,.004,M.rail,0,yb);side(G4,[[.531,yb+.01],[.556,yb+.01],[.551,.064],[.537,.064]],-.007,.007,M.rail);
  for(const sg of[-1,1])box(G4,.0022,.012,.012,M.rail,sg*.0062,.067,.544);box(G4,.0024,.0075,.003,M.sight,0,.068,.544);
  box(G4,.006,.01,.02,M.rail,0,yb-.017,.548);
  cylZ(G4,.0105,.76,.805,M.rail);for(const a of[0,1.2,2.4,3.6,4.8])box(G4,.0024,.0024,.03,M.sight,Math.cos(a)*.0104,yb+Math.sin(a)*.0104,.79);
 }
 // 左手: 前の覆いを下から握り、親指を上の左へ（よくある握り方）。右手は握り（画面の外）。腕と袖
 const RO=new THREE.Group();VR.add(RO);
 ell(RO,[-.03,-.088,-.47],[.016,.026,.042],.1,0,-.35);
 for(let i=0;i<4;i++){const z=-.445-i*.018;cap(RO,[-.03,-.1,z],[.006,-.103,z],.0082);cap(RO,[.006,-.103,z],[.024,-.085,z+.002],.0076);}
 cap(RO,[-.036,-.068,-.445],[-.025,-.053,-.505],.0078);cap(RO,[-.025,-.053,-.505],[-.018,-.049,-.535],.0072);
 cap(RO,[-.035,-.108,-.43],[-.07,-.165,-.35],.022);arm(VR,[-.07,-.165,-.35],[-.4,-.6,1],.5);
 ell(RO,[.012,-.16,-.165],[.02,.034,.04],.4);arm(VR,[.03,-.19,-.13],[.4,-.7,1],.4);
 // ================= なめらかな手（2026-11-30 Shuji「ちょっと手の造形が気持ち悪いな…滑らかにできないか」） =================
 // 指・手のひらを「表面までの距離」で表し、部品どうしを角を作らずに溶け合わせてから、表面を三角形の網にする（surface nets）。陰影は表面の向きをなめらかに
 const smin=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25;};
 const segD=(p,q)=>{const px=p[0]-q.a[0],py=p[1]-q.a[1],pz=p[2]-q.a[2];let h=(px*q.ab[0]+py*q.ab[1]+pz*q.ab[2])/q.l2;h=h<0?0:h>1?1:h;
  const dx=px-q.ab[0]*h,dy=py-q.ab[1]*h,dz=pz-q.ab[2]*h;return Math.sqrt(dx*dx+dy*dy+dz*dz)-(q.r1+(q.r2-q.r1)*h);};
 const ellD=(p,q)=>{const x=p[0]-q.c[0],y=p[1]-q.c[1],z=p[2]-q.c[2],m=q.m;const lx=m[0]*x+m[1]*y+m[2]*z,ly=m[3]*x+m[4]*y+m[5]*z,lz=m[6]*x+m[7]*y+m[8]*z;
  const ax=lx/q.r[0],ay=ly/q.r[1],az=lz/q.r[2],k0=Math.sqrt(ax*ax+ay*ay+az*az),bx=ax/q.r[0],by=ay/q.r[1],bz=az/q.r[2],k1=Math.sqrt(bx*bx+by*by+bz*bz);return k0*(k0-1)/(k1||1e-9);};
 // parts: ['c', 始点, 終点, 半径, 終点の半径]（手首）／['e', 中心, 半径xyz, 回転]（手のひら・親指の付け根）／{g:[...]}（指 1 本。節どうしは溶かさない＝節がふくらまない）
 // k: 手のひらと指を溶け合わせる幅、k2: 指どうし（小さくして水かきにしない）
 const mkPrim=t=>{if(t[0]==='c'){const ab=[t[2][0]-t[1][0],t[2][1]-t[1][1],t[2][2]-t[1][2]];return {f:segD,a:t[1],ab,l2:ab[0]*ab[0]+ab[1]*ab[1]+ab[2]*ab[2]||1e-9,r1:t[3],r2:t[4]??t[3]};}
   else{const e=new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...(t[3]||[0,0,0]))).elements;return {f:ellD,c:t[1],r:t[2],m:[e[0],e[1],e[2],e[4],e[5],e[6],e[8],e[9],e[10]]};}};
 const mkHand=(parts,k,lo,hi,step,k2=.0018)=>{
  const P=parts.filter(t=>!t.g).map(mkPrim),FG=parts.filter(t=>t.g).map(t=>t.g.map(mkPrim));
  const F=p=>{let d=P[0].f(p,P[0]);for(let i=1;i<P.length;i++)d=smin(d,P[i].f(p,P[i]),k);
   let f=1e9;for(const g of FG){let e=1e9;for(const q of g){const v=q.f(p,q);if(v<e)e=v;}f=f>=1e8?e:smin(f,e,k2);}return FG.length?smin(d,f,k):d;};
  const nx=Math.ceil((hi[0]-lo[0])/step)+1,ny=Math.ceil((hi[1]-lo[1])/step)+1,nz=Math.ceil((hi[2]-lo[2])/step)+1;
  const G=new Float32Array(nx*ny*nz),id=(i,j,k)=>i+nx*(j+ny*k),q=[0,0,0];
  for(let c=0;c<nz;c++)for(let b=0;b<ny;b++)for(let a=0;a<nx;a++){q[0]=lo[0]+a*step;q[1]=lo[1]+b*step;q[2]=lo[2]+c*step;G[id(a,b,c)]=F(q);}
  const cx=nx-1,cy=ny-1,vi=new Int32Array(cx*cy*(nz-1)).fill(-1),cid=(i,j,k)=>i+cx*(j+cy*k),pos=[],nor=[],idx=[];
  const E=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]],cv=new Float32Array(8),h=step*.5;
  for(let c=0;c<nz-1;c++)for(let b=0;b<ny-1;b++)for(let a=0;a<nx-1;a++){let m=0;for(let n=0;n<8;n++){cv[n]=G[id(a+(n&1),b+((n>>1)&1),c+((n>>2)&1))];if(cv[n]<0)m|=1<<n;}
   if(m===0||m===255)continue;let sx=0,sy=0,sz=0,cnt=0;
   for(const[e0,e1]of E){const v0=cv[e0],v1=cv[e1];if((v0<0)===(v1<0))continue;const t=v0/(v0-v1);
    sx+=(e0&1)+((e1&1)-(e0&1))*t;sy+=((e0>>1)&1)+(((e1>>1)&1)-((e0>>1)&1))*t;sz+=((e0>>2)&1)+(((e1>>2)&1)-((e0>>2)&1))*t;cnt++;}
   const X=lo[0]+(a+sx/cnt)*step,Y=lo[1]+(b+sy/cnt)*step,Z=lo[2]+(c+sz/cnt)*step;
   const gx=F([X+h,Y,Z])-F([X-h,Y,Z]),gy=F([X,Y+h,Z])-F([X,Y-h,Z]),gz=F([X,Y,Z+h])-F([X,Y,Z-h]),gl=Math.hypot(gx,gy,gz)||1;
   vi[cid(a,b,c)]=pos.length/3;pos.push(X,Y,Z);nor.push(gx/gl,gy/gl,gz/gl);}
  const tri=(i0,i1,i2)=>{const A=i0*3,B=i1*3,C=i2*3;const ux=pos[B]-pos[A],uy=pos[B+1]-pos[A+1],uz=pos[B+2]-pos[A+2],wx=pos[C]-pos[A],wy=pos[C+1]-pos[A+1],wz=pos[C+2]-pos[A+2];
   const nx_=uy*wz-uz*wy,ny_=uz*wx-ux*wz,nz_=ux*wy-uy*wx;const d=nx_*(nor[A]+nor[B]+nor[C])+ny_*(nor[A+1]+nor[B+1]+nor[C+1])+nz_*(nor[A+2]+nor[B+2]+nor[C+2]);if(d>=0)idx.push(i0,i1,i2);else idx.push(i0,i2,i1);};
  const quad=(c0,c1,c2,c3)=>{const v=[c0,c1,c2,c3].map(([i,j,k])=>vi[cid(i,j,k)]);if(v.some(x=>x<0))return;tri(v[0],v[1],v[2]);tri(v[0],v[2],v[3]);};
  for(let c=0;c<nz;c++)for(let b=0;b<ny;b++)for(let a=0;a<nx;a++){const s0=G[id(a,b,c)]<0;
   if(a<nx-1&&b>0&&c>0&&b<ny-1&&c<nz-1&&s0!==(G[id(a+1,b,c)]<0))quad([a,b-1,c-1],[a,b,c-1],[a,b,c],[a,b-1,c]);
   if(b<ny-1&&a>0&&c>0&&a<nx-1&&c<nz-1&&s0!==(G[id(a,b+1,c)]<0))quad([a-1,b,c-1],[a,b,c-1],[a,b,c],[a-1,b,c]);
   if(c<nz-1&&a>0&&b>0&&a<nx-1&&b<ny-1&&s0!==(G[id(a,b,c+1)]<0))quad([a-1,b-1,c],[a,b-1,c],[a,b,c],[a-1,b,c]);}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));geo.setIndex(idx);
  return new THREE.Mesh(geo,skin);};
 // 指 1 本: 点を順に結ぶ（根元から先へ細く）
 const fing=(pts,r0,r1)=>{const o=[];for(let i=0;i<pts.length-1;i++)o.push(['c',pts[i],pts[i+1],r0+(r1-r0)*i/(pts.length-1),r0+(r1-r0)*(i+1)/(pts.length-1)]);return [{g:o}];};
 const tip=(a,d,l)=>{const v=new V(...d).normalize();return[a[0]+v.x*l,a[1]+v.y*l,a[2]+v.z*l];};
 const gloveM=std(0x1d1d20,0,.48,0x060607);
 const HN=[],RN=[];
 {// 拳銃: 握りに沿った座標（s=上から下への距離、xo=横、fo=前への距離）
  const gp=(s,xo,fo)=>[xo,-.05-.946*s-.324*fo,-.322+.324*s-.946*fo];
  let R=[['e',[.006,-.09,-.29],[.02,.04,.022],[-.33,.25,0]],['e',[.02,-.083,-.31],[.01,.034,.02],[-.33,0,0]],['e',[-.002,-.066,-.296],[.012,.017,.013],[-.33,0,0]]];
  [[.024,.0086],[.041,.0084],[.058,.0074]].forEach(([s,r])=>R.push(...fing([gp(s,.021,.004),gp(s,.014,.03),gp(s,-.006,.035),gp(s,-.017,.022)],r,r*.86)));
  R.push(...fing([gp(.006,.021,.006),[.019,-.052,-.343],[.018,-.0495,-.366],[.017,-.0485,-.386]],.0078,.0066));/* 人差し指: 引き金にかけず、引き金の囲いの上で枠の横にまっすぐ沿わせる */
  R.push(...fing([[.002,-.059,-.289],[-.016,-.052,-.296],[-.0205,-.0445,-.318],[-.0205,-.0435,-.337]],.0092,.0072));/* 親指: 握りの後ろの外側から左の角を回って、枠の左を前へ（握りの中を通らない） */
  R.push(['c',[.016,-.112,-.282],tip([.045,-.16,-.22],[.3,-.55,1],.01),.02,.021]);
  // 左手: 銃には触れず、右手の指の外側から包むだけ
  const L=[['e',[-.028,-.094,-.304],[.011,.035,.026],[-.33,-.35,0]],['e',[-.031,-.087,-.33],[.009,.028,.02],[-.33,0,0]]];
  [[.022,.0088],[.038,.0086],[.054,.0082],[.069,.0072]].forEach(([s,r])=>L.push(...fing([gp(s,-.026,.016),gp(s,-.016,.053),gp(s,.012,.056),gp(s,.029,.038)],r,r*.86)));
  L.push(...fing([[-.031,-.074,-.312],[-.029,-.063,-.33],[-.027,-.0575,-.347]],.0098,.0078));
  L.push(['c',[-.027,-.118,-.3],tip([-.052,-.165,-.232],[-.36,-.55,1],.01),.02,.0205]);
  HN.push(mkHand(R,.007,[-.04,-.18,-.39],[.065,-.025,-.205],.0017),mkHand(L,.007,[-.075,-.185,-.4],[.045,-.035,-.215],.0017));
  HN.forEach(m=>H.add(m));}
 {// 小銃: 左手は前の覆い（中心 y -.069・半径 .026）を下から、右手は握り（画面の外）
  const L=[['e',[-.029,-.088,-.468],[.011,.024,.036],[0,0,-.55]]];
  [[-.447,.0086],[-.466,.0086],[-.485,.0082],[-.503,.0072]].forEach(([z,r])=>L.push(...fing([[-.026,-.1,z],[-.006,-.106,z],[.017,-.1,z+.002],[.029,-.081,z+.004]],r,r*.86)));
  L.push(...fing([[-.037,-.077,-.45],[-.031,-.061,-.472],[-.0255,-.0545,-.496],[-.021,-.0515,-.515]],.0095,.0074));
  L.push(['c',[-.033,-.108,-.43],tip([-.07,-.165,-.35],[-.4,-.6,1],.01),.021,.021]);
  const R=[['e',[.012,-.16,-.165],[.02,.034,.04],[.4,0,0]],['c',[.022,-.18,-.148],tip([.03,-.19,-.13],[.4,-.7,1],.01),.02,.021]];
  RN.push(mkHand(L,.007,[-.1,-.2,-.56],[.045,-.03,-.33],.0019),mkHand(R,.007,[-.03,-.215,-.215],[.06,-.11,-.1],.0022));
  RN[0].position.set(0,-.015,.08);/* M4 の前の覆い（四角・上下左右にレール）を握る位置へ */
  RN.forEach(m=>VR.add(m));}
 // 手の見せ方: old＝今まで、smooth＝なめらかな素手、glove＝なめらかな革の手袋
 const setHands=md=>{HO.visible=RO.visible=md==='old';[...HN,...RN].forEach(m=>{m.visible=md!=='old';m.material=md==='glove'?gloveM:skin;});};
 setHands('smooth');
 // 撃ったとき: 跳ね上がる・後ろへ下がる（拳銃はスライドが下がって戻る）。k=1 で撃った瞬間、0 へ減っていく
 const upd=(wk,e,kick)=>{const v=wk==='hg'?VH:wk==='rf'?VR:null;VH.visible=VR.visible=false;if(!v||e<=.001)return;v.visible=true;
  const k=kick*kick;
  v.position.set(0,-(1-e)*.16,-(1-e)*.04+k*(wk==='hg'?.022:.016));v.rotation.set(-(1-e)*.35,0,0);
  if(wk==='hg'){PH.rotation.x=k*.16;const p=1-kick;SL.position.z=kick>0?.02*(p<.12?p/.12:Math.max(0,1-(p-.12)/.4)):0;}
  else VR.rotation.x+=k*.035;};
 return {VH,VR,upd,setHands,ARMS,HN,RN};
};
