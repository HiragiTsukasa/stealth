// ===================== 親指 1 本の操作（2026-11-30 Shuji「装備帯と共に実装して」→「全部まとめて入れる」） =====================
// 試作ページで決めたものを全部まとめてゲームに入れた（docs/SPEC.md 7-12 の 6・8・10・11 の 2・12 の B・13・16・17）。ボタンは出さない
//  - 触った所がスティック（少し倒す＝歩く、大きく倒す＝走る）。カメラは自動で後ろへ回る
//  - 自分をタップ＝姿勢を 立ち → しゃがみ → 伏せ → 立ち… と順に（担いでいるときは降ろす）
//  - 押し込み: 敵の背後＝絞める、正面＝投げる、ドア＝開ける、担いで木箱へ＝隠す。段・壁は今までの押し込み（立って段へ＝乗り越える、しゃがんで・高い壁＝張り付く）。倒れた敵へ押し込む＝通り過ぎる
//  - タップ: 倒れた敵＝担ぐ、ドア（取っ手の側）＝覗く。遠くからタップしても何もしない。関われるものは範囲に入ると淡く点滅
//  - ドアを覗くと、もう一度タップするまで少し開けたまま、自動でゆっくり左右を見る。覗いている間 指はスティック: 上へ倒す＝そのまま開けて入る、下へ倒す・タップ＝やめる
//  - 撃ち方: 敵をタップ＝構える（レティクル）、レティクルをタップ＝撃つ。狙撃銃はレティクルのダブルタップ＝スコープ（十字だけ。ドラッグ＝照準、タップ＝撃つ、指を 0.2 秒止める＝息止め（ゲージ）、離すとすぐ撃つ、下へはらう＝やめる）
//  - 揺れ: 立ち 1・しゃがみ 0.55・伏せ 0.28、歩いたあとは 1.35 倍まで（1 秒で戻る）。弾: 拳銃 8・小銃 30・狙撃銃 5、尽きたらリロードの動き
//  - 装備帯: 自分を上下にすばやくはらう（0.25 秒以内に 40px 以上）＝帯（体と同じ大きさ、縦のカルーセル、時間 1/4）。帯を上下にはらって回し、大きな枠をタップ＝装備、帯の外をタップ＝閉じる。担いでいる間は出さない
//  - カメラ: 最短の向きでなめらかに追う。構えている間は狙っている敵の方を向く。下げても止まっている間は 1.2 秒 構えのカメラのまま
// 確かめ用・比較用のページ（tests/mk.sh・build_review_*.py）は window.__classic=1 で前の操作（ボタン・固定スティック）のまま
setTimeout(()=>{if(window.__classic||location.hash==='#classic')return;
const V=THREE.Vector3,D=__ACTdbg,ssm=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x);},wr=a=>Math.atan2(Math.sin(a),Math.cos(a));
// ---------- 見た目 ----------
{const st=document.createElement('style');st.textContent=`
 #stG,#wpG,#fireB,#aimB,#lowB,#actB,#ctx,#stk,#pstate,#aaov{display:none!important}
 #fst{position:fixed;z-index:20;left:0;top:0;width:110px;height:110px;margin:-55px;border-radius:50%;border:2px solid rgba(255,255,255,.35);background:rgba(255,255,255,.06);opacity:0;transition:opacity .15s;pointer-events:none}
 #fst.on{opacity:1}#fst i{position:absolute;left:50%;top:50%;width:46px;height:46px;margin:-23px;border-radius:50%;background:rgba(255,255,255,.28);border:2px solid rgba(255,255,255,.6)}
 #ret{position:fixed;z-index:14;left:0;top:0;pointer-events:none;opacity:0;transition:opacity .15s}
 #ret .d{position:absolute;width:6px;height:6px;border-radius:50%;background:#ff4d4d;transform:translate(-50%,-50%);box-shadow:0 0 2px #000}
 .am{position:absolute;display:flex;gap:3px;transform:translateX(-50%)}.am i{width:4px;height:4px;border-radius:50%;background:rgba(255,255,255,.9);box-shadow:0 0 2px #000}.am i.e{background:rgba(255,255,255,.2)}
 #scp{position:fixed;inset:0;z-index:15;pointer-events:none;opacity:0}
 #scp .ring{position:absolute;left:50%;top:50%;width:min(86vw,62vh);height:min(86vw,62vh);transform:translate(-50%,-50%);border-radius:50%;box-shadow:0 0 0 200vmax rgba(0,0,0,.96),inset 0 0 18px 6px rgba(0,0,0,.85)}
 #scp .h,#scp .v{position:absolute;left:50%;top:50%;background:rgba(0,0,0,.85)}#scp .h{width:min(86vw,62vh);height:1.5px;transform:translate(-50%,-50%)}#scp .v{height:min(86vw,62vh);width:1.5px;transform:translate(-50%,-50%)}
 #scp .g{position:absolute;left:50%;top:calc(50% + min(43vw,31vh) + 14px);width:min(50vw,36vh);height:5px;transform:translateX(-50%);border-radius:3px;background:rgba(255,255,255,.18);overflow:hidden}
 #scp .g b{position:absolute;left:0;top:0;bottom:0;background:#8fd0ff;border-radius:3px}#scp .g.low b{background:#ff7a5a}
 #scp .am{left:50%;top:calc(50% + min(43vw,31vh) + 26px)}
 #scp .s{position:absolute;inset:0;display:none}/* 全画面のスコープ（黒い丸）は使わない（狙撃銃も 手に持っている銃のスコープをのぞく） */
 #scp[data-w=hg] .g,#scp[data-w=rf] .g,#scp[data-w=sr] .g{top:auto;bottom:calc(84px + env(safe-area-inset-bottom))}#scp[data-w=hg] .am,#scp[data-w=rf] .am,#scp[data-w=sr] .am{top:auto;bottom:calc(70px + env(safe-area-inset-bottom))}/* 拳銃・小銃でのぞく間は ゲージと弾を画面の下へ（銃に重ねない） */
 #band{position:fixed;z-index:24;left:0;top:0;overflow:hidden;border-radius:14px;transform:translate(-50%,-50%) scale(.92);opacity:0;pointer-events:none;transition:opacity .18s,transform .18s;font-family:-apple-system,"Hiragino Sans",sans-serif;touch-action:none}
 #band.on{opacity:1;transform:translate(-50%,-50%) scale(1);pointer-events:auto}
 #band .bg{position:absolute;inset:0;border-radius:14px;background:rgba(12,14,18,.55);border:1px solid rgba(255,255,255,.18)}
 #band .it{position:absolute;left:50%;top:50%;display:flex;flex-direction:column;align-items:center;justify-content:center;border-radius:10px;color:#e9ebef;transform-origin:center}
 #band .it svg{width:62%;height:62%}#band .it span{font-size:11px;font-weight:700;margin-top:2px;white-space:nowrap}
 #band .fr{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);border:2.5px solid #f0b23a;border-radius:12px;box-shadow:0 0 0 1px rgba(0,0,0,.4),0 0 14px rgba(240,178,58,.35);pointer-events:none}
 #fst svg{position:absolute;inset:-6px;width:calc(100% + 12px);height:calc(100% + 12px);transform:rotate(-90deg);pointer-events:none}`;document.head.appendChild(st);}
