import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { parse } from 'csv-parse/sync';

const data = JSON.parse(fs.readFileSync('content/data/表格已驗證數值.json', 'utf8'));
const rows = parse(fs.readFileSync('content/data/醫師裝備上限.csv', 'utf8'), { bom: true, columns: true });

test('正職鍛刀工太刀、長袍為 6，其餘十四類為 2，正式欄附圖佐證', () => {
  const smith = parse(fs.readFileSync('content/data/鍛刀工裝備上限.csv', 'utf8'), { bom: true, columns: true });
  const entries = data.鍛刀工裝備上限;
  assert.equal(entries.length, 16);
  assert.deepEqual(entries.map(entry => entry.rowValue).sort(), smith.map(row => row.裝備).sort());
  for (const entry of entries) {
    const expected = ['太刀', '長袍'].includes(entry.rowValue) ? '6' : '2';
    assert.deepEqual(entry.values, { 正式: expected });
    assert.equal(smith.find(row => row.裝備 === entry.rowValue).正式, expected);
  }
  const evidence = JSON.parse(fs.readFileSync('content/data/表格欄位佐證.json', 'utf8')).鍛刀工裝備上限;
  assert.deepEqual(Object.keys(evidence), ['正式']);
  assert(evidence.正式.description.includes('正職'));
  const image = fs.readFileSync('public' + evidence.正式.image);
  assert.equal(image.subarray(1, 4).toString(), 'PNG');
});

test('資深帽子師傅職業上限帽子為 8，不誤採角色限制 3；其餘十五類為 3', () => {
  const hatmaker = parse(fs.readFileSync('content/data/帽子師傅裝備上限.csv', 'utf8'), { bom: true, columns: true });
  const entries = data.帽子師傅裝備上限;
  assert.equal(entries.length, 16);
  assert.deepEqual(entries.map(entry => entry.rowValue).sort(), hatmaker.map(row => row.裝備).sort());
  for (const entry of entries) {
    const expected = entry.rowValue === '帽子' ? '8' : '3';
    assert.deepEqual(entry.values, { 王宮: expected });
    assert.equal(hatmaker.find(row => row.裝備 === entry.rowValue).王宮, expected);
  }
  const evidence = JSON.parse(fs.readFileSync('content/data/表格欄位佐證.json', 'utf8')).帽子師傅裝備上限;
  assert.deepEqual(Object.keys(evidence), ['王宮']);
  assert(evidence.王宮.description.includes('下半部'));
  assert(fs.existsSync('public' + evidence.王宮.image));
});

test('大師弓箭手十六類裝備與截圖一致，保留原有備註圖', () => {
  const archer = parse(fs.readFileSync('content/data/弓箭手裝備上限.csv', 'utf8'), { bom: true, columns: true });
  const entries = data.弓箭手裝備上限;
  assert.equal(entries.length, 16);
  assert.deepEqual(entries.map(entry => entry.rowValue).sort(), archer.map(row => row.裝備).sort());
  for (const entry of entries) {
    const expected = ['弓箭', '帽子', '衣服', '鞋子'].includes(entry.rowValue) ? '12' : ['小刀', '投具'].includes(entry.rowValue) ? '7' : ['法杖', '長袍'].includes(entry.rowValue) ? '-' : '4';
    assert.deepEqual(entry.values, { 大師: expected });
    const row = archer.find(row => row.裝備 === entry.rowValue);
    assert.equal(row.大師, expected);
    assert(row.師範備註圖);
    assert(row.S階備註圖);
  }
  const evidence = JSON.parse(fs.readFileSync('content/data/表格欄位佐證.json', 'utf8')).弓箭手裝備上限;
  assert.deepEqual(Object.keys(evidence), ['大師']);
  assert(fs.existsSync('public' + evidence.大師.image));
});

test('王宮忍者小刀投具為 8，其他五種武器為 6，法杖及防具不可裝備', () => {
  const ninja = parse(fs.readFileSync('content/data/忍者裝備上限.csv', 'utf8'), { bom: true, columns: true });
  const entries = data.忍者裝備上限;
  assert.equal(entries.length, 16);
  assert.deepEqual(entries.map(entry => entry.rowValue).sort(), ninja.map(row => row.裝備).sort());
  for (const entry of entries) {
    const expected = ['小刀', '投具'].includes(entry.rowValue) ? '8' : ['長劍', '手斧', '槍矛', '弓箭', '太刀'].includes(entry.rowValue) ? '6' : '-';
    assert.equal(entry.values.王宮, expected);
    assert.equal(ninja.find(row => row.裝備 === entry.rowValue).王宮, expected);
  }
  const evidence = JSON.parse(fs.readFileSync('content/data/表格欄位佐證.json', 'utf8')).忍者裝備上限;
  assert.deepEqual(Object.keys(evidence).sort(), ['大師', '王宮'].sort());
  assert(evidence.王宮.description.includes('下半部'));
  assert(fs.existsSync('public' + evidence.王宮.image));
});

