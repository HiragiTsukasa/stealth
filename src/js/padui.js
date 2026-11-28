// ---------- gamepad UI ----------
{const css=`#bottom,#hint{display:none!important}
#pad{position:fixed;inset:0;pointer-events:none;z-index:5;font-family:-apple-system,"Hiragino Sans",sans-serif}
#pad .pb{pointer-events:auto;position:absolute;display:flex;flex-direction:column;align-items:center;justify-content:center;background:rgba(20,22,27,.72);border:1.5px solid #4a505c;color:#e8eaee;border-radius:16px;font-size:14px;font-weight:600;transition:background .2s,border-color .2s,opacity .25s,transform .1s;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);touch-action:none}
#pad .pb small{font-size:10px;font-weight:400;opacity:.75;margin-top:1px}
#pad .pb.on{background:#f0b23a;border-color:#f0b23a;color:#1a1300}
#pad .pb.off{opacity:.28;pointer-events:none}
#pad .pb:active{transform:scale(.94)}
#pad .grp{position:absolute;display:flex;flex-direction:column;gap:8px;pointer-events:none}
#pad .grp .pb{position:relative;width:76px;height:50px}
#pad .glab{font-size:10px;color:#8b93a1;text-align:center;margin-bottom:-3px}
#stk{pointer-events:auto;position:absolute;left:18px;bottom:calc(26px + env(safe-area-inset-bottom));width:150px;height:150px;border-radius:50%;background:rgba(255,255,255,.05);border:2px solid #4a505c;touch-action:none}
#stk i{position:absolute;left:50%;top:50%;width:60px;height:60px;margin:-30px;border-radius:50%;background:rgba(60,66,78,.9);border:2px solid #9aa2b1;transition:transform .12s}
#stk.hold i{transition:none}
#stk b{position:absolute;left:0;right:0;bottom:-20px;text-align:center;font-size:11px;color:#8b93a1;font-weight:400}
#fireB{right:18px;bottom:calc(40px + env(safe-area-inset-bottom));width:96px;height:96px;border-radius:50%!important;font-size:17px!important}
#fireB.on{background:#ff5a5a!important;border-color:#ff5a5a!important;color:#fff!important}
#aimB{right:124px;bottom:calc(84px + env(safe-area-inset-bottom));width:66px;height:66px;border-radius:50%!important}
#lowB{right:46px;bottom:calc(150px + env(safe-area-inset-bottom));width:58px;height:58px;border-radius:50%!important;font-size:12px!important}
#actB{left:50%;transform:translateX(-50%);bottom:calc(14px + env(safe-area-inset-bottom));padding:0 18px;height:40px;border-radius:20px!important;flex-direction:row!important;gap:6px;font-size:13px!important}
#actB:active{transform:translateX(-50%) scale(.94)}
#pstate{position:fixed;left:50%;transform:translateX(-50%);top:calc(96px + env(safe-area-inset-top));background:rgba(0,0,0,.55);border:1px solid #3a3d44;border-radius:18px;padding:6px 14px;font-size:13px;white-space:nowrap;pointer-events:none;transition:opacity .25s;z-index:5}
#stG{left:18px;bottom:calc(206px + env(safe-area-inset-bottom))}
#wpG{right:18px;top:calc(150px + env(safe-area-inset-top))}
#apop{position:fixed;inset:0;background:rgba(0,0,0,.5);opacity:0;pointer-events:none;transition:opacity .3s;z-index:20;display:flex;align-items:flex-end}
#apop.on{opacity:1;pointer-events:auto}
#apop .sh{width:100%;max-height:72vh;background:#1f2228;border-radius:22px 22px 0 0;padding:14px 14px calc(18px + env(safe-area-inset-bottom));transform:translateY(50px);transition:transform .35s cubic-bezier(.3,.7,.3,1);display:flex;flex-direction:column}
#apop.on .sh{transform:none}
#apop .hd{display:flex;justify-content:space-between;align-items:center;font-size:15px;font-weight:700;margin-bottom:10px}
#apop .hd span{font-size:13px;font-weight:400;color:#8b93a1;padding:6px 10px}
#apop .cts{display:flex;gap:6px;overflow-x:auto;padding-bottom:10px;scrollbar-width:none;flex:none}
#apop .cts::-webkit-scrollbar{display:none}
#apop .ct{flex:none;padding:9px 14px;border-radius:18px;background:#272b33;border:1px solid #363b45;font-size:13px;color:#ccc}
#apop .ct.on{background:#4fb3ff;color:#001526;border-color:#4fb3ff}
#apop .gd{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;overflow-y:auto;padding-bottom:4px}
#apop .gd div{min-height:62px;border-radius:14px;background:#272b33;border:1px solid #363b45;display:flex;align-items:center;justify-content:center;text-align:center;font-size:12.5px;padding:6px;color:#e8eaee;transition:background .2s}
#apop .gd div.on{background:#f0b23a;color:#1a1300;border-color:#f0b23a}`;
 const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
 const pad=document.createElement('div');pad.id='pad';pad.innerHTML=`
 <div class="grp" id="stG"><div class="glab">姿勢</div><div class="pb" data-st="stand">立ち</div><div class="pb" data-st="crouch">しゃがみ</div><div class="pb" data-st="prone">伏せ</div></div>
 <div id="stk"><i></i><b>小さく倒す＝向きを変える</b></div>
 <div class="grp" id="wpG"><div class="glab">武器</div><div class="pb" data-wp="">素手</div><div class="pb" data-wp="hg">拳銃</div><div class="pb" data-wp="rf">ライフル</div></div>
 <div class="pb" id="fireB">撃つ<small>長押し</small></div><div class="pb" id="aimB">構え</div><div class="pb" id="lowB">下げる</div>
 <div class="pb" id="actB">✦ 行動・変装</div>`;
 document.body.appendChild(pad);
 const ps=document.createElement('div');ps.id='pstate';document.body.appendChild(ps);
 const pop=document.createElement('div');pop.id='apop';pop.innerHTML='<div class="sh"><div class="hd">行動・変装<span id="apX">閉じる</span></div><div class="cts" id="apC"></div><div class="gd" id="apG"></div></div>';document.body.appendChild(pop);
 const $=q=>pad.querySelector(q);
 const STN={stand:'立ち',crouch:'しゃがみ',prone:'伏せ'},WPN={hg:'拳銃',rf:'ライフル'},MVN={stand:{idle:'',turn:'向きを変える',walk:'歩く',run:'走る',cov:'壁に張り付き',covm:'壁沿いに移動',caturn:'角へ',caim:'角で'},crouch:{idle:'',turn:'向きを変える',walk:'しゃがみ歩き',run:'しゃがみダッシュ',cwend:'壁の端',cwidle:'壁際',cwwalk:'壁沿いに移動',cwturn:'壁際で向きを変える',caturn:'角へ',caim:'角で'},prone:{idle:'',turn:'向きを変える',walk:'ほふく前進',run:'速いほふく'}};
 let lastTxt='';
 window.padRefresh=()=>{pad.querySelectorAll('[data-st]').forEach(b=>b.classList.toggle('on',b.dataset.st===PAD.st));
  pad.querySelectorAll('[data-wp]').forEach(b=>b.classList.toggle('on',(b.dataset.wp||null)===PAD.wp));
  const arm=!!PAD.wp&&!busy();['#fireB','#aimB','#lowB'].forEach(q=>$(q).classList.toggle('off',!arm));pad.querySelectorAll('[data-st],[data-wp]').forEach(b=>b.classList.toggle('off',!!busy()));
  $('#aimB').classList.toggle('on',arm&&PAD.md==='aim'&&!PAD.firing);$('#lowB').classList.toggle('on',arm&&PAD.md==='low'&&!PAD.firing);$('#fireB').classList.toggle('on',PAD.firing);
  let txt;if(curM!=='pad'){const m=MOTIONS.find(x=>x.id===curM)||CLIPS[curM];txt='行動：'+(m?m.name:curM);}
  else txt=[STN[PAD.st],MVN[PAD.sst][PAD.band],PAD.wp?WPN[PAD.wp]+(PAD.firing?'で撃つ':PAD.md==='aim'?'を構える':'を下げて'):''].filter(Boolean).join('・');
  if(txt!==lastTxt){ps.textContent=txt;lastTxt=txt;}};
 const toPad=()=>{controls.autoRotate=false;idleT=-1e9;if(window.ACT&&ACT.on)return;if(curM!=='pad')selectMotion('pad');};
 // 行動の間・担いでいる間は、姿勢・武器・構え・撃つのボタンを受け付けない（actions.js）
 const busy=()=>window.ACT&&ACT.busy();
 window.__padTo=toPad;
 pad.querySelectorAll('[data-st]').forEach(b=>b.onpointerdown=()=>{if(busy())return;PAD.st=b.dataset.st;toPad();padRefresh();});
 pad.querySelectorAll('[data-wp]').forEach(b=>b.onpointerdown=()=>{if(busy())return;PAD.wp=b.dataset.wp||null;PAD.firing=false;PAD.md='low';toPad();padRefresh();});
 $('#aimB').onpointerdown=()=>{if(busy())return;PAD.md='aim';toPad();padRefresh();};
 $('#lowB').onpointerdown=()=>{PAD.md='low';PAD.firing=false;toPad();padRefresh();};
 const fb=$('#fireB');fb.onpointerdown=e=>{if(busy())return;fb.setPointerCapture(e.pointerId);toPad();PAD.startFire();padRefresh();};
 const fu=()=>{PAD.stopFire();padRefresh();};fb.onpointerup=fu;fb.onpointercancel=fu;
 // stick
 const sk=$('#stk'),kn=sk.querySelector('i');let sid=null,cx=0,cy=0;const R=50;
 const mv=(x,y)=>{const d=Math.hypot(x,y),k=d>R?R/d:1;x*=k;y*=k;kn.style.transform=`translate(${x}px,${y}px)`;PAD.sx=x/R;PAD.sy=y/R;PAD.m=Math.hypot(x,y)/R;};
 sk.onpointerdown=e=>{sid=e.pointerId;sk.setPointerCapture(sid);sk.classList.add('hold');const r=sk.getBoundingClientRect();cx=r.left+r.width/2;cy=r.top+r.height/2;toPad();mv(e.clientX-cx,e.clientY-cy);};
 sk.onpointermove=e=>{if(e.pointerId===sid)mv(e.clientX-cx,e.clientY-cy);};
 const su=e=>{if(e.pointerId!==sid)return;sid=null;sk.classList.remove('hold');kn.style.transform='';PAD.sx=PAD.sy=PAD.m=0;};sk.onpointerup=su;sk.onpointercancel=su;
 // keyboard (PC): WASD move, shift run-less = walk, X/C/Z stance, 1/2/3 weapon, R aim, space fire
 const K={};const kupd=()=>{let x=(K.KeyD?1:0)-(K.KeyA?1:0),y=(K.KeyS?1:0)-(K.KeyW?1:0);if(!x&&!y){if(sid===null){PAD.sx=PAD.sy=PAD.m=0;}return;}const l=Math.hypot(x,y),a=K.ShiftLeft?.6:1;PAD.sx=x/l*a;PAD.sy=y/l*a;PAD.m=a;toPad();};
 addEventListener('keydown',e=>{if(e.repeat)return;K[e.code]=1;const c=e.code;
  if(c==='KeyX')pad.querySelector('[data-st=stand]').onpointerdown();if(c==='KeyC')pad.querySelector('[data-st=crouch]').onpointerdown();if(c==='KeyZ')pad.querySelector('[data-st=prone]').onpointerdown();
  if(c==='Digit1')pad.querySelector('[data-wp=""]').onpointerdown();if(c==='Digit2')pad.querySelector('[data-wp=hg]').onpointerdown();if(c==='Digit3')pad.querySelector('[data-wp=rf]').onpointerdown();
  if(c==='KeyR'){PAD.md=PAD.md==='aim'?'low':'aim';toPad();padRefresh();}if(c==='Space'){toPad();PAD.startFire();padRefresh();e.preventDefault();}kupd();});
 addEventListener('keyup',e=>{K[e.code]=0;if(e.code==='Space')fu();kupd();});
 // action / outfit popup
 const C=pop.querySelector('#apC'),G=pop.querySelector('#apG');const TABS=[...CATS,'変装'];let cur=TABS[0];
 const draw=()=>{[...C.children].forEach(x=>x.classList.toggle('on',x.textContent===cur));G.innerHTML='';
  if(cur==='変装'){OUTFITS.forEach((o,i)=>{const d=document.createElement('div');d.textContent=o.name;d.className=outfitId===o.id?'on':'';d.onclick=()=>{chips.children[i].click();draw();};G.appendChild(d);});return;}
  MOTIONS.filter(m=>m.cat===cur).forEach(m=>{const d=document.createElement('div');d.textContent=m.name;d.className=curM===m.id?'on':'';d.onclick=()=>{pop.classList.remove('on');controls.autoRotate=false;idleT=-1e9;selectMotion(m.id);padRefresh();};G.appendChild(d);});};
 TABS.forEach(t=>{const d=document.createElement('div');d.className='ct';d.textContent=t;d.onclick=()=>{cur=t;draw();};C.appendChild(d);});
 $('#actB').onclick=()=>{draw();pop.classList.add('on');};pop.querySelector('#apX').onclick=()=>pop.classList.remove('on');pop.onclick=e=>{if(e.target===pop)pop.classList.remove('on');};
 padRefresh();}
