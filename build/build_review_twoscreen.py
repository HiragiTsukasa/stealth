# 二画面の試作（2026-12-02 Shuji「試しに二画面で作って見せて 下画面は操作版」）→ dist/review-twoscreen.html
# dist/posture-proto.html を読むので、build3.py → build_pp.py のあとに実行する。ゲームのソースは変えない。
# 上画面（54%）: ゲームの画。タップ＝今までの行動（敵を撃つ・自分で姿勢・ドアなど）
# 下画面（46%）: 操作パネル。左半分＝スティック、右半分＝カメラ（2026-12-02 Shuji「左は移動、右はカメラで」）。
#   体力の目盛りと見取り図も置く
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
# 3 指の割り当て（2026-12-02 Shuji「左は移動、右はカメラで」）: 上画面＝タップの行動だけ、
#   下画面の左半分＝スティック、右半分＝カメラ
R("addEventListener('pointerdown',e=>{if(isUI(e.target)||F||ACT.on||SC.on||bOpen)return;e.stopPropagation();F={id:e.pointerId,",
  "addEventListener('pointerdown',e=>{if(isUI(e.target))return;"
  "/* 割り振りはスティック中でも効くように先に（2026-12-02 Shuji「なんで移動中にカメラ変えられないの？」） */"
  "if(e.clientY<window.__SPLIT()){e.stopPropagation();window.__TS&&__TS.down(e);return;}"
  "if(e.clientX>=innerWidth*.5){e.stopPropagation();if(!SC.on)window.__TC&&__TC.down(e);return;}"
  "if(F||ACT.on||SC.on||bOpen)return;e.stopPropagation();F={id:e.pointerId,")
# 4 タップの行動を上画面の指からも呼べるように
R("const onTap=(x,y)=>{tapLog.push","const onTap=window.__onTap=(x,y)=>{tapLog.push")
# 5 白い十字の照準を上画面の中央へ
R("#reticle.on{opacity:1;transform:scale(1)}",
  "#reticle{top:29vh!important}#reticle.on{opacity:1;transform:scale(1)}")
# 6 自分フリックの帯は開かない（武器は下画面の常時表示カルーセルから。2026-12-02 Shuji「武器の切り替えを…常に表示」）
R("const openBand=()=>{if(ACT.on||ACT.carry||bOpen||SC.on)return;",
  "const openBand=()=>{if(1)return;/* 二画面では武器は下の帯（常時表示）から */if(ACT.on||ACT.carry||bOpen||SC.on)return;")

