# 部屋と人の配置の作り直し案（2026-12-02 Shuji「部屋と人の配置を作り直して」）→ dist/review-map.html
# dist/posture-proto.html を読むので、build3.py → build_pp.py のあとに実行する。
# ゲームのソースは変えず、このページの中だけで 地形・敵の配置・巡回ルート・開始位置を差し替える。
# 上のタブで 案A（倉庫）/ 案B（中庭の屋敷）/ 案C（市街の路地）を切り替え（切り替えは読み直し）。「図」で見取り図。
# 操作・敵の見張り（一通り）は本体そのまま。
import re
s=open('dist/posture-proto.html').read()
def R(a,b):
    global s;assert s.count(a)==1,a;s=s.replace(a,b)

# ---------- 3 案の配置データ（壁・低い遮蔽・置き箱・柱 / 敵 / ドア / 隠せる箱 / 巡回 / 開始位置） ----------
MAPJS=r"""
// 配置の 3 案。boxes は [x,z,幅,奥行き,高さ,材質]、enemies は [x,z,向き]、doors は door() の引数、
// crates は隠せる木箱、routes は敵の番号→巡回の点、spawn は開始位置（南側スタートで統一）
window.MAPS={
A:{name:'A 倉庫',spawn:[0,-17],
 boxes:[[0,20,40,.6,2.2,'wall'],[0,-20,40,.6,2.2,'wall'],[20,0,.6,40,2.2,'wall'],[-20,0,.6,40,2.2,'wall'],
  [-6,5,8,.6,1.6,'wall'],[6,5,8,.6,1.6,'wall'],[-2,10,8,.6,1.6,'wall'],[10,10,6,.6,1.6,'wall'],
  [15.4,-9,5.2,.35,1.6,'dark'],[15.4,-15,5.2,.35,1.6,'dark'],[18,-12,.35,6.35,1.6,'dark'],
  [-12,-3,6,.35,.55,'low'],[2,-10,2.2,.3,.55,'low'],[-7,-4,2.4,.3,.55,'low'],
  [1.5,7.5,.6,.6,.6,'crate'],[-4,13.4,.7,.7,.7,'crate'],[-15,-9,.7,.7,1.2,'crate'],
  [-10,-12,.5,.5,1.8,'pillar'],[-2,-14,.5,.5,1.8,'pillar'],[8,-4,.5,.5,1.8,'pillar']],
 enemies:[[0,8.6,Math.PI],[-16,2,Math.PI],[16,-12,-Math.PI/2],[4.5,7.5,0],[16.5,13,-2.4],[8,-16,Math.PI/2]],
 doors:[[12.8,-12,-Math.PI/2,2.7,2.7]],
 crates:[[-3,-7,0],[4.5,13.5,0],[-13,7.5,.3]],
 routes:{1:[[-16,2],[-16,-12]],3:[[4.5,7.5],[4.5,12.5],[-8,12.5]],5:[[8,-16],[16.5,-16]]}},
B:{name:'B 中庭の屋敷',spawn:[0,-17.5],
 boxes:[[0,20,40,.6,2.2,'wall'],[0,-20,40,.6,2.2,'wall'],[20,0,.6,40,2.2,'wall'],[-20,0,.6,40,2.2,'wall'],
  [-4,1,4,.3,.55,'low'],[4,1,4,.3,.55,'low'],[-4,11,4,.3,.55,'low'],[4,11,4,.3,.55,'low'],
  [-6,6,.3,10,.55,'low'],[6,6,.3,10,.55,'low'],[0,6,2.2,1.4,.55,'low'],
  [0,14,9.4,.35,1.6,'wall'],[-14.65,14,11.1,.35,1.6,'wall'],[14.65,14,11.1,.35,1.6,'wall'],[0,17,.35,6,1.6,'wall'],
  [-13,-5,.35,8,1.6,'wall'],[13,-5,.35,8,1.6,'wall'],
  [-8,-10,3,.3,.55,'low'],[5,-12,.3,3,.55,'low'],[11,-14,.7,.7,.7,'crate']],
 enemies:[[-9,-1,Math.PI/2],[9,12,-Math.PI/2],[-7,17,Math.PI],[7,17,Math.PI],[0,13.2,Math.PI],[-16,-10,0]],
 doors:[[-7,14,Math.PI,2,2],[7,14,Math.PI,2,2]],
 crates:[[-3,-13,0],[10,-7,.2],[-11,18,0]],
 routes:{0:[[-9,-1],[9,-1],[9,12],[-9,12]],1:[[9,12],[-9,12],[-9,-1],[9,-1]],5:[[-16,-10],[-16,2],[-10,6]]}},
C:{name:'C 市街の路地',spawn:[0,-16],
 boxes:[[0,20,40,.6,2.2,'wall'],[0,-20,40,.6,2.2,'wall'],[20,0,.6,40,2.2,'wall'],[-20,0,.6,40,2.2,'wall'],
  [-8,-7,8,10,1.9,'dark'],[9,-9,10,8,1.9,'dark'],[-10,9,8,10,1.9,'dark'],[7,7,10,8,1.9,'dark'],
  [-2,-4,2,.3,.55,'low'],[3,1.9,.3,2.2,.55,'low'],
  [15,6,.7,.7,.7,'crate'],[-16,-14,.7,.7,1.1,'crate'],
  [1,16.8,.5,.5,1.8,'pillar'],[17.5,-13,.5,.5,1.8,'pillar']],
 enemies:[[-16,.5,Math.PI/2],[16.5,-16,0],[-17,-5,0],[-5,5,Math.PI],[14.5,8,-Math.PI/2],[12,-16,-Math.PI/2]],
 doors:[[-1,4,Math.PI,2.7,2.4]],
 crates:[[-5,1.3,.1],[13,-2,0],[-16,12,.2]],
 routes:{0:[[-16,.5],[16,.5]],1:[[16.5,-16],[16.5,12]],2:[[-17,-5],[-17,16.5],[-2,16.5]]}}};
window.__MAPSEL=(new URLSearchParams(location.search).get('m'))||'A';
window.MAPDEF=MAPS[__MAPSEL]||MAPS.A;
"""
R("window.EAI={on:true,hp:100};",MAPJS+"window.EAI={on:true,hp:100};")

