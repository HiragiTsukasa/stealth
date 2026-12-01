# しゃがみ壁際〜角の挙動の修正案（2026-12-01 Shuji「では解釈の違いです。修正案をいくつか出してください」）
# → dist/review-cwfix.html
# いま(版46)の挙動: 逆側の角はライフル系だけ左肩へ持ち替え（手を銃の上で渡す演出 1.6 秒）。
#   拳銃は持ち替えず体を端の外(しゃがみ +0.36m)へ。押し出しは銃が壁を抜けるまで増えるだけ。
# 案:
#   今  : 上のまま
#   案A : ライフルも持ち替えない（常に右肩。逆側は拳銃と同じく体を端の外へ出して構える）
#   案B : 左肩への持ち替えはするが、演出なし（0.7 秒でそのまま切り替え）
#   案C : 体を端の外へ出さない（固定の足し出しをやめ、押し出しも最大 0.12m まで）
#   案D : 押し出しは構えて 0.8 秒で固定（構えている間、体は左右に動かない）
#   案E : C と同じく体は出さず、上体の傾けを 1.8 倍にして銃だけ端の外へ → 測ると効果が数 cm しかなく外した
#         （傾けの元の量が 0.08rad と小さい。小銃の埋まりをなくすには壁沿いに 0.36m 体を出す必要があり、傾けでは届かない）
# build_pp.py のあとに実行する
import re
s=open('dist/posture-proto.html').read()
def rep(a,b):
    global s
    assert s.count(a)==1,a[:60];s=s.replace(a,b)
# 案A: 逆側でも鏡写し（左肩）にしない
rep("if(o.wp==='rf'&&(o.mv==='caim'||o.mv==='caturn')&&window.CA&&CA.on&&!CA.nat)mirrorPose(s);",
    "if(o.wp==='rf'&&(o.mv==='caim'||o.mv==='caturn')&&window.CA&&CA.on&&!CA.nat&&!window.__fxA)mirrorPose(s);")
# 案A/B: 手を銃の上で渡す演出（持ち替えの振り付け）をやめる
rep("const swapNow=(window.CA&&CA.on&&!CA.nat&&PAD.wp==='rf')||(performance.now()-(PAD.swapRet||0)<2200);",
    "const swapNow=!window.__fxA&&!window.__fxB&&((window.CA&&CA.on&&!CA.nat&&PAD.wp==='rf')||(performance.now()-(PAD.swapRet||0)<2200));")
# 案A/B: 持ち替え用の長い切り替え（1.6 秒）を普段の 0.7 秒に
rep("?1.6:.7)","?(window.__fxA||window.__fxB?.7:1.6):.7)")
# 案A: ライフルも拳銃と同じく体を端の外へ / 案C: 固定の足し出しをやめる
rep("const ce=T[0]+((CA.nat||PAD.wp==='rf')?0:CA.st==='crouch'?.36:.3)+(CA.pushE||0),cn=T[1];",
    "const ce=T[0]+((CA.nat||(PAD.wp==='rf'&&!window.__fxA))?0:(window.__fxC||window.__fxE)?0:CA.st==='crouch'?.36:.3)+(CA.pushE||0),cn=T[1];")
rep("CA.lean=((CA.nat||PAD.wp==='rf')?1:-1)*T[2];",
    "CA.lean=((CA.nat||(PAD.wp==='rf'&&!window.__fxA))?1:-1)*T[2];")
# 案C: 押し出しの上限を 0.12m に / 案D: 構えて 0.8 秒たったら押し出しを増やさない（固定）
rep("const p=CA.pushE||0;if(need>0)CA.pushE=Math.min(.45,p+need*Math.min(1,dt*12));",
    "const p=CA.pushE||0;if(need>0&&!(window.__fxD&&(CA.pushT||0)>.8))CA.pushE=Math.min(window.__fxC?.12:.45,p+need*Math.min(1,dt*12));")
# 案A: 構え上げ中の「手を左右交差で銃に貼る」処理（左肩用）もやめる（右肩のままだと交差が持ち替えに見える）
rep("const raise=!cross&&window.CA&&CA.on&&!CA.nat&&l.o&&l.o.mv==='caim'&&l.o.wp==='rf';",
    "const raise=!cross&&!window.__fxA&&window.CA&&CA.on&&!CA.nat&&l.o&&l.o.mv==='caim'&&l.o.wp==='rf';")
# 案A/B: 「持ち替えが終わるまで角で構えに入らない」待ちをやめる
rep("const swp=!CA.nat&&PAD.wp==='rf'&&CA.swapT0&&performance.now()-CA.swapT0<1700;",
    "const swp=!window.__fxA&&!window.__fxB&&!CA.nat&&PAD.wp==='rf'&&CA.swapT0&&performance.now()-CA.swapT0<1700;")
# 案E: 上体の傾けを増やして銃を端の外へ（体は出さない）
rep("const P=W.leanPS(o.st==='crouch'?W.kneelP(o.wp):W.standP(o.wp),CA.lean);",
    "const P=W.leanPS(o.st==='crouch'?W.kneelP(o.wp):W.standP(o.wp),CA.lean*(window.__fxE?1.8:1));")
# 案A: 持ち替えないので「逆側は銃口を上げて持つ」もやめる
rep("const b2=blk||!CA.nat;","const b2=blk||(!CA.nat&&!window.__fxA);")
flow=open('build/review_wallflow.js').read()+open('build/review_bar.js').read()
ui=r"""
setTimeout(()=>{
 const set=f=>{window.__fxA=f==='A';window.__fxB=f==='B';window.__fxC=f==='C';window.__fxD=f==='D';window.__fxE=f==='E';};
 const cc=REVIEWBAR({hold:7,plans:[
  ['0','今',()=>set(0)],
  ['A','A 持ち替えぬ',()=>set('A')],
  ['B','B すっと',()=>set('B')],
  ['C','C 出さない',()=>set('C')],
  ['D','D 固定',()=>set('D')]]});
 cc.S.st='crouch';cc.go();
},2000);
"""
rep("__padTo();frame();",flow+ui+"__padTo();frame();")
s=re.sub(r"<title>[^<]*</title>","<title>壁際しゃがみの修正案</title>",s,count=1)
open('dist/review-cwfix.html','w').write(s);print('ok cwfix')