const sp=w=>{camera.updateMatrixWorld();/* 画面の位置は 今のカメラで（描くときに更新される 1 コマ前の向きのままだと、カメラが動いている間 照準の輪が敵から遅れてずれた） */const v=w.clone().project(camera);return v.z>1?null:[(v.x*.5+.5)*innerWidth,(-v.y*.5+.5)*innerHeight];};
const dpt=(pts,x,y)=>{let m=1e9;for(const w of pts){const q=sp(w);if(q)m=Math.min(m,Math.hypot(q[0]-x,q[1]-y));}return m;};
const selfD=(x,y)=>dpt([B.head.getWorldPosition(new V()),B.chest.getWorldPosition(new V()),B.pelvis.getWorldPosition(new V())],x,y);
const est=e=>e.st||(e.down?'down':'stand');
const standE=()=>TPS.enemies.filter(e=>est(e)==='stand'&&e.g.visible!==false);
const enemyAt=(x,y)=>{let best=null,bd=64;for(const e of standE()){e.g.updateMatrixWorld(true);const d=dpt([e.head,e.ch,e.pel,e.kL,e.kR].map(o=>o.getWorldPosition(new V())),x,y);if(d<bd){bd=d;best=e;}}return best?[best,bd]:null;};
const yawTo=e=>Math.atan2(e.g.position.x-TPS.pos.x,e.g.position.z-TPS.pos.z);
const fw=()=>[Math.sin(PAD.Y),Math.cos(PAD.Y)];
const facing=(x,z,k=.3)=>{const dx=x-TPS.pos.x,dz=z-TPS.pos.z,d=Math.hypot(dx,dz)||1,f=fw();return(dx*f[0]+dz*f[1])/d>k;};
const isUI=t=>t&&t.closest&&t.closest('#band,#mpop,.pb,#pop,#eaiOver');/* #eaiOver: やられ画面（enemyai.js）はゲームの指の操作にしない */
const TH=window.THUMB={};
// ---------- 触った所がスティック ----------
const fst=document.createElement('div');fst.id='fst';fst.innerHTML='<i></i>';document.body.appendChild(fst);const kn=fst.querySelector('i');
const RS=50;let F=null,SR=0,needUp=false;
// 壁の端でのぞいたまま指を離したら、のぞいたまま止める（2026-11-30 Shuji「壁張り付き壁際覗き中に敵に照準合わせたい時があるからカメラすぐ戻るのではなく、ドラッグされたっきりにして」）。
// 指を離した時の倒し方を覚えて、指を離している間もそのまま倒しておく。敵をタップすると角で構える。もう一度 指で倒して動かす（14px 以上）とやめる
let latch=null;const wallPeek=()=>(window.COV&&COV.on&&COV.peek>.5)||(window.CW&&CW.on&&CW.end&&CW.ep>.5);
const mv=(x,y)=>{const d=Math.hypot(x,y),k=d>RS?RS/d:1;x*=k;y*=k;kn.style.transform=`translate(${x}px,${y}px)`;const r=Math.hypot(x,y)/RS;
 SR=r;const m=r<.1?r*2:.5+.5*Math.min(1,(r-.1)/.75);const u=r>1e-6?m/r:0;PAD.sx=x/RS*u;PAD.sy=y/RS*u;PAD.m=m;};
// ---------- 武器・構える・撃つ ----------
const W={'':{n:'素手'},hg:{n:'拳銃',wp:'hg',mag:8,e0:4,e1:1.5,rl:'reload_hg'},rf:{n:'小銃',wp:'rf',mag:30,e0:2.5,e1:.6,rl:'reload_rf'},sr:{n:'狙撃銃',wp:'rf',mag:5,e0:3.5,e1:1.2,rl:'reload_rf'}};
let WK='';const ammo={hg:8,rf:30,sr:5};let reloading=false,TGT=null,lowT0=null;
const equip=k=>{WK=k;const b=document.querySelector(`[data-wp="${k?W[k].wp:''}"]`);b&&b.onpointerdown();};
const aimed=()=>PAD.md==='aim'||PAD.firing;
const lockOn=e=>{const lk=()=>{if(!aimed()||!e)return;AA.base=yawTo(e);if(AA.lock!==e){AA.lock=e;AA.t=0;}AA.lost=0;};lk();setTimeout(lk,200);setTimeout(lk,450);};
const raise=e=>{if(!PAD.wp||ACT.on||ACT.carry||reloading)return;clearTimeout(lowT0);TGT=e;if(!aimed()){PAD.md='aim';__padTo();padRefresh();}lockOn(e);};
const lower=()=>{clearTimeout(lowT0);if(aimed()){PAD.md='low';PAD.firing=false;__padTo();padRefresh();}};
const lowerIn=s=>{clearTimeout(lowT0);lowT0=setTimeout(()=>{if(!PAD.firing&&!SC.on&&!(window.CA&&CA.on))lower();},s*1000);};/* 壁の端で構えている（角で構える）間は自動で下げない（2026-11-30 Shuji「壁際で銃構えても自動解除される」）。やめるのは指で倒して動かす */
const shot=()=>{if(!PAD.wp||!aimed())return;PAD.firing=false;PAD.startFire();padRefresh();setTimeout(()=>{PAD.stopFire();padRefresh();},250);};
let mvK=0;const postK=()=>PAD.sst==='prone'?.28:PAD.sst==='crouch'?.55:1;const swayK=()=>postK()*(1+.35*mvK);
const errDeg=()=>{const o=W[WK];if(!o||!o.mag)return 3;return o.e1*swayK();};/* 構え続けると誤差が縮む演出はやめた（2026-11-30 Shuji「とりあえずリング、収束演出を削除」）。はじめから一番小さい誤差 */
// レティクル（誤差の円＋赤い点＋残りの弾）
const ret=document.createElement('div');ret.id='ret';ret.innerHTML='<div class="d"></div><div class="am"></div>';document.body.appendChild(ret);/* 照準の輪はやめた（2026-11-30 Shuji「とりあえずリング、収束演出を削除。レティクルのみ」）。赤い点だけ */const rd=ret.querySelector('.d'),ram=ret.querySelector('.am');
const ammoDots=el=>{const o=W[WK];if(!o||!o.mag)return;const n=o.mag,a=ammo[WK];let h='';if(n<=10){for(let i=0;i<n;i++)h+=`<i class="${i<a?'':'e'}"></i>`;}else{const f=Math.round(a/n*10);for(let i=0;i<10;i++)h+=`<i class="${i<f?'':'e'}"></i>`;}if(el.__h!==h){el.innerHTML=h;el.__h=h;}};
const retXY=()=>AA.lock?sp(AA.lock.ch.localToWorld(new V(0,.08,0))):null;
// のぞく: 狙撃銃はスコープ、拳銃・小銃は手に持っている銃の照準器（2026-11-30。SPEC.md 7-12 の 18）
const scp=document.createElement('div');scp.id='scp';scp.innerHTML='<div class="s sr"><div class="ring"></div><div class="h"></div><div class="v"></div></div><div class="g"><b></b></div><div class="am"></div>';document.body.appendChild(scp);const gb=scp.querySelector('.g b'),gw=scp.querySelector('.g'),sam=scp.querySelector('.am');
const SC={on:false,u:0,yaw:0,pit:0,t:0,calm:0,hold:0,breath:1,gasp:0,f:null};
const eye=()=>{root.updateMatrixWorld(true);return B.head.getWorldPosition(new V()).add(new V(0,.05,0));};
const aimTo=e=>{const p=e.ch.getWorldPosition(new V()),o=eye();return[Math.atan2(p.x-o.x,p.z-o.z),Math.atan2(p.y-o.y,Math.hypot(p.x-o.x,p.z-o.z))];};
const SWK={hg:.6,rf:.45,sr:1},ADSF={hg:42,rf:40,sr:50};/* 揺れの倍率・のぞいたときの視野（縦） */
const sway=()=>{const k=.022*(SWK[WK]||1)*swayK()*(1-.92*SC.calm)*(1+.6*ssm(SC.gasp));return[(Math.sin(SC.t*1.3)+.5*Math.sin(SC.t*2.9+1))*k,(.8*Math.sin(SC.t*1.7+.6)+.4*Math.sin(SC.t*3.3))*k];};
const dirNow=()=>{const s=sway();const y=SC.yaw+s[0],p=SC.pit+s[1];return new V(Math.sin(y)*Math.cos(p),Math.sin(p),Math.cos(y)*Math.cos(p));};
const rayHit=(o,d)=>{let best=60;for(const e of TPS.enemies){if(e.down||e.st==='gone')continue;for(const[c,r]of[[e.head.getWorldPosition(new V()),.17],[e.ch.localToWorld(new V(0,.08,0)),.13],[e.pel.getWorldPosition(new V()),.12]]){const L=c.clone().sub(o);const t=L.dot(d);if(t<0)continue;const d2=L.lengthSq()-t*t;if(d2>r*r)continue;const t0=t-Math.sqrt(r*r-d2);if(t0>0&&t0<best)best=t0;}}return best;};
const enterScope=()=>{if(!AA.lock||reloading)return;[SC.yaw,SC.pit]=aimTo(AA.lock);SC.on=true;SC.t=0;SC.calm=0;SC.hold=0;clearTimeout(lowT0);};
const exitScope=()=>{if(!SC.on)return;SC.on=false;SC.hold=0;SC.f=null;lowerIn(3);};
TPS.shotDir=o=>{if(SC.u>.5){const d=dirNow();const c=camera.position.clone();return c.clone().addScaledVector(d,rayHit(c,d)).sub(o).normalize();}
 if(!AA.lock)return null;const d=AA.lock.ch.localToWorld(new V(0,.08,0)).sub(o).normalize();const up=new V(0,1,0),r1=new V().crossVectors(d,up).normalize(),r2=new V().crossVectors(r1,d);
 const ang=errDeg()*Math.PI/180*Math.sqrt(Math.random()),th=Math.random()*6.283;return d.addScaledVector(r1,Math.tan(ang)*Math.cos(th)).addScaledVector(r2,Math.tan(ang)*Math.sin(th)).normalize();};
{const os0=TPS.onShot;TPS.onShot=t=>{os0(t);if(!W[WK]||!W[WK].mag)return;ammo[WK]=Math.max(0,ammo[WK]-1);if(ammo[WK]===0)setTimeout(reload,SC.on?420:250);};}
const fireOne=()=>{if(typeof tapLog!=='undefined')tapLog.push(['fireOne',WK,reloading,ammo[WK],aimed(),BOLT.t]);if(WK==='sr'&&boltBusy())return;/* ボルトを操作している間は撃てない */if(reloading||!W[WK]||!W[WK].mag||ammo[WK]<=0||!aimed())return;shot();if(!SC.on)lowerIn(3);};
const reload=()=>{if(reloading||!W[WK]||!W[WK].mag)return;exitScope();reloading=true;const k=WK;const go=()=>{if(ACT.on){setTimeout(go,100);return;}PAD.md='low';PAD.firing=false;const id=W[k].rl;
  ACT.start({clip:id,O:[TPS.pos.x,TPS.pos.z],h:PAD.Y,Ta:.2,Tend:CLIPS[id].dur,end:()=>{ammo[k]=W[k].mag;reloading=false;}});};setTimeout(go,SC.u>0?380:0);};
