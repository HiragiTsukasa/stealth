p='src/base/disguise-v20.html';s=open(p).read()
def R(a,b,c=1):
    global s; assert s.count(a)==c,(a[:70],s.count(a)); s=s.replace(a,b)
R("['3頭身',{head:1.51,neck:.28,shoulder:1.0,footLen:.68,torso:.5,legs:.5,arms:.72,","['3頭身',{head:1.51,neck:.28,shoulder:1.0,footLen:.68,torso:.5,legs:.5,arms:.48,")
R("const v=sv||PRESETS[2][1];","const v=PRESETS[2][1];")
bend=open('src/js/bendq.js').read()
ext=open('src/js/armext.js').read()
mot=open('src/js/mot2.js').read()
extra=open('src/js/clips2.js').read() if __import__('os').path.exists('src/js/clips2.js') else ''
extra+=open('src/js/crcover.js').read()
extra+=open('src/js/npc3.js').read()+open('src/js/subdue.js').read()  # 相手役（3 頭身）と制圧モーション（2026-11-28）
extra+=open('src/js/enemyai.js').read()  # 敵の見張り（視界と警戒度。2026-12-02）
# SE（2026-12-02）: 採用音を埋め込む。iPhone Safari は ogg を復号できないので 22kHz モノの wav へ変換（assets/se/_web に控え）
def _se_data():
    import json,base64,os
    sel=json.load(open('assets/se/selected.json'))
    os.makedirs('assets/se/_web',exist_ok=True)
    out={}
    for k,v in sel.items():
        if not v.get('use'):continue
        src='assets/se/'+v['use']
        if src.endswith('.mp3'):
            raw=open(src,'rb').read();mime='audio/mpeg'
        else:
            web='assets/se/_web/'+k+'.wav'
            if not os.path.exists(web) or os.path.getmtime(web)<os.path.getmtime(src):
                import soundfile as sf,numpy as np
                d,sr=sf.read(src)
                if d.ndim>1:d=d.mean(axis=1)
                if sr==44100:d=d[::2];sr=22050
                elif sr==48000:d=d[::2];sr=24000
                sf.write(web,d,sr,subtype='PCM_16')
            raw=open(web,'rb').read();mime='audio/wav'
        out[k]='data:'+mime+';base64,'+base64.b64encode(raw).decode()
    return 'window.__SEDATA='+json.dumps(out)+';\n'
extra+=_se_data()+open('src/js/se.js').read()  # SE の土台と見張り

R("// floor grid for movement",bend+mot+extra+ext+"// floor grid for movement")
R("function motionRaw(id,t){const s=S0();","function motionRaw(id,t){const s=S0();if(M2[id]){M2[id](s,t);const op=OUTPOSE[outfitId];if(op&&(id==='idle'||id==='walk')){for(const[k,v]of Object.entries(POSES[op]))s[k]=v;}return s;}")
R("function motion(id,t){const s=motionRaw(id,t);s.py=ANKs+(s.py-ANK)*KL;s.scroll=(s.scroll||0)*KL;return s;}","function motion(id,t){const s=motionRaw(id,t);if(!s.fin){s.py=ANKs+(s.py-ANK)*KL;s.scroll=(s.scroll||0)*KL;}return s;}")
R("function S0(){return{","function S0(){return{fin:0,pxo:0,pzo:0,chq:[0,0,0],_gmL:0,")
R("B.chest.rotation.x=s.spine||0;if(!window.__noBend)bendAll(s.spine||0);","{const c=s.chq||[0,0,0];B.chest.rotation.set((s.spine||0)+c[0],c[1],c[2]);if(!window.__noBend)bendQ(B.chest.quaternion);}")
R("B.pelvis.position.y=s.py;","B.pelvis.position.set(s.pxo||0,s.py,s.pzo||0);")
R("propDirty=false;GS=","propDirty=false;FG=null;GS=")
# 上下の狙い（aimPitch、上が正）を拳銃の構えにも渡す
R("function gunPose0(s,type,r,ext){const G=GUN[type];const ex=-s.lean-G.kick*r,ey=-s.pry;","function gunPose0(s,type,r,ext){const G=GUN[type];const ex=-s.lean-G.kick*r-(s.aimPitch||0),ey=-s.pry;")
# 姿勢の補間: 関節の角度は「最短の回り方」で混ぜる（オイラー角の数字をそのまま混ぜると、+178° と -178° の間などで腕が1回転するような遠回りになる）
R("function blendS(a,b,w){const o={};for(const k in b){const va=a[k],vb=b[k];if(typeof vb==='string'||vb==null||va==null||typeof va==='string')o[k]=vb;else o[k]=Array.isArray(vb)?vb.map((x,i)=>va[i]+(x-va[i])*w):va+(vb-va)*w;}return o;}",
  "const QJ=new Set(['armL','armR','foreL','foreR','handL','handR','neck','head','thighL','thighR','shinL','shinR','footL','footR','chq']);const _bqa=new THREE.Quaternion(),_bqb=new THREE.Quaternion(),_beu=new THREE.Euler();\nfunction blendS(a,b,w){const o={};for(const k in b){const va=a[k],vb=b[k];if(typeof vb==='string'||vb==null||va==null||typeof va==='string')o[k]=vb;else if(QJ.has(k)&&Array.isArray(vb)&&vb.length===3&&va.length===3){_bqa.setFromEuler(_beu.set(va[0],va[1],va[2]));_bqb.setFromEuler(_beu.set(vb[0],vb[1],vb[2]));_bqa.slerp(_bqb,w);_beu.setFromQuaternion(_bqa);o[k]=[_beu.x,_beu.y,_beu.z];}else o[k]=Array.isArray(vb)?vb.map((x,i)=>va[i]+(x-va[i])*w):va+(vb-va)*w;}return o;}")
