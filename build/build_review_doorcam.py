# ドアを覗くときのカメラ 案の比較ページ（2026-11-28 Shuji「ドア覗き後のカメラワークの候補を教えて」）
# dist/posture-proto.html を読むので、build3.py → build_pp.py のあとに実行する
# ゲームのソースは変えず、このページの中だけでカメラを案ごとに変える。ドアの前で自動で覗くのをくり返す（案のボタンで切り替え）。ドアの向こうに敵を 2 人置く
import re
s=open('dist/posture-proto.html').read().replace("__padTo();frame();","window.__classic=1;/* 比較・試作ページは前の操作のまま（親指 1 本の操作 thumb.js を使わない） */__padTo();frame();",1)
if 'Shuji「bで入れて」' in s:
    # 案B（目線）を本体に入れた（2026-11-28）ので、このページは作り直さない（dist/review-doorcam.html は決める前のもの）
    print('skip: 案B は本体に入れ済み');raise SystemExit
def R(a,b):
    global s;assert s.count(a)==1,a;s=s.replace(a,b)
a="__padTo();frame();"
inj=r"""
{
const st=document.createElement('style');st.textContent=`#dcbar{position:fixed;left:8px;right:8px;top:calc(8px + env(safe-area-inset-top));z-index:50;display:flex;flex-direction:column;gap:5px;font-family:-apple-system,"Hiragino Sans",sans-serif}
 #dcbar .row{display:grid;grid-template-columns:repeat(4,1fr);gap:5px}
 #dcbar .b{padding:8px 3px;border-radius:10px;background:rgba(20,22,27,.82);border:1px solid #4a505c;color:#e8eaee;font-size:12.5px;text-align:center;transition:background .2s,border-color .2s}
 #dcbar .b.on{background:#f2a93b;border-color:#f2a93b;color:#1b1b1b;font-weight:700}
 #dcbar .d{padding:7px 10px;border-radius:10px;background:rgba(20,22,27,.78);color:#d8dbe1;font-size:12px;line-height:1.55}#dcbar .d b{color:#f2a93b}
 #pad,#pstate,#ctx,#aaov{display:none!important}`;document.head.appendChild(st);
const bar=document.createElement('div');bar.id='dcbar';document.body.appendChild(bar);
const OPT={
 A:{n:'今のまま',d:'<b>今のまま</b>：覗いている間もカメラは体の後ろ。体と柱で隙間の向こうはほとんど見えない'},
 B:{n:'B 目線',d:'<b>案B 目線になる</b>：ドアが開くと、カメラが目の位置へ入り、隙間から向こうを見る（体は見えない）。閉め始めると元のカメラへ戻る'},
 C:{n:'C 向こうを映す',d:'<b>案C 向こうの様子を映す</b>：ドアが開くと、カメラが壁の上へ上がり、ドアの向こうを見下ろす（隙間から見えたことにして、向こうの敵の位置が分かる）。閉め始めると元のカメラへ戻る'},
 D:{n:'D 小窓',d:'<b>案D 小窓で見せる</b>：カメラは今のまま。ドアが開くと、画面の上に小窓が広がり、目の位置から隙間の向こうを映す。閉め始めると小窓が縮んで消える'}};
let cur='B';
const eyeOf=()=>{root.updateMatrixWorld(true);const eye=B.head.localToWorld(new THREE.Vector3(0,.02,.12));const q=B.head.getWorldQuaternion(new THREE.Quaternion());const f=new THREE.Vector3(0,0,1).applyQuaternion(q);f.y=0;f.normalize();return{eye,f};};
const row=document.createElement('div');row.className='row';bar.appendChild(row);const desc=document.createElement('div');desc.className='d';bar.appendChild(desc);
for(const k of Object.keys(OPT)){const b=document.createElement('div');b.className='b';b.textContent=OPT[k].n;b.dataset.k=k;b.onclick=()=>{cur=k;apply();};row.appendChild(b);}
const apply=()=>{row.querySelectorAll('.b').forEach(b=>b.classList.toggle('on',b.dataset.k===cur));desc.innerHTML=OPT[cur].d+'<br>ドアの前で、自動で覗くのをくり返します（ドアの向こうに敵が 2 人）';};apply();
// ドアの向こうに敵を 2 人
const dr=TPS.doors[0];const fw=[Math.sin(dr.ry),Math.cos(dr.ry)],rt=[Math.cos(dr.ry),-Math.sin(dr.ry)];
for(const[i,lx,lz]of[[1,-.5,1.6],[2,.9,2.7]]){const e=TPS.enemies[i];const x=dr.x+rt[0]*lx+fw[0]*lz,z=dr.z+rt[1]*lx+fw[1]*lz;e.g.position.set(x,0,z);e.g.rotation.y=dr.ry+Math.PI+(i===1?.6:-.4);const c=e.col;c.x0=x-.16;c.x1=x+.16;c.z0=z-.16;c.z1=z+.16;}
const ssf=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x);};
// カメラ: いつものカメラのあとで、覗いている間だけ案のカメラへなめらかに寄せる（ドアが開く 0.9〜1.7 秒で寄り、閉め始める 3.7〜4.5 秒で戻る）
const V=THREE.Vector3;const rig0=window.camRig;
window.camRig=dt=>{rig0(dt);const A=ACT.on;if(!A||A.clip!=='g_peek'||cur==='A'||cur==='D')return;const t=__ACTdbg.mt;const w=ssf((t-.9)/.8)*(1-ssf((t-3.7)/.8));if(w<=0)return;
 root.updateMatrixWorld(true);const eye=B.head.localToWorld(new V(0,.02,.12));const q=B.head.getWorldQuaternion(new THREE.Quaternion());const f=new V(0,0,1).applyQuaternion(q);f.y=0;f.normalize();
 let pos,look;
 if(cur==='B'){pos=eye.clone().addScaledVector(f,.08);look=eye.clone().addScaledVector(f,3).add(new V(0,-.15,0));}
 else{const c=new V(dr.x,0,dr.z),F=new V(fw[0],0,fw[1]);pos=c.clone().addScaledVector(F,-.6).add(new V(0,2.5,0));look=c.clone().addScaledVector(F,2.2).add(new V(0,.2,0));}
 const L=controls.target.clone();camera.position.lerp(pos,w);L.lerp(look,w);camera.lookAt(L);};
const pip=new THREE.PerspectiveCamera(62,4/3,.03,60);const frm=document.createElement('div');frm.style.cssText='position:fixed;z-index:9;border:2px solid rgba(255,255,255,.9);border-radius:6px;box-shadow:0 0 8px rgba(0,0,0,.6);pointer-events:none;opacity:0';document.body.appendChild(frm);
const r0=renderer.render.bind(renderer);
renderer.render=(sc,cam)=>{r0(sc,cam);const A=ACT.on;let w=0;if(cur==='D'&&A&&A.clip==='g_peek'){const t=__ACTdbg.mt;w=ssf((t-1.0)/.5)*(1-ssf((t-3.7)/.5));}
 frm.style.opacity=w>.01?1:0;if(w<=.01)return;const W=innerWidth,H=innerHeight;const pw=Math.round(W*.62*w),ph=Math.round(pw*.75),x=Math.round((W-pw)/2),yTop=Math.round(H*.2+(W*.62*.75-ph)/2);
 Object.assign(frm.style,{left:(x-2)+'px',top:(yTop-2)+'px',width:pw+'px',height:ph+'px'});
 const{eye,f}=eyeOf();pip.position.copy(eye.clone().addScaledVector(f,.08));pip.lookAt(eye.clone().addScaledVector(f,3).add(new THREE.Vector3(0,-.15,0)));pip.aspect=pw/ph;pip.updateProjectionMatrix();
 const ac=renderer.autoClear;renderer.autoClear=false;renderer.setScissorTest(true);renderer.setScissor(x,H-yTop-ph,pw,ph);renderer.setViewport(x,H-yTop-ph,pw,ph);renderer.clear();r0(sc,pip);
 renderer.setScissorTest(false);renderer.setViewport(0,0,W,H);renderer.autoClear=ac;};
// 自動の実演: ドアの前に立つ → 覗く → 終わって 1.6 秒待つ → くり返す
let ph=0,tw=0;const lane=()=>{const p=[dr.x-fw[0]*.85,dr.z-fw[1]*.85];TPS.pos.set(p[0],0,p[1]);PAD.Y=PAD.C=PAD.H=PAD.tgt=dr.ry;PAD.vY=PAD.vC=PAD.vH=0;__camC.yaw=dr.ry+Math.PI;};
lane();(function loop(){requestAnimationFrame(loop);if(ACT.on)return;tw+=1/60;if(tw>1.6){tw=0;lane();const op=ACT.opts.find(o=>o[0]==='覗く');if(op){const A=op[1]();if(A)ACT.start(A);}}})();
}
"""
R(a,inj+a)
s=re.sub(r"<title>[^<]*</title>","<title>ドアを覗くカメラ</title>",s,count=1)
open('dist/review-doorcam.html','w').write(s);print('ok')
