
// natural arm length; clips whose hands touch something were posed for the longer arm:
// lengthen only while doing them (blends in/out with the motion transition)
const ARM_OLD=.72;
function ARM_EXT(id,fn){const c=CLIPS[id];if(!c||c.v2)return;const old=c.pose,f=c.f;c.pose=(t,s)=>{if(old)old(t,s);else applyPose(s,KF(t,f));const e=ARM_OLD/PROP.arms;const w=fn?fn(t,s):1;if(!(s.armExt>1.001))s.armExt=1+(e-1)*w;};c.f=null;}
['lowcover','locker','vent_in','vent','door','climb','ladder','ledge','window','choke','throw_d','lift','carry','stash','disarm','escape','crawl','lockpick','safe','lever','toast','serve','mop','fix','cook','terminal','pickup','trap','drag'].forEach(id=>ARM_EXT(id));
ARM_EXT('bino',(t,s)=>s.bino||0);
