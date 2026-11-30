# しゃがんで向きを変えるときの首・胸の傾きの見比べページ（2026-11-29 Shuji「前々から気になってたんだが、しゃがみ時の方向転換の首振りや首の傾きが異常な気がする。歌舞伎みたくなってる」）
# dist/posture-proto.html を読むので、build3.py → build_pp.py のあとに実行する → dist/review-crouchturn.html
# 原因: 向きを変えるとき「頭が先に向き、胸があとから付いてくる」ひねり（pad.js の dC・dH）を、胸・頭のそれぞれの縦の軸のまわりにかけていた。
#   しゃがむと上半身が前へ倒れているので、その軸も前へ倒れていて、ひねりの大半が横への傾きになっていた（胸 最大 82°、頭 最大 50°。立ちでは 0.3°）
# 直した案: ひねりを いつも まっすぐ上を向いた軸（世界の縦）のまわりにかける。立ちでは軸がほぼまっすぐなので今までとほとんど同じ
# ページ: 上のタブで「今まで」「直した案」、下のタブで見る向き（前・横・後ろ）。キャラはしゃがんだまま 右 → 後ろ → 左 → 前 と自動で向きを変え続ける。画面を触ると自分で向きを変えられる
import re
s=open('dist/posture-proto.html').read().replace("__padTo();frame();","window.__classic=1;/* 比較・試作ページは前の操作のまま（親指 1 本の操作 thumb.js を使わない） */__padTo();frame();",1)
def R(a,b):
    global s;assert s.count(a)==1,a;s=s.replace(a,b)
R("else if(!o.wp){s.chq=[s.chq[0],s.chq[1]+dC,s.chq[2]];s.head=[s.head[0],s.head[1]+dH,s.head[2]];}",
  "else if(!o.wp){if(window.__twFix)twistUp(s,dC,dH);else{s.chq=[s.chq[0],s.chq[1]+dC,s.chq[2]];s.head=[s.head[0],s.head[1]+dH,s.head[2]];}}")
# 頭: 首の動く範囲を超えたら、左右・上下・傾きを別々に切り詰める（→ 頭が横に倒れる）のではなく、ひねる前の頭の向きの方へ丸ごと戻す（横を向く量を減らす）
R("if(PAD.hsw>.001&&s.head&&s.neck){const h0=s.head.slice();headSteady(s);const w=PAD.hsw;s.head=h0.map((v,i)=>v+wrapA(s.head[i]-v)*w);}",
  "if(PAD.hsw>.001&&s.head&&s.neck){const h0=s.head.slice();headSteady(s);const w=PAD.hsw;s.head=h0.map((v,i)=>v+wrapA(s.head[i]-v)*w);}if(window.__twFix)fitHead(s);")