let dt2=null;const retTap=()=>{if(typeof tapLog!=='undefined')tapLog.push(['retTap',!!dt2]);if(dt2){clearTimeout(dt2);dt2=null;enterScope();return;}dt2=setTimeout(()=>{dt2=null;fireOne();},window.__DTAP_MS||280);};/* どの銃も レティクルのダブルタップ＝のぞく、1 回＝撃つ */
// ---------- 自分をタップ: 姿勢を順に（担いでいるときは降ろす） ----------
const ST=['stand','crouch','prone'];
const selfTap=()=>{lower();if(ACT.carry){const op=(ACT.opts||[]).find(o=>o[0]==='降ろす');if(op)ACT.start(op[1]());return;}
 const i=ST.indexOf(PAD.st);document.querySelector(`[data-st=${ST[(i+1)%3]}]`).onpointerdown();};
// ---------- ドアを覗く・覗いてから開ける ----------
const downedOK=e=>est(e)==='down'&&e.down>=1&&(()=>{const p=e.pel.getWorldPosition(new V());return Math.hypot(p.x-TPS.pos.x,p.z-TPS.pos.z)<=1.5;})();
const doorPeekOK=dr=>{if(dr.busy||dr.ang||ACT.carry)return false;const l=D.doorL(dr,[TPS.pos.x,TPS.pos.z]);return l[1]<-.2&&l[1]>-1.6&&Math.abs(l[0])<.6;};
const doorPts=dr=>{const p=[];dr.hinge.updateMatrixWorld(true);for(const yy of[.3,.7,1.1])for(const f of[.2,.5,.8])p.push(dr.hinge.localToWorld(new V(-.6*f,yy,0)));return p;};
const peeking=()=>ACT.on&&ACT.on.clip==='g_peek'&&!ACT.on.rel;
let cs=null;/* 覗いてから開けるときのカメラのつなぎ */
const peekToOpen=()=>{const A=ACT.on;if(!A||A.clip!=='g_peek')return;let dr=null,bd=9;for(const d of TPS.doors){const k=Math.hypot(d.x-TPS.pos.x,d.z-TPS.pos.z);if(k<bd){bd=k;dr=d;}}if(!dr)return;
 const a0=dr.hinge.rotation.y-dr.ry;cs={p:camera.position.clone(),q:camera.quaternion.clone(),t:0};dr.busy=0;ACT.on=null;
 const B2=D.openD(dr);const af=B2.after;B2.after=(t,P)=>{af(t,P);const k=ssm(t/.45);dr.ang=a0*(1-k)+dr.ang*k;dr.hinge.rotation.y=dr.ry+dr.ang;};B2.Ta=.35;ACT.start(B2);};
// 覗いている間の指: タップ＝やめる、上へ倒す＝開けて入る、下へ倒す＝やめる（見回しは自動）
let f9=null,hold9=0,pt9=0;
addEventListener('pointerdown',e=>{if(!peeking()||isUI(e.target))return;D.PK.d=null;f9={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dy:0,t:performance.now()};fst.style.left=e.clientX+'px';fst.style.top=e.clientY+'px';fst.classList.add('on');kn.style.transform='';},true);
addEventListener('pointermove',e=>{if(!f9||e.pointerId!==f9.id)return;D.PK.d=null;f9.dx=e.clientX-f9.x;f9.dy=e.clientY-f9.y;const d=Math.hypot(f9.dx,f9.dy),k=d>50?50/d:1;kn.style.transform=`translate(${f9.dx*k}px,${f9.dy*k}px)`;},true);
addEventListener('pointerup',e=>{if(!f9||e.pointerId!==f9.id)return;const q=f9;f9=null;fst.classList.remove('on');if(!peeking())return;if(Math.hypot(q.dx,q.dy)<14&&performance.now()-q.t<1000)ACT.on.rel=1;},true);
// ---------- 装備帯 ----------
const ICON={'':'<svg viewBox="0 0 40 40"><path d="M12 22c0-5 2-9 5-9h9c3 0 5 2 5 5v6c0 6-4 10-10 10h-2c-4 0-7-3-7-7z" fill="none" stroke="#e9ebef" stroke-width="2.4"/><path d="M17 13v6M21 13v6M25 13v6" stroke="#e9ebef" stroke-width="2"/></svg>',
 hg:'<svg viewBox="0 0 40 40"><path d="M6 13h26v6H18l-2 13h-6l2-13H6z" fill="#e9ebef"/></svg>',
 rf:'<svg viewBox="0 0 40 40"><path d="M2 17h30l4-2v5H24l-2 8h-5l1-6H8l-3 4H2z" fill="#e9ebef"/></svg>',
 sr:'<svg viewBox="0 0 40 40"><path d="M1 20h33l4-2v4H24l-2 8h-4l1-6H8l-3 4H1z" fill="#e9ebef"/><rect x="12" y="13" width="12" height="4" rx="2" fill="#e9ebef"/><path d="M15 17v3M21 17v3" stroke="#e9ebef" stroke-width="1.6"/></svg>'};
const WL=['','hg','rf','sr'];const N=WL.length;
const band=document.createElement('div');band.id='band';band.innerHTML='<div class="bg"></div>'+WL.map((k,i)=>`<div class="it" data-i="${i}">${ICON[k]}<span>${W[k].n}</span></div>`).join('')+'<div class="fr"></div>';document.body.appendChild(band);
const its=[...band.querySelectorAll('.it')],fr=band.querySelector('.fr');
let bOpen=false,off=0,offV=0,bdrag=null,tsT=1;window.__ts=1;
const layout=()=>{root.updateMatrixWorld(true);const a=sp(B.head.getWorldPosition(new V()).add(new V(0,.22,0))),b=sp(B.footL.getWorldPosition(new V()).lerp(B.footR.getWorldPosition(new V()),.5));if(!a||!b)return;
 const H=Math.max(160,Math.min(innerHeight*.7,b[1]-a[1]+20)),Wd=H*.52,cx=(a[0]+b[0])/2,cy=(a[1]+b[1])/2;
 Object.assign(band.style,{left:cx+'px',top:cy+'px',width:Wd+'px',height:H+'px'});const big=Wd*.86,pitch=H*.3;Object.assign(fr.style,{width:big+'px',height:big+'px'});
 its.forEach((el,i)=>{let d=((i-off)%N+N)%N;if(d>N/2)d-=N;const ad=Math.abs(d);const sc=ad<1?1-.42*ad:.58-.1*(ad-1);const op=ad<1?1-.45*ad:Math.max(0,.55-.45*(ad-1));
  Object.assign(el.style,{width:big+'px',height:big+'px',transform:`translate(-50%,-50%) translateY(${d*pitch}px) scale(${sc})`,opacity:op,zIndex:String(10-Math.round(ad*3))});});};
