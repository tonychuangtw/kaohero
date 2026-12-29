#!/usr/bin/env python3
"""exp_quota.py — 詳解複查（exp-review.py）與額度接力（engine-relay.sh）共用的額度判法。

門檻統一在這裡，不要在別支腳本各寫一份：
  WEEK_MAX = 98   週額度上限（codex／gemini）
  H5       = 80   codex 5 小時額度上限
  H5_GEM   = 95   gemini 5 小時額度上限（12/29 Tony 定案）

CLI：
  python3 tools/exp_quota.py week|h5|both codex|gemini|claude [--duty]
  不能用 → stdout 印原因、exit 1；可用 → 不印、exit 0。
"""
import datetime, os, re, subprocess, sys, time

H = os.path.expanduser('~')
SH = H + '/TelegramClaude/claude-shared'
WEEK_MAX = 98
H5 = 80
H5_GEM = 95

def now_ts():
    v = os.environ.get('RELAY_NOW', '').strip()
    return float(v) if v else time.time()

def qok_cmd(): return os.environ.get('RELAY_QOK', SH + '/tools/ai-quota-ok.sh')
def codex_cmd(): return os.environ.get('RELAY_CODEX', SH + '/tools/codex-usage.sh')
def agy_cmd(): return os.environ.get('RELAY_AGY', SH + '/tools/agy-usage.sh')
def quota_until_path():
    return os.environ.get('RELAY_QUOTA_UNTIL', H + '/.claude/channels/telegram-kaohero/neutral/quota-until')

def _run(*a, env=None):
    return subprocess.run(a, capture_output=True, text=True, stdin=subprocess.DEVNULL, env=env)

def _qok_env():
    env = os.environ.copy()
    if os.environ.get('RELAY_CODEX'):
        env['CODEX_USAGE_CMD'] = f'bash {codex_cmd()} --latest'
    if os.environ.get('RELAY_AGY'):
        env['AGY_USAGE_CMD'] = f'bash {agy_cmd()}'
    return env

def quota_until_why(eng, now=None):
    """線本體自己撞額度留的 quota-until（毫秒）：比現在晚＝當班這家暫停中。"""
    p = quota_until_path()
    try:
        raw = open(p, encoding='utf-8').read().strip()
        ms = int(raw) if raw else 0
    except (OSError, ValueError):
        return ''
    t = now_ts() if now is None else now
    if ms > int(t * 1000):
        when = (datetime.datetime.fromtimestamp(ms / 1000, datetime.timezone.utc)
                + datetime.timedelta(hours=8)).strftime('%m/%d %H:%M')
        return f'{eng} 線本體額度暫停中（至台北 {when}）'
    return ''

def agy_usage():
    default = SH + '/tools/agy-usage.sh'
    use_cache = (agy_cmd() == default)
    cache_path = H + '/.cache/kaohero-agy-usage.cache'
    if use_cache:
        try:
            if time.time() - os.path.getmtime(cache_path) < 240:
                cached = open(cache_path, encoding='utf-8').read()
                if cached:
                    return cached
        except OSError:
            pass
    try:
        out = _run('bash', agy_cmd()).stdout
    except Exception:
        return ''
    if use_cache and out:
        try:
            os.makedirs(os.path.dirname(cache_path), exist_ok=True)
            tmp = f'{cache_path}.{os.getpid()}'
            open(tmp, 'w', encoding='utf-8').write(out)
            os.replace(tmp, cache_path)
        except OSError:
            pass
    return out

def week_why(eng, agy_out=None):
    if eng == 'codex':
        r = _run('bash', qok_cmd(), 'codex', env=_qok_env())
        why = r.stdout.strip()
        # ai-quota-ok.sh 12/29 起也看 codex 5 小時窗；那不是週額度，交給 h5_why
        # （12/30 04:58 把「5 小時額度已用 100%」當成週額度滿，兩家只是等重置就被切去 claude）
        if r.returncode != 1 or '5 小時額度' in why:
            return ''
        return why or 'codex 週額度滿'
    if eng == 'gemini':
        out = agy_usage() if agy_out is None else agy_out
        for line in out.splitlines():
            m = re.match(r'^Gemini\s+週限：.*已用\s+(\d+)%', line)
            if m and int(m.group(1)) >= WEEK_MAX:
                return line.strip()
        return ''
    if eng == 'agy-claude':
        out = agy_usage() if agy_out is None else agy_out
        for line in out.splitlines():
            m = re.match(r'^Claude/GPT.*週限：.*已用\s+(\d+)%', line)
            if m and int(m.group(1)) >= WEEK_MAX:
                return line.strip()
        return ''
    if eng == 'claude':
        r = _run('bash', qok_cmd(), 'claude', env=_qok_env())
        return (r.stdout.strip() or 'claude 沒額度') if r.returncode == 1 else ''
    return ''

def h5_why(eng, is_duty=False, agy_out=None, now=None):
    t = now_ts() if now is None else now
    if is_duty:
        u = quota_until_why(eng, t)
        if u:
            return u
    if eng == 'codex':
        u = _run('bash', codex_cmd(), '--latest').stdout.split()
        try:
            if float(u[2]) >= H5 and int(u[-2]) > t:
                return f'codex 5 小時額度 {u[2]}%，等重置'
        except (IndexError, ValueError):
            pass
        return ''
    if eng == 'gemini':
        out = agy_usage() if agy_out is None else agy_out
        for line in out.splitlines():
            m = re.match(r'^Gemini\s+5小時：.*已用\s+(\d+)%', line)
            if m and int(m.group(1)) >= H5_GEM:
                return f'gemini 5 小時額度 {m.group(1)}%，等重置'
        return ''
    if eng == 'agy-claude':
        out = agy_usage() if agy_out is None else agy_out
        for line in out.splitlines():
            m = re.match(r'^Claude/GPT.*5小時：.*已用\s+(\d+)%', line)
            if m and int(m.group(1)) >= H5_GEM:
                return f'agy-claude 5 小時額度 {m.group(1)}%，等重置'
        return ''
    return ''

def both_why(eng, is_duty=False, now=None):
    t = now_ts() if now is None else now
    ao = agy_usage() if eng in ('gemini', 'agy-claude') else None
    return week_why(eng, agy_out=ao) or h5_why(eng, is_duty=is_duty, agy_out=ao, now=t)

def main():
    args = [a for a in sys.argv[1:] if a != '--duty']
    is_duty = '--duty' in sys.argv[1:]
    if len(args) != 2 or args[0] not in ('week', 'h5', 'both') or args[1] not in ('codex', 'gemini', 'agy-claude', 'claude'):
        sys.exit('用法：exp_quota.py week|h5|both codex|gemini|agy-claude|claude [--duty]')
    kind, eng = args
    fn = {'week': lambda: week_why(eng),
          'h5': lambda: h5_why(eng, is_duty=is_duty),
          'both': lambda: both_why(eng, is_duty=is_duty)}[kind]
    why = fn()
    if why:
        print(why)
        sys.exit(1)
    sys.exit(0)

if __name__ == '__main__':
    main()
