// 見比べページの上のボタンの段（案の切り替え・姿勢・武器・見本）。build/review_wallflow.js と一緒に使う
// 使い方: REVIEWBAR({plans:[['0','今',選んだときの関数],['A','案A',関数],...], hold:5})
window.REVIEWBAR=o=>{
 const PL=o.plans;
 const bar=document.createElement('div');bar.style.cssText='position:fixed;left:8px;right:8px;top:calc(8px + env(safe-area-inset-top));z-index:90;display:flex;flex-direction:column;gap:5px;font-family:-apple-system,"Hiragino Sans",sans-serif';
 const B=(k,n)=>`<div class="pb" data-k="${k}" style="position:static;padding:7px 2px;border-radius:10px;font-size:12px;white-space:nowrap">${n}</div>`;
 bar.innerHTML=`<div style="display:grid;grid-template-columns:repeat(${PL.length},1fr);gap:5px">${PL.map(p=>B('p'+p[0],p[1])).join('')}</div>
  <div style="display:grid;grid-template-columns:repeat(6,1fr);gap:5px">${B('sstand','立ち')+B('scrouch','しゃがみ')+B('whg','拳銃')+B('wrf','小銃')+B('wsr','狙撃銃')+B('demo','見本')}</div>`;
 document.body.appendChild(bar);
 const S={p:PL[0][0],st:'stand',wk:'rf'};
 const paint=()=>bar.querySelectorAll('[data-k]').forEach(e=>{const k=e.dataset.k;const on=k==='p'+S.p||k==='s'+S.st||k==='w'+S.wk||(k==='demo'&&WALLFLOW.on);e.style.background=on?'#f0b23a':'';e.style.color=on?'#1a1300':'';e.style.borderColor=on?'#f0b23a':'';});
 const go=()=>{WALLFLOW.start({st:S.st,wk:S.wk,hold:o.hold||5,fire:!!o.fire});paint();};
 // 案を押したら その場で切り替わる（構え直さない。2026-12-01 Shuji「その場で切り替え」）
 //   押したあと 構えたまま見られるよう、くり返しの「下げて戻る」を 12 秒待たせる
 const pick=k=>{S.p=k;const p=PL.find(q=>q[0]===k);if(p&&p[2])p[2]();paint();if(WALLFLOW.on)WALLFLOW.holdAim(12);};
 bar.querySelectorAll('[data-k]').forEach(e=>e.addEventListener('pointerdown',ev=>{ev.stopPropagation();const k=e.dataset.k;
  if(k[0]==='p'){pick(k.slice(1));return;}
  if(k[0]==='s'){S.st=k.slice(1);go();return;}
  if(k[0]==='w'){S.wk=k.slice(1);go();return;}
  if(k==='demo'){WALLFLOW.on?WALLFLOW.stop():go();paint();}}));
 setInterval(paint,500);pick(S.p);go();
 return window.__cc={S,go,paint,pick};
};