const openBand=()=>{if(ACT.on||ACT.carry||bOpen||SC.on)return;lower();bOpen=true;off=WL.indexOf(WK);offV=0;band.classList.add('on');tsT=.25;layout();};
const closeBand=()=>{if(!bOpen)return;bOpen=false;band.classList.remove('on');tsT=1;bdrag=null;};
band.addEventListener('pointerdown',e=>{e.stopPropagation();bdrag={id:e.pointerId,y:e.clientY,ly:e.clientY,mv:0,o0:off};},true);
addEventListener('pointermove',e=>{if(!bdrag||e.pointerId!==bdrag.id)return;e.stopPropagation();const pitch=parseFloat(band.style.height)*.3;const dy=e.clientY-bdrag.y;bdrag.mv=Math.max(bdrag.mv,Math.abs(dy));off=bdrag.o0-dy/pitch;offV=-(e.clientY-bdrag.ly)/pitch;bdrag.ly=e.clientY;},true);
addEventListener('pointerup',e=>{if(!bdrag||e.pointerId!==bdrag.id)return;e.stopPropagation();const d=bdrag;bdrag=null;
 if(d.mv<10){const r=fr.getBoundingClientRect();if(e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom){equip(WL[((Math.round(off)%N)+N)%N]);closeBand();}return;}
 off=Math.round(off+Math.max(-.6,Math.min(.6,offV)));},true);
// 自分を上下にすばやくはらう → 帯
let fk=null;const FLK=()=>window.__FLICK_MS||250;
addEventListener('pointerdown',e=>{if(bOpen||isUI(e.target)||ACT.on||SC.on)return;fk={id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now(),self:selfD(e.clientX,e.clientY)<70};},true);
addEventListener('pointerup',e=>{if(!fk||e.pointerId!==fk.id)return;const q=fk;fk=null;const dt=performance.now()-q.t,dx=e.clientX-q.x,dy=e.clientY-q.y;
 if(q.self&&dt<=FLK()&&Math.abs(dy)>=40&&Math.abs(dy)>1.5*Math.abs(dx))openBand();},true);
// ---------- スコープ中の指 ----------
addEventListener('pointerdown',e=>{if(!SC.on||isUI(e.target))return;const n=performance.now();SC.f={id:e.pointerId,x:e.clientX,y:e.clientY,lx:e.clientX,ly:e.clientY,t:n,still:n,mv:0,hold:0};},true);
addEventListener('pointermove',e=>{const f=SC.f;if(!f||e.pointerId!==f.id)return;const dx=e.clientX-f.lx,dy=e.clientY-f.ly;f.lx=e.clientX;f.ly=e.clientY;f.mv=Math.max(f.mv,Math.hypot(e.clientX-f.x,e.clientY-f.y));
 if(Math.hypot(dx,dy)>1.5)f.still=performance.now();
 // 下へはらってやめる指は、動き始めの 0.22 秒（はらいと見る時間 FLK の 9 割）は狙いを動かさずにためておく（以前は はらう指で狙いが 6° ほど下がってから戻っていた。2026-11-30 tests/wall_debug.py で見つけた）。
 //   0.22 秒を過ぎても指が動いていれば ためた分を 3 回ほどに分けて入れる
 if(f.mv>=15||f.hold){const k=.0006;const ty=e.clientY-f.y,tx=e.clientX-f.x;
  if(f.m0==null)f.m0=performance.now();/* 指を止めて息を止めていた（hold）あとに はらうこともあるので、動き始めから数える */
  if(!f.go&&performance.now()-f.m0<FLK()*.9&&ty>0&&ty>1.5*Math.abs(tx)){f.px=(f.px||0)+dx;f.py=(f.py||0)+dy;return;}
  f.go=true;let ax=dx,ay=dy;if(f.px||f.py){const q=Math.abs(f.px)+Math.abs(f.py)>30?.4:1;ax+=f.px*q;ay+=f.py*q;f.px*=1-q;f.py*=1-q;if(Math.abs(f.px)+Math.abs(f.py)<1){f.px=0;f.py=0;}}
  SC.yaw-=ax*k;SC.pit=Math.max(-.5,Math.min(.5,SC.pit-ay*k));}},true);
addEventListener('pointerup',e=>{const f=SC.f;if(!f||e.pointerId!==f.id)return;SC.f=null;const wasHold=f.hold;SC.hold=0;if(!SC.on)return;const ty=e.clientY-f.y,tx=e.clientX-f.x;
 if(ty>120&&ty>1.5*Math.abs(tx)){exitScope();return;}if(wasHold){fireOne();return;}if(f.mv<15&&performance.now()-f.t<1000)fireOne();},true);
// ---------- スティック（触った所） ----------
addEventListener('pointerdown',e=>{if(isUI(e.target)||F||ACT.on||SC.on||bOpen)return;e.stopPropagation();F={id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now(),mx:0};fst.style.left=e.clientX+'px';fst.style.top=e.clientY+'px';fst.classList.add('on');kn.style.transform='';if(!aimed())__padTo();},true);
addEventListener('pointermove',e=>{if(!F||e.pointerId!==F.id)return;e.stopPropagation();const dx=e.clientX-F.x,dy=e.clientY-F.y;F.mx=Math.max(F.mx,Math.hypot(dx,dy));if(F.mx>=14){latch=null;if(window.CA&&CA.on&&aimed())lower();}/* 角で構えている間に指で倒して動かす＝下げて壁際へ */if(!ACT.on)mv(dx,dy);},true);
const upF=e=>{if(!F||e.pointerId!==F.id)return;e.stopPropagation();const tap=F.mx<14&&performance.now()-F.t<1000;const x=F.x,y=F.y;if(!tap&&wallPeek()&&!(window.CA&&CA.on))latch={sx:PAD.sx,sy:PAD.sy,m:PAD.m};F=null;SR=0;needUp=false;fst.classList.remove('on');PAD.sx=PAD.sy=PAD.m=0;if(tap)onTap(x,y);};
addEventListener('pointerup',upF,true);addEventListener('pointercancel',upF,true);
// 帯を開いている間の画面のタップ（帯の外）＝閉じる
addEventListener('pointerdown',e=>{if(!bOpen||isUI(e.target))return;e.stopPropagation();closeBand();},true);
// ---------- タップを振り分ける ----------
const tapLog=[];/* 確かめ用: タップがどこへ行ったか */
const onTap=(x,y)=>{tapLog.push(['tap',x|0,y|0,!!ACT.on,SC.on]);if(tapLog.length>20)tapLog.shift();if(ACT.on||SC.on)return;
 const sd=selfD(x,y),en=enemyAt(x,y);
 if(en&&en[1]<sd&&!ACT.carry){const e=en[0];tapLog.push(['enemy',TPS.enemies.indexOf(e),AA.lock?TPS.enemies.indexOf(AA.lock):-1,aimed()]);if(WK&&W[WK].mag){if(aimed()&&AA.lock===e)retTap();else if(!reloading){raise(e);lowerIn(3);}}return;}
 // 倒れた敵＝担ぐ（近くにいるときだけ）
 for(const e of TPS.enemies){if(!downedOK(e)||ACT.carry)continue;const d=dpt([e.head,e.ch,e.pel,e.kL,e.kR].map(o=>o.getWorldPosition(new V())),x,y);if(d<64&&d<sd+24){if(F)needUp=true;ACT.start(D.lift(e));return;}}/* 倒れた敵は足元に重なりやすいので、自分より少し優先 */
 // ドア（取っ手の側）＝覗く
 for(const dr of TPS.doors){if(!doorPeekOK(dr))continue;const d=dpt(doorPts(dr),x,y);if(d<64&&d<sd+24){ACT.start(D.peek(dr));return;}}
 // レティクル＝撃つ
 if(aimed()&&AA.lock){const r=retXY();if(r&&Math.hypot(r[0]-x,r[1]-y)<56){retTap();return;}}
 if(sd<70)selfTap();};
