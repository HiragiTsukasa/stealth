# 角の向きで 構える肩を持ち替える案（2026-12-01 Shuji「これ場所によって逆の手に持たすことはできないの？」）→ dist/review-lefty.html
# 壁が右にある角（逆側）では 右肩で構えると銃先が壁に入るので、体を壁の外へ押し出していた。左肩に持ち替えれば押し出さずに構えられる
# 案:
#   今  : 右肩のまま（押し出す）
#   案A : 逆側の角では 左肩で構える（姿勢を左右反転。押し出さない）
# 公開するゲームそのものに 案の切り替え（build/review_bar.js）と見本（build/review_wallflow.js）を足す。ゲームのソースは変えない
# build_pp.py のあとに実行する
print('skip: 左肩の持ち替え・側方カメラは 2026-12-01 に本体へ入れた（dist/のページは決める前のもの）');raise SystemExit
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
    """if(window.__lefty&&!CA.nat){const p=CA.pushE||0;if(need>0)CA.pushE=Math.min(.45,p+need*Math.min(1,dt*12));CA.pushT=CA.pushE-p>.001?0:(CA.pushT||0)+dt;return;}
 const p=CA.pushE||0;if(need>0)CA.pushE=p+need*Math.min(1,dt*12);""")
# ① 体のスライド: 角へ出る間、構える位置まで 0.12m より遠い間は 足を運ぶ（歩きの脚）。すべる移動に見えないように
rep("case 'caturn':baseLower(s,t,{...o,mv:'turn'});return;",
    "case 'caturn':{const far=window.CA&&CA.on&&CA.pos&&Math.hypot(TPS.pos.x-CA.pos[0],TPS.pos.z-CA.pos[1])>.12;baseLower(s,t,{...o,mv:far?'walk':'turn'});return;}")
# ② 持ち替えの間は 銃口を上げた持ち方（胸の前で立てて持ち直す）。振り下ろしてから座標が変わる見た目をなくす
rep("CA.hi=CA.hi==null?(blk?1:0):CA.hi+((blk?1:0)-CA.hi)*.3;const up=CA.hi;",
    "const b2=blk||(window.__lefty&&!CA.nat);CA.hi=CA.hi==null?(b2?1:0):CA.hi+((b2?1:0)-CA.hi)*.3;const up=CA.hi;")
# ③ 側方カメラ: 角で敵に照準を合わせている間、カメラを側方へ回り込ませ、自分と敵を横から収める（ふさがる側なら反対へ）
rep("const apos=at(C.acc).sub(O).multiplyScalar(Math.min(1,Math.max(.2,C.acc[3]))).add(O);",
    """let apos=at(C.acc).sub(O).multiplyScalar(Math.min(1,Math.max(.2,C.acc[3]))).add(O);
   if(CAI&&window.__caSideCam){const L=window.AA&&AA.lock;if(L){const tp=L.ch.getWorldPosition(new THREE.Vector3());
    const ya=Math.atan2(dir.x,dir.z);let pk=null,ok=false;
    for(const ang of[.9,.7,.5,.35]){for(const sd of[sg,-sg]){const ca=ya+Math.PI-sd*ang;
      const pp=new THREE.Vector3(O.x+Math.sin(ca)*3.4,O.y+.5,O.z+Math.cos(ca)*3.4);
      if(camOccF(pp,PC,mzC.y-.15)>=1&&camOccF(pp,{x:tp.x,z:tp.z},tp.y-.15)>=1){pk=pp;ok=true;break;}}if(ok)break;}
    if(pk){apos=pk;ap.copy(O).addScaledVector(dir,1.6);ap.y=mzC.y;}}}""")
# ④ 持ち替えのつなぎは長め（1.1 秒）
rep("dur:Math.max(rem,wallChg?.7:",
    "dur:Math.max(rem,wallChg?((window.__lefty&&window.CA&&!CA.nat&&((lo.mv!=='caturn'&&o.mv==='caturn'&&CA.on)||(lo.mv==='caturn'&&o.mv==='cov')))?1.6:.7):")
