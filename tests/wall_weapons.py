# 壁際の決まった確かめ（2026-11-30 Shuji「やっぱり壁際の挙動がバグりやすいのな」→「実装して」）
# 銃・手・カメラを直したら必ず回す。公開するのと同じゲーム（親指 1 本の操作）を、本物のタッチで動かす
#   準備: bash tests/srv.sh（.serve を 8765 番で配る）と bash tests/mkgame.sh（dist/posture-proto.html の描く解像度だけ下げた写し .serve/gamereal.html）
#   使い方: python3 tests/wall_weapons.py [武器:姿勢,...]   既定は 素手・拳銃・小銃・狙撃銃 × 立ち・しゃがみ
#   武器: none（素手）/ hg / rf / sr、姿勢: stand / crouch。結果は 画面に表で、画像は .serve/wall_<武器>_<姿勢>_<場面>.png
# 流れ: 壁へ押し込んで張り付く → 端の方へ倒してのぞく → 指を離す（のぞいたまま）→ 敵をタップして角で構える → ダブルタップでのぞく → タップで撃つ → 下へはらってやめる → 反対へ倒して壁から離れる
# 調べること:
#   1. 張り付く・端でのぞく・指を離してものぞいたまま・角で構える・のぞく・撃つ・やめる・離れる が それぞれできたか
#   2. 銃が手から離れていないか: 近い方の手（しゃがみ壁際では壁と反対の手で片手持ち）と銃の根元の距離が 張り付いたときから 0.08m 以上変わらない（2026-11-30 銃口の値を書き換えて 銃が手から 0.25m 以上離れて浮いたことがある）
#   3. 角で構えるときのカメラが大回りしないか: 構え始めの 4 秒の位置が 始めと終わりの間から 0.80m 以上はみ出さない（2026-11-30 に直す前は 1〜3m 回り込んでいた）
#   4. ページのエラーがないか
import asyncio,sys,math,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import touch
touch.URL=os.environ.get('GAME_URL','http://localhost:8765/gamereal.html');touch.REC='()=>0'
from touch import *
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','.serve')
T="THUMB.dbg"
W="JSON.stringify({wall:COV.on?'立ち張り付き':CW.on?'しゃがみ壁際':CA.on?'角で構え':'なし',peek:+(COV.on?COV.peek:CW.ep).toFixed(2),latch:THUMB.dbg.latch,band:PAD.band,md:PAD.md})"
VIS="(()=>{const r=[];TPS.enemies.forEach((e,i)=>{if((e.st||'stand')!=='stand')return;const s=THUMB.dbg.scr(i);if(s&&s[0]>20&&s[0]<370&&s[1]>60&&s[1]<700)r.push([i,Math.round(s[0]),Math.round(s[1])]);});return r})()"
CAMLOG="(()=>{window.__cl=[];const c=THUMB.dbg.cam;const T0=performance.now();const f=()=>{const n=performance.now();__cl.push([(n-T0)/1000,c.position.x,c.position.y,c.position.z,PAD.band+(CA.on?'/CA':''),+TPS.pos.x.toFixed(2),+TPS.pos.z.toFixed(2),+(CA.pushE||0).toFixed(2),THUMB.dbg.cs]);if(n-T0<4000)requestAnimationFrame(f);};requestAnimationFrame(f);})()"
NAMES={'none':'素手','hg':'拳銃','rf':'小銃','sr':'狙撃銃'}
async def sdir(g,w):
    return await g.pg.evaluate("""(w)=>{const y=__camC.yaw;const f=[-Math.sin(y),-Math.cos(y)],r=[-f[1],f[0]];return[w[0]*r[0]+w[1]*r[1],-(w[0]*f[0]+w[1]*f[1])];}""",w)
