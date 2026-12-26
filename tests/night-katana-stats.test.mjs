import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { parse } from 'csv-parse/sync';

for (const name of ['太刀', 'S階武器-8', '生產製造-8']) {
  test(`${name}：4B 夜刀攻擊下限為82，其餘能力不變`, () => {
    const rows = parse(fs.readFileSync(`content/data/${name}.csv`, 'utf8'), { bom: true, columns: true });
    const row = rows.find(row => row.名稱 === '夜刀(雙手)');
    assert.equal(row.等級, '4B');
    assert.equal(row.能力, '攻擊+82~+126、防禦-14~-28、必殺+3~+6');
  });
}
