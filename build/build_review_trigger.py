# 親指 1 本の操作の試作ページ（2026-11-29 Shuji「敵をタップが無難」「1はループで」「2は一旦全て排除」「余計なuiテキストはできるだけ省きたい」→ 撃ち方は 1 敵をタップ、自分をタップで姿勢を順に、文字の表示（タブ・一言・札・ボタン）は出さない。2・3 の撃ち方のコードは残してある（MODE）
# もとは 親指 1 本で銃を撃つ案の試作ページ（2026-11-29 Shuji「プレイヤーをタップしたら姿勢を変更」「壁張り付きや飛び越しは通常の壁押し込みで解決できそう」
#   「背後から近づいたらテイクダウン、前から近づいたら投げ」「問題は銃火器類のトリガーなんだよな…」）
# dist/posture-proto.html を読むので、build3.py → build_pp.py のあとに実行する。ゲームのソースは変えず、このページの中だけで操作を差し替える → dist/review-trigger.html
# 共通（Shuji が決めたこと）:
#  - ボタンは出さない。画面のどこを触っても そこがスティックの真ん中。少し倒す＝歩く、大きく倒す＝走る
#  - 自分をタップ → 姿勢（立ち・しゃがみ・伏せ）と武器（素手・拳銃・ライフル）の小さなボタン。担いでいるときは「降ろす」
#  - 行動は押し込み（親指 1 本の試作の案A）: 敵の背後へ押し込む＝絞める、正面から＝投げる、倒れた敵＝担ぐ、担いで木箱へ＝隠す、ドア＝開ける（しゃがんでいれば覗く）
#  - 壁・段は今までどおりの押し込み（立って段へ押し込む＝乗り越える、しゃがんで押し込む・高い壁＝張り付く）
# 撃ち方（上のタブで切り替え）:
#  1 敵をタップ: 撃ちたい敵をタップ → その敵へ構えて撃つ。構えている間にもう一度タップで次の弾。2.5 秒撃たないと下げる
#  2 止まると構える: 銃を持って止まると、近くの敵へ自動で構える。画面のどこでもタップで撃つ。左右にはらうと隣の敵。歩き出すと下げる
#  3 長押しで構える: 指を置いたまま止まると構える（誤差の円が縮む）。離すと撃つ。指を左右にずらすと隣の敵、下へずらすと撃たずにやめる
import re
s=open('dist/posture-proto.html').read().replace("__padTo();frame();","window.__classic=1;/* 比較・試作ページは前の操作のまま（親指 1 本の操作 thumb.js を使わない） */__padTo();frame();",1)
def R(a,b):
    global s;assert s.count(a)==1,a;s=s.replace(a,b)