async def push(g,w,m,cond,ms=4000):
    for i in range(ms//150):
        if await g.st(cond):return True
        sx,sy=await sdir(g,w);await g.stick(sx,sy,m);await g.wait(150)
    return bool(await g.st(cond))
async def tapAt(g,x,y):
    g.fingers[3]=(x,y);await g._send('touchStart');await g.wait(60);del g.fingers[3];await g._send('touchEnd')
async def selfTap(g):
    x,y=await g.st(f"{T}.self()");await tapAt(g,x,y);await g.wait(900)
async def swipeDown(g):
    g.fingers[1]=(200,300);await g._send('touchStart');g.fingers[1]=(200,380);await g._send('touchMove');g.fingers[1]=(200,480);await g._send('touchMove');del g.fingers[1];await g._send('touchEnd')
async def gap(g):
    if not await g.st(f"!!{T}.gap"):return None  # 古い版（確かめ用の gap がない）
    s=await g.st(f"{T}.gap()")
    if s=='-':return None
    import json;return json.loads(s)['gunToHand']  # 近い方の手（しゃがみ壁際では 壁と反対の手で片手持ち）
def overshoot(L):
    out=0
    for k in (1,2,3):
        if not isinstance(L[0][k],(int,float)):continue
        v=[r[k] for r in L];a,b=v[0],v[-1];lo,hi=min(a,b),max(a,b);out=max(out,max(v)-hi,lo-min(v))
    return out
async def run(g,wk,st,z=6.0,end=-1):
    R={};sh=lambda n:g.pg.screenshot(path=os.path.join(OUT,f'wall_{wk}_{st}_{n}.png'))
    while await g.st('PAD.st')!=st:await selfTap(g)
    await g.pg.evaluate(f"THUMB.dbg.equip('{'' if wk=='none' else wk}')");await g.wait(800)
    await g.teleport(2.2,z);await g.wait(800)
    R['張り付く']=await push(g,[1,0],.7,"COV.on||CW.on",20000);base=await gap(g);await sh('1')
    R['端でのぞく']=await push(g,[0,end],.7,"(COV.on?COV.peek:CW.ep)>.8",30000);await g.wait(600)
    await g.release();await g.wait(2500);R['指を離してものぞいたまま']=await g.st("THUMB.dbg.latch&&(COV.on?COV.peek:CW.ep)>.8");await sh('2')
    gaps=[]
    if base is not None:gaps.append(('端でのぞく',await gap(g)))
    if wk!='none':
        v=await g.st(VIS)
        if v:
            i,x,y=v[0];await g.pg.evaluate(CAMLOG);await tapAt(g,x,y)
            R['角で構える']=await g.until("CA.on&&PAD.band==='caim'",15000,100);await g.wait(4100);L=await g.pg.evaluate('__cl');R['カメラの行き過ぎ(m)']=round(overshoot(L),3);R['カメラの道']=[[round(r[0],2)]+[round(v,2) for v in r[1:4]]+r[4:] for r in L];await sh('3')
            for k in range(3):
                gaps.append(('角で構える',await gap(g)));await g.wait(500)
            ok=False
            for tries in range(2):
                r=await g.st(f'{T}.retXY()')
                if not r:break
                await tapAt(g,*r);await g.wait(150);await tapAt(g,*r)
                if await g.until(f'{T}.u>=1',8000,100):ok=True;break
                if await g.st('!CA.on'):break
            R['のぞく']=ok
            if ok:
                await g.wait(800);await sh('4');a0=await g.st(f'{T}.ammo');await tapAt(g,195,420);R['撃つ']=await g.until(f'{T}.ammo<{a0}',8000,100);await g.wait(1300)
                await swipeDown(g);R['やめる']=await g.until(f'{T}.u<=0',8000,50);await g.wait(800);await sh('5')
                gaps.append(('やめた後',await gap(g)))
        else:R['角で構える']='見える敵なし'
    if base is not None and gaps:
        d=max(abs(x-base) for _,x in gaps if x is not None);R['銃と手の距離の変化(m)']=round(d,3);R['銃と手の距離(m)']=[('張り付き',base)]+gaps
    R['離れる前']=await g.st(W)
    await push(g,[0,-end],.7,"false",1500);R['端と反対へ倒した後']=await g.st(W);await g.release();await g.wait(400);await push(g,[-1,0],.8,"!(COV.on||CW.on||CA.on)",6000);await g.release();await g.wait(800);R['離れる']=await g.st("!(COV.on||CW.on||CA.on)");R['離れた後']=await g.st(W);await sh('6')
    return R
def judge(k,v):
    if k=='カメラの行き過ぎ(m)':return v<.80  # 大回り（2026-11-30 に直す前は 1〜3m）。なめらかな寄り直し（のぞきのカメラが戻る・角で壁の外へ出る）は 0.3〜0.8m ある
    if k=='銃と手の距離の変化(m)':return v<.08
    return v is True
async def main():
    combos=[a.split(':') for a in sys.argv[1].split(',')] if len(sys.argv)>1 else [[w,s] for w in ['none','hg','rf','sr'] for s in ['stand','crouch']]
    rows=[];allok=True
    async with async_playwright() as p:
        for wk,st in combos:
            g=await open_game(p);g.stk=(195,640);await g.wait(2500);await g.pg.evaluate('window.__FLICK_MS=700;window.__DTAP_MS=900')
            await g.pg.evaluate("window.EAI&&(EAI.on=false)")  # 検査は静止した敵が前提（見張りは aiprobe で確認）
            try:R=await run(g,wk,st)
            except Exception as e:R={'途中で止まった':str(e)[:120]}
            R['エラーなし']=not g.errs
            if g.errs:R['エラー']=g.errs[:2]
            await g.browser.close()
            ng=[k for k,v in R.items() if k not in('エラー','角で構える','銃と手の距離(m)','カメラの道','離れる前','端と反対へ倒した後','離れた後') and not judge(k,v)]
            if R.get('角で構える') not in (True,None,'見える敵なし'):ng.append('角で構える')
            allok&=not ng
            print(f"== {NAMES[wk]} {('立ち' if st=='stand' else 'しゃがみ')}",'OK' if not ng else 'NG: '+'、'.join(ng),flush=True)
            for k,v in R.items():print('   ',k,v,flush=True)
    print('まとめ',('すべて OK' if allok else 'NG あり'))
if __name__=="__main__":asyncio.run(main())
