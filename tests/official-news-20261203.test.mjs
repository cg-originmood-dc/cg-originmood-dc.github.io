import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {parse} from 'csv-parse/sync';
const text = p => fs.readFileSync(p,'utf8');
const rows = n => parse(text(`content/data/${n}.csv`),{columns:true,bom:true,skip_empty_lines:true,relax_column_count:true});
test('五篇公告及六隻寵物完整核對，不重複新增回鍋寵',()=>{
 const audit=JSON.parse(text('content/data/公告寵物核對-20261203.json'));
 assert.equal(audit.articles.length,5);
 for(const a of audit.articles){
  assert(fs.existsSync(`content/公告存檔/${a.id}.md`));
  assert.equal(rows('官方公告索引').filter(r=>r.公告連結.includes(a.url)).length,1);
  for(const name of a.pets)assert.equal(rows('專屬寵物').filter(r=>r.名稱===name).length,1);
 }
 const expected={爆爆遊俠:[28,47,11,29,10],寶石水晶螃蟹:[22,8,16,34,45],白銀鸚鵡:[35,9,14,26,41]};
 for(const [name,stats] of Object.entries(expected)){
  const p=rows('專屬寵物').find(r=>r.名稱===name);
  assert.deepEqual(['體力','力量','防禦','速度','魔法'].map(k=>+p[k]),stats);
  assert.equal(stats.reduce((a,b)=>a+b),+p.總檔);
  assert.equal(p.技格,'8');
  assert(fs.existsSync('public'+p.image));
  assert(fs.existsSync(`public/img/thumb/專屬寵物/${name}.webp`));
 }
});
test('裂空斬十二級更新非專屬耗魔及倍率，刀客上限同步',()=>{
 const skill=rows('技能等級效果').filter(r=>r.技能==='裂空斬'&&r.適用==='人物');
 assert.equal(skill.length,12);
 for(const r of skill){assert.equal(+r.魔力消耗,+r.等級*9);assert(r.效果.includes(+r.等級<=10?'70%':'72%'));assert(r.效果.includes('非專屬耗魔'));}
 const cap=rows('初心刀客技能上限').find(r=>r.技能==='裂空斬');
 assert.deepEqual(['見習','正式','王宮','師範','大師'].map(k=>cap[k]),['4','6','8','10','12']);
});
test('活動期限不誤套用至秘寶，莉莉蓮機率保留官方99%並標註疑義',()=>{
 assert.equal(rows('限時活動').find(r=>r.活動==='聖樹勇者秘寶').結束,'');
 assert.equal(rows('限時活動').find(r=>r.活動==='消失的聖誕樹之謎（上）').結束,'2026-12-17 12:00');
 const page=text('content/pages/任務攻略/主線任務/天空之城系列/櫻花樹之淚.md');
 const chances=[...page.matchAll(/\| (\d+)% \|/g)].map(m=>+m[1]);
 assert.equal(chances.length,9);assert.equal(chances.reduce((a,b)=>a+b),99);
 assert(page.includes('缺少的1%尚待官方確認'));
 assert(rows('官網繕誤紀錄').some(r=>r.對象.includes('莉莉蓮')&&r.官網繕誤內容.includes('合計99%')));
 assert(!page.includes('0.01%'));
});
test('頭飾資料及圖片完整，未公布的等級耐久不推算',()=>{
 for(const name of ['御劍之術頭飾','誅魔劍陣頭飾','邪鳳初現頭飾','兔兔樂園頭飾']){
  for(const dataset of ['特殊飾品頭飾','特殊飾品頭飾-2']){
   const found=rows(dataset).filter(r=>r.名稱===name);assert.equal(found.length,1);
   assert.equal(found[0].等級,'');assert.equal(found[0].耐久,'');assert(fs.existsSync('public'+found[0].image));
  }
 }
});
