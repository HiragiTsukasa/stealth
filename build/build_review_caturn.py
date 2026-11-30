# 角へ出る間のカメラの案（2026-11-30 不自然なところ 2: 的をタップしてから 角に着くまで カメラが止まったまま）→ dist/review-caturn.html
# 公開するゲームそのものに 案の切り替え（build/review_bar.js）と見本（build/review_wallflow.js）を足す。ゲームのソースは変えない
# 案:
#   今  : キャラが角に着くまで カメラは前の位置で止まり、着いてから 1 回だけ構えのカメラへ移る
#   案A : タップした瞬間から 構えのカメラへ 0.8 秒でなめらかに移る（止めない）
#   案B : 止めている間も キャラが動いた分だけ カメラも同じ向きへ動く（キャラに付いていく）。着いてから構えのカメラへ移る
# build_pp.py のあとに実行する
import re
s=open('dist/posture-proto.html').read()
def rep(a,b):
    global s
    assert s.count(a)==1,a[:50];s=s.replace(a,b)
rep("   if(CAI&&!C.caSet){C.caHT=","   if(window.__caNoHold)C.caSet=true;\n   if(CAI&&!C.caSet){C.caHT=")
rep("cs={p:p0,q:q0,t:0,d:.8};","cs={p:p0,q:q0,t:0,d:.8,pp:TPS.pos.clone()};")
rep("if(cs){if(!(window.__camC&&__camC.caHold))cs.t+=rdt;","if(cs){if(window.__caFollow&&cs.pp){cs.p.add(TPS.pos.clone().sub(cs.pp));cs.pp.copy(TPS.pos);}if(!(window.__camC&&__camC.caHold))cs.t+=rdt;")
flow=open('build/review_wallflow.js').read()+open('build/review_bar.js').read()
ui=r"""
setTimeout(()=>{
 const off=()=>{window.__caNoHold=false;window.__caFollow=false;};
 REVIEWBAR({hold:5,plans:[['0','今',off],['A','案A すぐ動く',()=>{off();window.__caNoHold=true;}],['B','案B 付いていく',()=>{off();window.__caFollow=true;}]]});
},2000);
"""
rep("__padTo();frame();",flow+ui+"__padTo();frame();")
s=re.sub(r"<title>[^<]*</title>","<title>角へ出る間のカメラ</title>",s,count=1)
open('dist/review-caturn.html','w').write(s);print('ok caturn')