a="__padTo();frame();"
inj=r"""
{
const st=document.createElement('style');st.textContent=`
 #stG,#wpG,#fireB,#aimB,#lowB,#actB,#ctx,#stk,#pstate{display:none!important}
 #tt{position:fixed;left:0;right:0;top:calc(6px + env(safe-area-inset-top));z-index:30;display:flex;justify-content:center;gap:5px;font-family:-apple-system,"Hiragino Sans",sans-serif;pointer-events:none}
 #tt .t{pointer-events:auto;padding:6px 10px;border-radius:15px;background:rgba(16,18,23,.7);border:1.5px solid rgba(255,255,255,.22);color:#cfd3da;font-size:12px;font-weight:700;white-space:nowrap}
 #tt .t.on{background:#f0b23a;border-color:#f0b23a;color:#1a1300}
 #tt .q{pointer-events:auto;width:28px;height:28px;border-radius:50%;background:rgba(16,18,23,.7);border:1.5px solid rgba(255,255,255,.3);color:#fff;font-size:14px;font-weight:700;display:flex;align-items:center;justify-content:center}
 #tline{position:fixed;left:50%;transform:translateX(-50%);top:calc(44px + env(safe-area-inset-top));z-index:30;padding:5px 12px;border-radius:12px;background:rgba(0,0,0,.5);color:#e9ebef;font:12px -apple-system,"Hiragino Sans",sans-serif;text-align:center;line-height:1.5;width:max-content;max-width:92vw;pointer-events:none;transition:opacity .4s}
 #fst{position:fixed;z-index:20;left:0;top:0;width:110px;height:110px;margin:-55px;border-radius:50%;border:2px solid rgba(255,255,255,.35);background:rgba(255,255,255,.06);opacity:0;transition:opacity .15s;pointer-events:none}
 #fst.on{opacity:1}#fst i{position:absolute;left:50%;top:50%;width:46px;height:46px;margin:-23px;border-radius:50%;background:rgba(255,255,255,.28);border:2px solid rgba(255,255,255,.6)}
 #fst.aim{border-color:rgba(255,90,90,.7)}#fst.aim i{background:rgba(255,90,90,.35);border-color:rgba(255,140,140,.9)}
 #tag{position:fixed;z-index:22;left:0;top:0;transform:translate(-50%,-100%);opacity:0;transition:opacity .2s;pointer-events:none;font-family:-apple-system,"Hiragino Sans",sans-serif;text-align:center}
 #tag.on{opacity:1}
 #tag .p{padding:4px 11px;border-radius:12px;background:rgba(16,18,23,.82);border:1.5px solid #f0b23a;color:#fff;font-weight:700;font-size:13px;white-space:nowrap;line-height:1.2}
 #tag .p small{display:block;font-size:9.5px;font-weight:500;opacity:.8}
 #tag .stem{width:2px;height:12px;margin:0 auto;background:#f0b23a}
 #me{position:fixed;z-index:26;left:0;top:0;transform:translate(-50%,-100%);display:flex;flex-direction:column;align-items:center;gap:5px;opacity:0;pointer-events:none;transition:opacity .16s;font-family:-apple-system,"Hiragino Sans",sans-serif}
 #me.on{opacity:1;pointer-events:auto}#me .row{display:flex;gap:5px}
 #me .o{padding:5px 10px;border-radius:13px;background:rgba(16,18,23,.82);border:1.5px solid #f0b23a;color:#fff;font-weight:700;font-size:13px;white-space:nowrap}
 #me .o.cur{border-color:rgba(255,255,255,.5);background:rgba(255,255,255,.22)}
 #me .stem{width:2px;height:12px;background:#f0b23a}
 #pop{position:fixed;inset:0;z-index:40;background:rgba(0,0,0,.55);display:none;align-items:center;justify-content:center;font-family:-apple-system,"Hiragino Sans",sans-serif}
 #pop.on{display:flex}#pop .c{width:min(360px,92vw);max-height:84vh;overflow:auto;background:#1b1e25;border:1px solid #3a3f4b;border-radius:14px;padding:14px 16px;color:#e6e8ec;font-size:13px;line-height:1.6}
 #tt,#tline,#pop,#tag,#me{display:none!important}/* 2026-11-29 Shuji「余計なuiテキストはできるだけ省きたい」: タブ・一言・くわしく・札・自分のボタンは出さない（撃ち方は 1 敵をタップ） */
 #pop h3{margin:0 0 6px;font-size:15px}#pop ol{margin:4px 0 8px;padding-left:20px}#pop .x{margin-top:8px;text-align:center;padding:8px;border-radius:10px;background:#f0b23a;color:#1a1300;font-weight:700}`;document.head.appendChild(st);
const V=THREE.Vector3,D=__ACTdbg;
// ---------- 上のタブと一言・くわしく ----------
const TABS={1:'1 敵をタップ',2:'2 止まると構える',3:'3 長押しで構える'};
const LINE={1:'撃ちたい敵をタップ（構えている間はタップごとに 1 発）',2:'銃を持って止まると自動で構える。どこでもタップで撃つ',3:'指を置いたまま止まると構える。離すと撃つ'};
let MODE='1';
const tt=document.createElement('div');tt.id='tt';tt.innerHTML=Object.entries(TABS).map(([k,n])=>`<div class="t" data-k="${k}">${n}</div>`).join('')+'<div class="q">?</div>';document.body.appendChild(tt);
const tline=document.createElement('div');tline.id='tline';document.body.appendChild(tline);
const pop=document.createElement('div');pop.id='pop';pop.innerHTML=`<div class="c"><h3>3 案で同じこと（決まったこと）</h3><ol>
<li>画面のどこを触っても、そこがスティック。少し倒す＝歩く、大きく倒す＝走る</li><li>自分をタップ → 姿勢と武器を選ぶ（担いでいるときは 降ろす）</li>
<li>敵の背後へ押し込む＝絞める、正面から＝投げる。倒れた敵＝担ぐ。担いで木箱へ＝隠す。ドア＝開ける（しゃがんでいれば覗く）</li><li>段・壁は押し込み（立って段へ＝乗り越える、しゃがんで・高い壁＝張り付く）</li></ol>
<h3>撃ち方</h3><ol><li><b>1 敵をタップ</b>: 撃ちたい敵をタップすると、その敵へ構えて撃つ。構えている間は、タップするたびに 1 発。2.5 秒撃たないと下げる</li>
<li><b>2 止まると構える</b>: 銃を持って止まると、前の近くの敵へ自動で構える。画面のどこでもタップで 1 発。左右にはらうと隣の敵。歩き出すと下げる</li>
<li><b>3 長押しで構える</b>: 指を置いたまま止まると構える（待つほど誤差の円が縮む）。指を離すと 1 発。指を左右にずらすと隣の敵、下へずらすと撃たずにやめる</li></ol>
<p>はじめは拳銃を持っています。敵は倒れても、ページを開き直すと戻ります。</p><div class="x">とじる</div></div>`;document.body.appendChild(pop);
const setMode=k=>{MODE=k;tt.querySelectorAll('.t').forEach(t=>t.classList.toggle('on',t.dataset.k===k));tline.textContent=LINE[k];tline.style.opacity=1;clearTimeout(setMode.t);setMode.t=setTimeout(()=>tline.style.opacity=0,6000);lower();G.hold=null;};
tt.querySelectorAll('.t').forEach(t=>t.addEventListener('pointerdown',e=>{e.stopPropagation();setMode(t.dataset.k);}));
tt.querySelector('.q').addEventListener('pointerdown',e=>{e.stopPropagation();pop.classList.add('on');});
pop.addEventListener('pointerdown',e=>{e.stopPropagation();if(e.target===pop||e.target.classList.contains('x'))pop.classList.remove('on');});
// ---------- 触った所がスティック（少し倒す＝歩く、大きく倒す＝走る。ゲームでは倒す量 .46 未満は向きを変えるだけなので付け替える） ----------
const fst=document.createElement('div');fst.id='fst';fst.innerHTML='<i></i>';document.body.appendChild(fst);const kn=fst.querySelector('i');
const RS=50;let F=null,SR=0;/* SR: いま倒している量（自動エイムが歩きを止めている間も、指の量で動き出しを見る） */const push={t:0};
const mv=(x,y)=>{const d=Math.hypot(x,y),k=d>RS?RS/d:1;x*=k;y*=k;kn.style.transform=`translate(${x}px,${y}px)`;const r=Math.hypot(x,y)/RS;
 if(G.hold){SR=0;PAD.sx=PAD.sy=PAD.m=0;return;}/* 長押しで構えている間は歩かない（指のずれは狙いの切り替えに使う） */
 SR=r;const m=r<.1?r*2:.5+.5*Math.min(1,(r-.1)/.75);const u=r>1e-6?m/r:0;PAD.sx=x/RS*u;PAD.sy=y/RS*u;PAD.m=m;};
const isUI=t=>t&&t.closest&&t.closest('#tt,#pop,#me,#at,#ambpop');/* #at・#ambpop は 一意でない動作の比較ページのタブとくわしく（入れ忘れてタブが押せなかった） */
addEventListener('pointerdown',e=>{if(isUI(e.target)||F)return;if(ACT.on)return;/* 行動の間は触っても動かない（覗く間の見回しは actions.js が受ける） */
 e.stopPropagation();F={id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now(),mx:0,still:0};fst.style.left=e.clientX+'px';fst.style.top=e.clientY+'px';fst.classList.add('on');kn.style.transform='';if(!aimed())__padTo();},true);
addEventListener('pointermove',e=>{if(!F||e.pointerId!==F.id)return;e.stopPropagation();const dx=e.clientX-F.x,dy=e.clientY-F.y;F.mx=Math.max(F.mx,Math.hypot(dx,dy));F.lx=e.clientX;F.ly=e.clientY;if(!ACT.on)mv(dx,dy);
 if(G.hold){const sx=e.clientX-G.hold.x;if(Math.abs(sx)>45){switchT(sx>0?1:-1);G.hold.x=e.clientX;}if(e.clientY-F.y>60){G.hold=null;G.cancel=1;lower();fst.classList.remove('aim');}}},true);
const up=e=>{if(!F||e.pointerId!==F.id)return;e.stopPropagation();const dt=performance.now()-F.t,dx=(F.lx??F.x)-F.x;const tap=F.mx<14&&dt<1000;/* ちょんと叩く: 14px 以内・1 秒以内 */
 const dy=(F.ly??F.y)-F.y;const flick=!tap&&Math.abs(dx)>40&&Math.abs(dx)>1.5*Math.abs(dy);/* はらう: 横へ 40px 以上。構えたまま（歩き出して 0.45 秒たつと下げるので、横へ歩いただけでは切り替わらない） */const x=F.x,y=F.y;const wasHold=G.hold;F=null;SR=0;needUp=false;fst.classList.remove('on','aim');PAD.sx=PAD.sy=PAD.m=0;
 if(wasHold){G.hold=null;shot();lowerIn(1.2);return;}if(G.cancel){G.cancel=0;return;}
 if(flick&&MODE==='2'&&aimed()){switchT(dx>0?1:-1);return;}
 if(tap)onTap(x,y);};
addEventListener('pointerup',up,true);addEventListener('pointercancel',up,true);
// ---------- 銃: 構える・狙う敵を決める・1 発撃つ・下げる ----------
const RANGE={hg:12,rf:20};const G={hold:null,cancel:0,lowT:null,auto:0,still:0,mov:0};
const aimed=()=>PAD.md==='aim'||PAD.firing;
const standE=()=>TPS.enemies.filter(e=>(e.st||(e.down?'down':'stand'))==='stand');
const yawTo=e=>Math.atan2(e.g.position.x-TPS.pos.x,e.g.position.z-TPS.pos.z);
const wr=a=>Math.atan2(Math.sin(a),Math.cos(a));
// 壁・箱に隠れている敵は狙わない（自動エイムと同じ: 目の高さから敵の胸までの線が箱を通るか）
const blocked=e=>{const p0=new V(TPS.pos.x,1.0,TPS.pos.z),p1=e.ch.getWorldPosition(new V()),d=p1.clone().sub(p0);for(const b of TPS.boxes){if(b.h<.2||b.enemy)continue;let t0=0,t1=1,ok=true;
 for(const[a0,a1,o,dd]of[[b.x0,b.x1,p0.x,d.x],[0,b.h,p0.y,d.y],[b.z0,b.z1,p0.z,d.z]]){if(Math.abs(dd)<1e-9){if(o<a0||o>a1){ok=false;break;}continue;}let u0=(a0-o)/dd,u1=(a1-o)/dd;if(u0>u1)[u0,u1]=[u1,u0];t0=Math.max(t0,u0);t1=Math.min(t1,u1);if(t0>t1){ok=false;break;}}
 if(ok&&t1>.02&&t0<.98)return true;}return false;};
const inRange=(e,ang=1.25)=>PAD.wp&&Math.hypot(e.g.position.x-TPS.pos.x,e.g.position.z-TPS.pos.z)<=RANGE[PAD.wp]&&Math.abs(wr(yawTo(e)-PAD.Y))<=ang&&!blocked(e);
const nearest=()=>{const c=standE().filter(e=>inRange(e));c.sort((a,b)=>Math.abs(wr(yawTo(a)-PAD.Y))-Math.abs(wr(yawTo(b)-PAD.Y)));return c[0]||null;};
// 狙う敵を決める: 構え始めのフレームで自動エイムが選び直すので、少しおいて 2 回決め直す
const lockOn=e=>{const lk=()=>{if(!aimed()||!e)return;AA.base=yawTo(e);if(AA.lock!==e){AA.lock=e;AA.t=0;}AA.lost=0;};lk();setTimeout(lk,200);setTimeout(lk,450);};
const raise=e=>{if(!PAD.wp||ACT.on||ACT.carry)return;clearTimeout(G.lowT);if(!aimed()){PAD.md='aim';__padTo();padRefresh();}lockOn(e);};
const lower=()=>{clearTimeout(G.lowT);if(aimed()){PAD.md='low';PAD.firing=false;__padTo();padRefresh();}G.auto=0;};
const lowerIn=s=>{clearTimeout(G.lowT);G.lowT=setTimeout(()=>{if(!PAD.firing)lower();},s*1000);};
const shot=()=>{if(!PAD.wp||!aimed())return;PAD.firing=false;PAD.startFire();padRefresh();setTimeout(()=>{PAD.stopFire();padRefresh();},250);};
// 狙いが決まり、誤差の円が縮んでから（吸い付いて 0.45 秒）撃つ。2 秒たっても決まらなければ撃たない
const shotWhenReady=e=>{const t0=performance.now();const w=()=>{if(!aimed())return;if(AA.lock===e&&AA.t>.45){shot();lowerIn(2.5);return;}if(performance.now()-t0<4000)setTimeout(w,50);else lowerIn(1);};setTimeout(w,300);};/* 動きが重くて絞れるのが遅れても撃てるよう 4 秒まで待つ。下げるのは撃ってから 2.5 秒 */
// 隣の敵へ（dir +1 = 画面の右）
const switchT=dir=>{if(!AA.lock)return;const y0=yawTo(AA.lock);let best=null,bd=9;for(const t of standE()){if(t===AA.lock||!inRange(t,1.6))continue;const d=wr(y0-yawTo(t))*dir;if(d>0&&d<bd){bd=d;best=t;}}if(best)lockOn(best);};
// ---------- 自分をタップ → 姿勢・武器（担いでいるときは降ろす） ----------
const me=document.createElement('div');me.id='me';document.body.appendChild(me);let meOn=false;
const ST=[['stand','立ち'],['crouch','しゃがみ'],['prone','伏せ']],WP=[['','素手'],['hg','拳銃'],['rf','ライフル']];
const meClose=()=>{meOn=false;me.classList.remove('on');};
const meOpen=()=>{me.innerHTML='';const row=(items)=>{const r=document.createElement('div');r.className='row';for(const it of items){const b=document.createElement('div');b.className='o'+(it.cur?' cur':'');b.textContent=it.t;
  b.addEventListener('pointerdown',e=>{e.stopPropagation();meClose();if(!it.cur)it.go();});r.appendChild(b);}me.appendChild(r);};
 if(ACT.carry)row([{t:'降ろす',go:()=>{const op=(ACT.opts||[]).find(o=>o[0]==='降ろす');if(op)ACT.start(op[1]());}}]);
 else{row(ST.map(([k,n])=>({t:n,cur:PAD.st===k,go:()=>{lower();document.querySelector(`[data-st=${k}]`).onpointerdown();}})));row(WP.map(([k,n])=>({t:n,cur:(PAD.wp||'')===k,go:()=>{lower();document.querySelector(`[data-wp="${k}"]`).onpointerdown();}})));}
 const s=document.createElement('div');s.className='stem';me.appendChild(s);meOn=true;me.classList.add('on');placeMe();};
const sp=w=>{const v=w.clone().project(camera);return v.z>1?null:[(v.x*.5+.5)*innerWidth,(-v.y*.5+.5)*innerHeight];};
const placeMe=()=>{const p=sp(B.head.getWorldPosition(new V()).add(new V(0,.32,0)));if(!p)return;me.style.left=Math.max(110,Math.min(innerWidth-110,p[0]))+'px';me.style.top=p[1]+'px';};
const dpt=(pts,x,y)=>{let m=1e9;for(const w of pts){const q=sp(w);if(q)m=Math.min(m,Math.hypot(q[0]-x,q[1]-y));}return m;};
const selfD=(x,y)=>dpt([B.head.getWorldPosition(new V()),B.chest.getWorldPosition(new V()),B.pelvis.getWorldPosition(new V())],x,y);
const enemyAt=(x,y)=>{let best=null,bd=64;for(const e of standE()){e.g.updateMatrixWorld(true);const d=dpt([e.head,e.ch,e.pel,e.kL,e.kR].map(o=>o.getWorldPosition(new V())),x,y);if(d<bd){bd=d;best=e;}}return best?[best,bd]:null;};
// 自分をタップ: 姿勢を 立ち → しゃがみ → 伏せ → 立ち… と順に（2026-11-29 Shuji「1はループで」）。担いでいるときは降ろす。武器は拳銃のまま
const selfTap=()=>{lower();if(ACT.carry){const op=(ACT.opts||[]).find(o=>o[0]==='降ろす');if(op)ACT.start(op[1]());return;}
 const i=ST.findIndex(([k])=>k===PAD.st);const n=ST[(i+1)%ST.length][0];document.querySelector(`[data-st=${n}]`).onpointerdown();};
// ---------- タップ ----------
const onTap=(x,y)=>{if(ACT.on)return;if(meOn){meClose();return;}
 const sd=selfD(x,y),en=MODE==='1'?enemyAt(x,y):null;
 if(HK.etap&&en&&en[1]<sd&&!ACT.carry&&HK.etap(en[0]))return;
 if(en&&en[1]<sd&&PAD.wp&&!ACT.carry){const e=en[0];if(!inRange(e,Math.PI))return;if(aimed()&&AA.lock===e){shot();}else{raise(e);shotWhenReady(e);clearTimeout(G.lowT);return;}lowerIn(2.5);return;}
 if(HK.tap&&HK.tap(x,y,sd))return;
 if(sd<70){selfTap();return;}
 if(MODE==='2'&&aimed()&&AA.lock){shot();lowerIn(4);}};
// ---------- 押し込みで行動（札でできることを見せる） ----------
const fw=()=>[Math.sin(PAD.Y),Math.cos(PAD.Y)];
const facing=(x,z,k=.3)=>{const dx=x-TPS.pos.x,dz=z-TPS.pos.z,d=Math.hypot(dx,dz)||1,f=fw();return(dx*f[0]+dz*f[1])/d>k;};
let cur=null,curT=0,needUp=false;const HK={tick:null,tap:null};/* 一意でない動作の比較ページ（review-ambig）が押し込み・タップを差し替える */
const pick=()=>{const O=(ACT.opts||[]).filter(o=>o[0]!=='降ろす');if(!O.length)return null;const L=O.map(o=>o[0]);let op;
 if(L.includes('覗く'))op=O[L.indexOf(PAD.sst==='crouch'?'覗く':'開ける')];else op=O[0];
 if(!op)return null;const A=op[1]();if(!A)return null;const lb=op[0];let an,pushable=true;
 if(A.e&&(lb==='絞める'||lb==='投げる')){an=()=>A.e.head.getWorldPosition(new V()).add(new V(0,.32,0));pushable=Math.hypot(A.e.g.position.x-TPS.pos.x,A.e.g.position.z-TPS.pos.z)<.95;}
 else if(lb==='担ぐ'){an=()=>A.e.pel.getWorldPosition(new V()).add(new V(0,.45,0));const p=A.e.pel.getWorldPosition(new V());pushable=facing(p.x,p.z)&&Math.hypot(p.x-TPS.pos.x,p.z-TPS.pos.z)<.95;}
 else if(lb==='乗り越える'){const vf=D.vaultFind();if(!vf)return null;an=()=>new V(vf.cx,vf.b.h+.35,vf.cz);pushable=false;}
 else{const C=A.C||A.O;an=()=>new V(C[0],lb==='隠す'?.75:1.55,C[1]);if(lb==='隠す')pushable=facing(C[0],C[1]);}
 return{lb,an,pushable};};
const tag=document.createElement('div');tag.id='tag';tag.innerHTML='<div class="p"><span></span><small></small></div><div class="stem"></div>';document.body.appendChild(tag);
const tagL=tag.querySelector('span'),tagS=tag.querySelector('small');
const go=c=>{if(!c||ACT.on)return;const op=(ACT.opts||[]).find(o=>o[0]===c.lb);const A=op&&op[1]();if(A){push.t=0;cur=null;tag.classList.remove('on');if(F)needUp=true;ACT.start(A);}};
const tick=dt=>{if(meOn){if(ACT.on)meClose();else placeMe();}
 // 2: 銃を持って止まると、前の近くの敵へ自動で構える。歩き出すと下げる
 if(MODE==='2'&&PAD.wp&&!ACT.on&&!ACT.carry){const sr=F?SR:0;const stop=sr<.1;G.still=stop?G.still+dt:0;G.mov=sr>.3?G.mov+dt:0;
  if(!aimed()&&G.still>.3&&!(cur&&(cur.lb==='絞める'||cur.lb==='投げる'))){const e=nearest();if(e){raise(e);G.auto=1;}}if(aimed()&&G.auto&&G.mov>.45)lower();}
 // 3: 指を置いたまま止まると構える
 if(MODE==='3'&&PAD.wp&&!ACT.on&&!ACT.carry&&F&&!G.hold&&!G.cancel&&!meOn&&!(cur&&(cur.lb==='絞める'||cur.lb==='投げる'))){/* 絞める・投げるの届く所では構えない */if(F.mx<14&&performance.now()-F.t>350){const e=nearest();if(e){G.hold={x:F.lx??F.x};raise(e);fst.classList.add('aim');}}}
 if(ACT.on){tag.classList.remove('on');cur=null;return;}
 curT-=dt;if(curT<=0||!cur||!(ACT.opts||[]).some(o=>o[0]===cur.lb)){cur=pick();curT=.2;}
 if(HK.tick&&HK.tick(dt,cur))return;
 if(!cur){tag.classList.remove('on');push.t=0;return;}
 if(cur.pushable&&F&&!needUp&&!G.hold&&PAD.m>.3){push.t+=dt;if(push.t>.15){go(cur);return;}}else push.t=0;
 const sub=cur.lb==='乗り越える'?'立って押し込む':'押し込む';
 if(tagL.textContent!==cur.lb)tagL.textContent=cur.lb;if(tagS.textContent!==sub)tagS.textContent=sub;
 const p=cur.an().project(camera);if(p.z>1){tag.classList.remove('on');return;}tag.style.left=((p.x*.5+.5)*innerWidth)+'px';tag.style.top=((-p.y*.5+.5)*innerHeight)+'px';tag.classList.add('on');};
const pu0=PAD.update;PAD.update=(dt,c,t)=>{pu0(dt,c,t);tick(dt);};
setTimeout(()=>{setMode('1');const b=document.querySelector('[data-wp=hg]');b&&b.onpointerdown();},60);
/*__AMB__*/
window.__trig={get cam(){return camera},scr:i=>sp(TPS.enemies[i].ch.getWorldPosition(new V())),self:()=>sp(B.chest.getWorldPosition(new V())),get mode(){return MODE},setMode,get cur(){return cur&&cur.lb},get me(){return meOn},get hold(){return !!G.hold},get lock(){return AA.lock?TPS.enemies.indexOf(AA.lock):-1}};
}
"""
base=s
R(a,inj.replace('/*__AMB__*/','')+a)
s=re.sub(r"<title>[^<]*</title>","<title>親指 1 本の操作</title>",s,count=1)
open('dist/review-trigger.html','w').write(s);print('ok')
# ---------- 一意でない動作の比較ページ dist/review-ambig.html（2026-11-29 Shuji「保管できてない部分はどうしようか。たとえば担ぐかスルーするか、とかそういうのは一意じゃない動作の操作を考えたい」「文章じゃわかるわけないから、次からプレビューとして見せて」） ----------
# 倒れた敵（担ぐ／通り過ぎる）とドア（開ける／覗く）の分け方を 3 案、上のタブで切り替える
#  1 タップ: 押し込み＝自然な動き（倒れた敵は通り過ぎる、ドアは開ける）、ものをタップ＝特別な動き（担ぐ・覗く）
#  2 しゃがむ: 立って押し込む＝自然な動き、しゃがんで押し込む＝特別な動き
#  3 押し続ける: 強く倒して当たる＝自然な動き、そっと押し続ける（0.6 秒、スティックの輪がたまる）＝特別な動き
AMB=r"""
{const st2=document.createElement('style');st2.textContent=`#at{position:fixed;left:0;right:0;top:calc(6px + env(safe-area-inset-top));z-index:30;display:flex;justify-content:center;gap:5px;font-family:-apple-system,"Hiragino Sans",sans-serif;pointer-events:none}
 #at .t{pointer-events:auto;padding:6px 11px;border-radius:15px;background:rgba(16,18,23,.7);border:1.5px solid rgba(255,255,255,.22);color:#cfd3da;font-size:12.5px;font-weight:700;white-space:nowrap}
 #at .t.on{background:#f0b23a;border-color:#f0b23a;color:#1a1300}
 #at .q{pointer-events:auto;width:28px;height:28px;border-radius:50%;background:rgba(16,18,23,.7);border:1.5px solid rgba(255,255,255,.3);color:#fff;font-size:14px;font-weight:700;display:flex;align-items:center;justify-content:center}
 #ambpop{position:fixed;inset:0;z-index:40;background:rgba(0,0,0,.55);display:none;align-items:center;justify-content:center;font-family:-apple-system,"Hiragino Sans",sans-serif}
 #ambpop.on{display:flex}#ambpop .c{width:min(360px,92vw);max-height:84vh;overflow:auto;background:#1b1e25;border:1px solid #3a3f4b;border-radius:14px;padding:14px 16px;color:#e6e8ec;font-size:13px;line-height:1.6}
 #ambpop h3{margin:0 0 6px;font-size:15px}#ambpop ol{margin:4px 0 8px;padding-left:20px}#ambpop .x{margin-top:8px;text-align:center;padding:8px;border-radius:10px;background:#f0b23a;color:#1a1300;font-weight:700}
 #fst svg{position:absolute;inset:-6px;width:calc(100% + 12px);height:calc(100% + 12px);transform:rotate(-90deg);pointer-events:none}
 #fst svg circle{fill:none;stroke:#f0b23a;stroke-width:4;stroke-linecap:round}`;document.head.appendChild(st2);
 let AM='1';const TB={1:'1 タップ',2:'2 しゃがむ',3:'3 押し続ける'};
 const at=document.createElement('div');at.id='at';at.innerHTML=Object.entries(TB).map(([k,n])=>`<div class="t" data-k="${k}">${n}</div>`).join('')+'<div class="q">?</div>';document.body.appendChild(at);
 const ap=document.createElement('div');ap.id='ambpop';ap.innerHTML=`<div class="c"><h3>倒れた敵・ドアの分け方</h3><ol>
 <li><b>1 タップ</b>: 押し込む＝通り過ぎる・ドアを開ける。倒れた敵をタップ＝担ぐ、ドアをタップ＝覗く</li>
 <li><b>2 しゃがむ</b>: 立って押し込む＝通り過ぎる・開ける。しゃがんで押し込む＝担ぐ・覗く（自分をタップでしゃがむ）</li>
 <li><b>3 押し続ける</b>: 強く倒して当たる＝通り過ぎる・開ける。そっと押し続ける＝担ぐ・覗く（指の輪がたまったら）</li></ol>
 <p>はじめから敵が 2 人倒れています。ドアは後ろ（振り向いた先）。ページを開き直すと戻ります。</p><div class="x">とじる</div></div>`;document.body.appendChild(ap);
 const setAM=k=>{AM=k;at.querySelectorAll('.t').forEach(t=>t.classList.toggle('on',t.dataset.k===k));hl.t=0;};
 at.querySelectorAll('.t').forEach(t=>t.addEventListener('pointerdown',e=>{e.stopPropagation();setAM(t.dataset.k);}));
 at.querySelector('.q').addEventListener('pointerdown',e=>{e.stopPropagation();ap.classList.add('on');});
 ap.addEventListener('pointerdown',e=>{e.stopPropagation();if(e.target===ap||e.target.classList.contains('x'))ap.classList.remove('on');});
 // スティックの輪（3: そっと押し続けると たまる）
 fst.insertAdjacentHTML('beforeend','<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100"/></svg>');const ring=fst.querySelector('svg circle');
 const hl={t:0},pa={t:0};const HOLD=.6;
 const opF=l=>(ACT.opts||[]).find(o=>o[0]===l);
 const start=A=>{if(!A||ACT.on)return;hl.t=0;pa.t=0;ring.setAttribute('stroke-dashoffset',100);if(F)needUp=true;ACT.start(A);};
 const downedNear=()=>{let best=null,bd=.95;for(const e of TPS.enemies){if((e.st||'')!=='down'||e.down<1)continue;const p=e.pel.getWorldPosition(new V());const d=Math.hypot(p.x-TPS.pos.x,p.z-TPS.pos.z);if(d<bd&&facing(p.x,p.z)){bd=d;best=e;}}return best;};
 HK.tick=(dt,cur)=>{const L=(ACT.opts||[]).map(o=>o[0]);let nat=null,spe=null,isAmb=false;
  if(L.includes('絞める')||L.includes('投げる')){ring.setAttribute('stroke-dashoffset',100);hl.t=0;return false;}/* 立っている敵がそばにいるときは技を優先 */
  if(L.includes('担ぐ')){isAmb=true;const e=downedNear();spe=e?()=>D.lift(e):null;}
  else if(L.includes('開ける')){isAmb=true;nat=()=>opF('開ける')[1]();spe=L.includes('覗く')?()=>opF('覗く')[1]():null;}
  if(!isAmb){ring.setAttribute('stroke-dashoffset',100);hl.t=0;return false;}
  const pushing=F&&!needUp&&!G.hold&&PAD.m>.3;
  if(AM==='1'||AM==='2'){const f=AM==='2'&&PAD.sst==='crouch'?(spe||nat):nat;if(pushing&&f){pa.t+=dt;if(pa.t>.15)start(f());}else pa.t=0;}
  else{const firm=SR>.6;if(pushing&&firm&&nat){pa.t+=dt;hl.t=0;if(pa.t>.15)start(nat());}else pa.t=0;
   if(F&&!needUp&&!firm&&SR>.25&&spe){hl.t+=dt;PAD.sx=PAD.sy=PAD.m=0;/* そっと押している間は その場で止まる（倒れた敵の上を歩いて越えない） */if(hl.t>HOLD)start(spe());}else hl.t=Math.max(0,hl.t-dt*3);}
  ring.setAttribute('stroke-dashoffset',100-Math.min(1,hl.t/HOLD)*100);return true;};
 // 1: ものをタップ＝特別な動き（倒れた敵＝担ぐ、ドア＝覗く。近くにいるときだけ）
 HK.tap=(x,y,sd)=>{if(AM!=='1'||ACT.carry)return false;
  for(const e of TPS.enemies){if((e.st||'')!=='down'||e.down<1)continue;const p=e.pel.getWorldPosition(new V());if(Math.hypot(p.x-TPS.pos.x,p.z-TPS.pos.z)>1.5)continue;
   const d=dpt([e.head,e.ch,e.pel,e.kL,e.kR].map(o=>o.getWorldPosition(new V())),x,y);if(d<64&&d<sd){start(D.lift(e));return true;}}
  for(const dr of TPS.doors){if(dr.busy||dr.ang)continue;const l=D.doorL(dr,[TPS.pos.x,TPS.pos.z]);if(!(l[1]<-.2&&l[1]>-1.6&&Math.abs(l[0])<.6))continue;
   const pts=[];for(const yy of[.3,.7,1.1])for(const xx of[-.2,0,.2])pts.push(new V(dr.x+xx*Math.cos(dr.ry),yy,dr.z-xx*Math.sin(dr.ry)));if(dpt(pts,x,y)<64){start(D.peek(dr));return true;}}
  return false;};
 // はじめから敵を 2 人倒しておく。プレイヤーは倒れた敵の手前（ドアは後ろ）
 setTimeout(()=>{for(const i of[0,1]){const e=TPS.enemies[i];e.down=1e-6;e.st='down';e.col.h=.12;e.fallYaw=Math.PI;}
  TPS.pos.set(-2.6,0,-12.4);PAD.H=PAD.C=PAD.Y=PAD.tgt=0;__camC.yaw=Math.PI;setAM('1');},120);
 window.__amb={setAM,get am(){return AM},get ring(){return hl.t}};
}
"""
s=base
R(" window.__ACTdbg={ctxOpts,vaultFind,SUP,LIEF,PK,"," window.__ACTdbg={ctxOpts,vaultFind,SUP,LIEF,PK,lift,peek,doorL,")
R(a,inj.replace('/*__AMB__*/',AMB)+a)
s=re.sub(r"<title>[^<]*</title>","<title>一意でない動作の分け方</title>",s,count=1)
open('dist/review-ambig.html','w').write(s);print('ok ambig')
# ---------- ドアの覗き・開け閉めの制御の比較ページ dist/review-door.html（2026-11-30 Shuji「1で。ただ有効範囲内ならハイライトという淡く点滅してほしい」「問題はドアの除きと開閉の制御だな」） ----------
# 決まったこと（どの案も同じ）: 一意でない動作は タップ（倒れた敵をタップ＝担ぐ、ドアをタップ＝覗く。押し込み＝通り過ぎる・開ける）。遠くからタップしても何もしない
#   タップできる範囲にある もの（倒れた敵・ドア）は 淡く点滅する（文字は出さない）
# ドアの案（上のタブで切り替え）:
#  1 今まで: 覗くのは約 5 秒の動き（少し開けて覗き、閉める。画面を押さえている間は覗いたまま）。開けたドアは 3.5 秒たって離れると自動で閉まる
#  2 覗いたまま待つ: 覗くと、自分で終えるまで少し開けたまま（ドラッグで見回す）。もう一度タップで閉めて戻る
#  3 開けっぱなし: 2 に加えて、開けたドアは自動で閉まらない。開いているドアをタップすると閉まる（すぐそばにいるときは、離れてから閉まる）
DOOR=r"""
{const st3=document.createElement('style');st3.textContent=`#dt{position:fixed;left:0;right:0;top:calc(6px + env(safe-area-inset-top));z-index:30;display:flex;justify-content:center;gap:5px;font-family:-apple-system,"Hiragino Sans",sans-serif;pointer-events:none}
 #dt .t{pointer-events:auto;padding:6px 11px;border-radius:15px;background:rgba(16,18,23,.7);border:1.5px solid rgba(255,255,255,.22);color:#cfd3da;font-size:12.5px;font-weight:700;white-space:nowrap}
 #dt .t.on{background:#f0b23a;border-color:#f0b23a;color:#1a1300}
 #dt .q{pointer-events:auto;width:28px;height:28px;border-radius:50%;background:rgba(16,18,23,.7);border:1.5px solid rgba(255,255,255,.3);color:#fff;font-size:14px;font-weight:700;display:flex;align-items:center;justify-content:center}
 #doorpop{position:fixed;inset:0;z-index:40;background:rgba(0,0,0,.55);display:none;align-items:center;justify-content:center;font-family:-apple-system,"Hiragino Sans",sans-serif}
 #doorpop.on{display:flex}#doorpop .c{width:min(360px,92vw);max-height:84vh;overflow:auto;background:#1b1e25;border:1px solid #3a3f4b;border-radius:14px;padding:14px 16px;color:#e6e8ec;font-size:13px;line-height:1.6}
 #doorpop h3{margin:0 0 6px;font-size:15px}#doorpop ol{margin:4px 0 8px;padding-left:20px}#doorpop .x{margin-top:8px;text-align:center;padding:8px;border-radius:10px;background:#f0b23a;color:#1a1300;font-weight:700}`;document.head.appendChild(st3);
 let DM='1';const TB={1:'1 今まで',2:'2 覗いたまま',3:'3 開けっぱなし'};
 const dtb=document.createElement('div');dtb.id='dt';dtb.innerHTML=Object.entries(TB).map(([k,n])=>`<div class="t" data-k="${k}">${n}</div>`).join('')+'<div class="q">?</div>';document.body.appendChild(dtb);
 const dp=document.createElement('div');dp.id='doorpop';dp.innerHTML=`<div class="c"><h3>ドアの覗き・開け閉め</h3><ol>
 <li><b>1 今まで</b>: ドアをタップ＝覗く（約 5 秒。画面を押さえている間は覗いたまま）。押し込む＝開ける。開けたドアは 3.5 秒たって離れると自動で閉まる</li>
 <li><b>2 覗いたまま</b>: ドアをタップ＝覗く。もう一度タップするまで覗いたまま（ドラッグで見回す）</li>
 <li><b>3 開けっぱなし</b>: 2 と同じ覗き方。開けたドアは閉まらない。開いているドアをタップ＝閉まる（すぐそばにいるときは離れてから）</li></ol>
 <h3>3 案で同じこと</h3><ol><li>タップできる範囲にあるもの（倒れた敵・ドア）は淡く点滅する</li><li>倒れた敵をタップ＝担ぐ（押し込むと通り過ぎる）</li><li>遠くからタップしても何もしない</li></ol>
 <p>3 の閉める動き（手で閉める）はまだ作っていないので、ドアだけが閉まります。</p><div class="x">とじる</div></div>`;document.body.appendChild(dp);
 const setDM=k=>{DM=k;dtb.querySelectorAll('.t').forEach(t=>t.classList.toggle('on',t.dataset.k===k));};
 dtb.querySelectorAll('.t').forEach(t=>t.addEventListener('pointerdown',e=>{e.stopPropagation();setDM(t.dataset.k);}));
 dtb.querySelector('.q').addEventListener('pointerdown',e=>{e.stopPropagation();dp.classList.add('on');});
 dp.addEventListener('pointerdown',e=>{e.stopPropagation();if(e.target===dp||e.target.classList.contains('x'))dp.classList.remove('on');});
 const opF=l=>(ACT.opts||[]).find(o=>o[0]===l);
 const start=A=>{if(!A||ACT.on)return;if(F)needUp=true;ACT.start(A);};
 // ---- タップできる範囲 ----
 const downedOK=e=>(e.st||'')==='down'&&e.down>=1&&(()=>{const p=e.pel.getWorldPosition(new V());return Math.hypot(p.x-TPS.pos.x,p.z-TPS.pos.z)<=1.5;})();
 const doorPeekOK=dr=>{if(dr.busy||dr.ang||ACT.carry)return false;const l=D.doorL(dr,[TPS.pos.x,TPS.pos.z]);return l[1]<-.2&&l[1]>-1.6&&Math.abs(l[0])<.6;};
 const doorCloseOK=dr=>DM==='3'&&!dr.busy&&!!dr.ang&&!dr.closeReq&&Math.hypot(TPS.pos.x-dr.x,TPS.pos.z-dr.z)<=3.0;
 const doorPts=dr=>{const p=[];dr.hinge.updateMatrixWorld(true);for(const yy of[.3,.7,1.1])for(const f of[.2,.5,.8])p.push(dr.hinge.localToWorld(new V(-.6*f,yy,0)));return p;};
 // ---- 淡く点滅（ものの色を少し光らせる。ほかのものと色を共有しないよう、初めて光らせるときに色を写す） ----
 const glow=new Map();const own=o=>{if(o.__own)return;o.traverse(m=>{if(m.isMesh&&m.material&&m.material.emissive){m.material=m.material.clone();}});o.__own=1;};
 const setGlow=(o,w)=>{o.traverse(m=>{if(m.isMesh&&m.material&&m.material.emissive){m.material.emissive.setRGB(1,.82,.5);m.material.emissiveIntensity=w;}});};
 let gt=0;const glowTick=dt=>{gt+=dt;const want=new Set();if(!ACT.on){for(const e of TPS.enemies)if(downedOK(e))want.add(e.g);for(const dr of TPS.doors)if(doorPeekOK(dr)||doorCloseOK(dr))want.add(dr.hinge);if(window.__glowMore)for(const o of window.__glowMore())want.add(o);}
  for(const o of want)if(!glow.has(o)){own(o);glow.set(o,0);}
  const pulse=.16+.12*Math.sin(gt*4.2);/* 淡く点滅（0.04〜0.28、約 1.5 秒で 1 回） */
  for(const[o,w]of glow){const tw=want.has(o)?pulse:0;const nw=w+(tw-w)*(1-Math.exp(-dt*(want.has(o)?14:6)));glow.set(o,nw);setGlow(o,nw);if(!want.has(o)&&nw<.003){setGlow(o,0);glow.delete(o);}}};
 // ---- 押し込み: 倒れた敵＝通り過ぎる、ドア＝開ける ----
 const pa={t:0};
 HK.tick=(dt,cur)=>{const L=(ACT.opts||[]).map(o=>o[0]);if(L.includes('絞める')||L.includes('投げる'))return false;
  if(L.includes('担ぐ')&&!L.includes('開ける')){pa.t=0;return true;}
  if(L.includes('開ける')){const pushing=F&&!needUp&&!G.hold&&PAD.m>.3;if(pushing){pa.t+=dt;if(pa.t>.15){pa.t=0;start(opF('開ける')[1]());}}else pa.t=0;return true;}
  return false;};
 // ---- タップ: 倒れた敵＝担ぐ、ドア＝覗く、（3）開いたドア＝閉める ----
 HK.tap=(x,y,sd)=>{for(const e of TPS.enemies){if(!downedOK(e))continue;const d=dpt([e.head,e.ch,e.pel,e.kL,e.kR].map(o=>o.getWorldPosition(new V())),x,y);if(d<64&&d<sd){start(D.lift(e));return true;}}
  for(const dr of TPS.doors){const ok=doorPeekOK(dr),cl=doorCloseOK(dr);if(!ok&&!cl)continue;if(dpt(doorPts(dr),x,y)<64){if(ok)start(D.peek(dr));else{dr.closeReq=1;}return true;}}
  return false;};
 // ---- 覗いている間（2・3）: もう一度タップするまで覗いたまま。覗いている間のタップを拾う（ドラッグは見回し） ----
 let pk=null;
 addEventListener('pointerdown',e=>{if(!(ACT.on&&ACT.on.clip==='g_peek')||isUI(e.target))return;pk={id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now(),mx:0};},true);
 addEventListener('pointermove',e=>{if(pk&&e.pointerId===pk.id)pk.mx=Math.max(pk.mx,Math.hypot(e.clientX-pk.x,e.clientY-pk.y));},true);
 addEventListener('pointerup',e=>{if(!pk||e.pointerId!==pk.id)return;const tap=pk.mx<14&&performance.now()-pk.t<1000;pk=null;if(tap&&ACT.on&&ACT.on.clip==='g_peek')ACT.on.rel=1;},true);
 const pu9=PAD.update;PAD.update=(dt,c,t)=>{pu9(dt,c,t);glowTick(dt);
  const A=ACT.on;if(A&&A.clip==='g_peek'&&DM!=='1'&&!A.rel&&mt>2.6)mt=2.6;/* 少し開けて覗いたまま（2.0〜3.6 秒がドアの開いている間） */
  for(const dr of TPS.doors){if(!dr.ang||dr.busy)continue;
   if(DM==='3'&&!dr.closeReq&&!dr.closing)dr.openT=0;/* 開けっぱなし */
   if(dr.closeReq){dr.openT=Math.max(dr.openT||0,3.6);if(!dr.ang)dr.closeReq=0;}}
  for(const dr of TPS.doors)if(!dr.ang)dr.closeReq=0;};
 // はじめ: ドアの前（取っ手の側）。後ろに倒れた敵が 1 人
 setTimeout(()=>{const e=TPS.enemies[0];e.down=1e-6;e.st='down';e.col.h=.12;e.fallYaw=Math.PI;TPS.pos.set(-2,0,-14.6);PAD.H=PAD.C=PAD.Y=PAD.tgt=Math.PI;__camC.yaw=0;setDM('1');},120);
 window.__door={setDM,get dm(){return DM},get glow(){return [...glow.values()].map(v=>+v.toFixed(3))},doorPts:i=>doorPts(TPS.doors[i]).map(p=>sp(p))};
}
"""
s=base
R(" window.__ACTdbg={ctxOpts,vaultFind,SUP,LIEF,PK,"," window.__ACTdbg={ctxOpts,vaultFind,SUP,LIEF,PK,lift,peek,doorL,")
R(a,inj.replace('/*__AMB__*/',DOOR)+a)
s=s.replace("t.closest('#tt,#pop,#me,#at,#ambpop')","t.closest('#tt,#pop,#me,#at,#ambpop,#dt,#doorpop')",1)
s=re.sub(r"<title>[^<]*</title>","<title>ドアの覗きと開け閉め</title>",s,count=1)
open('dist/review-door.html','w').write(s);print('ok door')
# ---------- 覗いている途中から そのまま開けて入る案 dist/review-peekopen.html（2026-11-30 Shuji「タップしたらのぞいて、タップせず突き進んだら開けるわけね」→「その案もプレビューで見せて」） ----------
# ドアの比較ページの 2（覗いたまま）の上に。覗いている間に…
#  A 上へはらう: 見回しは今までどおりドラッグ。上へ大きくはらう（90px 以上）＝そのまま開けて入る。下へはらう・タップ＝やめて戻る
#  B 倒す: 見回しは自動（ゆっくり左右を見る）。指はスティック: 上（ドアの方）へ倒す＝そのまま開けて入る、下（手前）へ倒す・タップ＝やめて戻る
#  覗いた姿勢から開ける動きへは 0.4 秒でつなぎ、少し開いたドアもそこから開く。目線のカメラは 0.6 秒でいつものカメラへ戻す
PEEK=DOOR.replace("setDM('1');},120);","setDM('2');},120);")+r"""
{const st4=document.createElement('style');st4.textContent=`#dt{display:none!important}
 #pt{position:fixed;left:0;right:0;top:calc(6px + env(safe-area-inset-top));z-index:30;display:flex;justify-content:center;gap:5px;font-family:-apple-system,"Hiragino Sans",sans-serif;pointer-events:none}
 #pt .t{pointer-events:auto;padding:6px 12px;border-radius:15px;background:rgba(16,18,23,.7);border:1.5px solid rgba(255,255,255,.22);color:#cfd3da;font-size:12.5px;font-weight:700;white-space:nowrap}
 #pt .t.on{background:#f0b23a;border-color:#f0b23a;color:#1a1300}
 #pt .q{pointer-events:auto;width:28px;height:28px;border-radius:50%;background:rgba(16,18,23,.7);border:1.5px solid rgba(255,255,255,.3);color:#fff;font-size:14px;font-weight:700;display:flex;align-items:center;justify-content:center}
 #peekpop{position:fixed;inset:0;z-index:40;background:rgba(0,0,0,.55);display:none;align-items:center;justify-content:center;font-family:-apple-system,"Hiragino Sans",sans-serif}
 #peekpop.on{display:flex}#peekpop .c{width:min(360px,92vw);max-height:84vh;overflow:auto;background:#1b1e25;border:1px solid #3a3f4b;border-radius:14px;padding:14px 16px;color:#e6e8ec;font-size:13px;line-height:1.6}
 #peekpop h3{margin:0 0 6px;font-size:15px}#peekpop ol{margin:4px 0 8px;padding-left:20px}#peekpop .x{margin-top:8px;text-align:center;padding:8px;border-radius:10px;background:#f0b23a;color:#1a1300;font-weight:700}`;document.head.appendChild(st4);
 let PM='A';const ptb=document.createElement('div');ptb.id='pt';ptb.innerHTML='<div class="t" data-k="A">A 上へはらう</div><div class="t" data-k="B">B 倒す</div><div class="q">?</div>';document.body.appendChild(ptb);
 const pp=document.createElement('div');pp.id='peekpop';pp.innerHTML=`<div class="c"><h3>覗いている途中から開けて入る</h3><ol>
 <li><b>A 上へはらう</b>: 見回しはドラッグ。上へ大きくはらう＝そのまま開けて入る。下へはらう・タップ＝やめて戻る</li>
 <li><b>B 倒す</b>: 見回しは自動（ゆっくり左右を見る）。指はスティック。上（ドアの方）へ倒す＝そのまま開けて入る。下（手前）へ倒す・タップ＝やめて戻る</li></ol>
 <h3>同じこと</h3><ol><li>ドアをタップ＝覗く（覗いたまま待つ）、押し込む＝開ける</li><li>タップできる範囲のもの（ドア・倒れた敵）は淡く点滅</li></ol><div class="x">とじる</div></div>`;document.body.appendChild(pp);
 const setPM=k=>{PM=k;ptb.querySelectorAll('.t').forEach(t=>t.classList.toggle('on',t.dataset.k===k));};
 ptb.querySelectorAll('.t').forEach(t=>t.addEventListener('pointerdown',e=>{e.stopPropagation();setPM(t.dataset.k);}));
 ptb.querySelector('.q').addEventListener('pointerdown',e=>{e.stopPropagation();pp.classList.add('on');});
 pp.addEventListener('pointerdown',e=>{e.stopPropagation();if(e.target===pp||e.target.classList.contains('x'))pp.classList.remove('on');});
 const ssm=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x);};
 const peeking=()=>ACT.on&&ACT.on.clip==='g_peek'&&!ACT.on.rel;
 // 覗いている途中から開ける: 覗く行動を終わりの処理なしで降ろし（ドアを閉じた形に戻さない）、開ける行動を今の姿勢からつなぐ
 let cs=null;
 const peekToOpen=()=>{const A=ACT.on;if(!A||A.clip!=='g_peek')return;let dr=null,bd=9;for(const d of TPS.doors){const k=Math.hypot(d.x-TPS.pos.x,d.z-TPS.pos.z);if(k<bd){bd=k;dr=d;}}if(!dr)return;
  const a0=dr.hinge.rotation.y-dr.ry;cs={p:camera.position.clone(),q:camera.quaternion.clone(),t:0};dr.busy=0;ACT.on=null;
  const B2=D.openD(dr);const af=B2.after;B2.after=(t,P)=>{af(t,P);const k=ssm(t/.45);dr.ang=a0*(1-k)+dr.ang*k;dr.hinge.rotation.y=dr.ry+dr.ang;};B2.Ta=.35;ACT.start(B2);};
 /* 混ぜたカメラを次のフレームのいつものカメラの計算に使わないよう、計算の前に混ぜる前の位置へ戻す（戻さないと、いつものカメラのなめらかな追従と食い合って 1 フレームおきに揺れた） */
 {const rig9=window.camRig;window.camRig=dt=>{if(cs&&cs.raw){camera.position.copy(cs.raw.p);camera.quaternion.copy(cs.raw.q);}rig9(dt);if(!cs)return;cs.raw={p:camera.position.clone(),q:camera.quaternion.clone()};cs.t+=dt;const w=1-ssm(cs.t/.6);if(w<=0){cs=null;return;}camera.position.lerp(cs.p,w);camera.quaternion.slerp(cs.q,w);};}
 // 指（覗いている間）
 let f9=null;
 addEventListener('pointerdown',e=>{if(!peeking()||isUI(e.target))return;f9={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dy:0,t:0};
  if(PM==='B'){D.PK.d=null;fst.style.left=e.clientX+'px';fst.style.top=e.clientY+'px';fst.classList.add('on');kn.style.transform='';}},true);
 addEventListener('pointermove',e=>{if(!f9||e.pointerId!==f9.id)return;f9.dx=e.clientX-f9.x;f9.dy=e.clientY-f9.y;
  if(PM==='B'){D.PK.d=null;const d=Math.hypot(f9.dx,f9.dy),k=d>50?50/d:1;kn.style.transform=`translate(${f9.dx*k}px,${f9.dy*k}px)`;}},true);
 addEventListener('pointerup',e=>{if(!f9||e.pointerId!==f9.id)return;const{dx,dy}=f9;f9=null;fst.classList.remove('on');if(!peeking())return;
  if(PM==='A'){if(dy<-90&&Math.abs(dy)>1.5*Math.abs(dx))peekToOpen();else if(dy>90&&Math.abs(dy)>1.5*Math.abs(dx))ACT.on.rel=1;}},true);
 // B: 倒している間、上へ 0.15 秒で開けて入る、下へでやめる。見回しは自動
 let pt9=0,hold9=0;const pu8=PAD.update;PAD.update=(dt,c,t)=>{pu8(dt,c,t);pt9+=dt;
  if(PM==='B'&&peeking()){if(mt>2.0){D.PK.yaw=.55*Math.sin((pt9)*.9);D.PK.pit=-.05;}
   if(f9){const d=Math.hypot(f9.dx,f9.dy);if(d>25&&-f9.dy>1.2*Math.abs(f9.dx)){hold9+=dt;if(hold9>.15){hold9=0;f9=null;fst.classList.remove('on');peekToOpen();}}else if(d>25&&f9.dy>1.2*Math.abs(f9.dx)){hold9=0;ACT.on.rel=1;}else hold9=0;}}};
 setTimeout(()=>setPM('A'),150);
 window.__peek={setPM,get pm(){return PM},open:peekToOpen};
}
"""
s=base
R(" window.__ACTdbg={ctxOpts,vaultFind,SUP,LIEF,PK,"," window.__ACTdbg={ctxOpts,vaultFind,SUP,LIEF,PK,lift,peek,doorL,openD,")
R(a,inj.replace('/*__AMB__*/',PEEK)+a)
s=s.replace("t.closest('#tt,#pop,#me,#at,#ambpop')","t.closest('#tt,#pop,#me,#at,#ambpop,#dt,#doorpop,#pt,#peekpop')",1)
s=re.sub(r"<title>[^<]*</title>","<title>覗いてから開ける</title>",s,count=1)
open('dist/review-peekopen.html','w').write(s);print('ok peekopen')

