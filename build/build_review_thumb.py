# 親指 1 本の操作の試作ページ（2026-11-29 Shuji「基本的には親指一本で済ませたい」「インタラクトはその場その場で自動でどうにかしてほしい」）
# dist/posture-proto.html を読むので、build3.py → build_pp.py のあとに実行する。ゲームのソースは変えず、このページの中だけで操作を差し替える → dist/review-thumb.html
# 3 案で共通:
#  - 画面のどこを触っても、触った所がスティックの真ん中になる（ボタンは出さない）
#  - 姿勢は倒し方で自動: 軽く倒す＝しゃがんで忍び歩き、強く倒す＝立って歩く・走る（止まると、その姿勢のまま）
#  - カメラは自動で後ろへ回る（ドラッグはスティックに使う）。覗いている間だけ、ドラッグで見回せる
#  - できる行動は、その相手・ものの上に小さな札で出る（何が起きるか分かるように）
# 行動の起こし方（上のタブで切り替え）:
#  A 押し込む: 札が出ている相手・ものへ歩いて押し込むと、その場で自動で行動。担いでいるときは、画面をちょんと叩くと降ろす
#  B ちょんと叩く: 札が出ているときに画面をちょんと叩くと行動
#  C 止まって長押し: 札が出ているときに指を置いたまま止まると、札がたまって行動（0.5 秒）
import re
s=open('dist/posture-proto.html').read()
def R(a,b):
    global s;assert s.count(a)==1,a;s=s.replace(a,b)
