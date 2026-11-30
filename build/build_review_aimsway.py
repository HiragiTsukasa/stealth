# 構え始めの体の振れ・倒したあとのカメラの案（2026-11-30 不自然なところ 6・7）→ dist/review-aimsway.html
# 6: 構え始めに 体が的から 11 度ほど振れてから戻る（下げた銃が持ち上がる途中は銃身が横を向くのに、その向きで体を直しているため）
# 7: 的を倒した直後、体はそのままで カメラだけが 14 度回る（狙う相手がいなくなって カメラの向きが体の向きに戻るため）
# 案:
#   今  : 今のまま
#   案A : 体の振れだけ直す（銃を上げ終わってからの銃身の向きで体を直す）
#   案B : 倒したあとだけ直す（倒しても 1.2 秒は 同じ向きのままカメラを置く）
#   案C : 両方
# build_pp.py のあとに実行する
import re
s=open('dist/posture-proto.html').read()
def rep(a,b):
    global s
    assert s.count(a)==1,a[:50];s=s.replace(a,b)
# 6 の案: 銃を上げ終わってから（吸い付いて 0.8 秒あと）の銃身の向きだけを使う
rep("bl=boreBl(),","bl=window.__swayFix?window.__blS(boreBl()):boreBl(),")
# 7 の案: 倒した直後の 1.2 秒は 倒した相手の向きのままカメラを置く
rep("if(AA.lock&&!TG().includes(AA.lock)){AA.lock=null;AA.wait=.35;}",
    "if(AA.lock&&!TG().includes(AA.lock)){if(window.__downKeep)AA.keep={ch:AA.lock.ch,t:1.2};AA.lock=null;AA.wait=.35;}\n   if(AA.keep){AA.keep.t-=dt;if(AA.keep.t<=0)AA.keep=null;}")
# カメラも 倒した直後は 同じ相手の向きを見る
rep("const LK=window.AA&&AA.lock&&aiming","const LK=window.AA&&(AA.lock||AA.keep)&&aiming")
rep("let pt=0;const L=window.AA&&AA.lock;","let pt=0;const L=window.AA&&(AA.lock||AA.keep);")
flow=open('build/review_wallflow.js').read()+open('build/review_bar.js').read()
ui=r"""
setTimeout(()=>{
 // 銃を上げ終わってから（吸い付いて 0.8 秒あと）の銃身の向きを 武器ごとに覚える。はじめての構えは 0
 const blW={};window.__blS=b=>{const w=PAD.wp;if((AA.t||0)>.8)blW[w]=blW[w]==null?b:blW[w]+(b-blW[w])*.1;return blW[w]==null?0:blW[w];};
 const set=(a,b)=>{window.__swayFix=a;window.__downKeep=b;};
 REVIEWBAR({hold:9,fire:true,plans:[['0','今',()=>set(false,false)],['A','案A 振れを直す',()=>set(true,false)],['B','案B 倒したあと',()=>set(false,true)],['C','案C 両方',()=>set(true,true)]]});
},2000);
"""
rep("__padTo();frame();",flow+ui+"__padTo();frame();")
s=re.sub(r"<title>[^<]*</title>","<title>構え始めと倒したあと</title>",s,count=1)
open('dist/review-aimsway.html','w').write(s);print('ok aimsway')
