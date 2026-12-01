# 壁際から角で構えるときの 銃の下へのずれ・体の左右のスライドの案（2026-11-30 Shuji「壁際から構える時に銃の座標が下にズレる / 構え中、構え終わりの辺りで体が左右にスライドされる」）
# → dist/review-cafix.html
# 分かったこと（姿勢だけ計算して比べた）
#   下へのずれ: 角で構えると 銃の構えが「胸を折りたたむ形」になり、腰から銃までの高さが 0.292→0.213 と 7.9cm 下がる（pad.js の padWeapon が caim のとき mv を idle に差し替えるため）
#   スライド  : 構え終わると 銃が壁の面を越えるまで 体を壁の端の外へ押し出す（cornaim.js の caClearance、最大 0.45m）。狙いが動くと押し出す量が増減し、体が壁に沿って左右に動く
# 案:
#   今  : 今のまま
#   案A : 上半身だけ 普段の構えと同じに（銃が 2.4cm 上がる）
#   案E : 下半身だけ 普段の構えと同じに
#   案F : 上下とも 普段の構えと同じに
#   案B : 押し出さない（銃が壁にめり込んでも 体を角の位置から動かさない）
#   案C : 案F に加えて 押し出さない
# build_pp.py のあとに実行する
print('skip: 壁際の構えの高さとスライドの案は 2026-12-01 の左肩の採用で役目を終えた（dist/のページは決める前のもの）');raise SystemExit
import re
s=open('dist/posture-proto.html').read()
def rep(a,b):
    global s
    assert s.count(a)==1,a[:50];s=s.replace(a,b)
# 案A: 角で構えるときの銃の構えを 普段の構えと同じにする
#   padWeapon は caim のとき mv を idle に差し替えるので、baseWeapon が「胸を折りたたむ枝（foldChest）」に入り
#   銃が胸の高さまで下がっていた（腰から銃まで 普段 0.292 → 角 0.213。2026-12-01 に測って分かった）
rep("const mv={cwwalk:'walk',cwturn:'turn',caturn:'turn',caim:'idle'}[o.mv]||o.mv;",
    "const mv={cwwalk:'walk',cwturn:'turn',caturn:'turn',caim:window.__caAimPose?'turn':'idle'}[o.mv]||o.mv;")
# 下半身も 普段の構えと同じにする（角専用の caLower を使わない）
rep("case 'caim':caLower(s,t,o);return;}",
    "case 'caim':if(window.__caBase){baseLower(s,t,{...o,mv:'idle'});return;}caLower(s,t,o);return;}")
# 案B: 押し出す量は 構えている間 減らさない
# 押し出さない: 銃が壁にめり込んでも 体を壁の外へずらさない（ずらす量をいつも 0 にする）
rep("const p=CA.pushE||0;if(need>0)CA.pushE=p+need*Math.min(1,dt*12);",
    "if(window.__noPush){CA.pushE=0;CA.pushT=(CA.pushT||0)+dt;return;}\n const p=CA.pushE||0;if(need>0)CA.pushE=p+need*Math.min(1,dt*12);")
flow=open('build/review_wallflow.js').read()+open('build/review_bar.js').read()
ui=r"""
setTimeout(()=>{
 const set=(up,low,np)=>{window.__caAimPose=up;window.__caBase=low;window.__noPush=np;};
 REVIEWBAR({hold:9,plans:[
  ['0','今',()=>set(false,false,false)],
  ['B','案B 押し出さない',()=>set(false,false,true)],
  ['A','案A 上半身',()=>set(true,false,false)],
  ['F','案F 上下',()=>set(true,true,false)],
  ['C','案C 上下+押さない',()=>set(true,true,true)]]});
},2000);
"""
rep("__padTo();frame();",flow+ui+"__padTo();frame();")
s=re.sub(r"<title>[^<]*</title>","<title>壁際の構えの高さとスライド</title>",s,count=1)
open('dist/review-cafix.html','w').write(s);print('ok cafix')
