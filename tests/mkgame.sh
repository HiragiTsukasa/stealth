#!/bin/bash
# 公開するゲーム（dist/posture-proto.html）の、確かめ用の写し .serve/gamereal.html を作る（親指 1 本の操作のまま）
# 見比べページにも使える: bash tests/mkgame.sh dist/review-cacam.html cacam.html（.serve/cacam.html を作る）
# 変えるのは three.js の読み込み先（手元）と、描く解像度・影の細かさ・なめらかにする処理だけ（確かめの環境が遅いため）
cd "$(dirname "$0")/.."
sed -e 's#https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js#./node_modules/three/build/three.module.js#' \
    -e 's#https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/#./node_modules/three/examples/jsm/#' \
    -e 's#antialias:true#antialias:false#' \
    -e 's#renderer.setPixelRatio(Math.min(2,devicePixelRatio||1));#renderer.setPixelRatio(.6);#' \
    -e 's#key.shadow.mapSize.set(2048,2048)#key.shadow.mapSize.set(512,512)#' \
    "${1:-dist/posture-proto.html}" > ".serve/${2:-gamereal.html}"
echo "ok .serve/${2:-gamereal.html}"
