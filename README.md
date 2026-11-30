# 箱庭スパイアクション 基本姿勢プロト

縦画面の 3D スパイアクション試作。Three.js（0.160.0、CDN 読み込み）を使った 1 ファイルの HTML。

## 操作
- ゲーム本体の操作は 親指 1 本（src/js/thumb.js、docs/SPEC.md 7-13）。tests/mk.sh で作る確かめ用のページと build/build_review_*.py の比較ページは、前の操作（ボタン・固定スティック、window.__classic=1）のまま。ゲームの URL の最後に #classic を付けても前の操作になる
- 手に持つ拳銃・小銃（照準器付き）と のぞいたときの手は src/js/ads_vm.js（build_pp.py が thumb.js の前に入れる。のぞくと カメラが手に持っている銃の照準の真後ろへ寄る）

## フォルダ
- `src/base/disguise-v20.html` … 土台（モデル・骨格・モーション一覧の画面）。ビルドでここに JS を差し込む
- `src/js/` … 追加の JS（下の表）
- `build/` … ビルド用の Python
- `dist/` … できあがった HTML
- `tests/` … Playwright（ヘッドレス Chrome）で動かす確認用スクリプト
- `docs/SPEC.md` … 仕様書（現在の挙動と決まったこと）
- `docs/LOG.md` … これまでの作業記録

## JS の中身
| ファイル | 役割 |
|---|---|
| bendq.js / armext.js | 体の曲げ、腕の伸び |
| mot2.js | 姿勢を解く仕組み（solveP、DEF_POSE、C2 で作るクリップ） |
| clips2.js | モーションの数々（壁際 WALLP、片膝 KNEEL、銃の構え weaponLayer など） |
| crcover.js | 低いしゃがみ歩き、しゃがみ壁際のモーション |
| pad.js | 操作（スティック・姿勢・武器・構え）、動きの帯の切り替え、補間の段、体と銃の振り分け（padLower2 / padWeapon。姿勢の唯一の入口）。毎フレームの処理の順番はこのファイルの先頭に書いてある |
| carry.js | 普段の体と銃（baseLower / baseWeapon）、銃の持ち方（下げ carryPose、ライフルの構え shoulderRifle）、伏せ |
| cover.js | 壁際の状態を 1 か所で管理（wallPre / wallBand / wallPost）: 立ちの張り付き（COV）、しゃがみ壁際（CW）、角で構えるへの出入り、壁際でのスティックの読み方 |
| wallaim.js | 壁際から構える案のモーション（案の比較ページ用） |
| cornaim.js | 壁の角で構える（案C、CA）の関数、張り付き中の構え禁止（caLock） |
| padui.js | 画面のボタン |
| tps.js | TPS の地形・移動・当たり判定 |
| cammodes.js | カメラ（追従、構えの肩越し、壁際の画角、のぞきの回り込み） |

## ビルド（リポジトリの一番上で実行）
```
python3 build/build3.py        # → dist/disguise-v26.html（モーション一覧の画面）
python3 build/build_pp.py      # → dist/posture-proto.html（TPS で操作するプロト）
python3 build/build_review_wa.py  # → dist/review-wallaim.html（壁際から構える 案の比較）
python3 build/build_review_covhold.py  # → dist/review-covhold.html（張り付き中の拳銃の持ち方 案の比較）
python3 build/build_review_aimcam.py  # → dist/review-aimcam.html（構えのカメラ 案の比較）
python3 build/build_review_autoaim.py  # （自動エイムは本体に入れたので作らない）
python3 build/build_review_carryspeed.py  # （案D を本体に入れたので作らない）
python3 build/build_review_doorcam.py  # → dist/review-doorcam.html（ドアを覗くときのカメラ 案の比較）
python3 build/build_review_ui.py  # → dist/review-ui.html（操作画面の整理 案の比較）
python3 build/build_review_tap.py  # → dist/review-tap.html（タップで吹き出し の試作）
python3 build/build_review_thumb.py  # → dist/review-thumb.html（親指 1 本の操作 の試作）
python3 build/build_review_crouchturn.py  # → dist/review-crouchturn.html（しゃがみの向き変えの首・胸の傾き 今まで／直した案）
python3 build/build_review_trigger.py  # → dist/review-trigger.html（親指 1 本の操作 の試作）、dist/review-ambig.html（一意でない動作の分け方 の比較）、dist/review-door.html（ドアの覗き・開け閉め の比較）、dist/review-peekopen.html（覗いてから開けて入る の比較）、dist/review-weapon.html（素手と銃の切り替え の比較）、dist/review-scope.html（SR のスコープ の比較）、dist/review-band.html（武器の帯）、dist/review-fire.html（撃ち方）、dist/review-ads.html（各銃の FPS 視点）
python3 build/build_review_gunlook.py  # → dist/review-gunlook.html（手に持つ銃の見た目 の比較）
python3 build/build_review_hands.py    # → dist/review-hands.html（のぞいたときの手 の比較。ゲームとは別に three.js だけで作る）
python3 build/build_review_rifle.py  # → dist/review-rifle.html（ライフルの長さ 案の比較）
python3 build/build_review_peekcam.py  # → dist/review-peekcam.html（壁の端でのぞいたあとのカメラ 案の比較。案B を本体に入れたので、今は作り直さない）
python3 build/build_review_motions.py  # → dist/review-motions.html（モーション一覧。分類ごとに選んで再生、直したモーションに印）と dist/review-carry.html（担ぎ方の案）
```
build_pp.py は dist/disguise-v26.html を読むので、build3.py を先に実行する。

