# 照準の収束演出の見比べページ（2026-11-30 Shuji「やっぱりレティクルの収束演出はやめよう。多分これが元凶な気がする」→「プレビューみたい」）→ dist/review-aimconv.html
# 公開するゲームそのもの（dist/posture-proto.html）に、案の切り替えだけを足す。ゲームのソースは変えない（このページの中だけ差し替える）
# 案:
#   今   : 構え始めは照準の輪が大きく、0.25 秒ほどで小さくなる。体は 柔らかいばねで始めて 0.25 秒で硬くし、敵の方へ回る
#   案1  : 輪が縮まない（はじめから小さいまま。弾のばらつきも はじめから一番小さい）
#   案2  : 銃を上げる途中で体が振れない（2026-11-30 このページを作って見つけた: 構え始めに 体が敵から 11° ほど振れてから戻る。
#          体の向きを「今の銃身の向き」で補正していて、下げた銃が持ち上がる途中は銃身が横を向いているため。案2 では 銃を上げ終わってからの銃身の向きだけで補正する）
#          （はじめは「すぐ敵へ向く＝体のばねを硬くする」にしたが、振れが 31° に大きくなったのでやめた）
#   案3  : 案1 と 案2 の両方
# 見本: 開けた所で 敵をタップして構える → 3 秒 → 銃を下げる をくり返す（自分で操作してもよい）。「壁の近く」: いつもの壁の手前へ（壁の端で角で構えるのを自分で試す）
# build_pp.py のあとに実行する
s=open('dist/posture-proto.html').read()
if 'Math.exp(-AA.t/.25)' not in s:
    # 2026-11-30 Shuji「とりあえずリング、収束演出を削除。レティクルのみ」でゲームから輪と縮む演出を外したので、このページは作り直さない（dist/review-aimconv.html は決める前のもの）
    print('skip: 照準の輪は外し済み');raise SystemExit
def rep(a,b):
    global s
    assert s.count(a)==1,a[:50];s=s.replace(a,b)
rep("Math.exp(-AA.t/.25)","Math.exp(-(window.__C1?99:AA.t)/.25)")
rep("Math.exp(-(AA.t||0)/.25))*swayK()","Math.exp(-(window.__C1?99:(AA.t||0))/.25))*swayK()")
rep("bl=boreBl(),","bl=window.__C2?window.__blS(boreBl()):boreBl(),")
inj=r"""
setTimeout(()=>{
 const bar=document.createElement('div');bar.style.cssText='position:fixed;left:8px;right:8px;top:calc(8px + env(safe-area-inset-top));z-index:90;display:flex;flex-direction:column;gap:5px;font-family:-apple-system,"Hiragino Sans",sans-serif';
 const B=(k,n)=>`<div class="pb" data-k="${k}" style="position:static;padding:7px 2px;border-radius:10px;font-size:12px;white-space:nowrap">${n}</div>`;
 bar.innerHTML=`<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:5px">${B('0','今')+B('1','案1 輪が縮まない')+B('2','案2 体が振れない')+B('3','案3 両方')}</div>
  <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:5px">${B('demo','見本（くり返す）')+B('wall','壁の近くへ')}</div>`;
 document.body.appendChild(bar);
 let MODE='0',DEMO=false;
 // 案2: 銃身の向きの補正は 銃を上げ終わってから（吸い付いて 0.8 秒あと）の値だけを使う。武器ごとに覚えておき、はじめての構えは 0
 const blW={};window.__blS=b=>{const w=PAD.wp;if((AA.t||0)>.8)blW[w]=blW[w]==null?b:blW[w]+(b-blW[w])*.1;return blW[w]??0;};
 const paint=()=>bar.querySelectorAll('[data-k]').forEach(e=>{const on=e.dataset.k===MODE||(e.dataset.k==='demo'&&DEMO);e.style.background=on?'#f0b23a':'';e.style.color=on?'#1a1300':'';e.style.borderColor=on?'#f0b23a':'';});
 const setMode=k=>{MODE=k;window.__C1=k==='1'||k==='3';window.__C2=k==='2'||k==='3';paint();};
 // 見本: 開けた所（敵が 1 人 正面に見える所）で 敵をタップして構える → 3 秒 → 下げる → 1.5 秒 → また構える
 const face=y=>{PAD.Y=PAD.H=PAD.C=PAD.tgt=y;window.HEADING=y;if(window.__camC)__camC.yaw=y+Math.PI;};
 const tapAt=(x,y)=>{const o={pointerId:77,bubbles:true,clientX:x,clientY:y,pointerType:'touch',isPrimary:true};canvas.dispatchEvent(new PointerEvent('pointerdown',o));setTimeout(()=>canvas.dispatchEvent(new PointerEvent('pointerup',o)),60);};
 let dT=null;
 const demoStep=()=>{if(!DEMO)return;const aimed=PAD.md!=='low';
  if(aimed){PAD.md='low';PAD.firing=false;dT=setTimeout(demoStep,1500);return;}
  const i=TPS.enemies.findIndex(e=>Math.hypot(e.g.position.x-7,e.g.position.z-4)<.5);const p=THUMB.dbg.scr(i);if(p)tapAt(p[0],p[1]);dT=setTimeout(demoStep,3000);};
 const startDemo=()=>{DEMO=true;paint();clearTimeout(dT);PAD.md='low';if(THUMB.dbg.wk!=='rf')THUMB.dbg.equip('rf');window.__tp=1;TPS.pos.set(2.2,0,-.5);face(Math.atan2(7-2.2,4+.5));dT=setTimeout(demoStep,1500);};
 const stopDemo=()=>{DEMO=false;clearTimeout(dT);paint();};
 bar.querySelectorAll('[data-k]').forEach(e=>e.addEventListener('pointerdown',ev=>{ev.stopPropagation();const k=e.dataset.k;
  if(k==='demo'){DEMO?stopDemo():startDemo();return;}
  if(k==='wall'){stopDemo();PAD.md='low';window.__tp=1;TPS.pos.set(2.2,0,6.0);return;}
  setMode(k);}));
 // 自分で画面を触ったら見本を止める
 addEventListener('pointerdown',e=>{if(DEMO&&e.pointerId!==77&&!bar.contains(e.target))stopDemo();},true);
 setMode('0');window.__ac={setMode,startDemo,stopDemo,get mode(){return MODE}};
},1500);
"""
rep("__padTo();frame();",inj+"__padTo();frame();")
import re
s=re.sub(r"<title>[^<]*</title>","<title>照準の収束の見比べ</title>",s,count=1)
open('dist/review-aimconv.html','w').write(s);print('ok aimconv')
