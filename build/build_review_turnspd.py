# 振り向きの速さの案（2026-12-02 Shuji「スティックの倒しと実際の動きにディレイがあるようにみえる」）
# → dist/review-turnspd.html（ゲームそのまま。上のボタンで体の回転バネの速さを切り替えて遊べる）
# 計測: 反転で体が動き出すまで約 0.9〜1.1 秒（3 世代前から同じ）。見得の首を直して素の遅さが見えるようになった
import re
s=open('dist/posture-proto.html').read()
def rep(a,b):
    global s
    assert s.count(a)==1,a[:60];s=s.replace(a,b)
rep("[PAD.H,PAD.vH]=sp(PAD.H,PAD.vH,PAD.tgt,11,1);[PAD.C,PAD.vC]=sp(PAD.C,PAD.vC,PAD.H,7.5,.95);",
    "const SPD=window.__spd||1;[PAD.H,PAD.vH]=sp(PAD.H,PAD.vH,PAD.tgt,11*SPD,1);[PAD.C,PAD.vC]=sp(PAD.C,PAD.vC,PAD.H,7.5*SPD,.95);")
rep("[PAD.Y,PAD.vY]=sp(PAD.Y,PAD.vY,PAD.C,PAD.band==='caim'?10:mov?6:4.6,",
    "[PAD.Y,PAD.vY]=sp(PAD.Y,PAD.vY,PAD.C,(PAD.band==='caim'?10:mov?6:4.6)*(window.__spd||1),")
# 向きの固定（ラッチ）: 倒した瞬間のカメラ基準の向きを保持。倒し方が 20° 以上変わったら取り直す
rep("const dx=f[0]*(-PAD.sy)+r[0]*PAD.sx,dz=f[1]*(-PAD.sy)+r[1]*PAD.sx;PAD.tgt=PAD.H+wrapA(Math.atan2(dx,dz)-PAD.H);",
    "const dx=f[0]*(-PAD.sy)+r[0]*PAD.sx,dz=f[1]*(-PAD.sy)+r[1]*PAD.sx;const wy2=Math.atan2(dx,dz);"
    "if(window.__latch){const sa=Math.atan2(PAD.sx,-PAD.sy);"
    "if(PAD._lsa==null||Math.abs(wrapA(sa-PAD._lsa))>.35){PAD._lw=wy2;PAD._lsa=sa;}"
    "PAD.tgt=PAD.H+wrapA(PAD._lw-PAD.H);}else{PAD._lsa=null;PAD.tgt=PAD.H+wrapA(wy2-PAD.H);}")
ui=r"""
setTimeout(()=>{
 const bar=document.createElement('div');bar.style.cssText='position:fixed;left:8px;right:8px;top:calc(8px + env(safe-area-inset-top));z-index:90;display:grid;grid-template-columns:repeat(3,1fr);gap:5px;font-family:-apple-system,"Hiragino Sans",sans-serif';
 const B=(k,n)=>`<div class="pb" data-k="${k}" style="position:static;padding:7px 2px;border-radius:10px;font-size:12px;text-align:center">${n}</div>`;
 bar.innerHTML=B('a','今のまま')+B('b','向き固定')+B('c','固定+速め');
 document.body.appendChild(bar);
 const set=k=>{window.__cur=k;window.__latch=k!=='a';window.__spd=k==='c'?1.4:1;};
 const paint=()=>bar.querySelectorAll('[data-k]').forEach(e=>{const on=e.dataset.k===(window.__cur||'a');e.style.background=on?'#f0b23a':'';e.style.color=on?'#1a1300':'';});
 bar.querySelectorAll('[data-k]').forEach(e=>e.addEventListener('pointerdown',ev=>{ev.stopPropagation();set(e.dataset.k);paint();}));
 window.__cc={pick:k=>{set(k);paint();}};set('a');paint();
},1500);
"""
rep("__padTo();frame();",ui+"__padTo();frame();")
s=re.sub(r"<title>[^<]*</title>","<title>振り向きの速さの案</title>",s,count=1)
open('dist/review-turnspd.html','w').write(s);print('ok turnspd')
