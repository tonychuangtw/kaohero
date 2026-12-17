#!/usr/bin/env python3
"""考後答案頁的資料：到考選部抓標準答案與更正答案，存 tools/answers/<id>.json（0 token，answer-watch.sh 每小時叫）。

用法：python3 tools/answer-fetch.py [--force <id>]     --force 不看日期
有新答案或更正 → 每筆印一行「<id><TAB>說明」；沒變就什麼都不印。
題數跟 watch.json 的 n 對不上、題號不連續、查詢失敗 → 那一科不寫，印到 stderr、離開碼 1。
只抓答案，不轉題本（題本轉檔上架照舊要先問 Tony）。測試：python3 test/answer-test.py
"""
import datetime, json, os, re, sys, tempfile
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import moexlib as M, parse as P
DIR = os.environ.get('ANSWER_DIR') or os.path.join(os.path.dirname(os.path.abspath(__file__)), 'answers')

def find_code(w):
    """這次考試的代碼。考選部的名稱會被截斷，只認「第 N 次」＋關鍵字，再用科目清單確認真的有這些科。"""
    nth = '第%s次' % '一二三'[w['nth'] - 1]
    for code, name in M.year_codes(w['roc'] + 1911):
        if code.startswith(str(w['roc'])) and nth in name and w['kw'] in name:
            have = {c + '_' + s for c, _, s, _ in M.exam_subjects(code)}
            if set(w['cs'].values()) <= have: return code
            raise RuntimeError(f'{code} 的科目代碼跟前一次不同，要改 watch.json 的 cs')
    return ''

def read_ans(pdf, n):
    a = P.parse_answers(pdf)
    if sorted(a) != list(range(1, n + 1)) or set(a.values()) - set('ABCD#'):
        raise RuntimeError(f'答案讀出 {len(a)} 題，應該 {n} 題')
    return ''.join(a[i] for i in range(1, n + 1))

def update(i, w, today):
    f = os.path.join(DIR, i + '.json')
    old = json.load(open(f, encoding='utf-8')) if os.path.exists(f) else {'code': '', 'papers': {}}
    d = json.loads(json.dumps(old)); msg = []; err = []
    code = d['code'] or w.get('code') or find_code(w)
    if not code: return [], []
    d['code'] = code
    with tempfile.TemporaryDirectory() as t:
        for sid, cs in w['cs'].items():
            nm = w.get('names', {}).get(sid, sid)
            c, s = cs.split('_'); p = d['papers'].get(sid, {}); n = w['n'][sid]
            try:
                if M.download(code, c, s, 'S', t + '/s.pdf'):
                    a = read_ans(t + '/s.pdf', n)
                    if a != p.get('a'):
                        msg.append(f'{nm} 標準答案' + ('有變動' if p else '公布')); p.setdefault('day', today); p['a'] = a
                if p and M.download(code, c, s, 'M', t + '/m.pdf'):
                    corr = {str(k): ''.join(sorted(v)) for k, v in sorted(P.parse_corrections(t + '/m.pdf').items())}
                    if not corr or max(map(int, corr)) > n: raise RuntimeError('更正答案檔讀不出更正內容')
                    # 「第31題除未作答者不給分外，其餘均給分」：也算送分，但沒作答的人沒有分，對分要分開算
                    rem = re.sub(r'\s+', '', P.half(P.text(t + '/m.pdf')))
                    blank = sorted(int(x) for x in re.findall(r'第(\d{1,3})題除未作答', rem))
                    if corr != p.get('corr') or blank != p.get('blank', []):
                        if blank: p['blank'] = blank
                        else: p.pop('blank', None)
                        msg.append(f'{nm} 更正 {len(corr)} 題'); p['corr'] = corr; p['corrDay'] = today
                if p: d['papers'][sid] = p
            except Exception as e: err.append(f'{i} {nm}：{e}')
    if msg:
        json.dump(d, open(f + '.tmp', 'w', encoding='utf-8'), ensure_ascii=False, indent=1); os.replace(f + '.tmp', f)
    return msg, err

def main(argv, today=None):
    today = today or (datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(hours=8)).strftime('%Y-%m-%d')
    W = json.load(open(os.path.join(DIR, 'watch.json'), encoding='utf-8')); bad = 0
    for i, w in W.items():
        if i.startswith('_') or not (i in argv if '--force' in argv else w['from'] and w['from'] <= today <= w['to']): continue
        try: msg, err = update(i, w, today)
        except Exception as e: msg, err = [], [f'{i}：{e}']
        if msg: print(i + '\t' + '、'.join(msg))
        for e in err: print(e, file=sys.stderr); bad = 1
    return bad

if __name__ == '__main__': sys.exit(main(sys.argv[1:]))
