/* 給模型看的「前題」（承上題要先知道的內容，不用寫詳解）；exp-dump.js、exp-mix.js 共用 */
const path = require('path');
module.exports = (x, figRoot) => [
  `【前題，只供參考、不用寫】原卷第 ${x.n} 題：${x.q}`,
  ...(x.needfig ? [] : x.o.map((o, i) => `  ${'ABCD'[i]}) ${o}`)),
  `  前題答案：${'ABCD'[x.a]}`,
  ...(x.fig ? [`  前題圖檔：${path.join(figRoot, x.fig)}`] : []),
];
