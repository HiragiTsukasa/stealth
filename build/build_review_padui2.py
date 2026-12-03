# 操作盤の再考プレビュー（2026-12-03 Shuji「６以外を入れた場合の操作盤uiのレイアウトなどを再考して」
#  「基本的にテキストはできるだけ使わずイラストアイコンで。どうしても難しい場合はテキスト」）→ dist/review-padui2.html
# 第4ラウンド（2026-12-03 Shuji「2,3はボタンタップで切り替えループ これで幅確保してもう一度再レイアウトして
#  余白を全て無くすレベルで埋めるようにして」）:
#  姿勢レバーと武器の帯を廃止 → それぞれ1個のボタン（タップで 立ち→しゃがみ→匍匐 ／ 素手→拳銃→小銃→狙撃銃 とループ）。
#  上段は HP＋残弾＋姿勢＋武器 の1列だけにし、残りは移動面・カメラ面が端から端まで埋める（余白なし）。
# 方針（既決）: 下画面で全操作完結・上画面は見るだけ。構えボタン＝正面の敵へ自動照準、構え中はカメラ面で狙い・横はらいで隣の敵。
# 3案: 案1 上段行（ボタン一列）／案2 中央列（頻用3つ）／案3 ２ボタン。タブで切替、?で短い説明。
import os

# ---- アイコン（SVG・単色シルエット） ----
IC={
'fire':'<svg viewBox="0 0 40 40"><path d="M20 4l3.2 6.8L20 13l-3.2-2.2z"/><path d="M15 14h10v14c0 3-2.2 5-5 5s-5-2-5-5z"/><path d="M8 10l4 3M32 10l-4 3M6 18h5M34 18h-5" stroke-width="2.6" stroke-linecap="round" fill="none"/></svg>',
'aim_up':'<svg viewBox="0 0 40 40"><path d="M6 22h17v-5h6l5 3-2 5h-9v4h-6v-4H6z"/><circle cx="33" cy="12" r="2.2"/></svg>',
'aim_dn':'<svg viewBox="0 0 40 40"><path d="M10 14h6v4h8l5 8-4 3-4-6h-5v5h-6z" opacity=".55"/></svg>',
'reload':'<svg viewBox="0 0 40 40"><rect x="14" y="16" width="12" height="18" rx="2.5"/><rect x="16" y="11" width="8" height="4" rx="1.5"/><path d="M30 8a10 10 0 00-16-2" fill="none" stroke-width="3" stroke-linecap="round"/><path d="M13 2l1 5 5-1z"/></svg>',
'scope':'<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="11" fill="none" stroke-width="3"/><path d="M20 4v8M20 28v8M4 20h8M28 20h8" stroke-width="3" stroke-linecap="round"/><circle cx="20" cy="20" r="2.4"/></svg>',
'act_choke':'<svg viewBox="0 0 40 40"><circle cx="15" cy="9" r="4"/><path d="M10 15h10l6 5-3 4-5-4-1 16h-6l-1-13z"/><circle cx="29" cy="13" r="3.4" opacity=".6"/><path d="M26 17h6l1 9h-8z" opacity=".6"/></svg>',
'act_carry':'<svg viewBox="0 0 40 40"><circle cx="17" cy="13" r="4"/><path d="M12 18h10l2 18h-5l-1-12h-2l-1 12h-5z"/><path d="M8 14c6-6 18-6 26-2l-2 4c-7-3-16-3-21 1z" opacity=".65"/></svg>',
'act_door':'<svg viewBox="0 0 40 40"><rect x="10" y="6" width="16" height="28" rx="2" fill="none" stroke-width="3"/><circle cx="22" cy="21" r="2.2"/><path d="M30 14l6 4-6 4z"/></svg>',
}
def btn(id_,icon,size,style,extra=''):
    return f'<div class="bt {extra}" id="{id_}" style="width:{size}px;height:{size}px;{style}">{IC[icon]}</div>'

