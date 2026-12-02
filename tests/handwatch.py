# 右手所持の毎フレーム検査（2026-12-01 Shuji「すべてのアニメーションでフレームごとにコマ撮りして右手から離れていないかを確認して」）
# 通常の歩き・向き替え → 壁に張り付き → 壁沿い移動 → 向き替え×2 → 端でのぞく → （銃なら）左端で構える → のぞく → 撃つ → やめる → 離れる
# を 1 本の流れで動かし、ページ側で描画フレームごとに 手と握りの距離・手と銃の位置を記録して、あとから全コマを判定する。
#   判定A 右手: 持ち替えの時間帯の外では、「握っている（gripR>=0.9）のに右手と握りの距離が 0.09m 超」のコマがないこと。
#          握り直し（grip が 0.3→1 へ滑らかに上がる間、手が握りへ寄っていく約 0.5 秒）は正常。ただし握らないままが 1.5 秒続いたら NG
#   判定B 持ち替え中（逆側の角 CA.on&&!CA.nat の間と、その後 2.5 秒）: どちらかの手が銃の握りのどれかから 0.17m 以内に必ずあること
#          （手渡しの滑り中は手が握りと握りの中間＝銃身の上にあり、近い方の握りから最大 0.15m 離れるのが正しい形）
#   判定C 飛び: 直前 2 コマとも「握っていた」（grip>=0.9）手の距離が 1 コマで 0.15m 以上変わらないこと
#          （離れるワープだけを捕まえる。握っていない手が腕振りで銃のそばを通るのは問題にしない）。銃は世界で 1 コマ 0.45m まで
# 使い方: python3 tests/handwatch.py [姿勢:武器,...]  既定 stand:hg,stand:rf,stand:sr,crouch:hg,crouch:rf,crouch:sr
import asyncio,sys,os,json,math
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import touch
touch.URL=os.environ.get('GAME_URL','http://localhost:8765/gamereal.html');touch.REC='()=>0'
from touch import *
import wall_weapons as WW
REC=r"""(()=>{window.__hw=[];const f=()=>{try{const d=JSON.parse(THUMB.dbg.gap());
 __hw.push([Math.round(performance.now()),PAD.band,(window.CA&&CA.on)?1:0,(window.CA&&CA.on&&CA.nat)?1:0,
  +d.grRhr.toFixed(3),+d.grRhl.toFixed(3),+d.grLhr.toFixed(3),+d.grLhl.toFixed(3),
  d.pos.hr.map(v=>+v.toFixed(3)),d.pos.hl.map(v=>+v.toFixed(3)),d.pos.g0.map(v=>+v.toFixed(3)),
  +window.lastS.gunP[0].toFixed(3),+(PAD.L[PAD.L.length-1].bw||0).toFixed(3),PAD.L.length,
  +(window.lastS.gripR||0).toFixed(2),+(window.lastS.gripL||0).toFixed(2)]);}catch(e){}
 requestAnimationFrame(f);};f();})()"""
def dist(a,b):return math.dist(a,b)
def judge(rows,wk):
    bad=[];noGrip=0
    swap=[False]*len(rows)
    if wk in('rf','sr'):
        last=-1e9
        for i,r in enumerate(rows):
            if r[2] and not r[3]:swap[i]=True;last=r[0]
            elif r[0]-last<2500:swap[i]=True
    for i,r in enumerate(rows):
        t,band=r[0],r[1]
        if swap[i]:
            if min(r[4],r[5],r[6],r[7])>0.17:bad.append((t,band,'持ち替え中どの手も銃にない',min(r[4],r[5],r[6],r[7])))
        else:
            gr=r[14] if len(r)>14 else 1
            if gr>=0.9 and r[4]>0.09:bad.append((t,band,'右手が握りから離れた',r[4]))
            if gr<0.9:
                noGrip=noGrip+ (rows[i][0]-rows[i-1][0] if i>0 else 0)
                if noGrip>1500:bad.append((t,band,'右手が握らないまま1.5秒',round(gr,2)));noGrip=-9e9
            else:noGrip=0
        if i>1 and not swap[i]:
            p=rows[i-1];pp=rows[i-2]  # 持ち替え演出中の手の滑りは判定Bが受け持つ
            for a,b2,gidx,n in((4,5,14,'右手'),(6,7,15,'左手')):
                if len(p)<16 or p[gidx]<0.9 or pp[gidx]<0.9:continue  # 直前 2 コマとも握っていた手だけ
                d=abs(min(r[a],r[b2])-min(p[a],p[b2]))
                if d>0.15:bad.append((t,band,f'{n}と握りの距離が1コマで急変',round(d,2)))
            d=dist(r[10],p[10])
            if d>0.45:bad.append((t,band,'銃が1コマで飛んだ',round(d,2)))
    return bad
