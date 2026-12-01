// 壁際の流れの見本（見比べページ用。ゲームのソースは変えない）
// 2026-11-30 Shuji「直す価値があるのなら全て直して。ただし1発で直すのではなく修正案をいくつか用意してそれをプレビューで見せて」
// 流れ: 壁の端でのぞいた所まで用意する（1 回だけ）→ 左の敵（7,4）をタップして角で構える → 構えたまま → 銃を下げて端へ戻る → くり返す
//   2026-12-01 Shuji「端で覗くから初めて。ボタン切り替わったらモーションも切り替わるようにして」
//   案のボタンを押しても 端でのぞいた所からやり直すだけ（壁へ歩く所からはやり直さない）。構えている途中に押したら その場で構え直す
// 指の操作はゲームと同じ pointer の知らせで出す（スティック＝触った所が中心）
// 使い方: WALLFLOW.start({st:'stand',wk:'rf',hold:5}) / WALLFLOW.again() 案を変えたとき / WALLFLOW.stop()。画面を自分で触ると止まる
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
 // 用意: 壁の前へ → 張り付く → 端でのぞく → 指を離す（ここまでは 姿勢・武器を変えたときだけやり直す）
 const setup=async o=>{const my=run;
  PAD.md='low';PAD.firing=false;lift();setSt(o.st);await wait(200);
  THUMB.dbg.equip(o.wk);await wait(300);/* 姿勢を変えると武器が外れることがあるので、姿勢のあとに必ず持たせる */
  // 壁（x=3.03〜3.38, z=3〜11）の手前の端のすぐ横に立たせてから張り付く（横歩きの時間を省いて すぐ端でのぞける）
  window.__tp=1;TPS.pos.set(2.6,0,3.5);await wait(900);if(my!==run)return false;
  await push([1,0],walled,12000);
  await push([0,-1],peekOK,20000);/* 端までのぞけなくても 先へ進む（遅い環境で時間切れになることがある） */
  await wait(600);lift();await wait(1500);return my===run;};
 // 1 回分: 端でのぞいた所から → 的をタップして角で構える → 構えたまま hold 秒 → 下げて端へ戻る
 // 的が画面の中に見えるか（画面の外だとタップしても当たらない）
 const seen=()=>{const s=THUMB.dbg.scr(4);return s&&s[0]>20&&s[0]<innerWidth-20&&s[1]>70&&s[1]<innerHeight-120?s:null;};
 const once=async o=>{const my=run;
  // 的が見えるまで待ってからタップする（のぞき終わるまでは画面の外）
  if(!await until(()=>!!seen(),6000))return;
  const s=seen();if(s)await tap(s[0],s[1]);
  await until(()=>CA.on&&PAD.band==='caim',8000);if(o.onAim)o.onAim();
  if(o.fire){/* 構えて 2.5 秒おいてから レティクルをタップして撃ち、倒れるまでくり返す */
   await wait(2500);
   for(let k=0;k<6&&on&&my===run;k++){
    if(TPS.enemies[4].down>0)break;
    const r=THUMB.dbg.retXY();if(!r)break;
    await tap(r[0],r[1]);await wait(1200);}}
  await wait((o.hold||5)*1000);if(my!==run)return;
  // 案を押した直後は 構えたまま見られるように待つ（holdAim）
  while(on&&my===run&&holdUntil>performance.now())await wait(200);
  if(my!==run)return;
  // 銃を下げる → 端でのぞいた所へ戻る（壁から離れない）
  PAD.md='low';PAD.firing=false;await until(()=>!CA.on,6000);
  if(my!==run)return;await push([0,-1],peekOK,6000);lift();await wait(800);};
 let cur=null;/* いまの姿勢・武器（変わったときだけ用意からやり直す） */
 let holdUntil=0;/* この時刻まで 構えたまま待つ（案を押したとき） */
 const loop=async o=>{const my=run;
  const need=!cur||cur.st!==o.st||cur.wk!==o.wk||!walled();
  if(need){if(!await setup(o))return;cur={st:o.st,wk:o.wk};}
  else{/* 構えている途中なら いったん下げて 端でのぞいた所へ戻してから また構える */
   if(window.CA&&CA.on){PAD.md='low';PAD.firing=false;await until(()=>!CA.on,6000);await push([0,-1],peekOK,6000);lift();await wait(600);}}
  while(on&&my===run){await once(o);await wait(300);}};/* 始め直したら 前のくり返しは抜ける */
 let last=null;
 const start=o=>{last=o||{};run++;on=true;loop(last);};
 const again=()=>{if(last)start(last);};/* 案を変えたとき: 端でのぞいた所から構え直す（壁へ歩く所からはやり直さない） */
 const stop=()=>{run++;on=false;lift();};
 // 画面を自分で触ったら止める（案の切り替えボタン .pb は除く）
 addEventListener('pointerdown',e=>{if(on&&e.pointerId!==ID&&e.pointerId!==ID+1&&!(e.target.closest&&e.target.closest('.pb')))stop();},true);
 const holdAim=sec=>{holdUntil=performance.now()+sec*1000;};
 return{start,again,stop,holdAim,get on(){return on}};
})();
