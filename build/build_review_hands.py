# のぞいたときの手の見比べページ（2026-11-30 Shuji「ちょっと手の造形が気持ち悪いな…滑らかにできないか」）→ dist/review-hands.html
# 見せるもの: のぞいたときの目の前の銃（拳銃・小銃）と手だけ。ほかの物・敵・操作は入れない（CLAUDE.md の 10）
# 案: 今まで（丸い玉と棒の組み合わせ）／なめらか（指・手のひらを溶け合わせた素手）／手袋（同じ形の黒い革の手袋）
# 銃と手の作りは src/js/ads_vm.js（review-ads.html と同じもの）。光・映り込み・肌の色はゲームと同じ
vm = open('src/js/ads_vm.js').read()
html = r"""<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover,user-scalable=no">
<title>のぞいたときの手</title>
<style>
html,body{margin:0;height:100%;overflow:hidden;background:#2a2d33;touch-action:none;-webkit-user-select:none;user-select:none;font-family:-apple-system,"Hiragino Sans",sans-serif}
canvas{display:block}
.bar{position:fixed;left:0;right:0;display:flex;justify-content:center;gap:6px;z-index:5;pointer-events:none}
#b1{top:calc(8px + env(safe-area-inset-top))}#b2{bottom:calc(16px + env(safe-area-inset-bottom))}
.t{pointer-events:auto;padding:7px 14px;border-radius:16px;background:rgba(16,18,23,.7);border:1.5px solid rgba(255,255,255,.22);color:#cfd3da;font-size:13px;font-weight:700;white-space:nowrap}
.t.on{background:#f0b23a;border-color:#f0b23a;color:#1a1300}
#rs{position:fixed;right:14px;bottom:calc(64px + env(safe-area-inset-bottom));width:42px;height:42px;border-radius:50%;background:rgba(16,18,23,.7);border:1.5px solid rgba(255,255,255,.22);color:#fff;font-size:20px;display:flex;align-items:center;justify-content:center;z-index:5;opacity:0;transition:opacity .3s;pointer-events:none}
#rs.on{opacity:1;pointer-events:auto}
#hp{position:fixed;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.45);z-index:9;opacity:0;pointer-events:none;transition:opacity .25s}
#hp.on{opacity:1;pointer-events:auto}
#hp div{background:#1b1e24;color:#e4e7ec;border-radius:14px;padding:16px 18px;width:min(300px,80vw);font-size:14px;line-height:1.7}
#hp b{color:#f0b23a}
</style>
<script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js","three/addons/":"https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/"}}</script>
</head><body>
<div class="bar" id="b1"><div class="t on" data-w="hg">拳銃</div><div class="t" data-w="rf">小銃</div><div class="t" id="q">?</div></div>
<div class="bar" id="b2"><div class="t" data-h="old">今まで</div><div class="t on" data-h="smooth">なめらか</div><div class="t" data-h="glove">手袋</div></div>
<div id="rs">↺</div>
<div id="hp"><div><b>ドラッグ</b>＝銃を回して、手を横や下からも見る<br><b>↺</b>＝のぞいたときの見え方へ戻す<br><br>下のタブ: 今まで／なめらかな素手／同じ形の黒い革の手袋</div></div>
<script type="module">
import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
/*__VM__*/
const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(2,devicePixelRatio||1));renderer.setSize(innerWidth,innerHeight);
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=0.95;renderer.outputColorSpace=THREE.SRGBColorSpace;document.body.appendChild(renderer.domElement);
const scene=new THREE.Scene();scene.background=new THREE.Color(0x2a2d33);
const pm=new THREE.PMREMGenerator(renderer);scene.environment=pm.fromScene(new RoomEnvironment(),0.04).texture;
scene.add(new THREE.HemisphereLight(0xc9d8ff,0x2a2620,0.55));
const key=new THREE.DirectionalLight(0xfff0e0,2.4);key.position.set(2.2,4,3);scene.add(key);
const rim=new THREE.DirectionalLight(0x9fc0ff,1.6);rim.position.set(-3,2.6,-3);scene.add(rim);
const fill=new THREE.DirectionalLight(0xffffff,0.35);fill.position.set(-2,1,2.5);scene.add(fill);
// 床だけ（目の高さ 1.45m の下）
const fl=new THREE.Mesh(new THREE.PlaneGeometry(60,60),new THREE.MeshStandardMaterial({color:0x7d828c,roughness:.9}));fl.rotation.x=-Math.PI/2;fl.position.y=-1.45;scene.add(fl);
const camera=new THREE.PerspectiveCamera(42,innerWidth/innerHeight,.02,200);camera.rotation.x=-.02;scene.add(camera);
const skin=new THREE.MeshPhysicalMaterial({color:0xd8a88c,roughness:0.52,sheen:0.3,sheenColor:new THREE.Color(0xffc4a8),sheenRoughness:0.5,envMapIntensity:0.5});
const suitM=new THREE.MeshStandardMaterial({color:0x1b1d23,roughness:.8,emissive:0x07080a});
const vm=makeVM(THREE,skin,suitM);
// 銃は目の前（カメラの座標）に置き、ドラッグでは手のあたりを中心に銃ごと回す
const piv={hg:new THREE.Vector3(0,-.085,-.33),rf:new THREE.Vector3(-.01,-.085,-.46)};
const R={hg:new THREE.Group(),rf:new THREE.Group()};
for(const k of['hg','rf']){const inner=new THREE.Group();inner.add(k==='hg'?vm.VH:vm.VR);inner.position.copy(piv[k]).multiplyScalar(-1);R[k].add(inner);camera.add(R[k]);}
let WK='hg',yaw=0,pit=0,ty=0,tp=0;
const setW=k=>{WK=k;document.querySelectorAll('[data-w]').forEach(e=>e.classList.toggle('on',e.dataset.w===k));camera.fov=k==='hg'?42:40;camera.updateProjectionMatrix();};
const setH=k=>{vm.setHands(k);document.querySelectorAll('[data-h]').forEach(e=>e.classList.toggle('on',e.dataset.h===k));};
document.querySelectorAll('[data-w]').forEach(e=>e.addEventListener('pointerdown',ev=>{ev.stopPropagation();setW(e.dataset.w);}));
document.querySelectorAll('[data-h]').forEach(e=>e.addEventListener('pointerdown',ev=>{ev.stopPropagation();setH(e.dataset.h);}));
const hp=document.getElementById('hp');document.getElementById('q').addEventListener('pointerdown',ev=>{ev.stopPropagation();hp.classList.add('on');});hp.addEventListener('pointerdown',ev=>{ev.stopPropagation();hp.classList.remove('on');});
const rs=document.getElementById('rs');rs.addEventListener('pointerdown',ev=>{ev.stopPropagation();ty=tp=0;});
let drag=null;
addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,y0:ty,p0:tp};});
addEventListener('pointermove',e=>{if(!drag)return;ty=drag.y0+(e.clientX-drag.x)*.012;tp=Math.max(-1.3,Math.min(1.3,drag.p0+(e.clientY-drag.y)*.01));});
const up=()=>{drag=null;};addEventListener('pointerup',up);addEventListener('pointercancel',up);
addEventListener('resize',()=>{renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();});
setW('hg');setH('smooth');
let last=performance.now();
function frame(){requestAnimationFrame(frame);const now=performance.now(),dt=Math.min(.05,(now-last)/1000);last=now;
 // 回す量はなめらかに追いかける（ポンと切り替えない）
 const a=1-Math.exp(-dt*12);yaw+=(ty-yaw)*a;pit+=(tp-pit)*a;
 const m=Math.min(1,Math.hypot(yaw,pit));
 for(const k of['hg','rf']){const g=R[k];g.visible=k===WK;g.position.copy(piv[k]);g.position.z-=.12*m;g.rotation.set(pit,yaw,0,'YXZ');}
 vm.upd(WK,1,0);vm.VH.position.set(0,0,0);vm.VR.position.set(0,0,0);vm.VH.rotation.set(0,0,0);vm.VR.rotation.set(0,0,0);
 rs.classList.toggle('on',Math.hypot(ty,tp)>.02);
 renderer.render(scene,camera);}
frame();
window.__hands={setW,setH,set:(y,p)=>{ty=y;tp=p;},get busy(){return Math.hypot(ty-yaw,tp-pit)>.002;}};
</script></body></html>"""
html = html.replace('/*__VM__*/', vm)
open('dist/review-hands.html', 'w').write(html)
print('ok hands')
