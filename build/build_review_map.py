# 部屋と人の配置の作り直し案（2026-12-02 Shuji「部屋と人の配置を作り直して」
#  →「倉庫、庭、路地 それぞれをそれぞれのテクスチャで」「機能は一緒」「広さはそのまま密度を上げて」）→ dist/review-map.html
# dist/posture-proto.html を読むので、build3.py → build_pp.py のあとに実行する。
# ゲームのソースは変えず、このページの中だけで 地形・見た目（テクスチャ）・敵の配置・巡回・開始位置を差し替える。
# 物は全部いままでと同じ box()（当たり・張り付き・乗り越えは高さで決まる）で、材質だけテーマごとのキャンバス絵。
# 上のタブで 案A（倉庫）/ 案B（庭）/ 案C（路地）を切り替え（切り替えは読み直し）。「図」で見取り図。
import re
s=open('dist/posture-proto.html').read()
def R(a,b):
    global s;assert s.count(a)==1,a;s=s.replace(a,b)

MAPJS=r"""
// ---------- 配置の 3 案（boxes: [x,z,幅,奥行き,高さ,材質] / enemies: [x,z,向き] / routes: 敵番号→巡回点 / spawn: 開始位置） ----------
window.MAPS={
A:{name:'A 倉庫',spawn:[0,-17],fog:0x2b2e35,sky:0x24272d,
 boxes:[[0,20,40,.6,2.2,'metal'],[0,-20,40,.6,2.2,'metal'],[20,0,.6,40,2.2,'metal'],[-20,0,.6,40,2.2,'metal'],
  [-6,5,8,.6,1.6,'shelf'],[6,5,8,.6,1.6,'shelf'],[-2,10,8,.6,1.6,'shelf'],[10,10,6,.6,1.6,'shelf'],[-12,16,6,.6,1.6,'shelf'],[4,16,6,.6,1.6,'shelf'],
  [15.4,-9,5.2,.35,1.6,'office'],[15.4,-15,5.2,.35,1.6,'office'],[18,-12,.35,6.35,1.6,'office'],
  [-12,-3,6,.35,.55,'pallet'],[2,-10,2.2,.3,.55,'pallet'],[-7,-4,2.4,.3,.55,'pallet'],
  [-3,2,1.4,1.1,.55,'pallet'],[9,1.5,1.2,1.2,.55,'pallet'],[13,3,1.2,1.2,.55,'pallet'],[5,-7,3,.8,.55,'pallet'],[16,-10.5,1.6,.7,.5,'pallet'],[-9,-16,1.2,1.2,.55,'pallet'],[-10.3,-16.3,1.2,1.2,.75,'pallet'],
  [1.5,7.5,.6,.6,.6,'crate'],[-4,13.4,.7,.7,.7,'crate'],[-15,-9,.7,.7,1.2,'crate'],[-5,-12,1,1,.8,'crate'],[-4.2,-11.2,.8,.8,1.5,'crate'],[5,-13,1,1,.8,'crate'],[5.8,-12.4,.8,.8,.6,'crate'],
  [-17,12,.8,.8,.9,'drum'],[-16.2,13.1,.8,.8,.9,'drum'],[12,16,.8,.8,.9,'drum'],[13.2,16.4,.8,.8,.9,'drum'],[12.5,17.5,.8,.8,.7,'drum'],
  [-10,-12,.5,.5,1.8,'pillar'],[-2,-14,.5,.5,1.8,'pillar'],[8,-4,.5,.5,1.8,'pillar'],[0,17,.6,.6,2.2,'pillar'],[8,-11,.5,.5,1.8,'pillar']],
 enemies:[[0,8.6,Math.PI],[-16,2,Math.PI],[16,-12,-Math.PI/2],[4.5,7.5,0],[16.5,13,-2.4],[8,-16,Math.PI/2],
  [0,2,Math.PI],[-17,17.5,2.6],[-8,7.5,Math.PI/2],[-17,-17,.8]],
 doors:[[12.8,-12,-Math.PI/2,2.7,2.7]],
 crates:[[-3,-7,0],[4.5,13.5,0],[-13,7.5,.3]],
 routes:{1:[[-16,2],[-16,-12]],3:[[4.5,7.5],[4.5,12.5],[-8,12.5]],5:[[8,-16],[16.5,-16]],
  6:[[0,2],[0,-6]],8:[[-8,7.5],[.5,7.5]]}},
B:{name:'B 庭',spawn:[0,-17.5],fog:0x5a6878,sky:0x6c7d8f,
 boxes:[[0,20,40,.6,2.2,'stone'],[0,-20,40,.6,2.2,'stone'],[20,0,.6,40,2.2,'stone'],[-20,0,.6,40,2.2,'stone'],
  [-4,1,4,.3,.55,'hedge'],[4,1,4,.3,.55,'hedge'],[-4,11,4,.3,.55,'hedge'],[4,11,4,.3,.55,'hedge'],
  [-6,6,.3,10,.55,'hedge'],[6,6,.3,10,.55,'hedge'],[0,6,2.2,1.4,.55,'planter'],
  [-4.5,2.5,.9,.9,1.3,'hedge'],[4.5,2.5,.9,.9,1.3,'hedge'],[-4.5,9.5,.9,.9,1.3,'hedge'],[4.5,9.5,.9,.9,1.3,'hedge'],
  [-9,-14,.9,.9,1.5,'hedge'],[9,-14,.9,.9,1.5,'hedge'],
  [0,14,9.4,.35,1.6,'plaster'],[-14.65,14,11.1,.35,1.6,'plaster'],[14.65,14,11.1,.35,1.6,'plaster'],[0,17,.35,6,1.6,'plaster'],
  [-13,-5,.35,8,1.6,'stone'],[13,-5,.35,8,1.6,'stone'],
  [-8,-10,3,.3,.55,'hedge'],[5,-12,.3,3,.55,'hedge'],[-3,-6,2.4,.3,.55,'hedge'],[3,-9,2.4,.3,.55,'hedge'],
  [-11,8,2.4,1,.4,'bed'],[11,8,2.4,1,.4,'bed'],
  [-3,-3.5,1.8,.6,.45,'bench'],[3,-3.5,1.8,.6,.45,'bench'],[-9,17,1.8,.9,.5,'bench'],[9,17,1.8,.9,.5,'bench'],
  [2,3.5,.5,.5,.5,'pot'],[-2,8.5,.5,.5,.5,'pot'],[-13,15.3,.5,.5,.5,'pot'],[4,6.5,.5,.5,.5,'pot'],[-4,4.5,.5,.5,.5,'pot'],
  [0,9.3,1.8,.6,.45,'bench'],[11,-14,.7,.7,.7,'crate']],
 enemies:[[-9,-1,Math.PI/2],[9,12,-Math.PI/2],[-7,17,Math.PI],[7,17,Math.PI],[0,13.2,Math.PI],[-16,-10,0],
  [-6,-8,Math.PI/2],[16,-5,-Math.PI/2],[0,2.2,Math.PI],[-12,16,Math.PI/2]],
 doors:[[-7,14,Math.PI,2,2],[7,14,Math.PI,2,2]],
 crates:[[-3,-13,0],[10,-7,.2],[-11,18,0]],
 routes:{0:[[-9,-1],[9,-1],[9,12],[-9,12]],1:[[9,12],[-9,12],[-9,-1],[9,-1]],5:[[-16,-10],[-16,2],[-10,6]],
  6:[[-6,-8],[6,-8]],9:[[-12,16],[-3,16]]}},
C:{name:'C 路地',spawn:[0,-16],fog:0x1f2229,sky:0x15171c,
 boxes:[[0,20,40,.6,2.2,'brick'],[0,-20,40,.6,2.2,'brick'],[20,0,.6,40,2.2,'brick'],[-20,0,.6,40,2.2,'brick'],
  [-8,-7,8,10,1.9,'bldg'],[9,-9,10,8,1.9,'bldg'],[-10,9,8,10,1.9,'bldg'],[7,7,10,8,1.9,'bldg'],
  [-2,-4,2,.3,.55,'barrier'],[3,1.9,.3,2.2,.55,'barrier'],[7,-2.5,2.4,.3,.55,'barrier'],
  [-1,-8,1.6,.9,.55,'stall'],[8,14.6,1.6,.9,.55,'stall'],[-6,17.5,2,.8,.55,'bed'],[-2,9,.3,2.2,.55,'barrier'],
  [-3.2,-6,1.4,.7,.9,'bin'],[13,2,1.4,.7,.9,'bin'],[-18.3,7,.8,.8,.9,'bin'],[5,-4.4,1.2,.7,.9,'bin'],
  [15,6,.7,.7,.7,'crate'],[-16,-14,.7,.7,1.1,'crate'],[14.8,-3,1,1,.8,'crate'],[15.2,-2.2,.8,.8,1.4,'crate'],
  [-13.5,-15.5,1,1,.8,'crate'],[-12.8,-14.8,.8,.8,1.3,'crate'],
  [1,16.8,.5,.5,1.8,'pillar'],[17.5,-13,.5,.5,1.8,'pillar'],[3,12.5,.5,.5,1.8,'pillar'],[-15,2.5,.5,.5,1.8,'pillar'],[17.6,2,.5,.5,1.8,'pillar']],
 enemies:[[-16,.5,Math.PI/2],[16.5,-16,0],[-17,-5,0],[-5,5,Math.PI],[14.5,8,-Math.PI/2],[12,-16,-Math.PI/2],
  [-4,13,Math.PI/2],[-3.5,-11,0],[14,12.5,.6],[-18.5,10,2.2]],
 doors:[[-1,4,Math.PI,2.7,2.4]],
 crates:[[-5,1.3,.1],[13,-2,0],[-16,12,.2]],
 routes:{0:[[-16,.5],[16,.5]],1:[[16.5,-16],[16.5,12]],2:[[-17,-5],[-17,16.5],[-2,16.5]],
  6:[[-4,13],[12,13]],8:[[14,12.5],[18,16.5]]}}};
window.__MAPSEL=(new URLSearchParams(location.search).get('m'))||'A';
window.MAPDEF=MAPS[__MAPSEL]||MAPS.A;
// ---------- テーマごとの材質（全部キャンバスに描いたテクスチャ。当たりなどの機能は材質に寄らない） ----------
window.MAPMATS=()=>{
 const cnv=f=>{const c=document.createElement('canvas');c.width=c.height=128;f(c.getContext('2d'),128);
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;return t;};
 const SM=(f,rough=.9)=>new THREE.MeshStandardMaterial({map:cnv(f),roughness:rough});
 const spots=(g,s,cols,n,r0,r1)=>{for(let i=0;i<n;i++){g.fillStyle=cols[(Math.random()*cols.length)|0];
  g.fillRect(Math.random()*s,Math.random()*s,r0+Math.random()*(r1-r0),r0+Math.random()*(r1-r0));}};
 const planks=(g,s,base,line)=>{g.fillStyle=base;g.fillRect(0,0,s,s);g.fillStyle=line;
  for(let y=0;y<s;y+=16)g.fillRect(0,y,s,2);spots(g,s,[line],30,1,3);};
 const conc=(g,s)=>{g.fillStyle='#6e747d';g.fillRect(0,0,s,s);spots(g,s,['#656b74','#767d87','#5f656e'],160,2,6);
  g.fillStyle='#565b63';for(let i=0;i<=s;i+=64){g.fillRect(i,0,2,s);g.fillRect(0,i,s,2);}};
 const conc2=(g,s)=>{g.fillStyle='#7e858f';g.fillRect(0,0,s,s);spots(g,s,['#747b85','#878e99'],120,2,5);};
 const panel=(g,s)=>{g.fillStyle='#4b525c';g.fillRect(0,0,s,s);g.strokeStyle='#3e444d';g.lineWidth=3;
  for(let y=8;y<s;y+=56)for(let x=8;x<s;x+=56)g.strokeRect(x,y,48,48);spots(g,s,['#525a65'],40,2,4);};
 const metal=(g,s)=>{g.fillStyle='#5a6270';g.fillRect(0,0,s,s);
  for(let x=0;x<s;x+=16){g.fillStyle='#505866';g.fillRect(x,0,8,s);g.fillStyle='#646d7c';g.fillRect(x+8,0,2,s);}
  g.fillStyle='#424956';for(let x=6;x<s;x+=16){g.fillRect(x,10,3,3);g.fillRect(x,s-14,3,3);}};
 const shelf=(g,s)=>{g.fillStyle='#2f343b';g.fillRect(0,0,s,s);
  for(const y0 of[14,78]){let x=12;while(x<s-12){const w=14+Math.random()*20;
   g.fillStyle=['#8a6b44','#77572f','#947250','#6b4e2c'][(Math.random()*4)|0];g.fillRect(x,y0,Math.min(w,s-12-x),44);x+=w+3;}}
  g.fillStyle='#c96f2e';for(const y of[6,70,122])g.fillRect(0,y,s,6);
  g.fillStyle='#b35f24';g.fillRect(0,0,8,s);g.fillRect(s-8,0,8,s);};
 const drum=(g,s)=>{g.fillStyle='#4f6472';g.fillRect(0,0,s,s);g.fillStyle='#5f7786';
  for(const y of[30,62,94])g.fillRect(0,y,s,5);g.fillStyle='#5a7080';g.fillRect(20,0,10,s);};
 const stone=(g,s)=>{g.fillStyle='#4e4a44';g.fillRect(0,0,s,s);
  for(let r=0;r<4;r++)for(let i=0;i<3;i++){const off=(r%2)*24;
   g.fillStyle=['#8d8778','#837d6e','#968f80'][(Math.random()*3)|0];g.fillRect(off+i*44-20,r*32+2,40,28);}};
 const plaster=(g,s)=>{g.fillStyle='#d8cdb5';g.fillRect(0,0,s,s);spots(g,s,['#ccc0a5','#e0d6c0'],120,3,8);
  g.fillStyle='#b5a98e';g.fillRect(0,s-18,s,18);};
 const hedge=(g,s)=>{g.fillStyle='#2c5428';g.fillRect(0,0,s,s);
  spots(g,s,['#357034','#244a21','#3f8340','#2e5f2c'],420,2,5);};
 const bed=(g,s)=>{g.fillStyle='#463225';g.fillRect(0,0,s,s);spots(g,s,['#3a2a1e','#52392a'],150,2,5);
  spots(g,s,['#d96a8a','#e6c04f','#e8e3d2','#c4482f'],70,2,4);};
 const pot=(g,s)=>{g.fillStyle='#b06a42';g.fillRect(0,0,s,s);g.fillStyle='#8d5131';g.fillRect(0,0,s,20);
  spots(g,s,['#a35f3a'],40,2,4);};
 const bench=(g,s)=>planks(g,s,'#a8743f','#845a2e');
 const brick=(g,s)=>{g.fillStyle='#3b3733';g.fillRect(0,0,s,s);
  for(let r=0;r<8;r++)for(let i=0;i<5;i++){const off=(r%2)*16;
   g.fillStyle=['#6e4a3a','#654236','#79503c','#5e3c30'][(Math.random()*4)|0];g.fillRect(off+i*32-14,r*16+2,28,12);}};
 const bldg=(g,s)=>{g.fillStyle='#3a3e47';g.fillRect(0,0,s,s);spots(g,s,['#343842','#40454f'],80,3,8);
  for(let ix=0;ix<3;ix++)for(let iy=0;iy<3;iy++){const x=10+ix*42,y=8+iy*42;
   g.fillStyle='#2b2f37';g.fillRect(x-3,y-3,30,34);
   g.fillStyle=Math.random()<.3?'#d9b36a':'#232730';g.fillRect(x,y,24,28);}};
 const bin=(g,s)=>{g.fillStyle='#49684f';g.fillRect(0,0,s,s);g.fillStyle='#3b5641';g.fillRect(0,0,s,16);
  g.fillStyle='#548059';g.fillRect(0,40,s,4);spots(g,s,['#3f5c45'],50,2,5);};
 const barrier=(g,s)=>{g.fillStyle='#9aa0a6';g.fillRect(0,0,s,s);spots(g,s,['#8f959b','#a6adb4'],80,2,5);
  for(let x=-32;x<s+32;x+=32){g.fillStyle='#caa53a';g.beginPath();
   g.moveTo(x,s);g.lineTo(x+16,s);g.lineTo(x+32,s-28);g.lineTo(x+16,s-28);g.fill();}};
 const stall=(g,s)=>{planks(g,s,'#8d6238','#6e4a28');
  for(let x=0;x<s;x+=32){g.fillStyle='#b4432f';g.fillRect(x,0,16,24);g.fillStyle='#e8e3d2';g.fillRect(x+16,0,16,24);}};
 const wood=(g,s)=>{planks(g,s,'#9a7b4f','#7e6239');g.strokeStyle='#6b5233';g.lineWidth=5;g.strokeRect(3,3,s-6,s-6);};
 const base={crate:SM(wood,.8),pillar:SM(conc2),wall:SM(conc),low:SM(bench,.85),dark:SM(panel)};
 if(__MAPSEL==='B')return {...base,wall:SM(plaster,.95),stone:SM(stone),plaster:SM(plaster,.95),hedge:SM(hedge,1),planter:SM(stone),
  bed:SM(bed,1),bench:SM(bench,.8),pot:SM(pot,.85),pillar:SM(stone)};
 if(__MAPSEL==='C')return {...base,wall:SM(brick),brick:SM(brick),bldg:SM(bldg),bin:SM(bin,.6),barrier:SM(barrier),
  stall:SM(stall,.85),bed:SM(bed,1),pillar:SM(panel,.7)};
 return {...base,wall:SM(panel),metal:SM(metal,.7),shelf:SM(shelf),office:SM(panel),pallet:SM(bench,.85),drum:SM(drum,.5)};
};
// 地面（テーマごと）
window.MAPGROUND=(g,s)=>{
 const spots=(cols,n,r0,r1)=>{for(let i=0;i<n;i++){g.fillStyle=cols[(Math.random()*cols.length)|0];
  g.fillRect(Math.random()*s,Math.random()*s,r0+Math.random()*(r1-r0),r0+Math.random()*(r1-r0));}};
 if(__MAPSEL==='B'){g.fillStyle='#47653a';g.fillRect(0,0,s,s);spots(['#3d5832','#527544','#5d8148','#40603a'],520,1,4);}
 else if(__MAPSEL==='C'){g.fillStyle='#2c2f34';g.fillRect(0,0,s,s);spots(['#272a2e','#33373d','#24262b'],420,1,3);
  g.strokeStyle='rgba(255,255,255,.05)';g.lineWidth=1;g.strokeRect(0,0,s,s);}
 else{g.fillStyle='#565b62';g.fillRect(0,0,s,s);spots(['#51565d','#5c6168','#4b5057'],260,2,5);
  g.fillStyle='#484d54';for(let i=0;i<=s;i+=64){g.fillRect(i,0,2,s);g.fillRect(0,i,s,2);}
  g.fillStyle='rgba(202,165,58,.25)';g.fillRect(0,60,s,4);}
};
"""
R("window.EAI={on:true,hp:100};",MAPJS+"window.EAI={on:true,hp:100};")

