# 壁際の 1 コマずつの記録（2026-11-30 Shuji「壁際でfpsになるとまたバグる。壁際でのリング収縮とそのカメラ追従がやっぱりまだ変。壁際の挙動のデバッグをもっとちゃんとやって」）
# tests/wall_weapons.py は「できたか」を見る。こちらは 角で構えてから のぞいて やめるまでを 1 コマずつ記録して、揺れ・飛び・折り返しを探す
#   準備: bash tests/srv.sh と bash tests/mkgame.sh
#   使い方: python3 tests/wall_debug.py [武器:姿勢,...]（既定は 拳銃・小銃・狙撃銃 × 立ち・しゃがみ）。詳しい記録は .serve/wdbg_<武器>_<姿勢>.json、画像は .serve/wdbg_<武器>_<姿勢>_<場面>_<番号>.png
# 場面: A 角で構えたまま 4 秒（照準の輪が縮む・カメラが敵へ付いていく）/ B ダブルタップでのぞく 3 秒 / C のぞいたまま 2 秒 / D 下へはらってやめる 3 秒
# はらう指の速さ: この環境は 1 コマ 0.1〜0.25 秒と遅く、はらう指の動きの知らせが 0.3 秒ほど空くので、やめる場面だけ はらいと見る時間（__FLICK_MS）を 1.5 秒に延ばす（スマホでは 0.1〜0.15 秒ではらう）
# 1 コマごとに: カメラの位置と向き、照準の輪（大きさ・画面の位置・見えているか）、狙っている敵の画面の位置、のぞく度合い u、帯（caim など）、狙い（CA.off・CA.pitch）
# 調べること（場面ごと）:
#   カメラの向き: 1 コマの最大の回り（°）と、行って戻る折り返し（0.3° 以上の動きが逆向きになる回数）
#   カメラの位置: 1 コマの最大の動き（m）と折り返し（5mm 以上）
#   照準の輪: 大きさが縮んでいる途中で 2px 以上広がった回数（輪がまた広がる）、画面の位置の 1 コマの最大の飛び（px）と折り返し（3px 以上）
#   照準の輪と敵のずれ（px）: 輪の中心が敵の胸からどれだけ離れているか
import asyncio,sys,math,os,json
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import wall_weapons as WW
from touch import *
OUT=WW.OUT;T=WW.T
REC=r"""(()=>{window.__rec=[];window.__recOn=true;const c=THUMB.dbg.cam;const T0=performance.now();const rc=document.querySelector('#ret .c'),ret=document.querySelector('#ret');
 const f=()=>{if(!__recOn)return;const n=performance.now();const d=c.getWorldDirection(c.position.clone());const L=AA.lock;const es=L?THUMB.dbg.scr(TPS.enemies.indexOf(L)):null;const r=THUMB.dbg.retXY();
  const op=+getComputedStyle(ret).opacity;const w=parseFloat(rc.style.width)||0,lx=parseFloat(rc.style.left)||0,ly=parseFloat(rc.style.top)||0;
  __rec.push({t:+((n-T0)/1000).toFixed(3),ph:window.__ph||'',p:[c.position.x,c.position.y,c.position.z],d:[d.x,d.y,d.z],fov:c.fov,ring:{op,w,x:lx,y:ly},es:es?[es[0],es[1]]:null,ret:r?[r[0],r[1]]:null,u:THUMB.dbg.u,band:PAD.band,ca:CA.on,off:CA.off||0,pit:CA.pitch||0,lock:L?TPS.enemies.indexOf(L):-1,aat:AA.t||0,md:PAD.md,pp:[TPS.pos.x,TPS.pos.z],pe:CA.pushE||0,pick:__camC.lastPick?__camC.lastPick.slice():null,acc:__camC.acc?__camC.acc.slice():null,aw:__camC.aw||0,cw:__camC.cw||0,hold:!!__camC.caHold,cs:THUMB.dbg.cs});
  requestAnimationFrame(f);};requestAnimationFrame(f);})()"""
def ang(a,b):
    d=max(-1,min(1,sum(x*y for x,y in zip(a,b))));return math.degrees(math.acos(d))
def flips(v,th):
    d=[b-a for a,b in zip(v,v[1:])];d=[x for x in d if abs(x)>=th];return sum(1 for x,y in zip(d,d[1:]) if x*y<0)
def yawpit(d):return math.degrees(math.atan2(d[0],d[2])),math.degrees(math.asin(max(-1,min(1,d[1]))))
def unwrap(v):
    o=[v[0]]
    for x in v[1:]:
        y=x
        while y-o[-1]>180:y-=360
        while y-o[-1]<-180:y+=360
        o.append(y)
    return o
