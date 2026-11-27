# 壁際から構える 2回目の案の比較ページ（カメラはゲームの構えと同じ肩越し＋レティクル）
s=open('dist/disguise-v26.html').read()
a="__padTo();frame();"
assert s.count(a)==1
inj=r"""
{const st=document.createElement('style');st.textContent=`body>*:not(canvas):not(#wabar):not(#reticle):not(script){display:none!important}
 #wabar{position:fixed;left:8px;right:8px;top:calc(8px + env(safe-area-inset-top));z-index:50;display:flex;flex-direction:column;gap:5px}
 #wabar .row{display:grid;gap:5px}#wabar .r3{grid-template-columns:repeat(3,1fr)}#wabar .r2{grid-template-columns:repeat(2,1fr)}
 #wabar .b{padding:7px 3px;border-radius:10px;background:rgba(20,22,27,.78);border:1px solid #4a505c;color:#e8eaee;font-size:12px;text-align:center;transition:background .2s,border-color .2s}
 #wabar .b.on{background:#f2a93b;border-color:#f2a93b;color:#1b1b1b}
 #wabar .d{padding:6px 9px;border-radius:10px;background:rgba(20,22,27,.72);color:#d8dbe1;font-size:11px;line-height:1.45}#wabar .d b{color:#f2a93b}
 #reticle{position:fixed;left:50%;top:50%;width:34px;height:34px;margin:-17px 0 0 -17px;pointer-events:none;z-index:6;opacity:0;transform:scale(1.6);transition:opacity .2s,transform .25s}#reticle.on{opacity:1;transform:scale(1)}#reticle i{position:absolute;background:#fff;box-shadow:0 0 2px #000,0 0 1px #000}#reticle i:nth-child(1){left:16px;top:0;width:2px;height:10px}#reticle i:nth-child(2){left:16px;bottom:0;width:2px;height:10px}#reticle i:nth-child(3){top:16px;left:0;height:2px;width:10px}#reticle i:nth-child(4){top:16px;right:0;height:2px;width:10px}#reticle b{position:absolute;left:15px;top:15px;width:4px;height:4px;border-radius:50%;background:#ff4d4d;box-shadow:0 0 2px #000}`;
 document.head.appendChild(st);
 const ret=document.createElement('div');ret.id='reticle';ret.innerHTML='<i></i><i></i><i></i><i></i><b></b>';document.body.appendChild(ret);
 const bar=document.createElement('div');bar.id='wabar';document.body.appendChild(bar);
 PAD.update=()=>{};window.padRefresh=null;controls.autoRotate=false;controls.enabled=false;idleT=-1e9;window.HEADING=0;
 document.body.classList.add('tuning');camera.clearViewOffset&&camera.clearViewOffset();camera.fov=48;camera.updateProjectionMatrix();
 const S={opt:'A',st:'stand',wp:'rf',cam:'tps'};
 const DESC={A:'<b>案A 腰から傾ける</b>：壁から少し離れて足をそろえ、外側の足に体重をのせて腰から上だけを横に傾ける。体はねじらず、銃は傾けない',
  B:'<b>案B スライス・ザ・パイ</b>：壁から離れ、構えたまま横に小さく1歩ずつ回り込む。銃口は見えている範囲の端に向け、少しずつ見える範囲を広げる',
  C:'<b>案C 角で銃を支える</b>：角まで出て、支える手を角の縁に当てて構える（ライフルは手の上に銃を乗せる、拳銃は支える手の拳を角に当てる）。銃がぶれにくい'};
 const mk=(cls,items,key)=>{const r=document.createElement('div');r.className='row '+cls;items.forEach(([v,n])=>{const d=document.createElement('div');d.className='b';d.textContent=n;d.dataset.k=key;d.dataset.v=v;d.onclick=()=>{S[key]=v;apply();};r.appendChild(d);});bar.appendChild(r);};
 mk('r3',[['A','A 腰から傾ける'],['B','B スライス・ザ・パイ'],['C','C 角で支える']],'opt');
 mk('r2',[['stand','立ち'],['crouch','しゃがみ']],'st');
 mk('r2',[['rf','ライフル'],['hg','拳銃']],'wp');
 mk('r2',[['tps','カメラ：肩越し（ゲームと同じ）'],['side','カメラ：横から姿勢を見る']],'cam');
 const desc=document.createElement('div');desc.className='d';bar.appendChild(desc);
 const apply=()=>{bar.querySelectorAll('.b').forEach(d=>d.classList.toggle('on',S[d.dataset.k]===d.dataset.v));
  desc.innerHTML=DESC[S.opt]+'<br>壁際 → 構える → 壁際に戻る、をくり返します';const id=`wa_${S.opt}_${S.st}_${S.wp}`;if(curM!==id)selectMotion(id);};
 // カメラ: 構えている間はゲームと同じく銃の向きに沿った肩越し（右肩の後ろ）。壁際では敵のいる方へ向けたまま、少し引いた肩越し
 const V=THREE.Vector3;let cp=null,cl=null,t0=performance.now();
 (function cam(){requestAnimationFrame(cam);const now=performance.now(),dt=Math.min(.1,(now-t0)/1000);t0=now;const G=window.WALLAIM_GEO;if(!G)return;
  root.updateMatrixWorld(true);const w=window.__waW||0;const pel=B.pelvis.getWorldPosition(new V()),ch=B.chest.getWorldPosition(new V());
  const en=G.ENEMY(S.st),c=G.CORNER[S.st];const d0=new V(en[0]-pel.x,0,en[1]-pel.z).normalize();
  let dir=d0.clone(),hy=ch.y+.12,mzp=null;
  const Gn=GUN[S.wp];if(w>.01&&Gn&&Gn.g.visible!==false){Gn.g.updateMatrixWorld(true);const mz=Gn.g.localToWorld(new V(...Gn.muz)),bk=Gn.g.localToWorld(new V(Gn.muz[0],Gn.muz[1],Gn.muz[2]-.3));const bd=mz.clone().sub(bk).normalize();dir=d0.clone().lerp(bd,w).normalize();hy=hy+(mz.y-hy)*w;mzp=mz;}
  const rt=new V().crossVectors(dir,new V(0,1,0)).normalize();let pos,look;
  if(S.cam==='tps'){const back=1.6-.25*w,side=.37+.08*w,up=.28-.12*w;const hd=B.head.getWorldPosition(new V());const body=new V(hd.x,hy,hd.z);pos=body.clone().addScaledVector(dir,-back).addScaledVector(rt,side).add(new V(0,up,0));
   const AD=Math.hypot(en[0]-pel.x,en[1]-pel.z);look=(mzp&&w>.01)?body.clone().addScaledVector(dir,AD).lerp(mzp.clone().addScaledVector(dir,AD),w):body.clone().addScaledVector(dir,AD);}
  else{pos=new V(pel.x,0,pel.z).addScaledVector(rt,2.6).addScaledVector(d0,-.5).add(new V(0,1.0,0));look=new V(pel.x,S.st==='stand'?.72:.7,pel.z).addScaledVector(d0,.25);}
  const k=1-Math.exp(-dt*(S.cam==='tps'?10:4));if(!cp){cp=pos.clone();cl=look.clone();}cp.lerp(pos,k);cl.lerp(look,k);camera.position.copy(cp);controls.target.copy(cp).addScaledVector(cl.clone().sub(cp).normalize(),2);camera.lookAt(cl);
  ret.classList.toggle('on',S.cam==='tps'&&w>.85);})();
 window.__waS=S;window.__waApply=apply;setTimeout(apply,300);}
"""
s=s.replace(a,inj+a)
s=s.replace("<title>","<title>壁際から構える 案の比較2 ")
open('dist/review-wallaim.html','w').write(s);print('ok')
