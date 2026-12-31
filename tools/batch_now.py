#!/usr/bin/env python3
"""batch_now.py — 詳解總複查批次現在在不在跑，產一句現況（0 token；2027-01-01 夜檢：批次 04:03 停了，四頁還寫「開 6 條」）。
案子頁的 <!-- batch-now --> 區段由 plan-sync.py 換成這句，blockers-check.py 比對；exp-review-all.sh 開跑與停下時會叫 plan-sync。
用法：python3 tools/batch_now.py      KH_BATCH=run／stop 可指定狀態（批次自己收尾時用，那時 unit 還算在跑）"""
import os, re, subprocess
LOG = os.path.expanduser(os.environ.get('EXP_REVIEW_LOG', '~/.claude/exp-review.log'))
NAMES = {'first': '指定卷', 'pha': '藥師', 'jan': '1 月考科', 'law': '法規科目', 'rest': '其餘已上架', 'held': '待上架', 'blank': '空白題補寫'}
def line():
    st = os.environ.get('KH_BATCH') or ('run' if subprocess.run(['systemctl', '--user', 'is-active', '-q', 'exp-review']).returncode == 0 else 'stop')
    rd = lambda f: open(f, encoding='utf-8', errors='ignore').read() if os.path.exists(f) else ''
    if st == 'run':
        go = [NAMES[s] for s in rd(os.path.expanduser('~/.claude/exp-review.go')).split() if s in NAMES]
        return f'詳解總複查批次正在跑{"（核准的段：" + "、".join(go) + "）" if go else ""}。'
    m = re.findall(r'^(\d\d)/(\d\d) (\d\d:\d\d) ([^\n]*?) 停下：(\d+)／(\d+) 份', rd(LOG), re.M)
    if not m: return '詳解總複查批次沒有在跑。'
    a, b, t, seg, x, y = m[-1]
    return f'詳解總複查批次沒有在跑：{int(a)}/{int(b)} {t} 停在「{seg.strip()}」{int(x):,}／{int(y):,} 份，剩 {int(y) - int(x):,} 份。'
if __name__ == '__main__': print(line())
