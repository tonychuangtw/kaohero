/* 修法核對篩選（tools/law-pending.js、release-next.js --law）：node test/law-test.js（0 token） */
const LP = require('../tools/law-pending'), { execFileSync } = require('child_process'), path = require('path');
let bad = 0;
const eq = (name, got, want) => { if (JSON.stringify(got) !== JSON.stringify(want)) { bad++; console.log('✗', name, got, '應為', want); } };
const x1 = { law: '民法', art: '1223', found: '2026-12-08', eff: 20261201, date: 20261101, state: 'on', qs: [['a-113-1-x', 3]] };
const C = { 'a-113-1-x#3': { d: '2026-12-09', r: 'ok' } };
eq('核對日期晚於修法＝核過', LP.checked(C, 'a-113-1-x#3', x1), true);
eq('同題日後再修法要重新標出', LP.checked(C, 'a-113-1-x#3', { ...x1, found: '2027-03-01', date: 20270201, eff: 20270201 }), false);
eq('還沒施行的修正：核對早於施行日不算', LP.checked(C, 'a-113-1-x#3', { ...x1, eff: 20270201 }), false);
eq('沒核過', LP.checked(C, 'a-113-1-x#9', x1), false);
const I = [x1, { ...x1, state: 'off' }, { ...x1, state: 'ask' }, { ...x1, law: '憲法訴訟法', art: '30' }, { ...x1, state: 'void' }, { ...x1, done: 1 }, { ...x1, what: 'renamed' }];
eq('只取 on', LP.active(I, ['on']).length, 1);
eq('off 到期轉 on 就列進來', LP.active([{ ...x1, state: 'off' }].map(x => ({ ...x, state: 'on' })), ['on']).length, 1);
eq('on＋ask，失效與結案排除', LP.active(I, ['on', 'ask']).length, 2);
const rn = a => execFileSync('node', [path.join(__dirname, '../tools/release-next.js'), '--law', ...a], { encoding: 'utf8' }).trim();
eq('篩選範圍是空的回 0，不退回整個佇列', rn(['--year', '9999']), '0');
eq('指定不存在的卷回 0', rn(['--json', 'zz-999-1-none']), '[]');
console.log(bad ? `law-test：${bad} 項失敗` : 'law-test：全過');
process.exit(bad ? 1 : 0);