# 地面をテーマの絵に
m=re.search(r"\{const cv=document\.createElement\('canvas'\);cv\.width=cv\.height=256;.*?scene\.add\(gnd\);\}",s,re.S)
assert m
s=s[:m.start()]+("{const cv=document.createElement('canvas');cv.width=cv.height=256;MAPGROUND(cv.getContext('2d'),256);"
 "const tx=new THREE.CanvasTexture(cv);tx.wrapS=tx.wrapT=THREE.RepeatWrapping;tx.repeat.set(30,30);tx.colorSpace=THREE.SRGBColorSpace;tx.anisotropy=8;"
 "const gnd=new THREE.Mesh(new THREE.PlaneGeometry(60,60),new THREE.MeshStandardMaterial({map:tx,roughness:.95}));"
 "gnd.rotation.x=-Math.PI/2;gnd.receiveShadow=true;scene.add(gnd);}")+s[m.end():]
# 霧と空の色もテーマごと
R("scene.fog=new THREE.Fog(0x2a2d33,14,34);",
  "scene.fog=new THREE.Fog(MAPDEF.fog,13,36);scene.background=new THREE.Color(MAPDEF.sky);")
# 材質の表をテーマから（機能は材質に寄らず高さで決まるので今までと同じ）
R("const M={wall:new THREE.MeshStandardMaterial({color:0x6b7280,roughness:.9}),low:new THREE.MeshStandardMaterial({color:0x8a7a62,roughness:.85}),crate:new THREE.MeshStandardMaterial({color:0x9a7b4f,roughness:.8}),pillar:new THREE.MeshStandardMaterial({color:0x58606c,roughness:.9}),dark:new THREE.MeshStandardMaterial({color:0x4b525c,roughness:.9})};",
  "const M=window.MAPMATS();")
