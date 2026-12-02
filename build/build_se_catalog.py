# SE 候補の台帳: スロット（音の置き場）ごとに 3 候補。取得→長さ検査→meta.json
# 出どころ: kenney(CC0) / mixkit(Mixkit Free License) / opengameart(CC0) / bigsoundbank(自由利用)
import os,json,subprocess,glob,shutil
B='/tmp/claude-0/-home-user-stealth/7e725119-88df-53a3-b20f-80f82e205248/scratchpad/se'
DL=B+'/dl';OUT=B+'/files';os.makedirs(OUT,exist_ok=True)
UA='Mozilla/5.0 (X11; Linux x86_64; rv:122.0) Gecko/20100101 Firefox/122.0'
def K(name):  # kenney のファイル名 → 展開済みパス
    hits=glob.glob(DL+f'/k_*/**/{name}',recursive=True)
    assert hits,name
    return ('kenney','CC0',hits[0],name)
def MK(i,t): return ('mixkit','Mixkit Free',f'https://assets.mixkit.co/active_storage/sfx/{i}/{i}-preview.mp3',t)
def OGA(u,t):return ('opengameart','CC0',u,t)
def BSB(i,t):return ('bigsoundbank','Free (BigSoundBank)',f'https://bigsoundbank.com/UPLOAD/mp3/{i}.mp3',t)