# 地形を差し替え（外周も MAPDEF 側に持たせた）
m=re.search(r" // perimeter.*?(?= // ---------- 何もしない敵とドア)",s,re.S)
assert m
s=s[:m.start()]+" for(const bx of MAPDEF.boxes)box(...bx);\n"+s[m.end():]
# 敵・ドア・隠せる箱を差し替え
R("for(const[x,z,ry]of[[-2.6,-10,0],[1.6,-12,.4],[4.4,-10,-.5],[-6.5,7.5,Math.PI/2],[7,4,Math.PI],[-12,-6,2.2]])",
  "for(const[x,z,ry]of MAPDEF.enemies)")
R(" door(-2,-16,Math.PI,3,3);door(-14.5,3,-Math.PI/2,3,3);door(14,4,Math.PI/2,2.5,2.5);",
  " for(const dd of MAPDEF.doors)door(...dd);")
R(" crate(-4.5,-12.5,0);crate(8.5,-4,Math.PI/2);crate(-9,9,.3);",
  " for(const cc of MAPDEF.crates)crate(...cc);")
# 巡回ルートを配置データから
R("const ROUTES={1:[[1.6,-12],[5.5,-12.5],[5.5,-15.5],[1.0,-15.5]],3:[[-6.5,7.5],[-6,11.5]],5:[[-12,-6],[-9.5,-8.5],[-14,-8]]};",
  "const ROUTES=window.MAPDEF.routes;")

# タブ（案の切り替え）・見取り図・開始位置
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
 q.addEventListener('pointerdown',e=>{e.stopPropagation();mv=!mv;cv.style.display=mv?'block':'none';},true);bar.appendChild(q);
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
