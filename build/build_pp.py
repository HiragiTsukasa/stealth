import re
s=open('dist/disguise-v26.html').read()
def R(a,b,c=1):
    global s; assert s.count(a)==c,(a[:70],s.count(a)); s=s.replace(a,b)
R("</head>","<style>#actB,#info,#apop{display:none!important}#pstate{top:calc(56px + env(safe-area-inset-top))!important}</style></head>")
R('<div class="ttl">変装モデル試作</div>','<div class="ttl">基本姿勢プロト（TPS）</div>')
R('<div class="sub">コードのみで生成・外部素材なし</div>','<div class="sub">姿勢・移動・武器・構え</div>')
s=re.sub(r"<title>[^<]*</title>","<title>基本姿勢プロト</title>",s,count=1)
R("gunDt=dt;applyS(s);lastS=s;","gunDt=dt;applyS(s);if(window.TPS)TPS.post(s,dt);lastS=s;")
R("{const a=window.HEADING||0,x0=s.scrollX||0,z0=s.scroll||0,wx=","if(!window.TPS){const a=window.HEADING||0,x0=s.scrollX||0,z0=s.scroll||0,wx=")
# no walking while the gun is up: the stick only turns the body toward the aim direction
R("setHair(b.dataset.h);});__padTo();frame();","setHair(b.dataset.h);});"+open('src/js/tps.js').read()+"\n__padTo();frame();")
# hint text
R("if(!document.body.classList.contains('tuning')&&!window.__hedit){","if(!document.body.classList.contains('tuning')&&!window.__hedit&&!window.camRig){")
R("__padTo();frame();",open('src/js/cammodes.js').read()+"\n__padTo();frame();")
# 行動（絞める・投げる・担ぐ・隠す・ドア・乗り越える）と自動エイム
R("__padTo();frame();",open('src/js/actions.js').read()+"\n"+open('src/js/autoaim.js').read()+"\n"+open('src/js/ads_vm.js').read()+"\n"+open('src/js/thumb.js').read()+"\nwindow.__seEnv=()=>[curM,mt];__padTo();frame();")  # thumb.js: 親指 1 本の操作（2026-11-30）。ads_vm.js: 手に持つ銃（照準器付き）と のぞいたときの手
R("applyS(s);if(window.TPS)TPS.post(s,dt);lastS=s;","applyS(s);if(window.TPS)TPS.post(s,dt);lastS=s;window.lastS=s;if(window.camRig)camRig(dt);")
R("controls.update();renderer.render(scene,camera);requestAnimationFrame(frame);}","if(!window.camRig)controls.update();renderer.render(scene,camera);requestAnimationFrame(frame);}")
open('dist/posture-proto.html','w').write(s);print('ok',len(s))
