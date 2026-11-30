# 角で構えたときのカメラの案（2026-11-30 不自然なところ 3: カメラが頭のすぐ後ろに寄り、頭が画面の下をふさぐ）→ dist/review-cacam.html
# 公開するゲームそのものに 案の切り替えと見本（build/review_wallflow.js）を足す。ゲームのソースは変えない
# 案（角で構えている間だけ。カメラの置き場所を 自分から見て [後ろ, 横（開いた側へ）, 上] m で決め打ちにする）
#   今  : 今のまま（さえぎられない置き場所を自動で選ぶ。左の的を長い壁の手前の端から狙うと 頭の真後ろ・少し高めになる）
#   案A : 普段の構えと同じ肩越し [2.2, 0.5, 0.25]（さえぎられても体の方へ寄せない）
#   案B : 高めから見下ろす [2.6, 0.35, 1.05]（頭が画面の下へ外れる）
#   案C : 近めの肩越し [1.4, 0.4, 0.2]（銃と腕が大きく見える）
# build_pp.py のあとに実行する
import re
s=open('dist/posture-proto.html').read()
def rep(a,b):
    global s
    assert s.count(a)==1,a[:50];s=s.replace(a,b)
rep("   C.lastPick=pick;if(!pick&&CAI)C.pullPick=best;",
    "   if(CAI&&window.__caCam){pick=window.__caCam.slice();best=null;}/* 見比べページ: 案の置き場所に決め打ち */\n   C.lastPick=pick;if(!pick&&CAI)C.pullPick=best;")
flow=open('build/review_wallflow.js').read()
ui=r"""
setTimeout(()=>{
 const PL=[['0','今',null],['A','案A 普段と同じ',[2.2,.5,.25]],['B','案B 高め',[2.6,.35,1.05]],['C','案C 近め',[1.4,.4,.2]]];
 const bar=document.createElement('div');bar.style.cssText='position:fixed;left:8px;right:8px;top:calc(8px + env(safe-area-inset-top));z-index:90;display:flex;flex-direction:column;gap:5px;font-family:-apple-system,"Hiragino Sans",sans-serif';
 const B=(k,n)=>`<div class="pb" data-k="${k}" style="position:static;padding:7px 2px;border-radius:10px;font-size:12px;white-space:nowrap">${n}</div>`;
 bar.innerHTML=`<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:5px">${PL.map(p=>B('p'+p[0],p[1])).join('')}</div>
  <div style="display:grid;grid-template-columns:repeat(6,1fr);gap:5px">${B('sstand','立ち')+B('scrouch','しゃがみ')+B('whg','拳銃')+B('wrf','小銃')+B('wsr','狙撃銃')+B('demo','見本')}</div>`;
 document.body.appendChild(bar);
 const S={p:'0',st:'stand',wk:'rf'};
 const paint=()=>bar.querySelectorAll('[data-k]').forEach(e=>{const k=e.dataset.k;const on=k==='p'+S.p||k==='s'+S.st||k==='w'+S.wk||(k==='demo'&&WALLFLOW.on);e.style.background=on?'#f0b23a':'';e.style.color=on?'#1a1300':'';e.style.borderColor=on?'#f0b23a':'';});
 const go=()=>{WALLFLOW.start({st:S.st,wk:S.wk,hold:5});paint();};
 bar.querySelectorAll('[data-k]').forEach(e=>e.addEventListener('pointerdown',ev=>{ev.stopPropagation();const k=e.dataset.k;
  if(k[0]==='p'){S.p=k.slice(1);window.__caCam=PL.find(p=>p[0]===S.p)[2];paint();return;}
  if(k[0]==='s'){S.st=k.slice(1);go();return;}
  if(k[0]==='w'){S.wk=k.slice(1);go();return;}
  if(k==='demo'){WALLFLOW.on?WALLFLOW.stop():WALLFLOW.start({st:S.st,wk:S.wk,hold:5});paint();}}));
 setInterval(paint,500);window.__cc={S,go,paint};go();
},2000);
"""
rep("__padTo();frame();",flow+ui+"__padTo();frame();")
s=re.sub(r"<title>[^<]*</title>","<title>角で構えたときのカメラ</title>",s,count=1)
open('dist/review-cacam.html','w').write(s);print('ok cacam')
