// Material still awaiting its daily release stays out of Pages and R2.
// 2026-12-11 夜檢 K5：待上架的題庫 .js 一律不上 Pages（站上列不到它們），省約 1,800 個檔，
// 離 Pages 一次部署 2 萬檔的上限遠一點。圖檔照舊只藏 preparing 與 holdAssets 那幾組。
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..');
const release = require('./release-queue.json');
const groups = [...(release.preparing || []), ...release.queue.filter(g => g.holdAssets)];
const hidden = new Set(groups.flatMap(g => g.pids));
const hiddenPages = new Set([...(release.preparing || []), ...release.queue].flatMap(g => g.pids));
const [pageList, imageList] = process.argv.slice(2);
const hiddenImages = new Set(), visibleImages = new Set();
if (hidden.size) {
  const dir = path.join(root, 'js/data/exam');
  for (const file of fs.readdirSync(dir).filter(f => f.endsWith('.js'))) {
    global.window = {};
    require(path.join(dir, file));
    const pid = file.slice(0, -3);
    const images = hidden.has(pid) ? hiddenImages : visibleImages;
    for (const q of window.APP_EXAM_PAPERS[pid].qs) {
      if (q.fig) images.add(path.basename(q.fig));
    }
  }
}
fs.writeFileSync(pageList, [...hiddenPages].map(pid => '/js/data/exam/' + pid + '.js\n').join(''));
fs.writeFileSync(imageList, [...hiddenImages].filter(f => !visibleImages.has(f)).sort().map(f => f + '\n').join(''));
