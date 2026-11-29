# 操作画面の整理 案の比較ページ（2026-11-29 Shuji「操作含めuiをもっとスマートにしたい。ボタンが多すぎる。案があれば出して」）
# build/ui/review_ui.html に、ゲームの画面の写真（build/ui/bg.jpg ＝ ボタンを消した画面、now.jpg ＝ 今の画面）を埋め込む。ゲームのソースは変えない
import base64
s=open('build/ui/review_ui.html').read()
d=lambda p:'data:image/jpeg;base64,'+base64.b64encode(open(p,'rb').read()).decode()
s=s.replace('__BG__',d('build/ui/bg.jpg')).replace('__NOW__',d('build/ui/now.jpg'))
open('dist/review-ui.html','w').write(s);print('ok',len(s))
