# 箱庭スパイアクション 基本姿勢プロト

縦画面の 3D スパイアクション試作。Three.js（0.160.0、CDN 読み込み）を使った 1 ファイルの HTML。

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
| pad.js | 操作（スティック・姿勢・武器・構え）と動きの帯（idle / turn / walk / run など）の切り替え |
| carry.js | 銃の持ち方（下げ carryPose、ライフルの構え shoulderRifle、padWeapon） |
| cover.js | 立ちの張り付き（COV）、しゃがみ壁際（CW） |
| wallaim.js | 壁際から構える案のモーション（案の比較ページ用） |
| cornaim.js | 壁の角で構える（案C、CA）、張り付き中の構え禁止 |
| padui.js | 画面のボタン |
| tps.js | TPS の地形・移動・当たり判定 |
| cammodes.js | カメラ（追従、構えの肩越し、壁際の画角、のぞきの回り込み） |

## ビルド（リポジトリの一番上で実行）
```
python3 build/build3.py        # → dist/disguise-v26.html（モーション一覧の画面）
python3 build/build_pp.py      # → dist/posture-proto.html（TPS で操作するプロト）
python3 build/build_review_wa.py  # → dist/review-wallaim.html（壁際から構える 案の比較）
```
build_pp.py は dist/disguise-v26.html を読むので、build3.py を先に実行する。

## 確認（テスト）
1. `.serve/` を作り、その中で `npm install three@0.160.0`（CDN の代わりにローカルの three を使うため）
2. `pip install playwright` と Chrome を用意
3. `bash tests/mk.sh dist/posture-proto.html` で `.serve/index.html` を作り、`bash tests/srv.sh` で 8765 番にサーバーを立てる
4. 例: `python3 tests/catest.py rf stand 11 0 -1`（ライフル・立ちで壁の端まで行って角で構える）、`python3 tests/lktest.py rf stand`（張り付き中の視点と構え禁止）
- テストスクリプトは以前の環境（/tmp）から移したもの。パスが合わないところは直してよい
- ヘッドレスの描画は遅く、ゲーム内の時間がゆっくり進むので、待ち時間は長めにとる
