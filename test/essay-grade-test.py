#!/usr/bin/env python3
"""申論試批存檔（tools/essay-grade.py 的 save／due／rows／show，不叫模型、0 token）：python3 test/essay-grade-test.py"""
import importlib.util, json, os, sys, tempfile
os.environ['TMPDIR'] = '/var/tmp'
T = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'tools')
sp = importlib.util.spec_from_file_location('eg', T + '/essay-grade.py'); eg = importlib.util.module_from_spec(sp); sp.loader.exec_module(eg)
bad = 0
def eq(name, got, want):
    global bad
    if got != want: bad += 1; print('✗', name, got, '應為', want)
G = lambda band='45–59', ref=(): dict(band=band, issues=[dict(point='爭點', got='有', why='')], errors=['錯'], missing=['漏'], advice=['改'], ref_errors=list(ref))
with tempfile.TemporaryDirectory(dir='/var/tmp') as d:
    eg.MINE = d + '/graded'; real = eg.TRIAL; eg.TRIAL = d + '/trial'
    for i in range(4): eg.save('gao3-社會學', 113, i + 1, f'答案 {i}' * 10, G(), 'opus', 'c1')
    eq('4 題還不整理', eg.due(), False)
    f1 = eg.save('gao3-社會學', 113, 1, '答案 0' * 10, G(), 'opus', 'c1')
    eq('同一份答案重批不重複存', len([x for x in os.listdir(eg.MINE) if x.endswith('.json')]), 4)
    eq('重批回傳舊檔', os.path.exists(f1), True)
    eg.save('gao3-行政法', 112, 2, '另一科答案' * 10, G('60–69', ['參考架構引錯條號']), 'opus', 'c2')
    eq('第 5 題要整理', eg.due(), True)
    d0 = json.load(open(sorted(f'{eg.MINE}/{x}' for x in os.listdir(eg.MINE))[-1]))
    eq('存了原卷代碼', bool(d0.get('code')), True)
    R, n = eg.rows()
    eq('分科', sorted(R), ['gao3-社會學', 'gao3-行政法'])
    eq('累計題數', n, 5)
    eq('ref_errors 記進 jsonl', [json.loads(l)['ref_errors'] for l in open(d + '/ref-errors.jsonl')], [['參考架構引錯條號']])
    with open(d + '/ref-errors.jsonl', 'a') as w: w.write('\n   \n{壞掉的行\n' + json.dumps(dict(at='t', key='k', roc='1', n=1, ref_errors=['x'], fixed=True)) + '\n')
    eq('--ref-errors 略過空行、壞行與已修的', [r['ref_errors'] for r in eg.ref_errors()], [['參考架構引錯條號']])
    os.makedirs(d + '/trial/results-x')
    for k in 'ab': json.dump(G(ref=['架構錯' + k]), open(f'{d}/trial/results-x/law-{k}.json', 'w'))
    json.dump({'results-x/law-a.json': '查過'}, open(d + '/trial/ref-checked.json', 'w'))
    eq('--ref-errors 掃試批目錄、扣掉查過的', [(r['key'], r['ref_errors']) for r in eg.ref_errors()[1:]], [('pol2-行政法', ['架構錯b'])])
    eg.TRIAL = real; eq('現有試批指出的架構錯誤都查過', eg.trial_errors(), [])
    for i in range(25): eg.save('gao3-社會學', 100, i + 1, f'舊答案 {i}' * 10, G(), 'opus')
    eq('每科只取最近 20 題', len(eg.rows()[0]['gao3-社會學']), 20)
    eg.NOSAVE = True
    eq('--no-save 不存', eg.save('gao3-社會學', 99, 1, 'x' * 30, G(), 'opus'), None)
for b, w in (('45–59', False), ('60–69', True), ('70–79', True), ('80–100', False)):
    eq(f'{b} {"印" if w else "不印"}「不代表及格」', '不代表及格' in eg.show(G(b), 'opus'), w)
for b, w in (('30–44', False), ('45–59', True), ('60–69', True), ('70–79', True), ('80–100', False)):
    eq(f'{b} {"印" if w else "不印"}「重批可能差一級」', '重批可能差一級' in eg.show(G(b), 'opus'), w)
print(f'essay-grade-test：{bad} 項失敗' if bad else 'essay-grade-test：全過'); sys.exit(1 if bad else 0)
