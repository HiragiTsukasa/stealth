# 6通り × 壁際・普段 をまとめて回す（3つずつ並べて）。結果は .serve/play_*.txt
# 使い方: bash tests/runall.sh [wall|free|all]
cd "$(dirname "$0")/.."
which=${1:-all}
jobs=()
for mode in wall free; do
 [ "$which" != all ] && [ "$which" != $mode ] && continue
 for st in stand crouch; do for wp in 素手 hg rf; do jobs+=("$wp $st $mode"); done; done
done
run(){ set -- $1; timeout 1500 python3 tests/play.py $1 $2 $3 > .serve/play_$1_$2_$3.txt 2>&1; }
i=0
for j in "${jobs[@]}"; do run "$j" & i=$((i+1)); if [ $((i%3)) -eq 0 ]; then wait; fi; done; wait
for j in "${jobs[@]}"; do set -- $j; echo "== $1 $2 $3"; grep -v "^○" .serve/play_$1_$2_$3.txt; done
