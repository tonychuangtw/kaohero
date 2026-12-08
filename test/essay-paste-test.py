#!/usr/bin/env python3
"""申論「複製作答」被 Telegram 拆成幾則（每則最多 4096 字）再接回來，三題都要認得。0 token"""
import importlib.util, os, re
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sp = importlib.util.spec_from_file_location('g', R + '/tools/essay-grade.py'); G = importlib.util.module_from_spec(sp); sp.loader.exec_module(G)
A = ('一、意義與要件。\n（一）行政行為違法。\n' * 80).strip()
K = [('pol2-行政法', '113', '2', '113060_101_0301'), ('local1-公共管理', '111', '1', '111190_201_0302'), ('gao1-公共經濟學', '113', '3', '113080_301_0303')]
T = '\n\n'.join(f'【申論作答】{k} {r} 年 第 {n} 題（原卷 {c}）\n{A}' for k, r, n, c in K)
assert len(T) > 4096
norm = lambda s: re.sub(r'\s', '', s)
h = T.index('【申論作答】', 10); cuts = list(range(h - 3, h + 50)) + [4096, 4000, len(T) // 2]   # 斷點掃過整個第二題標題
for c in cuts:
    for f in (str, str.strip):   # 有的用戶端會吃掉斷點旁的空白
        s, hs = G.split([f(T[:c]), f(T[c:])])
        assert [m.groups() for m in hs] == K, (c, [m.groups() for m in hs])
        assert norm(s) == norm(T), c
print('申論貼上：', len(cuts) * 2, '種斷法都認得')