# 姿勢3種（ループボタンの中身。タップで巡る）
POSE=['<svg viewBox="0 0 22 46" style="height:70%"><circle cx="11" cy="5.4" r="4.6"/><path d="M7.6 11.6h6.8c1.6 0 2.6 1.2 2.8 2.8l1.2 10.6h-3l-1-8.2h-.6l.4 9.4-1 17h-3.4l-.8-14.6h-.8L7.6 43.2H4.2l-1-17 .4-9.4h-.6l-1 8.2h-3z" transform="translate(3.4 0)"/></svg>',
'<svg viewBox="0 0 44 34" style="height:58%"><circle cx="33.4" cy="6" r="4.6"/><path d="M28.6 11.2c-7 .6-13.2 5.4-15.4 12l-7.4 1.6 1 3.8 9.6-1.6c1.6-4.6 5.2-8 9.8-9l-1.2 6.8 8.6 4.6 5-1-7-4 1.6-8.6c0-2.6-2-4.8-4.6-4.6z"/></svg>',
'<svg viewBox="0 0 50 16" style="width:72%"><circle cx="44.6" cy="6.4" r="4.4"/><path d="M1.6 9.2l12-2.6 8.4 1 10.4-2 7 2.4-.6 4-10.6-.6-8.8 2-10.2-.6-7.2 1z"/></svg>']
# 武器4種（素手→拳銃→小銃→狙撃銃。タップで巡る）
WPN=['<svg viewBox="0 0 40 40" style="height:62%"><rect x="7" y="16" width="19" height="15" rx="6"/><rect x="25" y="19" width="8" height="9" rx="4"/><path d="M10 17v-4a2.8 2.8 0 015.6 0v4M16.5 16v-5a2.8 2.8 0 015.6 0v5" fill="none" stroke-width="3"/></svg>',
'<svg viewBox="0 0 48 30" style="width:68%"><path d="M4 7h36v8H25l-3.6 12h-10l3.4-12H4z"/><rect x="40" y="8" width="5" height="4"/></svg>',
'<svg viewBox="0 0 58 26" style="width:80%"><path d="M2 9h40l14 2-14 3H30l-2.6 9h-8l2.4-9H14l-2 7H5l2.2-7H2z"/><rect x="20" y="5" width="12" height="4" rx="1.5"/></svg>',
'<svg viewBox="0 0 58 26" style="width:80%"><path d="M2 11h42l12 2-12 3H32l-2.4 8h-7l2.2-8H16l-1.8 6H8l2-6H2z"/><circle cx="27" cy="5.5" r="4" fill="none" stroke-width="2.6"/><path d="M19 7h4M31 7h4" stroke-width="2.6"/></svg>']

# 上段1列（余白なし・端から端まで）: HP ＋ 残弾 ＋ 姿勢ループ ＋ 武器ループ
BASE_TOP=f'''<div class="top">
 <div class="hp"><i></i></div>
 <div class="ammo" id="am">—</div>
 <div class="cyc" id="po">{POSE[0]}</div>
 <div class="cyc wp" id="wp">{WPN[0]}</div>
</div>'''

def frame(inner,label):
    return f'''<div class="ph" data-tab="{label}">
 <div class="scr"></div>
 <div class="panel">{inner}</div>
</div>'''

