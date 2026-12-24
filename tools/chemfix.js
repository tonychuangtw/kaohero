/* 化學式、血液氣體的數字改下標（CO2 → CO₂、PaO2 → PaO₂），離子電荷改上標（Ca2+ → Ca²⁺）。
   只認清單裡的字，避免把細胞激素、染色體、TNM 分期（N2）、受體（H2）誤改。
   用法：node tools/chemfix.js [pid…]         試跑，逐處印前後
         node tools/chemfix.js [pid…] --write 寫入
   test/lint.js 用同一個 fix() 檢查。 */
const F = ('H2O CO2 PaO2 PaCO2 O2 FiO2 SpO2 PCO2 pCO2 pO2 PO2 SvO2 VO2 VCO2 SO2 H2O2 H₂O2 SaO2 MgSO4 PAO2 H2S H2SO4 H2CO3 ' +
  'NaHCO3 Na2CO3 CaCO3 CaF2 PACO2 DO2 CaSO4 PETCO2 EtCO2 ETCO2 PvO2 PvCO2 CaO2 CvO2 N2O NO2 NaBH4 LiAlH4 HNO3 FADH2 HCO3 NH3 CH4 ' +
  'Li2B4O7 Al2O3 TCO2 AlCl3 CH3MgBr TiO2 SiO2 KMnO4 CaCl2 MgCl2 ZnCl2 FeCl3').split(' ').sort((a, b) => b.length - a.length);
const sub = s => s.replace(/\d/g, d => '₀₁₂₃₄₅₆₇₈₉'[d]);
// 後面接「. 英文」的是反應步驟編號（H2O2. CH3MgBr ＝ H2O 之後的第 2 步），不動
const RE = new RegExp('(?<![A-Za-z0-9₀-₉.\\-])(' + F.join('|') + ')(?![A-Za-z0-9₀-₉⁺⁻+]|\\. ?[A-Z])', 'g');
const ION = /(?<![A-Za-z0-9])(Ca|Mg|Zn|Fe|Cu|Mn|Al|Co|Ni|Pb|Hg)([23])\+(?![\w+])/g;
function fix(s) {
  if (!s) return s;
  return s.replace(RE, (m, w) => sub(w))
    .replace(/HCO3(?=⁻)/g, 'HCO₃')
    .replace(/HCO₃ ?[-−–](?![\w₀-₉一-鿿])/g, 'HCO₃⁻')
    .replace(ION, (m, a, n) => a + (n === '2' ? '²' : '³') + '⁺')
    // 受體亞型原卷是下標，轉檔後黏成 GABAB；Unicode 沒有下標 B，照一般純文字寫法 GABA-B
    .replace(/(?<![A-Za-z])GABA([ABC])(?![A-Za-z])/g, 'GABA-$1')
    .replace(/^(Na|K|Cl|H)([+\-−])$/, (m, a, c) => a + (c === '+' ? '⁺' : '⁻'));
}
/* 回傳改好的 {q,o,psg}；沒東西要改回 null。題目裡有 O1 的，O2 是編號不是氧 */
function fixQ(q) {
  const all = [q.q, ...q.o, q.psg || ''].join('\n');
  if (/(?<![A-Za-z])O[1₁](?!\d)/.test(all)) return null;
  const r = { q: fix(q.q), o: q.o.map(fix), psg: fix(q.psg) };
  return r.q === q.q && r.psg === q.psg && r.o.every((x, i) => x === q.o[i]) ? null : r;
}
module.exports = { fix, fixQ };
if (require.main === module) {
  const fs = require('fs'), path = require('path'), B = require('./bank-lib.js');
  const W = process.argv.includes('--write');
  let ids = process.argv.slice(2).filter(x => x !== '--write');
  if (!ids.length) ids = fs.readdirSync(path.resolve(__dirname, '../js/data/exam')).filter(f => f.endsWith('.js')).map(f => f.slice(0, -3));
  let n = 0;
  for (const id of ids) {
    const P = B.get(id).P;
    for (const q of P.qs) {
      const r = fixQ(q);
      if (!r) continue;
      n++;
      if (!W) [[q.q, r.q], ...q.o.map((x, i) => [x, r.o[i]]), [q.psg || '', r.psg || '']].forEach(([a, b]) => {
        if (a === b) return;
        let i = 0; while (a[i] === b[i]) i++;
        console.log(id + ':' + q.n, JSON.stringify(a.slice(Math.max(0, i - 12), i + 12)), '→', JSON.stringify(b.slice(Math.max(0, i - 4), i + 8)));
      });
      q.q = r.q; q.o = r.o; if (r.psg) q.psg = r.psg;
    }
  }
  console.log(n + ' 題'); B.save(W);
}
