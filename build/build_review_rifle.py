# ライフルの長さ 案の比較ページ（ゲームそのものに、ライフルの形の切り替えと姿勢の自動の実演を重ねる）
# dist/posture-proto.html を読むので、build3.py → build_pp.py のあとに実行する
# どの案も「床尾（肩に当てる端）→ 右手のグリップ → 照準器」の並びと間隔は今のまま。構えたときの肩・頬・右手の位置は変わらない
s=open('dist/posture-proto.html').read()
a="__padTo();frame();"
assert s.count(a)==1
inj=r"""
{const st=document.createElement('style');st.textContent=`#rfbar{position:fixed;left:8px;right:8px;top:calc(8px + env(safe-area-inset-top));z-index:50;display:flex;flex-direction:column;gap:5px;font-family:-apple-system,"Hiragino Sans",sans-serif}
 #rfbar .row{display:grid;gap:5px}#rfbar .r5{grid-template-columns:repeat(5,1fr)}#rfbar .r3{grid-template-columns:repeat(3,1fr)}#rfbar .r2{grid-template-columns:repeat(2,1fr)}
 #rfbar .b{padding:7px 2px;border-radius:10px;background:rgba(20,22,27,.8);border:1px solid #4a505c;color:#e8eaee;font-size:11.5px;text-align:center;line-height:1.25;transition:background .2s,border-color .2s}
 #rfbar .b small{display:block;font-size:10px;opacity:.75}
 #rfbar .b.on{background:#f2a93b;border-color:#f2a93b;color:#1b1b1b}
 #rfbar .d{padding:6px 9px;border-radius:10px;background:rgba(20,22,27,.75);color:#d8dbe1;font-size:11.5px;line-height:1.5}#rfbar .d b{color:#f2a93b}
 #pstate{top:calc(232px + env(safe-area-inset-top))!important}#wpG,#stG{display:none!important}`;document.head.appendChild(st);
 const bar=document.createElement('div');bar.id='rfbar';document.body.appendChild(bar);
 const S={v:'now',pose:'auto',cam:'side'};
 // 部品: ['b',幅,高さ,奥行き,材質,位置,回転] / ['c',半径,長さ,材質,位置,分割]。z は床尾（0）から銃口へ
 const P=polyMat,G=gunMat,T=steel;
 const REAR=[['b',.038,.11,.035,P,[0,-.04,.018]],['b',.032,.06,.17,P,[0,-.012,.115],[-.1,0,0]],['c',.014,.16,T,[0,0,.16]],
  ['b',.046,.065,.26,G,[0,0,.33]],['b',.03,.08,.035,P,[0,-.068,.22],[.35,0,0]],['b',.03,.13,.06,G,[0,-.095,.36],[.2,0,0]]];
 const SCOPE=[['c',.019,.12,T,[0,.072,.36]],['c',.023,.03,T,[0,.072,.3]],['c',.023,.03,T,[0,.072,.42]],['b',.012,.03,.012,T,[0,.045,.33]],['b',.012,.03,.012,T,[0,.045,.39]]];
 const V={
  now:{name:'今のまま',parts:[...REAR,['c',.027,.3,P,[0,.004,.6],8],['c',.009,.2,T,[0,.004,.85]],['c',.013,.05,T,[0,.004,.96],6],...SCOPE,['b',.022,.008,.62,T,[0,.037,.5]],['b',.006,.02,.03,T,[0,.022,.88]]],
   muz:[0,.004,.99],L:[.004,-.032,.44],ej:[-.026,.012,.33],
   d:'<b>今のまま</b>：等身大の人が持つ長さのまま。3 頭身のキャラには長く、構えると銃口が体 1 つ分ほど前へ出る'},
  A:{name:'A カービン',parts:[...REAR,['c',.027,.22,P,[0,.004,.56],8],['c',.009,.12,T,[0,.004,.73]],['c',.013,.05,T,[0,.004,.8],6],...SCOPE,['b',.022,.008,.5,T,[0,.037,.44]],['b',.006,.02,.03,T,[0,.022,.645]]],
   muz:[0,.004,.83],L:[.004,-.032,.44],ej:[-.026,.012,.33],
   d:'<b>案A カービン</b>：手前（床尾・グリップ・弾倉・照準器）は今のまま、前の握り（ハンドガード）と銃身だけ短く。いちばん見慣れた形のまま 2 割ほど短い'},
  B:{name:'B 短銃身',parts:[...REAR,['c',.029,.16,P,[0,.004,.53],8],['c',.009,.04,T,[0,.004,.63]],['c',.015,.07,T,[0,.004,.675],6],...SCOPE,['b',.022,.008,.42,T,[0,.037,.40]],['b',.006,.02,.03,T,[0,.022,.595]]],
   muz:[0,.004,.715],L:[.004,-.032,.44],ej:[-.026,.012,.33],
   d:'<b>案B 短銃身</b>：前の握りをさらに短く、銃身はほぼ握りの中に。先に太めの消炎器。特殊部隊の近接用の短いライフルの形で、3 割ほど短い'},
  C:{name:'C ブルパップ',parts:[['b',.04,.12,.03,P,[0,-.035,.015]],['b',.05,.075,.40,P,[0,-.005,.2]],['b',.046,.03,.26,G,[0,.022,.27]],
    ['b',.03,.08,.035,P,[0,-.068,.22],[.35,0,0]],['b',.008,.005,.07,T,[0,-.046,.25]],['b',.03,.12,.055,G,[0,-.1,.1],[.2,0,0]],
    ['b',.044,.06,.14,P,[0,-.002,.47]],['c',.009,.06,T,[0,.004,.57]],['c',.013,.05,T,[0,.004,.62],6],...SCOPE,['b',.022,.008,.40,T,[0,.041,.34]]],
   muz:[0,.004,.645],L:[.004,-.032,.46],ej:[-.026,.012,.12],
   d:'<b>案C ブルパップ</b>：弾倉と機関部をグリップより後ろ（床尾の中）へ移した形。構えたときの肩・頬・右手の位置は同じで、前へ出る部分がいちばん短い（約 35% 短い）'},
  D:{name:'D 全体を 8 割',parts:null,sc:.8,
   d:'<b>案D 全体を 8 割</b>：形はそのまま、ライフル全体を 8 割の大きさに。グリップや照準器も小さくなるので、手と頬の位置が少し体に寄る'}};
 V.D.parts=V.now.parts;V.D.muz=V.now.muz;V.D.L=V.now.L;V.D.ej=V.now.ej;
 const build=k=>{const v=V[k];for(const m of RF.children.slice()){const i=gunList.indexOf(m);if(i<0)continue;/* 銃の部品だけ外す（マズルフラッシュなどはそのまま） */RF.remove(m);gunList.splice(i,1);m.geometry.dispose();}
  for(const p of v.parts){if(p[0]==='b')gb(RF,p[1],p[2],p[3],p[4],p[5],p[6]);else gc(RF,p[1],p[2],p[3],p[4],p[5]||20);}
  GUN.rf.muz=v.muz.slice();GUN.rf.L.c=v.L.slice();GUN.rf.ej=v.ej.slice();PT.gun=PROP.gun=v.sc||1;propDirty=true;/* 大きさは部品の入れ替えと同時に（なめらかに変えると、変わる間と直後の数秒、手がグリップから離れた） */};
 // キャラの背の高さ（銃を除く）
 const charH=()=>{root.updateMatrixWorld(true);const bx=new THREE.Box3();root.traverse(o=>{if(!o.isMesh)return;let p=o;while(p){if(p===RF||p===HG)return;p=p.parent;}o.geometry.computeBoundingBox();bx.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld));});return bx.max.y-bx.min.y;};
 const mk=(cls,items,key)=>{const r=document.createElement('div');r.className='row '+cls;items.forEach(([v,n])=>{const d=document.createElement('div');d.className='b';d.innerHTML=n;d.dataset.k=key;d.dataset.v=v;d.onclick=()=>{S[key]=v;if(key==='pose'){pt=0;}apply(key);};r.appendChild(d);});bar.appendChild(r);};
 const lenOf=k=>Math.round(V[k].muz[2]*(V[k].sc||1)*100);
 mk('r5',Object.keys(V).map(k=>[k,V[k].name.replace(' ','<br>')+'<small>'+lenOf(k)+'cm</small>']),'v');
 mk('r5',[['auto','自動で<br>順に'],['sl','立ち<br>下げ'],['sa','立ち<br>構え'],['cl','しゃがみ<br>下げ'],['ca','しゃがみ<br>構え']],'pose');
 mk('r2',[['side','カメラ：横から'],['game','カメラ：ゲームと同じ']],'cam');
 const desc=document.createElement('div');desc.className='d';bar.appendChild(desc);
 let H0=0;
 const apply=(key)=>{bar.querySelectorAll('.b').forEach(d=>d.classList.toggle('on',S[d.dataset.k]===d.dataset.v));if(key==='v'||!key)build(S.v);
  const r=Math.round(lenOf(S.v)/100/(H0||1)*100)/100;
  desc.innerHTML=V[S.v].d+'<br>全長 '+lenOf(S.v)+'cm（キャラの背の '+r+' 倍）。'+(S.pose==='auto'?'自動で 立ち下げ → 立ち構え → しゃがみ下げ → しゃがみ構え をくり返します。':'')+'スティックで歩いて見ることもできます';};
 // ライフルを持って、開けた所に立つ
 PAD.wp='rf';PAD.md='low';PAD.st='stand';TPS.pos.set(0,0,0);PAD.H=PAD.C=PAD.Y=PAD.tgt=Math.PI;
 const POSES={sl:['stand','low'],sa:['stand','aim'],cl:['crouch','low'],ca:['crouch','aim']},ORDER=['sl','sa','cl','ca'];
 let pt=0;setInterval(()=>{pt+=.05;const k=S.pose==='auto'?ORDER[Math.floor(pt/3.5)%4]:S.pose;const[st,md]=POSES[k];
  if(PAD.st!==st){PAD.st=st;padRefresh();}if(PAD.md!==md&&!PAD.firing){PAD.md=md;padRefresh();}},50);
 // 横から（キャラの右横・少し前から、胸の高さを見る）
 const base=window.camRig;window.camRig=(dt)=>{base(dt);if(S.cam!=='side')return;const P=TPS.pos,y=PAD.Y,f=[Math.sin(y),Math.cos(y)],r=[-f[1],f[0]];const cr=PAD.st==='crouch';
  const pos=new THREE.Vector3(P.x+r[0]*2.3+f[0]*.9,cr?.75:1.0,P.z+r[1]*2.3+f[1]*.9),look=new THREE.Vector3(P.x+f[0]*.35,cr?.45:.62,P.z+f[1]*.35);camera.position.copy(pos);controls.target.copy(look);camera.lookAt(look);};
 window.__rfS=S;window.__rfV=V;window.__rfApply=apply;setTimeout(()=>{build('now');H0=charH();apply();},300);}
"""
s=s.replace(a,inj+a)
import re
s=re.sub(r"<title>[^<]*</title>","<title>ライフルの長さ 案の比較</title>",s,count=1)
open('dist/review-rifle.html','w').write(s);print('ok')
