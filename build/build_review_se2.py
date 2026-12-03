# SE 選び直しページ第2弾（2026-12-03 Shuji「いろんなサイトから集め直して。現状のは据え置きで、一緒にして改めて決定する」）
# assets/se-candidates/meta.json（第1弾の111音）＋ assets/se/selected.json（現行採用）＋ assets/se-candidates2/meta2.json（再探索84音）
# → dist/review-se2.html。音は snd/（第1弾）と snd2/（再探索）の相対参照。各スロットに「音なし」も選べる
import json,os
meta=json.load(open('assets/se-candidates/meta.json'))
sel=json.load(open('assets/se/selected.json'))
meta2=json.load(open('assets/se-candidates2/meta2.json'))
H=['''<!doctype html><html lang="ja"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>SE 選び直し（第2弾）</title>
<style>
:root{color-scheme:dark}
body{margin:0;background:#15181f;color:#e9ebef;font-family:-apple-system,"Hiragino Sans",sans-serif;padding:12px 14px calc(70px + env(safe-area-inset-bottom))}
h1{font-size:17px;margin:8px 0 2px}
p.l{color:#9aa1ad;font-size:11.5px;margin:2px 0 12px;line-height:1.7}
h2{font-size:14px;margin:20px 0 6px;color:#f0b23a;border-bottom:1px solid #333a46;padding-bottom:4px}
.slot{background:#1c2029;border:1px solid #2a303c;border-radius:12px;padding:10px 12px;margin:10px 0}
.slot .nm{font-weight:700;font-size:13.5px}
.slot .ds{color:#9aa1ad;font-size:11.5px;margin:2px 0 6px}
.sec{font-size:10.5px;color:#7d87ff;margin:7px 0 0;letter-spacing:.08em}
.sec.new{color:#6fc48a}
.c{display:flex;align-items:center;gap:8px;padding:5px 0;border-top:1px dashed #2a303c}
.c button{flex:0 0 auto;width:40px;height:30px;border-radius:8px;border:1px solid #4a5260;background:#262c38;color:#fff;font-size:13px}
.c button.playing{background:#f0b23a;color:#1a1300;border-color:#f0b23a}
.c label{flex:1;font-size:12px;line-height:1.35}
.c small{color:#808996;display:block;font-size:10.5px}
.c .cur{color:#f0b23a;font-weight:700;font-size:10.5px}
.c input{width:18px;height:18px;accent-color:#f0b23a}
#out{position:fixed;left:10px;right:10px;bottom:10px;z-index:5}
#out button{width:100%;padding:10px;border-radius:12px;border:1px solid #f0b23a;background:#f0b23a;color:#1a1300;font-weight:700;font-size:14px}
#outT{display:none;width:100%;box-sizing:border-box;height:130px;margin-top:6px;background:#10131a;color:#cfe0c0;border:1px solid #4a5260;border-radius:10px;font-size:11px}
</style></head><body>
<h1>SE 選び直し（第1弾＋再探索）</h1>
<p class="l">★が今ゲームに入っている音。▶で聴き比べて、スロットごとに1つ（または「なし」）に印 → 下の「選びを書き出す」の文字を送ってください。<br>
今回探した所: soundjay / quicksounds / bigsoundbank 追加検索 / opengameart 追加検索（前回: kenney / opengameart / mixkit / bigsoundbank）。<br>
探せなかった所: freesound・pixabay（API キー＝無料登録が必要）/ zapsplat（ログイン必須）/ sonniss（1 パック数十 GB 配布）/ soundbible（検索一覧が機能せず）。<br>
quicksounds は投稿型のため、ゲームからの転載とみられる題名は除外。「切り出し」は長回しの実録から単発を切ったもの（合成ではない）。長さが場面に合わない 44 件は自動で外した。<br>※第1弾ページは一部の音（ogg 形式）が iPhone では再生できていなかったはずなので、今回は全部 wav/mp3 に変換してある。</p>''']
for g in meta:
    H.append(f'<h2>{g["group"]}</h2>')
    for s in g['slots']:
        sid=s['id'];cur=sel.get(sid,{})
        H.append(f'<div class="slot" data-id="{sid}"><div class="nm">{s["desc"]}</div><div class="ds">スロット: {sid}</div>')
        H.append('<div class="sec">第1弾の候補</div>')
        for i,c in enumerate(s['cands']):
            star='<span class="cur">★いま使用中</span>' if cur.get('from')==c['file'] else ''
            H.append(f'''<div class="c"><button data-f="snd/{c["file"].replace(".ogg",".wav")}">▶</button>
<label>旧{i+1}: {c["label"]} {star}<small>{c["src"]} / {c["lic"]} / {c["dur"]}秒</small></label>
<input type="radio" name="r_{sid}" value="o{i+1}"{" checked" if cur.get("from")==c["file"] else ""}></div>''')
        news=meta2.get(sid,[])
        if news:
            H.append('<div class="sec new">再探索の候補</div>')
            for i,c in enumerate(news):
                H.append(f'''<div class="c"><button data-f="snd2/{c["file"].replace(".ogg",".wav")}">▶</button>
<label>新{i+1}: {c["label"]}<small>{c["src"]} / {c["lic"]} / {c["dur"]}秒</small></label>
<input type="radio" name="r_{sid}" value="n{i+1}"></div>''')
        H.append(f'''<div class="c"><button disabled style="opacity:.3">－</button>
<label>音なし（この場面では鳴らさない）{'<span class="cur">★いま音なし</span>' if not cur.get('use') else ''}</label>
<input type="radio" name="r_{sid}" value="none"{" checked" if not cur.get("use") else ""}></div></div>''')
H.append('''<div id="out"><button id="dump">選びを書き出す</button><textarea id="outT" readonly></textarea></div>
<script>
let cur=null,curBtn=null;
document.querySelectorAll('.c button[data-f]').forEach(b=>{b.addEventListener('click',()=>{
 if(cur){cur.pause();curBtn.classList.remove('playing');if(curBtn===b){cur=null;curBtn=null;return;}}
 cur=new Audio(b.dataset.f);curBtn=b;b.classList.add('playing');
 cur.play().catch(()=>{});cur.onended=()=>{b.classList.remove('playing');cur=null;curBtn=null;};});});
const KEY='seSel2';
try{const sv=JSON.parse(localStorage.getItem(KEY)||'{}');
 for(const k in sv){const r=document.querySelector(`[name="r_${k}"][value="${sv[k]}"]`);r&&(r.checked=true);}}catch(e){}
document.querySelectorAll('input[type=radio]').forEach(r=>r.addEventListener('change',()=>{
 try{const sv=JSON.parse(localStorage.getItem(KEY)||'{}');sv[r.name.slice(2)]=r.value;localStorage.setItem(KEY,JSON.stringify(sv));}catch(e){}}));
document.getElementById('dump').addEventListener('click',()=>{
 const t=document.getElementById('outT');const rows=[];
 document.querySelectorAll('.slot').forEach(s=>{const c=s.querySelector('input:checked');
  rows.push(s.dataset.id+'='+(c?c.value:'-'));});
 t.value=rows.join(' ');t.style.display='block';t.select();});
</script></body></html>''')
open('dist/review-se2.html','w').write('\n'.join(H))
print('ok dist/review-se2.html',os.path.getsize('dist/review-se2.html'))
