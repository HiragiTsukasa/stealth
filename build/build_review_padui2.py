# 操作盤の再考プレビュー（2026-12-03 Shuji「６以外を入れた場合の操作盤uiのレイアウトなどを再考して」
#  「基本的にテキストはできるだけ使わずイラストアイコンで。どうしても難しい場合はテキスト」）→ dist/review-padui2.html
# 入れるもの: 撃つ / 構え⇄下げトグル / 行動（状況でアイコンが変わる1個）/ スコープ（長押し＝息止め）/ リロード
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

# ---- 案A 重ね型: 右下に撃つ(大)、その弧の上に 構え→リロード→スコープ。行動は中央下 ----
A=BASE_TOP+BAND+f'''
<div class="stk"></div><div class="campad"></div>
{btn('fA','fire',74,'right:12px;bottom:14px','big')}
{btn('aA','aim_up',56,'right:96px;bottom:26px','')}
{btn('rA','reload',48,'right:30px;bottom:100px','')}
{btn('sA','scope',48,'right:104px;bottom:92px','dim')}
{btn('cA','act_choke',62,'left:50%;bottom:10px;transform:translateX(-50%)','act')}
'''
# ---- 案B 扇型: 右下角の撃つを中心に扇状、行動は左スティックの右上（左親指で押す）----
B=BASE_TOP+BAND+f'''
<div class="stk"></div><div class="campad short"></div>
{btn('fB','fire',80,'right:10px;bottom:10px','big')}
{btn('aB','aim_up',52,'right:100px;bottom:16px','')}
{btn('rB','reload',50,'right:84px;bottom:76px','')}
{btn('sB','scope',48,'right:22px;bottom:104px','dim')}
{btn('cB','act_carry',60,'left:150px;bottom:92px','act')}
'''
# ---- 案C 上画面側: 下はいまのまま＋中央に行動。撃つ系は上画面の右端に縦列（半透明）----
C_SCREEN=f'''
{btn('fC','fire',64,'right:10px;bottom:16px','big onscr')}
{btn('aC','aim_up',50,'right:14px;bottom:96px','onscr')}
{btn('sC','scope',44,'right:16px;bottom:162px','dim onscr')}
{btn('rC','reload',44,'right:16px;bottom:222px','onscr')}
'''
C=BASE_TOP+BAND+f'''
<div class="stk"></div><div class="campad"></div>
{btn('cC','act_door',62,'left:50%;bottom:10px;transform:translateX(-50%)','act')}
'''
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
.pose .pic svg{{height:62%}}.pose svg *{{fill:#8d96a4}}
.pose .pic.on{{border:2px solid #f0b23a;border-radius:10px;margin:3px}}.pose .pic.on svg *{{fill:#f0b23a}}
.band{{position:absolute;left:4%;right:4%;top:66px;height:64px;border-radius:14px;background:rgba(12,14,18,.55);border:1px solid rgba(255,255,255,.18);
 display:flex;align-items:center;justify-content:center;gap:34px;font-size:11px}}
.band b{{border:2.5px solid #f0b23a;border-radius:10px;padding:8px 12px;font-size:12px}}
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
#help{{position:fixed;inset:0;background:rgba(0,0,0,.72);display:none;z-index:20;padding:40px 22px;box-sizing:border-box}}
#help.on{{display:block}}
#help .sh{{background:#1c2029;border:1px solid #39404d;border-radius:14px;padding:16px 18px;font-size:12.5px;line-height:1.9;max-width:390px;margin:0 auto}}
</style></head><body>
<div id="tabs">
 <div class="t on" data-t="A">案A 重ね</div><div class="t" data-t="B">案B 扇</div><div class="t" data-t="C">案C 画面側</div>
 <div class="q" id="q">?</div>
</div>
{frame(A,'A').replace('class="ph"','class="ph on"')}
{frame(B,'B')}
{frame(C+'</div><div class="cover">','C').replace('<div class="scr"></div>','<div class="scr">'+C_SCREEN+'</div>')}
<div id="help"><div class="sh">
<b>共通</b>：赤＝撃つ（長押しで連射）。銃のシルエット＝構え⇄下げの切り替え（勝手に下がる動きは廃止）。弾倉＝リロード。照準の円＝スコープ（狙撃銃のときだけ濃くなる。スコープ中は長押しで息止め）。黄色＝行動（近くの相手・物でアイコンが変わる。タップで中身の例が巡る）。自分をタップして姿勢を変える操作は廃止し、姿勢は左上のレバーだけ。<br><br>
<b>案A 重ね</b>：右下の広いカメラ面の上に、撃つを角へ・その周りに構え/リロード/スコープ。行動は中央下。<br>
<b>案B 扇</b>:撃つを中心に右下へ扇状。カメラ面は帯の下の横長パッドに縮小。行動は左親指の上側。<br>
<b>案C 画面側</b>：撃つ系をゲーム画面の右端に半透明で縦列（下の盤は今のまま＋中央に行動）。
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