// ---------- 押し込み ----------
const opF=l=>(ACT.opts||[]).find(o=>o[0]===l);const push={t:0};
const pushTick=dt=>{if(ACT.on||!F||needUp||PAD.m<=.3){push.t=0;return;}const L=(ACT.opts||[]).map(o=>o[0]);let op=null;
 if(L.includes('絞める')||L.includes('投げる')){const lb=L.includes('絞める')?'絞める':'投げる';const A=opF(lb)[1]();if(A&&A.e&&Math.hypot(A.e.g.position.x-TPS.pos.x,A.e.g.position.z-TPS.pos.z)<.95)op=lb;}
 else if(L.includes('開ける'))op='開ける';
 else if(L.includes('隠す')){const A=opF('隠す')[1]();const C=A&&(A.C||A.O);if(C&&facing(C[0],C[1]))op='隠す';}
 if(!op){push.t=0;return;}push.t+=dt;if(push.t>.15){push.t=0;const A=opF(op)[1]();if(A){needUp=true;lower();ACT.start(A);}}};
// ---------- 関われるものを淡く点滅 ----------
const glow=new Map();const own=o=>{if(o.__own)return;o.traverse(m=>{if(m.isMesh&&m.material&&m.material.emissive){m.material=m.material.clone();}});o.__own=1;};
const setGlow=(o,w)=>{o.traverse(m=>{if(m.isMesh&&m.material&&m.material.emissive){m.material.emissive.setRGB(1,.82,.5);m.material.emissiveIntensity=w;}});};
const rectD=b=>{const px=TPS.pos.x,pz=TPS.pos.z;const dx=Math.max(b.x0-px,0,px-b.x1),dz=Math.max(b.z0-pz,0,pz-b.z1);return Math.hypot(dx,dz);};
const stepMesh=b=>{if(b.__m!==undefined)return b.__m;const cx=(b.x0+b.x1)/2,cz=(b.z0+b.z1)/2;b.__m=null;for(const o of scene.children){if(o.isMesh&&o.geometry&&o.geometry.type==='BoxGeometry'&&Math.abs(o.position.x-cx)<.02&&Math.abs(o.position.z-cz)<.02&&Math.abs(o.position.y-b.h/2)<.02){b.__m=o;break;}}return b.__m;};
const crateOf=b=>TPS.crates.find(c=>Math.abs(c.g.position.x-(b.x0+b.x1)/2)<.02&&Math.abs(c.g.position.z-(b.z0+b.z1)/2)<.02);
let gt=0;const glowTick=dt=>{gt+=dt;const want=new Set();
 if(!ACT.on&&!SC.on){for(const e of TPS.enemies){if(downedOK(e)&&!ACT.carry)want.add(e.g);if(!ACT.carry&&est(e)==='stand'&&e.g.visible!==false&&Math.hypot(e.g.position.x-TPS.pos.x,e.g.position.z-TPS.pos.z)<=1.25)want.add(e.g);}
  for(const dr of TPS.doors){if(dr.busy||dr.ang||ACT.carry)continue;const l=D.doorL(dr,[TPS.pos.x,TPS.pos.z]);if(doorPeekOK(dr)||(Math.abs(l[0])<.6&&Math.abs(l[1])<=1.3&&Math.abs(l[1])>.15))want.add(dr.hinge);}
  for(const b of TPS.boxes){if(b.enemy||b.door)continue;if(b.crate){const cr=crateOf(b);if(!cr)continue;if(ACT.carry){if(!cr.used&&Math.hypot(cr.g.position.x-TPS.pos.x,cr.g.position.z-TPS.pos.z)<=1.3)want.add(cr.g);}else if(rectD(b)<=.9)want.add(cr.g);continue;}
   if(ACT.carry||b.h<.25||b.h>.6||Math.min(b.x1-b.x0,b.z1-b.z0)>.62)continue;if(rectD(b)<=.9){const m=stepMesh(b);if(m)want.add(m);}}}
 for(const o of want)if(!glow.has(o)){own(o);glow.set(o,0);}
 const pulse=.16+.12*Math.sin(gt*4.2);
 for(const[o,w]of glow){const tw=want.has(o)?pulse:0;const nw=w+(tw-w)*(1-Math.exp(-dt*(want.has(o)?14:6)));glow.set(o,nw);setGlow(o,nw);if(!want.has(o)&&nw<.003){setGlow(o,0);glow.delete(o);}}};
// ---------- カメラ: 最短の向きでなめらかに。構えている間は敵の方。下げても 1.2 秒は構えのカメラのまま。覗いてから開けるつなぎ。スコープ ----------
const cq=new THREE.Quaternion(),cp=new V(),hq=new THREE.Quaternion(),hp=new V();let cInit=false,lowT=9,hasH=false;
let caPrev=false;const lastP=new V(),lastQ=new THREE.Quaternion();let lastOK=false;/* 直前のコマで最後に映したカメラ（camRig の前に古い追いかけカメラ tps.js が毎コマ一度動かすので、camRig の始めの位置は使えない） */
{const rig0=window.camRig;window.camRig=dt=>{const p0=lastOK?lastP.clone():camera.position.clone(),q0=lastOK?lastQ.clone():camera.quaternion.clone();rig0(dt);const rdt=dt/(window.__ts||1);
  // 角で構え始めた瞬間: カメラの途中の層（壁際のカメラが 1 秒で消える・構えのカメラが 0.4 秒で出る・置き場所の選び直し）を飛ばして、行き先を「角で構えたときのカメラ」に決め、
  // 直前の画面から 0.8 秒でなめらかに移す（2026-11-30: 途中の層の重なりで カメラが前後に 1.6m 行って戻っていた。tests/wall_weapons.py で見つけた）
  {const caNow=!!(window.CA&&CA.on&&!CA.ret);if(caNow&&!caPrev){const C=window.__camC;if(C){C.awl=1;C.aw=1;C.cwl=0;C.cw=0;C.ap=null;C.acc=null;C.acv=null;C.caSet=false;C.caHT=0;}cs={p:p0,q:q0,t:0,d:.8};}caPrev=caNow;}
  const aimNow=aimed()&&!!AA.lock&&!reloading&&!ACT.on;
  if(aimNow&&!(window.CA&&CA.on)){/* 角で構えている間は、角で構えるカメラ（cammodes.js）のまま */const tp=AA.lock.ch.localToWorld(new V(0,.08,0));const q=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(camera.position,tp,new V(0,1,0)));camera.quaternion.copy(q);hp.copy(camera.position);hq.copy(q);lowT=0;hasH=true;}
  else if(aimNow){hasH=false;lowT=9;}
  else if(!ACT.on){lowT+=rdt;if(PAD.m>.3)lowT=Math.max(lowT,1.2);if(hasH&&lowT<1.2){camera.position.copy(hp);camera.quaternion.copy(hq);}}else{lowT=9;}
  if(!cInit){cq.copy(camera.quaternion);cp.copy(camera.position);cInit=true;}const k=1-Math.exp(-rdt*(aimNow?9:(hasH&&lowT<2.2?4:9)));cq.slerp(camera.quaternion,k);cp.lerp(camera.position,k);camera.quaternion.copy(cq);camera.position.copy(cp);
  // 角で構え始めは キャラが角の位置へ寄り 銃が壁に入らないよう外へずれ終わるまで カメラを前の位置のまま止め、落ち着いてから 1 回だけ構えのカメラへ移る（cammodes の caHold）
  if(cs){if(!(window.__camC&&__camC.caHold))cs.t+=rdt;const w=1-ssm(cs.t/(cs.d||.6));if(w<=0)cs=null;else{camera.position.lerp(cs.p,w);camera.quaternion.slerp(cs.q,w);}}
  SC.u=Math.max(0,Math.min(1,SC.u+(SC.on?1:-1)*rdt/.35));const w=ssm(SC.u);scp.dataset.w=WK;scp.style.opacity=ssm((SC.u-.75)/.25);root.visible=true;/* 拳銃・小銃は体を隠さない（手に持っている銃と腕がそのまま見える） */fst.style.visibility=SC.u>.05?'hidden':'';
  if(w>0){if(!camera.__f0)camera.__f0=camera.fov;const f0=camera.fov;const d=dirNow();const o=vmEye()||eye().addScaledVector(new V(d.x,0,d.z).normalize(),.25);/* 拳銃・小銃は 手に持っている銃の照準の真後ろへ */
   const q=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(o,o.clone().add(d),new V(0,1,0)));camera.position.lerp(o,w);camera.quaternion.slerp(q,w);camera.fov=f0+((ADSF[WK]||7)-f0)*w;camera.updateProjectionMatrix();}
  const show=aimed()&&AA.lock&&SC.u<.05&&!reloading&&!ACT.on;ret.style.opacity=show?1:0;if(show){const r=retXY();if(r){
    const rad=7;/* 弾数の点は 赤い点の少し下 */Object.assign(rd.style,{left:r[0]+'px',top:r[1]+'px'});Object.assign(ram.style,{left:r[0]+'px',top:(r[1]+rad+8)+'px'});ammoDots(ram);}}
  if(SC.u>0){gb.style.width=(SC.breath*100)+'%';gw.classList.toggle('low',SC.breath<.25||SC.gasp>0);ammoDots(sam);}};}