SLOTS=[
('A 移動・姿勢',[
 ('walk','立ち歩きの足音（1歩ごと）',.7,[K('footstep_concrete_000.ogg'),K('footstep_wood_000.ogg'),K('footstep09.ogg')]),
 ('run','走りの足音（強めの1歩）',.7,[K('footstep_concrete_002.ogg'),K('footstep_wood_003.ogg'),MK(1922,'Heavy grass step')]),
 ('sneak','しゃがみ忍び歩き（柔らかい1歩）',.9,[K('footstep_carpet_000.ogg'),K('footstep_grass_000.ogg'),MK(1920,'Grass step')]),
 ('crawl','ほふく前進（ひと掻きの衣擦れ）',1.4,[K('cloth1.ogg'),K('cloth3.ogg'),K('cloth4.ogg')]),
 ('posture','姿勢の切り替え（立ち⇄しゃがみ⇄伏せ）',1.2,[K('cloth2.ogg'),K('clothBelt.ogg'),K('cloth1.ogg')]),
 ('vault','乗り越え（手をつく→着地）',1.3,[K('impactWood_light_001.ogg'),K('impactPlank_medium_000.ogg'),K('impactSoft_medium_000.ogg')]),
 ('wallstick','壁に張り付く（背中が壁に付く）',1.0,[K('cloth4.ogg'),K('impactSoft_medium_001.ogg'),K('clothBelt2.ogg')]),
 ('peek','壁の端からのぞく（小さな衣擦れ）',1.0,[K('cloth2.ogg'),K('scratch_004.ogg'),K('scratch_002.ogg')]),
]),
('B 銃',[
 ('shot_hg','拳銃の発砲（1発）',3.2,[BSB('0437','Shot Beretta M12 9mm'),OGA('https://opengameart.org/sites/default/files/gunshot.mp3','Gunshot sound effect'),OGA('https://opengameart.org/sites/default/files/22%20Pistol.wav','Gunshots: 22 Pistol')]),
 ('shot_rf','小銃の発砲（1発）',3.2,[BSB('0438','Shot .357 Magnum'),OGA('https://opengameart.org/sites/default/files/22%20Magnum.wav','Gunshots: 22 Magnum'),MK(1662,'Game gun shot')]),
 ('shot_sr','狙撃銃の発砲（1発・重め）',4.5,[BSB('0397','Winchester Magnum XTR'),OGA('https://opengameart.org/sites/default/files/Black%20Powder.wav','Gunshots: Black Powder'),OGA('https://opengameart.org/sites/default/files/22%20Magnum.wav','Gunshots: 22 Magnum')]),
 ('reload_hg','拳銃のリロード',2.4,[OGA('https://opengameart.org/sites/default/files/reload.wav','Handgun Reload'),OGA('https://opengameart.org/sites/default/files/clipload2.wav','Clip load 2'),MK(1664,'Handgun release')]),
 ('reload_rf','小銃のリロード',2.8,[OGA('https://opengameart.org/sites/default/files/assaultriflereload1_0.wav','Assault rifle reload'),OGA('https://opengameart.org/sites/default/files/gunreload1.wav','Gun reload 1'),MK(1668,'Handgun movement')]),
 ('bolt','狙撃銃のボルト操作（1発ごと）',1.8,[OGA('https://opengameart.org/sites/default/files/shotguncock_0.wav','Shotgun cock'),MK(1659,'Shotgun pump'),MK(1665,'Shotgun hard pump')]),
 ('equip','武器を取り出す・構え上げ',1.2,[K('beltHandle1.ogg'),K('metalClick.ogg'),MK(1660,'Handgun click')]),
 ('scope','スコープに入る・出る',1.5,[MK(1433,'Camera lens shutter'),K('minimize_004.ogg'),K('maximize_004.ogg')]),
 ('impact_wall','着弾（壁・箱・柱）',1.0,[K('impactMining_000.ogg'),K('impactPlank_medium_002.ogg'),K('impactGeneric_light_002.ogg')]),
 ('hit_enemy','敵に命中',1.0,[K('impactPunch_medium_000.ogg'),MK(2153,'Body punch quick hit'),MK(2148,'Weak hit impact')]),
 ('enemy_down','敵が倒れる（どさっ）',1.6,[K('impactSoft_heavy_000.ogg'),MK(2498,'Body falling into the sand'),MK(753,'Heavy fall into mud')]),
]),
('C 近接・制圧',[
 ('choke','背後から絞める（力み）',2.8,[MK(2174,'Voice from effort to punch'),K('cloth3.ogg'),MK(2173,'Fighting man voice of pain')]),
 ('throw','上手投げの振り回し（風切り）',1.8,[MK(1490,'Fast whoosh transition'),MK(1491,'Arrow whoosh'),BSB('0128','Sword Through the Air')]),
 ('throw_land','投げの落下（叩きつけ）',1.8,[K('impactSoft_heavy_002.ogg'),MK(2498,'Body falling into the sand'),MK(2155,'Impact of a strong punch')]),
 ('carry_up','担ぎ上げ（よいしょ）',1.8,[K('dropLeather.ogg'),K('clothBelt.ogg'),MK(2170,'Effort man voice')]),
 ('hide','木箱に隠す（ふたの開け閉め）',2.0,[K('doorClose_4.ogg'),K('impactWood_medium_002.ogg'),K('metalLatch.ogg')]),
]),
('D ドア',[
 ('door_open','ドアを開ける',3.0,[K('doorOpen_1.ogg'),K('doorOpen_2.ogg'),MK(195,'Creaky door open')]),
 ('door_close','ドアが閉まる',3.0,[K('doorClose_1.ogg'),MK(196,'Door hard shut'),MK(192,'Cabinet door closing')]),
 ('door_peek','ドアを少し開けて覗く（きしみ）',2.0,[K('creak1.ogg'),K('creak3.ogg'),MK(337,'Wooden floorboard creak')]),
]),
('E 敵の反応',[
 ('sus_q','？ 不審（ん？）',1.2,[K('question_001.ogg'),K('question_003.ogg'),MK(2356,'Dry pop up alert')]),
 ('spot','！ 発見',1.4,[MK(2866,'Digital quick tone'),K('error_004.ogg'),MK(2868,'Double beep tone alert')]),
 ('shout','仲間を呼ぶ（叫び）',1.8,[MK(2175,'Battle man scream'),MK(2171,'Fighting man voice 1'),MK(2172,'Fighting man voice 2')]),
]),
('F 被弾・結末',[
 ('hurt','被弾（自分が撃たれた）',1.3,[K('impactPunch_heavy_001.ogg'),MK(2151,'Soft quick punch'),MK(2165,'Short punch in the face')]),
 ('dead','やられ（見つかってしまった…）',6.0,[('kenney','CC0','LOSE1','jingle 1'),('kenney','CC0','LOSE2','jingle 2'),MK(2974,'Orchestral emergency alarm')]),
 ('retry','もう一度（やり直しの決定）',1.4,[K('confirmation_001.ogg'),K('select_005.ogg'),MK(2867,'Confirmation tone')]),
]),
('G UI',[
 ('ui_move','武器カルーセルを送る（1コマ）',0.7,[K('tick_001.ogg'),K('click_002.ogg'),K('back_002.ogg')]),
 ('ui_equip','装備を決定',0.8,[K('confirmation_002.ogg'),K('switch_002.ogg'),K('click_005.ogg')]),
 ('ui_map','見取り図の開閉',0.8,[K('maximize_006.ogg'),K('minimize_006.ogg'),K('toggle_002.ogg')]),
 ('ui_target','敵をタップ（構え開始）',1.0,[K('select_002.ogg'),K('pluck_001.ogg'),MK(1660,'Handgun click')]),
]),
]
# やられ用: music-jingles から「負け」っぽい名前を探す（なければ HIT/NES の先頭）
loses=sorted(glob.glob(DL+'/k_music-jingles/**/*[Ll]ose*.ogg',recursive=True))
pool=loses if len(loses)>=2 else sorted(glob.glob(DL+'/k_music-jingles/**/jingles_*.ogg',recursive=True))
for grp,slots in SLOTS:
    for s in slots:
        if s[0]=='dead':
            c=s[3]
            c[0]=('kenney','CC0',pool[0],os.path.basename(pool[0]))
            c[1]=('kenney','CC0',pool[1] if len(pool)>1 else pool[0],os.path.basename(pool[1] if len(pool)>1 else pool[0]))
