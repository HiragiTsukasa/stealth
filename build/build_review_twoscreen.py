# 二画面の試作（2026-12-02 Shuji「試しに二画面で作って見せて 下画面は操作版」）→ dist/review-twoscreen.html
# dist/posture-proto.html を読むので、build3.py → build_pp.py のあとに実行する。ゲームのソースは変えない。
# 上画面（54%）: ゲームの画。タップ＝今までの行動（敵を撃つ・自分で姿勢・ドアなど）、ドラッグ＝カメラを回す
# 下画面（46%）: 操作パネル。どこを触ってもそこがスティック。体力の目盛りと見取り図も置く
# 描画は全画面のまま下をパネルで隠し、カメラの見える範囲を上へずらす（setViewOffset 0.07H→0.24H）。
# 画面座標の計算（タップの判定・照準の輪など）はカメラの行列に含まれるのでそのまま合う。
s=open('dist/posture-proto.html').read()
def R(a,b):
    global s;assert s.count(a)==1,a;s=s.replace(a,b)

# 1 見える範囲を上半分の中央へ
assert s.count("Math.round(H*.07)")==2  # 条件と設定の 2 か所（同じ行）
s=s.replace("Math.round(H*.07)","Math.round(H*.21)")
# 2 下画面のタップでは世界のものに触らない
R("if(tap)onTap(x,y);","if(tap&&y<window.__SPLIT())onTap(x,y);")
# 3 上画面の指はスティックにしない（ドラッグ＝カメラ、タップ＝行動）。スティックは下画面だけ
R("addEventListener('pointerdown',e=>{if(isUI(e.target)||F||ACT.on||SC.on||bOpen)return;e.stopPropagation();F={id:e.pointerId,",
  "addEventListener('pointerdown',e=>{if(isUI(e.target)||F||ACT.on||SC.on||bOpen)return;"
  "if(e.clientY<window.__SPLIT()){window.__TS&&__TS.down(e);return;}e.stopPropagation();F={id:e.pointerId,")
# 4 タップの行動を上画面の指からも呼べるように
R("const onTap=(x,y)=>{tapLog.push","const onTap=window.__onTap=(x,y)=>{tapLog.push")
# 5 白い十字の照準を上画面の中央へ
R("#reticle.on{opacity:1;transform:scale(1)}",
  "#reticle{top:29vh!important}#reticle.on{opacity:1;transform:scale(1)}")

UI=r"""window.__SPLIT=()=>innerHeight*.54;
// 上画面の指: ドラッグでカメラを回す・タップは今までの行動
window.__TS={p:null,down(e){this.p={id:e.pointerId,x:e.clientX,y:e.clientY,lx:e.clientX,ly:e.clientY,mx:0,t:performance.now()};}};
addEventListener('pointermove',e=>{const p=__TS.p;if(!p||e.pointerId!==p.id)return;
 const dx=e.clientX-p.lx,dy=e.clientY-p.ly;p.lx=e.clientX;p.ly=e.clientY;
 p.mx=Math.max(p.mx,Math.hypot(e.clientX-p.x,e.clientY-p.y));
 if(p.mx>8){window.__camDrag=1;
  const off=camera.position.clone().sub(controls.target);const sp2=new THREE.Spherical().setFromVector3(off);
  sp2.theta-=dx*.0075;sp2.phi=Math.max(.25,Math.min(Math.PI*.49,sp2.phi-dy*.006));
  camera.position.copy(controls.target).add(new THREE.Vector3().setFromSpherical(sp2));}});
addEventListener('pointerup',e=>{const p=__TS.p;if(!p||e.pointerId!==p.id)return;__TS.p=null;window.__camDrag=0;
 if(p.mx<14&&performance.now()-p.t<1000)window.__onTap&&__onTap(p.x,p.y);});
// 下画面のパネル（体力・見取り図・スティックの置き場）
window.DSUI=()=>{
 window.__cam=camera;window.__ctr=controls;/* 確認用 */
 const vOff=()=>{const W=innerWidth,H=innerHeight,oy=Math.round(H*.21);if(!camera.view||camera.view.offsetY!==oy||camera.view.fullWidth!==W){camera.setViewOffset(W,H,0,oy,W,H);camera.updateProjectionMatrix();}}; vOff();setInterval(vOff,300);addEventListener('resize',()=>setTimeout(vOff,50));
 const st=document.createElement('style');st.textContent=`
  #ds{position:fixed;left:0;right:0;top:54vh;bottom:0;z-index:3;
   background:linear-gradient(#232833 0%,#1a1e26 18%,#15181f 100%);border-top:2px solid rgba(140,170,220,.35);
   box-shadow:0 -10px 26px rgba(0,0,0,.55);pointer-events:none}
  #ds .stkg{position:absolute;left:7%;bottom:9%;width:34vw;height:34vw;border-radius:50%;
   border:2px dashed rgba(255,255,255,.17);display:flex;align-items:center;justify-content:center}
  #ds .stkg i{width:38%;height:38%;border-radius:50%;background:rgba(255,255,255,.05);border:1.5px solid rgba(255,255,255,.12)}
  #dsHp{position:absolute;left:6%;top:7%;width:46%;height:9px;border-radius:5px;background:rgba(255,255,255,.12);overflow:hidden}
  #dsHp i{display:block;height:100%;width:100%;background:#7fc46a;border-radius:5px;transition:width .25s}
  #dsMap{position:absolute;right:4%;top:8%;border-radius:10px;border:1px solid rgba(255,255,255,.22);background:rgba(8,10,14,.6)}`;
 document.head.appendChild(st);
 const ds=document.createElement('div');ds.id='ds';
 ds.innerHTML='<div class="stkg"><i></i></div><div id="dsHp"><i></i></div><canvas id="dsMap" width="132" height="132"></canvas>';
 document.body.appendChild(ds);
 const hp=ds.querySelector('#dsHp i'),cv=ds.querySelector('#dsMap');
 const X=x=>(x+21)*(132/42),Y=z=>(21-z)*(132/42);
 setInterval(()=>{
  const v=Math.max(0,Math.round(window.EAI?EAI.hp:100));hp.style.width=v+'%';
  hp.style.background=v>55?'#7fc46a':(v>28?'#d9b34a':'#d9604a');
  const g=cv.getContext('2d');g.clearRect(0,0,132,132);
  for(const b of TPS.boxes){if(b.enemy)continue;
   g.fillStyle=b.h>=1.2?'#5b6472':(b.h>=.5?'#8a7a5a':'#5f5f50');if(b.door)g.fillStyle='#8a6a48';
   g.fillRect(X(b.x0),Y(b.z1),(b.x1-b.x0)*(132/42),(b.z1-b.z0)*(132/42));}
  for(const e of TPS.enemies){if(!e.g)continue;g.fillStyle=e.down?'#777':'#ff6a5a';
   g.beginPath();g.arc(X(e.g.position.x),Y(e.g.position.z),2.4,0,7);g.fill();}
  g.fillStyle='#fff';g.beginPath();g.arc(X(TPS.pos.x),Y(TPS.pos.z),2.8,0,7);g.fill();},350);
};
"""
R("__padTo();frame();",UI+"__padTo();DSUI();frame();")

open('dist/review-twoscreen.html','w').write(s)
print('ok dist/review-twoscreen.html',len(s))
