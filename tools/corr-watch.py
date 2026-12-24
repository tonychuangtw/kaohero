#!/usr/bin/env python3
"""剛收的考試每天補抓更正答案（考選部在考後幾週才公布，收卷當時多半還沒有）。daily-release.sh 叫的，0 token。

用法：python3 tools/corr-watch.py [--dry]      沒有新東西就什麼都不印；--dry 核對完把抓到的檔刪掉、不記狀態（12/25：試跑把檔留下，正式跑就不會再通知）
tools/corr-watch.json：{考試代碼: 查到哪天}。收新考期時加一行，收卷日起 45 天；到期印一次「停止」。
抓到 → 存成 _m.pdf、跑 corr-check.py 核對，印「📝 …」。只核對不改題庫，由本線查證後改。
考選部連不上、或連已公布的答案檔都抓不到 → 離開碼 1（不能當成「沒有更正」）。測試：python3 test/moex-test.py
"""
import datetime, json, os, subprocess, sys, tempfile, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import moexlib as M
STATE = os.environ.get('CORR_STATE') or os.path.expanduser('~/.cache/kaohero-corr-watch.json')

def check(pids):
    r = subprocess.run([sys.executable, 'tools/corr-check.py', *pids], capture_output=True, text=True)
    if r.returncode not in (0, 1) or '核對' not in r.stdout: raise RuntimeError('corr-check 失敗：' + r.stderr[-300:])
    return r.stdout.strip()

def main(conf=None, pdf=None, today=None, gap=.3, dry=False):
    conf = conf if conf is not None else json.load(open('tools/corr-watch.json')); pdf = pdf or json.load(open('tools/pid-pdf.json'))
    today = today or (datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(hours=8)).strftime('%Y-%m-%d'); bad = 0
    try: ended = json.load(open(STATE))
    except (OSError, ValueError): ended = []
    for code, until in conf.items():
        if code.startswith('_') or code in ended: continue
        todo = {}
        for pid, v in pdf.items():
            if v[1].startswith(code + '_') and not os.path.exists(os.path.expanduser(f'{v[0]}/pdf/{v[1]}_m.pdf')): todo.setdefault((v[0], v[1]), []).append(pid)
        if today > until:
            print(f'考試 {code} 的更正答案已經查滿 45 天，停止每天補抓。還有 {len(todo)} 卷沒有更正檔，當作沒有更正。'); ended.append(code); continue
        got, new = [], []
        try:
            for i, ((d, stem), pids) in enumerate(todo.items()):
                _, c, s = stem.split('_'); f = os.path.expanduser(f'{d}/pdf/{stem}_m')
                if not i:
                    with tempfile.TemporaryDirectory() as t:
                        if not M.download(code, c, s, 'S', t + '/a.pdf'): raise RuntimeError('已公布的答案檔也抓不到，考選部網站可能改版')
                if M.download(code, c, s, 'M', f + '.pdf'):
                    got += pids; new.append(f + '.pdf')
                    if not dry and os.path.exists(f + '.none'): os.remove(f + '.none')
                time.sleep(gap)
        except Exception as e: print(f'{code} 更正答案查詢失敗：{e}', file=sys.stderr); bad = 1
        if got:
            try: r = check(got)
            except Exception as e: r = f'自動核對沒跑成（{e}）'; bad = 1
            print(f"📝 考選部公布了更正答案：考試 {code} 有 {len(got)} 卷（{'、'.join(got[:12])}{'…' if len(got) > 12 else ''}）。跟題庫核對：\n{r}")
        if dry:
            for x in new: os.remove(x)
    if dry: return bad
    json.dump(ended, open(STATE, 'w')); return bad

if __name__ == '__main__': sys.exit(main(dry='--dry' in sys.argv))
