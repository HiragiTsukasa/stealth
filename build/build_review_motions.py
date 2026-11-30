# モーション一覧ページ（基本操作以外のモーションを、分類ごとに選んで再生して見る）
# dist/posture-proto.html を読むので、build3.py → build_pp.py のあとに実行する
# ゲームの姿勢の計算はそのまま使い、画面の操作部分だけをこのページ用に差し替える
import json
s=open('dist/posture-proto.html').read().replace("__padTo();frame();","window.__classic=1;/* 比較・試作ページは前の操作のまま（親指 1 本の操作 thumb.js を使わない） */__padTo();frame();",1)
def R(a,b):
    global s;assert s.count(a)==1,a;s=s.replace(a,b)
# 再生の速さ（0 で一時停止）
R("mt+=dt;pt+=dt;","mt+=dt*(window.MSPD??1);pt+=dt*(window.MSPD??1);")
# くり返し再生の頭へのつなぎは 1 秒（ゲームの 0.4 秒だと、倒れる → 立つ のように大きく違う姿勢へ速く戻りすぎる）
R("bw=Math.min(1,bw+dt/.4);","bw=Math.min(1,bw+dt/(window.MBLEND||.4));")
# 1 回だけのモーションは、終わりで 0.8 秒止まってから、最初へなめらかにつないでくり返す（ゲームでは操作へ戻る）
R("if(c&&!c.loop&&mt>c.dur+.25)selectMotion('pad');","if(c&&!c.loop&&mt>c.dur+(window.MLIST?.8:.25)){if(window.MLIST)selectMotion(curM);else selectMotion('pad');}")
# 直したモーションと、その中身（2026-11-28 の見直し）
FIX={
 'g_choke':'ゲームで背後から絞めるとき、最初の忍び足（しゃがんで忍び寄る）をなくした。立ったまま 2 歩で寄り、2 歩目で少し前かがみになって両手を上げ、腕を首に回す（2 歩目から先は一覧の「背後からチョークスリーパー」と同じ）',
 'choke':'相手を自分と同じ 3 頭身にして作り直した（腕を首に回し、左手で右手首を握って締める → 力が抜けたら座らせて寝かせる）',
 'fall':'手の向きが 1 コマで変わっていた・倒れ込む途中で脚が飛んでいた',
 'getup':'脚が 1 コマで 14〜18cm 飛んでいた',
 'stance':'しゃがみ→伏せ→戻る途中で脚が 1 コマで 10〜17cm 飛んでいた',
 'vault':'乗り越える瞬間に骨盤が 1 コマで傾き、全身が 8〜13cm 飛んでいた',
 'throw_d':'相手を 3 頭身にして、上手投げで作り直した（左手で相手の右腕の上から帯を取り、体を開いて投げる）',
 'drag':'相手を 3 頭身に（脇の下に手を入れて引きずる）',
 'disarm':'相手を 3 頭身に（相手の拳銃の手首をとらえて奪う）',
 'escape':'相手を 3 頭身に（背後から抱きつかれて振りほどく）',
 'carry':'両肩に担ぐ（消防士搬送）に。担いでいる間はしゃがみ（背中はほぼ水平）、相手は背中と両肩の上に横向きに乗る',
 'lift':'放り上げて肩で受け止める形に（背中の服をつかんで引き起こし、反動で沈んで頭の上へ放り上げ、落ちてくる相手の下へ沈んで両肩で受け止める）',
 'stash':'担いだまま木箱のふたを開け、沈んでから伸び上がって肩から木箱へ放り込む（相手は宙で転がって背中から落ちて弾む）→ ふたを閉める',
 'carry_stash':'担いで歩く → 木箱の前で止まる → 隠す を続けて見る確かめ用（つなぎ目は同じ姿勢）',
   'prone_shoot_hg':'A（両ひじを床に付けて支える）と B（胸を低く、腕を前へ）の融合。ゲームの伏せ×拳銃の構えもこの形',
 'door':'体ごと柱の側へ寄り、ドアの端のすぐ横に顔を寄せて、頭を右へ向けて傾け、片目で隙間の向こうを覗く（隙間は頭より狭いので、頭は入れない）。右手は取っ手、左手は柱',
 'bino':'双眼鏡が小さく、持ち方も変だった（大きくし、両手で目に当てる形に）',
 'prone_hg_A':'伏せ撃ち（拳銃）の案A: 両ひじを床に付けて前腕で銃を目の高さへ（ひじは約 100°曲がる）',
 'prone_hg_B':'伏せ撃ち（拳銃）の案B: 腕を前へ、ひじは外へ軽く曲げ、手は床すれすれ、頭を腕の間へ下げる',
 'prone_hg_C':'伏せ撃ち（拳銃）の案C: ロールオーバー。右半身を下に横向き、左ひざを曲げて前へ、銃は横に傾ける',
 'g_lift':'2026-11-29: 担ぐの直しが入った（放り上げる所）。転がす間の肘も横へ張る。もとは 新しく作った（ゲーム用）: 倒れた敵は仰向けなので、横にしゃがんで奥の肩と腰を手前へ引き起こし、うつ伏せに転がしてから、いつもの担ぐへ',
 'g_drop':'2026-11-29: 担ぐの直しが入った（逆再生なので、持ち上げる所で手が相手の背中へ抜けなくなった）。もとは 新しく作った（ゲーム用）: 担ぐを逆に再生。肩から頭の上へ持ち上げ、前へ下ろしてうつ伏せに寝かせ、立つ',
 'g_openR':'新しく作った（ゲーム用）: ドアの端の近くに手のひらを当てて押し、半歩踏み込む。ドアは向こうへ大きく開く（反対側から開けるときは左右反対で左手）',
 'g_vault':'新しく作った（ゲーム用）: 乗り越えるを腰の高さ（.55m）の段に合わせた（手をつく高さ・脚を上げる高さ・腰の高さを段の高さに合わせて上げる）',
 'lift':'2026-11-29 直した（Shuji「担ぐ時、下ろす時、手が背中まで貫通する瞬間がある」）: 放り上げる途中で相手の胴がプレイヤーの体の真ん中を通り、手が相手の背中側へ抜けていた → 相手は 体の前・腰の高さ → 顔の前 → 頭の上 と通る。手は相手の背中の服を追い、胴・太ももの中に入るときは面の外で止まる。肘は横へ張る',
 'choke':'相手を 3 頭身にして作り直した。2026-11-28: 相手の手が、腕をつかむ・離す・座る・寝る の切り替わりの瞬間に飛んでいたのを、なめらかにつなぐよう直した',
 'g_carryrun':'新しく作った（2026-11-28 案D）: 担いだまま、スティックをいっぱいに倒したときの重い小走り。しゃがみダッシュより歩幅を縮め、少し深く前へかがむ（約 0.89 m/秒）。歩きは足の運びを 1.2 倍に',
 'g_vaultS':'新しく作った（2026-11-28 Shuji「段差ベタ付けでも乗り越えるようにして」）: 段の前で前へかがんで両手を段の上へ → 沈んでため → 両手で支えて跳び、深く前へかがんで脚をたたみ、段の上を越える → 向こうへ下りてひざで受ける → 立つ。段の高さ・厚さに合わせる',
 'turn_crouch':'回るほど首が逆にねじれて頭が真後ろを向き、上体も横倒しになっていた',
 }