UI=r"""window.__SPLIT=()=>innerHeight*.54;
// カメラを回す（下画面の右パッド用）: 自由カメラの向きを直接動かす（横＝回り込み、縦＝上下）
// 2026-12-02 Shuji「視点移動の制限を無くして/移動による視点制御もなくして/壁際などの視点制御も総じてなくして」
window.__free={yaw:Math.PI,elev:.35,dist:4.8};/* 2026-12-02 Shuji「カメラ近すぎる」で 3.4→4.8 */
const dsOrbit=(dx,dy)=>{const F2=window.__free;F2.yaw-=dx*.008;
 F2.elev=Math.max(-1.52,Math.min(1.52,F2.elev+dy*.006));/* 真上・真下の直前まで（カメラが裏返らないための数値上の留めだけ） */};
// 上画面の指: タップ＝今までの行動（ドラッグでは何もしない）
window.__TS={p:null,down(e){this.p={id:e.pointerId,x:e.clientX,y:e.clientY,mx:0,t:performance.now()};}};
// 下画面の右半分: ドラッグでカメラ
window.__TC={p:null,down(e){this.p={id:e.pointerId,lx:e.clientX,ly:e.clientY,mx:0};}};
addEventListener('pointermove',e=>{
 const p=__TS.p;if(p&&e.pointerId===p.id)p.mx=Math.max(p.mx,Math.hypot(e.clientX-p.x,e.clientY-p.y));
 const c=__TC.p;if(c&&e.pointerId===c.id){const dx=e.clientX-c.lx,dy=e.clientY-c.ly;c.lx=e.clientX;c.ly=e.clientY;
  c.mx=Math.max(c.mx,Math.abs(dx)+Math.abs(dy));if(c.mx>2)dsOrbit(dx,dy);}});
addEventListener('pointerup',e=>{
 const p=__TS.p;if(p&&e.pointerId===p.id){__TS.p=null;
  if(p.mx<14&&performance.now()-p.t<1000)window.__onTap&&__onTap(p.x,p.y);}
 const c=__TC.p;if(c&&e.pointerId===c.id)__TC.p=null;});
// 下画面のパネル（体力・見取り図・スティックの置き場）
window.DSUI=()=>{
 window.__cam=camera;window.__ctr=controls;/* 確認用 */
 // 自由カメラ: 位置はプレイヤーに付いて行くが、向きは右パッドだけで決める。
 // 追従（移動・構え・壁際・のぞき・角）の自動の視点制御は全部使わない（cammodes の camRig を置き換え）。
 // 壁にめり込んで何も見えなくなるのだけ避ける（間に壁があれば手前に縮める。向きは変えない）
 {const ray3=(o,dd,mx)=>{let t=mx;
   for(const b of TPS.boxes){if(b.enemy||b.h<.2)continue;let t0=0,t1=t,ok=true;
    for(const[a0,a1,oa,da]of[[b.x0,b.x1,o.x,dd.x],[0,b.h,o.y,dd.y],[b.z0,b.z1,o.z,dd.z]]){
     if(Math.abs(da)<1e-9){if(oa<a0||oa>a1){ok=false;break;}continue;}
     let u0=(a0-oa)/da,u1=(a1-oa)/da;if(u0>u1)[u0,u1]=[u1,u0];t0=Math.max(t0,u0);t1=Math.min(t1,u1);if(t0>t1){ok=false;break;}}
    if(ok&&t0>0&&t0<t)t=t0;}
   return t;};
  window.camRig=dt=>{const F2=window.__free;
   const P=(window.ACT&&ACT.camP)?ACT.camP(dt):TPS.pos;
   const ty=(PAD.sst==='prone'?.22:PAD.sst==='crouch'?.44:.64);
   const tgt=new THREE.Vector3(P.x,ty,P.z);
   const dir=new THREE.Vector3(Math.sin(F2.yaw)*Math.cos(F2.elev),Math.sin(F2.elev),Math.cos(F2.yaw)*Math.cos(F2.elev));
   const d=Math.max(.6,ray3(tgt,dir,F2.dist)-.12);
   camera.position.set(tgt.x+dir.x*d,Math.max(.12,tgt.y+dir.y*d),tgt.z+dir.z*d);
   camera.lookAt(tgt);controls.target.copy(tgt);
   if(camera.fov!==50){camera.fov=50;camera.updateProjectionMatrix();}};}
 const vOff=()=>{const W=innerWidth,H=innerHeight,oy=Math.round(H*.21);if(!camera.view||camera.view.offsetY!==oy||camera.view.fullWidth!==W){camera.setViewOffset(W,H,0,oy,W,H);camera.updateProjectionMatrix();}}; vOff();setInterval(vOff,300);addEventListener('resize',()=>setTimeout(vOff,50));
 const st=document.createElement('style');st.textContent=`
  #ds{position:fixed;left:0;right:0;top:54vh;bottom:0;z-index:3;
   background:linear-gradient(#232833 0%,#1a1e26 18%,#15181f 100%);border-top:2px solid rgba(140,170,220,.35);
   box-shadow:0 -10px 26px rgba(0,0,0,.55);pointer-events:none}
  #ds .half{position:absolute;top:0;bottom:0;width:50%}
  #ds .sep{position:absolute;left:50%;top:6%;bottom:6%;width:1px;background:rgba(255,255,255,.12)}
  #ds .stkg{position:absolute;left:8%;bottom:8%;width:34vw;height:34vw;border-radius:50%;
   border:2px dashed rgba(255,255,255,.17);display:flex;align-items:center;justify-content:center}
  #ds .stkg i{width:38%;height:38%;border-radius:50%;background:rgba(255,255,255,.05);border:1.5px solid rgba(255,255,255,.12)}
  #ds .camg{position:absolute;right:8%;bottom:8%;width:34vw;height:34vw;border-radius:26px;
   border:2px dashed rgba(140,170,220,.3);display:flex;align-items:center;justify-content:center}
  #ds .camg .ar{width:56%;height:2px;background:rgba(140,170,220,.4);position:relative}
  #ds .camg .ar:before,#ds .camg .ar:after{content:'';position:absolute;top:-5px;border:6px solid transparent}
  #ds .camg .ar:before{left:-10px;border-right-color:rgba(140,170,220,.5)}
  #ds .camg .ar:after{right:-10px;border-left-color:rgba(140,170,220,.5)}
  #dsHp{position:absolute;left:6%;top:7%;width:46%;height:9px;border-radius:5px;background:rgba(255,255,255,.12);overflow:hidden}
  #dsHp i{display:block;height:100%;width:100%;background:#7fc46a;border-radius:5px;transition:width .25s}
  #dsMap{position:absolute;right:4%;top:8%;border-radius:10px;border:1px solid rgba(255,255,255,.22);background:rgba(8,10,14,.6)}
  #dsWp{position:absolute;left:4%;top:16%;width:54%;height:84px;pointer-events:auto;touch-action:none;overflow:hidden;border-radius:14px}
  #dsWp .wbg{position:absolute;inset:0;border-radius:14px;background:rgba(12,14,18,.55);border:1px solid rgba(255,255,255,.18)}
  #dsWp .wit{position:absolute;left:50%;top:50%;width:54px;height:66px;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#e9ebef;transform:translate(-50%,-50%)}
  #dsWp .wit svg{width:60%;height:60%}#dsWp .wit span{font-size:10.5px;font-weight:700;margin-top:1px;white-space:nowrap}
  #dsWp .wfr{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:62px;height:72px;border:2.5px solid #f0b23a;border-radius:12px;box-shadow:0 0 0 1px rgba(0,0,0,.4),0 0 14px rgba(240,178,58,.35);pointer-events:none}`;
 document.head.appendChild(st);
 const ds=document.createElement('div');ds.id='ds';
 ds.innerHTML='<div class="sep"></div><div class="stkg"><i></i></div><div class="camg"><div class="ar"></div></div><div id="dsHp"><i></i></div><canvas id="dsMap" width="132" height="132"></canvas>';
 document.body.appendChild(ds);
 const hp=ds.querySelector('#dsHp i'),cv=ds.querySelector('#dsMap');
 // 武器の横カルーセル（帯と同じ中身・操作。常に表示）（2026-12-02 Shuji「マップの左、hpの下に横カルーセルで」）
 const WL2=['','hg','rf','sr'];/* 帯と同じ並び。中身（絵と名前）は既存の帯 #band から写す */
 const bits=[...document.querySelectorAll('#band .it')].map(el=>el.innerHTML);
 const wpv=document.createElement('div');wpv.id='dsWp';wpv.className='pb';
 wpv.innerHTML='<div class="wbg"></div>'+WL2.map((k,i)=>`<div class="wit" data-i="${i}">${bits[i]||k}</div>`).join('')+'<div class="wfr"></div>';
 ds.appendChild(wpv);
 const wits=[...wpv.querySelectorAll('.wit')],wfr=wpv.querySelector('.wfr');
 const NW=WL2.length,PITCH=68;let coff=0,cdrag=null;
 const mod=v=>((Math.round(v)%NW)+NW)%NW;
 wpv.addEventListener('pointerdown',e=>{e.stopPropagation();cdrag={id:e.pointerId,x:e.clientX,lx:e.clientX,mv:0,o0:coff};},true);
 addEventListener('pointermove',e=>{if(!cdrag||e.pointerId!==cdrag.id)return;e.stopPropagation();
  cdrag.mv=Math.max(cdrag.mv,Math.abs(e.clientX-cdrag.x));coff=cdrag.o0-(e.clientX-cdrag.x)/PITCH;},true);
 addEventListener('pointerup',e=>{if(!cdrag||e.pointerId!==cdrag.id)return;const d=cdrag;cdrag=null;
  if(d.mv<10&&!(window.ACT&&ACT.on)&&!(THUMB.dbg.scope)){const r=wfr.getBoundingClientRect();
   if(e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom){THUMB.dbg.equip(WL2[mod(coff)]);window.SE&&SE.play('ui_equip',{vol:.9});}}},true);
 let lastWk=null,filled=false,lastStep=null;
 const wdraw=()=>{
  if(!filled){const bs=document.querySelectorAll('#band .it');/* 帯はこの後に生まれるので、できてから絵と名前を写す */
   if(bs.length>=NW){wits.forEach((w,i)=>w.innerHTML=bs[i].innerHTML);filled=true;}}
  const stp=mod(coff);if(lastStep!==null&&stp!==lastStep)window.SE&&SE.play('ui_move',{vol:.6});lastStep=stp;
  if(!cdrag){coff+=(Math.round(coff)-coff)*.25;
   const wk=window.THUMB?THUMB.dbg.wk:null;/* 武器がよそで替わった時だけ帯を合わせる */
   if(wk!==lastWk){lastWk=wk;const cur=WL2.indexOf(wk);if(cur>=0)coff=cur;}}
  for(let i=0;i<NW;i++){let rel=(((i-coff)%NW)+NW)%NW;if(rel>NW/2)rel-=NW;
   const x=rel*PITCH,sc=1-Math.min(.3,Math.abs(rel)*.22),op=Math.max(0,1-Math.abs(rel)*.52);
   wits[i].style.transform=`translate(calc(-50% + ${x}px),-50%) scale(${sc.toFixed(3)})`;
   wits[i].style.opacity=op.toFixed(2);}
  requestAnimationFrame(wdraw);};wdraw();
 // 見取り図（壁・敵と視界・自分）
 const X=x=>(x+21)*(132/42),Y=z=>(21-z)*(132/42);
 const HALF2=.87;
 // 2D の視線: 高さ 1.2m 以上の壁でさえぎられるまでの距離（低い物はしゃがめば隠れられるので描かない）
 const ray2=(x,z,dx,dz,mx)=>{let t=mx;
  for(const b of TPS.boxes){if(b.enemy||b.h<1.2)continue;let t0=0,t1=t,ok=true;
   for(const[a0,a1,oa,da]of[[b.x0,b.x1,x,dx],[b.z0,b.z1,z,dz]]){
    if(Math.abs(da)<1e-9){if(oa<a0||oa>a1){ok=false;break;}continue;}
    let u0=(a0-oa)/da,u1=(a1-oa)/da;if(u0>u1)[u0,u1]=[u1,u0];t0=Math.max(t0,u0);t1=Math.min(t1,u1);if(t0>t1){ok=false;break;}}
   if(ok&&t0>0&&t0<t)t=t0;}
  return t;};
 setInterval(()=>{
  const v=Math.max(0,Math.round(window.EAI?EAI.hp:100));hp.style.width=v+'%';
  hp.style.background=v>55?'#7fc46a':(v>28?'#d9b34a':'#d9604a');
  const g=cv.getContext('2d');g.clearRect(0,0,132,132);
  for(const b of TPS.boxes){if(b.enemy)continue;
   g.fillStyle=b.h>=1.2?'#5b6472':(b.h>=.5?'#8a7a5a':'#5f5f50');if(b.door)g.fillStyle='#8a6a48';
   g.fillRect(X(b.x0),Y(b.z1),(b.x1-b.x0)*(132/42),(b.z1-b.z0)*(132/42));}
  for(const e of TPS.enemies){if(!e.g||e.down||e.st&&e.st!=='stand')continue;/* 視界の扇（警戒が上がるほど濃く） */
   const p=e.g.position,a0=e.g.rotation.y,R0=8*(e.alerted?1.25:1);
   g.beginPath();g.moveTo(X(p.x),Y(p.z));
   for(let k=0;k<=14;k++){const a=a0-HALF2+(k/14)*2*HALF2;
    const d=ray2(p.x,p.z,Math.sin(a),Math.cos(a),R0);
    g.lineTo(X(p.x+Math.sin(a)*d),Y(p.z+Math.cos(a)*d));}
   g.closePath();g.fillStyle=`rgba(255,106,90,${(.09+.3*(e.g2||0)).toFixed(2)})`;g.fill();}
  for(const e of TPS.enemies){if(!e.g)continue;g.fillStyle=e.down?'#777':'#ff6a5a';
   g.beginPath();g.arc(X(e.g.position.x),Y(e.g.position.z),2.4,0,7);g.fill();}
  g.fillStyle='#fff';g.beginPath();g.arc(X(TPS.pos.x),Y(TPS.pos.z),2.8,0,7);g.fill();},350);
};
"""
R("__padTo();frame();",UI+"__padTo();DSUI();frame();")

open('dist/review-twoscreen.html','w').write(s)
print('ok dist/review-twoscreen.html',len(s))