# 物の大きさに合わせて模様のくり返しを調整（材質を箱ごとに写して repeat だけ変える）
R("const box=(x,z,w,d,h,m,ry=0)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),M[m]);b.position.set(x,h/2,z);",
  "const matFor=(m,w,d,h)=>{const s0=M[m]||M.wall;if(!s0.map)return s0;const mt=s0.clone();mt.map=s0.map.clone();mt.map.needsUpdate=true;"
  "mt.map.repeat.set(Math.max(1,Math.round(Math.max(w,d)/1.6)),Math.max(1,Math.round(h/1.1)));return mt;};"
  "const box=(x,z,w,d,h,m,ry=0)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),matFor(m,w,d,h));b.position.set(x,h/2,z);")

# 地形・敵・ドア・隠せる箱・巡回を配置データから
m=re.search(r" // perimeter.*?(?= // ---------- 何もしない敵とドア)",s,re.S)
assert m
s=s[:m.start()]+" for(const bx of MAPDEF.boxes){if(bx[4]>0)box(...bx);}\n"+s[m.end():]
R("for(const[x,z,ry]of[[-2.6,-10,0],[1.6,-12,.4],[4.4,-10,-.5],[-6.5,7.5,Math.PI/2],[7,4,Math.PI],[-12,-6,2.2]])",
  "for(const[x,z,ry]of MAPDEF.enemies)")
