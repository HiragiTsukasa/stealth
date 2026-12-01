# 左端（逆側）の角で構えたとき体が出すぎる問題の修正案（2026-12-01 Shuji「体が出るとかは当然直すべき問題」）
# → dist/review-caout.html
# いま: 左肩に持ち替えても、銃が壁を抜けるまで体が押し出され、体の中心が端の線の外まで出る（しゃがみ小銃で押し出し 0.37）
# 案:
#   今 : そのまま
#   案1: 体の基準を内側へ 12cm ＋ 上体の傾けを 4 倍（体は内側に残し、肩と銃だけ角の外へ倒す）
#   案2: 壁よけの余白を狭く（壁の面 2cm→0.5cm、端の外 3cm→1cm。押し出しが減る）
#   案3: 案1 ＋ 案2
# build_pp.py のあとに実行する
import re
s=open('dist/posture-proto.html').read()
def rep(a,b):
    global s
    assert s.count(a)==1,a[:60];s=s.replace(a,b)
# 案1a: 逆側だけ 構えの体の基準位置を内側へ 12cm
rep("const ce=T[0]+((CA.nat||PAD.wp==='rf')?0:CA.st==='crouch'?.36:.3)+(CA.pushE||0),cn=T[1];",
    "const ce=T[0]+((window.__oIn&&!CA.nat)?-.12:0)+((CA.nat||PAD.wp==='rf')?0:CA.st==='crouch'?.36:.3)+(CA.pushE||0),cn=T[1];")
# 案1b: 逆側だけ 上体の傾けを増やす（倍率は __oLean）
rep("const P=W.leanPS(o.st==='crouch'?W.kneelP(o.wp):W.standP(o.wp),CA.lean);",
    "const P=W.leanPS(o.st==='crouch'?W.kneelP(o.wp):W.standP(o.wp),CA.lean*((window.__oLean&&!CA.nat)?window.__oLean:1));")
# 案2: 壁よけの余白を狭く
rep("if(dn<.02){need=Math.max(need,.03-de);slack=Math.min(slack,de-.03);}",
    "{const m=window.__oMg?[.005,.01]:[.02,.03];if(dn<m[0]){need=Math.max(need,m[1]-de);slack=Math.min(slack,de-m[1]);}}")
flow=open('build/review_wallflow.js').read()+open('build/review_bar.js').read()
ui=r"""
setTimeout(()=>{
 const set=(i,l,m)=>{window.__oIn=i;window.__oLean=l;window.__oMg=m;};
 const cc=REVIEWBAR({hold:7,plans:[
  ['0','今',()=>set(0,0,0)],
  ['1','案1 傾けて内側',()=>set(1,4,0)],
  ['2','案2 余白せまく',()=>set(0,0,1)],
  ['3','案3 両方',()=>set(1,4,1)]]});
 cc.S.st='crouch';cc.go();
},2000);
"""
rep("__padTo();frame();",flow+ui+"__padTo();frame();")
s=re.sub(r"<title>[^<]*</title>","<title>左端の構えの体の出の修正案</title>",s,count=1)
open('dist/review-caout.html','w').write(s);print('ok caout')