inj=r"""
{window.MLIST=1;window.MBLEND=1;const FIX=__FIX__;
 const st=document.createElement('style');st.textContent=`
 body>*:not(#c):not(#mbx):not(#mtop):not(#mctl){display:none!important}
 #mtop,#mbx,#mctl{position:fixed;left:0;right:0;z-index:60;font-family:-apple-system,"Hiragino Sans","Noto Sans JP",sans-serif;color:#eef0f3}
 #mtop{top:0;padding:calc(10px + env(safe-area-inset-top)) 16px 10px;background:linear-gradient(rgba(14,16,20,.92),rgba(14,16,20,.55) 75%,rgba(14,16,20,0))}
 #mtop .k{font-size:11px;letter-spacing:.08em;color:#9aa3b2}
 #mtop .n{font-size:20px;font-weight:700;margin:2px 0 6px;line-height:1.25}
 #mtop .tags{display:flex;flex-wrap:wrap;gap:6px}
 #mtop .tag{font-size:11px;padding:3px 8px;border-radius:999px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.12)}
 #mtop .tag.fix{background:rgba(110,200,140,.16);border-color:rgba(110,200,140,.5);color:#bfeccc}
 #mtop .note{font-size:12px;line-height:1.5;color:#bfeccc;margin-top:6px;transition:opacity .25s}
 #mctl{bottom:calc(46vh + 6px);padding:0 16px;display:flex;align-items:center;gap:8px}
 #mctl .b{flex:none;height:34px;min-width:34px;padding:0 10px;border-radius:17px;background:rgba(20,22,27,.85);border:1px solid #3c424e;color:#eef0f3;font-size:13px;display:flex;align-items:center;justify-content:center;transition:background .2s,border-color .2s}
 #mctl .b.on{background:#f2a93b;border-color:#f2a93b;color:#1b1b1b}
 #mctl input{flex:1;min-width:0;accent-color:#f2a93b}
 #mbx{bottom:0;height:46vh;background:rgba(16,18,23,.96);border-top:1px solid #2c313b;border-radius:16px 16px 0 0;display:flex;flex-direction:column;padding-bottom:env(safe-area-inset-bottom)}
 #mtabs{display:flex;gap:6px;overflow-x:auto;padding:12px 16px 8px;scrollbar-width:none;flex:none}
 #mtabs::-webkit-scrollbar{display:none}
 #mtabs .t{flex:none;font-size:13px;padding:7px 12px;border-radius:999px;background:#20242c;border:1px solid #333a46;color:#cfd5df;white-space:nowrap;transition:background .2s,color .2s}
 #mtabs .t.on{background:#f2a93b;border-color:#f2a93b;color:#1b1b1b;font-weight:600}
 #mtabs .t small{opacity:.7;margin-left:4px}
 #mlist{flex:1;overflow-y:auto;padding:4px 16px 16px;display:grid;grid-template-columns:1fr 1fr;gap:8px;align-content:start;-webkit-overflow-scrolling:touch}
 #mlist .h{grid-column:1/-1;font-size:12px;color:#9aa3b2;margin:8px 2px 0}
 #mlist .m{position:relative;padding:10px 10px 9px;border-radius:12px;background:#1d2128;border:1px solid #2e3440;min-height:54px;transition:background .2s,border-color .2s}
 #mlist .m .nm{font-size:13.5px;line-height:1.35;font-weight:600}
 #mlist .m .mt{font-size:11px;color:#98a1b0;margin-top:3px}
 #mlist .m .dot{position:absolute;top:9px;right:9px;width:7px;height:7px;border-radius:50%;background:#6ec88c}
 #mlist .m.on{background:#3a2e17;border-color:#f2a93b}
 #mlist .m.on .mt{color:#e7c58e}`;document.head.appendChild(st);
 const top=document.createElement('div');top.id='mtop';top.innerHTML='<div class="k">モーション一覧</div><div class="n"></div><div class="tags"></div><div class="note"></div>';document.body.appendChild(top);
 const ctl=document.createElement('div');ctl.id='mctl';ctl.innerHTML='<div class="b" data-a="play">止める</div><div class="b" data-a="slow">ゆっくり</div><input type="range" min="0" max="1000" value="0"><div class="b on" data-a="rot">回す</div>';document.body.appendChild(ctl);
 const bx=document.createElement('div');bx.id='mbx';bx.innerHTML='<div id="mtabs"></div><div id="mlist"></div>';document.body.appendChild(bx);
 // 分類（壁際構えの案 A〜C は、角で構えるの案を決めたときの比較用なので別に分ける）
 const ORDER=['基本','銃','遮蔽・隠密','地形','制圧','投擲・ガジェット','変装・社交','操作','反応'];
 const catOf=m=>/^wa_/.test(m.id)?'比較用（決定済みの案）':m.cat;
 const NAMES={hg_aim:'拳銃 構え撃ち',hg_walk:'拳銃 構え歩き',rf_aim:'ライフル 構え撃ち',rf_walk:'ライフル 構え歩き'};
 const list=MOTIONS.filter(m=>m.id!=='pad').map(m=>({...m,name:NAMES[m.id]||m.name,cat:catOf(m)}));
 const meta=m=>{const c=CLIPS[m.id];const d=c?c.dur:null;return(d?d.toFixed(1)+'秒・':'')+(c&&!c.loop?'1 回':'くり返し');};
 let cat='すべて',sel=null;
 const tabs=bx.querySelector('#mtabs'),lst=bx.querySelector('#mlist');
 const cats=['すべて',...ORDER.filter(c=>list.some(m=>m.cat===c))];
 tabs.innerHTML=cats.map(c=>`<div class="t" data-c="${c}">${c}<small>${c==='すべて'?list.length:list.filter(m=>m.cat===c).length}</small></div>`).join('');
 const render=()=>{tabs.querySelectorAll('.t').forEach(t=>t.classList.toggle('on',t.dataset.c===cat));
  const show=cat==='すべて'?ORDER:[cat];let h='';for(const c of show){const ms=list.filter(m=>m.cat===c);if(!ms.length)continue;if(cat==='すべて')h+=`<div class="h">${c}</div>`;
   for(const m of ms)h+=`<div class="m${m.id===sel?' on':''}" data-id="${m.id}"><div class="nm">${m.name}</div><div class="mt">${meta(m)}${FIX[m.id]?'・直した':''}</div>${FIX[m.id]?'<i class="dot"></i>':''}</div>`;}
  lst.innerHTML=h;};
 const pick=id=>{sel=id;const m=list.find(x=>x.id===id);selectMotion(id);window.MSPD=spd;playing=true;upd();render();
  top.querySelector('.n').textContent=m.name;const c=CLIPS[id];
  const seam=c&&c.loop&&id!=='pad'&&clipSeam(id);top.querySelector('.tags').innerHTML=`<span class="tag">${m.cat}</span><span class="tag">${meta(m)}</span>`+(FIX[id]?'<span class="tag fix">今回直した</span>':'')+(seam?'<span class="tag fix">戻り目をなめらかに</span>':'');
  top.querySelector('.note').textContent=FIX[id]?('直したこと: '+FIX[id]):'';};
 tabs.onclick=e=>{const t=e.target.closest('.t');if(!t)return;cat=t.dataset.c;render();lst.scrollTop=0;};
 lst.onclick=e=>{const b=e.target.closest('.m');if(b)pick(b.dataset.id);};
 // 再生・ゆっくり・位置
 let playing=true,spd=1,rot=true;const pb=ctl.querySelector('[data-a=play]'),sb=ctl.querySelector('[data-a=slow]'),rb=ctl.querySelector('[data-a=rot]'),rg=ctl.querySelector('input');
 const upd=()=>{pb.textContent=playing?'止める':'再生';sb.classList.toggle('on',spd<1);rb.classList.toggle('on',rot);};
 pb.onclick=()=>{playing=!playing;window.MSPD=playing?spd:0;upd();};
 sb.onclick=()=>{spd=spd<1?1:.35;if(playing)window.MSPD=spd;upd();};
 rb.onclick=()=>{rot=!rot;upd();};
 let scrub=false;rg.oninput=()=>{const c=CLIPS[curM];if(!c)return;scrub=true;playing=false;window.MSPD=0;upd();mt=rg.value/1000*c.dur;bw=1;};rg.onchange=()=>{scrub=false;};
 setInterval(()=>{const c=CLIPS[curM];if(!c||scrub)return;const tc=c.loop?mt%c.dur:Math.min(mt,c.dur);rg.value=Math.round(tc/c.dur*1000);},100);
 // カメラ: キャラのまわりを回る。画面の上半分をドラッグで回す
 let yaw=.9,pit=.22,dragX=null;const cv=document.getElementById('c');
 cv.addEventListener('pointerdown',e=>{dragX=[e.clientX,e.clientY,yaw,pit];});addEventListener('pointerup',()=>{dragX=null;});
 addEventListener('pointermove',e=>{if(!dragX)return;yaw=dragX[2]-(e.clientX-dragX[0])*.01;pit=Math.max(-.05,Math.min(.9,dragX[3]+(e.clientY-dragX[1])*.006));});
 const ctr=new THREE.Vector3();let inited=false;
 window.camRig=(dt)=>{TPS.pos.set(0,0,0);if(rot&&!dragX)yaw+=dt*.25;root.updateMatrixWorld(true);const pp=B.pelvis.getWorldPosition(new THREE.Vector3());pp.y=Math.max(.25,Math.min(.6,pp.y));
  if(!inited){ctr.copy(pp);inited=true;}else ctr.lerp(pp,1-Math.exp(-dt*4));const a=(window.HEADING||0)+yaw,D=5.6;
  const L=ctr.clone().add(new THREE.Vector3(0,.12,0));camera.position.set(L.x+Math.sin(a)*Math.cos(pit)*D,L.y+Math.sin(pit)*D,L.z+Math.cos(a)*Math.cos(pit)*D);controls.target.copy(L);camera.lookAt(L);
  const W=innerWidth,H=innerHeight,oy=Math.round(H*.21);if(camera.fov!==34){camera.fov=34;camera.updateProjectionMatrix();}if(camera.view?.offsetY!==oy||camera.view?.fullWidth!==W){camera.setViewOffset(W,H,0,oy,W,H);camera.updateProjectionMatrix();}};
 window.__mlPick=pick;render();setTimeout(()=>pick('idle'),200);}
"""
inj=inj.replace('__FIX__',json.dumps(FIX,ensure_ascii=False))
a="__padTo();frame();"
assert s.count(a)==1
s=s.replace(a,inj+a)
import re
s=re.sub(r"<title>[^<]*</title>","<title>モーション一覧</title>",s,count=1)
open('dist/review-motions.html','w').write(s);print('ok')
# 今回直したものだけのページ（2026-11-28 Shuji「一覧じゃなくて、今回直したものだけをピックアップして見せて、これは今後も」）。
# 回ごとに RECENT を書きかえる
RECENT=['cb_c_hg']
c=s.replace("const list=MOTIONS.filter(m=>m.id!=='pad')","const list=MOTIONS.filter(m=>__RECENT__.includes(m.id))".replace('__RECENT__',json.dumps(RECENT)),1)
c=c.replace("setTimeout(()=>pick('idle'),200);}","setTimeout(()=>pick(__F__),200);}".replace('__F__',json.dumps(RECENT[0])),1)
c=c.replace('<div class="k">モーション一覧</div>','<div class="k">今回直したモーション</div>',1)
c=re.sub(r"<title>[^<]*</title>","<title>今回直したモーション</title>",c,count=1)
open('dist/review-changes.html','w').write(c);print('ok changes')

