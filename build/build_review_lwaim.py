# 低い壁の角で構えるときの姿勢の案（2026-12-01 Shuji「立たせる指示は誰がした？」→「案を並べて」）
# → dist/review-lwaim.html
# 案:
#   今  : 腰を上げて立ちの構えで壁の上から撃つ（版 49。私が勝手に選んだ形）
#   案B : 片膝のまま腰だけ浮かせる中腰で、壁の上から撃つ（体は低いまま）
#   旧  : 修正前（しゃがみのまま、体が端の外へ出て横から撃つ。比較用）
# build_pp.py のあとに実行する
import re
s=open('dist/posture-proto.html').read()
def rep(a,b):
    global s
    assert s.count(a)==1,a[:60];s=s.replace(a,b)
# 姿勢の切り替え（__lw: 0=今 立ち / 1=案B 中腰 / 2=旧 しゃがみのまま）
rep("const P=W.leanPS((o.st==='crouch'&&(CA.topH||9)>=1.2)?W.kneelP(o.wp):W.standP(o.wp),CA.lean);",
    "const low=(CA.topH||9)<1.2&&o.st==='crouch';const M=window.__lw||0;"
    "let base=low?(M===0?W.standP(o.wp):W.kneelP(o.wp)):(o.st==='crouch'?W.kneelP(o.wp):W.standP(o.wp));"
    "if(low&&(M===1||M===4))base={...base,h:(base.h||0)+(M===1?.2:.1)};"
    "const P=W.leanPS(base,CA.lean);")
# 旧(2) のときは「壁の上端より高い所は当たらない」「固定の足し出しなし」「押し戻し」を全部無効に（修正前の挙動）
rep("if(v.y>2.2||v.y>(CA.topH||9))continue;",
    "if(v.y>2.2||(window.__lw!==2&&v.y>(CA.topH||9)))continue;")
rep("const ce=T[0]+((CA.nat||PAD.wp==='rf'||(CA.topH||9)<1.2)?0:CA.st==='crouch'?.36:.3)+(CA.pushE||0),cn=T[1];",
    "const ce=T[0]+((CA.nat||PAD.wp==='rf'||((CA.topH||9)<1.2&&window.__lw!==2))?0:CA.st==='crouch'?.36:.3)+(CA.pushE||0),cn=T[1];")
rep("else if((CA.topH||9)<1.2&&slack>.02&&p>0)",
    "else if((CA.topH||9)<1.2&&window.__lw!==2&&slack>.02&&p>0)")
flow=open('build/review_lowflow.js').read()+open('build/review_bar.js').read()
ui=r"""
setTimeout(()=>{
 const cc=REVIEWBAR({hold:6,plans:[
  ['0','今 立つ',()=>{window.__lw=0;}],
  ['B','B 中腰',()=>{window.__lw=1;}],
  ['D','D 浅い中腰',()=>{window.__lw=4;}],
  ['C','C 片膝のまま',()=>{window.__lw=3;}],
  ['R','旧 横から',()=>{window.__lw=2;}]]});
 cc.S.st='crouch';cc.go();
},2000);
"""
rep("__padTo();frame();",flow+ui+"__padTo();frame();")
s=re.sub(r"<title>[^<]*</title>","<title>低い壁の構えの姿勢の案</title>",s,count=1)
open('dist/review-lwaim.html','w').write(s);print('ok lwaim')
