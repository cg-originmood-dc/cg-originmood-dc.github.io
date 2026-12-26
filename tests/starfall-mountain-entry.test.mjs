import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { parse } from 'csv-parse/sync';

test('星墜山練功總覽改用奧修入口並列出兩種電梯寵', () => {
  const rows = parse(fs.readFileSync('content/data/練功地點列表.csv', 'utf8'), { bom: true, columns: true });
  const row = rows.find(row => row.地點 === '星墜山');
  assert(row.怎麼去.includes('艾爾瑪城後走西門'));
  assert(row.怎麼去.includes('奧修（231，173）'));
  assert(row.怎麼去.includes('打王獲勝'));
  assert(row.進入條件.includes('活動直達入口已關閉'));
  for (const pet of ['神聖白龍王', '裁決白龍王']) assert(row.進入條件.includes(pet));
  assert(!JSON.stringify(row).match(/188[.,， ]+162/));
  assert.equal(row.適合等級, '75~90');
  assert.equal(row.怪物等級, '80~91');
  assert.equal(row.建議水晶, '火');
});

test('練功專頁與地圖說明均移除舊入口並說明入場方式', () => {
  for (const path of ['content/pages/任務攻略/練功專區/星墜山.md', 'content/pages/地圖/賽爾文島/星墜山.md']) {
    const page = fs.readFileSync(path, 'utf8');
    assert(!page.match(/188[.,， ]+162/));
    assert(!page.includes('/練功專區/星墜山/1.png'), '不再顯示含過期入口的舊圖');
    for (const text of ['活動直達入口已關閉', '神聖白龍王', '裁決白龍王', '打王', '傳送石']) assert(page.includes(text), `${path}: ${text}`);
    assert(!page.includes('一進去為1900M'));
  }
});