# ---------- 親指 1 本の操作の試作ページ dist/review-trigger.html を 決まったものを全部入れて作り直す（2026-11-30 Shuji「bで入れて、その他各インタラクト可能なオブジェクトのエリアに入ったらドアと同じように点滅して欲しい」） ----------
#  - 一意でない動作は タップ（倒れた敵＝担ぐ、ドア＝覗く。押し込み＝通り過ぎる・開ける）、遠くからタップしても何もしない（SPEC 7-12 の 10）
#  - ドアは「覗いたまま」: 覗くと、もう一度タップするまで少し開けたまま（SPEC 7-12 の 11 の 2）。覗いている間は 自動でゆっくり左右を見て、指はスティック: 上へ倒す＝そのまま開けて入る、下へ倒す・タップ＝やめる（12 の B）
#  - 関われるもの全部、その範囲に入ったら淡く点滅: 立っている敵（1.25m 以内＝絞める・投げる）、倒れた敵（1.5m）、ドア（覗ける・開けられる所）、木箱（担いでいるとき 1.3m 以内＝隠す）、段（高さ .25〜.6・厚さ .62 以下、0.9m 以内＝乗り越える。木箱も担いでいないときは段）
GLOWALL=r"""
{const st5=document.createElement('style');st5.textContent='#dt,#pt,#doorpop,#peekpop{display:none!important}';document.head.appendChild(st5);
 const ests=e=>e.st||(e.down?'down':'stand');
 const rectD=b=>{const px=TPS.pos.x,pz=TPS.pos.z;const dx=Math.max(b.x0-px,0,px-b.x1),dz=Math.max(b.z0-pz,0,pz-b.z1);return Math.hypot(dx,dz);};
 // 段の見た目の部品（当たりの箱と同じ位置・高さの箱）を探しておく
 const stepMesh=b=>{if(b.__m!==undefined)return b.__m;const cx=(b.x0+b.x1)/2,cz=(b.z0+b.z1)/2;b.__m=null;for(const o of scene.children){if(o.isMesh&&o.geometry&&o.geometry.type==='BoxGeometry'&&Math.abs(o.position.x-cx)<.02&&Math.abs(o.position.z-cz)<.02&&Math.abs(o.position.y-b.h/2)<.02){b.__m=o;break;}}return b.__m;};
 const crateOf=b=>TPS.crates.find(c=>Math.abs(c.g.position.x-(b.x0+b.x1)/2)<.02&&Math.abs(c.g.position.z-(b.z0+b.z1)/2)<.02);
 window.__glowMore=()=>{const out=[];if(ACT.on)return out;
  if(!ACT.carry)for(const e of TPS.enemies){if(ests(e)!=='stand')continue;if(Math.hypot(e.g.position.x-TPS.pos.x,e.g.position.z-TPS.pos.z)<=1.25)out.push(e.g);}
  for(const dr of TPS.doors){if(dr.busy||dr.ang||ACT.carry)continue;const l=D.doorL(dr,[TPS.pos.x,TPS.pos.z]);if(Math.abs(l[0])<.6&&Math.abs(l[1])<=1.3&&Math.abs(l[1])>.15)out.push(dr.hinge);}
  for(const b of TPS.boxes){if(b.enemy||b.door)continue;if(b.crate){const cr=crateOf(b);if(!cr)continue;
    if(ACT.carry){if(!cr.used&&Math.hypot(cr.g.position.x-TPS.pos.x,cr.g.position.z-TPS.pos.z)<=1.3)out.push(cr.g);}
    else if(rectD(b)<=.9)out.push(cr.g);continue;}
   if(ACT.carry||b.h<.25||b.h>.6||Math.min(b.x1-b.x0,b.z1-b.z0)>.62)continue;if(rectD(b)<=.9){const m=stepMesh(b);if(m)out.push(m);}}
  return out;};
 setTimeout(()=>{window.__peek&&__peek.setPM('B');},200);
}
"""
s=base
R(" window.__ACTdbg={ctxOpts,vaultFind,SUP,LIEF,PK,"," window.__ACTdbg={ctxOpts,vaultFind,SUP,LIEF,PK,lift,peek,doorL,openD,")
R(a,inj.replace('/*__AMB__*/',PEEK+GLOWALL)+a)
s=s.replace("t.closest('#tt,#pop,#me,#at,#ambpop')","t.closest('#tt,#pop,#me,#at,#ambpop,#dt,#doorpop,#pt,#peekpop')",1)
s=re.sub(r"<title>[^<]*</title>","<title>親指 1 本の操作</title>",s,count=1)
open('dist/review-trigger.html','w').write(s);print('ok trigger（決まったものを全部入れた形）')