// ---------- 手に持っている銃にのぞく（2026-11-30 Shuji「画面の遷移、下から出てくるのはやめて欲しい。できれば今手に持ってるのにシームレスに繋げて欲しい。つまり別シーンで分けないで欲しい」） ----------
// 手に持っている銃（拳銃 HG・小銃 RF）の見た目を ads_vm.js の銃（照準器付き）にする。のぞくときは カメラがその銃の照準の真後ろ（目の位置）へ寄る
// 寄るあいだに 銃を 照準がまっすぐ並ぶ位置へ少しずつ合わせる（構えの向きと照準の向きの小さなずれを埋める）
if(!camera.parent)scene.add(camera);
// 手の肌は普通の肌の塗り（ゲームのアニメ調の塗りだと なめらかな手の曲面がまだらに見える）
const skinV=new THREE.MeshPhysicalMaterial({color:0xd8a88c,roughness:0.52,sheen:0.3,sheenColor:new THREE.Color(0xffc4a8),sheenRoughness:0.5,envMapIntensity:0.5});
const suitV=new THREE.MeshStandardMaterial({color:0x1b1d23,roughness:.8,emissive:0x07080a});
const VMS=makeVM(THREE,skinV,suitV);const VMR={hg:new THREE.Group(),rf:new THREE.Group(),sr:new THREE.Group()};VMR.hg.add(VMS.VH);VMR.rf.add(VMS.VR);VMR.sr.add(VMS.VS);scene.add(VMR.hg,VMR.rf,VMR.sr);VMS.ARMS.forEach(m=>m.visible=false);
// 銃の座標で、ads_vm.js の原点（のぞく目の位置）がどこに来るか。拳銃: 照門の上（.0515, -.012）の 30cm 後ろ。小銃: M4 のレールの上（.035）に EXPS3 を載せ、窓の真ん中（.074）の 23.5cm 後ろ（z .054）
// 狙撃銃: スコープの中心（.049）、接眼レンズの 12cm 後ろ（z .056）。小銃と狙撃銃は 同じ銃の置き場所（RF）を使う
const QY=new THREE.Quaternion().setFromAxisAngle(new V(0,1,0),Math.PI);
const LOFF={hg:new THREE.Matrix4().compose(new V(0,.0515,-.312),QY,new V(1,1,1)),rf:new THREE.Matrix4().compose(new V(0,.074,.054),QY,new V(1,1,1)),sr:new THREE.Matrix4().compose(new V(0,.049,.056),QY,new V(1,1,1))};
const GG={hg:HG,rf:RF,sr:RF};
// もとの銃の形は隠す（拳銃・小銃・狙撃銃とも ads_vm.js の銃に替える。小銃＝M4、狙撃銃＝ボルトアクション）
// 銃口・薬莢の出る所・キャラの右手で握る所も 持っている銃に合わせる
const RFD={rf:{muz:[0,.004,.757],ej:[-.016,.012,.295],R:[-.004,-.07,.238],L:[.004,-.018,.5]},sr:{muz:[0,.004,1.04],ej:[-.019,.01,.405],R:[-.004,-.07,.245],L:[.004,-.036,.55]}};/* L: キャラの左手は弾倉から離して 前の覆いの銃口寄り */
const hideOrig=()=>{for(const m of gunList){if(m.parent===HG||m.parent===RF)m.visible=false;}
 // 銃口の値（GUN.rf.muz）は書き換えない: 壁の端・角で構えるとき 銃が壁に入らないよう引き戻す計算（cornaim.js caLimits など）や 構えのカメラ・弾の出る所にも使われていて、
 // 書き換えると 銃が手から離れて浮いた（2026-11-30 Shuji「srをもって壁張り付き壁際銃構えしたら、かなり変な感じにバグった」）。撃ったときの火花だけ 持っている銃の銃口へ
 const d=RFD[WK==='sr'?'sr':'rf'];if(FL.rf.position.z!==d.muz[2]){FL.rf.position.set(...d.muz);GUN.rf.ej=d.ej.slice();}if(GUN.rf.L.c[2]!==d.L[2])GUN.rf.L.c=d.L.slice();};hideOrig();
const wm=k=>{const g=GG[k];g.updateWorldMatrix(true,false);return g.matrixWorld.clone().multiply(LOFF[k]);};
const isG=k=>k==='hg'||k==='rf'||k==='sr';
const vmEye=()=>isG(WK)&&GG[WK].visible?new V().setFromMatrixPosition(wm(WK)):null;
// キャラの手と なめらかな手: のぞく途中（0.2〜0.7）で透け具合で入れ替える。小銃の右手（握り）は画面の外なのでキャラの手のまま。頭は カメラが近づくにつれて透けて消える
// 透けさせる部分は 色の設定を自分用に複製してから変える（ほかの部分と共有している設定を透けさせない。表示の切り替えで設定が差し替えられても複製し直す）
const fadeList=bone=>{const L=[];bone.traverse(o=>{if(o.isMesh)L.push(o);});return L;};
const ownR=fadeList(B.handR),ownL=fadeList(B.handL),headMs=fadeList(B.head);
const setOp=(L,a)=>{for(const m of L){if(a<.999&&!m.material.__fade){const c=m.material.clone();c.__fade=1;m.userData.fade0=m.material;m.material=c;}
 if(m.material.__fade){if(a>=.999&&m.userData.fade0){m.material=m.userData.fade0;}else{m.material.transparent=true;m.material.opacity=a;m.material.depthWrite=a>.5;}}m.visible=a>.01;}};
// ---- 狙撃銃のスコープ: 全画面の黒い丸ではなく、接眼レンズの中に 拡大した景色（別のカメラで 縦 4°＝約 5 倍）を映す ----
const scopeRT=new THREE.WebGLRenderTarget(512,512);scopeRT.texture.colorSpace=THREE.SRGBColorSpace;
const scopeCam=new THREE.PerspectiveCamera(4,1,.1,400);
const lensDark=VMS.LENS.material,lensLive=new THREE.MeshBasicMaterial({map:scopeRT.texture,toneMapped:false});
let selfSk=null;const scopeRender=()=>{camera.updateMatrixWorld();scopeCam.position.copy(camera.position);scopeCam.quaternion.copy(camera.quaternion);scopeCam.updateMatrixWorld();
 // 自分のキャラ（体・腕・脚のなめらかな部分）と手に持つ銃は描かない（目の位置はキャラの頭の中なので）
 if(!selfSk){selfSk=[];const under=o=>{for(let p=o;p;p=p.parent)if(p===root)return true;return false;};scene.traverse(o=>{if(o.isSkinnedMesh&&o.skeleton&&o.skeleton.bones.length&&under(o.skeleton.bones[0]))selfSk.push(o);});}
 const hid=[VMR.hg,VMR.rf,VMR.sr,root,...selfSk].map(g=>[g,g.visible]);hid.forEach(([g])=>g.visible=false);const hv=B.head.visible;B.head.visible=false;
 const rt0=renderer.getRenderTarget();renderer.setRenderTarget(scopeRT);renderer.render(scene,scopeCam);renderer.setRenderTarget(rt0);
 hid.forEach(([g,v])=>g.visible=v);B.head.visible=hv;};