a="__padTo();frame();"
inj=r"""
// 直した案: 胸・頭のひねりを世界の縦の軸のまわりに（親の向きで包んで、縦の軸を体の中の軸に直してからかける）
// 首の動く範囲（首と頭を合わせて、胸に対して 左右 85°・上下 72°・傾き 45°。pad.js の ROM と同じ）に入っているか
function headInROM(s,h){const T=THREE;const q=new T.Quaternion().setFromEuler(new T.Euler(...s.neck)).multiply(new T.Quaternion().setFromEuler(new T.Euler(...h)));const e=new T.Euler().setFromQuaternion(q,'YXZ');const k=Math.PI/180*.98;
 return Math.abs(e.y)<=ROM.nkYaw*k&&Math.abs(e.x)<=ROM.nkPitch*k&&Math.abs(e.z)<=ROM.nkRoll*k;}
// 範囲の外なら、頭を横に倒さず（世界で傾き 0 のまま）少しずつうつむかせて範囲に入れる。うつむきだけで入らなければ、横を向く量も胸の向きの方へ減らす
function fitHead(s){if(!s.neck||headInROM(s,s.head))return;const T=THREE;const c=s.chq||[0,0,0];
 const Qpar=pelQ(s).multiply(new T.Quaternion().setFromEuler(new T.Euler((s.spine||0)+c[0],c[1],c[2]))).multiply(new T.Quaternion().setFromEuler(new T.Euler(...s.neck)));
 const cur=new T.Euler().setFromQuaternion(Qpar.clone().multiply(new T.Quaternion().setFromEuler(new T.Euler(...s.head))),'YXZ');
 const cy=new T.Euler().setFromQuaternion(Qpar,'YXZ').y;
 const make=(down,k)=>{const y=cy+Math.atan2(Math.sin(cur.y-cy),Math.cos(cur.y-cy))*k;const q=Qpar.clone().invert().multiply(new T.Quaternion().setFromEuler(new T.Euler(cur.x+down,y,0,'YXZ')));const e=new T.Euler().setFromQuaternion(q,'XYZ');return[e.x,e.y,e.z];};
 const search=(f)=>{let lo=0,hi=1;if(!headInROM(s,f(1)))return null;if(headInROM(s,f(0)))return 0;for(let i=0;i<10;i++){const m=(lo+hi)/2;if(headInROM(s,f(m)))hi=m;else lo=m;}return hi;};
 let t=search(u=>make(u*.35,1));if(t!=null){s.head=make(t*.35,1);return;}
 t=search(u=>make(.35,1-u));if(t!=null){s.head=make(.35,1-t);}}
function twistUp(s,dC,dH){const T=THREE;const Qp=pelQ(s);const sp=s.spine||0;const c=s.chq||[0,0,0];const Ry=a=>new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),a);
 const Qc=new T.Quaternion().setFromEuler(new T.Euler(sp+c[0],c[1],c[2]));const Qc2=Qp.clone().invert().multiply(Ry(dC)).multiply(Qp).multiply(Qc);
 const ec=new T.Euler().setFromQuaternion(Qc2,'XYZ');s.chq=[ec.x-sp,ec.y,ec.z];
 if(s.head&&s.neck){const Qn=new T.Quaternion().setFromEuler(new T.Euler(...s.neck));const Qh=new T.Quaternion().setFromEuler(new T.Euler(...s.head));
  const Qpar=Qp.clone().multiply(Qc2).multiply(Qn);const Qh2=Qpar.clone().invert().multiply(Ry(dH)).multiply(Qpar).multiply(Qh);const eh=new T.Euler().setFromQuaternion(Qh2,'XYZ');s.head=[eh.x,eh.y,eh.z];}}
{
const st=document.createElement('style');st.textContent=`
 #stG,#wpG,#fireB,#aimB,#lowB,#actB,#ctx,#stk,#pstate,#aaov{display:none!important}
 .ctb{position:fixed;left:0;right:0;z-index:30;display:flex;justify-content:center;gap:6px;font-family:-apple-system,"Hiragino Sans",sans-serif;pointer-events:none}
 #ct1{top:calc(8px + env(safe-area-inset-top))}#ct2{bottom:calc(14px + env(safe-area-inset-bottom))}
 .ctb .t{pointer-events:auto;padding:7px 14px;border-radius:16px;background:rgba(16,18,23,.7);border:1.5px solid rgba(255,255,255,.22);color:#cfd3da;font-size:13px;font-weight:700;white-space:nowrap}
 .ctb .t.on{background:#f0b23a;border-color:#f0b23a;color:#1a1300}`;document.head.appendChild(st);
const bar=(id,items,on)=>{const b=document.createElement('div');b.id=id;b.className='ctb';b.innerHTML=items.map(([k,n])=>`<div class="t" data-k="${k}">${n}</div>`).join('');document.body.appendChild(b);
 const set=k=>{b.querySelectorAll('.t').forEach(t=>t.classList.toggle('on',t.dataset.k===k));on(k);};b.querySelectorAll('.t').forEach(t=>t.addEventListener('pointerdown',e=>{e.stopPropagation();set(t.dataset.k);}));return set;};
const setFix=bar('ct1',[['old','今まで'],['fix','直した案']],k=>{window.__twFix=k==='fix';});
let VIEW=0;const setView=bar('ct2',[['0','前から'],['1','横から'],['2','後ろから']],k=>{VIEW=+k;});
// 見る向き: キャラの腰の向きに対して 前（少し斜め）・横・後ろ。頭の高さを見る
{const rig0=window.camRig;window.camRig=dt=>{rig0(dt);const y=(PAD.Y||0)+[.35,Math.PI/2,Math.PI][VIEW];const P=TPS.pos;const c=camera;
 c.position.set(P.x+Math.sin(y)*2.3,.95,P.z+Math.cos(y)*2.3);c.lookAt(P.x,.5,P.z);if(c.fov!==45){c.fov=45;c.updateProjectionMatrix();}};}
// しゃがんだまま、世界の 右 → 後ろ → 左 → 前 の向きへ 2.2 秒ごとに向きを変え続ける（倒し量 .3 ＝その場で向きを変えるだけ）。画面を触っている間は自分で
let tt=0,man=null;const HD=[-Math.PI/2,Math.PI,Math.PI/2,0];
const pu0=PAD.update;PAD.update=(dt,c,t)=>{if(!man){tt+=dt;const i=Math.floor(tt/2.2)%4,u=tt%2.2;
  if(u<1.3){const a=HD[i];const cam=camera.position,P=TPS.pos;const fx=P.x-cam.x,fz=P.z-cam.z,fl=Math.hypot(fx,fz)||1;const f=[fx/fl,fz/fl],r=[-f[1],f[0]];const d=[Math.sin(a),Math.cos(a)];
   PAD.sx=(d[0]*r[0]+d[1]*r[1])*.3;PAD.sy=-(d[0]*f[0]+d[1]*f[1])*.3;PAD.m=.3;}else{PAD.sx=PAD.sy=PAD.m=0;}}
 pu0(dt,c,t);};
// 画面を触ると自分で向きを変える（触った所からの向き。離すと自動に戻る）
addEventListener('pointerdown',e=>{if(e.target.closest&&e.target.closest('.ctb'))return;e.stopPropagation();man={id:e.pointerId,x:e.clientX,y:e.clientY};PAD.sx=PAD.sy=PAD.m=0;},true);
addEventListener('pointermove',e=>{if(!man||e.pointerId!==man.id)return;e.stopPropagation();const dx=e.clientX-man.x,dy=e.clientY-man.y,d=Math.hypot(dx,dy);if(d<8){PAD.sx=PAD.sy=PAD.m=0;return;}PAD.sx=dx/d*.3;PAD.sy=dy/d*.3;PAD.m=.3;},true);
const mu=e=>{if(!man||e.pointerId!==man.id)return;e.stopPropagation();man=null;PAD.sx=PAD.sy=PAD.m=0;tt=0;};addEventListener('pointerup',mu,true);addEventListener('pointercancel',mu,true);
setTimeout(()=>{document.querySelector('[data-st=crouch]').onpointerdown();TPS.pos.set(0,0,0);setFix('old');setView('0');},80);
window.__ct={setFix,setView};
}
"""
R(a,inj+a)
s=re.sub(r"<title>[^<]*</title>","<title>しゃがみの向き変え</title>",s,count=1)
open('dist/review-crouchturn.html','w').write(s);print('ok')
