import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {parse} from 'csv-parse/sync';
const text=p=>fs.readFileSync(p,'utf8');
const rows=n=>parse(text(`content/data/${n}.csv`),{columns:true,bom:true,skip_empty_lines:true,relax_column_count_less:true});
const audit=JSON.parse(text('content/data/公告寵物核對-20261210.json'));
test('兩篇公告不重複；四新寵四舊寵與圖片完整',()=>{
 for(const a of audit.articles){
  assert.equal(rows('官方公告索引').filter(r=>r.公告連結.includes(a.url)).length,1);
  assert(fs.existsSync(`content/公告存檔/${a.id}.md`));
  for(const n of a.pets)assert.equal(rows('專屬寵物').filter(r=>r.名稱===n).length,1);
 }
 const expected={'青煙雲傘':[30,12,12,30,40],'翡翠鬧鐘':[30,40,12,30,12],'聖誕倉鼠':[30,10,10,30,45],'火麒麟':[43,43,8,25,6]};
 const presets=JSON.parse(text('content/data/寵物技能試算預設.json')).pets;
 for(const [n,stats] of Object.entries(expected)){
  const r=rows('專屬寵物').find(r=>r.名稱===n);
  assert.deepEqual(['體力','力量','防禦','速度','魔法'].map(k=>+r[k]),stats);
  assert.equal(stats.reduce((a,b)=>a+b),+r.總檔);
  assert.equal(r.技格,'8');assert(fs.existsSync('public'+r.image));
  assert(fs.existsSync(`public/img/thumb/專屬寵物/${n}.webp`));
  assert.deepEqual(presets.find(p=>p.name===n).skills,r.技能.split('、'));
 }
 const fire=rows('專屬寵物').find(r=>r.名稱==='火麒麟');
 assert.equal(fire.屬性,'風10');assert.equal(fire.種族,'飛行系');
 for(const n of audit.existing){const r=rows('專屬寵物').find(r=>r.名稱===n);assert.equal(r.公告日,'2025-12-05');assert(r.入手方法.includes('18144'));}
});
test('本期五條兌換分支正確，舊年度地點不覆蓋',()=>{
 const recipes=rows('寵物合成途徑').filter(r=>r.配方ID.startsWith('fusion-20261210-'));
 assert.equal(recipes.length,5);
 for(const r of recipes){
  assert(r.NPC.includes('艾爾瑪城 236.128'));
  assert.equal(r.活動日期,'2026-12-10～2027-01-07');
  const m=rows('寵物合成途徑-材料').filter(m=>m.配方ID===r.配方ID);
  const p=rows('寵物合成途徑-產物').filter(p=>p.配方ID===r.配方ID);
  assert.equal(m.length,3);assert.equal(m.find(x=>x.種類==='金幣').數量,'100000');
  assert.equal(m.find(x=>x.種類==='道具').數量,'1');
  assert.equal(p.reduce((s,x)=>s+parseFloat(x.機率),0),100);
  assert(m.filter(x=>x.種類==='寵物').every(x=>x.等級==='1'));
  assert(p.every(x=>x.等級==='1'));
 }
 assert(rows('寵物合成途徑').some(r=>r.配方ID==='fusion-a0068'&&r.NPC.includes('里謝里雅堡')));
});
test('活動期限、領獎條件與既有裝備銜接',()=>{
 const event=rows('限時活動').filter(r=>r.活動==='聖誕回歸迎新');
 assert.equal(event.length,1);assert.equal(event[0].開始,'2026-12-10 12:00');assert.equal(event[0].結束,'2027-01-07 12:00');
 const p=text('content/pages/任務攻略/限時活動/聖誕回歸迎新.md');
 for(const s of ['retum-game.html','綁定後不能解除','背包空格','劈哩桑是34%，NPC兌換是33%','艾爾瑪城（236,128）'])assert(p.includes(s),s);
 assert(rows('傳奇套裝-15').some(r=>Object.values(r).some(v=>v.includes('限定格鬥家'))));
 assert(!text('content/data/傳奇套裝-16.csv').includes('聖誕頌歌輕弓'));
 for(const name of ['青煙雲傘召喚書','翡翠鬧鐘召喚書','火麒麟召喚書','劈哩族召喚書','聖誕星人許願卡'])assert.equal(rows('道具庫').filter(r=>r.名稱===name).length,1);
});