# ---------- 素手と銃の切り替えの比較ページ dist/review-weapon.html（2026-11-30 Shuji「素手と銃の切り替えはどうすればいいと思う？」） ----------
# 親指 1 本の操作（決まったものを全部入れた形）の上で、上のタブで切り替え。はじめは素手
#  A 自分を長押し: 自分を長押し（0.45 秒）するたびに 素手 → 拳銃 → ライフル → 素手（自分をタップは今までどおり姿勢）
#  B 自動で抜く: ふだんは素手。敵をタップすると銃を抜いて撃つ（12m まで拳銃、それより遠いとライフル、20m まで）。撃たずに下げてから 1.5 秒でしまう
#  C 自分を上へはらう: 自分から上へはらう（50px 以上）たびに 素手 → 拳銃 → ライフル → 素手。自分に触れた指では歩かない
WEAPON=r"""
{const st6=document.createElement('style');st6.textContent=`#wt{position:fixed;left:0;right:0;top:calc(6px + env(safe-area-inset-top));z-index:30;display:flex;justify-content:center;gap:5px;font-family:-apple-system,"Hiragino Sans",sans-serif;pointer-events:none}
 #wt .t{pointer-events:auto;padding:6px 10px;border-radius:15px;background:rgba(16,18,23,.7);border:1.5px solid rgba(255,255,255,.22);color:#cfd3da;font-size:12px;font-weight:700;white-space:nowrap}
 #wt .t.on{background:#f0b23a;border-color:#f0b23a;color:#1a1300}
 #wt .q{pointer-events:auto;width:28px;height:28px;border-radius:50%;background:rgba(16,18,23,.7);border:1.5px solid rgba(255,255,255,.3);color:#fff;font-size:14px;font-weight:700;display:flex;align-items:center;justify-content:center}
 #wpop{position:fixed;inset:0;z-index:40;background:rgba(0,0,0,.55);display:none;align-items:center;justify-content:center;font-family:-apple-system,"Hiragino Sans",sans-serif}
 #wpop.on{display:flex}#wpop .c{width:min(360px,92vw);max-height:84vh;overflow:auto;background:#1b1e25;border:1px solid #3a3f4b;border-radius:14px;padding:14px 16px;color:#e6e8ec;font-size:13px;line-height:1.6}
 #wpop h3{margin:0 0 6px;font-size:15px}#wpop ol{margin:4px 0 8px;padding-left:20px}#wpop .x{margin-top:8px;text-align:center;padding:8px;border-radius:10px;background:#f0b23a;color:#1a1300;font-weight:700}`;document.head.appendChild(st6);
 let WM='A';const wt=document.createElement('div');wt.id='wt';wt.innerHTML='<div class="t" data-k="A">A 長押し</div><div class="t" data-k="B">B 自動で抜く</div><div class="t" data-k="C">C 上へはらう</div><div class="q">?</div>';document.body.appendChild(wt);
 const wp=document.createElement('div');wp.id='wpop';wp.innerHTML=`<div class="c"><h3>素手と銃の切り替え</h3><ol>
 <li><b>A 長押し</b>: 自分を長押しするたびに 素手 → 拳銃 → ライフル → 素手</li>
 <li><b>B 自動で抜く</b>: ふだんは素手。敵をタップすると銃を抜いて撃つ（12m まで拳銃、遠いとライフル）。撃ち終えて少しするとしまう</li>
 <li><b>C 上へはらう</b>: 自分から上へはらうたびに 素手 → 拳銃 → ライフル → 素手</li></ol>
 <h3>同じこと</h3><ol><li>自分をタップ＝姿勢（立ち → しゃがみ → 伏せ）</li><li>敵をタップ＝撃つ（銃を持っているとき）、押し込む＝絞める・投げる（素手でも銃でも）</li></ol><p>はじめは素手です。</p><div class="x">とじる</div></div>`;document.body.appendChild(wp);
 const WPS=['','hg','rf'];const equip=k=>{const b=document.querySelector(`[data-wp="${k}"]`);if(b)b.onpointerdown();};
 const cycle=()=>{lower();const i=WPS.indexOf(PAD.wp||'');equip(WPS[(i+1)%3]);};
 const setWM=k=>{WM=k;wt.querySelectorAll('.t').forEach(t=>t.classList.toggle('on',t.dataset.k===k));lower();equip('');};
 wt.querySelectorAll('.t').forEach(t=>t.addEventListener('pointerdown',e=>{e.stopPropagation();setWM(t.dataset.k);}));
 wt.querySelector('.q').addEventListener('pointerdown',e=>{e.stopPropagation();wp.classList.add('on');});
 wp.addEventListener('pointerdown',e=>{e.stopPropagation();if(e.target===wp||e.target.classList.contains('x'))wp.classList.remove('on');});
 // 自分に触れて始まった指（A: 長押し、C: 上へはらう）
 let g0=null;
 addEventListener('pointerdown',e=>{if(isUI(e.target)||ACT.on)return;g0={id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now(),self:selfD(e.clientX,e.clientY)<70,dx:0,dy:0,done:0};},true);
 addEventListener('pointermove',e=>{if(!g0||e.pointerId!==g0.id)return;g0.dx=e.clientX-g0.x;g0.dy=e.clientY-g0.y;},true);
 addEventListener('pointerup',e=>{if(!g0||e.pointerId!==g0.id)return;const q=g0;g0=null;if(WM==='C'&&q.self&&q.dy<-50&&Math.abs(q.dy)>1.5*Math.abs(q.dx)&&!ACT.carry)cycle();},true);
 // B: ふだんは素手。敵をタップすると抜いて撃つ
 let auto=0,idle=0;
 HK.etap=e=>{if(WM!=='B'||PAD.wp)return false;const d=Math.hypot(e.g.position.x-TPS.pos.x,e.g.position.z-TPS.pos.z);if(d>20)return true;equip(d>12?'rf':'hg');auto=1;idle=0;raise(e);shotWhenReady(e);return true;};
 const pu7=PAD.update;PAD.update=(dt,c,t)=>{
  if(WM==='C'&&g0&&g0.self&&F){PAD.sx=PAD.sy=PAD.m=0;SR=0;}/* 自分に触れた指では歩かない */
  if(WM==='A'&&g0&&g0.self&&F&&!g0.done&&F.mx<14&&performance.now()-g0.t>450&&!ACT.carry){g0.done=1;F.mx=99;cycle();}/* 長押し: タップ（姿勢）にはしない */
  pu7(dt,c,t);
  if(WM==='B'&&auto&&PAD.wp){if(!aimed()&&!PAD.firing){idle+=dt;if(idle>1.5){equip('');auto=0;}}else idle=0;}};
 setTimeout(()=>setWM('A'),260);
 window.__wpn={setWM,get wm(){return WM},get wp(){return PAD.wp||''}};
}
"""
s=base
R(" window.__ACTdbg={ctxOpts,vaultFind,SUP,LIEF,PK,"," window.__ACTdbg={ctxOpts,vaultFind,SUP,LIEF,PK,lift,peek,doorL,openD,")
R(a,inj.replace('/*__AMB__*/',PEEK+GLOWALL+WEAPON)+a)
s=s.replace("t.closest('#tt,#pop,#me,#at,#ambpop')","t.closest('#tt,#pop,#me,#at,#ambpop,#dt,#doorpop,#pt,#peekpop,#wt,#wpop')",1)
s=re.sub(r"<title>[^<]*</title>","<title>素手と銃の切り替え</title>",s,count=1)
open('dist/review-weapon.html','w').write(s);print('ok weapon')