## 作りの約束
- あとから読み込むファイルで関数を包み直さない（上書きしない）。新しい状態は pad.js の振り分けと cover.js の wallPre に書き足す
- 姿勢が変わる条件は PAD.key（姿勢・帯・武器・構え・壁の側）に入れる。key が変われば補間を通る。key を変えずにグローバルな値で姿勢を切り替えると、ポンと飛ぶ

## 確認（テスト）
1. `.serve/` を作り、その中で `npm install three@0.160.0`（CDN の代わりにローカルの three を使うため）
2. `pip install playwright` と Chrome を用意
3. `bash tests/mk.sh dist/posture-proto.html` で `.serve/index.html` を作り、`bash tests/srv.sh` で 8765 番にサーバーを立てる
4. 例: `python3 tests/catest.py rf stand 11 0 -1`（ライフル・立ちで壁の端まで行って角で構える）、`python3 tests/lktest.py rf stand`（張り付き中の視点と構え禁止）
5. 実際の操作で確かめる（2026-11-27 から）: `FAST=1 bash tests/mk.sh dist/posture-proto.html` のあと
   - `python3 tests/play.py <素手|hg|rf> <stand|crouch> <wall|free>` … 画面のスティックとボタンを本物のタッチで押して、壁際の一連の流れ（wall）や普段の動き（free）を確かめる。飛び（1 フレームだけ極端に動いたところ）とカメラの速さも数える
   - `bash tests/runall.sh [wall|free|all]` … 6 通り（立ち/しゃがみ × 素手/拳銃/ライフル）をまとめて回す。結果は `.serve/play_*.txt`
   - 壁際の決まった確かめ（親指 1 本の操作のゲームそのもの）: `bash tests/mkgame.sh`（.serve/gamereal.html を作る）→ `python3 tests/wall_weapons.py [武器:姿勢,...]`（既定は 素手・拳銃・小銃・狙撃銃 × 立ち・しゃがみ）。**銃・手・カメラを直したら必ず回す**
   - 壁際の 1 コマずつの記録: `python3 tests/wall_debug.py [武器:姿勢,...]`（角で構える・のぞく・やめる のカメラの揺れと照準の点のずれ）、`python3 tests/wall_start.py 武器:姿勢:道:撃ち方,...`（スタートから歩いて 左側の敵を壁の端から狙い、撃って倒すまで。使い方はファイルの先頭）
     - 張り付く → 端でのぞく → 指を離す → 敵をタップで角で構える → のぞく → 撃つ → やめる → 離れる。銃と手の距離の変化（0.08m 未満）・角で構えるときのカメラの行き過ぎ（0.10m 未満）・ページのエラーも見る。画像は `.serve/wall_<武器>_<姿勢>_<場面>.png`
   - FAST=1 は描画だけを軽くする（解像度 1/2・影 512・アンチエイリアスなし）。見た目のスクリーンショットは FAST なしで作り直して撮る
- tests/ の古いスクリプト（catest.py など）は以前の環境から移したもの。パスが合わないところは直してよい
- ヘッドレスの描画は遅く、ゲーム内の時間がゆっくり進むので、待ち時間は長めにとる
