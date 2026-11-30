# 壁の端でのぞいたあとのカメラ 案の比較ページ（ゲームそのものに、案の切り替えと自動の実演を重ねる）
# dist/posture-proto.html を読むので、build3.py → build_pp.py のあとに実行する
# ゲームのソースは変えず、このページの中だけで「端の画角（とくにのぞいて離したあと）」と「端を離れたあとの普段のカメラの向き」を案ごとに変える
s=open('dist/posture-proto.html').read().replace("__padTo();frame();","window.__classic=1;/* 比較・試作ページは前の操作のまま（親指 1 本の操作 thumb.js を使わない） */__padTo();frame();",1)
if 'C.cwE=C.cw*pk' in s:
    # 案B を本体に入れた（2026-11-28）ので、このページは作り直さない（dist/review-peekcam.html は決める前のもの）
    print('skip: 案B は本体に入れ済み');raise SystemExit
def G(a,b):
    global s;assert s.count(a)==1,a;s=s.replace(a,b)
# このページの中だけで、端の画角の作りを案ごとに変える（PKO.v が案）。src/js/cammodes.js は変えない
# A 今のまま / B 端の画角なし（のぞく間だけ回り込み、離すと端に着く前のカメラへ）/ C 端の画角を壁から 1.3m 離す / D のぞいたカメラを端にいる間は残す
G("const HY=W.low?.55:.85,LY=W.low?-.25:-.1;","const HY=(W.low?.55:.85)+(PKO.v==='C'?.25:0),LY=W.low?-.25:-.1;")
G("const cb=2.6,cn=.22,lf=.75,ln=W.low?-.16:-.3;","const cb=PKO.v==='C'?2.1:2.6,cn=PKO.v==='C'?1.3:.22,lf=.75,ln=W.low?-.16:-.3;")
G("const pq=W.peek;if(pq>.001){","if(PKO.v==='D')C.phold=Math.max(C.phold||0,W.peek);const pq=PKO.v==='D'?Math.max(W.peek,C.phold||0):PKO.v==='B'?(W.peek>.001?1:0):W.peek;if(pq>.001){")
G("if(!WS){C.wOff+=","if(!WS)C.phold=0;if(!WS){C.wOff+=")
G("pos=pos.clone().lerp(C.cp,C.cw);look=look.clone().lerp(C.cl,C.cw);C.fvc=62+12*W.peek;",
  "{const pk=W.peek*W.peek*(3-2*W.peek);C.cwE=PKO.v==='B'?C.cw*pk:C.cw;}pos=pos.clone().lerp(C.cp,C.cwE);look=look.clone().lerp(C.cl,C.cwE);C.fvc=62+12*(PKO.v==='D'?Math.max(W.peek,C.phold||0):W.peek);")
