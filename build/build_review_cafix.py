# 壁際から角で構えるときの 銃の下へのずれ・体の左右のスライドの案（2026-11-30 Shuji「壁際から構える時に銃の座標が下にズレる / 構え中、構え終わりの辺りで体が左右にスライドされる」）
# → dist/review-cafix.html
# 分かったこと（姿勢だけ計算して比べた）
#   下へのずれ: 角の構えは専用の姿勢表（wallaim.js の standP）を使っていて、腰の高さが普段の構えより 5.8mm 低く、前かがみも 0.1→0.08 と浅い。銃は腰から見れば同じ高さ（腰ごと下がっている）
#   スライド  : 構え終わると 銃が壁の面を越えるまで 体を壁の端の外へ押し出す（cornaim.js の caClearance、最大 0.45m）。狙いが動くと押し出す量が増減し、体が壁に沿って左右に動く
# 案:
#   今  : 今のまま
#   案A : 下へのずれだけ直す（角の構えも 普段の構えと同じ腰の高さ・前かがみにする）
#   案B : スライドだけ直す（押し出す量を減らさない。狙いを戻しても体は壁の外のまま）
#   案D : スライドをゆっくりにする（戻す速さを 1/6 に。動いても気づきにくい）
#   案C : 下へのずれ＋スライドを止める（A+B）
# build_pp.py のあとに実行する
import re
s=open('dist/posture-proto.html').read()
def rep(a,b):
    global s
    assert s.count(a)==1,a[:50];s=s.replace(a,b)
# 案A: 角の構えの立ち姿勢を 普段の構えと同じ前かがみにし、外側の足へ体重を乗せる傾け（lean）で腰が下がるぶんを戻す
rep("function standP(wp){if(wp==='rf')return{...DEF_POSE,h:.965,lean:.08,",
    "function standP(wp){if(wp==='rf')return{...DEF_POSE,h:.965,lean:window.__caLevel?.1:.08,")
rep("const P=W.leanPS(o.st==='crouch'?W.kneelP(o.wp):W.standP(o.wp),CA.lean);solveP(s,P);",
    "const P=W.leanPS(o.st==='crouch'?W.kneelP(o.wp):W.standP(o.wp),CA.lean);if(window.__caLevel&&o.st!=='crouch')P.h=(P.h||.965)+.006;/* 傾けたぶん腰が 5.8mm 下がるのを戻す */solveP(s,P);")
# 案B: 押し出す量は 構えている間 減らさない
rep("else if(slack>.02&&p>0)CA.pushE=Math.max(0,p-Math.min(slack-.02,p)*Math.min(1,dt*3));",
    "else if(slack>.02&&p>0&&window.__slideK!==0)CA.pushE=Math.max(0,p-Math.min(slack-.02,p)*Math.min(1,dt*(window.__slideK||3)));")
flow=open('build/review_wallflow.js').read()+open('build/review_bar.js').read()
ui=r"""
setTimeout(()=>{
 const set=(lv,sk)=>{window.__caLevel=lv;window.__slideK=sk;};
 REVIEWBAR({hold:9,plans:[
  ['0','今',()=>set(false,3)],
  ['A','案A 高さ',()=>set(true,3)],
  ['B','案B 戻さない',()=>set(false,0)],
  ['D','案D ゆっくり',()=>set(false,.5)],
  ['C','案C A+B',()=>set(true,0)]]});
},2000);
"""
rep("__padTo();frame();",flow+ui+"__padTo();frame();")
s=re.sub(r"<title>[^<]*</title>","<title>壁際の構えの高さとスライド</title>",s,count=1)
open('dist/review-cafix.html','w').write(s);print('ok cafix')