test('大師忍者太刀修正為 10，六種武器為 12，法杖及防具不可裝備', () => {
  const ninja = parse(fs.readFileSync('content/data/忍者裝備上限.csv', 'utf8'), { bom: true, columns: true });
  for (const entry of data.忍者裝備上限) {
    const expected = entry.rowValue === '太刀' ? '10' : ['長劍', '手斧', '槍矛', '弓箭', '小刀', '投具'].includes(entry.rowValue) ? '12' : '-';
    assert.deepEqual(Object.keys(entry.values), ['王宮', '大師']);
    assert.equal(entry.values.大師, expected);
    assert.equal(ninja.find(row => row.裝備 === entry.rowValue).大師, expected);
  }
  const evidence = JSON.parse(fs.readFileSync('content/data/表格欄位佐證.json', 'utf8')).忍者裝備上限.大師;
  assert(evidence.description.includes('太刀 10'));
  assert(fs.existsSync('public' + evidence.image));
});

test('御用樵夫全部十六類裝備上限為 4，僅師範欄驗證且附圖存在', () => {
  const lumberjack = parse(fs.readFileSync('content/data/樵夫裝備上限.csv', 'utf8'), { bom: true, columns: true });
  const entries = data.樵夫裝備上限;
  assert.equal(entries.length, 16);
  assert.deepEqual(entries.map(entry => entry.rowValue).sort(), lumberjack.map(row => row.裝備).sort());
  for (const entry of entries) {
    assert.deepEqual(entry.values, { 師範: '4' });
    assert.equal(lumberjack.find(row => row.裝備 === entry.rowValue).師範, '4');
  }
  const evidence = JSON.parse(fs.readFileSync('content/data/表格欄位佐證.json', 'utf8')).樵夫裝備上限;
  assert.deepEqual(Object.keys(evidence), ['師範']);
  assert(fs.existsSync('public' + evidence.師範.image));
});

test('大師礦工全部十六類裝備上限為 7，僅大師欄驗證且附圖存在', () => {
  const miner = parse(fs.readFileSync('content/data/礦工裝備上限.csv', 'utf8'), { bom: true, columns: true });
  const entries = data.礦工裝備上限;
  assert.equal(entries.length, 16);
  assert.deepEqual(entries.map(entry => entry.rowValue).sort(), miner.map(row => row.裝備).sort());
  for (const entry of entries) {
    assert.deepEqual(entry.values, { 大師: '7' });
    assert.equal(miner.find(row => row.裝備 === entry.rowValue).大師, '7');
  }
  const evidence = JSON.parse(fs.readFileSync('content/data/表格欄位佐證.json', 'utf8')).礦工裝備上限;
  assert.deepEqual(Object.keys(evidence), ['大師']);
  assert(fs.existsSync('public' + evidence.大師.image));
});

test('御用鑑定師師範階太刀為 4，其餘十五類為 3，附圖存在', () => {
  const appraiser = parse(fs.readFileSync('content/data/鑑定師裝備上限.csv', 'utf8'), { bom: true, columns: true });
  const entries = data.鑑定師裝備上限;
  assert.equal(entries.length, 16);
  assert.deepEqual(entries.map(entry => entry.rowValue).sort(), appraiser.map(row => row.裝備).sort());
  for (const entry of entries) {
    const expected = entry.rowValue === '太刀' ? '4' : '3';
    assert.deepEqual(entry.values, { 師範: expected });
    assert.equal(appraiser.find(row => row.裝備 === entry.rowValue).師範, expected);
  }
  const evidence = JSON.parse(fs.readFileSync('content/data/表格欄位佐證.json', 'utf8')).鑑定師裝備上限;
  assert.deepEqual(Object.keys(evidence), ['師範']);
  assert(fs.existsSync('public' + evidence.師範.image));
});

test('王宮巫師使用職業上限 8，不誤採角色等級限制 7；截圖已保存', () => {
  const wizard = parse(fs.readFileSync('content/data/巫師裝備上限.csv', 'utf8'), { bom: true, columns: true });
  const entries = data.巫師裝備上限;
  assert.equal(entries.length, 16);
  assert.deepEqual(entries.map(entry => entry.rowValue).sort(), wizard.map(row => row.裝備).sort());
  for (const entry of entries) {
    const expected = ['法杖', '帽子', '長袍', '鞋子'].includes(entry.rowValue) ? '8' : ['衣服', '投具'].includes(entry.rowValue) ? '4' : '-';
    assert.deepEqual(entry.values, { 王宮: expected });
    assert.equal(wizard.find(row => row.裝備 === entry.rowValue).王宮, expected);
  }
  const evidence = JSON.parse(fs.readFileSync('content/data/表格欄位佐證.json', 'utf8')).巫師裝備上限;
  assert.deepEqual(Object.keys(evidence), ['王宮']);
  assert(evidence.王宮.description.includes('下半部'));
  assert(fs.existsSync('public' + evidence.王宮.image));
});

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

