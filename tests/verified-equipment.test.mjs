import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { parse } from 'csv-parse/sync';

const data = JSON.parse(fs.readFileSync('content/data/表格已驗證數值.json', 'utf8'));
const rows = parse(fs.readFileSync('content/data/醫師裝備上限.csv', 'utf8'), { bom: true, columns: true });

test('醫生長袍五階 3、4、5、6、7 與已驗證標記一致', () => {
  const robe = rows.find(row => row.裝備 === '長袍');
  const entry = data.醫師裝備上限[0];
  assert.equal(entry.rowColumn, '裝備');
  assert.equal(entry.rowValue, '長袍');
  assert.deepEqual(entry.values, { 見習: '3', 正式: '4', 王宮: '5', 師範: '6', 大師: '7' });
  for (const [column, value] of Object.entries(entry.values)) assert.equal(robe[column], value);
  assert(entry.source);
  assert.equal(entry.date, '2026-12-19');
});

test('只標示醫生長袍，不將護士或其他裝備視為已驗證', () => {
  assert.deepEqual(Object.keys(data), ['醫師裝備上限']);
  assert.equal(data.醫師裝備上限.length, 1);
});