print('やられ候補:',[os.path.basename(p) for p in pool[:4]])

def fetch(url,dst):
    if os.path.exists(dst) and os.path.getsize(dst)>400:return True
    r=subprocess.run(['curl','-s','--compressed','-A',UA,'--max-time','40','-o',dst,url])
    return os.path.exists(dst) and os.path.getsize(dst)>400
def dur(path):
    try:
        if path.endswith(('.ogg','.wav','.flac')):
            import soundfile as sf
            with sf.SoundFile(path) as f:return len(f)/f.samplerate
        else:
            from mutagen import File
            m=File(path);return m.info.length
    except Exception as e:return -1
meta=[];bad=[]
for grp,slots in SLOTS:
    g={'group':grp,'slots':[]}
    for sid,desc,mx,cands in slots:
        row={'id':sid,'desc':desc,'max':mx,'cands':[]}
        for i,(src,lic,ref,label) in enumerate(cands):
            ext='.ogg' if (src=='kenney' or ref.endswith('.ogg')) else ('.wav' if ref.endswith('.wav') else '.mp3')
            fn=f'{sid}_{i}{ext}';dst=os.path.join(OUT,fn)
            ok=False
            if src=='kenney':shutil.copy(ref,dst);ok=True
            else:ok=fetch(ref,dst)
            d=dur(dst) if ok else -1
            row['cands'].append({'file':fn,'src':src,'lic':lic,'label':label,'dur':round(d,2) if d>0 else d,'ref':ref if src!='kenney' else 'kenney/'+label})
            if not ok or d<=0:bad.append((sid,i,'取得失敗' if not ok else '長さ不明',ref))
            elif d>mx:bad.append((sid,i,f'長すぎ {d:.2f}s > {mx}s',label))
    # ↑インデント修正用
        g['slots'].append(row)
    meta.append(g)
json.dump(meta,open(B+'/meta.json','w'),ensure_ascii=False,indent=1)
print('スロット数',sum(len(g["slots"]) for g in meta),'ファイル数',sum(len(s["cands"]) for g in meta for s in g["slots"]))
print('== 問題',len(bad))
for b in bad:print('  ',b)
