# 実際の操作で確かめるための道具（Playwright + Chrome の本物のタッチ入力）
# - スティック: 画面左下のスティックを指で押さえて倒す（倒したまま保つ）。ボタン: 別の指でタップ
# - 飛びの検出: 毎フレーム、手・頭・足・銃口・カメラの位置を記録し、前後のフレームより極端に大きく動いたフレームを「飛び」として数える
import asyncio,json,math
from playwright.async_api import async_playwright
URL='http://localhost:8765/'+__import__('os').environ.get('PAGE','index.html')
CHROME='/usr/bin/google-chrome'
VW,VH=390,760

REC=r"""()=>{const D=window.__dbg,V=D.T.Vector3;const R=window.__rec={f:[]};
 // ゲームの1フレームの最後（カメラまで動かしたあと）に呼ばれる。dt はゲームが使った時間
 window.__recHook=(dt)=>{D.root.updateMatrixWorld(true);const P=TPS.pos;const pts={};
  for(const n of['handL','handR','head','footL','footR'])if(D.B[n])pts[n]=D.B[n].getWorldPosition(new V()).sub(P).toArray();
  if(window.lastS&&lastS.gunType){const G=D.GUN[lastS.gunType];if(G.g.visible)pts.gun=G.g.localToWorld(new V(...G.muz)).sub(P).toArray();}
  pts.cam=__c.camera.position.clone().sub(P).toArray();
  const tp=window.__tp;window.__tp=0;R.f.push({dt,tp,k:PAD.key,b:PAD.band,L:(PAD.L||[]).length,p:pts});if(R.f.length>40000)R.f.shift();};}"""
# 飛び: あるフレームの速さ（移動量÷そのフレームの時間）が、前後2フレームずつの速さの平均の 4 倍以上で、移動量が 2.5cm 以上（カメラは 6cm 以上）
# （ヘッドレスの描画は時々1フレームが長くなるので、移動量そのものではなく速さで比べる。体の位置 root はテストの瞬間移動があるので見ない）
POPS=r"""(from)=>{const F=__rec.f.slice(from||0);const out=[];const names=['handL','handR','head','footL','footR','gun','cam'];
 const d=(i,n)=>{const a=F[i-1]&&F[i-1].p[n],b=F[i]&&F[i].p[n];if(!a||!b)return null;return Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]);};const v=(i,n)=>{const x=d(i,n);return x==null||!F[i]?null:x/Math.max(.004,F[i].dt);};
 for(let i=3;i<F.length-2;i++)for(const n of names){const x=d(i,n);if(x==null)continue;const nb=[v(i-2,n),v(i-1,n),v(i+1,n),v(i+2,n)].filter(q=>q!=null);if(nb.length<3)continue;
  const avg=nb.reduce((a,b)=>a+b,0)/nb.length;const th=n==='cam'?.06:.025;if(F[i].tp||F[i-1].tp)continue;if(x>th&&v(i,n)>4*avg+.3)out.push({frame:from+i,part:n,move:+x.toFixed(3),around:+avg.toFixed(3),key:F[i].k,prevKey:F[i-1].k,band:F[i].b});}
 return out;}"""

class Game:
    def __init__(s,pg,cdp):s.pg=pg;s.cdp=cdp;s.fingers={};s.stk=None
    async def _send(s,typ):
        pts=[{'x':x,'y':y,'id':i} for i,(x,y) in s.fingers.items()]
        await s.cdp.send('Input.dispatchTouchEvent',{'type':typ,'touchPoints':pts})
    async def stick_center(s):
        if not s.stk:
            r=await s.pg.evaluate("(()=>{const r=document.getElementById('stk').getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]})()")
            s.stk=r
        return s.stk
    # スティックを倒す: sx（右 +）、sy（下 +）は -1..1、m は倒す量
    async def stick(s,sx,sy,m=.7):
        cx,cy=await s.stick_center();l=math.hypot(sx,sy) or 1;R=50
        x,y=cx+sx/l*m*R,cy+sy/l*m*R
        if 1 not in s.fingers:
            s.fingers[1]=(cx,cy);await s._send('touchStart')
        s.fingers[1]=(x,y);await s._send('touchMove')
    async def release(s):
        if 1 in s.fingers:
            del s.fingers[1];await s._send('touchEnd')
    async def tap(s,sel):
        r=await s.pg.evaluate(f"(()=>{{const e=document.querySelector('{sel}');const r=e.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2,getComputedStyle(e).pointerEvents]}})()")
        s.fingers[2]=(r[0],r[1]);await s._send('touchStart');await s.pg.wait_for_timeout(80)
        del s.fingers[2];await s._send('touchEnd')
    async def press(s,sel):# 押したまま（撃つ）
        r=await s.pg.evaluate(f"(()=>{{const r=document.querySelector('{sel}').getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]}})()")
        s.fingers[2]=(r[0],r[1]);await s._send('touchStart')
    async def unpress(s):
        if 2 in s.fingers:del s.fingers[2];await s._send('touchEnd')
    # 世界の向き w=[x,z] へ進みたいとき、いまの画面で見てどちらへ倒すか（人が画面を見て決めるのと同じ）
    async def screen_dir(s,w):
        return await s.pg.evaluate("""(w)=>{const c=__c.camera.position,t=__c.controls.target;const fx=t.x-c.x,fz=t.z-c.z,fl=Math.hypot(fx,fz);const f=[fx/fl,fz/fl],r=[-f[1],f[0]];
          return[w[0]*r[0]+w[1]*r[1],-(w[0]*f[0]+w[1]*f[1])];}""",w)
    # 人と同じように画面を見ながら向きを直して倒し続ける（steer=False なら指を動かさない）
    async def hold(s,w,cond,ms,m=.7,steer=True):
        sx,sy=await s.screen_dir(w);await s.stick(sx,sy,m)
        for i in range(ms//300):
            if await s.pg.evaluate(cond):return True
            await s.pg.wait_for_timeout(300)
            if steer:
                sx,sy=await s.screen_dir(w);await s.stick(sx,sy,m)
        return bool(await s.pg.evaluate(cond))
    async def teleport(s,x,z):await s.pg.evaluate(f"(()=>{{window.__tp=1;TPS.pos.set({x},0,{z});}})()")
    async def st(s,js):return await s.pg.evaluate(js)
    async def wait(s,ms):await s.pg.wait_for_timeout(ms)
    async def until(s,js,ms,step=100):
        for i in range(ms//step):
            if await s.pg.evaluate(js):return True
            await s.pg.wait_for_timeout(step)
        return bool(await s.pg.evaluate(js))
    async def nframes(s):return await s.pg.evaluate("__rec.f.length")
    async def pops(s,frm=0):return await s.pg.evaluate(POPS,frm)

async def open_game(p):
    b=await p.chromium.launch(executable_path=CHROME,args=['--use-gl=swiftshader','--enable-unsafe-swiftshader'])
    ctx=await b.new_context(viewport={'width':VW,'height':VH},has_touch=True,is_mobile=True,device_scale_factor=1)
    pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(URL);await pg.wait_for_timeout(5000)
    cdp=await ctx.new_cdp_session(pg);g=Game(pg,cdp);g.errs=errs;g.browser=b
    await pg.evaluate(REC)
    return g
