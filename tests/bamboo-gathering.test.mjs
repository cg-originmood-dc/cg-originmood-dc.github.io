import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {parse} from 'csv-parse/sync';

test('青椒哥拉爾橋後純點列入建議，保留其他地點',()=>{
 const rows=parse(fs.readFileSync('content/data/狩獵.csv','utf8'),{columns:true,bom:true});
 const pepper=rows.filter(r=>r.物品名稱==='青椒');
 assert.equal(pepper.length,1);
 assert(pepper[0].一般採集地點.split(' / ').includes('庫魯克斯島哥拉爾過橋後(358,648)(青椒純點)'));
 assert(pepper[0].一般採集地點.includes('庫魯克斯島米諾基亞村域(461,887)'));
 assert(pepper[0].建議採集地點.includes('芙蕾雅島法蘭城域(592,287)'));
 assert(pepper[0].建議採集地點.includes('(358,648)(青椒純點)'));
 const bindings=JSON.parse(fs.readFileSync('content/data/道具採集關聯.json','utf8'));
 assert.deepEqual(bindings.items.青椒.sources,['狩獵']);
});

test('竹筍新增哥拉爾橋後純點，原混小麥點及亞留特建議點保留',()=>{
 const rows=parse(fs.readFileSync('content/data/狩獵.csv','utf8'),{columns:true,bom:true});
 const bamboo=rows.filter(r=>r.物品名稱==='竹筍');
 assert.equal(bamboo.length,1);
 assert(bamboo[0].一般採集地點.includes('哥拉爾過橋後(423,664)(竹筍純點)'));
 assert(bamboo[0].一般採集地點.includes('庫魯克斯島橋後(408,695)(混小麥)'));
 assert(bamboo[0].建議採集地點.includes('(423,664)(竹筍純點)'));
 assert(bamboo[0].建議採集地點.includes('芙蕾雅島亞留特域(533,40)'));
 const bindings=JSON.parse(fs.readFileSync('content/data/道具採集關聯.json','utf8'));
 assert.deepEqual(bindings.items.竹筍.sources,['狩獵']);
 assert(fs.readFileSync('content/data/狩獵-更新記錄.csv','utf8').includes('原竹筍點(408,695)註明混小麥'));
});
