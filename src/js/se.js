// ===================== SE（効果音）（2026-12-02 Shuji「全てにseをつけて」→ 選定35音を組み込み） =====================
// 音源は build3.py が assets/se/ から window.__SEDATA に埋め込む（iPhone Safari が ogg を復号できないため wav/mp3 に変換済み）。
// 初回の指の操作で AudioContext を起こし、全部を先に復号。SE.play(名前,{pos,vol,rate})。pos 付きは距離で減衰（20m で聞こえない）。
// 鳴らし口はこのファイルの見張り（毎コマ、状態の変わり目を見て鳴らす）と、tps.js / enemyai.js からの直接呼び出し。
window.SE={on:true,n:0,log:[]};
{
 const D=window.__SEDATA||{};
 let ctx=null;const buf={};let ready=false;
 const mkCtx=()=>{if(!ctx){const AC=window.AudioContext||window.webkitAudioContext;if(AC)ctx=new AC();}return ctx;};
 const b64buf=u=>{const b=atob(u.split(',')[1]);const a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a.buffer;};
 const loadAll=()=>{if(ready||!mkCtx())return;ready=true;
  for(const k in D){try{ctx.decodeAudioData(b64buf(D[k]),b=>{buf[k]=b;},()=>{});}catch(e){}}};
 const unlock=()=>{const c=mkCtx();if(!c)return;if(c.state==='suspended')c.resume();loadAll();};
 addEventListener('pointerdown',unlock,true);addEventListener('touchstart',unlock,true);
 SE.play=(k,o={})=>{try{
  if(!SE.on||!D[k])return;const c=mkCtx();if(!c)return;
  let v=o.vol??1;
  if(o.pos){const P=window.TPS?TPS.pos:null;if(P){const d=Math.hypot(o.pos.x-P.x,o.pos.z-P.z);
   if(d>20)return;v*=Math.max(.08,1-d/20);}}
  SE.n++;SE.log.push(k);if(SE.log.length>40)SE.log.shift();
  const b=buf[k];if(!b||c.state!=='running')return;/* 起きる前のぶんは数だけ記録 */
  const s=c.createBufferSource();s.buffer=b;s.playbackRate.value=o.rate||1;
  const g=c.createGain();g.gain.value=Math.min(1.5,v);s.connect(g);g.connect(c.destination);s.start();
 }catch(e){}};
 // ---------- 見張り（状態の変わり目で鳴らす） ----------
 const st={pp:null,acc:0,sst:null,wall:false,peek:false,wk:null,md:null,rl:false,bolt:0,band:false,doors:[],mot:'pad',fired:{},t:0};
 const jit=()=>.92+Math.random()*.16;
 const env=()=>{try{return window.__seEnv?__seEnv():null;}catch(e){return null;}};
 const tick=()=>{requestAnimationFrame(tick);try{
  if(!window.TPS||!window.PAD)return;
  const P=TPS.pos,act=window.ACT&&ACT.on;
  // 足音: 進んだ距離で鳴らす（姿勢と速さで音と歩幅が変わる）
  const now=performance.now();const dt=Math.min(.2,(now-(st.t||now))/1000);st.t=now;
  if(st.pp){const d=Math.hypot(P.x-st.pp.x,P.z-st.pp.z);
   if(d<2){st.acc+=d;
    const sst=PAD.sst||PAD.st;
    const spd=dt>0?d/dt:0;/* 実時間で m/s（低い fps でも走りと誤判定しない） */
    const kind=sst==='prone'?'crawl':(sst==='crouch'?'sneak':(spd>2.0?'run':'walk'));
    const stride=kind==='crawl'?.8:kind==='sneak'?.5:kind==='run'?.85:.62;
    if(st.acc>stride&&!act){st.acc=0;SE.play(kind,{rate:jit(),vol:kind==='run'?1:.8});}}
   else st.acc=0;}
  st.pp={x:P.x,z:P.z};
  // 姿勢の切り替え
  const sst=PAD.sst||PAD.st;
  if(st.sst&&sst!==st.sst)SE.play('posture',{rate:jit(),vol:.9});
  st.sst=sst;
  // 壁に張り付く・端からのぞく
  const wall=!!((window.COV&&COV.on)||(window.CW&&CW.on));
  if(wall&&!st.wall)SE.play('wallstick',{vol:.9});
  st.wall=wall;
  const peek=((window.COV&&COV.on?COV.peek:0)||(window.CW&&CW.on?CW.ep:0))>.6;
  if(peek&&!st.peek)SE.play('peek',{vol:.8});
  st.peek=peek;
  // 武器まわり（切り替え・構え・リロード・ボルト・帯）
  const dbg=window.THUMB&&THUMB.dbg;
  if(dbg){
   if(st.wk!==null&&dbg.wk!==st.wk)SE.play('equip',{rate:jit()});
   st.wk=dbg.wk;
   if(st.md!==null&&PAD.md==='aim'&&st.md!=='aim')SE.play('ui_target',{vol:.7});
   st.md=PAD.md;
   if(dbg.reloading&&!st.rl)SE.play(dbg.wk==='hg'?'reload_hg':'reload_rf');
   st.rl=!!dbg.reloading;
   const bt=dbg.bolt||0;
   if(st.bolt-bt>1.5)SE.play('bolt');/* 撃った瞬間に 2→0 へ巻き戻るのを検知（少し遅らせて操作の山で鳴らす） */
   st.bolt=bt;
   if(dbg.band&&!st.band)SE.play('ui_move',{vol:.8});
   st.band=!!dbg.band;
  }
  // ドア（実際のちょうつがいの角度で開閉を判定。覗きの間はきしみ）
  const e2=env();const mot=e2?e2[0]:'pad';const mt=e2?e2[1]:0;
  if(window.TPS&&TPS.doors)TPS.doors.forEach((d,i)=>{
   const r=d.hinge.rotation.y-(d.ry||0);/* 置いた向きが基準。そこからの開き量で見る */
   const a=Math.abs(Math.atan2(Math.sin(r),Math.cos(r)));const p=st.doors[i];
   if(p!==undefined){
    if(a>.3&&p<=.3)SE.play(mot==='g_peek'?'door_peek':'door_open',{pos:{x:d.x,z:d.z}});
    if(a<.12&&p>=.12)SE.play('door_close',{pos:{x:d.x,z:d.z},vol:.9});}
   st.doors[i]=a;});
  // 行動のモーション（決まった時刻で鳴らす）
  if(mot!==st.mot){st.mot=mot;st.fired={};
   if(mot==='g_choke')SE.play('choke');
   if(mot==='g_lift')SE.play('carry_up');
   if(mot==='g_drop')SE.play('carry_up',{vol:.8});}
  const at=(t,k,o)=>{if(mt>=t&&!st.fired[k+t]){st.fired[k+t]=1;SE.play(k,o);}};
  if(mot==='g_throw'){at(1.9,'throw');at(2.7,'throw_land');}
  if(mot==='g_stash'){at(2.4,'hide');}
  if(mot==='g_vault'||mot==='g_vaultS'){at(.45,'vault',{vol:.9});at(1.25,'vault');}
 }catch(e){}};
 tick();
}