# 腕の IK で使った肘の向きを記録（補間で腕を解き直すため。以前は carry.js で armIK を包み直していた）
R("function armIK(s,k,T,pole,qd){","function armIK(s,k,T,pole,qd){s['_pole'+k]=pole?pole.slice():null;")
R('floor.material.map.offset.y-=s.scroll*dt/(2.2/6);','floor.material.map.offset.y-=s.scroll*dt/(2.2/6);floor.material.map.offset.x+=(s.scrollX||0)*dt/(2.2/6);')
R("B.foreR.add(tray);","B.foreR.add(tray);(window.HELD=window.HELD||[]).push(tray);")
R("B.foreL.add(cb);","B.foreL.add(cb);(window.HELD=window.HELD||[]).push(cb);")
s=s.replace("if(op&&(id==='idle'||id==='walk')){","if(op&&id==='idle'){")
R("gunDt=dt;applyS(s);lastS=s;","gunDt=dt;applyS(s);lastS=s;{const tg=(curM==='idle'||curM==='job_idle')?1:0;window.HV=(window.HV??1)+(tg-(window.HV??1))*(1-Math.exp(-dt*7));for(const g of(window.HELD||[]))if(g.parent){g.scale.setScalar(Math.max(.001,window.HV));g.visible=window.HV>.01;}}")

pad=open('src/js/pad.js').read()+open('src/js/carry.js').read()+open('src/js/cover.js').read()+open('src/js/wallaim.js').read()+open('src/js/cornaim.js').read();ui=open('src/js/padui.js').read()
R("// floor grid for movement",pad+"// floor grid for movement")
R("// ---------- loop ----------",ui+"\n// ---------- loop ----------")
R("root.rotation.y=s.yaw||0;","root.rotation.y=(s.yaw||0)+(window.HEADING||0);")
R("if(c.flip)P.g.rotation.y=PI;","P.g.rotation.y=(c.flip?PI:0)+(window.HEADING||0);")
R("floor.material.map.offset.y-=s.scroll*dt/(2.2/6);floor.material.map.offset.x+=(s.scrollX||0)*dt/(2.2/6);",
  "{const a=window.HEADING||0,x0=s.scrollX||0,z0=s.scroll||0,wx=x0*Math.cos(a)+z0*Math.sin(a),wz=-x0*Math.sin(a)+z0*Math.cos(a);floor.material.map.offset.y-=wz*dt/(2.2/6);floor.material.map.offset.x+=wx*dt/(2.2/6);}")
