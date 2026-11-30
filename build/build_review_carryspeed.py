# 担いでいる間の移動の速さ 案の比較ページ（2026-11-28 Shuji「担ぎ時の移動、かなり遅いな」）
# dist/posture-proto.html を読むので、build3.py → build_pp.py のあとに実行する
# ゲームのソースは変えず、このページの中だけで、担いでいる間の歩き・小走りを案ごとに変える。はじめから敵を 1 人担いだ状態で始まり、スティックで歩いて比べる
import re
s=open('dist/posture-proto.html').read().replace("__padTo();frame();","window.__classic=1;/* 比較・試作ページは前の操作のまま（親指 1 本の操作 thumb.js を使わない） */__padTo();frame();",1)
if 'window.CARRYW=' in s:
    # 案D を本体に入れた（2026-11-28）ので、このページは作り直さない（dist/review-carryspeed.html は決める前のもの）
    print('skip: 案D は本体に入れ済み');raise SystemExit
def R(a,b):
    global s;assert s.count(a)==1,a;s=s.replace(a,b)
# 担いでいる間のスティックの上限（しゃがみ歩きまで）を、小走りのある案では外す
R("if(PAD.m>.8){const k=.8/PAD.m;","if(PAD.m>.8&&!window.CSRUN){const k=.8/PAD.m;")
a="__padTo();frame();"
inj=r"""
{
const st=document.createElement('style');st.textContent=`#csbar{position:fixed;left:8px;right:8px;top:calc(8px + env(safe-area-inset-top));z-index:50;display:flex;flex-direction:column;gap:5px;font-family:-apple-system,"Hiragino Sans",sans-serif}
 #csbar .row{display:grid;grid-template-columns:repeat(4,1fr);gap:5px}
 #csbar .b{padding:8px 3px;border-radius:10px;background:rgba(20,22,27,.82);border:1px solid #4a505c;color:#e8eaee;font-size:12.5px;text-align:center;transition:background .2s,border-color .2s}
 #csbar .b.on{background:#f2a93b;border-color:#f2a93b;color:#1b1b1b;font-weight:700}
 #csbar .d{padding:7px 10px;border-radius:10px;background:rgba(20,22,27,.78);color:#d8dbe1;font-size:12px;line-height:1.55}#csbar .d b{color:#f2a93b}
 #csspd{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(196px + env(safe-area-inset-bottom));z-index:8;padding:5px 12px;border-radius:14px;background:rgba(0,0,0,.6);color:#eee;font:13px -apple-system,"Hiragino Sans",sans-serif;pointer-events:none;white-space:nowrap}
 #pstate,#ctx,#wpG,#stG{display:none!important}`;document.head.appendChild(st);
const bar=document.createElement('div');bar.id='csbar';document.body.appendChild(bar);
const spd=document.createElement('div');spd.id='csspd';document.body.appendChild(spd);
// 案: walk = しゃがみ歩きの 1 歩の時間を何倍に縮めるか（速さはその逆数倍）、run = スティックをいっぱいに倒したときの小走り（なしは null）
const CR0={...CRUN},LT0=LOWSTEP.TS;
const JOG={T:.52,slK:1.1,bob:.018,lean:.85,h:.64};
const OPT={
 A:{n:'今のまま',walk:1,run:null,d:'<b>今のまま</b>：担いでいる間はしゃがみ歩きだけ（ふつうに立って歩くのとほぼ同じ速さ）。いっぱいに倒しても速くならない'},
 B:{n:'B 小走り',walk:1,run:JOG,d:'<b>案B いっぱいに倒すと小走り</b>：半分まで倒すと今と同じしゃがみ歩き。いっぱいに倒すと、しゃがみダッシュより歩幅を縮めた重い小走り（歩きの約 2 倍、しゃがみダッシュの約 3/4）'},
 C:{n:'C 歩きを速く',walk:1.4,run:null,d:'<b>案C 歩きそのものを速く</b>：小走りはなし。しゃがみ歩きの足の運びを速くして、歩きを約 1.4 倍に'},
 D:{n:'D 両方',walk:1.2,run:JOG,d:'<b>案D 両方</b>：歩きを約 1.2 倍にし、いっぱいに倒すと小走り（案B と同じ）'}};
let cur='B';
const row=document.createElement('div');row.className='row';bar.appendChild(row);const desc=document.createElement('div');desc.className='d';bar.appendChild(desc);
for(const k of Object.keys(OPT)){const b=document.createElement('div');b.className='b';b.textContent=OPT[k].n;b.dataset.k=k;b.onclick=()=>{cur=k;apply();};row.appendChild(b);}
const apply=()=>{row.querySelectorAll('.b').forEach(b=>b.classList.toggle('on',b.dataset.k===cur));const o=OPT[cur];desc.innerHTML=o.d+'<br>スティックで歩いて比べてください（はじめから敵を 1 人担いでいます）';
 window.CSRUN=!!o.run;Object.assign(CRUN,o.run?{...CR0,...o.run}:CR0);LOWSTEP.TS=LT0/o.walk;};
// はじめから担いだ状態: 敵 0 を肩に乗せ、広いところに立つ
const e=TPS.enemies[0];e.st='carried';e.down=1;e.col.h=.12;e.g.position.set(0,0,0);e.g.quaternion.identity();ACT.carry=e;PAD.st=PAD.sst='crouch';PAD.wp=null;PAD.L=[];PAD.key=null;TPS.pos.set(0,0,-1);
apply();
// 速さの表示（実際に進んだ距離から、なめらかに）
let last=null,v=0;(function tick(){requestAnimationFrame(tick);const now=performance.now(),p=[TPS.pos.x,TPS.pos.z];if(last){const dt=(now-last.t)/1000;if(dt>0&&dt<.2){const vv=Math.hypot(p[0]-last.p[0],p[1]-last.p[1])/dt;v+=(vv-v)*Math.min(1,dt*4);}}last={t:now,p};
 spd.textContent='いまの速さ '+v.toFixed(2)+' m/秒'+(PAD.band==='run'?'（小走り）':PAD.band==='walk'?'（歩き）':'');})();
}
"""
R(a,inj+a)
s=re.sub(r"<title>[^<]*</title>","<title>担いだときの速さ</title>",s,count=1)
open('dist/review-carryspeed.html','w').write(s);print('ok')
