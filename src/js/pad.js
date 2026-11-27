// ===================== gamepad controller: stance x movement x weapon x hands, free combination =====================
// heading lives outside the clips (window.HEADING) so catalog actions keep the facing the pad left them in
window.HEADING=0;
const PAD={st:'stand',sst:'stand',wp:null,md:'low',firing:false,band:'idle',sx:0,sy:0,m:0,
 H:0,C:0,Y:0,vH:0,vC:0,vY:0,tgt:0,key:null,prev:null,bw:1,bdur:.35,fireT:0,shotN:0,act:false};
window.PAD=PAD;
const wrapA=a=>{while(a>Math.PI)a-=2*Math.PI;while(a<-Math.PI)a+=2*Math.PI;return a;};
function padO(){const wp=PAD.wp;return{st:PAD.sst,mv:PAD.band,wp,md:wp?(PAD.firing?'fire':PAD.md):'low'};}
const okey=o=>o.st+'|'+o.mv+'|'+(o.wp||'-')+'|'+o.md;
// lower body with an in-place stepping variant for turning on the spot
function padLower(s,t,o){const aim=o.wp&&o.md!=='low';const turn=o.mv==='turn';const f=turn?.12:1;
 if(o.st==='stand'){if(o.mv==='walk'||turn)walkLike(s,t,{...WALK,SL:legLen()*(aim?.75:1)*f,...(o.wp?AIMWALK:{})});
  else if(o.mv==='run')walkLike(s,t,{...RUN,SL:legLen()*(RUN.slK||2.2),...(o.wp?{arm:0}:{})});else M2.idle(s,t);}
 else if(o.st==='crouch'){const G=o.mv==='run'?CRUN:SNEAK;if((o.mv==='walk'||turn)&&!aim){solveP(s,lowWalkPose(t,f));}else if(o.mv!=='idle')walkLike(s,t,{...G,SL:legLen()*(G.slK||.72)*f,...(o.wp?{...AIMWALK,lean:o.md==='low'?.62:.5,chestX:o.md==='low'?.12:0,arm:0}:{})});else M2.crouch(s,t);}
 else{const P={...DEF_POSE,...PRN};if(o.mv!=='idle'){crawlMod(t,P);if(o.wp)P.scroll*=.45;if(turn)P.scroll=0;}solveP(s,P);}}
function padEval(t,o){const s=S0();padLower2(s,t,o);padWeapon(s,o.md==='fire'?PAD.fireT:t,o);return s;}
window.__GAIT={WALK,RUN,SNEAK,CRUN};
CLIPS.pad={id:'pad',cat:'-',name:'操作',dur:1e6,loop:true,v2:true,pose:(t,s)=>{
 const o=padO();let r=padEval(t,o);
 if(PAD.bw<1&&PAD.prev){const e=PAD.bw*PAD.bw*(3-2*PAD.bw);const a=padEval(t,PAD.prev),b=r;r=blendS(a,b,e);if(window.gunBlendFix)gunBlendFix(r,a,b,e);}
 Object.assign(s,r);
 // turning order: head leads, chest follows, hips spring round last (heading = hips)
 const lk=PAD.lk||0;const dC=Math.max(-.6,Math.min(.6,(PAD.C-PAD.Y)*lk)),dH=Math.max(-.5,Math.min(.5,(PAD.H-PAD.C)*lk));
 if(PAD.sst==='prone'){s.head=[s.head[0],s.head[1]+(PAD.H-PAD.Y)*.4,s.head[2]];}
 else if(!o.wp){s.chq=[s.chq[0],s.chq[1]+dC,s.chq[2]];s.head=[s.head[0],s.head[1]+dH,s.head[2]];}
 else{s.yaw=(s.yaw||0)+dC;s.head=[s.head[0],s.head[1]+dH*.5,s.head[2]];}
 if(typeof headSteady==="function")headSteady(s,o);
 const a=s.yaw||0,x=s.scrollX||0,z=s.scroll||0;s.scrollX=x*Math.cos(a)+z*Math.sin(a);s.scroll=-x*Math.sin(a)+z*Math.cos(a);}};