# ③b 側方カメラの間は 視野を少し広げる（縦画面で 2 人が入るように）
rep("const af=aiming&&(AIMCAM[AIMCAMSEL]||{}).fov;","const af=(aiming&&window.__caSideCam&&window.CA&&CA.on&&!CA.ret&&window.AA&&AA.lock)?64:(aiming&&(AIMCAM[AIMCAMSEL]||{}).fov);")
# 構え始めに 壁から離す量をリセット
rep("pushE:0,pushT:0,dOff:0","pushE:0,pushT:0,pushN:0,dOff:0")
# ⑤ 案T: 持ち替えのつなぎの間、腕を 1 本ずつ動かす（右腕 0〜45%、左腕 55〜100%。重ねない）
rep("function padChain(t,L){let r=null;for(const l of L){const b=l.snap?structuredClone(l.snap):padEval(t,l.o);if(!r){r=b;continue;}const e=smooth01(l.bw),a=r;r=blendS(a,b,e);gunBlendFix(r,a,b,e);}return r;}",
    """function padChain(t,L){let r=null;for(const l of L){const b=l.snap?structuredClone(l.snap):padEval(t,l.o);if(!r){r=b;continue;}const e=smooth01(l.bw),a=r;r=blendS(a,b,e);gunBlendFix(r,a,b,e);
 if(window.__armStagger&&window.__lefty&&l.bw<1&&r.gunP&&r.gunR){
  const lp=(u,v,w)=>u.map((x,i)=>x+(v[i]-x)*w);
  const cross=a.gunP&&b.gunP&&a.gunP[0]*b.gunP[0]<-1e-4;
  const raise=!cross&&window.CA&&CA.on&&!CA.nat&&l.o&&l.o.mv==='caim';
  if(cross||raise){
   const eA=smooth01(Math.min(1,l.bw/.45)),eB=smooth01(Math.max(0,(l.bw-.55)/.45));
   if(cross&&a.gunR&&b.gunR){r.gunP=lp(a.gunP,b.gunP,eA);const qa=_eQ(a.gunR,'YXZ'),qb=_eQ(b.gunR,'YXZ');r.gunR=_qE(qa.slerp(qb,eA),'YXZ');}
   const q=_eQ(r.gunR,'YXZ'),P=new V3(...r.gunP);const G=GUN[r.gunType||'rf'];if(G){const T=gunTargets(r,G,q,P);
    const ex=r.armExt||1,LU0=LU,LF0=LF;LU*=ex;LF*=ex;
    const glue=(k,W,pole)=>{const h=r['hand'+k]?r['hand'+k].slice():null;armIK(r,k,W,pole||[k==='L'?.3:-.5,-1,.05],T.R.qd);if(h)r['hand'+k]=h;};/* 位置だけ付ける（手首の角度は混ぜのまま） */
    try{
     if(cross){const EL=b.gunP[0]>0,C=EL?'L':'R',O=EL?'R':'L';
      glue(C,T.L.W.clone().lerp(T.R.W,eA),b['_pole'+C]);/* 運ぶ手は 前の支え→後ろの握りへ 銃の上を滑る */
      if(l.bw<.45)glue(O,T.R.W,a['_pole'+O]);/* もう片方は 離すまで後ろの握りに付けたまま */
      else for(const k of['arm'+O,'fore'+O,'hand'+O])if(a[k]&&b[k]&&a[k].length===b[k].length)r[k]=lp(a[k],b[k],eB);}
     else{glue('L',T.R.W,b._poleL);glue('R',T.L.W,b._poleR);}/* 構え上げ: 左手は握り・右手は支えに付けたまま 銃と一緒に上がる */
    }finally{LU=LU0;LF=LF0;}}}}
 }return r;}""")
# 持ち替えが終わるまで構えを上げない（約 1.7 秒 caturn のまま）
rep("save,hi:null,appr:true,pyS:null});","save,hi:null,appr:true,pyS:null,swapT0:performance.now()});")
rep("CA.appr=CA.appr?(d>.05||dy>.5):d>.12+(CA.pushE||0);return CA.appr?'caturn':'caim';",
    "const swp=window.__armStagger&&window.__lefty&&!CA.nat&&CA.swapT0&&performance.now()-CA.swapT0<1700;CA.appr=swp||(CA.appr?(d>.05||dy>.5):d>.12+(CA.pushE||0));return CA.appr?'caturn':'caim';")
# 戻り切りの判定: 戻り先は壁に密着した位置で、衝突の押し返しにより 8cm までしか近づけない（右肩でも同じ・本体の症状）。3cm → 10cm に緩める
rep("if(d<.03&&Math.abs(wrapA(CA.save.tgt-PAD.Y))<.12){caEnd();","if(d<.10&&Math.abs(wrapA(CA.save.tgt-PAD.Y))<.12){caEnd();")
flow=open('build/review_mirror.js').read()+open('build/review_wallflow.js').read()+open('build/review_bar.js').read()
ui=r"""
setTimeout(()=>{
 REVIEWBAR({hold:9,plans:[['0','今 右肩',()=>{window.__lefty=false;window.__caSideCam=false;window.__armStagger=false;}],['A','案A 左肩',()=>{window.__lefty=true;window.__caSideCam=false;window.__armStagger=false;}],['S','案S 左肩+側方カメラ',()=>{window.__lefty=true;window.__caSideCam=true;window.__armStagger=false;}],['T','案T 腕を順に',()=>{window.__lefty=true;window.__caSideCam=true;window.__armStagger=true;}]]});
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
