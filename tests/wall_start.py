# スタートから歩いて、左側の敵（7,4）を壁際から狙う。1 コマずつ記録（wall_debug と同じ見方）
# 2026-11-30 Shuji「特にね、スタートして、左側の敵を壁際から狙うとよくバグる」で作った
#   準備: bash tests/srv.sh と bash tests/mkgame.sh
#   使い方: python3 tests/wall_start.py 武器:姿勢:道:撃ち方[,...]   例: rf:stand:A:hip,rf:crouch:D:ads
#   道 A: スタートから前へ歩き、右へ押して長い壁に張り付き、手前の端でのぞく（立ち用）
#   道 D: 長い壁の手前へ移ってから同じ（しゃがみ用。スタートからまっすぐ歩くと 低い箱でしゃがみ壁際に入る）
#   撃ち方 hip: のぞかずに撃って倒す / ads: のぞいて撃って倒す（どちらも 倒したあとを記録）
#   場面: A 角で構えたまま / B のぞく / E 撃つ / F 倒したあと
import asyncio,sys,os,json
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import wall_weapons as WW
import wall_debug as WD
from touch import *
OUT=WW.OUT
ROUTES={
 # 名前: [(押す世界の向き, 止める条件), ...] 最後の 2 つは 張り付く・端でのぞく
 'A':[([0,1],"TPS.pos.z>5.5"),([1,0],"COV.on||CW.on"),([0,-1],"(COV.on?COV.peek:CW.ep)>.8")],   # 左前の長い壁（x=3.03〜3.38, z=3〜11）の手前の端
 'D':[('tp',[2.4,1.0]),([0,1],"TPS.pos.z>5.5"),([1,0],"COV.on||CW.on"),([0,-1],"(COV.on?COV.peek:CW.ep)>.8")],  # しゃがみ用: 長い壁の手前まで移ってから 前へ歩いて張り付く
}
async def run(g,wk,st,rt,mode):
    tag=f'ws_{wk}_{st}_{rt}_{mode}'
    while await g.st('PAD.st')!=st:await WW.selfTap(g)
    await g.pg.evaluate(f"THUMB.dbg.equip('{wk}')");await g.wait(800)
    steps=ROUTES[rt]
    for k,(w,c) in enumerate(steps):
        if w=='tp':await g.teleport(*c);await g.wait(800);continue
        ok=await WW.push(g,w,.7,c,40000)
        if not ok:return {'止まった':f'{k+1} 番目の動き（{c}）ができない','位置':await g.st("[+TPS.pos.x.toFixed(2),+TPS.pos.z.toFixed(2)]")}
        if k<len(steps)-2:await g.release();await g.wait(500)
    await g.wait(600);await g.release();await g.wait(2500)
    i4=4;s=await g.st(f"THUMB.dbg.scr({i4})")
    if not s or not(10<s[0]<380 and 60<s[1]<760):return {'止まった':'敵(7,4)が画面に見えない','画面':s}
    await g.pg.screenshot(path=os.path.join(OUT,f'{tag}_0.png'))
    await WW.tapAt(g,*s)
    if not await g.until("CA.on&&PAD.band==='caim'",15000,100):return {'止まった':'角で構えられない','状態':await g.st(WW.W)}
    nat=await g.st('CA.nat')
    await g.pg.evaluate("window.__ph='A 角で構えたまま'");await g.pg.evaluate(WD.REC);await WD.shots(g,tag+'_A',4,700);await g.wait(800)
    r=await g.st('THUMB.dbg.retXY()')
    if mode=='hip':
        # のぞかずに撃って倒す（レティクルを 1 回タップ＝1 発。ダブルタップを待つので 0.9 秒あとに出る）
        await g.pg.evaluate("window.__ph='E 撃つ'")
        for k in range(5):
            if await g.st('TPS.enemies[4].down>0'):break
            r=await g.st('THUMB.dbg.retXY()')
            if not r:break
            await WW.tapAt(g,*r);await g.wait(1800)
        await g.pg.evaluate("window.__ph='F 倒したあと'");await WD.shots(g,tag+'_F',4,700)
        r=None
    if mode=='ads' and r:
        await g.pg.evaluate("window.__ph='B のぞく'");await WW.tapAt(g,*r);await g.wait(150);await WW.tapAt(g,*r)
        await g.until('THUMB.dbg.u>=1',8000,50);await g.wait(800)
        await g.pg.evaluate("window.__ph='E 撃つ'")
        for k in range(5):
            if await g.st('TPS.enemies[4].down>0'):break
            await WW.tapAt(g,195,420);await g.wait(1500)
        await g.pg.evaluate("window.__ph='F 倒したあと'");await WD.shots(g,tag+'_F',4,700)
        r=None
    if r:
        await g.pg.evaluate("window.__ph='B のぞく'");await WW.tapAt(g,*r);await g.wait(150);await WW.tapAt(g,*r)
        await g.until('THUMB.dbg.u>0',6000,20);await WD.shots(g,tag+'_B',3,300);await g.until('THUMB.dbg.u>=1',6000,50)
        await g.pg.evaluate("window.__ph='C のぞいたまま'");await WD.shots(g,tag+'_C',2,700)
        await g.pg.evaluate("window.__ph='D やめる';window.__FLICK_MS=1500");await WW.swipeDown(g);await g.pg.evaluate("window.__FLICK_MS=700");await WD.shots(g,tag+'_D',3,500);await g.wait(1200)
    await g.pg.evaluate("window.__recOn=false");L=await g.pg.evaluate('__rec')
    json.dump(L,open(os.path.join(OUT,f'{tag}.json'),'w'))
    res={'自然な側':nat}
    for ph in ['A 角で構えたまま','B のぞく','C のぞいたまま','D やめる','E 撃つ','F 倒したあと']:res[ph]=WD.analyze([r for r in L if r['ph']==ph]) if any(r['ph']==ph for r in L) else '（なし）'
    return res
async def main():
    combos=[a.split(':') for a in sys.argv[1].split(',')]
    async with async_playwright() as p:
        for wk,st,rt,mode in combos:
            g=await open_game(p);g.stk=(195,640);await g.wait(2500);await g.pg.evaluate('window.__FLICK_MS=700;window.__DTAP_MS=900')
            try:R=await run(g,wk,st,rt,mode)
            except Exception as e:R={'途中で止まった':str(e)[:160]}
            print(f"== {WW.NAMES[wk]} {('立ち' if st=='stand' else 'しゃがみ')} 道{rt} {mode}",'エラー' if g.errs else '',g.errs[:2] if g.errs else '',flush=True)
            for ph,a in R.items():
                if isinstance(a,dict):
                    print('  ',ph,flush=True)
                    for k,v in a.items():print('     ',k,v,flush=True)
                else:print('  ',ph,a,flush=True)
            await g.browser.close()
asyncio.run(main())