R(" let s=motion(curM,mt);"," PAD.cur=curM;PAD.update(dt,camera,controls.target);if(curM!=='pad'){const c=CLIPS[curM];if(c&&!c.loop&&mt>c.dur+.25)selectMotion('pad');}window.padRefresh&&padRefresh();\n let s=motion(curM,mt);")
R("setHair(b.dataset.h);});frame();","setHair(b.dataset.h);});__padTo();frame();")
assert "__padTo();frame()" in s, s[-300:]
R('G.g.rotation.set(s.gunR[0],s.gunR[1],0);','G.g.rotation.set(s.gunR[0],s.gunR[1],s.gunR[2]||0);')
R("setFromEuler(new THREE.Euler(s.gunR[0],s.gunR[1],0,'YXZ'))","setFromEuler(new THREE.Euler(s.gunR[0],s.gunR[1],s.gunR[2]||0,'YXZ'))")
R("const controls=new OrbitControls(camera,canvas);","const controls=new OrbitControls(camera,canvas);controls.addEventListener('start',()=>window.__camDrag=1);controls.addEventListener('end',()=>window.__camDrag=0);")
R(" PAD.cur=curM;PAD.update(dt,camera,controls.target);"," PAD.cur=curM;PAD.update(dt,camera,controls.target);if(!document.body.classList.contains('tuning')&&!window.__hedit){/* camera follows the stance so the body stays in the open area above the controls */const ty=PAD.sst==='prone'?.2:PAD.sst==='crouch'?.46:.64;const k=1-Math.exp(-dt*3.5),dy=(ty-controls.target.y)*k;controls.target.y+=dy;camera.position.y+=dy;if(!window.__camDrag){const ph=PAD.sst==='prone'?.98:PAD.sst==='crouch'?1.22:1.36;const off=camera.position.clone().sub(controls.target);const sp=new THREE.Spherical().setFromVector3(off);sp.phi+=(ph-sp.phi)*(1-Math.exp(-dt*2.5));camera.position.copy(controls.target).add(new THREE.Vector3().setFromSpherical(sp));}const W=innerWidth,H=innerHeight;if(camera.view?.offsetY!==Math.round(H*.07)||camera.view?.fullWidth!==W){camera.setViewOffset(W,H,0,Math.round(H*.07),W,H);camera.updateProjectionMatrix();}}")
# ライフルの形（決定 2026-11-28: 案B1）。元の全長 99cm は 3 頭身のキャラ（背 約 105cm）には長すぎたので、前の握りを短くし、
# 重心より肩の側（床尾 -3cm・機関部 -4cm）を縮めて、見えている銃身を 10cm に。全長 70cm
R("""gb(RF,.038,.11,.035,polyMat,[0,-.04,.018]);gb(RF,.032,.06,.17,polyMat,[0,-.012,.115],[-.1,0,0]);gc(RF,.014,.16,steel,[0,.0,.16]);
gb(RF,.046,.065,.26,gunMat,[0,0,.33]);gb(RF,.03,.08,.035,polyMat,[0,-.068,.22],[.35,0,0]);gb(RF,.03,.13,.06,gunMat,[0,-.095,.36],[.2,0,0]);
gc(RF,.027,.3,polyMat,[0,.004,.6],8);gc(RF,.009,.2,steel,[0,.004,.85]);gc(RF,.013,.05,steel,[0,.004,.96],6);
gc(RF,.019,.12,steel,[0,.072,.36]);gc(RF,.023,.03,steel,[0,.072,.3]);gc(RF,.023,.03,steel,[0,.072,.42]);gb(RF,.012,.03,.012,steel,[0,.045,.33]);gb(RF,.012,.03,.012,steel,[0,.045,.39]);
gb(RF,.022,.008,.62,steel,[0,.037,.5]);gb(RF,.006,.02,.03,steel,[0,.022,.88]);""",
"""gb(RF,.038,.11,.035,polyMat,[0,-.04,.018]);gb(RF,.032,.06,.14,polyMat,[0,-.012,.1],[-.1,0,0]);gc(RF,.014,.13,steel,[0,.0,.145]);
gb(RF,.046,.065,.22,gunMat,[0,0,.28]);gb(RF,.03,.08,.035,polyMat,[0,-.068,.19],[.35,0,0]);gb(RF,.03,.13,.06,gunMat,[0,-.095,.306],[.2,0,0]);
gc(RF,.029,.15,polyMat,[0,.004,.455],8);gc(RF,.0105,.11,steel,[0,.004,.58]);gc(RF,.015,.07,steel,[0,.004,.66],6);
gc(RF,.019,.12,steel,[0,.072,.33]);gc(RF,.023,.03,steel,[0,.072,.27]);gc(RF,.023,.03,steel,[0,.072,.39]);gb(RF,.012,.03,.012,steel,[0,.045,.3]);gb(RF,.012,.03,.012,steel,[0,.045,.36]);
gb(RF,.022,.008,.37,steel,[0,.037,.345]);gb(RF,.006,.02,.03,steel,[0,.022,.515]);""")
# 銃口・排莢・右手・左手の位置を新しい形に合わせる。sz: 照準器をのぞく目の位置の基準（床尾からの距離。元は .23、照準器が 3cm 肩へ寄った）
R("""rf:{g:RF,P:[-.1,.5,.05],muz:[0,.004,.99],ej:[-.026,.012,.33],""","""rf:{g:RF,P:[-.1,.5,.05],muz:[0,.004,.705],ej:[-.026,.012,.28],sz:.2,""")
R("""R:{c:[-.004,-.07,.215],f:[0,-.3,1],pn:[1,0,0]},L:{c:[.004,-.032,.44],f:[-.45,0,.9],pn:[0,1,0]}}};""","""R:{c:[-.004,-.07,.185],f:[0,-.3,1],pn:[1,0,0]},L:{c:[.004,-.032,.37],f:[-.45,0,.9],pn:[0,1,0]}}};""")
# くり返すモーションの戻り目（2026-11-28）: 最後の姿勢と最初の姿勢が違うモーション（壁に入る・乗り越える・制圧など）は、戻る瞬間にポンと切り替わっていた。
# 最後の 0.5 秒（短いモーションは長さの 2 割）で、最初の姿勢へなめらかにつなぐ。小道具（人形など）は同じ間に小さくなって消え、始まりで大きくなって出る
R("function runClip(id,t,s){const c=CLIPS[id];",
"""function clipSeamW(c){return Math.min(.5,c.dur*.2);}
function clipSeam(id){const c=CLIPS[id];if(c._seam!==undefined)return c._seam;const a=runClip0(id,0,S0()),z=runClip0(id,c.dur-1e-4,S0());let m=0;
 for(const k in a){const va=a[k],vz=z[k];if(Array.isArray(va)&&Array.isArray(vz)){for(let i=0;i<va.length;i++)if(typeof va[i]==='number'&&typeof vz[i]==='number')m=Math.max(m,Math.abs(va[i]-vz[i])*(/^(t[LR]|p[LR]|gunP)$/.test(k)?5:1));}
  else if(typeof va==='number'&&typeof vz==='number'&&k!=='scroll'&&k!=='scrollX')m=Math.max(m,Math.abs(va-vz)*(/^(rx|ry|rz|py|pxo|pzo)$/.test(k)?5:1));}
 return c._seam=m>.15;}
function clipSeamK(id,t){const c=CLIPS[id];if(!c||!c.loop||id==='pad'||!clipSeam(id))return 0;const W=clipSeamW(c),tc=t%c.dur;if(tc<c.dur-W)return 0;const u=(tc-(c.dur-W))/W;return u*u*(3-2*u);}
function runClip(id,t,s){runClip0(id,t,s);const e=clipSeamK(id,t);if(e<=0)return s;const b=runClip0(id,0,S0());const o=blendS(s,b,e);
 for(const k in o){if(typeof o[k]==='string'||o[k]==null||typeof s[k]==='string'||typeof s[k]==='boolean'){if(e<.5&&k in s)o[k]=s[k];}}for(const k in s)if(!(k in o))o[k]=s[k];Object.assign(s,o);return s;}
function runClip0(id,t,s){const c=CLIPS[id];""")
R("PROPS.fade=Math.min(1,PROPS.fade+dt*4);PROPS.g.scale.setScalar(GS*(.6+.4*PROPS.fade));",
  "PROPS.fade=Math.min(1,PROPS.fade+dt*4);{const c=CLIPS[curM],e=clipSeamK(curM,mt);let sf=1;if(c&&c.loop&&c._seam&&curM!=='pad'){const tc=mt%c.dur,W=clipSeamW(c);sf=e>0?1-e:(mt>=c.dur&&tc<W?(u=>u*u*(3-2*u))(tc/W):1);}PROPS.g.scale.setScalar(Math.max(.001,GS*(.6+.4*PROPS.fade)*sf));PROPS.g.visible=sf>.01;}")
# 撃ったら弾の当たりを調べる（tps.js の TPS.onShot、2026-11-28）
R("function fire(type){const G=GUN[type];","function fire(type){window.TPS&&TPS.onShot&&TPS.onShot(type);const G=GUN[type];")
open('dist/disguise-v26.html','w').write(s);print('ok',len(s))
