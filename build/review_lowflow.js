// 低い壁の見比べ用の流れ（review_bar.js の WALLFLOW と同じ呼び口）。ゲームのソースは変えない
// 流れ: 低い壁（z=4.2）へ張り付く → 端へ → 敵（確かめ用に角の先へ動かす）をタップして構える → hold 秒 → 下げる → くり返す
window.WALLFLOW=(()=>{
 const ID=91,SX=195,SY=640;let on=false,run=0;
 const ev=(t,x,y)=>canvas.dispatchEvent(new PointerEvent(t,{pointerId:ID,bubbles:true,clientX:x,clientY:y,pointerType:'touch',isPrimary:true}));
 const wait=ms=>new Promise(r=>setTimeout(r,ms));
 const until=async(f,ms)=>{const t0=performance.now();while(performance.now()-t0<ms){if(f())return true;await wait(50);}return false;};
 const sdir=w=>{const y=__camC.yaw;const f=[-Math.sin(y),-Math.cos(y)],r=[-f[1],f[0]];return[w[0]*r[0]+w[1]*r[1],-(w[0]*f[0]+w[1]*f[1])];};
 let down=false;
 const stick=w=>{const d=sdir(w),l=Math.hypot(d[0],d[1])||1;if(!down){ev('pointerdown',SX,SY);down=true;}ev('pointermove',SX+d[0]/l*35,SY+d[1]/l*35);};
 const lift=()=>{if(down){ev('pointerup',SX,SY);down=false;}};
 const tap=async(x,y)=>{const o={pointerId:ID+1,bubbles:true,clientX:x,clientY:y,pointerType:'touch',isPrimary:false};canvas.dispatchEvent(new PointerEvent('pointerdown',o));await wait(60);canvas.dispatchEvent(new PointerEvent('pointerup',o));};
 const push=async(w,f,ms)=>{const t0=performance.now();while(on&&performance.now()-t0<ms){if(f())return true;stick(w);await wait(120);}return f();};
 const setSt=st=>{if(PAD.st!==st){const b=document.querySelector(`[data-st=${st}]`);b&&b.onpointerdown();}};
 const setup=async o=>{const my=run;
  PAD.md='low';PAD.firing=false;lift();setSt(o.st);await wait(200);
  THUMB.dbg.equip(o.wk);await wait(300);
  const e=TPS.enemies[4];e.g.position.set(1.5,0,7);/* 確かめ用: 敵を角の先へ */
  window.__tp=1;TPS.pos.set(-1.2,0,3.0);await wait(900);if(my!==run)return false;
  await push([0,1],()=>CW.on,12000);
  await push([1,0],()=>CW.end,15000);
  await wait(400);lift();await wait(1200);return my===run;};
 const seen=()=>{const s=THUMB.dbg.scr(4);return s&&s[0]>20&&s[0]<innerWidth-20&&s[1]>70&&s[1]<innerHeight-120?s:null;};
 const once=async o=>{const my=run;
  if(!await until(()=>!!seen(),6000))return;
  const s=seen();if(s)await tap(s[0],s[1]);
  await until(()=>window.CA&&CA.on&&PAD.band==='caim',8000);
  await wait((o.hold||6)*1000);if(my!==run)return;
  while(on&&my===run&&holdUntil>performance.now())await wait(200);
  if(my!==run)return;
  PAD.md='low';PAD.firing=false;await until(()=>!CA.on,6000);await wait(1200);};
 let cur=null,holdUntil=0;
 const loop=async o=>{const my=run;
  const need=!cur||cur.st!==o.st||cur.wk!==o.wk||!(window.CW&&CW.on);
  if(need){if(!await setup(o))return;cur={st:o.st,wk:o.wk};}
  else if(window.CA&&CA.on){PAD.md='low';PAD.firing=false;await until(()=>!CA.on,6000);await wait(600);}
  while(on&&my===run){await once(o);await wait(300);}};
 let last=null;
 const start=o=>{last=o||{};run++;on=true;loop(last);};
 const again=()=>{if(last)start(last);};
 const stop=()=>{run++;on=false;lift();};
 addEventListener('pointerdown',e=>{if(on&&e.pointerId!==ID&&e.pointerId!==ID+1&&!(e.target.closest&&e.target.closest('.pb')))stop();},true);
 const holdAim=sec=>{holdUntil=performance.now()+sec*1000;};
 return{start,again,stop,holdAim,get on(){return on}};
})();