def analyze(L):
    out={}
    if len(L)<3:return {'コマ数':len(L)}
    out['コマ数']=len(L);out['1 コマの平均(秒)']=round((L[-1]['t']-L[0]['t'])/(len(L)-1),3)
    yaw=unwrap([yawpit(r['d'])[0] for r in L]);pit=[yawpit(r['d'])[1] for r in L]
    out['カメラの向き 1 コマの最大(°)']=round(max(ang(a['d'],b['d']) for a,b in zip(L,L[1:])),2)
    out['カメラの向き 折り返し(左右/上下)']=[flips(yaw,.3),flips(pit,.3)]
    out['カメラの位置 1 コマの最大(m)']=round(max(math.dist(a['p'],b['p']) for a,b in zip(L,L[1:])),3)
    out['カメラの位置 折り返し(x/y/z)']=[flips([r['p'][k] for r in L],.005) for k in range(3)]
    R=[r for r in L if r['ring']['op']>.5]
    if len(R)>2:
        ws=[r['ring']['w'] for r in R];grow=sum(1 for a,b in zip(ws,ws[1:]) if b-a>=2)
        out['照準の輪 大きさ(px) 始め→終わり']=[round(ws[0]),round(ws[-1])];out['照準の輪 また広がった回数']=grow
        xs=[r['ring']['x'] for r in R];ys=[r['ring']['y'] for r in R]
        out['照準の輪 画面の位置 1 コマの最大の飛び(px)']=round(max(math.hypot(b['ring']['x']-a['ring']['x'],b['ring']['y']-a['ring']['y']) for a,b in zip(R,R[1:])),1)
        out['照準の輪 位置の折り返し(左右/上下)']=[flips(xs,3),flips(ys,3)]
        E=[r for r in R if r['es']]
        if E:out['照準の輪と敵のずれ 最大(px)']=round(max(math.hypot(r['ring']['x']-r['es'][0],r['ring']['y']-r['es'][1]) for r in E),1)
    us=[r['u'] for r in L];out['のぞく度合い u 始め→終わり']=[round(us[0],2),round(us[-1],2)]
    bands=[];[bands.append(r['band']+('/CA' if r['ca'] else '')) for r in L if not bands or bands[-1]!=r['band']+('/CA' if r['ca'] else '')];out['帯の移り変わり']=bands
    locks=[];[locks.append(r['lock']) for r in L if not locks or locks[-1]!=r['lock']];out['狙っている敵の移り変わり']=locks
    return out
async def shots(g,tag,n,dt):
    for i in range(n):
        await g.pg.screenshot(path=os.path.join(OUT,f'wdbg_{tag}_{i}.png'));await g.wait(dt)
async def run(g,wk,st):
    tag=f'{wk}_{st}'
    while await g.st('PAD.st')!=st:await WW.selfTap(g)
    await g.pg.evaluate(f"THUMB.dbg.equip('{wk}')");await g.wait(800);await g.teleport(2.2,6.0);await g.wait(800)
    await WW.push(g,[1,0],.7,"COV.on||CW.on",20000);await WW.push(g,[0,-1],.7,"(COV.on?COV.peek:CW.ep)>.8",30000);await g.wait(600);await g.release();await g.wait(2500)
    v=await g.st(WW.VIS)
    if not v:return {'止まった':'見える敵なし'}
    i,x,y=v[0];await WW.tapAt(g,x,y)
    if not await g.until("CA.on&&PAD.band==='caim'",15000,100):return {'止まった':'角で構えられない'}
    await g.pg.evaluate("window.__ph='A 角で構えたまま'");await g.pg.evaluate(REC);await shots(g,tag+'_A',4,700);await g.wait(800)
    r=await g.st(f'{T}.retXY()')
    if r:
        await g.pg.evaluate("window.__ph='B のぞく'");await WW.tapAt(g,*r);await g.wait(150);await WW.tapAt(g,*r)
        await g.until(f'{T}.u>0',6000,20);await shots(g,tag+'_B',3,300);await g.until(f'{T}.u>=1',6000,50)
        await g.pg.evaluate("window.__ph='C のぞいたまま'");await shots(g,tag+'_C',2,700)
        await g.pg.evaluate("window.__ph='D やめる';window.__FLICK_MS=1500");await WW.swipeDown(g);await g.pg.evaluate("window.__FLICK_MS=700");await shots(g,tag+'_D',3,500);await g.wait(1200)
    await g.pg.evaluate("window.__recOn=false");L=await g.pg.evaluate('__rec')
    json.dump(L,open(os.path.join(OUT,f'wdbg_{tag}.json'),'w'))
    res={}
    for ph in ['A 角で構えたまま','B のぞく','C のぞいたまま','D やめる']:
        res[ph]=analyze([r for r in L if r['ph']==ph])
    return res
async def main():
    combos=[a.split(':') for a in sys.argv[1].split(',')] if len(sys.argv)>1 else [[w,s] for w in ['hg','rf','sr'] for s in ['stand','crouch']]
    async with async_playwright() as p:
        for wk,st in combos:
            g=await open_game(p);g.stk=(195,640);await g.wait(2500);await g.pg.evaluate('window.__FLICK_MS=700;window.__DTAP_MS=900')
            try:R=await run(g,wk,st)
            except Exception as e:R={'途中で止まった':str(e)[:160]}
            print(f"== {WW.NAMES[wk]} {('立ち' if st=='stand' else 'しゃがみ')}",'エラー' if g.errs else '',g.errs[:2] if g.errs else '',flush=True)
            for ph,a in R.items():
                print('  ',ph,flush=True)
                if isinstance(a,dict):
                    for k,v in a.items():print('     ',k,v,flush=True)
                else:print('     ',a)
            await g.browser.close()
if __name__=='__main__':asyncio.run(main())
