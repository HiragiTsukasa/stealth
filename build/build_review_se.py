# SE 候補の試聴ページ（2026-12-02 Shuji「全てにseをつけて…複数候補のプレビューを作って」「一つの音に三つぐらい候補」）
# assets/se-candidates/meta.json（build 時の台帳。スロット＝音の置き場ごとに候補3つ、出どころとライセンスと長さ付き）
# → dist/review-se.html。音は同じフォルダの snd/ 相対参照（公開時に一緒に置く）
# 選んだ候補はページ内で記録（localStorage）し、「選びを書き出す」でコピペ用の文字にする
import json,os
meta=json.load(open('assets/se-candidates/meta.json'))
H=['''<!doctype html><html lang="ja"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>SE 候補の試聴</title>
<style>
:root{color-scheme:dark}
body{margin:0;background:#15181f;color:#e9ebef;font-family:-apple-system,"Hiragino Sans",sans-serif;padding:12px 14px calc(30px + env(safe-area-inset-bottom))}
h1{font-size:17px;margin:8px 0 2px}
p.l{color:#9aa1ad;font-size:12px;margin:2px 0 12px;line-height:1.6}
h2{font-size:14px;margin:20px 0 6px;color:#f0b23a;border-bottom:1px solid #333a46;padding-bottom:4px}
.slot{background:#1c2029;border:1px solid #2a303c;border-radius:12px;padding:10px 12px;margin:10px 0}
.slot .nm{font-weight:700;font-size:13.5px}
.slot .ds{color:#9aa1ad;font-size:11.5px;margin:2px 0 8px}
.c{display:flex;align-items:center;gap:8px;padding:5px 0;border-top:1px dashed #2a303c}
.c button{flex:0 0 auto;width:40px;height:30px;border-radius:8px;border:1px solid #4a5260;background:#262c38;color:#fff;font-size:13px}
.c button.playing{background:#f0b23a;color:#1a1300;border-color:#f0b23a}
.c label{flex:1;font-size:12px;line-height:1.35}
.c small{color:#808996;display:block;font-size:10.5px}
.c input{width:18px;height:18px;accent-color:#f0b23a}
#out{position:fixed;left:10px;right:10px;bottom:10px;z-index:5}
#out button{width:100%;padding:10px;border-radius:12px;border:1px solid #f0b23a;background:#f0b23a;color:#1a1300;font-weight:700;font-size:14px}
#outT{display:none;width:100%;box-sizing:border-box;height:130px;margin-top:6px;background:#10131a;color:#cfe0c0;border:1px solid #4a5260;border-radius:10px;font-size:11px}
</style></head><body>
<h1>SE 候補の試聴（各スロット 3 候補）</h1>
<p class="l">▶で再生。良いものに印を付けて、最後に下の「選びを書き出す」を押して出た文字を送ってください。<br>
出どころ: kenney.nl（CC0）/ opengameart.org（CC0）/ mixkit.co（Mixkit Free License）/ bigsoundbank.com（自由利用可）。秒数は実測。</p>''']
for g in meta:
    H.append(f'<h2>{g["group"]}</h2>')
    for s in g['slots']:
        H.append(f'<div class="slot" data-id="{s["id"]}"><div class="nm">{s["desc"]}</div><div class="ds">スロット: {s["id"]}（目安 ～{s["max"]}秒）</div>')
        for i,c in enumerate(s['cands']):
            H.append(f'''<div class="c"><button data-f="snd/{c["file"]}">▶</button>
<label>候補{i+1}: {c["label"]}<small>{c["src"]} / {c["lic"]} / {c["dur"]}秒</small></label>
<input type="radio" name="r_{s["id"]}" value="{i+1}"></div>''')
        H.append('</div>')
H.append('''<div id="out"><button id="dump">選びを書き出す</button><textarea id="outT" readonly></textarea></div>
<script>
let cur=null,curBtn=null;
document.querySelectorAll('.c button').forEach(b=>{b.addEventListener('click',()=>{
 if(cur){cur.pause();curBtn.classList.remove('playing');if(curBtn===b){cur=null;curBtn=null;return;}}
 cur=new Audio(b.dataset.f);curBtn=b;b.classList.add('playing');
 cur.play().catch(()=>{});cur.onended=()=>{b.classList.remove('playing');cur=null;curBtn=null;};});});
const KEY='seSel';
try{const sv=JSON.parse(localStorage.getItem(KEY)||'{}');
 for(const k in sv){const r=document.querySelector(`[name="r_${k}"][value="${sv[k]}"]`);r&&(r.checked=true);}}catch(e){}
document.querySelectorAll('input[type=radio]').forEach(r=>r.addEventListener('change',()=>{
 try{const sv=JSON.parse(localStorage.getItem(KEY)||'{}');sv[r.name.slice(2)]=r.value;localStorage.setItem(KEY,JSON.stringify(sv));}catch(e){}}));
document.getElementById('dump').addEventListener('click',()=>{
 const t=document.getElementById('outT');const rows=[];
 document.querySelectorAll('.slot').forEach(s=>{const id=s.dataset.id;
  const c=s.querySelector('input:checked');rows.push(id+'='+(c?c.value:'-'));});
 t.value=rows.join(' ');t.style.display='block';t.select();});
</script></body></html>''')
open('dist/review-se.html','w').write('\n'.join(H))
print('ok dist/review-se.html',os.path.getsize('dist/review-se.html'))
