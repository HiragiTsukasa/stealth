# 構えのカメラ 案の比較ページ（ゲームそのものに、案の切り替えと自動の実演を重ねる）。build_pp.py のあとに実行する
import re
s=open('dist/posture-proto.html').read()
a="__padTo();frame();"
assert s.count(a)==1
inj=r"""
{const st=document.createElement('style');st.textContent=`#acbar{position:fixed;left:8px;right:8px;top:calc(8px + env(safe-area-inset-top));z-index:50;display:flex;flex-direction:column;gap:5px;font-family:-apple-system,"Hiragino Sans",sans-serif}
 #acbar .row{display:grid;gap:5px}#acbar .r3{grid-template-columns:repeat(3,1fr)}#acbar .r2{grid-template-columns:repeat(2,1fr)}
 #acbar .b{padding:7px 3px;border-radius:10px;background:rgba(20,22,27,.8);border:1px solid #4a505c;color:#e8eaee;font-size:12px;text-align:center;transition:background .2s,border-color .2s}
 #acbar .b.on{background:#f2a93b;border-color:#f2a93b;color:#1b1b1b}
 #acbar .d{padding:6px 9px;border-radius:10px;background:rgba(20,22,27,.75);color:#d8dbe1;font-size:11.5px;line-height:1.5}#acbar .d b{color:#f2a93b}
 #pstate{display:none!important}#wpG,#stG{display:none!important}`;document.head.appendChild(st);
 const bar=document.createElement('div');bar.id='acbar';document.body.appendChild(bar);
 const S={v:'A',wp:'rf',st:'stand',sc:'free'};
 const DESC={A:'<b>案A 今のまま</b>：肩越しに近い（後ろ 1.35m）。頭と体が画面の端で大きく切れる',
  B:'<b>案B 肩越し・引き</b>：後ろ 2.4m・横 0.5m。キャラは画面の左下に小さめに映り、まわりが広く見える',
  C:'<b>案C 頭の上越し</b>：後ろ 2.0m・上 0.55m。キャラは画面の下の真ん中、レティクルは頭の上。左右の見え方が同じ'};
 const mk=(cls,items,key)=>{const r=document.createElement('div');r.className='row '+cls;items.forEach(([v,n])=>{const d=document.createElement('div');d.className='b';d.textContent=n;d.dataset.k=key;d.dataset.v=v;d.onclick=()=>{S[key]=v;apply(key);};r.appendChild(d);});bar.appendChild(r);};
 mk('r3',[['A','A 今のまま'],['B','B 肩越し・引き'],['C','C 頭の上越し']],'v');
 mk('r3',[['free','普段の構え'],['nat','角で構える'],['inv','角・逆側']],'sc');
 mk('r2',[['rf','ライフル'],['hg','拳銃']],'wp');
 mk('r2',[['stand','立ち'],['crouch','しゃがみ']],'st');
 const desc=document.createElement('div');desc.className='d';bar.appendChild(desc);
 // 実演: 場面ごとに、その場所で構えて、左右に狙いをゆっくり振り続ける
 let ph=0,pt=0;const stick=(w,m)=>{const c=camera.position,t=controls.target;const fx=t.x-c.x,fz=t.z-c.z,fl=Math.hypot(fx,fz);const f=[fx/fl,fz/fl],r=[-f[1],f[0]];const sx=w[0]*r[0]+w[1]*r[1],sy=-(w[0]*f[0]+w[1]*f[1]);const l=Math.hypot(sx,sy)||1;return[sx/l*m,sy/l*m,m];};
 const reset=()=>{ph=0;pt=0;CA.on=false;COV.on=false;CW.on=false;PAD.md='low';PAD.firing=false;PAD.sx=PAD.sy=PAD.m=0;PAD.wp=S.wp;PAD.st=S.st;
  if(S.sc==='free')TPS.pos.set(0,0,-2);else TPS.pos.set(2.2,0,S.sc==='nat'?10.0:4.0);};
 const apply=(key)=>{bar.querySelectorAll('.b').forEach(d=>d.classList.toggle('on',S[d.dataset.k]===d.dataset.v));AIMCAMSEL=S.v;desc.innerHTML=DESC[S.v]+'<br>自動で構えて、左右に狙いを振り続けます';if(key&&key!=='v')reset();};
 const END=()=>S.sc==='nat'?1:-1;
 setInterval(()=>{const dt=.05;pt+=dt;
  if(S.sc==='free'){if(ph===0){PAD.md='aim';ph=1;pt=0;}else{PAD.sx=Math.sin(pt*.6)*.55;PAD.sy=0;PAD.m=Math.abs(PAD.sx);}return;}
  if(ph===0){if(!COV.on&&!CW.on){[PAD.sx,PAD.sy,PAD.m]=stick([1,0],.7);}else{ph=1;pt=0;PAD.sx=PAD.sy=PAD.m=0;}if(pt>12)reset();return;}
  if(ph===1){if(pt<.6)return;const W=COV.on?COV:CW;const atEnd=COV.on?covEnd():CW.end;if(!atEnd){if(pt<.7)ph1=stick([0,END()],.7);[PAD.sx,PAD.sy,PAD.m]=ph1;}else{PAD.sx=PAD.sy=PAD.m=0;ph=2;pt=0;}if(pt>15)reset();return;}
  if(ph===2){if(pt>.6){PAD.md='aim';ph=3;pt=0;}return;}
  if(ph===3){if(PAD.band!=='caim'){PAD.sx=0;return;}PAD.sx=Math.sin(pt*.5)*.8;PAD.sy=0;}},50);
 let ph1=[0,0,0];
 document.getElementById('stk').style.display='none';
 window.__acS=S;setTimeout(()=>{apply();reset();},300);}
"""
s=s.replace(a,inj+a)
s=re.sub(r"<title>[^<]*</title>","<title>構えのカメラ 案の比較</title>",s,count=1)
open('dist/review-aimcam.html','w').write(s);print('ok')