// ---- ボルト操作（2026-11-30 Shuji「1発撃つごとにボルトアクションの動きもやって。できる限り調べて精巧に再現して」） ----
// 調べた手順: 頬を銃床から離さず、右手を握りから離して ボルトの玉を 親指と曲げた人差し指でつまむ → 上へ起こす（2 本の突起で留まる形は 約 90°）
//   → いっぱいまで後ろへ引く（薬莢が右へ飛ぶ）→ 前へ押す（次の弾を送る）→ 下へ倒す → すぐ握りに戻る。合わせて 約 1 秒。間は撃てない
// 時間（撃ってから）: 0〜0.12 反動 / 0.12〜0.30 手を玉へ / 0.30〜0.42 起こす / 0.42〜0.58 引く（0.55 で薬莢）/ 0.58〜0.72 押す / 0.72〜0.80 倒す / 0.80〜1.00 握りへ戻る
const BOLT={t:9,ej:false};const bss=(a,b,x)=>ssm((x-a)/(b-a));
const boltState=t=>{const lift=t<.42?bss(.30,.42,t):t<.72?1:1-bss(.72,.80,t),back=t<.58?bss(.42,.58,t):1-bss(.58,.72,t),hw=t<.8?bss(.12,.30,t):1-bss(.80,1.0,t);return{lift,back,hw};};
const boltBusy=()=>BOLT.t<.82;
const GRIPV=new V(.035,-.16,-.13);/* のぞいている間、右手が握りにあるとき（画面の下の外） */
const ejectCase=()=>{const c=casings[ci++%casings.length];const gs=VMS.GS;gs.updateWorldMatrix(true,false);c.m.position.copy(gs.localToWorld(new V(-.02,.012,.405)));
 const q=gs.getWorldQuaternion(new THREE.Quaternion());c.v.set(-1.9-Math.random()*.4,1.2+Math.random()*.4,-.4).applyQuaternion(q);c.w.set(4+Math.random()*6,18+Math.random()*8,Math.random()*4);
 c.m.scale.set(1.35,3.2,1.35);c.t=1.6;c.m.visible=true;c.mine=1;};
let kick=0;{const os1=TPS.onShot;TPS.onShot=t=>{os1(t);kick=1;if(WK==='sr'){BOLT.t=0;BOLT.ej=false;}};}
// ゲームの撃つ処理が出す薬莢: 狙撃銃は撃った瞬間には出さない（ボルトを引いたときに出す）。ほかの銃は大きさを元に戻す
const caseFix=()=>{for(const c of casings){if(c.t<=0){c.mine=0;continue;}if(c.t>1.5){if(c.mine===1)c.mine=2;else if(!c.mine){if(WK==='sr'){c.t=0;c.m.visible=false;}else c.m.scale.set(1,1,1);}}}};
const vP0=new V(),vQ0=new THREE.Quaternion(),vS0=new V(),vP1=new V(),vQ1=new THREE.Quaternion();
const vmPlace=rdt=>{kick=Math.max(0,kick-rdt*(window.__boltSpd??1)*7);hideOrig();caseFix();
 const w=ssm(SC.u);
 for(const k of['hg','rf','sr']){const R=VMR[k],g=GG[k];R.visible=g.visible&&(k==='hg'||k===(WK==='sr'?'sr':'rf'));if(!R.visible)continue;
  wm(k).decompose(vP0,vQ0,vS0);
  if(k===WK&&w>0){camera.updateMatrixWorld();camera.matrixWorld.decompose(vP1,vQ1,new V());vP0.lerp(vP1,w);vQ0.slerp(vQ1,w);vS0.lerp(new V(1,1,1),w);}
  R.position.copy(vP0);R.quaternion.copy(vQ0);R.scale.copy(vS0);}
 VMS.upd(isG(WK)?WK:'hg',1,kick);VMS.VH.visible=VMS.VR.visible=VMS.VS.visible=true;
 // ボルト
 if(BOLT.t<2)BOLT.t+=rdt*(window.__boltSpd??1);/* __boltSpd: 確かめのときだけ遅くして画像にする */const bs=WK==='sr'&&BOLT.t<1.05?boltState(BOLT.t):{lift:0,back:0,hw:0};VMS.setBolt(bs.lift,bs.back);
 if(WK==='sr'&&!BOLT.ej&&BOLT.t>=.55&&BOLT.t<1){BOLT.ej=true;ejectCase();}
 // ボルトを操作するあいだ 銃を左へ傾けて少し左下へ下ろす（右の横のボルトと右手が見えるように）。のぞいている間は大きく、三人称では小さく。目が接眼部から少し離れるので レンズの中は暗くなる
 const fAds=isG(WK)?ssm((SC.u-.2)/.5):0;let bc=0;
 if(WK==='sr'&&BOLT.t<1.05){bc=ssm(Math.min(1,Math.max(0,(BOLT.t-.12)/.2)))*(1-ssm(Math.min(1,Math.max(0,(BOLT.t-.78)/.25))));VMS.VS.rotation.z+=bc*(.06+.2*fAds);VMS.VS.position.x-=bc*.018*fAds;VMS.VS.position.y-=bc*(.004+.026*fAds);}
 lensLive.color.setScalar(1-.8*bc);
 // キャラの右手: 握り ↔ ボルトの玉（銃の座標）
 {const d=RFD[WK==='sr'?'sr':'rf'];if(WK==='sr'&&bs.hw>0){const kp=VMS.knobPos(new V(),VMS.GS).add(new V(-.016,-.014,.004));const g0=new V(...d.R);GUN.rf.R.c=g0.lerp(kp,bs.hw).toArray();}else GUN.rf.R.c=d.R.slice();}
 const f=isG(WK)?ssm((SC.u-.2)/.5):0;
 VMS.HN.forEach(m=>m.visible=WK==='hg'&&f>.01);VMS.RN[0].visible=WK==='rf'&&f>.01;VMS.RN[1].visible=false;VMS.SLH.visible=WK==='sr'&&f>.01;
 // のぞいた視点の右手: ボルトを操作する間だけ 玉をつまむ（握りにあるときは画面の下の外）
 {const on=WK==='sr'&&f>.01;VMS.SRH.visible=on;VMS.SRA.forEach(m=>m.visible=on);if(on){VMS.VS.updateMatrixWorld(true);const kp=VMS.knobPos(new V(),VMS.VS);VMS.SRH.position.copy(GRIPV).lerp(kp,bs.hw);}}
 skinV.transparent=f<.999;skinV.opacity=f;skinV.depthWrite=f>.5;
 setOp(ownL,1-f);setOp(ownR,WK==='hg'||WK==='sr'?1-f:1);
 const hs=PROP.head*headScale,dh=camera.position.distanceTo(B.head.getWorldPosition(new V()));setOp(headMs,SC.u>0?Math.max(0,Math.min(1,(dh-.22*hs)/(.3*hs))):1);
 // スコープの中の景色（のぞいている間だけ描く）
 const live=WK==='sr'&&SC.u>.15;VMS.LENS.material=live?lensLive:lensDark;if(live)scopeRender();
 const nr=SC.u>.05?.02:.05;if(camera.near!==nr){camera.near=nr;camera.updateProjectionMatrix();}};
{const rig9=window.camRig;window.camRig=dt=>{rig9(dt);vmPlace(dt/(window.__ts||1));lastP.copy(camera.position);lastQ.copy(camera.quaternion);lastOK=true;};}
// ---------- 毎フレーム ----------
const pu=PAD.update;PAD.update=(dt,c,t)=>{const rdt=dt/(window.__ts||1);
 if(latch&&(!(window.COV&&COV.on||window.CW&&CW.on)||(window.CA&&CA.on)||ACT.on))latch=null;if(latch&&!F){PAD.sx=latch.sx;PAD.sy=latch.sy;PAD.m=latch.m;}/* 壁の端でのぞいたまま */
 if(SC.on||bOpen||(fk&&fk.self&&!latch&&performance.now()-fk.t<FLK())){PAD.sx=PAD.sy=PAD.m=0;SR=0;}/* スコープ・帯の間、自分の上から始めた指（フリックか決まるまで）は歩かない。壁の端でのぞいたまま（latch）のときは のぞきを続ける（のぞくと敵がキャラのすぐ横に映るので、敵をタップする指がここに入り のぞきが戻ってカメラが 0.5m 動いていた。2026-11-30） */
 pu(dt,c,t);
 window.__ts+=(tsT-window.__ts)*Math.min(1,rdt*10);if(bOpen){if(!bdrag)off+=(Math.round(off)-off)*Math.min(1,rdt*14);layout();}
 if(!PAD.wp&&WK&&!ACT.on&&!reloading)WK='';/* 担ぐと武器を下ろす（素手に） */
 mvK=PAD.m>.3&&!SC.on?1:Math.max(0,mvK-dt/1.0);
 if(TGT&&(TGT.down||TGT.st==='gone'||!aimed()))TGT=null;if(TGT&&aimed()){if(AA.lock!==TGT){AA.lock=TGT;AA.t=0;}AA.lost=0;}
 if(SC.on){SC.t+=dt;const f=SC.f;if(f&&!f.hold&&performance.now()-f.still>200&&SC.breath>0&&!SC.gasp)f.hold=1;
  SC.hold=f&&f.hold?1:0;if(SC.hold){SC.breath=Math.max(0,SC.breath-dt/3);if(SC.breath<=0){SC.gasp=2;f.hold=0;}}else SC.breath=Math.min(1,SC.breath+dt/4);
  SC.calm=Math.min(1,Math.max(0,SC.calm+(SC.hold?1:-1)*dt/.3));PAD.Y=PAD.C=PAD.H=PAD.tgt=SC.yaw;PAD.vY=PAD.vC=PAD.vH=0;window.HEADING=SC.yaw;}
 if(SC.gasp>0)SC.gasp=Math.max(0,SC.gasp-dt);
 // 覗いたまま待つ・自動で見回す・倒すと開けて入る
 const A=ACT.on;if(A&&A.clip==='g_peek'){if(!A.rel&&mt>2.6)mt=2.6;pt9+=dt;if(!A.rel&&mt>2.0){D.PK.yaw=.55*Math.sin(pt9*.9);D.PK.pit=-.05;}
  if(f9&&!A.rel){const d=Math.hypot(f9.dx,f9.dy);if(d>25&&-f9.dy>1.2*Math.abs(f9.dx)){hold9+=dt;if(hold9>.15){hold9=0;f9=null;fst.classList.remove('on');peekToOpen();}}else if(d>25&&f9.dy>1.2*Math.abs(f9.dx)){hold9=0;A.rel=1;}else hold9=0;}}
 pushTick(rdt);glowTick(rdt);};
