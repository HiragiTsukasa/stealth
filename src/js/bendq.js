// generalized torso bend by quaternion
const _bq=new THREE.Quaternion(),_bv=new V3(),_bn=new V3();var _bLast=null;
function bendQ(q){if(_bLast&&Math.abs(_bLast.dot(q))>.99999)return;_bLast=q.clone();const ax=new V3();let ang=2*Math.acos(Math.min(1,Math.abs(q.w)));const sn=Math.sqrt(Math.max(0,1-q.w*q.w));if(sn<1e-6){ax.set(1,0,0);ang=0;}else{ax.set(q.x/sn,q.y/sn,q.z/sn);if(q.w<0)ax.negate();}
 for(const m of B.pelvis.children){if(!m.isMesh)continue;bendMeshQ(m,ax,ang);}}
function bendMeshQ(m,ax,ang){const g=m.geometry,P=g.attributes.position,N=g.attributes.normal;let b=m.userData.b0;
 if(!b){m.updateMatrix();b=m.userData.b0={p:P.array.slice(),n:N?N.array.slice():null,M:m.matrix.clone(),Mi:m.matrix.clone().invert(),R:new THREE.Matrix3().setFromMatrix4(m.matrix),Ri:null};b.Ri=b.R.clone().invert();m.frustumCulled=false;}
 const pa=P.array,na=N?N.array:null;const v=_bv,n=_bn,q=_bq;let lastW=-1;
 for(let i=0;i<pa.length;i+=3){v.set(b.p[i],b.p[i+1],b.p[i+2]).applyMatrix4(b.M);const t=Math.min(1,Math.max(0,(v.y-(CH_Y-.07))/.17)),wt=t*t*(3-2*t);
  if(wt!==lastW){q.setFromAxisAngle(ax,ang*wt);lastW=wt;}
  v.y-=CH_Y;v.applyQuaternion(q);v.y+=CH_Y;v.applyMatrix4(b.Mi);pa[i]=v.x;pa[i+1]=v.y;pa[i+2]=v.z;
  if(na){n.set(b.n[i],b.n[i+1],b.n[i+2]).applyMatrix3(b.R).applyQuaternion(q).applyMatrix3(b.Ri).normalize();na[i]=n.x;na[i+1]=n.y;na[i+2]=n.z;}}
 P.needsUpdate=true;if(N)N.needsUpdate=true;m.userData.bt=NaN;}

