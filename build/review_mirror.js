// 姿勢の左右反転（見比べページ用。左肩で構える案を作るため。ゲームのソースは変えない）
// 2026-12-01 Shuji「これ場所によって逆の手に持たすことはできないの？」
// 姿勢の決まり: 左右の部位は 同じ角度の [x, y, z] のうち y と z の符号が逆（armL [.03,0,.09] と armR [.03,0,-.09]）
// 反転のしかた: 左右の部位を入れ替え、角度は [x, -y, -z]、体のひねり・傾き・横ずれは符号を逆にする
window.MIRROR=(()=>{
 const ANG=v=>Array.isArray(v)&&v.length>=3?[v[0],-v[1],-v[2],...v.slice(3)]:v;
 const POS=v=>Array.isArray(v)&&v.length>=3?[-v[0],v[1],v[2]]:v;
 const PAIRS=[['armL','armR'],['foreL','foreR'],['handL','handR'],['thighL','thighR'],['shinL','shinR'],['footL','footR'],['_knL','_knR'],['gripL','gripR'],['shOL','shOR']];
 const ANGK=['armL','armR','foreL','foreR','handL','handR','thighL','thighR','shinL','shinR','footL','footR','neck','head','chq'];
 // 肩のずらし shO 系は「外向きが正」の左右共通の書き方（当てる式が側ごとに符号を変える）なので、入れ替えるだけで x は反転しない
 const POSK=[];
 const NEG=['pry','prz','ry','rz','pxo','scrollX','yaw','gunRoll'];
 return s=>{
  for(const[a,b]of PAIRS){const t=s[a];s[a]=s[b];s[b]=t;}
  for(const k of ANGK)if(s[k])s[k]=ANG(s[k]);
  for(const k of POSK)if(s[k])s[k]=POS(s[k]);
  for(const k of NEG)if(typeof s[k]==='number')s[k]=-s[k];
  if(s.gunP)s.gunP=POS(s.gunP);
  if(s.gunR)s.gunR=ANG(s.gunR);
  return s;};
})();