R(" door(-2,-16,Math.PI,3,3);door(-14.5,3,-Math.PI/2,3,3);door(14,4,Math.PI/2,2.5,2.5);",
  " for(const dd of MAPDEF.doors)door(...dd);")
R(" crate(-4.5,-12.5,0);crate(8.5,-4,Math.PI/2);crate(-9,9,.3);",
  " for(const cc of MAPDEF.crates)crate(...cc);")
R("const ROUTES={1:[[1.6,-12],[5.5,-12.5],[5.5,-15.5],[1.0,-15.5]],3:[[-6.5,7.5],[-6,11.5]],5:[[-12,-6],[-9.5,-8.5],[-14,-8]]};",
  "const ROUTES=window.MAPDEF.routes;")

# タブ・見取り図・開始位置
UI=r"""window.MAPUI=()=>{
 TPS.pos.set(MAPDEF.spawn[0],0,MAPDEF.spawn[1]);window.__tp=1;
 const st=document.createElement('style');st.textContent=`
  #mtab{position:fixed;left:0;right:0;top:calc(6px + env(safe-area-inset-top));z-index:30;display:flex;justify-content:center;gap:6px;font-family:-apple-system,"Hiragino Sans",sans-serif}
  #mtab .t{padding:6px 12px;border-radius:15px;background:rgba(16,18,23,.7);border:1.5px solid rgba(255,255,255,.22);color:#cfd3da;font-size:12px;font-weight:700}
  #mtab .t.on{background:#f0b23a;border-color:#f0b23a;color:#1a1300}
  #mmap{position:fixed;right:10px;top:calc(46px + env(safe-area-inset-top));z-index:29;border-radius:10px;border:1px solid rgba(255,255,255,.25);background:rgba(10,12,16,.82);display:none}`;
 document.head.appendChild(st);
 const bar=document.createElement('div');bar.id='mtab';bar.className='pb';
 for(const k of ['A','B','C']){const b=document.createElement('div');b.className='t pb'+(k===__MAPSEL?' on':'');b.textContent=MAPS[k].name;
  b.addEventListener('pointerdown',e=>{e.stopPropagation();if(k!==__MAPSEL)location.search='?m='+k;},true);bar.appendChild(b);}
 const q=document.createElement('div');q.className='t pb';q.textContent='図';
 q.addEventListener('pointerdown',e=>{e.stopPropagation();mv=!mv;cv.style.display=mv?'block':'none';window.SE&&SE.play('ui_map',{vol:.8});},true);bar.appendChild(q);
 document.body.appendChild(bar);
 const cv=document.createElement('canvas');cv.id='mmap';cv.className='pb';cv.width=cv.height=176;document.body.appendChild(cv);
 let mv=false;const X=x=>(x+22)*4,Y=z=>(22-z)*4;
 const draw=()=>{if(!mv)return;const g=cv.getContext('2d');g.clearRect(0,0,176,176);
  g.fillStyle='rgba(20,23,29,.9)';g.fillRect(0,0,176,176);
  for(const b of TPS.boxes){if(b.enemy)continue;
   g.fillStyle=b.h>=1.2?'#5b6472':(b.h>=.5?'#8a7a5a':'#6a6a58');if(b.door)g.fillStyle='#8a6a48';
   g.fillRect(X(b.x0),Y(b.z1),(b.x1-b.x0)*4,(b.z1-b.z0)*4);}
  g.strokeStyle='rgba(255,120,110,.55)';g.lineWidth=1;
  for(const k in MAPDEF.routes){const r=MAPDEF.routes[k];g.beginPath();g.moveTo(X(r[0][0]),Y(r[0][1]));
   for(const p of r.slice(1))g.lineTo(X(p[0]),Y(p[1]));g.stroke();}
  for(const e of TPS.enemies){if(!e.g)continue;g.fillStyle=e.down?'#777':'#ff6a5a';
   g.beginPath();g.arc(X(e.g.position.x),Y(e.g.position.z),2.6,0,7);g.fill();
   if(!e.down){g.strokeStyle='#ff9a8a';g.beginPath();g.moveTo(X(e.g.position.x),Y(e.g.position.z));
    g.lineTo(X(e.g.position.x+Math.sin(e.g.rotation.y)*1.6),Y(e.g.position.z+Math.cos(e.g.rotation.y)*1.6));g.stroke();}}
  g.fillStyle='#fff';g.beginPath();g.arc(X(TPS.pos.x),Y(TPS.pos.z),3,0,7);g.fill();};
 setInterval(draw,400);};
"""
R("__padTo();frame();",UI+"__padTo();MAPUI();frame();")

open('dist/review-map.html','w').write(s)
print('ok dist/review-map.html',len(s))