# ---- 案1 上段行: ボタン5個を面の上の一列に。面はその下を端から端まで ----
A=BASE_TOP+f"""
<div class="row">{btn('rA','reload',54,'position:static','')}{btn('sA','scope',54,'position:static','dim')}{btn('cA','act_choke',60,'position:static','act')}{btn('aA','aim_up',56,'position:static','')}{btn('fA','fire',60,'position:static','big')}</div>
<div class="face l" style="top:128px"></div><div class="face r" style="top:128px"></div>
"""
# ---- 案2 中央列: 頻用3つ（行動・構え・撃つ）を両面の継ぎ目の中央列に。リロード・スコープは面の上隅に小さく ----
B=BASE_TOP+f"""
<div class="face l" style="right:calc(50% + 33px)"></div><div class="face r" style="left:calc(50% + 33px)"></div>
<div class="mid" style="width:66px"></div>
{btn('cB','act_carry',56,'left:50%;top:70px;transform:translateX(-50%)','act')}
{btn('aB','aim_up',58,'left:50%;bottom:92px;transform:translateX(-50%)','')}
{btn('fB','fire',64,'left:50%;bottom:16px;transform:translateX(-50%)','big')}
{btn('rB','reload',40,'left:6px;top:64px','ghost')}
{btn('sB','scope',40,'right:6px;top:64px','dim ghost')}
"""
# ---- 案3 ２ボタン: 撃つと行動の2個だけ。面が最大（リロード＝残弾タップ、スコープ＝撃つ2回ポン） ----
C=BASE_TOP+f"""
<div class="face l" style="right:calc(50% + 45px)"></div><div class="face r" style="left:calc(50% + 45px)"></div>
<div class="mid" style="width:90px"></div>
{btn('fC','fire',84,'left:50%;bottom:102px;transform:translateX(-50%)','big')}
{btn('cC','act_door',66,'left:50%;bottom:18px;transform:translateX(-50%)','act')}
"""
# ?ヘルプのアイコン辞典（2026-12-03 Shuji「ヘルプにアイコンを追加して アイコン自体とアイコンの名前とボタンが何のアクションを指すか教えて」）
GLOSS=[
 ('big',IC['fire'],'撃つ','構えた銃を発射する。案3では押しっぱなし＝構え、離すと発射'),
 ('',IC['aim_up'],'構え（上げ）','正面の敵へ自動照準で銃を構える。もう一度押すと下げる'),
 ('',IC['aim_dn'],'構え（下げ中の表示）','構えている間はこの見た目になり、押すと銃を下ろす'),
 ('',IC['reload'],'リロード','弾倉を交換して弾を込め直す（残弾0のときは自動でも入る）'),
 ('dim',IC['scope'],'スコープ','狙撃銃のスコープを覗く。長押し＝息を止めてブレを消す'),
 ('act',IC['act_choke'],'行動（絞める）','背後の敵を絞め落とす。行動ボタンは状況で中身が変わる'),
 ('act',IC['act_carry'],'行動（担ぐ）','倒れた敵を担ぐ・降ろす・箱に隠す'),
 ('act',IC['act_door'],'行動（ドア）','ドアを開け閉め・覗く。低い壁では乗り越えに変わる'),
 ('cyc',POSE[0],'姿勢','タップするたび 立ち→しゃがみ→匍匐 と切り替わる'),
 ('cyc wp',WPN[1],'武器','タップするたび 素手→拳銃→小銃→狙撃銃 と切り替わる'),
]
GL=''.join(f"""<div class='gr'><div class='gi {c}'>{ic}</div><b>{nm}</b><span>{ds}</span></div>""" for c,ic,nm,ds in GLOSS)
GL+="<div class='gr'><div class='gi am'><span class='ammo' style='position:static'>8</span></div><b>残弾</b><span>いまの武器の残り弾数。案3ではタップするとリロード</span></div>"

