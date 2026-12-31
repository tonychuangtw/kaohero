#!/usr/bin/env python3
"""plan-sync.py — 上架後把案子頁的數字換成現值（0 token，daily-release.sh 上架成功後叫；2026-12-27 夜檢）。
換三頁：explanations、kaohero-site 的 summary 題數（exp-stats.js --summary-line）；daily-update 的 summary 開頭（組數、放完日、檔數）＋維護記錄補一行。
四頁的 <!-- batch-now --> 區段換成批次現在在不在跑（batch_now.py；2027-01-01 夜檢）。
explanations、data-quality 的 <!-- exp-now --> 區段（未複查卷數、各考試存疑題數）也換成 exp-stats.js --status-line（2026-12-28 夜檢）。
在另一份乾淨的 worktree 裡改再推，線正在改的 ~/TelegramClaude/plans 不會被動到。
用法：python3 tools/plan-sync.py ["上架 …"]     不給說明＝只換數字；--dry 印差異不推"""
import datetime, json, os, re, shutil, subprocess, sys, tempfile
import batch_now
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PLANS = os.path.expanduser(os.environ.get('KH_PLANS', '~/TelegramClaude/plans'))
dry = '--dry' in sys.argv; what = ' '.join(a for a in sys.argv[1:] if a != '--dry')
if what.startswith('-'): sys.exit(f'不認得的參數：{what}（用法：plan-sync.py [--dry] [上架了什麼]）')   # 12/27 有人打 --help，被當成上架內容寫進案子頁
today = (datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(hours=8)).strftime('%Y-%m-%d')
def run(*a, cwd=ROOT): return subprocess.run(a, cwd=cwd, capture_output=True, text=True, timeout=300, check=True).stdout.strip()
STATS = re.compile(r'已上架 [\d,]+ 卷 [\d,]+ 題（詳解.*?）、待上架 [\d,]+ 卷 [\d,]+ 題（[^）]*）')
NOW = re.compile(r'<!-- exp-now -->.*?<!-- /exp-now -->', re.S)
BATCH = re.compile(r'<!-- batch-now -->.*?<!-- /batch-now -->', re.S)
HEAD = re.compile(r'^(summary: ).*?(?=每天自動上架一小批新題庫)', re.M)
def core(s): return re.sub(r'(?<=exp-now -->（)\d+/\d+|(?<=tools/exp-stats\.js（)\d+/\d+', '', s)
def sub1(rx, new, s, page):
    s, n = rx.subn(lambda m: new(m), s, count=1)
    if n != 1: raise SystemExit(f'🔴 plan-sync：{page} 的 summary 格式認不得，沒有改任何一頁')
    return s
def main():
    line = run('node', 'tools/exp-stats.js', '--summary-line')
    st = run('node', 'tools/exp-stats.js', '--status-line')
    bn = batch_now.line()
    q = json.loads(run('node', 'tools/release-next.js', '--summary', '--json'))
    head = (f'待上架 {q["queued"]} 組、{q["preparing"]} 組待寫，每天放 {q["perDay"]} 組，目前能放 {q["ready"]} 組、擋住 {q["blocked"]} 組，能放的到 {q["end"]} 放完、全部解除後估到 {q["endAll"]}；'
            f'現在部署 {q["now"]:,} 檔、含 hold 估 {q["filesWithHold"]:,} 檔、不含 hold 估 {q["files"]:,} 檔，離停止線 {q["stop"]:,} 還剩 {q["stop"] - q["files"]:,} 檔'
            f'{"（⚠ 該把題庫 .js 搬到 R2 了）" if q["tight"] else ""}。')
    def edit(d):
        out = {}
        for page in ('explanations', 'kaohero-site', 'daily-update', 'data-quality'):
            f = os.path.join(d, 'kaohero', page + '.md'); s = open(f, encoding='utf-8').read()
            if page == 'daily-update':
                s = sub1(HEAD, lambda m: m.group(1) + head, s, page)
                if what:
                    s = sub1(re.compile(r'^## 維護記錄\n\n?', re.M), lambda m: f'## 維護記錄\n\n- {today} 自動上架：{what}\n', s, page)
            elif page != 'data-quality':
                s = sub1(STATS, lambda m: line, s, page)
                s = re.sub(r'(tools/exp-stats\.js（)\d+/\d+(）)', lambda m: m.group(1) + f'{int(today[5:7])}/{int(today[8:])}' + m.group(2), s, count=1)
            if page in ('explanations', 'data-quality'):
                s = sub1(NOW, lambda m: f'<!-- exp-now -->（{int(today[5:7])}/{int(today[8:])}，腳本產生）{st}<!-- /exp-now -->', s, page)
            s = sub1(BATCH, lambda m: f'<!-- batch-now -->{bn}<!-- /batch-now -->', s, page)
            if core(s) != core(open(f, encoding='utf-8').read()):   # 只有日期變就不動那頁，「更新日」才有意義（2026-12-28 夜檢）
                out[f] = re.sub(r'^updated: .*$', f'updated: {today}', s, count=1, flags=re.M)
        for f, s in out.items(): open(f, 'w', encoding='utf-8').write(s)
        # data-quality 的總表與存疑表也用腳本換（2026-12-29 夜檢：頁上「還沒寫 0 題」掛了一天，其實有九千多題）
        subprocess.run(['node', 'tools/quality-stat.js', '--page'], cwd=ROOT, env={**os.environ, 'KH_PLANS': d}, capture_output=True, timeout=300, check=True)
    for i in range(3):      # 別條線剛好也在推就重來，每次都從最新的重做
        tmp = tempfile.mkdtemp(prefix='plan-sync-'); d = os.path.join(tmp, 'w')
        try:
            run('git', 'fetch', '-q', 'origin', 'main', cwd=PLANS)
            run('git', 'worktree', 'add', '-q', '--detach', d, 'origin/main', cwd=PLANS)
            edit(d)
            if dry: print(run('git', 'diff', '--unified=0', cwd=d)); return
            if not run('git', 'status', '--porcelain', cwd=d): print('案子頁：數字沒變'); return
            run('git', 'commit', '-q', '-am', f'[{os.environ.get("KH_COMMIT_TAG", "kaohero")}] 案子頁數字自動更新 {today}', cwd=d)
            if subprocess.run(['git', 'push', '-q', 'origin', 'HEAD:main'], cwd=d, capture_output=True, timeout=300).returncode == 0:
                print('案子頁：已更新並推上去'); return
        finally:
            subprocess.run(['git', 'worktree', 'remove', '--force', d], cwd=PLANS, capture_output=True); shutil.rmtree(tmp, ignore_errors=True)
    raise SystemExit('🔴 plan-sync：推 3 次都失敗')
main()