a="__padTo();frame();"
inj=r"""
{
const st=document.createElement('style');st.textContent=`
 #stG,#wpG,#fireB,#aimB,#lowB,#actB,#ctx,#stk,#pstate,#aaov{display:none!important}
 #tt{position:fixed;left:0;right:0;top:calc(6px + env(safe-area-inset-top));z-index:30;display:flex;justify-content:center;gap:6px;font-family:-apple-system,"Hiragino Sans",sans-serif;pointer-events:none}
 #tt .t{pointer-events:auto;padding:6px 12px;border-radius:15px;background:rgba(16,18,23,.7);border:1.5px solid rgba(255,255,255,.22);color:#cfd3da;font-size:12.5px;font-weight:700;white-space:nowrap}
 #tt .t.on{background:#f0b23a;border-color:#f0b23a;color:#1a1300}
 #tt .q{pointer-events:auto;width:28px;height:28px;border-radius:50%;background:rgba(16,18,23,.7);border:1.5px solid rgba(255,255,255,.3);color:#fff;font-size:14px;font-weight:700;display:flex;align-items:center;justify-content:center}
 #tline{position:fixed;left:50%;transform:translateX(-50%);top:calc(44px + env(safe-area-inset-top));z-index:30;padding:5px 12px;border-radius:12px;background:rgba(0,0,0,.5);color:#e9ebef;font:12px -apple-system,"Hiragino Sans",sans-serif;text-align:center;line-height:1.5;width:max-content;max-width:92vw;pointer-events:none;transition:opacity .4s}
 #fst{position:fixed;z-index:20;left:0;top:0;width:110px;height:110px;margin:-55px;border-radius:50%;border:2px solid rgba(255,255,255,.35);background:rgba(255,255,255,.06);opacity:0;transition:opacity .15s;pointer-events:none}
 #fst.on{opacity:1}#fst i{position:absolute;left:50%;top:50%;width:46px;height:46px;margin:-23px;border-radius:50%;background:rgba(255,255,255,.28);border:2px solid rgba(255,255,255,.6)}
 #tag{position:fixed;z-index:22;left:0;top:0;transform:translate(-50%,-100%);opacity:0;transition:opacity .2s;pointer-events:none;font-family:-apple-system,"Hiragino Sans",sans-serif;text-align:center}
 #tag.on{opacity:1}
 #tag .p{position:relative;overflow:hidden;padding:4px 11px;border-radius:12px;background:rgba(16,18,23,.82);border:1.5px solid #f0b23a;color:#fff;font-weight:700;font-size:13px;white-space:nowrap;line-height:1.2}
 #tag .p small{display:block;font-size:9.5px;font-weight:500;opacity:.8}
 #tag .p .bar{position:absolute;left:0;bottom:0;height:3px;width:0;background:#f0b23a}
 #tag .stem{width:2px;height:12px;margin:0 auto;background:#f0b23a}
 #pop{position:fixed;inset:0;z-index:40;background:rgba(0,0,0,.55);display:none;align-items:center;justify-content:center;font-family:-apple-system,"Hiragino Sans",sans-serif}
 #pop.on{display:flex}#pop .c{width:min(360px,92vw);max-height:84vh;overflow:auto;background:#1b1e25;border:1px solid #3a3f4b;border-radius:14px;padding:14px 16px;color:#e6e8ec;font-size:13px;line-height:1.6}
 #pop h3{margin:0 0 6px;font-size:15px}#pop ol{margin:4px 0 8px;padding-left:20px}#pop .x{margin-top:8px;text-align:center;padding:8px;border-radius:10px;background:#f0b23a;color:#1a1300;font-weight:700}`;document.head.appendChild(st);
const V=THREE.Vector3,D=__ACTdbg;
// ---------- 上のタブと一言・くわしく ----------
const TABS={A:'A 押し込む',B:'B ちょんと叩く',C:'C 止まって長押し'};
const LINE={A:'札が出たら、そのまま歩いて押し込む',B:'札が出たら、画面をちょんと叩く',C:'札が出たら、指を置いたまま止まる'};
const SUB={A:'押し込む',B:'タップ',C:'長押し'};
let MODE='A';
const tt=document.createElement('div');tt.id='tt';tt.innerHTML=Object.entries(TABS).map(([k,n])=>`<div class="t" data-k="${k}">${n}</div>`).join('')+'<div class="q">?</div>';document.body.appendChild(tt);
const tline=document.createElement('div');tline.id='tline';document.body.appendChild(tline);
const pop=document.createElement('div');pop.id='pop';pop.innerHTML=`<div class="c"><h3>3 案で同じこと</h3><ol>
<li>画面のどこを触っても、そこがスティックになる</li><li>軽く倒すと しゃがんで忍び歩き、強く倒すと 立って歩く・走る</li><li>カメラは自動で後ろへ回る</li><li>できる行動は、相手・ものの上に札で出る</li></ol>
<h3>行動の起こし方</h3><ol><li><b>A 押し込む</b>: 札の出た相手・ものへ歩いて押し込む。担いでいるときは ちょんと叩くと降ろす</li><li><b>B ちょんと叩く</b>: 札が出ているときに画面のどこかをちょんと叩く</li><li><b>C 止まって長押し</b>: 札が出ているときに指を置いたまま止まる（札がたまると行動）</li></ol>
<h3>何が起きるか</h3><ol><li>敵の背後 → 絞める、正面 → 投げる</li><li>倒れた敵 → 担ぐ</li><li>担いで木箱の前 → 隠す、ほか → 降ろす</li><li>ドア → しゃがんでいれば覗く、立っていれば開ける</li><li>段 → 乗り越える（3 案とも、強く倒して段に当たると乗り越える。軽く倒して当たると張り付く）</li></ol>
<p>銃（構える・撃つ）は、この試作では外しています。</p><div class="x">とじる</div></div>`;document.body.appendChild(pop);
const setMode=k=>{MODE=k;tt.querySelectorAll('.t').forEach(t=>t.classList.toggle('on',t.dataset.k===k));tline.textContent=LINE[k];tline.style.opacity=1;clearTimeout(setMode.t);setMode.t=setTimeout(()=>tline.style.opacity=.0,6000);hold.t=0;push.t=0;};
tt.querySelectorAll('.t').forEach(t=>t.addEventListener('pointerdown',e=>{e.stopPropagation();setMode(t.dataset.k);}));
tt.querySelector('.q').addEventListener('pointerdown',e=>{e.stopPropagation();pop.classList.add('on');});
pop.addEventListener('pointerdown',e=>{e.stopPropagation();if(e.target===pop||e.target.classList.contains('x'))pop.classList.remove('on');});
// ---------- 触った所がスティック ----------
const fst=document.createElement('div');fst.id='fst';fst.innerHTML='<i></i>';document.body.appendChild(fst);const kn=fst.querySelector('i');
const RS=50;let F=null;const hold={t:0},push={t:0};
// 倒した量 r（0〜1）→ 姿勢と速さ。ゲームでは倒す量 .46 未満は「その場で向きを変える」だけなので、指の量を付け替える:
//  軽く（r<.5）＝しゃがんで歩く（ゲームの .5〜.84）、強く（r>.62）＝立って歩く（.5）〜走る（r .85 で 1）。境目は行ったり来たりしないよう幅を持たせる。担いでいる間は立ちと同じ付け方（強く倒すと小走り）
const mv=(x,y)=>{const d=Math.hypot(x,y),k=d>RS?RS/d:1;x*=k;y*=k;kn.style.transform=`translate(${x}px,${y}px)`;const r=Math.hypot(x,y)/RS;
 if(!ACT.on&&!ACT.carry&&r>.1){if(PAD.st!=='crouch'&&r<(PAD.st==='stand'?.45:.5))PAD.st='crouch';else if(PAD.st!=='stand'&&r>(PAD.st==='crouch'?.68:.62))PAD.st='stand';}
 const cr=!ACT.carry&&PAD.st==='crouch';const m=r<.1?r*2:cr?.5+.34*Math.min(1,(r-.1)/.4):.5+.5*Math.min(1,Math.max(0,(r-.45)/.4));
 const u=r>1e-6?m/r:0;PAD.sx=x/RS*u;PAD.sy=y/RS*u;PAD.m=m;};
const isUI=t=>t&&t.closest&&t.closest('#tt,#pop');
addEventListener('pointerdown',e=>{TL&&TL.push(['down',e.pointerId,!!F,!!ACT.on]);if(isUI(e.target)||F)return;if(ACT.on)return;/* 行動の間は触っても動かない（覗く間の見回しは actions.js が受ける） */
 e.stopPropagation();F={id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now(),mx:0};fst.style.left=e.clientX+'px';fst.style.top=e.clientY+'px';fst.classList.add('on');kn.style.transform='';__padTo();},true);
addEventListener('pointermove',e=>{if(!F||e.pointerId!==F.id)return;e.stopPropagation();const dx=e.clientX-F.x,dy=e.clientY-F.y;F.mx=Math.max(F.mx,Math.hypot(dx,dy));if(!ACT.on)mv(dx,dy);},true);
const up=e=>{TL&&TL.push(['up',e.pointerId,F&&F.id,F&&F.mx,F&&performance.now()-F.t]);if(!F||e.pointerId!==F.id)return;e.stopPropagation();const tap=F.mx<14&&performance.now()-F.t<1000;/* ちょんと叩く: 14px 以内・1 秒以内 */F=null;needUp=false;fst.classList.remove('on');PAD.sx=PAD.sy=PAD.m=0;hold.t=0;if(tap)onTap();};
addEventListener('pointerup',up,true);addEventListener('pointercancel',up,true);
// ---------- 銃はこの試作では使わない（姿勢は上の mv で倒し方から決める） ----------
const pu0=PAD.update;PAD.update=(dt,c,t)=>{if(!ACT.on&&!ACT.carry){PAD.wp=null;PAD.md='low';}pu0(dt,c,t);tick(dt);};
// ---------- いまできる行動（1 つ）と、その札を出す場所 ----------
const hd=()=>PAD.Y,fw=()=>[Math.sin(PAD.Y),Math.cos(PAD.Y)];
const facing=(x,z,k=.3)=>{const dx=x-TPS.pos.x,dz=z-TPS.pos.z,d=Math.hypot(dx,dz)||1,f=fw();return(dx*f[0]+dz*f[1])/d>k;};
let cur=null,curT=0;
const pick=()=>{const O=ACT.opts||[];if(!O.length)return null;const L=O.map(o=>o[0]);let op;
 if(L.includes('覗く'))op=O[L.indexOf(PAD.sst==='crouch'?'覗く':'開ける')];
 else op=O[0];
 if(!op)return null;const A=op[1]();if(!A)return null;const lb=op[0];let an,pushable=true;
 if(A.e&&(lb==='絞める'||lb==='投げる')){an=()=>A.e.head.getWorldPosition(new V()).add(new V(0,.32,0));pushable=Math.hypot(A.e.g.position.x-TPS.pos.x,A.e.g.position.z-TPS.pos.z)<.95;/* 押し込む: 体が触れるくらいまで寄ってから */}
 else if(lb==='担ぐ'){an=()=>A.e.pel.getWorldPosition(new V()).add(new V(0,.45,0));const p=A.e.pel.getWorldPosition(new V());pushable=facing(p.x,p.z)&&Math.hypot(p.x-TPS.pos.x,p.z-TPS.pos.z)<.95;}
 else if(lb==='降ろす'){an=()=>B.head.getWorldPosition(new V()).add(new V(0,.35,0));pushable=false;}
 else if(lb==='乗り越える'){const vf=D.vaultFind();if(!vf)return null;an=()=>new V(vf.cx,vf.b.h+.35,vf.cz);pushable=false;}
 else{const C=A.C||A.O;an=()=>new V(C[0],lb==='隠す'?.75:1.55,C[1]);if(lb==='隠す')pushable=facing(C[0],C[1]);}
 return{lb,A,an,pushable};};
const tag=document.createElement('div');tag.id='tag';tag.innerHTML='<div class="p"><span></span><small></small><i class="bar"></i></div><div class="stem"></div>';document.body.appendChild(tag);
const tagL=tag.querySelector('span'),tagS=tag.querySelector('small'),bar=tag.querySelector('.bar');
// 行動を始める（札は .2 秒ごとに選び直すので、始めるときに今の位置で作り直す）。始めたあとは、指を一度離すまで次の押し込み・長押しは効かない（担いだ直後に勝手に降ろすなどを防ぐ）
let needUp=false;
const go=c=>{if(!c||ACT.on)return;const op=(ACT.opts||[]).find(o=>o[0]===c.lb);const A=op&&op[1]();
 if(A){hold.t=0;push.t=0;cur=null;tag.classList.remove('on');if(F)needUp=true;ACT.start(A);}};
const TL=[];const onTap=()=>{TL.push(['tap',MODE,ACT.on&&ACT.on.clip,(pick()||{}).lb]);if(ACT.on)return;const c=pick();if(!c)return;if(MODE==='B'||(MODE==='A'&&c.lb==='降ろす'))go(c);};
const tick=dt=>{if(ACT.on){tag.classList.remove('on');cur=null;return;}
 curT-=dt;if(curT<=0||!cur||!(ACT.opts||[]).some(o=>o[0]===cur.lb)){cur=pick();curT=.2;}
 if(!cur){tag.classList.remove('on');hold.t=push.t=0;return;}
 // A: 札の相手へ押し込む（行動ボタンの条件で相手の方を向いている。.15 秒押し込み続けたら）
 if(MODE==='A'&&cur.pushable&&F&&!needUp&&PAD.m>.3){push.t+=dt;if(push.t>.15){go(cur);return;}}else push.t=0;
 // C: 指を置いたまま止まる（.5 秒でたまる）
 if(MODE==='C'&&F&&!needUp&&PAD.m<.25){hold.t+=dt;if(hold.t>.5){go(cur);return;}}else hold.t=Math.max(0,hold.t-dt*2);
 const sub=MODE==='A'?(cur.lb==='降ろす'?'タップ':cur.lb==='乗り越える'?'強く倒して当たる':'押し込む'):SUB[MODE];
 if(tagL.textContent!==cur.lb)tagL.textContent=cur.lb;if(tagS.textContent!==sub)tagS.textContent=sub;bar.style.width=(MODE==='C'?Math.min(1,hold.t/.5)*100:0)+'%';
 const p=cur.an().project(camera);if(p.z>1){tag.classList.remove('on');return;}tag.style.left=((p.x*.5+.5)*innerWidth)+'px';tag.style.top=((-p.y*.5+.5)*innerHeight)+'px';tag.classList.add('on');};
setTimeout(()=>setMode('A'),50);
window.__thumb={get mode(){return MODE},setMode,get cur(){return cur&&cur.lb},get F(){return F},get needUp(){return needUp},get log(){return TL}};
}
"""
R(a,inj+a)
s=re.sub(r"<title>[^<]*</title>","<title>親指 1 本の操作</title>",s,count=1)
open('dist/review-thumb.html','w').write(s);print('ok')