H=f'''<!doctype html><html lang="ja"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>操作盤の再考（3案）</title>
<style>
:root{{color-scheme:dark}}
body{{margin:0;background:#101217;color:#e9ebef;font-family:-apple-system,"Hiragino Sans",sans-serif}}
#tabs{{position:fixed;left:0;right:0;top:calc(8px + env(safe-area-inset-top));display:flex;gap:6px;justify-content:center;z-index:9}}
#tabs .t{{padding:7px 14px;border-radius:16px;background:rgba(16,18,23,.8);border:1.5px solid rgba(255,255,255,.25);font-size:13px;font-weight:700;color:#cfd3da}}
#tabs .t.on{{background:#f0b23a;border-color:#f0b23a;color:#1a1300}}
#tabs .q{{width:30px;height:30px;border-radius:50%;background:rgba(16,18,23,.8);border:1.5px solid rgba(255,255,255,.3);display:flex;align-items:center;justify-content:center;font-weight:700}}
.ph{{position:fixed;inset:0;display:none}}
.ph.on{{display:block}}
.scr{{position:absolute;inset:0;height:54%;background:linear-gradient(#3d434e,#2c3038)}}
.scr:after{{content:'';position:absolute;left:46%;top:38%;width:30px;height:64px;border-radius:8px;background:#14161a;opacity:.8}}
.panel{{position:absolute;left:0;right:0;top:54%;bottom:0;background:linear-gradient(#232833,#15181f);border-top:2px solid rgba(140,170,220,.35)}}
.top{{position:absolute;left:0;right:0;top:0;height:58px;display:flex;align-items:center;gap:6px;padding:0 6px;box-sizing:border-box;
 background:rgba(12,14,18,.5);border-bottom:1px solid rgba(255,255,255,.12)}}
.hp{{flex:1;height:12px;border-radius:6px;background:rgba(255,255,255,.12)}}
.hp i{{display:block;width:72%;height:100%;border-radius:6px;background:#7fc46a}}
.cyc{{width:54px;height:46px;border-radius:11px;background:rgba(18,21,28,.85);border:2px solid #f0b23a;
 display:flex;align-items:center;justify-content:center}}
.cyc svg *{{fill:#f0b23a;stroke:#f0b23a}}
.cyc.wp{{border-color:rgba(255,255,255,.45)}}.cyc.wp svg *{{fill:#dfe3ea;stroke:#dfe3ea}}
.row{{position:absolute;left:0;right:0;top:58px;height:70px;display:flex;align-items:center;justify-content:space-evenly;
 background:rgba(10,12,16,.35);border-bottom:1px solid rgba(255,255,255,.1)}}
.face{{position:absolute;top:58px;bottom:0;background:rgba(255,255,255,.035)}}
.face.l{{left:0;right:50%;box-shadow:inset -1px 0 0 rgba(255,255,255,.1)}}
.face.r{{left:50%;right:0;background:rgba(140,170,220,.05)}}
.face.l:after{{content:'';position:absolute;left:50%;top:50%;width:46px;height:46px;margin:-23px;border-radius:50%;background:rgba(255,255,255,.06);border:1.5px solid rgba(255,255,255,.14)}}
.face.r:before{{content:'';position:absolute;left:50%;top:50%;width:54%;height:2px;margin-left:-27%;background:rgba(140,170,220,.3)}}
.mid{{position:absolute;top:58px;bottom:0;left:50%;transform:translateX(-50%);background:rgba(10,12,16,.45);
 border-left:1px solid rgba(255,255,255,.1);border-right:1px solid rgba(255,255,255,.1);box-sizing:border-box}}
.bt{{position:absolute;border-radius:50%;background:rgba(18,21,28,.85);border:2px solid rgba(255,255,255,.3);
 display:flex;align-items:center;justify-content:center;box-shadow:0 3px 10px rgba(0,0,0,.45);touch-action:manipulation;flex:0 0 auto}}
.bt svg{{width:58%;height:58%}}.bt svg *{{fill:#dfe3ea;stroke:#dfe3ea}}
.bt.big{{border-color:#e05a4a;background:rgba(224,90,74,.16)}}
.bt.big svg *{{fill:#ff8a7a;stroke:#ff8a7a}}
.bt.act{{border-color:#f0b23a;background:rgba(240,178,58,.14)}}
.bt.act svg *{{fill:#f0b23a;stroke:#f0b23a}}
.bt.dim{{opacity:.42}}
.bt.ghost{{opacity:.6;background:rgba(18,21,28,.35)}}
.bt.down{{transform:scale(.9);background:rgba(240,178,58,.3)}}
.row .bt.down{{transform:scale(.9)}}
.ammo{{min-width:26px;padding:3px 7px;border-radius:9px;background:rgba(12,14,18,.7);border:1px solid rgba(255,255,255,.25);
 font-size:13px;font-weight:800;text-align:center;color:#ffd27a;flex:0 0 auto}}
.ammo:before{{content:'';display:inline-block;width:5px;height:11px;margin-right:4px;border-radius:2.5px 2.5px 1px 1px;background:#ffd27a;vertical-align:-1px}}
#help{{position:fixed;inset:0;background:rgba(0,0,0,.72);display:none;z-index:20;padding:40px 22px;box-sizing:border-box}}
#help.on{{display:block}}
#help .sh{{background:#1c2029;border:1px solid #39404d;border-radius:14px;padding:16px 18px;font-size:12.5px;line-height:1.9;max-width:390px;margin:0 auto;
 max-height:calc(100vh - 110px);overflow-y:auto;box-sizing:border-box}}
#help hr{{border:none;border-top:1px solid #39404d;margin:12px 0}}
.gt{{font-weight:800;font-size:13.5px;margin-bottom:6px;color:#f0b23a}}
.gr{{display:flex;align-items:center;gap:10px;padding:4px 0;line-height:1.5}}
.gr b{{flex:0 0 88px;font-size:12px}}
.gr span{{flex:1;font-size:11.5px;color:#aab1bd}}
.gi{{flex:0 0 40px;width:40px;height:40px;border-radius:50%;background:rgba(18,21,28,.85);border:2px solid rgba(255,255,255,.3);
 display:flex;align-items:center;justify-content:center;box-sizing:border-box}}
.gi svg{{width:58%;height:58%}}.gi svg *{{fill:#dfe3ea;stroke:#dfe3ea}}
.gi.big{{border-color:#e05a4a;background:rgba(224,90,74,.16)}}.gi.big svg *{{fill:#ff8a7a;stroke:#ff8a7a}}
.gi.act{{border-color:#f0b23a;background:rgba(240,178,58,.14)}}.gi.act svg *{{fill:#f0b23a;stroke:#f0b23a}}
.gi.dim{{opacity:.6}}
.gi.cyc{{border-radius:11px;border-color:#f0b23a}}.gi.cyc svg *{{fill:#f0b23a;stroke:#f0b23a}}
.gi.cyc.wp{{border-color:rgba(255,255,255,.45)}}.gi.cyc.wp svg *{{fill:#dfe3ea;stroke:#dfe3ea}}
.gi.am{{border:none;background:none}}
</style></head><body>
<div id="tabs">
 <div class="t on" data-t="A">案1 上段行</div><div class="t" data-t="B">案2 中央列</div><div class="t" data-t="C">案3 ２ボタン</div>
 <div class="q" id="q">?</div>
</div>
{frame(A,'A').replace('class="ph"','class="ph on"')}
{frame(B,'B')}
{frame(C,'C')}
<div id="help"><div class="sh">
<div class="gt">ボタンの意味</div>
{GL}
<hr>
<b>共通</b>：すべての操作は下画面で完結（上画面は見るだけ）。余白をなくし、上段1列（HP・残弾・姿勢・武器）以外は移動面（左）とカメラ面（右）が端から端まで。姿勢ボタン＝タップで立ち→しゃがみ→匍匐、武器ボタン＝タップで素手→拳銃→小銃→狙撃銃のループ。構えボタン＝正面の敵へ自動照準、構え中はカメラ面で狙い・横にはらうと隣の敵。黄色の数字＝残弾。<br><br>
<b>案1 上段行</b>：ボタン5個（リロード・スコープ・行動・構え・撃つ）を上段のすぐ下の一列に。面はその下の全部。<br>
<b>案2 中央列</b>：よく使う3つ（行動・構え・撃つ）を両面の継ぎ目の中央列に。リロード・スコープは面の上隅に小さく（残弾0のリロードは自動なので非常用）。<br>
<b>案3 ２ボタン</b>：撃つと行動の2個だけで面が最大。構え＝撃つを押しっぱなし（離すと発射・横にはらうと隣の敵）、スコープ＝撃つを素早く2回ポン、リロード＝残弾の数字をタップ。
</div></div>
<script>
document.querySelectorAll('#tabs .t').forEach(t=>t.addEventListener('click',()=>{{
 document.querySelectorAll('#tabs .t').forEach(x=>x.classList.toggle('on',x===t));
 document.querySelectorAll('.ph').forEach(p=>p.classList.toggle('on',p.dataset.tab===t.dataset.t));}}));
document.getElementById('q').addEventListener('click',()=>document.getElementById('help').classList.add('on'));
document.getElementById('help').addEventListener('click',e=>e.currentTarget.classList.remove('on'));
// 押した見た目
document.querySelectorAll('.bt,.cyc').forEach(b=>{{
 b.addEventListener('pointerdown',()=>b.classList.add('down'));
 b.addEventListener('pointerup',()=>b.classList.remove('down'));
 b.addEventListener('pointerleave',()=>b.classList.remove('down'));}});
// 姿勢・武器のループボタン（タブごとに独立）
const POSE=[`{POSE[0]}`,`{POSE[1]}`,`{POSE[2]}`];
const WPN=[`{WPN[0]}`,`{WPN[1]}`,`{WPN[2]}`,`{WPN[3]}`];
const AMMO=['—','8','30','5'];
document.querySelectorAll('.ph').forEach(ph=>{{
 const po=ph.querySelector('#po'),wp=ph.querySelector('#wp'),am=ph.querySelector('#am');
 let pi=0,wi=0;
 po.addEventListener('click',()=>{{pi=(pi+1)%3;po.innerHTML=POSE[pi];}});
 wp.addEventListener('click',()=>{{wi=(wi+1)%4;wp.innerHTML=WPN[wi];am.textContent=AMMO[wi];}});
}});
// 構えトグルの見た目（上げ⇄下げ）
const up=`{IC['aim_up']}`,dn=`{IC['aim_dn']}`;
['aA','aB'].forEach(id=>{{document.querySelectorAll('#'+id).forEach(el=>{{let u=true;
 el.addEventListener('click',()=>{{u=!u;el.innerHTML=u?up:dn;}});}});}});
// 行動ボタン: タップで中身の例が巡る
const ACTS=[`{IC['act_choke']}`,`{IC['act_carry']}`,`{IC['act_door']}`];
['cA','cB','cC'].forEach(id=>{{document.querySelectorAll('#'+id).forEach(el=>{{let i=0;
 el.addEventListener('click',()=>{{i=(i+1)%3;el.innerHTML=ACTS[i];}});}});}});
</script></body></html>'''
open('dist/review-padui2.html','w').write(H)
print('ok dist/review-padui2.html',os.path.getsize('dist/review-padui2.html'))