PAD.update=(dt,cam,tgtV)=>{
 if(window.COVpre)COVpre(dt,cam,tgtV);const inCov=window.COV&&COV.on,inCW=window.CW&&CW.on;
 // stick -> world direction relative to the camera
 const m=(inCov||inCW||(window.CA&&CA.on))?0:PAD.m;let band='idle';
 if(m>.18){const fx=tgtV.x-cam.position.x,fz=tgtV.z-cam.position.z,fl=Math.hypot(fx,fz)||1;const f=[fx/fl,fz/fl],r=[-f[1],f[0]];
  const dx=f[0]*(-PAD.sy)+r[0]*PAD.sx,dz=f[1]*(-PAD.sy)+r[1]*PAD.sx;PAD.tgt=PAD.H+wrapA(Math.atan2(dx,dz)-PAD.H);
  band=m<.42?'turn':m<.82?'walk':(PAD.st!=='stand'&&PAD.wp&&PAD.md!=='low')?'walk':'run';}
 // layered springs: head fastest, chest next, hips last with a little overshoot
 const mov=band==='walk'||band==='run';const N=4,h=dt/N;
 for(let i=0;i<N;i++){const sp=(x,v,g,w,z)=>{const a=w*w*(g-x)-2*z*w*v;v+=a*h;x+=v*h;return[x,v];};
  [PAD.H,PAD.vH]=sp(PAD.H,PAD.vH,PAD.tgt,11,1);[PAD.C,PAD.vC]=sp(PAD.C,PAD.vC,PAD.H,7.5,.95);[PAD.Y,PAD.vY]=sp(PAD.Y,PAD.vY,PAD.C,mov?6:4.6,.72);}
 // head/chest lead only for sharp turns (> ~60deg at once); ordinary steering turns the head with the body
 {const d=Math.abs(PAD.tgt-PAD.Y);const k=Math.min(1,Math.max(0,(d-1.0)/.6));PAD.lk=Math.max(k,(PAD.lk||0)*Math.exp(-dt*1.2));}
 const busy=Math.abs(PAD.tgt-PAD.Y)>.1||Math.abs(PAD.vY)>.35;
 if(band==='idle'&&busy)band='turn';if(band==='turn'&&!busy)band='idle';
 if(inCov)band=COV.mv?'covm':'cov';
 else if(window.CWband)band=CWband(band,dt,cam,tgtV);
 PAD.band=band;window.HEADING=PAD.Y;
 // stand<->prone goes through the crouch so the body folds instead of tipping over like a plank
 if(PAD.sst!==PAD.st&&PAD.bw>=1){const far=(PAD.sst==='stand'&&PAD.st==='prone')||(PAD.sst==='prone'&&PAD.st==='stand');PAD.sst=far?'crouch':PAD.st;}
 const k=okey(padO());if(k!==PAD.key){if(PAD.key){PAD.prev=PAD.lastO;PAD.bw=0;const ost=PAD.lastO.st;PAD.bdur=ost!==PAD.sst?(ost==='prone'||PAD.sst==='prone'?.5:.3):.3;}PAD.key=k;}
 PAD.lastO=padO();PAD.bw=Math.min(1,PAD.bw+dt/PAD.bdur);
 if(PAD.firing&&PAD.wp){PAD.fireT+=dt;const F=FIRE[PAD.wp],u=PAD.fireT%F.dur,n=Math.floor(PAD.fireT/F.dur)*F.times.length+F.times.filter(x=>x<=u).length;if(n>PAD.shotN&&PAD.cur==="pad")fire(PAD.wp);PAD.shotN=n;}};
PAD.startFire=()=>{if(!PAD.wp||PAD.firing)return;PAD.firing=true;PAD.md='aim';PAD.fireT=Math.max(0,FIRE[PAD.wp].times[0]-.1);PAD.shotN=0;};
PAD.stopFire=()=>{PAD.firing=false;};