setTimeout(()=>{equip('');},200);
TH.dbg={get wk(){return WK},get ammo(){return ammo[WK]},get scope(){return SC.on},get u(){return SC.u},get breath(){return SC.breath},get calm(){return SC.calm},get reloading(){return reloading},get band(){return bOpen},get vms(){return VMS},get tapLog(){return tapLog},get F(){return F?{id:F.id,mx:F.mx,age:Math.round(performance.now()-F.t)}:null},get cs(){return cs?[+cs.t.toFixed(2),...cs.p.toArray().map(v=>+v.toFixed(2))]:-1},get bolt(){return BOLT.t},get rc(){return GUN.rf.R.c},headYP:()=>{const q=B.head.getWorldQuaternion(new THREE.Quaternion());const f=new V(0,0,1).applyQuaternion(q);const u=new V(0,1,0).applyQuaternion(q);const r=new V(1,0,0).applyQuaternion(q);return[+Math.atan2(f.x,f.z).toFixed(3),+Math.asin(Math.max(-1,Math.min(1,f.y))).toFixed(3),+Math.atan2(r.y,u.y).toFixed(3)];},/* 検査用: 頭の世界の向き yaw,pitch,roll */muzYaw:()=>{const G=GUN[PAD.wp];if(!G)return null;G.g.updateMatrixWorld(true);const mz=G.g.localToWorld(new V(...G.muz)),bk=G.g.localToWorld(new V(G.muz[0],G.muz[1],G.muz[2]-.3));return +Math.atan2(mz.x-bk.x,mz.z-bk.z).toFixed(3);},/* 検査用: 銃口の世界の向き（yaw） */get fl(){return FL.rf.visible},gap:()=>{const hr=B.handR.getWorldPosition(new V()),hl=B.handL.getWorldPosition(new V());const G=GUN[PAD.wp];if(!G)return "-";G.g.updateMatrixWorld(true);const c=G.g.localToWorld(new V(...G.R.c)),l=G.g.localToWorld(new V(...G.L.c));const k=WK==="sr"?"sr":WK==="hg"?"hg":"rf";const vp=VMR[k].getWorldPosition(new V()),wp=new V().setFromMatrixPosition(wm(k));G.g.updateMatrixWorld(true);return JSON.stringify({wp:PAD.wp,wk:WK,band:PAD.band,gunVis:G.g.visible,u:+SC.u.toFixed(2),vmVsGun:+vp.distanceTo(wp).toFixed(3),gunToHandR:+G.g.getWorldPosition(new V()).distanceTo(hr).toFixed(3),gunToHand:+Math.min(G.g.getWorldPosition(new V()).distanceTo(hr),G.g.getWorldPosition(new V()).distanceTo(hl)).toFixed(3),caOn:!!(window.CA&&CA.on),pos:{hr:hr.toArray().map(v=>+v.toFixed(3)),hl:hl.toArray().map(v=>+v.toFixed(3)),gr:G.g.localToWorld(new V(...G.R.c)).toArray().map(v=>+v.toFixed(3)),gl:G.g.localToWorld(new V(...G.L.c)).toArray().map(v=>+v.toFixed(3)),g0:G.g.getWorldPosition(new V()).toArray().map(v=>+v.toFixed(3))},grRhr:+G.g.localToWorld(new V(...G.R.c)).distanceTo(hr).toFixed(3),grRhl:+G.g.localToWorld(new V(...G.R.c)).distanceTo(hl).toFixed(3),grLhr:+G.g.localToWorld(new V(...G.L.c)).distanceTo(hr).toFixed(3),grLhl:+G.g.localToWorld(new V(...G.L.c)).distanceTo(hl).toFixed(3),gunY:+G.g.getWorldPosition(new V()).y.toFixed(4),pelY:+B.pelvis.getWorldPosition(new V()).y.toFixed(4),alongE:+(window.CA&&CA.c?((TPS.pos.x-CA.c[0])*CA.e[0]+(TPS.pos.z-CA.c[1])*CA.e[1]):0).toFixed(3),pushE:+((window.CA&&CA.pushE)||0).toFixed(3)});/* 2026-12-01 銃の高さ・腰の高さ・壁に沿う位置・押し出し量（壁際の構えの確かめ用） */},get vsr(){return VMR.sr},scopePix:()=>{const b=new Uint8Array(4*9);renderer.readRenderTargetPixels(scopeRT,250,250,3,3,b);return [...b].join(",")+" cam "+scopeCam.position.toArray().map(v=>v.toFixed(2))+" dir "+scopeCam.getWorldDirection(new V()).toArray().map(v=>v.toFixed(2))+" main "+camera.getWorldDirection(new V()).toArray().map(v=>v.toFixed(2))+" lens "+(VMS.LENS.material===lensLive)},get ads(){return{u:SC.u,eye:vmEye(),headVis:headMs.some(m=>m.visible),handVis:ownR.filter(m=>m.visible).length+"/"+ownR.length,vm:VMR[WK]?VMR[WK].visible:false}},get ts(){return window.__ts},
 retXY,self:()=>sp(B.chest.getWorldPosition(new V())),scr:i=>sp(TPS.enemies[i].ch.getWorldPosition(new V())),doorPts:i=>doorPts(TPS.doors[i]).map(p=>sp(p)),get cam(){return camera},get latch(){return !!latch},equip,sway,glowN:()=>glow.size};
},0);
