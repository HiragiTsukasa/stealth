# 角の向きで 構える肩を持ち替える案（2026-12-01 Shuji「これ場所によって逆の手に持たすことはできないの？」）→ dist/review-lefty.html
# 壁が右にある角（逆側）では 右肩で構えると銃先が壁に入るので、体を壁の外へ押し出していた。左肩に持ち替えれば押し出さずに構えられる
# 案:
#   今  : 右肩のまま（押し出す）
#   案A : 逆側の角では 左肩で構える（姿勢を左右反転。押し出さない）
# 公開するゲームそのものに 案の切り替え（build/review_bar.js）と見本（build/review_wallflow.js）を足す。ゲームのソースは変えない
# build_pp.py のあとに実行する
import re
s=open('dist/posture-proto.html').read()
def rep(a,b):
    global s
    assert s.count(a)==1,a[:50];s=s.replace(a,b)
# 角で構えている間（逆側のとき）だけ 姿勢を左右反転する
rep("function padEval(t,o){const s=S0();padLower2(s,t,o);padWeapon(s,o.md==='fire'?PAD.fireT:t,o);return s;}",
    "function padEval(t,o){const s=S0();padLower2(s,t,o);padWeapon(s,o.md==='fire'?PAD.fireT:t,o);if(window.MIRROR&&((window.__lefty&&(o.mv==='caim'||o.mv==='caturn')&&window.CA&&CA.on&&!CA.nat)||(window.__mirAll&&o.wp)))MIRROR(s);return s;}/* __mirAll: 開けた所の構えでも反転（切り分け用） */")
# 仕上げの「銃の位置は 1 コマ 0.15m まで」の式の潜在バグ: 目標に前コマの値を上書きしてから自分へ lerp していて、
# 目標が 0.15m より遠いと銃が前の位置に貼り付いたまま動かない（反転で銃が 0.29m 飛ぶので露見した）。このページでは直す
rep("const d=P.distanceTo(pg.P),mp=3*dt;if(d>mp){P.copy(pg.P).lerp(P,mp/d);s.gunP=[P.x,P.y,P.z];}}",
    "const d=P.distanceTo(pg.P),mp=3*dt;if(d>mp){const T=P.clone();P.copy(pg.P).lerp(T,mp/d);s.gunP=[P.x,P.y,P.z];}}")
# 左肩で構えている間は 押し出さない
rep("const ce=T[0]+(CA.nat?0:CA.st==='crouch'?.36:.3)+(CA.pushE||0),cn=T[1];",
    "const ce=T[0]+((CA.nat||window.__lefty)?0:CA.st==='crouch'?.36:.3)+(CA.pushE||0),cn=T[1];")
rep("CA.lean=(CA.nat?1:-1)*T[2];",
    "CA.lean=((CA.nat||window.__lefty)?1:-1)*T[2];")
rep("const p=CA.pushE||0;if(need>0)CA.pushE=p+need*Math.min(1,dt*12);",
    "if(window.__lefty&&!CA.nat){CA.pushE=0;return;}\n const p=CA.pushE||0;if(need>0)CA.pushE=p+need*Math.min(1,dt*12);")
flow=open('build/review_mirror.js').read()+open('build/review_wallflow.js').read()+open('build/review_bar.js').read()
ui=r"""
setTimeout(()=>{
 REVIEWBAR({hold:9,plans:[['0','今 右肩',()=>{window.__lefty=false;}],['A','案A 左肩',()=>{window.__lefty=true;}]]});
 // 横から見る: 描く直前に カメラを キャラの斜め前（体の右前・左前 2m）へ置いて 胸を見る（構えの形を確かめる用）
 const sb=document.createElement('div');sb.className='pb';sb.textContent='横から見る';
 sb.style.cssText='position:fixed;right:12px;bottom:calc(150px + env(safe-area-inset-bottom));padding:8px 12px;border-radius:12px;font-size:13px;z-index:90';
 document.body.appendChild(sb);let side=0;
 sb.addEventListener('pointerdown',e=>{e.stopPropagation();side=(side+1)%3;sb.textContent=['横から見る','右前から','左前から'][side];});
 const r0=renderer.render.bind(renderer);
 renderer.render=(a,b)=>{if(side&&b===camera){const P=TPS.pos,y=PAD.Y||0,f=[Math.sin(y),Math.cos(y)],r=[-f[1],f[0]];const sg=side===1?-1:1;
   const ch=B.chest.getWorldPosition(new THREE.Vector3());
   const p0=camera.position.clone(),q0=camera.quaternion.clone();
   camera.position.set(P.x+f[0]*1.4+r[0]*sg*1.2,ch.y+.15,P.z+f[1]*1.4+r[1]*sg*1.2);camera.lookAt(ch);
   r0(a,b);camera.position.copy(p0);camera.quaternion.copy(q0);return;}
  r0(a,b);};
},2000);
"""
rep("__padTo();frame();",flow+ui+"__padTo();frame();")
s=re.sub(r"<title>[^<]*</title>","<title>角で構える肩</title>",s,count=1)
open('dist/review-lefty.html','w').write(s);print('ok lefty')
