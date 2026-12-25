import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { parse } from 'csv-parse/sync';

// 2026-12-25 玩家遊戲配方截圖：甲殼5、特勞倫之線10、奧利哈鋼條5、弗羅爾達礦條10。
for (const name of ['靴子', 'S階防具-7']) {
  test(`${name}：11A 沼澤之靴特勞倫之線為10，其餘材料及能力不變`, () => {
    const rows = parse(fs.readFileSync(`content/data/${name}.csv`, 'utf8'), { bom: true, columns: true });
    const row = rows.find(row => row.名稱 === '沼澤之靴');
    assert.equal(row.等級, '11A');
    const ore = name === '靴子' ? '奧利哈鋼條' : '奧利哈鋼礦條';
    assert.deepEqual(row.材料.split('、'), [`${ore}(5)`, '弗羅爾達礦條(10)', '特勞倫之線(10)', '風龍蜥的甲殼(5)']);
    assert.equal(row.能力, '防禦+90~104、魔防+46~55');
  });
}