async def one(g,st,wk):
    while await g.st('PAD.st')!=st:await WW.selfTap(g)
    await g.pg.evaluate(f"THUMB.dbg.equip('{wk}')");await g.wait(800)
    await g.teleport(2.2,6.0);await g.wait(800)
    await g.pg.evaluate(REC)
    # 通常の歩き・向き替え（壁から離れた所）
    await WW.push(g,[0,1],.7,"false",1800);await WW.push(g,[0,-1],.7,"false",1800);await g.release();await g.wait(400)
    # 張り付き → 壁沿い → 向き替え×2 → 端でのぞく
    await WW.push(g,[1,0],.7,"COV.on||CW.on",20000)
    await WW.push(g,[0,1],.7,"false",1500);await WW.push(g,[0,-1],.7,"false",1500);await WW.push(g,[0,1],.7,"false",1500)
    await WW.push(g,[0,-1],.7,"(COV.on?COV.peek:CW.ep)>.8",30000);await g.wait(600)
    await g.release();await g.wait(1500)
    # 左端で構える → のぞく → 撃つ → やめる（敵が見えるときだけ）
    v=await g.st(WW.VIS)
    if v:
        i,x,y=v[0];await WW.tapAt(g,x,y)
        await g.until("CA.on&&PAD.band==='caim'",15000,100);await g.wait(3000)
        r=await g.st("THUMB.dbg.retXY()")
        if r:
            await WW.tapAt(g,*r);await g.wait(150);await WW.tapAt(g,*r)
            if await g.until("THUMB.dbg.u>=1",8000,100):
                await g.wait(600);a0=await g.st("THUMB.dbg.ammo");await WW.tapAt(g,195,420);await g.until(f"THUMB.dbg.ammo<{a0}",8000,100);await g.wait(1200)
                await WW.swipeDown(g);await g.until("THUMB.dbg.u<=0",8000,50);await g.wait(2600)
    # 離れる
    await WW.push(g,[-1,0],.8,"!(COV.on||CW.on||CA.on)",6000);await g.release();await g.wait(1500)
    rows=json.loads(await g.pg.evaluate("JSON.stringify(__hw)"))
    return rows
async def main():
    combos=[tuple(x.split(':')) for x in (sys.argv[1].split(',') if len(sys.argv)>1 else 'stand:hg,stand:rf,stand:sr,crouch:hg,crouch:rf,crouch:sr'.split(','))]
    allok=True
    async with async_playwright() as p:
        for st,wk in combos:
            g=await open_game(p);await g.wait(2000)
            await g.pg.evaluate("window.__FLICK_MS=700;window.__DTAP_MS=900")
            await g.pg.evaluate("window.EAI&&(EAI.on=false)")  # 検査は静止した敵が前提（見張りは aiprobe で確認）
            rows=await one(g,st,wk)
            bad=judge(rows,wk)
            name=f"{WW.NAMES.get(wk,wk)} {'立ち' if st=='stand' else 'しゃがみ'}"
            json.dump(rows,open(os.path.join(WW.OUT,f'hw_{st}_{wk}.json'),'w'))
            if bad:
                allok=False;print(f"== {name} NG {len(rows)}コマ中 問題 {len(bad)} 件")
                for b in bad[:8]:print('   ',b)
            else:print(f"== {name} OK（{len(rows)}コマ すべて基準内）")
            if g.errs:print('    ページのエラー',g.errs[:1]);allok=False
            await g.browser.close()
    print('まとめ','すべて OK' if allok else 'NG あり')
asyncio.run(main())