G("else C.cp=null;","else{C.cp=null;C.cwE=0;}")
G("if(WS){const fx=C.cl.x-C.cp.x","if(WS&&PKO.v==='A'){const fx=C.cl.x-C.cp.x")
G("(C.cw||0);if(Math.abs(camera.fov-FV)","(C.cwE??C.cw??0);if(Math.abs(camera.fov-FV)")
G("&&!(C.cw>.5))","&&!((C.cwE??C.cw)>.5))")
G("if(C.aw>.5||C.cw>.5)C.occV","if(C.aw>.5||(C.cwE??C.cw)>.5)C.occV")
G("if((C.cw||0)>.5){C.wOff=","if((C.cwE??C.cw??0)>.5){C.wOff=")
a="__padTo();frame();"
assert s.count(a)==1
inj=r"""
{const st=document.createElement('style');st.textContent=`#pkbar{position:fixed;left:8px;right:8px;top:calc(8px + env(safe-area-inset-top));z-index:50;display:flex;flex-direction:column;gap:5px;font-family:-apple-system,"Hiragino Sans",sans-serif}
 #pkbar .row{display:grid;gap:5px}#pkbar .r4{grid-template-columns:repeat(4,1fr)}#pkbar .r2{grid-template-columns:repeat(2,1fr)}
 #pkbar .b{padding:7px 2px;border-radius:10px;background:rgba(20,22,27,.8);border:1px solid #4a505c;color:#e8eaee;font-size:11.5px;text-align:center;line-height:1.25;transition:background .2s,border-color .2s}
 #pkbar .b.on{background:#f2a93b;border-color:#f2a93b;color:#1b1b1b}
 #pkbar .d{padding:6px 9px;border-radius:10px;background:rgba(20,22,27,.75);color:#d8dbe1;font-size:11.5px;line-height:1.5}#pkbar .d b{color:#f2a93b}
 #pkph{position:fixed;left:50%;transform:translateX(-50%);top:calc(212px + env(safe-area-inset-top));z-index:50;padding:4px 12px;border-radius:12px;background:rgba(242,169,59,.92);color:#1b1b1b;font:600 12px -apple-system,"Hiragino Sans",sans-serif;transition:opacity .3s}
 #pstate{display:none!important}#wpG,#stG{display:none!important}`;document.head.appendChild(st);
 const bar=document.createElement('div');bar.id='pkbar';document.body.appendChild(bar);
 const S={v:'B',st:'stand',demo:1};window.PKO={v:S.v};
 const DESC={A:'<b>A 今のまま</b>（比べる用）：端では壁の延長線上から見る画角。のぞいて離すとこの画角に戻る',
  B:'<b>B のぞく前のカメラに戻す</b>：端でも画角を切り替えず、壁沿いと同じカメラのまま。のぞく間だけ角の向こうへ回り込み、離すと元のカメラへ戻る',
  C:'<b>C 端の画角を壁から離す</b>：端の画角は残すが、カメラを壁から 1.3m 外・少し上へ。肩越しに端の方を見る。のぞいて離すとこの画角に戻る',
  D:'<b>D のぞいたカメラのまま</b>：のぞいて離しても、端にいる間は角の向こうを映すカメラのまま。端を離れると元のカメラへ戻る'};
 const mk=(cls,items,key)=>{const r=document.createElement('div');r.className='row '+cls;items.forEach(([v,n])=>{const d=document.createElement('div');d.className='b';d.innerHTML=n;d.dataset.k=key;d.dataset.v=v;d.onclick=()=>{S[key]=v;apply(key);};r.appendChild(d);});bar.appendChild(r);};
 mk('r4',[['A','A 今のまま'],['B','B のぞく前の<br>カメラに戻す'],['C','C 端の画角を<br>壁から離す'],['D','D のぞいた<br>カメラのまま']],'v');
 mk('r2',[['stand','立ち'],['crouch','しゃがみ']],'st');
 const desc=document.createElement('div');desc.className='d';bar.appendChild(desc);
 const phL=document.createElement('div');phL.id='pkph';document.body.appendChild(phL);
 const apply=(key)=>{bar.querySelectorAll('.b').forEach(d=>d.classList.toggle('on',S[d.dataset.k]===d.dataset.v));PKO.v=S.v;
  if(key==='st'){PAD.st=S.st;padRefresh();}
  desc.innerHTML=DESC[S.v]+'<br><small>自動で 張り付く → 端へ → のぞく → <b>離す（ここが案ごとに違う）</b> → 壁沿いに戻る → 離れる をくり返します。触ると止まります</small>';};

 // ---------- 案ごとのカメラ（ゲームのカメラのあとで、普段のカメラの向き C.yaw だけを決める） ----------
 // B〜D は、壁際（立ちの張り付き・しゃがみ壁際・角で構える）にいる間「戻る向き」C.pref を持つ:
 //  - 壁際に入ったときのカメラの向き。指で回したらその向き（B は端・のぞきでも変えない。C・D は端で案の向きに決め直す）
 //  - 端の画角の間は、裏で普段のカメラをその向きへ回しておく（端の画角から戻る 1 秒の曲線で、そのカメラへつながる）
 //  - 端の外では、物をよけて回り込んだあと、戻る向きまでの間がさえぎられなくなったら、なめらかに戻る（今は、よけた向きのまま戻らない）
 const base=window.camRig;let yLast=null;
 /* カメラからキャラまでの間に箱があるか（ゲームの camOccF と同じ計算。1 ならさえぎられない） */
 const camOccF=(p,P,ty)=>{let f=1;for(const oy of[.15,-.25]){const o=new THREE.Vector3(P.x,ty+oy,P.z),d=p.clone().sub(o);
     for(const b of TPS.boxes){if(b.h<.2)continue;let t0=0,t1=1,ok=true;for(const[a0,a1,oa,da]of[[b.x0,b.x1,o.x,d.x],[0,b.h,o.y,d.y],[b.z0,b.z1,o.z,d.z]]){
      if(Math.abs(da)<1e-9){if(oa<a0||oa>a1){ok=false;break;}continue;}let u0=(a0-oa)/da,u1=(a1-oa)/da;if(u0>u1)[u0,u1]=[u1,u0];t0=Math.max(t0,u0);t1=Math.min(t1,u1);if(t0>t1){ok=false;break;}}
      if(ok&&t0>0&&t0<f)f=t0;}}return f;};
 const clearAt=(y,C)=>{const P=TPS.pos;const c=new THREE.Vector3(P.x+Math.sin(y)*C.dist,C.ty+C.up,P.z+Math.cos(y)*C.dist);return camOccF(c,P,C.ty)>=1;};
 const pathClear=(a,b,C)=>{const d=wrapA(b-a),n=Math.max(1,Math.ceil(Math.abs(d)/(8*Math.PI/180)));for(let k=1;k<=n;k++)if(!clearAt(a+d*k/n,C))return false;return true;};
 window.camRig=(dt)=>{const C=__camC,y0=C.yaw;base(dt);
  if(S.v==='A'){C.pref=null;yLast=null;return;}
  const wall=COV.on||CW.on||!!(window.CA&&CA.on);
  if(!wall){C.pref=null;yLast=null;return;}
  const endNow=!!((COV.on&&covEndCs())||(CW.on&&CW.end)||(window.CA&&CA.on));
  if(C.pref==null)C.pref=y0;
  if(yLast!=null&&Math.abs(wrapA(y0-yLast))>1e-6&&!((C.cwE??C.cw)>.5))C.pref=y0;/* 前のフレームで決めた向きから変わっていれば、指で回した */
  const E=wallEndF(),W=COV.on?COV:CW.on?CW:null;
  if(false){const n=W.n;if(S.v==='D')C.pref=Math.atan2(n[0],n[1]);else{const a=40*Math.PI/180;C.pref=Math.atan2(-E[0]*Math.cos(a)+n[0]*Math.sin(a),-E[1]*Math.cos(a)+n[1]*Math.sin(a));}}
  if((C.cwE??C.cw)>.5)C.yaw=y0+wrapA(C.pref-y0)*(1-Math.exp(-dt*4));/* 端の画角で普段のカメラが隠れている間は、戻る向きへ回しておく */
  else if(pathClear(C.yaw,C.pref,C))C.yaw+=wrapA(C.pref-C.yaw)*(1-Math.exp(-dt*2.5));/* 見えている間は、さえぎられないときだけなめらかに戻す */
  yLast=C.yaw;};

 // ---------- 自動の実演 ----------
 PAD.wp=null;PAD.md='low';TPS.pos.set(2.2,0,8);
 let ph=0,pt=0,dir=null;const stick=(w,m)=>{const c=camera.position,t=controls.target;const fx=t.x-c.x,fz=t.z-c.z,fl=Math.hypot(fx,fz);const f=[fx/fl,fz/fl],r=[-f[1],f[0]];const sx=w[0]*r[0]+w[1]*r[1],sy=-(w[0]*f[0]+w[1]*f[1]);const l=Math.hypot(sx,sy)||1;return[sx/l*m,sy/l*m,m];};
 const stop=()=>{if(S.demo){S.demo=0;PAD.sx=PAD.sy=PAD.m=0;phL.style.opacity=0;}};
 document.getElementById('stk').addEventListener('pointerdown',stop);canvas.addEventListener('pointerdown',stop);
 const on=()=>COV.on||CW.on,pk=()=>COV.on?COV.peek:(CW.ep||0),atEnd=()=>(COV.on&&covEnd())||(CW.on&&CW.end);
 // [ラベル, 続ける条件, 倒す向き（ワールド）, 最長の秒]
 const PH=[['壁に張り付く',()=>!on(),[1,0],8],['',()=>false,null,1.5],['壁沿いに端へ → のぞく',()=>pk()<.9,[0,1],12],['のぞく',()=>false,'hold',2.2],['離す（ここが案ごとに違う）',()=>false,null,4],
  ['壁沿いに戻る',()=>true,'down',1.3],['',()=>false,null,2.4],['壁から離れる',()=>on()||pt<1.3,[-1,0],6],['',()=>false,null,2.4]];
 setInterval(()=>{if(!S.demo)return;const dt=.05;pt+=dt;const[lab,cond,w,max]=PH[ph];phL.textContent=lab||PH[(ph+PH.length-1)%PH.length][0];phL.style.opacity=1;
  if(ph===0&&!on()&&TPS.pos.distanceTo(new THREE.Vector3(2.2,0,8))>3.5){TPS.pos.set(2.2,0,8);}
  if(w==='hold'){}else if(w==='down'){[PAD.sx,PAD.sy,PAD.m]=[0,.7,.7];/* 端では「端の向きが画面の上」なので、戻るときは画面の下へ倒す（人の操作と同じ） */}else if(w){if(!dir||!on())dir=stick(w,.7);/* 壁へ向かう・離れる間は人と同じく画面を見て向きを直す。壁沿いでは指を動かさない */[PAD.sx,PAD.sy,PAD.m]=dir;}else{PAD.sx=PAD.sy=PAD.m=0;dir=null;}
  if(pt>max||(w&&w!=='hold'&&!cond())){ph=(ph+1)%PH.length;pt=0;if(PH[ph][2]!=='hold')dir=null;if(ph===0&&on())ph=1;}},50);
 window.__pkS=S;window.__pkPh=()=>ph;window.__pkDbg=()=>[+((__camC.pref??NaN)*57.3).toFixed(0),+(__camC.yaw*57.3).toFixed(0),+(__camC.cw||0).toFixed(2),!!((COV.on&&covEndCs())||(CW.on&&CW.end)||(window.CA&&CA.on))];setTimeout(()=>apply('v'),100);}
"""
s=s.replace(a,inj+a)
import re
s=re.sub(r"<title>[^<]*</title>","<title>のぞいたあとのカメラ 案の比較</title>",s,count=1)
open('dist/review-peekcam.html','w').write(s);print('ok')