# ---------- 素手と銃の切り替えの比較ページを、確かめたいものだけで作り直す（2026-11-30 Shuji「なんでドアのプレビューをそのまま使うの？手抜きしないで」「確認して欲しいものだけをピックアップしてプレビュー作って。ありもので代用してわけわからなくなるのを避けたい」） ----------
# 入れるもの: 触った所がスティック・自分をタップで姿勢（切り替えの案 A と区別するため）・敵をタップで撃つ・切り替えの 3 案（上のタブ）・敵を立たせ直す ↺
# 入れないもの: ドア・倒れた敵・木箱・点滅・覗く
# 場所: 空いた所に立って、前に 敵 3 人（近い 4m・中くらい 8m・遠い 13m。遠い敵は拳銃の届く 12m より先）。ほかの敵は出さない
WSCENE=r"""
{const st7=document.createElement('style');st7.textContent=`#rv{position:fixed;right:10px;bottom:calc(16px + env(safe-area-inset-bottom));z-index:30;width:40px;height:40px;border-radius:50%;background:rgba(16,18,23,.7);border:1.5px solid rgba(255,255,255,.3);color:#fff;font:700 20px -apple-system,sans-serif;display:flex;align-items:center;justify-content:center}`;document.head.appendChild(st7);
 const P0=[0,-2],H0=Math.PI;const SP=[[-1.5,-5.8],[2.2,-9.6],[-1.8,-14.8]];/* 前に 近い（左）・中くらい（右）・遠い（左の奥）。撃つ線に手前の敵や柱（0,-7）が重ならないよう左右にずらす */
 const place=(e,x,z,ry)=>{e.g.position.set(x,0,z);e.g.quaternion.identity();e.g.rotation.set(0,ry,0);e.down=0;delete e.st;e.fallYaw=undefined;poseD3(e,d3Stand(0,0,0));e.g.visible=true;
  const c=e.col;if(c){c.x0=x-.16;c.x1=x+.16;c.z0=z-.16;c.z1=z+.16;c.h=1.0;}e.g.updateMatrixWorld(true);};
 const reset=()=>{TPS.enemies.forEach((e,i)=>{if(i<3){const[x,z]=SP[i];place(e,x,z,0);}else{e.g.visible=false;e.st='gone';if(e.col)e.col.h=0;}});};
 const rv=document.createElement('div');rv.id='rv';rv.textContent='↺';document.body.appendChild(rv);rv.addEventListener('pointerdown',e=>{e.stopPropagation();reset();});
 setTimeout(()=>{reset();TPS.pos.set(P0[0],0,P0[1]);PAD.H=PAD.C=PAD.Y=PAD.tgt=H0;__camC.yaw=0;},320);
 window.__ws={reset};
}
"""
WEAPON2=WEAPON.replace("<p>はじめは素手です。</p>","<p>はじめは素手です。右下の ↺ で倒した敵が立ち上がります。</p>")
s=base
R(a,inj.replace('/*__AMB__*/',WEAPON2+WSCENE)+a)
s=s.replace("t.closest('#tt,#pop,#me,#at,#ambpop')","t.closest('#tt,#pop,#me,#at,#ambpop,#wt,#wpop,#rv')",1)
s=re.sub(r"<title>[^<]*</title>","<title>素手と銃の切り替え</title>",s,count=1)
open('dist/review-weapon.html','w').write(s);print('ok weapon（確かめたいものだけ）')
# ---------- SR（スナイパーライフル）のスコープの比較ページ dist/review-scope.html（2026-11-30 Shuji「srとかのスコープを入れるしたらどうなる？」） ----------
# 確かめたいものだけ: 触った所がスティック・自分をタップで姿勢・SR（今はライフルの見た目で代用）・スコープの 3 案（上のタブ）・↺（敵を立たせ直す）
# 場所: マップの南西の角の近く（いちばん長く見通せる線の上。角の壁から 2m 前）に立ち、北へ 敵 3 人（11m・21m・26.5m）。ほかの敵・ドア・点滅は出さない
#  A タップで覗く・タップで撃つ: 敵をタップ → スコープ（照準は自動でその敵へ。息で少し揺れる）→ もう一度タップ＝撃つ
#  B ドラッグで狙う・離して撃つ: 敵をタップ → スコープ → 指を置いてドラッグで照準を動かし（揺れあり）、離すと撃つ
#  C 長押しで息を止める: 敵をタップ → スコープ（照準は自動、揺れる）→ 指を置いている間は息を止めて揺れが収まる、離すと撃つ
#  どれも: 撃つと 0.8 秒で元のカメラへ戻る。下へはらう（120px）＝撃たずにやめる。スコープへの出入りは 0.35 秒でなめらかに（視野・カメラの位置）
SCOPE=r"""
{const st8=document.createElement('style');st8.textContent=`#st{position:fixed;left:0;right:0;top:calc(6px + env(safe-area-inset-top));z-index:30;display:flex;justify-content:center;gap:5px;font-family:-apple-system,"Hiragino Sans",sans-serif;pointer-events:none}
 #st .t{pointer-events:auto;padding:6px 10px;border-radius:15px;background:rgba(16,18,23,.7);border:1.5px solid rgba(255,255,255,.22);color:#cfd3da;font-size:12px;font-weight:700;white-space:nowrap}
 #st .t.on{background:#f0b23a;border-color:#f0b23a;color:#1a1300}
 #st .q{pointer-events:auto;width:28px;height:28px;border-radius:50%;background:rgba(16,18,23,.7);border:1.5px solid rgba(255,255,255,.3);color:#fff;font-size:14px;font-weight:700;display:flex;align-items:center;justify-content:center}
 #spop{position:fixed;inset:0;z-index:40;background:rgba(0,0,0,.55);display:none;align-items:center;justify-content:center;font-family:-apple-system,"Hiragino Sans",sans-serif}
 #spop.on{display:flex}#spop .c{width:min(360px,92vw);max-height:84vh;overflow:auto;background:#1b1e25;border:1px solid #3a3f4b;border-radius:14px;padding:14px 16px;color:#e6e8ec;font-size:13px;line-height:1.6}
 #spop h3{margin:0 0 6px;font-size:15px}#spop ol{margin:4px 0 8px;padding-left:20px}#spop .x{margin-top:8px;text-align:center;padding:8px;border-radius:10px;background:#f0b23a;color:#1a1300;font-weight:700}
 #scv{position:fixed;inset:0;z-index:15;pointer-events:none;opacity:0}
 #scv .ring{position:absolute;left:50%;top:50%;width:min(86vw,62vh);height:min(86vw,62vh);transform:translate(-50%,-50%);border-radius:50%;box-shadow:0 0 0 200vmax rgba(0,0,0,.96),inset 0 0 18px 6px rgba(0,0,0,.85)}
 #scv .h,#scv .v{position:absolute;left:50%;top:50%;background:rgba(0,0,0,.85)}#scv .h{width:min(86vw,62vh);height:1.5px;transform:translate(-50%,-50%)}#scv .v{height:min(86vw,62vh);width:1.5px;transform:translate(-50%,-50%)}
 #scv .dot{position:absolute;left:50%;top:50%;width:4px;height:4px;margin:-2px;border-radius:50%;background:#e33}
 #rv{position:fixed;right:10px;bottom:calc(16px + env(safe-area-inset-bottom));z-index:30;width:40px;height:40px;border-radius:50%;background:rgba(16,18,23,.7);border:1.5px solid rgba(255,255,255,.3);color:#fff;font:700 20px -apple-system,sans-serif;display:flex;align-items:center;justify-content:center}`;document.head.appendChild(st8);
 let SM='A';const stb=document.createElement('div');stb.id='st';stb.innerHTML='<div class="t" data-k="A">A タップで撃つ</div><div class="t" data-k="B">B ドラッグ</div><div class="t" data-k="C">C 息を止める</div><div class="q">?</div>';document.body.appendChild(stb);
 const sp2=document.createElement('div');sp2.id='spop';sp2.innerHTML=`<div class="c"><h3>SR のスコープ</h3><ol>
 <li><b>A タップで撃つ</b>: 敵をタップ → スコープを覗く（照準は自動でその敵へ。息で少し揺れる）。もう一度タップ＝撃つ</li>
 <li><b>B ドラッグ</b>: 敵をタップ → スコープを覗く。指を置いてドラッグで照準を動かす（揺れる）。離すと撃つ</li>
 <li><b>C 息を止める</b>: 敵をタップ → スコープを覗く（照準は自動、揺れる）。指を置いている間は息を止めて揺れが収まる。離すと撃つ</li></ol>
 <h3>同じこと</h3><ol><li>撃つと少しして元のカメラへ戻る</li><li>下へはらう＝撃たずにやめる</li><li>敵は前に 11m・21m・26.5m。右下の ↺ で倒した敵が立ち上がる</li><li>SR の見た目は、今はライフルで代用</li></ol><div class="x">とじる</div></div>`;document.body.appendChild(sp2);
 const setSM=k=>{SM=k;stb.querySelectorAll('.t').forEach(t=>t.classList.toggle('on',t.dataset.k===k));exitScope();};
 stb.querySelectorAll('.t').forEach(t=>t.addEventListener('pointerdown',e=>{e.stopPropagation();setSM(t.dataset.k);}));
 stb.querySelector('.q').addEventListener('pointerdown',e=>{e.stopPropagation();sp2.classList.add('on');});
 sp2.addEventListener('pointerdown',e=>{e.stopPropagation();if(e.target===sp2||e.target.classList.contains('x'))sp2.classList.remove('on');});
 const scv=document.createElement('div');scv.id='scv';scv.innerHTML='<div class="ring"></div><div class="h"></div><div class="v"></div><div class="dot"></div>';document.body.appendChild(scv);
 const ssm=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x);};
 // ---- スコープの状態 ----
 const SC={on:false,u:0,yaw:0,pit:0,e:null,t:0,hold:0,calm:0,shotT:-1,f:null};
 const eye=()=>{root.updateMatrixWorld(true);return B.head.getWorldPosition(new V()).add(new V(0,.05,0));};
 const aimTo=e=>{const p=e.ch.getWorldPosition(new V()),o=eye();return[Math.atan2(p.x-o.x,p.z-o.z),Math.atan2(p.y-o.y,Math.hypot(p.x-o.x,p.z-o.z))];};
 const sway=()=>{const k=1-.9*SC.calm;return[(.010*Math.sin(SC.t*1.3)+.005*Math.sin(SC.t*2.9+1))*k,(.008*Math.sin(SC.t*1.7+.6)+.004*Math.sin(SC.t*3.3))*k];};
 const dirNow=()=>{const s=sway();const y=SC.yaw+s[0],p=SC.pit+s[1];return new V(Math.sin(y)*Math.cos(p),Math.sin(p),Math.cos(y)*Math.cos(p));};
 const enterScope=e=>{if(!PAD.wp)equipRF();SC.e=e;[SC.yaw,SC.pit]=aimTo(e);SC.on=true;SC.t=0;SC.calm=0;SC.shotT=-1;PAD.md='aim';__padTo();padRefresh();};
 const exitScope=()=>{SC.on=false;SC.e=null;SC.hold=0;if(PAD.md==='aim'&&!PAD.firing){setTimeout(()=>{if(!SC.on){PAD.md='low';__padTo();padRefresh();}},350);}};
 const equipRF=()=>{const b=document.querySelector('[data-wp="rf"]');b&&b.onpointerdown();};
 // 撃つ: 弾はスコープの真ん中（揺れを含む）へ
 // 照準の線（カメラから真ん中へ）が最初に当たる敵の点を狙う（銃口はカメラから横にずれているので、遠くの一点を狙うと敵の距離で照準からずれた）
 const rayHit=(o,d)=>{let best=60;for(const e of TPS.enemies){if(e.down||e.st==='gone')continue;for(const[c,r]of[[e.head.getWorldPosition(new V()),.17],[e.ch.localToWorld(new V(0,.08,0)),.13],[e.pel.getWorldPosition(new V()),.12]]){const L=c.clone().sub(o);const t=L.dot(d);if(t<0)continue;const d2=L.lengthSq()-t*t;if(d2>r*r)continue;const t0=t-Math.sqrt(r*r-d2);if(t0>0&&t0<best)best=t0;}}return best;};
 const sd0=TPS.shotDir;TPS.shotDir=o=>{if(SC.u>.5){const d=dirNow();const c=camera.position.clone();const pt=c.clone().addScaledVector(d,rayHit(c,d));return pt.sub(o).normalize();}return sd0?sd0(o):null;};
 const fire=()=>{if(!SC.on||SC.shotT>=0)return;SC.shotT=0;PAD.firing=false;PAD.startFire();setTimeout(()=>{PAD.stopFire();},250);};
 // ---- カメラ: いつものカメラからスコープ（目の位置・視野 7°）へ 0.35 秒でなめらかに ----
 {const rig8=window.camRig;window.camRig=dt=>{rig8(dt);SC.u=Math.max(0,Math.min(1,SC.u+(SC.on?1:-1)*dt/.35));const w=ssm(SC.u);scv.style.opacity=ssm((SC.u-.55)/.45);root.visible=SC.u<.7;/* スコープにほぼ入ったら自分の体は見せない（黒い枠が出てから） */fst.style.visibility=SC.u>.05?'hidden':'';/* スコープの間は指のスティックの輪を出さない */
   if(w<=0){if(camera.fov!==camera.__f0&&camera.__f0){camera.fov=camera.__f0;camera.updateProjectionMatrix();}return;}
   if(!camera.__f0)camera.__f0=camera.fov;const f0=camera.fov;const d=dirNow();const o=eye().addScaledVector(new V(d.x,0,d.z).normalize(),.25);/* 顔の少し前（目の位置だと自分の頭の内側が映って真っ暗だった） */const q=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(o,o.clone().add(d),new V(0,1,0)));
   camera.position.lerp(o,w);camera.quaternion.slerp(q,w);camera.fov=f0+(7-f0)*w;camera.updateProjectionMatrix();};}
 // ---- 毎フレーム: 体を照準へ向ける、揺れの時間、撃ったあと戻る ----
 const pu6=PAD.update;PAD.update=(dt,c,t)=>{if(SC.on){PAD.sx=PAD.sy=PAD.m=0;}pu6(dt,c,t);
  if(SC.on){SC.t+=dt;if(SM==='C')SC.calm=Math.min(1,Math.max(0,SC.calm+(SC.hold?1:-1)*dt/.3));PAD.Y=PAD.C=PAD.H=PAD.tgt=SC.yaw;PAD.vY=PAD.vC=PAD.vH=0;window.HEADING=SC.yaw;
   if((SM==='A'||SM==='C')&&SC.e&&!SC.e.down){const a=aimTo(SC.e);SC.yaw+=(a[0]-SC.yaw)*Math.min(1,dt*6);SC.pit+=(a[1]-SC.pit)*Math.min(1,dt*6);}
   if(SC.shotT>=0){SC.shotT+=dt;if(SC.shotT>.8)exitScope();}}};
 // ---- 指（スコープの間） ----
 addEventListener('pointerdown',e=>{if(!SC.on||isUI(e.target))return;SC.f={id:e.pointerId,x:e.clientX,y:e.clientY,lx:e.clientX,ly:e.clientY};if(SM==='C')SC.hold=1;},true);
 addEventListener('pointermove',e=>{const f=SC.f;if(!f||e.pointerId!==f.id)return;const dx=e.clientX-f.lx,dy=e.clientY-f.ly;f.lx=e.clientX;f.ly=e.clientY;
  if(SM==='B'&&SC.on){const k=.0006;SC.yaw-=dx*k;SC.pit=Math.max(-.5,Math.min(.5,SC.pit-dy*k));}},true);
 addEventListener('pointerup',e=>{const f=SC.f;if(!f||e.pointerId!==f.id)return;SC.f=null;SC.hold=0;if(!SC.on)return;const ty=e.clientY-f.y,tx=e.clientX-f.x;
  if(ty>120&&ty>1.5*Math.abs(tx)){exitScope();return;}/* 下へはらう＝やめる */
  if(SM==='B'||SM==='C')fire();},true);
 // 敵をタップ: スコープの外 → 覗く、A のスコープの中 → 撃つ。スコープの間は ほかのタップ（姿勢など）を受けない
 HK.etap=e=>{if(SC.on){if(SM==='A')fire();return true;}if(ACT.carry)return true;enterScope(e);return true;};
 HK.tap=(x,y,sd)=>{if(SC.on){if(SM==='A')fire();return true;}return false;};
 // ---- 場所と敵 ----
 const P0=[-18.3,-16];const SPOT=[[-19.3,-5],[-17.6,5],[-18.6,10.5]];/* 11m・21m・26.5m（左右に少しずらす）。立つ所は角の壁から 2m 前（後ろが壁だとカメラが回り込んで横を向いた） */
 const place=(e,x,z,ry)=>{e.g.position.set(x,0,z);e.g.quaternion.identity();e.g.rotation.set(0,ry,0);e.down=0;delete e.st;e.fallYaw=undefined;poseD3(e,d3Stand(0,0,0));e.g.visible=true;
  const c=e.col;if(c){c.x0=x-.16;c.x1=x+.16;c.z0=z-.16;c.z1=z+.16;c.h=1.0;}e.g.updateMatrixWorld(true);};
 const reset=()=>{TPS.enemies.forEach((e,i)=>{if(i<3){const[x,z]=SPOT[i];place(e,x,z,Math.PI);}else{e.g.visible=false;e.st='gone';if(e.col)e.col.h=0;}});};
 const rv=document.createElement('div');rv.id='rv';rv.textContent='↺';document.body.appendChild(rv);rv.addEventListener('pointerdown',e=>{e.stopPropagation();exitScope();reset();});
 setTimeout(()=>{reset();equipRF();TPS.pos.set(P0[0],0,P0[1]);PAD.H=PAD.C=PAD.Y=PAD.tgt=0;__camC.yaw=Math.PI;setSM('A');},320);
 window.__sc={ray:()=>{const d=dirNow(),c=camera.position.clone();return rayHit(c,d);},setSM,get sm(){return SM},get on(){return SC.on},get u(){return SC.u},get calm(){return SC.calm},sway,reset};
}
"""
s=base
R(a,inj.replace('/*__AMB__*/',SCOPE)+a)
s=s.replace("t.closest('#tt,#pop,#me,#at,#ambpop')","t.closest('#tt,#pop,#me,#at,#ambpop,#st,#spop,#rv')",1)
s=re.sub(r"<title>[^<]*</title>","<title>SR のスコープ</title>",s,count=1)
open('dist/review-scope.html','w').write(s);print('ok scope')
# ---------- 武器の帯のプレビュー dist/review-band.html（2026-11-30 Shuji「プレイヤーフリックで切り替えしたい。フリックすると身体より前のレイヤーにオーバーレイ気味に帯が表示されそれを縦帯のカルーセルっぽく、装備する奴だけ大きく四角い枠で、帯自体の全体サイズは体と同じ程度」と質問への答え） ----------
# 確かめたいものだけ: 触った所がスティック・自分をタップで姿勢・自分を上下にフリック（0.25 秒以内に 40px 以上はらって離す）で帯・帯を上下にはらって回す・大きな枠をタップで装備・枠の外をタップで閉じる・帯の間は時間をゆっくり（1/4）
# 並ぶもの: 素手・拳銃・小銃・狙撃銃（狙撃銃の見た目は、今は小銃で代用）。担いでいる間は出さない。敵・ドアなどは出さない
BAND=r"""
{const st9=document.createElement('style');st9.textContent=`
 #band{position:fixed;z-index:24;left:0;top:0;overflow:hidden;border-radius:14px;transform:translate(-50%,-50%) scale(.92);opacity:0;pointer-events:none;transition:opacity .18s,transform .18s;font-family:-apple-system,"Hiragino Sans",sans-serif;touch-action:none}
 #band.on{opacity:1;transform:translate(-50%,-50%) scale(1);pointer-events:auto}
 #band .bg{position:absolute;inset:0;border-radius:14px;background:rgba(12,14,18,.55);border:1px solid rgba(255,255,255,.18);backdrop-filter:blur(2px)}
 #band .it{position:absolute;left:50%;top:50%;display:flex;flex-direction:column;align-items:center;justify-content:center;border-radius:10px;color:#e9ebef;transform-origin:center}
 #band .it svg{width:62%;height:62%}#band .it span{font-size:11px;font-weight:700;margin-top:2px;white-space:nowrap}
 #band .fr{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);border:2.5px solid #f0b23a;border-radius:12px;box-shadow:0 0 0 1px rgba(0,0,0,.4),0 0 14px rgba(240,178,58,.35);pointer-events:none}
 #bq{position:fixed;right:10px;top:calc(8px + env(safe-area-inset-top));z-index:30;width:30px;height:30px;border-radius:50%;background:rgba(16,18,23,.7);border:1.5px solid rgba(255,255,255,.3);color:#fff;font:700 14px -apple-system,sans-serif;display:flex;align-items:center;justify-content:center}
 #bpop{position:fixed;inset:0;z-index:40;background:rgba(0,0,0,.55);display:none;align-items:center;justify-content:center;font-family:-apple-system,"Hiragino Sans",sans-serif}
 #bpop.on{display:flex}#bpop .c{width:min(360px,92vw);background:#1b1e25;border:1px solid #3a3f4b;border-radius:14px;padding:14px 16px;color:#e6e8ec;font-size:13px;line-height:1.6}
 #bpop ol{margin:4px 0 8px;padding-left:20px}#bpop .x{margin-top:8px;text-align:center;padding:8px;border-radius:10px;background:#f0b23a;color:#1a1300;font-weight:700}`;document.head.appendChild(st9);
 const ICON={
  '':'<svg viewBox="0 0 40 40"><path d="M12 22c0-5 2-9 5-9h9c3 0 5 2 5 5v6c0 6-4 10-10 10h-2c-4 0-7-3-7-7z" fill="none" stroke="#e9ebef" stroke-width="2.4"/><path d="M17 13v6M21 13v6M25 13v6" stroke="#e9ebef" stroke-width="2"/></svg>',
  hg:'<svg viewBox="0 0 40 40"><path d="M6 13h26v6H18l-2 13h-6l2-13H6z" fill="#e9ebef"/></svg>',
  rf:'<svg viewBox="0 0 40 40"><path d="M2 17h30l4-2v5H24l-2 8h-5l1-6H8l-3 4H2z" fill="#e9ebef"/></svg>',
  sr:'<svg viewBox="0 0 40 40"><path d="M1 20h33l4-2v4H24l-2 8h-4l1-6H8l-3 4H1z" fill="#e9ebef"/><rect x="12" y="13" width="12" height="4" rx="2" fill="#e9ebef"/><path d="M15 17v3M21 17v3" stroke="#e9ebef" stroke-width="1.6"/></svg>'};
 const WP=[['','素手'],['hg','拳銃'],['rf','小銃'],['sr','狙撃銃']];let cur=0;/* 装備しているもの（WP の番号） */
 const band=document.createElement('div');band.id='band';band.innerHTML='<div class="bg"></div>'+WP.map(([k,n],i)=>`<div class="it" data-i="${i}">${ICON[k]}<span>${n}</span></div>`).join('')+'<div class="fr"></div>';document.body.appendChild(band);
 const its=[...band.querySelectorAll('.it')],fr=band.querySelector('.fr');
 const bq=document.createElement('div');bq.id='bq';bq.textContent='?';document.body.appendChild(bq);
 const bp=document.createElement('div');bp.id='bpop';bp.innerHTML=`<div class="c"><ol><li>自分を上か下へ すばやくはらう → 帯が出る（時間がゆっくりになる）</li><li>帯を上下にはらって回す</li><li>大きな枠をタップ → 装備</li><li>帯の外をタップ → 閉じる（持ち替えない）</li><li>自分をタップ → 姿勢（立ち → しゃがみ → 伏せ）</li></ol><p>狙撃銃の見た目は、今は小銃で代用しています。</p><div class="x">とじる</div></div>`;document.body.appendChild(bp);
 bq.addEventListener('pointerdown',e=>{e.stopPropagation();bp.classList.add('on');});bp.addEventListener('pointerdown',e=>{e.stopPropagation();if(e.target===bp||e.target.classList.contains('x'))bp.classList.remove('on');});
 // ---- 帯の大きさ・位置: 体と同じくらい（頭の上から足までの画面の高さ） ----
 let open=false,off=0,offV=0,drag=null;const N=WP.length;
 const layout=()=>{root.updateMatrixWorld(true);const a=sp(B.head.getWorldPosition(new V()).add(new V(0,.22,0))),b=sp(B.footL.getWorldPosition(new V()).lerp(B.footR.getWorldPosition(new V()),.5));if(!a||!b)return;
  const H=Math.max(160,Math.min(innerHeight*.7,b[1]-a[1]+20)),W=H*.52,cx=(a[0]+b[0])/2,cy=(a[1]+b[1])/2;
  Object.assign(band.style,{left:cx+'px',top:cy+'px',width:W+'px',height:H+'px'});const big=W*.86,pitch=H*.3;Object.assign(fr.style,{width:big+'px',height:big+'px'});
  its.forEach((el,i)=>{let d=((i-off)%N+N)%N;if(d>N/2)d-=N;const ad=Math.abs(d);const sc=ad<1?1-.42*ad:.58-.1*(ad-1);const op=ad<1?1-.45*ad:Math.max(0,.55-.45*(ad-1));
   Object.assign(el.style,{width:big+'px',height:big+'px',transform:`translate(-50%,-50%) translateY(${d*pitch}px) scale(${sc})`,opacity:op,zIndex:String(10-Math.round(ad*3))});});};
 // ---- 時間をゆっくり（帯の間 1/4、0.2 秒でなめらかに） ----
 window.__ts=1;let tsT=1;
 const openBand=()=>{if(ACT.on||ACT.carry||open)return;open=true;off=cur;offV=0;band.classList.add('on');tsT=.25;layout();};
 const closeBand=()=>{if(!open)return;open=false;band.classList.remove('on');tsT=1;drag=null;};
 const equipI=i=>{cur=i;const k=WP[i][0];const w=k==='sr'?'rf':k;const b=document.querySelector(`[data-wp="${w}"]`);b&&b.onpointerdown();window.__band_sr=k==='sr';};
 // 帯の中: 上下にはらって回す、大きな枠をタップで装備
 band.addEventListener('pointerdown',e=>{e.stopPropagation();drag={id:e.pointerId,y:e.clientY,ly:e.clientY,t:performance.now(),mv:0,o0:off};},true);
 addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;e.stopPropagation();const pitch=parseFloat(band.style.height)*.3;const dy=e.clientY-drag.y;drag.mv=Math.max(drag.mv,Math.abs(dy));off=drag.o0-dy/pitch;offV=-(e.clientY-drag.ly)/pitch;drag.ly=e.clientY;},true);
 addEventListener('pointerup',e=>{if(!drag||e.pointerId!==drag.id)return;e.stopPropagation();const d=drag;drag=null;
  if(d.mv<10){const r=fr.getBoundingClientRect();if(e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom){const i=((Math.round(off)%N)+N)%N;equipI(i);closeBand();}return;}
  off=Math.round(off+Math.max(-.6,Math.min(.6,offV)));/* 離したときの勢いは少しだけ（はらった分＋最大 0.6 こ） */},true);
 // 自分を上下にすばやくはらう → 帯
 let fk=null;const FLK=()=>window.__FLICK_MS||250;/* フリック: 0.25 秒以内（確かめ用の環境は指の動きが遅いので、テストのときだけ外から広げる） */
 addEventListener('pointerdown',e=>{if(open||isUI(e.target)||ACT.on)return;fk={id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now(),self:selfD(e.clientX,e.clientY)<70};},true);
 addEventListener('pointermove',e=>{if(fk&&e.pointerId===fk.id){fk.dx=e.clientX-fk.x;fk.dy=e.clientY-fk.y;}},true);
 addEventListener('pointerup',e=>{if(!fk||e.pointerId!==fk.id)return;const q=fk;fk=null;const dt=performance.now()-q.t,dx=e.clientX-q.x,dy=e.clientY-q.y;
  if(q.self&&dt<=FLK()&&Math.abs(dy)>=40&&Math.abs(dy)>1.5*Math.abs(dx))openBand();},true);
 // 帯の外をタップ → 閉じる（スティック・姿勢は効かない）
 HK.tap=(x,y,sd)=>{if(open){closeBand();return true;}return false;};
 HK.etap=e=>{if(open){closeBand();return true;}return false;};
 const pu5=PAD.update;PAD.update=(dt,c,t)=>{if(open||(fk&&fk.self&&performance.now()-fk.t<FLK())){PAD.sx=PAD.sy=PAD.m=0;SR=0;}/* 自分の上から始めた指は、フリックか決まるまで（0.25 秒）歩かない */pu5(dt,c,t);window.__ts+=(tsT-window.__ts)*Math.min(1,dt/window.__ts*10);if(open&&!drag){off+=(Math.round(off)-off)*Math.min(1,dt/window.__ts*14);}if(open)layout();};
 // 場所: 空いた所。敵は出さない。はじめは素手
 setTimeout(()=>{TPS.enemies.forEach(e=>{e.g.visible=false;e.st='gone';if(e.col)e.col.h=0;});TPS.pos.set(0,0,-2);PAD.H=PAD.C=PAD.Y=PAD.tgt=Math.PI;__camC.yaw=0;equipI(0);},320);
 window.__band={get open(){return open},get cur(){return WP[cur][1]},get off(){return off},get ts(){return window.__ts},openBand,closeBand};
}
"""
s=base
if "(window.__ts??1)" not in s: R("const dt=Math.min(.05,clock.getDelta()),t=clock.elapsedTime;","const dt=Math.min(.05,clock.getDelta())*(window.__ts??1),t=clock.elapsedTime;/* 帯の間は時間をゆっくり（このページだけ） */")  # ゲーム本体に入ったので、入っていなければだけ
R(a,inj.replace('/*__AMB__*/',BAND)+a)
s=s.replace("t.closest('#tt,#pop,#me,#at,#ambpop')","t.closest('#tt,#pop,#me,#at,#ambpop,#band,#bq,#bpop')",1)
s=re.sub(r"<title>[^<]*</title>","<title>武器の帯</title>",s,count=1)
open('dist/review-band.html','w').write(s);print('ok band')
# ---------- 撃ち方のプレビュー dist/review-fire.html（2026-11-30 Shuji の答え: SPEC.md 7-12 の 16・17） ----------
# 確かめたいものだけ: 触った所がスティック・自分をタップで姿勢（揺れを比べる）・武器は確かめ用の上のタブ（拳銃・小銃・狙撃銃）・敵 3 人・↺
#  - 敵をタップ＝構える（レティクルが出る）。レティクルをタップ＝撃つ。ほかの敵をタップ＝狙いを移す。3 秒なにもしないと下げる
#  - 狙撃銃: レティクルをダブルタップ＝スコープ（1 回だけなら撃つ。ダブルタップか分かるまで 0.28 秒待つ）
#  - スコープ: 普通の十字だけ。ドラッグで十字を動かす（離しても撃たない）。タップ＝撃つ。長押し（0.2 秒動かさない）＝息止め（ゲージが減る。尽きると 2 秒ほど揺れが大きくなる）、離すとすぐ撃つ。下へはらう＝やめる（自動ではやめない）
#  - 揺れ: 立ち 1・しゃがみ 0.55・伏せ 0.28。歩いたあとは 1.35 倍まで、止まってから 1 秒で戻る
#  - 弾: 拳銃 8・小銃 30・狙撃銃 5。尽きたら（スコープ中ならスコープを外して）リロードの動き（今ある 拳銃・ライフルのもの）
#  - カメラ: 構えたとき・狙いを移したとき、最短の向きでなめらかに追う（銃口のぶれをそのまま映さない）
FIRE=r"""
{const stF=document.createElement('style');stF.textContent=`#aaov{display:none!important}
 #ft{position:fixed;left:0;right:0;top:calc(6px + env(safe-area-inset-top));z-index:30;display:flex;justify-content:center;gap:5px;font-family:-apple-system,"Hiragino Sans",sans-serif;pointer-events:none}
 #ft .t{pointer-events:auto;padding:6px 12px;border-radius:15px;background:rgba(16,18,23,.7);border:1.5px solid rgba(255,255,255,.22);color:#cfd3da;font-size:12.5px;font-weight:700;white-space:nowrap}
 #ft .t.on{background:#f0b23a;border-color:#f0b23a;color:#1a1300}
 #ft .q{pointer-events:auto;width:28px;height:28px;border-radius:50%;background:rgba(16,18,23,.7);border:1.5px solid rgba(255,255,255,.3);color:#fff;font-size:14px;font-weight:700;display:flex;align-items:center;justify-content:center}
 #fpop{position:fixed;inset:0;z-index:40;background:rgba(0,0,0,.55);display:none;align-items:center;justify-content:center;font-family:-apple-system,"Hiragino Sans",sans-serif}
 #fpop.on{display:flex}#fpop .c{width:min(360px,92vw);max-height:84vh;overflow:auto;background:#1b1e25;border:1px solid #3a3f4b;border-radius:14px;padding:14px 16px;color:#e6e8ec;font-size:13px;line-height:1.6}
 #fpop ol{margin:4px 0 8px;padding-left:20px}#fpop h3{margin:0 0 6px;font-size:15px}#fpop .x{margin-top:8px;text-align:center;padding:8px;border-radius:10px;background:#f0b23a;color:#1a1300;font-weight:700}
 #ret{position:fixed;z-index:14;left:0;top:0;pointer-events:none;opacity:0;transition:opacity .15s}
 #ret .c{position:absolute;border:2px solid rgba(255,255,255,.95);border-radius:50%;box-shadow:0 0 3px #000,inset 0 0 3px #000;transform:translate(-50%,-50%)}
 #ret .d{position:absolute;width:6px;height:6px;border-radius:50%;background:#ff4d4d;transform:translate(-50%,-50%);box-shadow:0 0 2px #000}
 .am{position:absolute;display:flex;gap:3px;transform:translateX(-50%)}.am i{width:4px;height:4px;border-radius:50%;background:rgba(255,255,255,.9);box-shadow:0 0 2px #000}.am i.e{background:rgba(255,255,255,.2)}
 #scp{position:fixed;inset:0;z-index:15;pointer-events:none;opacity:0}
 #scp .ring{position:absolute;left:50%;top:50%;width:min(86vw,62vh);height:min(86vw,62vh);transform:translate(-50%,-50%);border-radius:50%;box-shadow:0 0 0 200vmax rgba(0,0,0,.96),inset 0 0 18px 6px rgba(0,0,0,.85)}
 #scp .h,#scp .v{position:absolute;left:50%;top:50%;background:rgba(0,0,0,.85)}#scp .h{width:min(86vw,62vh);height:1.5px;transform:translate(-50%,-50%)}#scp .v{height:min(86vw,62vh);width:1.5px;transform:translate(-50%,-50%)}
 #scp .g{position:absolute;left:50%;top:calc(50% + min(43vw,31vh) + 14px);width:min(50vw,36vh);height:5px;transform:translateX(-50%);border-radius:3px;background:rgba(255,255,255,.18);overflow:hidden}
 #scp .g b{position:absolute;left:0;top:0;bottom:0;background:#8fd0ff;border-radius:3px}#scp .g.low b{background:#ff7a5a}
 #scp .am{left:50%;top:calc(50% + min(43vw,31vh) + 26px)}
 #rv{position:fixed;right:10px;bottom:calc(16px + env(safe-area-inset-bottom));z-index:30;width:40px;height:40px;border-radius:50%;background:rgba(16,18,23,.7);border:1.5px solid rgba(255,255,255,.3);color:#fff;font:700 20px -apple-system,sans-serif;display:flex;align-items:center;justify-content:center}`;document.head.appendChild(stF);
 const W={hg:{n:'拳銃',wp:'hg',mag:8,e0:4,e1:1.5,rl:'reload_hg'},rf:{n:'小銃',wp:'rf',mag:30,e0:2.5,e1:.6,rl:'reload_rf'},sr:{n:'狙撃銃',wp:'rf',mag:5,e0:3.5,e1:1.2,rl:'reload_rf'}};
 let WK='hg';const ammo={hg:8,rf:30,sr:5};
 const ft=document.createElement('div');ft.id='ft';ft.innerHTML=Object.entries(W).map(([k,o])=>`<div class="t" data-k="${k}">${o.n}</div>`).join('')+'<div class="q">?</div>';document.body.appendChild(ft);
 const fp=document.createElement('div');fp.id='fpop';fp.innerHTML=`<div class="c"><h3>撃ち方</h3><ol><li>敵をタップ＝構える（レティクルが出る）</li><li>レティクルをタップ＝撃つ。ほかの敵をタップ＝狙いを移す</li><li>狙撃銃: レティクルをダブルタップ＝スコープ</li></ol>
 <h3>スコープ</h3><ol><li>ドラッグ＝十字を動かす</li><li>タップ＝撃つ</li><li>指を 0.2 秒止める＝息を止める（下のゲージが減る）。息を止めたままドラッグで照準できる。離すとすぐ撃つ</li><li>下へはらう＝やめる</li></ol>
 <h3>そのほか</h3><ol><li>揺れは 立ち ＞ しゃがみ ＞ 伏せ（自分をタップで姿勢）。歩いたあとは少し大きい</li><li>弾が尽きるとリロード（白い点が残りの弾）</li><li>上のタブは確かめ用の武器の切り替え。右下の ↺ で敵が立ち上がる</li><li>狙撃銃の見た目は、今は小銃で代用</li></ol><div class="x">とじる</div></div>`;document.body.appendChild(fp);
 ft.querySelector('.q').addEventListener('pointerdown',e=>{e.stopPropagation();fp.classList.add('on');});fp.addEventListener('pointerdown',e=>{e.stopPropagation();if(e.target===fp||e.target.classList.contains('x'))fp.classList.remove('on');});
 const ssm=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x);};
 // ---- 揺れのもと: 姿勢・歩いたあと ----
 let mvK=0;const postK=()=>PAD.sst==='prone'?.28:PAD.sst==='crouch'?.55:1;const swayK=()=>postK()*(1+.35*mvK);
 // ---- レティクル（自前: 誤差の円＋赤い点＋残りの弾） ----
 const ret=document.createElement('div');ret.id='ret';ret.innerHTML='<div class="c"></div><div class="d"></div><div class="am"></div>';document.body.appendChild(ret);const rc=ret.querySelector('.c'),rd=ret.querySelector('.d'),ram=ret.querySelector('.am');
 const ammoDots=el=>{const n=W[WK].mag,a=ammo[WK];const k=Math.min(n,10);let h='';if(n<=10){for(let i=0;i<n;i++)h+=`<i class="${i<a?'':'e'}"></i>`;}else{const f=Math.round(a/n*10);for(let i=0;i<10;i++)h+=`<i class="${i<f?'':'e'}"></i>`;}if(el.__h!==h){el.innerHTML=h;el.__h=h;}};
 const errDeg=()=>{const o=W[WK];return(o.e1+(o.e0-o.e1)*Math.exp(-(AA.t||0)/.25))*swayK();};
 // ---- スコープ ----
 const scp=document.createElement('div');scp.id='scp';scp.innerHTML='<div class="ring"></div><div class="h"></div><div class="v"></div><div class="g"><b></b></div><div class="am"></div>';document.body.appendChild(scp);const gb=scp.querySelector('.g b'),gw=scp.querySelector('.g'),sam=scp.querySelector('.am');
 const SC={on:false,u:0,yaw:0,pit:0,t:0,calm:0,hold:0,breath:1,gasp:0,f:null};
 const eye=()=>{root.updateMatrixWorld(true);return B.head.getWorldPosition(new V()).add(new V(0,.05,0));};
 const aimTo=e=>{const p=e.ch.getWorldPosition(new V()),o=eye();return[Math.atan2(p.x-o.x,p.z-o.z),Math.atan2(p.y-o.y,Math.hypot(p.x-o.x,p.z-o.z))];};
 const sway=()=>{const k=.022*swayK()*(1-.92*SC.calm)*(1+.6*ssm(SC.gasp));return[(Math.sin(SC.t*1.3)+.5*Math.sin(SC.t*2.9+1))*k,(.8*Math.sin(SC.t*1.7+.6)+.4*Math.sin(SC.t*3.3))*k];};
 const dirNow=()=>{const s=sway();const y=SC.yaw+s[0],p=SC.pit+s[1];return new V(Math.sin(y)*Math.cos(p),Math.sin(p),Math.cos(y)*Math.cos(p));};
 const rayHit=(o,d)=>{let best=60;for(const e of TPS.enemies){if(e.down||e.st==='gone')continue;for(const[c,r]of[[e.head.getWorldPosition(new V()),.17],[e.ch.localToWorld(new V(0,.08,0)),.13],[e.pel.getWorldPosition(new V()),.12]]){const L=c.clone().sub(o);const t=L.dot(d);if(t<0)continue;const d2=L.lengthSq()-t*t;if(d2>r*r)continue;const t0=t-Math.sqrt(r*r-d2);if(t0>0&&t0<best)best=t0;}}return best;};
 const enterScope=()=>{if(!AA.lock||reloading)return;[SC.yaw,SC.pit]=aimTo(AA.lock);SC.on=true;SC.t=0;SC.calm=0;SC.hold=0;clearTimeout(G.lowT);};
 const exitScope=()=>{if(!SC.on)return;SC.on=false;SC.hold=0;SC.f=null;lowerIn(3);};
 // ---- 撃つ: 弾の向き（スコープ中は十字の先、構えは誤差の円の中）と弾の数 ----
 TPS.shotDir=o=>{if(SC.u>.5){const d=dirNow();const c=camera.position.clone();return c.clone().addScaledVector(d,rayHit(c,d)).sub(o).normalize();}
  if(!AA.lock)return null;const d=AA.lock.ch.localToWorld(new V(0,.08,0)).sub(o).normalize();const up=new V(0,1,0),r1=new V().crossVectors(d,up).normalize(),r2=new V().crossVectors(r1,d);
  const ang=errDeg()*Math.PI/180*Math.sqrt(Math.random()),th=Math.random()*6.283;return d.addScaledVector(r1,Math.tan(ang)*Math.cos(th)).addScaledVector(r2,Math.tan(ang)*Math.sin(th)).normalize();};
 const os0=TPS.onShot;TPS.onShot=t=>{os0(t);ammo[WK]=Math.max(0,ammo[WK]-1);if(ammo[WK]===0)setTimeout(reload,SC.on?420:250);};
 const fireOne=()=>{if(reloading||ammo[WK]<=0||!aimed())return;shot();if(!SC.on)lowerIn(3);};
 // ---- リロード（今ある リロード（拳銃）・リロード（ライフル）の動き） ----
 let reloading=false;
 const reload=()=>{if(reloading)return;exitScope();reloading=true;const go=()=>{if(ACT.on){setTimeout(go,100);return;}PAD.md='low';PAD.firing=false;const id=W[WK].rl;const k=WK;
   ACT.start({clip:id,O:[TPS.pos.x,TPS.pos.z],h:PAD.Y,Ta:.2,Tend:CLIPS[id].dur,end:()=>{ammo[k]=W[k].mag;reloading=false;}});};setTimeout(go,SC.u>0?380:0);};
 // ---- タップ: 敵＝構える・狙いを移す、レティクル＝撃つ（狙撃銃はダブルタップでスコープ） ----
 let dt2=null;
 const retTap=()=>{if(WK==='sr'){if(dt2){clearTimeout(dt2);dt2=null;enterScope();return;}dt2=setTimeout(()=>{dt2=null;fireOne();},window.__DTAP_MS||280);return;}fireOne();};/* ダブルタップは 0.28 秒以内（確かめ用の環境はタップが遅いので、テストのときだけ外から広げる） */
 const retXY=()=>{if(!AA.lock)return null;return sp(AA.lock.ch.localToWorld(new V(0,.08,0)));};
 let TGT=null;/* タップした敵（自動エイムの届く距離＝拳銃 12m・小銃 20m より遠くても、倒れるまで狙いを付けたまま） */
 HK.etap=e=>{if(SC.on||reloading)return true;if(aimed()&&AA.lock===e){retTap();return true;}TGT=e;raise(e);lowerIn(3);return true;};
 HK.tap=(x,y,sd)=>{if(SC.on)return true;if(aimed()&&AA.lock){const r=retXY();if(r&&Math.hypot(r[0]-x,r[1]-y)<56){retTap();return true;}}return false;};
 // ---- スコープ中の指: ドラッグ＝十字、タップ＝撃つ、長押し＝息止め → 離すと撃つ、下へはらう＝やめる ----
 addEventListener('pointerdown',e=>{if(!SC.on||isUI(e.target))return;const n=performance.now();SC.f={id:e.pointerId,x:e.clientX,y:e.clientY,lx:e.clientX,ly:e.clientY,t:n,still:n,mv:0,hold:0};},true);
 addEventListener('pointermove',e=>{const f=SC.f;if(!f||e.pointerId!==f.id)return;const dx=e.clientX-f.lx,dy=e.clientY-f.ly;f.lx=e.clientX;f.ly=e.clientY;f.mv=Math.max(f.mv,Math.hypot(e.clientX-f.x,e.clientY-f.y));
  if(Math.hypot(dx,dy)>1.5)f.still=performance.now();/* 指が止まっている時間を数え直す */
  if(f.mv>=15||f.hold){const k=.0006;SC.yaw-=dx*k;SC.pit=Math.max(-.5,Math.min(.5,SC.pit-dy*k));}/* 息を止めている間もドラッグで照準できる（揺れを減らすだけ） */},true);
 addEventListener('pointerup',e=>{const f=SC.f;if(!f||e.pointerId!==f.id)return;SC.f=null;const wasHold=f.hold;SC.hold=0;if(!SC.on)return;const ty=e.clientY-f.y,tx=e.clientX-f.x;
  if(ty>120&&ty>1.5*Math.abs(tx)){exitScope();return;}
  if(wasHold){fireOne();return;}
  if(f.mv<15&&performance.now()-f.t<1000)fireOne();},true);
 // ---- カメラ: 最短の向きでなめらかに追う。スコープはその上に 0.35 秒で重ねる ----
 const cq=new THREE.Quaternion(),cp=new V();let cInit=false;const hq=new THREE.Quaternion(),hp=new V();let lowT=9,hasH=false;
 {const rig7=window.camRig;window.camRig=dt=>{rig7(dt);
   // 構えている間は、銃口ではなく狙っている敵の方を向く（撃った反動でカメラがはねない）。下げても止まっている間は 1.2 秒 構えのカメラのまま待ち、それから 0.8 秒ほどでいつものカメラへ（下げてすぐ構え直してもカメラが行ったり来たりしない）
   const aimNow=aimed()&&!!AA.lock&&!reloading;
   if(aimNow){const tp=AA.lock.ch.localToWorld(new V(0,.08,0));const q=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(camera.position,tp,new V(0,1,0)));camera.quaternion.copy(q);hp.copy(camera.position);hq.copy(q);lowT=0;hasH=true;}
   else{lowT+=dt;if(PAD.m>.3)lowT=Math.max(lowT,1.2);if(hasH&&lowT<1.2){camera.position.copy(hp);camera.quaternion.copy(hq);}}
   if(!cInit){cq.copy(camera.quaternion);cp.copy(camera.position);cInit=true;}const k=1-Math.exp(-dt*(aimNow?9:(hasH&&lowT<2.2?4:9)));cq.slerp(camera.quaternion,k);cp.lerp(camera.position,k);camera.quaternion.copy(cq);camera.position.copy(cp);
   SC.u=Math.max(0,Math.min(1,SC.u+(SC.on?1:-1)*dt/.35));const w=ssm(SC.u);scp.style.opacity=ssm((SC.u-.55)/.45);root.visible=SC.u<.7;
   if(w>0){if(!camera.__f0)camera.__f0=camera.fov;const f0=camera.fov;const d=dirNow();const o=eye().addScaledVector(new V(d.x,0,d.z).normalize(),.25);
    const q=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(o,o.clone().add(d),new V(0,1,0)));camera.position.lerp(o,w);camera.quaternion.slerp(q,w);camera.fov=f0+(7-f0)*w;camera.updateProjectionMatrix();}
   // レティクル
   const show=aimed()&&AA.lock&&SC.u<.05&&!reloading;ret.style.opacity=show?1:0;if(show){const r=retXY();if(r){const pxr=innerHeight/2/Math.tan(camera.fov*Math.PI/360);const dist=eye().distanceTo(AA.lock.ch.getWorldPosition(new V()));
     const rad=Math.max(7,Math.tan(errDeg()*Math.PI/180)*pxr*(15/Math.max(3,dist)));Object.assign(rc.style,{left:r[0]+'px',top:r[1]+'px',width:2*rad+'px',height:2*rad+'px'});Object.assign(rd.style,{left:r[0]+'px',top:r[1]+'px'});Object.assign(ram.style,{left:r[0]+'px',top:(r[1]+rad+8)+'px'});ammoDots(ram);}}
   if(SC.u>0){gb.style.width=(SC.breath*100)+'%';gw.classList.toggle('low',SC.breath<.25||SC.gasp>0);ammoDots(sam);}};}
 // ---- 毎フレーム ----
 const pu4=PAD.update;PAD.update=(dt,c,t)=>{if(SC.on){PAD.sx=PAD.sy=PAD.m=0;SR=0;}pu4(dt,c,t);
  mvK=PAD.m>.3&&!SC.on?1:Math.max(0,mvK-dt/1.0);
  if(TGT&&(TGT.down||TGT.st==='gone'||!aimed()))TGT=null;if(TGT&&aimed()){if(AA.lock!==TGT){AA.lock=TGT;AA.t=0;}AA.lost=0;}
  if(SC.on){SC.t+=dt;const f=SC.f;if(f&&!f.hold&&performance.now()-f.still>200&&SC.breath>0&&!SC.gasp)f.hold=1;/* 指を 0.2 秒止めたら息止め（押してすぐでも、ドラッグの途中でも） */
   SC.hold=f&&f.hold?1:0;if(SC.hold){SC.breath=Math.max(0,SC.breath-dt/3);if(SC.breath<=0){SC.gasp=2;f.hold=0;}}else SC.breath=Math.min(1,SC.breath+dt/4);
   SC.calm=Math.min(1,Math.max(0,SC.calm+(SC.hold?1:-1)*dt/.3));PAD.Y=PAD.C=PAD.H=PAD.tgt=SC.yaw;PAD.vY=PAD.vC=PAD.vH=0;window.HEADING=SC.yaw;}
  if(SC.gasp>0)SC.gasp=Math.max(0,SC.gasp-dt);};
 // ---- 場所と敵（南西の角の近く、前に 6m・13m・22m） ----
 const P0=[-18.3,-16];const SPOT=[[-19.2,-10],[-17.4,-3],[-18.8,6]];
 const place=(e,x,z,ry)=>{e.g.position.set(x,0,z);e.g.quaternion.identity();e.g.rotation.set(0,ry,0);e.down=0;delete e.st;e.fallYaw=undefined;poseD3(e,d3Stand(0,0,0));e.g.visible=true;const c=e.col;if(c){c.x0=x-.16;c.x1=x+.16;c.z0=z-.16;c.z1=z+.16;c.h=1.0;}e.g.updateMatrixWorld(true);};
 const reset=()=>{TPS.enemies.forEach((e,i)=>{if(i<3){const[x,z]=SPOT[i];place(e,x,z,Math.PI);}else{e.g.visible=false;e.st='gone';if(e.col)e.col.h=0;}});};
 const rv=document.createElement('div');rv.id='rv';rv.textContent='↺';document.body.appendChild(rv);rv.addEventListener('pointerdown',e=>{e.stopPropagation();exitScope();reset();});
 const setW=k=>{WK=k;exitScope();lower();ft.querySelectorAll('.t').forEach(t=>t.classList.toggle('on',t.dataset.k===k));const b=document.querySelector(`[data-wp="${W[k].wp}"]`);b&&b.onpointerdown();};
 ft.querySelectorAll('.t').forEach(t=>t.addEventListener('pointerdown',e=>{e.stopPropagation();if(!reloading&&!ACT.on)setW(t.dataset.k);}));
 setTimeout(()=>{reset();TPS.pos.set(P0[0],0,P0[1]);PAD.H=PAD.C=PAD.Y=PAD.tgt=0;__camC.yaw=Math.PI;setW('hg');cInit=false;},320);
 window.__fire={setW,get wk(){return WK},get ammo(){return ammo[WK]},get scope(){return SC.on},get u(){return SC.u},get breath(){return SC.breath},get calm(){return SC.calm},get reloading(){return reloading},retXY,ray:()=>{const d=dirNow(),c=camera.position.clone();return rayHit(c,d);},sway,reset};
}
"""
s=base
R(a,inj.replace('/*__AMB__*/',FIRE)+a)
s=s.replace("t.closest('#tt,#pop,#me,#at,#ambpop')","t.closest('#tt,#pop,#me,#at,#ambpop,#ft,#fpop,#rv')",1)
s=re.sub(r"<title>[^<]*</title>","<title>撃ち方</title>",s,count=1)
open('dist/review-fire.html','w').write(s);print('ok fire')
# ---------- 各銃の FPS 視点（照準をのぞく）のプレビュー dist/review-ads.html（2026-11-30 Shuji「各銃でのfps視点も追加しよう。ハンドガンは二股のアイアンサイト、arは四角いドットサイト、srは現行。いずれもレティクルダブルタップで切り替え。切り替えはシームレスにカメラが銃による感じに」） ----------
# 撃ち方のプレビュー（FIRE）の上に。確かめたいもの: 3 つの銃ののぞき方（タブは確かめ用の武器の切り替え）
# 2026-11-30 Shuji（平らな絵の照準を見て）「なんでこんなんなの…？もっとちゃんと作ってよ」→ 拳銃・小銃は ゲームの銃のモデルを目の前に置いて立体で見せる（照準は立体、両手で持つ）。狙撃銃はスコープのまま
#  - レティクルのダブルタップ＝のぞく（どの銃も）。1 回のタップ＝撃つ（ダブルタップか分かるまで 0.28 秒待つ）
#  - 拳銃: 二股の照門と照星（視野 38°）、小銃: 四角いドットサイト（視野 26°）、狙撃銃: 今のスコープ（視野 7°）
#  - 切り替え: 0.35 秒で、カメラが目の前（銃の後ろ）へ寄り、視野が狭まり、照準が下から持ち上がってくる。体は のぞき切る手前で見えなくする
#  - のぞいている間はスコープと同じ: ドラッグ＝照準、タップ＝撃つ、指を 0.2 秒止める＝息止め（ゲージ）、離すとすぐ撃つ、下へはらう＝やめる。揺れは 拳銃 0.6・小銃 0.45・狙撃銃 1（それぞれ姿勢・歩いたあとの倍率をかける）
HGSVG='<svg viewBox="0 0 400 400"><path d="M150 400V226h100v174z" fill="#17181b"/><rect x="118" y="200" width="56" height="26" rx="3" fill="#202226"/><rect x="226" y="200" width="56" height="26" rx="3" fill="#202226"/><rect x="193" y="200" width="14" height="30" fill="#2c2f34"/><circle cx="146" cy="208" r="3.2" fill="#e8e8e8"/><circle cx="254" cy="208" r="3.2" fill="#e8e8e8"/><circle cx="200" cy="206" r="3" fill="#e8e8e8"/></svg>'
RFSVG='<svg viewBox="0 0 400 400"><rect x="118" y="118" width="164" height="164" rx="14" fill="rgba(120,170,200,.07)" stroke="#17181b" stroke-width="18"/><rect x="127" y="127" width="146" height="146" rx="8" fill="none" stroke="rgba(255,255,255,.12)" stroke-width="2"/><circle cx="200" cy="200" r="4.5" fill="#ff3b30"/><circle cx="200" cy="200" r="9" fill="rgba(255,59,48,.25)"/><path d="M168 291h64v36h-64z" fill="#17181b"/><rect x="120" y="327" width="160" height="16" rx="3" fill="#1d1f23"/><path d="M150 343h100v57H150z" fill="#17181b"/></svg>'
ADSB=FIRE
for a1,b1 in [
 ("scp.innerHTML='<div class=\"ring\"></div><div class=\"h\"></div><div class=\"v\"></div><div class=\"g\"><b></b></div><div class=\"am\"></div>'",
  "scp.innerHTML='<div class=\"s sr\"><div class=\"ring\"></div><div class=\"h\"></div><div class=\"v\"></div></div><div class=\"s rf\"><i class=\"rdot\"></i></div><div class=\"g\"><b></b></div><div class=\"am\"></div>'"),
 (" #rv{position:fixed;", " #scp .s{position:absolute;inset:0;display:none}#scp[data-w=sr] .s.sr,#scp[data-w=rf] .s.rf{display:block}\n #scp[data-w=hg] .g,#scp[data-w=rf] .g{top:auto;bottom:calc(84px + env(safe-area-inset-bottom))}#scp[data-w=hg] .am,#scp[data-w=rf] .am{top:auto;bottom:calc(70px + env(safe-area-inset-bottom))}/* 拳銃・小銃は ゲージと弾を画面の下へ（銃に重ねない） */\n #scp .rdot{position:absolute;left:50%;top:50%;width:6px;height:6px;margin:-3px;border-radius:50%;background:#ff3b30;box-shadow:0 0 4px 2px rgba(255,59,48,.55)}\n #rv{position:fixed;"),
 ("const sway=()=>{const k=.022*swayK()","const SWK={hg:.6,rf:.45,sr:1},ADSF={hg:42,rf:40,sr:7};const sway=()=>{const k=.022*(SWK[WK]||1)*swayK()"),
 ("const retTap=()=>{if(WK==='sr'){if(dt2){clearTimeout(dt2);dt2=null;enterScope();return;}dt2=setTimeout(()=>{dt2=null;fireOne();},window.__DTAP_MS||280);return;}fireOne();};",
  "const retTap=()=>{if(dt2){clearTimeout(dt2);dt2=null;enterScope();return;}dt2=setTimeout(()=>{dt2=null;fireOne();},window.__DTAP_MS||280);};/* どの銃も ダブルタップ＝のぞく */"),
 ("scp.style.opacity=ssm((SC.u-.55)/.45);root.visible=SC.u<.7;","scp.dataset.w=WK;scp.style.opacity=WK==='sr'?ssm((SC.u-.55)/.45):ssm((SC.u-.75)/.25);root.visible=WK!=='sr'||SC.u<.7;/* 拳銃・小銃は体を隠さない（手に持っている銃と腕がそのまま見える） */"),
 ("const o=eye().addScaledVector(new V(d.x,0,d.z).normalize(),.25);","const o=vmEye()||eye().addScaledVector(new V(d.x,0,d.z).normalize(),.25);/* 拳銃・小銃は 手に持っている銃の照準の真後ろへ */"),
 ("camera.fov=f0+(7-f0)*w;","camera.fov=f0+((ADSF[WK]||7)-f0)*w;"),
 ("window.__fire={","""// ---- 手に持っている銃にのぞく（2026-11-30 Shuji「画面の遷移、下から出てくるのはやめて欲しい。できれば今手に持ってるのにシームレスに繋げて欲しい。つまり別シーンで分けないで欲しい」） ----
 // 手に持っている銃（拳銃 HG・小銃 RF）の見た目を src/js/ads_vm.js の銃（照準器付き）に替える。のぞくときは カメラがその銃の照準の真後ろ（目の位置）へ寄る
 // 寄るあいだに、銃を 目の前の正しい位置（照準がまっすぐ並ぶ所）へ少しずつ合わせる（キャラの構えの向きと照準の向きの小さなずれを埋める）
 if(!camera.parent)scene.add(camera);
 // 手の肌: 見比べページ（review-hands）と同じ普通の肌の塗り。ゲームのアニメ調の塗り（色を段に分ける）だと なめらかな手の曲面がまだらに見えるため
 const skin=new THREE.MeshPhysicalMaterial({color:0xd8a88c,roughness:0.52,sheen:0.3,sheenColor:new THREE.Color(0xffc4a8),sheenRoughness:0.5,envMapIntensity:0.5});
 const suitM=new THREE.MeshStandardMaterial({color:0x1b1d23,roughness:.8,emissive:0x07080a});
 /*__VM__*/
 const VMS=makeVM(THREE,skin,suitM);const VMR={hg:new THREE.Group(),rf:new THREE.Group()};VMR.hg.add(VMS.VH);VMR.rf.add(VMS.VR);scene.add(VMR.hg,VMR.rf);VMS.ARMS.forEach(m=>m.visible=false);
 // 銃の座標で、ads_vm.js の原点（のぞく目の位置）がどこに来るか。拳銃: 照門の上（.0515, -.012）の 30cm 後ろ。小銃: レールの上（.041）にホロサイトの台を載せ、窓の 23.5cm 後ろ
 const QY=new THREE.Quaternion().setFromAxisAngle(new V(0,1,0),Math.PI);
 const LOFF={hg:new THREE.Matrix4().compose(new V(0,.0515,-.312),QY,new V(1,1,1)),rf:new THREE.Matrix4().compose(new V(0,.086,.09),QY,new V(1,1,1))};
 const GG={hg:HG,rf:RF};
 // もとの銃の形は隠す（拳銃は全部、小銃は上の部分＝照準器・レール・前の覆い・前の照準。銃床・握り・弾倉・銃身は残す）
 const hideOrig=()=>{for(const m of gunList){if(m.parent===HG)m.visible=false;else if(m.parent===RF){const p=m.position;if(p.y>.03||Math.abs(p.z-.6)<.01||(Math.abs(p.z-.88)<.01&&p.y>.01))m.visible=false;}}};hideOrig();
 const wm=k=>{const g=GG[k];g.updateWorldMatrix(true,false);return g.matrixWorld.clone().multiply(LOFF[k]);};
 const vmEye=()=>(WK==='hg'||WK==='rf')&&GG[WK].visible?new V().setFromMatrixPosition(wm(WK)):null;
 // キャラの手と、銃に付いたなめらかな手: のぞき始めてから（寄る途中）透け具合で入れ替える（ポンと替えない）。小銃は右手（握り）は画面の外なのでキャラの手のまま
 // 頭: カメラが近づくにつれて透けて消える（寄る途中で頭が画面をふさがない・頭の中が映らない）
 const fadeList=bone=>{const L=[];bone.traverse(o=>{if(o.isMesh){o.material=o.material.clone();L.push(o);}});return L;};
 const ownR=fadeList(B.handR),ownL=fadeList(B.handL),headMs=fadeList(B.head);
 const setOp=(L,a)=>{for(const m of L){m.visible=a>.01;m.material.transparent=a<.999;m.material.opacity=a;m.material.depthWrite=a>.5;}};
 let kick=0,kT=performance.now();{const os1=TPS.onShot;TPS.onShot=t=>{os1(t);kick=1;};}
 const vP0=new V(),vQ0=new THREE.Quaternion(),vS0=new V(),vP1=new V(),vQ1=new THREE.Quaternion();
 const vmPlace=()=>{const now=performance.now(),dtk=Math.min(.05,(now-kT)/1000);kT=now;kick=Math.max(0,kick-dtk*7);hideOrig();
  const w=ssm(SC.u);
  for(const k of['hg','rf']){const R=VMR[k],g=GG[k];R.visible=g.visible;if(!R.visible)continue;
   wm(k).decompose(vP0,vQ0,vS0);
   if(k===WK&&w>0){camera.updateMatrixWorld();camera.matrixWorld.decompose(vP1,vQ1,new V());vP0.lerp(vP1,w);vQ0.slerp(vQ1,w);vS0.lerp(new V(1,1,1),w);}
   R.position.copy(vP0);R.quaternion.copy(vQ0);R.scale.copy(vS0);}
  VMS.upd(WK==='rf'?'rf':'hg',1,kick);VMS.VH.visible=VMS.VR.visible=true;
  const f=(WK==='hg'||WK==='rf')?ssm((SC.u-.2)/.5):0;/* のぞく途中の 0.2〜0.7 で入れ替え */
  VMS.HN.forEach(m=>m.visible=WK==='hg'&&f>.01);VMS.RN[0].visible=WK==='rf'&&f>.01;VMS.RN[1].visible=false;skin.transparent=f<.999;skin.opacity=f;skin.depthWrite=f>.5;
  setOp(ownL,1-f);setOp(ownR,WK==='hg'?1-f:1);
  const hs=PROP.head*headScale,dh=camera.position.distanceTo(B.head.getWorldPosition(new V()));setOp(headMs,Math.max(0,Math.min(1,(dh-.22*hs)/(.3*hs))));
  camera.near=SC.u>.05?.02:.05;camera.updateProjectionMatrix();};
 {const rig9=window.camRig;window.camRig=dt=>{rig9(dt);vmPlace();};}
 window.__fire={"""),
]:
    assert ADSB.count(a1)==1,a1[:60];ADSB=ADSB.replace(a1,b1)  # a は差し込む場所（__padTo();frame();）なので使わない
ADSB=ADSB.replace("<h3>スコープ</h3>","<h3>のぞく（レティクルをダブルタップ）</h3><p>拳銃＝二股の照門と照星、小銃＝四角いドットサイト、狙撃銃＝スコープ</p>").replace("<li>狙撃銃: レティクルをダブルタップ＝スコープ</li>","<li>どの銃も: レティクルをダブルタップ＝のぞく（1 回なら撃つ）</li>")
s=base
R(a,inj.replace('/*__AMB__*/',ADSB.replace('/*__VM__*/','/* makeVM はゲーム本体（ads_vm.js）にある */'))+a)
s=s.replace("t.closest('#tt,#pop,#me,#at,#ambpop')","t.closest('#tt,#pop,#me,#at,#ambpop,#ft,#fpop,#rv')",1)
s=re.sub(r"<title>[^<]*</title>","<title>銃ののぞき方</title>",s,count=1)
open('dist/review-ads.html','w').write(s);print('ok ads')
