import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { parse } from 'csv-parse/sync';

test('神木外連結既有前置任務與路線地圖，不變更怪物及等級資料', () => {
  const rows = parse(fs.readFileSync('content/data/練功地點列表.csv', 'utf8'), { bom: true, columns: true });
  const row = rows.find(row => row.簡稱 === '神木外');
  assert(row.怎麼去.includes('/被抹去的大陸#前往神木外練功'));
  assert(row.怎麼去.includes('/禁地追蹤#1-從維諾亞村穿過海底洞窟'));
  assert(row.來源.includes('snA=1393'));
  assert.equal(row.怪物等級, '28~32');
  assert.equal(row.適合等級, '25~32');
  assert.equal(row.怪物, '殺人蜂、妖花');
  const quest = fs.readFileSync('content/pages/任務攻略/主線任務/海底世界系列/被抹去的大陸.md', 'utf8');
  assert(quest.includes('## 前往神木外練功'));
  assert(quest.includes('禁地通行證'));
  assert(quest.includes('不必打完後續神木內的頭目'));
  assert(quest.includes('/推薦練功攻略/'));
});
