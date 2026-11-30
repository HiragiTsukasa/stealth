# 立ちの張り付き中の拳銃の持ち方 案の比較ページ（ゲームそのものに、案の切り替えと自動の実演を重ねる）
# dist/posture-proto.html を読むので、build3.py → build_pp.py のあとに実行する
s=open('dist/posture-proto.html').read().replace("__padTo();frame();","window.__classic=1;/* 比較・試作ページは前の操作のまま（親指 1 本の操作 thumb.js を使わない） */__padTo();frame();",1)
a="__padTo();frame();"
assert s.count(a)==1
inj=r"""
{const st=document.createElement('style');st.textContent=`#cvbar{position:fixed;left:8px;right:8px;top:calc(8px + env(safe-area-inset-top));z-index:50;display:flex;flex-direction:column;gap:5px;font-family:-apple-system,"Hiragino Sans",sans-serif}
 #cvbar .row{display:grid;gap:5px}#cvbar .r3{grid-template-columns:repeat(3,1fr)}#cvbar .r2{grid-template-columns:repeat(2,1fr)}
 #cvbar .b{padding:8px 3px;border-radius:10px;background:rgba(20,22,27,.8);border:1px solid #4a505c;color:#e8eaee;font-size:12px;text-align:center;transition:background .2s,border-color .2s}
 #cvbar .b.on{background:#f2a93b;border-color:#f2a93b;color:#1b1b1b}
 #cvbar .d{padding:6px 9px;border-radius:10px;background:rgba(20,22,27,.75);color:#d8dbe1;font-size:11.5px;line-height:1.5}#cvbar .d b{color:#f2a93b}
 #pstate{top:calc(150px + env(safe-area-inset-top))!important}#wpG{top:calc(190px + env(safe-area-inset-top))!important}`;document.head.appendChild(st);
 const bar=document.createElement('div');bar.id='cvbar';document.body.appendChild(bar);
 const S={v:'A',cam:'game',demo:1};
 const DESC={A:'<b>案A 今のまま</b>：普段と同じく、両手で腰の前に下げて持つ。背中は壁、手は体の前',
  B:'<b>案B 胸元に引く</b>：両手で胸の前に引き寄せ、銃口は前下。しゃがみ壁際の拳銃（胸元に引いて縮こまる）と同じ考え',
  C:'<b>案C 片手で体の横</b>：右手で拳銃を体の横に下げ（銃口は下）、左手のひらは素手と同じく壁に当てる'};
 const mk=(cls,items,key)=>{const r=document.createElement('div');r.className='row '+cls;items.forEach(([v,n])=>{const d=document.createElement('div');d.className='b';d.textContent=n;d.dataset.k=key;d.dataset.v=v;d.onclick=()=>{S[key]=v;apply();};r.appendChild(d);});bar.appendChild(r);};
 mk('r3',[['A','A 今のまま'],['B','B 胸元に引く'],['C','C 片手で体の横']],'v');
 mk('r2',[['game','カメラ：ゲームと同じ'],['side','カメラ：斜め前から']],'cam');
 const desc=document.createElement('div');desc.className='d';bar.appendChild(desc);
 const apply=()=>{bar.querySelectorAll('.b').forEach(d=>d.classList.toggle('on',S[d.dataset.k]===d.dataset.v));COVHOLD.hg=S.v;
  desc.innerHTML=DESC[S.v]+'<br>自動で 張り付く → 壁沿いに移動 → 端でのぞく をくり返します（スティックを触ると止まり、自分で動かせます）';};
 // 拳銃を持って、廊下の壁の前へ
 PAD.wp='hg';PAD.md='low';TPS.pos.set(2.2,0,8);
 // 自動の実演: 壁へ押し込む → 端の方へ → のぞく → 離して戻る
 let ph=0,pt=0,dir=null;const stick=(w,m)=>{const c=camera.position,t=controls.target;const fx=t.x-c.x,fz=t.z-c.z,fl=Math.hypot(fx,fz);const f=[fx/fl,fz/fl],r=[-f[1],f[0]];const sx=w[0]*r[0]+w[1]*r[1],sy=-(w[0]*f[0]+w[1]*f[1]);const l=Math.hypot(sx,sy)||1;return[sx/l*m,sy/l*m,m];};
 document.getElementById('stk').addEventListener('pointerdown',()=>{S.demo=0;});
 const PH=[[()=>!COV.on,[1,0],8],[()=>false,null,1.5],[()=>COV.peek<.9,[0,1],9],[()=>false,'hold',2.2],[()=>false,null,1.6],[()=>COV.along>8.5,[0,-1],9],[()=>false,null,1.5]];
 setInterval(()=>{if(!S.demo)return;const dt=.05;pt+=dt;const[cond,w,max]=PH[ph];
  if(ph===0&&!COV.on&&TPS.pos.distanceTo(new THREE.Vector3(2.2,0,8))>3){TPS.pos.set(2.2,0,8);}
  if(w==='hold'){}else if(w){if(!dir||!COV.on)dir=stick(w,.7);[PAD.sx,PAD.sy,PAD.m]=dir;}/* 壁へ向かう間は人と同じく向きを直しながら、壁沿いでは指を動かさない */else{PAD.sx=PAD.sy=PAD.m=0;dir=null;}
  if(pt>max||(w&&w!=='hold'&&!cond())){ph=(ph+1)%PH.length;pt=0;if(PH[ph][1]!=='hold')dir=null;if(ph===0&&COV.on)ph=1;}},50);
 // 斜め前からのカメラ（ゲームのカメラのあとで置き直す）
 const base=window.camRig;window.camRig=(dt)=>{base(dt);if(S.cam!=='side'||!COV.on)return;const P=TPS.pos,n=COV.n,t=COV.t;
  const pos=new THREE.Vector3(P.x+n[0]*2.3+t[0]*1.5,1.2,P.z+n[1]*2.3+t[1]*1.5),look=new THREE.Vector3(P.x,.62,P.z);camera.position.copy(pos);controls.target.copy(look);camera.lookAt(look);};
 window.__cvS=S;setTimeout(apply,100);}
"""
s=s.replace(a,inj+a)
import re
s=re.sub(r"<title>[^<]*</title>","<title>張り付きの拳銃 案の比較</title>",s,count=1)
open('dist/review-covhold.html','w').write(s);print('ok')
