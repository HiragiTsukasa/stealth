# 操作盤の再考プレビュー（2026-12-03 Shuji「６以外を入れた場合の操作盤uiのレイアウトなどを再考して」
#  「基本的にテキストはできるだけ使わずイラストアイコンで。どうしても難しい場合はテキスト」）→ dist/review-padui2.html
# 第3ラウンド（2026-12-03 Shuji「操作パネルは全てボツ 改めてレイアウトを再考して」）:
#  縁置き・面乗せ・下段バーは廃棄。今回は「使う頻度で置き場所を決める」を軸に、上段行／中央列／ボタン2個の3案。
# 方針（2026-12-03 Shuji「私は下画面ですべての操作を完結させたい」＋「移動・カメラの2面を潰さない」）:
#  上画面は見るだけ（タップ操作なし）。敵への構えは 構えボタン＝正面の敵へ自動照準、構え中はカメラ面で狙い・横にはらうと隣の敵。
# 入れるもの: 撃つ / 構え⇄下げトグル / 行動（状況でアイコンが変わる1個）/ スコープ（長押し＝息止め）/ リロード / 残弾表示
#  ＋既存: スティック・カメラ面・姿勢レバー・武器の帯・体力。自分タップの姿勢切替は廃止（ボタンではないので画面には出ない）
# 3案を上のタブで切り替え。ボタンはタップで押した見た目になり、行動ボタンはタップで中身の例（絞める→担ぐ→ドア）が巡る。
# 説明はテキストを使わず、右上の「？」を押した時だけ短文を出す。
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
'run':'', # 6 は不採用
}
def btn(id_,icon,size,style,extra=''):
    return f'<div class="bt {extra}" id="{id_}" style="width:{size}px;height:{size}px;{style}">{IC[icon]}</div>'

# 共通の盤面部品（上段・中段・下段の土台）
BASE_TOP='''<div class="hp"><i></i></div>
<div class="pose"><div class="pic on"><svg viewBox="0 0 22 46"><circle cx="11" cy="5.4" r="4.6"/><path d="M7.6 11.6h6.8c1.6 0 2.6 1.2 2.8 2.8l1.2 10.6h-3l-1-8.2h-.6l.4 9.4-1 17h-3.4l-.8-14.6h-.8L7.6 43.2H4.2l-1-17 .4-9.4h-.6l-1 8.2h-3z" transform="translate(3.4 0)"/></svg></div>
<div class="pic"><svg viewBox="0 0 44 34"><circle cx="33.4" cy="6" r="4.6"/><path d="M28.6 11.2c-7 .6-13.2 5.4-15.4 12l-7.4 1.6 1 3.8 9.6-1.6c1.6-4.6 5.2-8 9.8-9l-1.2 6.8 8.6 4.6 5-1-7-4 1.6-8.6c0-2.6-2-4.8-4.6-4.6z"/></svg></div>
<div class="pic"><svg viewBox="0 0 50 16"><circle cx="44.6" cy="6.4" r="4.4"/><path d="M1.6 9.2l12-2.6 8.4 1 10.4-2 7 2.4-.6 4-10.6-.6-8.8 2-10.2-.6-7.2 1z"/></svg></div></div>'''
BAND='<div class="band"><span style="opacity:.45">狙撃銃</span><b>素手</b><span style="opacity:.45">拳銃</span></div>'

def frame(inner,label):
    return f'''<div class="ph" data-tab="{label}">
 <div class="scr"></div>
 <div class="panel">{inner}</div>
</div>'''

