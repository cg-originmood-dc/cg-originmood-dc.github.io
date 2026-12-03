import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { parse } from 'csv-parse/sync';

const read = (path) => readFileSync(path, 'utf8');
const csv = (name) => parse(read(`content/data/${name}.csv`), { columns: true, skip_empty_lines: true });

test('凝露刀保留兩筆獨立實作數值、製作條件及來源截圖', () => {
  const rows = csv('凝露刀製作樣本');
  assert.deepEqual(rows.map(r => [r.成品能力, r.成品耐久]), [
    ['攻擊+55、防禦-11、命中+2', '268/268'],
    ['攻擊+58、防禦-19、命中+3', '280/280'],
  ]);
  for (const row of rows) {
    assert.equal(row.製作條件, '鍛刀工／技能 2／耐力 97／靈巧 81');
    assert.equal(row.提供者, 'Discord「手工肥料」');
    const path = row.佐證.match(/\]\(([^)]+)\)/)[1];
    assert(existsSync(`public${path}`));
  }
});

test('太刀頁載入樣本並提醒舊範圍待確認，不把兩個樣本當成上下限', () => {
  const page = read('content/pages/生產製造/武器/太刀.md');
  assert(page.includes('- "凝露刀製作樣本"'));
  assert(page.includes('不代表完整能力或耐久上下限'));
  for (const name of ['太刀', '生產製造-8', 'S階武器-8']) {
    const row = csv(name).find(r => r.名稱 === '凝露刀(雙手)');
    assert(row.能力.includes('舊資料範圍與實作樣本不符，待確認'));
  }
});
