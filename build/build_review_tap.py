# タップで吹き出し 操作の試作ページ（2026-11-29 Shuji「各種インタラクト可能なオブジェクトをタップしたら吹き出し的なのが出てくるようにしてみせてみて。それ以外は移動とカメラだけ、みたいな」）
# dist/posture-proto.html を読むので、build3.py → build_pp.py のあとに実行する。ゲームのソースは変えず、このページの中だけで操作を差し替える
# - 画面に出すのはスティックだけ。画面のドラッグはカメラ
# - 人・倒れた人・ドア・木箱・段・自分をタップすると、その上に吹き出しが出て、できることを選べる（近くないとできないものは薄く「近づくと」）
import re
s=open('dist/posture-proto.html').read().replace("__padTo();frame();","window.__classic=1;/* 比較・試作ページは前の操作のまま（親指 1 本の操作 thumb.js を使わない） */__padTo();frame();",1)
def R(a,b):
    global s;assert s.count(a)==1,a;s=s.replace(a,b)
# 行動の中身をこのページから呼べるように（このページだけ）
R(" window.__ACTdbg={ctxOpts,vaultFind,SUP,LIEF,PK,"," window.__ACTdbg={ctxOpts,vaultFind,SUP,LIEF,PK,subdue,lift,drop,stash,peek,openD,vault,doorL,crSide,stashO,")
a="__padTo();frame();"
inj=r"""
{
const st=document.createElement('style');st.textContent=`
 #stG,#wpG,#fireB,#aimB,#lowB,#actB,#ctx,#stk b,#pstate{display:none!important}
 #tphint{position:fixed;left:50%;transform:translateX(-50%);top:calc(10px + env(safe-area-inset-top));z-index:30;padding:6px 14px;border-radius:16px;background:rgba(0,0,0,.55);color:#e9ebef;font:12.5px -apple-system,"Hiragino Sans",sans-serif;text-align:center;line-height:1.5;max-width:92vw;pointer-events:none;transition:opacity .4s}
 /* 吹き出しは使わず、ものの上の点から線を伸ばし、その先に小さなボタンを並べるだけ（2026-11-29 Shuji「吹き出しがデカすぎる。線とボタンで伸ばすだけにして」） */
 #bub{position:fixed;z-index:25;left:0;top:0;opacity:0;pointer-events:none;transition:opacity .16s;font-family:-apple-system,"Hiragino Sans",sans-serif}
 #bub.on{opacity:1;pointer-events:auto}
 #bub .in{display:flex;flex-direction:column;gap:5px}
 #bub .row{display:flex;gap:5px;flex-wrap:nowrap}
 #bub .o{padding:5px 10px;border-radius:13px;background:rgba(16,18,23,.82);border:1.5px solid #f0b23a;color:#fff;font-weight:700;font-size:13px;white-space:nowrap;line-height:1.15;text-align:center}
 #bub .o.cur{border-color:rgba(255,255,255,.5);background:rgba(255,255,255,.22)}
 #bub .o.off{border-color:rgba(255,255,255,.25);color:rgba(255,255,255,.5);font-weight:500}
 #bub .o small{display:block;font-size:9.5px;font-weight:500;opacity:.8}
 #lead{position:fixed;left:0;top:0;width:100vw;height:100vh;z-index:24;pointer-events:none;opacity:0;transition:opacity .16s}#lead.on{opacity:1}
 #tapfx{position:fixed;z-index:24;width:36px;height:36px;margin:-18px;border-radius:50%;border:2px solid rgba(255,255,255,.85);opacity:0;pointer-events:none}
 #tapfx.go{animation:tp .45s ease-out}@keyframes tp{from{opacity:1;transform:scale(.4)}to{opacity:0;transform:scale(1.4)}}`;document.head.appendChild(st);
const V=THREE.Vector3,D=__ACTdbg;
const hint=document.createElement('div');hint.id='tphint';hint.innerHTML='人・ドア・段・自分をタップ<br>移動はスティック・カメラはドラッグ';document.body.appendChild(hint);
const bub=document.createElement('div');bub.id='bub';bub.innerHTML='<div class="in"></div>';document.body.appendChild(bub);
const lead=document.createElementNS('http://www.w3.org/2000/svg','svg');lead.id='lead';lead.innerHTML='<circle r="4" fill="#f0b23a" stroke="#000" stroke-opacity=".4"/><polyline fill="none" stroke="#f0b23a" stroke-width="2"/>';document.body.appendChild(lead);const fx=document.createElement('div');fx.id='tapfx';document.body.appendChild(fx);
let B0=null;// いま出ている吹き出し {anchor:()=>Vector3, build:()=>[[行の項目]], title}
const P=()=>[TPS.pos.x,TPS.pos.z],dist=(x,z)=>Math.hypot(x-TPS.pos.x,z-TPS.pos.z);
const close=()=>{bub.classList.remove('on');lead.classList.remove('on');B0=null;};
const open=(o)=>{B0=o;draw();bub.classList.add('on');lead.classList.add('on');place();};
const draw=()=>{if(!B0)return;const rows=B0.build();const el=bub.querySelector('.in');el.innerHTML='';
 for(const r of rows){const row=document.createElement('div');row.className='row';for(const it of r){const b=document.createElement('div');b.className='o'+(it.cur?' cur':'')+(it.off?' off':'');b.innerHTML=it.t+(it.sub?'<small>'+it.sub+'</small>':'');
  const go=e=>{e.stopPropagation();e.preventDefault();if(it.off||it.cur)return;close();it.go();};b.addEventListener('pointerdown',go);row.appendChild(b);}el.appendChild(row);}};
// 線: ものの上の点 → 斜め上へ 34px → 横へ 18px。ボタンは線の先（ものが画面の右半分なら左へ伸ばす）
const place=()=>{if(!B0)return;const p=B0.anchor().project(camera);if(p.z>1){bub.style.opacity=0;lead.style.opacity=0;return;}bub.style.opacity='';lead.style.opacity='';
 const x=(p.x*.5+.5)*innerWidth,y=(-p.y*.5+.5)*innerHeight;const w=bub.offsetWidth,h=bub.offsetHeight;
 // 伸ばす向き: 右に入れば右、だめなら左、どちらも入らなければ真上
 const sg=x+42+w<=innerWidth-8?1:x-42-w>=8?-1:0;const C1=lead.querySelector('circle'),PL=lead.querySelector('polyline');C1.setAttribute('cx',x);C1.setAttribute('cy',y);
 let left,top;if(sg){const ex=x+sg*26,ey=y-34;left=sg>0?ex+16:ex-16-w;top=Math.max(8,ey-h/2);PL.setAttribute('points',`${x},${y} ${ex},${ey} ${sg>0?left:left+w},${ey}`);}
 else{left=Math.max(8,Math.min(innerWidth-w-8,x-w/2));top=Math.max(8,y-40-h);PL.setAttribute('points',`${x},${y} ${x},${top+h}`);}
 bub.style.left=left+'px';bub.style.top=top+'px';};
(function loop(){requestAnimationFrame(loop);if(B0){if(ACT.on)close();else place();}})();
// ---------- 撃つ: 吹き出しから選ぶと、その敵へ構えて 3 発撃ち、少しして下げる ----------
const RANGE={hg:12,rf:20};let lowT=null;
const shoot=e=>{const yaw=Math.atan2(e.g.position.x-TPS.pos.x,e.g.position.z-TPS.pos.z);document.querySelector('#aimB').onpointerdown();
 /* 構え始めのフレームで自動エイムが狙いを選び直すので、少し待ってから この敵に決める。狙いが定まって誤差の円が縮んでから撃つ */
 const lk=()=>{AA.base=yaw;if(AA.lock!==e){AA.lock=e;AA.t=0;}AA.lost=0;};setTimeout(lk,200);setTimeout(lk,450);setTimeout(()=>{lk();PAD.startFire();padRefresh();},800);setTimeout(()=>{PAD.stopFire();padRefresh();},1300);
 clearTimeout(lowT);lowT=setTimeout(()=>{if(!PAD.firing){document.querySelector('#lowB').onpointerdown();}},2800);};
// ---------- 対象ごとの吹き出し ----------
const near=(d,r)=>d<=r;
const enemyB=e=>{const st=e.st||(e.down?'down':'stand');
 if(st==='stand')return{title:'敵',anchor:()=>e.head.getWorldPosition(new V()).add(new V(0,.26,0)),build:()=>{const d=dist(e.g.position.x,e.g.position.z),ry=e.g.rotation.y;
   const back=(TPS.pos.x-e.g.position.x)*Math.sin(ry)+(TPS.pos.z-e.g.position.z)*Math.cos(ry)<0;const ok=near(d,1.3)&&!ACT.carry;const r=[];
   r.push({t:back?'絞める':'投げる',sub:ok?(back?'背後から':'正面から'):'近づくと',off:!ok,go:()=>ACT.start(D.subdue(e,back))});
   const wp=PAD.wp;if(!ACT.carry)r.push(wp?{t:'撃つ',sub:d<=RANGE[wp]?(wp==='hg'?'拳銃':'ライフル'):'遠すぎる',off:d>RANGE[wp],go:()=>shoot(e)}:{t:'撃つ',sub:'武器を持つと',off:1});return[r];}};
 if(st==='down')return{title:'倒れた敵',anchor:()=>e.pel.getWorldPosition(new V()).add(new V(0,.35,0)),build:()=>{const p=e.pel.getWorldPosition(new V()),d=dist(p.x,p.z),ok=near(d,1.3)&&!ACT.carry;
   return[[{t:'担ぐ',sub:ok?'':'近づくと',off:!ok,go:()=>ACT.start(D.lift(e))}]];}};
 return null;};
const doorB=dr=>({title:'ドア',anchor:()=>new V(dr.x,1.25,dr.z),build:()=>{const l=D.doorL(dr,P()),d=Math.hypot(l[0],l[1]),ok=near(d,1.4)&&!ACT.carry&&!dr.ang&&!dr.busy;const r=[];
  if(l[1]<0)r.push({t:'覗く',sub:ok?'':'近づくと',off:!ok,go:()=>ACT.start(D.peek(dr))});r.push({t:'開ける',sub:dr.ang?'開いている':ok?'':'近づくと',off:!ok,go:()=>ACT.start(D.openD(dr))});return[r];}});
// 段（低い遮蔽物・木箱）: 向いている向きに関係なく、プレイヤーから見た面で乗り越える
const stepV=b=>{const cx=(b.x0+b.x1)/2,cz=(b.z0+b.z1)/2,wx=b.x1-b.x0,wz=b.z1-b.z0;let best=null;
 for(const ax of[0,1]){const th=ax?wz:wx,len=ax?wx:wz;if(th>.62)continue;const n=ax?[0,Math.sign(cz-TPS.pos.z)||1]:[Math.sign(cx-TPS.pos.x)||1,0];const dc=ax?Math.abs(cz-TPS.pos.z):Math.abs(cx-TPS.pos.x),lat=ax?TPS.pos.x-cx:TPS.pos.z-cz;
  if(Math.abs(lat)>len/2-.12)continue;if(!best||dc<best.dc)best={b,n,dc,lat,ax,cx,cz,th};}return best;};
const stepB=b=>({title:b.crate?'木箱':'段',anchor:()=>new V((b.x0+b.x1)/2,b.h+.3,(b.z0+b.z1)/2),build:()=>{const r=[];
  if(b.crate){const cr=TPS.crates.find(c=>Math.abs(c.g.position.x-(b.x0+b.x1)/2)<.01&&Math.abs(c.g.position.z-(b.z0+b.z1)/2)<.01);
   if(cr){const{O}=D.stashO(cr,D.crSide(cr,P()));const d=dist(O[0],O[1]);const ok=ACT.carry&&!cr.used&&d<1.6;r.push({t:'隠す',sub:cr.used?'もう入っている':!ACT.carry?'担いでいると':ok?'':'近づくと',off:!ok,go:()=>ACT.start(D.stash(cr,ACT.carry))});}}
  const v=stepV(b);const ok=v&&v.dc<=2&&!ACT.carry;r.push({t:'乗り越える',sub:!v?'ここからは無理':ACT.carry?'担いでいると無理':ok?'':'近づくと',off:!ok,go:()=>{PAD.Y=PAD.C=PAD.H=PAD.tgt=Math.atan2(v.n[0],v.n[1]);ACT.start(D.vault(v));}});return[r];}});
const ST=[['stand','立ち'],['crouch','しゃがみ'],['prone','伏せ']],WP=[['','素手'],['hg','拳銃'],['rf','ライフル']];
const selfB=()=>({title:'自分',anchor:()=>B.head.getWorldPosition(new V()).add(new V(0,.3,0)),build:()=>{
  if(ACT.carry)return[[{t:'降ろす',go:()=>ACT.start(D.drop(ACT.carry))}]];
  return[ST.map(([k,n])=>({t:n,cur:PAD.st===k,go:()=>document.querySelector(`[data-st=${k}]`).onpointerdown()})),WP.map(([k,n])=>({t:n,cur:(PAD.wp||'')===k,go:()=>document.querySelector(`[data-wp="${k}"]`).onpointerdown()}))];}});
// ---------- タップ（ドラッグでないもの）で、指の先のものを探す ----------
let td=null;const ui=t=>t&&t.closest&&t.closest('#stk,#bub,.pb,#tphint');
const down=(x,y,id,t)=>{if(ui(t))return;td={x,y,t:performance.now(),id};};
const up=(x,y,id)=>{if(!td||(id!=null&&td.id!=null&&id!==td.id))return;const mv=Math.hypot(x-td.x,y-td.y),dt=performance.now()-td.t;td=null;if(mv>16||dt>1200||ACT.on)return;tapAt(x,y);};
addEventListener('pointerdown',e=>down(e.clientX,e.clientY,'p'+e.pointerId,e.target),true);
addEventListener('pointerup',e=>up(e.clientX,e.clientY,'p'+e.pointerId),true);
addEventListener('pointercancel',e=>up(e.clientX,e.clientY,'p'+e.pointerId),true);
// iPhone で指の操作が pointer に来ないときのため、touch でも拾う（同じタップを 2 回数えない）
let lastTap=0;const tapAt0=(x,y)=>{const n=performance.now();if(n-lastTap<350)return;lastTap=n;tapAt1(x,y);};
addEventListener('touchstart',e=>{const t=e.changedTouches[0];if(!td)down(t.clientX,t.clientY,null,e.target);},{capture:true,passive:true});
addEventListener('touchend',e=>{const t=e.changedTouches[0];if(td)up(t.clientX,t.clientY,null);},{capture:true,passive:true});
const tapAt=(x,y)=>tapAt0(x,y);
const tapAt1=(cx,cy)=>{const e={clientX:cx,clientY:cy};
 fx.style.left=e.clientX+'px';fx.style.top=e.clientY+'px';fx.classList.remove('go');void fx.offsetWidth;fx.classList.add('go');
 // 画面の上で指にいちばん近いものを選ぶ（小さな 3 頭身でも押しやすいように、各部の点との距離で）。自分は、ほかに近いものがないときだけ
 const sp=w=>{const v=w.clone().project(camera);return v.z>1?null:[(v.x*.5+.5)*innerWidth,(-v.y*.5+.5)*innerHeight];};
 const dpt=(pts)=>{let m=1e9;for(const w of pts){const q=sp(w);if(q)m=Math.min(m,Math.hypot(q[0]-e.clientX,q[1]-e.clientY));}return m;};
 const C=[];const wp=(o,p=[0,0,0])=>o.localToWorld(new V(...p));
 for(const en of TPS.enemies){const st=en.st||(en.down?'down':'stand');if(st!=='stand'&&st!=='down')continue;en.g.updateMatrixWorld(true);C.push([dpt([wp(en.head),wp(en.ch,[0,.08,0]),wp(en.pel),wp(en.kL),wp(en.kR)]),()=>enemyB(en)]);}
 for(const dr of TPS.doors){const pts=[];for(const y of[.3,.7,1.1])for(const x of[-.2,0,.2])pts.push(new V(dr.x+x*Math.cos(dr.ry),y,dr.z-x*Math.sin(dr.ry)));C.push([dpt(pts),()=>doorB(dr)]);}
 for(const b of TPS.boxes){if(b.enemy||b.door||b.h<.25||b.h>.6)continue;const pts=[];for(const fx of[.15,.5,.85])for(const fz of[.15,.5,.85])pts.push(new V(b.x0+(b.x1-b.x0)*fx,b.h,b.z0+(b.z1-b.z0)*fz));C.push([dpt(pts),()=>stepB(b)]);}
 const selfD=dpt([B.head.getWorldPosition(new V()),B.chest.getWorldPosition(new V()),B.pelvis.getWorldPosition(new V())]);
 C.sort((a,b)=>a[0]-b[0]);let o=null;if(C.length&&C[0][0]<64)o=C[0][1]();if(!o&&selfD<70)o=selfB();
 if(o)open(o);else close();};
setTimeout(()=>{hint.style.opacity=.85;},100);setTimeout(()=>{hint.style.opacity=0;},7000);/* 説明は 7 秒で消える */
}
"""
R(a,inj+a)
s=re.sub(r"<title>[^<]*</title>","<title>タップで吹き出し</title>",s,count=1)
open('dist/review-tap.html','w').write(s);print('ok')