# ---- 案1 上段行: ボタン5個を面の上の一列に。面は左右の全幅のまま、高さだけ譲る ----
A=BASE_TOP+BAND+f"""
<div class="face l low"></div><div class="face r low"></div>
{btn('rA','reload',46,'left:12px;top:162px','')}
{btn('sA','scope',46,'left:70px;top:162px','dim')}
{btn('cA','act_choke',56,'left:50%;top:157px;transform:translateX(-50%)','act')}
{btn('aA','aim_up',48,'right:70px;top:161px','')}
{btn('fA','fire',56,'right:10px;top:157px','big')}
<div class="ammo" style="right:12px;top:222px">8</div>
"""
# ---- 案2 中央列: よく使う3つ（行動・構え・撃つ）を両面の間の中央列に。リロード・スコープは面の上隅に小さく ----
B=BASE_TOP+BAND+f"""
<div class="face l mid"></div><div class="face r mid"></div>
{btn('cB','act_carry',50,'left:50%;bottom:146px;transform:translateX(-50%)','act')}
{btn('aB','aim_up',52,'left:50%;bottom:82px;transform:translateX(-50%)','')}
{btn('fB','fire',64,'left:50%;bottom:8px;transform:translateX(-50%)','big')}
{btn('rB','reload',38,'left:12px;top:158px','ghost')}
{btn('sB','scope',38,'right:12px;top:158px','dim ghost')}
<div class="ammo" style="right:58px;top:165px">8</div>
"""
# ---- 案3 ２ボタン: 撃つと行動の2個だけ。構え＝撃つ押しっぱなし、スコープ＝撃つ2回ポン、リロード＝残弾タップ ----
C=BASE_TOP+BAND+f"""
<div class="face l mid"></div><div class="face r mid"></div>
<div class="ammo" style="left:50%;bottom:166px;transform:translateX(-50%)">8</div>
{btn('fC','fire',76,'left:50%;bottom:78px;transform:translateX(-50%)','big')}
{btn('cC','act_door',58,'left:50%;bottom:10px;transform:translateX(-50%)','act')}
"""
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
.hp{{position:absolute;left:5%;top:29px;width:40%;height:10px;border-radius:6px;background:rgba(255,255,255,.12)}}
.hp i{{display:block;width:72%;height:100%;border-radius:6px;background:#7fc46a}}
.pose{{position:absolute;right:4%;top:10px;width:42%;height:44px;border-radius:13px;background:rgba(12,14,18,.55);border:1px solid rgba(255,255,255,.18);display:flex}}
.pose .pic{{flex:1;display:flex;align-items:center;justify-content:center}}
.pose .pic:nth-child(1) svg{{height:64%}}
.pose .pic:nth-child(2) svg{{height:56%}}
.pose .pic:nth-child(3) svg{{width:62%;height:auto}}
.pose svg *{{fill:#8d96a4}}
.pose .pic.on{{border:2px solid #f0b23a;border-radius:10px;margin:3px}}.pose .pic.on svg *{{fill:#f0b23a}}
.band{{position:absolute;left:50%;transform:translateX(-50%);top:70px;height:52px;padding:0 16px;border-radius:14px;background:rgba(12,14,18,.55);border:1px solid rgba(255,255,255,.18);
 display:flex;align-items:center;justify-content:center;gap:18px;font-size:11px}}
.band b{{border:2.5px solid #f0b23a;border-radius:10px;padding:7px 11px;font-size:12px}}
.stk{{position:absolute;left:9%;bottom:22px;width:112px;height:112px;border-radius:50%;border:2px dashed rgba(255,255,255,.17)}}
.stk:after{{content:'';position:absolute;left:50%;top:50%;width:44px;height:44px;margin:-22px;border-radius:50%;background:rgba(255,255,255,.06);border:1.5px solid rgba(255,255,255,.12)}}
.campad{{position:absolute;right:9%;bottom:22px;width:112px;height:112px;border-radius:24px;border:2px dashed rgba(140,170,220,.22)}}
.campad.short{{right:4%;bottom:150px;width:150px;height:46px;border-radius:14px}}
.bt{{position:absolute;border-radius:50%;background:rgba(18,21,28,.85);border:2px solid rgba(255,255,255,.3);
 display:flex;align-items:center;justify-content:center;box-shadow:0 3px 10px rgba(0,0,0,.45);touch-action:manipulation}}
.bt svg{{width:58%;height:58%}}.bt svg *{{fill:#dfe3ea;stroke:#dfe3ea}}
.bt.big{{border-color:#e05a4a;background:rgba(224,90,74,.16)}}
.bt.big svg *{{fill:#ff8a7a;stroke:#ff8a7a}}
.bt.act{{border-color:#f0b23a;background:rgba(240,178,58,.14)}}
.bt.act svg *{{fill:#f0b23a;stroke:#f0b23a}}
.bt.dim{{opacity:.42}}
.bt.onscr{{background:rgba(10,12,16,.4);border-color:rgba(255,255,255,.35)}}
.bt.down{{transform:scale(.9);background:rgba(240,178,58,.3)}}
.face{{position:absolute;top:150px;bottom:8px;width:calc(50% - 10px);border:2px dashed rgba(255,255,255,.14);border-radius:18px}}
.face.l{{left:6px}}
.face.r{{right:6px;border-color:rgba(140,170,220,.2)}}
.face.short{{bottom:68px}}
.face.low{{top:214px}}
.face.mid{{width:calc(50% - 50px)}}
.face.l:after{{content:'';position:absolute;left:50%;top:50%;width:44px;height:44px;margin:-22px;border-radius:50%;background:rgba(255,255,255,.05);border:1.5px solid rgba(255,255,255,.12)}}
.face.r:before{{content:'';position:absolute;left:50%;top:50%;width:52%;height:2px;margin-left:-26%;background:rgba(140,170,220,.3)}}
.bar{{position:absolute;left:0;right:0;bottom:0;height:62px;background:rgba(10,12,16,.55);border-top:1px solid rgba(255,255,255,.14)}}
.bt.edge{{border-radius:14px 0 0 14px;border-right:none}}
.bt.ghost{{opacity:.6;background:rgba(18,21,28,.35)}}
.ammo{{position:absolute;min-width:30px;padding:3px 7px;border-radius:9px;background:rgba(12,14,18,.7);border:1px solid rgba(255,255,255,.25);
 font-size:13px;font-weight:800;text-align:center;color:#ffd27a}}
.ammo:before{{content:'';display:inline-block;width:5px;height:11px;margin-right:4px;border-radius:2.5px 2.5px 1px 1px;background:#ffd27a;vertical-align:-1px}}
#help{{position:fixed;inset:0;background:rgba(0,0,0,.72);display:none;z-index:20;padding:40px 22px;box-sizing:border-box}}
#help.on{{display:block}}
#help .sh{{background:#1c2029;border:1px solid #39404d;border-radius:14px;padding:16px 18px;font-size:12.5px;line-height:1.9;max-width:390px;margin:0 auto}}
</style></head><body>
<div id="tabs">
 <div class="t on" data-t="A">案1 上段行</div><div class="t" data-t="B">案2 中央列</div><div class="t" data-t="C">案3 ２ボタン</div>
 <div class="q" id="q">?</div>
</div>
{frame(A,'A').replace('class="ph"','class="ph on"')}
{frame(B,'B')}
{frame(C,'C')}
<div id="help"><div class="sh">
<b>共通</b>：すべての操作は下画面で完結（上画面は見るだけ）。左の面＝移動、右の面＝カメラ。敵への構えは銃のボタン＝正面の敵へ自動照準、構え中はカメラ面で狙い・横にはらうと隣の敵。黄色の数字＝残弾。今回は「使う頻度で置き場所を決める」が軸。<br><br>
<b>案1 上段行</b>：ボタン5個（リロード・スコープ・行動・構え・撃つ）を面のすぐ上の一列に。面は左右の全幅のまま、高さだけ譲る。押すときは親指を少し上に伸ばす。<br>
<b>案2 中央列</b>：よく使う3つ（行動・構え・撃つ）だけを両面の間の中央列に置き、どちらの親指でも届く。めったに使わないリロード・スコープは面の上隅に小さく（残弾0のリロードは自動なので非常用）。<br>
<b>案3 ２ボタン</b>：ボタンは撃つと行動の2個だけで、面がいちばん広い。構え＝撃つを押しっぱなし（離すと発射・押したまま横にはらうと隣の敵）、スコープ＝撃つを素早く2回ポン、リロード＝残弾の数字をタップ。
</div></div>
<script>
document.querySelectorAll('#tabs .t').forEach(t=>t.addEventListener('click',()=>{{
 document.querySelectorAll('#tabs .t').forEach(x=>x.classList.toggle('on',x===t));
 document.querySelectorAll('.ph').forEach(p=>p.classList.toggle('on',p.dataset.tab===t.dataset.t));}}));
document.getElementById('q').addEventListener('click',()=>document.getElementById('help').classList.add('on'));
document.getElementById('help').addEventListener('click',e=>e.currentTarget.classList.remove('on'));
// 押した見た目
document.querySelectorAll('.bt').forEach(b=>{{
 b.addEventListener('pointerdown',()=>b.classList.add('down'));
 b.addEventListener('pointerup',()=>b.classList.remove('down'));
 b.addEventListener('pointerleave',()=>b.classList.remove('down'));}});
// 構えトグルの見た目（上げ⇄下げ）
const AIMS={{'aA':1,'aB':1,'aC':1}};
const up=`{IC['aim_up']}`,dn=`{IC['aim_dn']}`;
for(const id in AIMS){{const el=document.getElementById(id);if(!el)continue;let u=true;
 el.addEventListener('click',()=>{{u=!u;el.innerHTML=u?up:dn;}});}}
// 行動ボタン: タップで中身の例が巡る
const ACTS=[`{IC['act_choke']}`,`{IC['act_carry']}`,`{IC['act_door']}`];
['cA','cB','cC'].forEach(id=>{{const el=document.getElementById(id);if(!el)return;let i=0;
 el.addEventListener('click',()=>{{i=(i+1)%3;el.innerHTML=ACTS[i];}});}});
</script></body></html>'''
open('dist/review-padui2.html','w').write(H)
print('ok dist/review-padui2.html',os.path.getsize('dist/review-padui2.html'))
