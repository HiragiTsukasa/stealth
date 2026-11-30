# 手に持つ銃の見た目の見比べページ（2026-11-30 Shuji「これ、なんで銃のビジュアル変わってるの？」）→ dist/review-gunlook.html
# 見せるもの: 拳銃・小銃を構えたキャラと銃だけ（モーション一覧の見せ方で、銃に寄って回る）。構えはゲームと同じ（立って止まって構える cb_s_hg・cb_s_rf）
# 案: 元の銃（のぞく操作を入れる前）／今（照準器付きの銃。普通の塗り・輪郭線なし）／案（照準器付きの形のまま、ゲームと同じアニメ調の塗りと輪郭線）
# build_review_motions.py の作り方（ゲームの姿勢の計算・モーション一覧の画面）をそのまま使い、見せるモーションを 拳銃・小銃の構えだけにする
import json,re
src=open('build/build_review_motions.py').read()
src=src[:src.index("open('dist/review-motions.html','w')")]
g={};exec(src,g);s=g['s']
c=s.replace("const list=MOTIONS.filter(m=>m.id!=='pad')","const list=MOTIONS.filter(m=>['cb_s_hg','cb_s_rf'].includes(m.id))",1)
c=c.replace("setTimeout(()=>pick('idle'),200);}","setTimeout(()=>pick('cb_s_rf'),200);}",1)
c=c.replace('<div class="k">モーション一覧</div>','<div class="k">手に持つ銃の見た目</div>',1)
gl=r"""
setTimeout(()=>{
 // 手に持つ銃: ゲームと同じ置き方（ads_vm.js の銃を、銃の座標の照準の後ろに合わせて置く）。手はキャラの手のまま
 const skinV=new THREE.MeshPhysicalMaterial({color:0xd8a88c,roughness:.52});const suitV=new THREE.MeshStandardMaterial({color:0x1b1d23,roughness:.8});
 const VMS=makeVM(THREE,skinV,suitV);const VMR={hg:new THREE.Group(),rf:new THREE.Group(),sr:new THREE.Group()};VMR.hg.add(VMS.VH);VMR.rf.add(VMS.VR);VMR.sr.add(VMS.VS);scene.add(VMR.hg,VMR.rf,VMR.sr);[VMS.SLH,VMS.SRH,...VMS.SRA].forEach(m=>m.visible=false);
 [...VMS.ARMS,...VMS.HN,...VMS.RN].forEach(m=>m.visible=false);VMS.setHands('smooth');[...VMS.HN,...VMS.RN].forEach(m=>m.visible=false);
 const QY=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),Math.PI);
 const LOFF={hg:new THREE.Matrix4().compose(new THREE.Vector3(0,.0515,-.312),QY,new THREE.Vector3(1,1,1)),rf:new THREE.Matrix4().compose(new THREE.Vector3(0,.074,.054),QY,new THREE.Vector3(1,1,1)),sr:new THREE.Matrix4().compose(new THREE.Vector3(0,.049,.056),QY,new THREE.Vector3(1,1,1))};
 const GG={hg:HG,rf:RF,sr:RF};let SRON=false;/* 小銃の構えのとき 狙撃銃（ボルトアクション）を持たせる */
 const hideP=m=>m.parent===HG||m.parent===RF;
 // アニメ調: ゲームと同じ toonOf の塗りと、輪郭線（outlineMat）を足す
 const vmMs=[];const skip=new Set([...VMS.ARMS,...VMS.HN,...VMS.RN]);
 [VMS.VH,VMS.VR].forEach(gr=>gr.traverse(o=>{if(o.isMesh&&!skip.has(o)&&o.material.isMeshStandardMaterial){o.userData.m0=o.material;const ol=new THREE.Mesh(o.geometry,outlineMat);ol.visible=false;o.add(ol);o.userData.ol=ol;vmMs.push(o);}}));
 let MODE='vm';
 const bar=document.createElement('div');bar.style.cssText='position:fixed;left:0;right:0;top:calc(96px + env(safe-area-inset-top));z-index:70;display:flex;justify-content:center;gap:4px;font-family:-apple-system,"Hiragino Sans",sans-serif';
 bar.innerHTML=[['orig','元の銃'],['vm','今'],['toon','案: アニメ調'],['pl','キャラ'],['sr','狙撃銃']].map(([k,n])=>`<div data-k="${k}" style="padding:6px 9px;border-radius:15px;font-size:12px;font-weight:700;white-space:nowrap;border:1.5px solid rgba(255,255,255,.22);background:rgba(16,18,23,.7);color:#cfd3da;${k==='pl'?'margin-left:6px':''}">${n}</div>`).join('');document.getElementById('mtop').appendChild(bar);/* モーション一覧の画面は 決まった部分以外を隠すので、上の帯の中に入れる */
 // キャラの表示のオンオフ（2026-11-30 Shuji「プレイヤーのオンオフできるようにして」）: 銃（HG・RF の中）以外のキャラの部分を隠す
 let PL=true;const plB=()=>bar.querySelector('[data-k=pl]');
 const paintPL=()=>{const e=plB();e.style.background=PL?'#f0b23a':'rgba(16,18,23,.7)';e.style.color=PL?'#1a1300':'#cfd3da';e.style.borderColor=PL?'#f0b23a':'rgba(255,255,255,.22)';};
 const inGun=o=>{for(let p=o;p;p=p.parent)if(p===HG||p===RF)return true;return false;};
 // 腕・脚のなめらかな部分（SkinnedMesh）は キャラのまとまり（root）の外に置かれているので、骨がキャラの中にあるものも隠す
 const underRoot=o=>{for(let p=o;p;p=p.parent)if(p===root)return true;return false;};
 const setPL=()=>{const L=[];root.traverse(o=>{if(o.isMesh&&!inGun(o)&&!o.userData.isOutline)L.push(o);});scene.traverse(o=>{if(o.isSkinnedMesh&&o.skeleton&&o.skeleton.bones.length&&underRoot(o.skeleton.bones[0]))L.push(o);});
  for(const o of L){if(o.userData.plv===undefined)o.userData.plv=o.visible;o.visible=PL&&o.userData.plv;}};
 const paintSR=()=>{const e=bar.querySelector('[data-k=sr]');e.style.background=SRON?'#f0b23a':'rgba(16,18,23,.7)';e.style.color=SRON?'#1a1300':'#cfd3da';e.style.borderColor=SRON?'#f0b23a':'rgba(255,255,255,.22)';};
 const setMode=k=>{MODE=k;bar.querySelectorAll('[data-k]:not([data-k=pl]):not([data-k=sr])').forEach(e=>{const on=e.dataset.k===k;e.style.background=on?'#f0b23a':'rgba(16,18,23,.7)';e.style.color=on?'#1a1300':'#cfd3da';e.style.borderColor=on?'#f0b23a':'rgba(255,255,255,.22)';});
  for(const m of vmMs){m.material=k==='toon'?toonOf(m.userData.m0):m.userData.m0;m.userData.ol.visible=k==='toon';}};
 bar.querySelectorAll('[data-k]').forEach(e=>e.addEventListener('pointerdown',ev=>{ev.stopPropagation();if(e.dataset.k==='pl'){PL=!PL;paintPL();setPL();}else if(e.dataset.k==='sr'){SRON=!SRON;paintSR();}else setMode(e.dataset.k);}));
 const P=new THREE.Vector3(),Q=new THREE.Quaternion(),S=new THREE.Vector3();
 // キャラの左手の位置もゲームと同じに（小銃は弾倉から離して前の覆いの銃口寄り、狙撃銃は銃床の前）。元の銃のときは元の位置
 const L0=GUN.rf.L.c.slice();
 const place=()=>{const orig=MODE==='orig';GUN.rf.L.c=orig?L0:(SRON?[.004,-.036,.55]:[.004,-.018,.5]);for(const m of gunList)if(hideP(m))m.visible=orig;
  for(const k of['hg','rf','sr']){const R=VMR[k];R.visible=!orig&&GG[k].visible&&(k==='hg'||(k==='sr')===SRON);if(!R.visible)continue;GG[k].updateWorldMatrix(true,false);GG[k].matrixWorld.clone().multiply(LOFF[k]).decompose(P,Q,S);R.position.copy(P);R.quaternion.copy(Q);R.scale.copy(S);}};
 const r0=renderer.render.bind(renderer);renderer.render=(a,b)=>{place();r0(a,b);};
 // カメラ: 銃に寄る（キャラのまわりを回る向きはそのまま、銃から 1.5m）
 const rig0=window.camRig;window.camRig=dt=>{rig0(dt);const gk=HG.visible?'hg':'rf';const G=GG[gk].localToWorld(gk==='hg'?new THREE.Vector3(0,.03,.07):new THREE.Vector3(0,.03,SRON?.45:.35));const d=camera.position.clone().sub(G).normalize();camera.position.copy(G).addScaledVector(d,1.5);camera.lookAt(G);};
 setMode('vm');paintPL();paintSR();window.__gl={setMode,get pl(){return PL}};{const rb=document.querySelector('[data-a=rot]');if(rb)rb.click();}/* 自動で回るのは止めておく（ドラッグで回せる） */
},1500);
"""
a="__padTo();frame();"
assert c.count(a)==1
c=c.replace(a,gl+a)
c=re.sub(r"<title>[^<]*</title>","<title>手に持つ銃の見た目</title>",c,count=1)
open('dist/review-gunlook.html','w').write(c);print('ok gunlook')