test('資深（王宮）醫師十六類裝備依截圖驗證，階級連結提供原圖', () => {
  const expected = {
    長劍: '3', 手斧: '3', 槍矛: '3', 法杖: '3', 弓箭: '3', 太刀: '3',
    小刀: '8', 投具: '5', 盾牌: '2', 頭盔: '-', 帽子: '8', 鎧甲: '-',
    衣服: '8', 長袍: '5', 長靴: '-', 鞋子: '8',
  };
  const entries = data.醫師裝備上限.filter(entry => entry.date === '2026-12-26');
  assert.equal(entries.length, 16);
  assert.equal(new Set(entries.map(entry => entry.rowValue)).size, 16);
  for (const [name, value] of Object.entries(expected)) {
    assert.equal(rows.find(row => row.裝備 === name).王宮, value);
    assert.deepEqual(entries.find(entry => entry.rowValue === name).values, { 王宮: value });
  }
  const evidence = JSON.parse(fs.readFileSync('content/data/表格欄位佐證.json', 'utf8')).醫師裝備上限;
  assert.deepEqual(Object.keys(evidence), ['王宮']);
  assert(evidence.王宮.description.includes('資深（王宮）'));
  const image = fs.readFileSync('public' + evidence.王宮.image);
  assert.equal(image.subarray(1, 4).toString(), 'PNG');
});

test('醫生驗證標示不套用到護士', () => {
  assert.equal(data.護士裝備上限, undefined);
});

test('保留醫生見習、師範、大師的截圖驗證紀錄', () => {
  const expected = {
    長劍: ['2','3','5'], 手斧: ['2','3','5'], 槍矛: ['2','3','5'],
    弓箭: ['2','3','5'], 法杖: ['2','3','5'], 太刀: ['2','3','5'],
    小刀: ['4','10','12'], 衣服: ['4','10','12'], 帽子: ['4','10','12'], 鞋子: ['4','10','12'],
    投具: ['3','6','7'], 鎧甲: ['-','-','-'], 頭盔: ['-','-','-'], 長靴: ['-','-','-'],
    盾牌: ['-','3','5'], 長袍: ['3','6','7'],
  };
  const entries = data.醫師裝備上限.filter(entry => entry.date === '2026-12-19');
  assert.equal(entries.length, 16);
  assert.equal(new Set(entries.map(entry => entry.rowValue)).size, 16);
  for (const [name, values] of Object.entries(expected)) {
    const entry = entries.find(entry => entry.rowValue === name);
    const row = rows.find(row => row.裝備 === name);
    ['見習','師範','大師'].forEach((column, i) => {
      assert.equal(row[column], values[i]);
      assert.equal(entry.values[column], values[i]);
    });
    if (name !== '長袍') assert.deepEqual(Object.keys(entry.values), ['見習','師範','大師']);
    assert(entry.source.includes('截圖'));
  }
});

test('士兵 S 階截圖：法杖、長袍不可裝備，其餘十四類皆為 10', () => {
  const evidence = JSON.parse(fs.readFileSync('content/data/表格欄位佐證.json', 'utf8')).士兵裝備上限;
  assert.deepEqual(Object.keys(evidence).sort(), ['見習', '大師'].sort());
  assert(fs.existsSync('public' + evidence.大師.image));
  const soldier = parse(fs.readFileSync('content/data/士兵裝備上限.csv', 'utf8'), { bom: true, columns: true });
  const entries = data.士兵裝備上限.filter(entry => entry.values.大師 !== undefined);
  assert.equal(entries.length, 16);
  assert.deepEqual(entries.map(entry => entry.rowValue).sort(), soldier.map(row => row.裝備).sort());
  for (const entry of entries) {
    const expected = ['法杖', '長袍'].includes(entry.rowValue) ? '-' : '10';
    assert.equal(entry.rowColumn, '裝備');
    assert.deepEqual(entry.values, { 大師: expected });
    assert.equal(soldier.find(row => row.裝備 === entry.rowValue).大師, expected);
    assert(entry.source.includes('截圖'));
  }
});

test('見習士兵法杖長袍不可裝備，其餘十四類為 3；保留大師驗證紀錄', () => {
  const soldier = parse(fs.readFileSync('content/data/士兵裝備上限.csv', 'utf8'), { bom: true, columns: true });
  const entries = data.士兵裝備上限.filter(entry => entry.values.見習 !== undefined);
  assert.equal(entries.length, 16);
  assert.equal(data.士兵裝備上限.length, 32);
  assert.deepEqual(entries.map(entry => entry.rowValue).sort(), soldier.map(row => row.裝備).sort());
  for (const entry of entries) {
    const expected = ['法杖', '長袍'].includes(entry.rowValue) ? '-' : '3';
    assert.deepEqual(entry.values, { 見習: expected });
    assert.equal(soldier.find(row => row.裝備 === entry.rowValue).見習, expected);
    assert.equal(entry.date, '2026-12-20');
  }
  const evidence = JSON.parse(fs.readFileSync('content/data/表格欄位佐證.json', 'utf8')).士兵裝備上限.見習;
  assert(fs.existsSync('public' + evidence.image));
});
