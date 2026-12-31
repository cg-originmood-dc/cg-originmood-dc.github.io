import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { parse } from 'csv-parse/sync';
import {
  parseShockwaveLevels,
  shockwaveAttack,
  shockwaveDamage,
  shockwaveDelta,
  shockwaveDen,
  shockwavePercent,
  shockwaveThreshold,
} from '../src/lib/mentalShockwave.ts';

const csvText = fs.readFileSync('content/data/精神衝擊波等級常數.csv', 'utf8');
const rawRows = parse(csvText, { columns: true, skip_empty_lines: true });
const levels = parseShockwaveLevels(rawRows);
const byLv = new Map(levels.map((r) => [r.等級, r]));

test('等級常數 CSV 符合驗證後的門檻、係數與基礎攻擊整數表', () => {
  const expectedBase = [48, 86, 120, 152, 184, 216, 248, 285, 323, 361, 400, 439];
  assert.equal(levels.length, 12);
  for (let i = 0; i < 12; i += 1) {
    const lv = i + 1;
    const row = byLv.get(lv);
    assert.ok(row);
    assert.equal(row.精神門檻, shockwaveThreshold(lv));
    assert.equal(row.精神倍率, shockwavePercent(lv));
    assert.equal(row.基礎攻擊, expectedBase[i]);
  }
});

test('分段寫法與合併單式 δ 完全等價', () => {
  for (let lv = 1; lv <= 12; lv += 1) {
    const T = shockwaveThreshold(lv);
    for (let mind = 100; mind <= 450; mind += 1) {
      const merged = mind + Math.min(mind, T) - 2 * T;
      assert.equal(shockwaveDelta(mind, lv), merged);
    }
  }
});

test('取整規則與報告中的所有關鍵反例完全吻合', () => {
  // 330 精神 Lv12, 0 防：負數項必須先 TRUNC 向零截斷 (-16.8 -> -16)，再加 Base (439)
  const a330 = shockwaveAttack(330, 12, byLv.get(12).基礎攻擊);
  assert.equal(a330, 423);
  assert.equal(shockwaveDen(a330, 0), 142);
  assert.equal(shockwaveDamage(a330, 0, 100), 1260);

  // 未達標 ×2 必須在 TRUNC 內先乘完：156 精神 Lv3 / Lv12
  assert.equal(shockwaveAttack(156, 3, byLv.get(3).基礎攻擊), 115);
  assert.equal(shockwaveAttack(156, 12, byLv.get(12).基礎攻擊), 130);

  // 跨 3 倍數掉傷：349 精神 (A=446, den=149) 高於 350 精神 (A=447, den=150)
  const a349 = shockwaveAttack(349, 12, byLv.get(12).基礎攻擊);
  const a350 = shockwaveAttack(350, 12, byLv.get(12).基礎攻擊);
  assert.equal(a349, 446);
  assert.equal(shockwaveDen(a349, 0), 149);
  assert.equal(shockwaveDamage(a349, 0, 100), 1335);
  assert.equal(a350, 447);
  assert.equal(shockwaveDen(a350, 0), 150);
  assert.equal(shockwaveDamage(a350, 0, 100), 1332);

  // 預設試算範例：348 精神 Lv12, 0 防
  const a348 = shockwaveAttack(348, 12, byLv.get(12).基礎攻擊);
  assert.equal(a348, 445);
  assert.equal(shockwaveDen(a348, 0), 149);
  assert.equal(shockwaveDamage(a348, 0, 90), 1196);
  assert.equal(shockwaveDamage(a348, 0, 100), 1329);
  assert.equal(shockwaveDamage(a348, 0, 110), 1461);

  // 防禦 0 與防禦 1 結果相同
  assert.equal(shockwaveDamage(a348, 0, 100), shockwaveDamage(a348, 1, 100));

  // 浮動分子先乘 r 再除 100*den，排除 r/100 浮點誤差
  assert.equal(shockwaveDamage(280, 1, 94), 784);
  assert.equal(shockwaveDamage(240, 1, 99), 704);
});

test('公式頁與標題設定不再殘留舊版基礎 G', () => {
  const page = fs.readFileSync('content/pages/魔力豆知識/精神衝擊波傷害公式.md', 'utf8');
  const headings = fs.readFileSync('src/lib/dataset-headings.ts', 'utf8');
  assert.ok(page.includes('TRUNC('));
  assert.ok(!page.includes('基礎 G'));
  assert.ok(!page.includes('153.35'));
  assert.ok(!headings.includes('各等級的基礎 G'));
  assert.ok(headings.includes('各等級常數'));
});
