// 壁際の流れの見本（見比べページ用。ゲームのソースは変えない）
// 2026-11-30 Shuji「直す価値があるのなら全て直して。ただし1発で直すのではなく修正案をいくつか用意してそれをプレビューで見せて」
// 流れ: 長い壁の前へ移る → 右へ倒して張り付く → 手前へ倒して端でのぞく → 指を離す → 左の敵（7,4）をタップして角で構える → 構えたまま → 銃を下げて壁へ戻る → くり返す
// 指の操作はゲームと同じ pointer の知らせで出す（スティック＝触った所が中心）
// 使い方: WALLFLOW.start({st:'stand',wk:'rf',hold:5}) / WALLFLOW.stop()。画面を自分で触ると止まる
window.WALLFLOW=(()=>{
 const ID=91,SX=195,SY=640;let on=false,run=0;
 const ev=(t,x,y)=>canvas.dispatchEvent(new PointerEvent(t,{pointerId:ID,bubbles:true,clientX:x,clientY:y,pointerType:'touch',isPrimary:true}));
 const wait=ms=>new Promise(r=>setTimeout(r,ms));
 const until=async(f,ms)=>{const t0=performance.now();while(performance.now()-t0<ms){if(f())return true;await wait(50);}return false;};
 // 世界の向き w=[x,z] へ進むとき、いまの画面でスティックをどちらへ倒すか
 const sdir=w=>{const y=__camC.yaw;const f=[-Math.sin(y),-Math.cos(y)],r=[-f[1],f[0]];return[w[0]*r[0]+w[1]*r[1],-(w[0]*f[0]+w[1]*f[1])];};
 let down=false;
 const stick=w=>{const d=sdir(w),l=Math.hypot(d[0],d[1])||1;if(!down){ev('pointerdown',SX,SY);down=true;}ev('pointermove',SX+d[0]/l*35,SY+d[1]/l*35);};
 const lift=()=>{if(down){ev('pointerup',SX,SY);down=false;}};
 const tap=async(x,y)=>{const o={pointerId:ID+1,bubbles:true,clientX:x,clientY:y,pointerType:'touch',isPrimary:false};canvas.dispatchEvent(new PointerEvent('pointerdown',o));await wait(60);canvas.dispatchEvent(new PointerEvent('pointerup',o));};
 // 条件がそろうまで同じ向きへ倒し続ける
 const push=async(w,f,ms)=>{const t0=performance.now();while(on&&performance.now()-t0<ms){if(f())return true;stick(w);await wait(120);}return f();};
 const walled=()=>!!((window.COV&&COV.on)||(window.CW&&CW.on));
 const peekOK=()=>(COV.on?COV.peek:CW.ep)>.8;
 const setSt=st=>{if(PAD.st!==st){const b=document.querySelector(`[data-st=${st}]`);b&&b.onpointerdown();}};
 // 1 回分: 壁の前へ → 張り付く → 端でのぞく → 指を離す → 的をタップして角で構える → 構えたまま hold 秒 → 下げて壁へ戻る → 壁から離れる
 const once=async o=>{const my=run;
  PAD.md='low';PAD.firing=false;lift();setSt(o.st);if(THUMB.dbg.wk!==o.wk)THUMB.dbg.equip(o.wk);
  window.__tp=1;TPS.pos.set(2.4,0,5.0);await wait(900);if(my!==run)return;
  if(!await push([1,0],walled,8000))return;
  if(!await push([0,-1],peekOK,12000))return;
  await wait(600);lift();await wait(1500);if(my!==run)return;
  const s=THUMB.dbg.scr(4);if(s)await tap(s[0],s[1]);
  await until(()=>CA.on&&PAD.band==='caim',8000);if(o.onAim)o.onAim();
  if(o.fire){/* 構えて 2.5 秒おいてから レティクルをタップして撃ち、倒れるまでくり返す */
   await wait(2500);
   for(let k=0;k<6&&on&&my===run;k++){
    if(TPS.enemies[4].down>0)break;
    const r=THUMB.dbg.retXY();if(!r)break;
    await tap(r[0],r[1]);await wait(1200);}}
  await wait((o.hold||5)*1000);if(my!==run)return;
  PAD.md='low';PAD.firing=false;await wait(3000);if(my!==run)return;
  await push([-1,0],()=>!walled()&&!CA.on,5000);lift();await wait(800);};
 const loop=async o=>{const my=run;while(on&&my===run){await once(o);await wait(300);}};/* 始め直したら 前のくり返しは抜ける */
 const start=o=>{run++;on=true;loop(o||{});};
 const stop=()=>{run++;on=false;lift();};
 // 画面を自分で触ったら止める（案の切り替えボタン .pb は除く）
 addEventListener('pointerdown',e=>{if(on&&e.pointerId!==ID&&e.pointerId!==ID+1&&!(e.target.closest&&e.target.closest('.pb')))stop();},true);
 return{start,stop,get on(){return on}};
})();
