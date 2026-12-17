import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {parse} from 'csv-parse/sync';
const read=p=>fs.readFileSync(p,'utf8');
const rows=n=>parse(read('content/data/'+n+'.csv'),{columns:true,bom:true,skip_empty_lines:true,relax_column_count_less:true});
const audit=JSON.parse(read('content/data/公告寵物核對-20261218.json'));
const expected={"歡樂的聖誕熊":{"stats":[26,14,22,32,31],"race":"特殊系","element":"風10"},"喜悅的聖誕熊":{"stats":[26,7,23,34,35],"race":"特殊系","element":"水10"},"平安的聖誕熊":{"stats":[21,9,24,35,36],"race":"特殊系","element":"火10"},"希望的聖誕熊":{"stats":[25,19,7,33,41],"race":"特殊系","element":"地10"},"尤瑟":{"stats":[50,40,8,19,8],"race":"人形系","element":"火10"},"藍焰石精":{"stats":[33,6,19,21,46],"race":"金屬系","element":"地2水8"},"青耳蛋仔":{"stats":[21,13,15,33,43],"race":"特殊系","element":"地2水8"},"聖誕鼠大王":{"stats":[39,6,6,25,49],"race":"野獸系","element":"火10"},"海底判官":{"stats":[45,45,10,15,10],"race":"特殊系","element":"地10"},"蒼藍牛頭怪":{"stats":[42,37,7,27,7],"race":"不死系","element":"水10"},"暴君閻羅":{"stats":[44,42,5,29,5],"race":"不死系","element":"水10"}};

test('三篇公告完整，11新寵與4回鍋寵不重複',()=>{
 assert.equal(audit.added.length,11);
 assert.equal(audit.existing.length,4);
 assert.equal(audit.articles.reduce((sum,a)=>sum+a.pets.length,0),15);
 for(const a of audit.articles){
  assert(fs.existsSync('content/公告存檔/'+a.id+'.md'));
  assert.equal(rows('官方公告索引').filter(r=>r.公告連結.includes(a.url)).length,1);
  for(const n of a.pets)assert.equal(rows('專屬寵物').filter(r=>r.名稱===n).length,1,n);
 }
});

test('新寵五檔總和、屬性、技能試算及本地圖片一致',()=>{
 const pets=rows('專屬寵物');
 const presets=JSON.parse(read('content/data/寵物技能試算預設.json')).pets;
 for(const [name,e] of Object.entries(expected)){
  const p=pets.find(p=>p.名稱===name);
  assert.deepEqual(['體力','力量','防禦','速度','魔法'].map(k=>+p[k]),e.stats);
  assert.equal(+p.總檔,e.stats.reduce((a,b)=>a+b));
  assert.equal(p.種族,e.race);assert.equal(p.屬性,e.element);assert.equal(p.技格,'8');
  assert.equal(presets.filter(p=>p.name===name).length,1);
  assert.deepEqual(presets.find(p=>p.name===name).skills,p.技能.split('、'));
  assert(fs.statSync('public'+p.image).size>100);
  assert(fs.statSync('public/img/thumb/專屬寵物/'+name+'.webp').size>100);
  assert(p.入手方法);
 }
});

test('回鍋精靈保留原公告與用途，機率與捷徑限制完整',()=>{
 const pets=rows('專屬寵物');
 for(const n of audit.existing){
  const p=pets.find(p=>p.名稱===n);
  assert.equal(p.公告日,'2023-12-06');
  assert.equal(p.技格,'9');
  assert(p.任務用途.includes('蒼月聖學院'));
  assert(p.入手方法.includes('2%獲得召喚書'));
 }
 for(const n of ['尤瑟','聖誕鼠大王'])assert(pets.find(p=>p.名稱===n).任務用途.includes('後續仍需任務道具'));
 const rat=pets.find(p=>p.名稱==='聖誕鼠大王').入手方法;
 for(const s of ['任意等級','100000G','1%','99%'])assert(rat.includes(s),s);
 const boss=pets.find(p=>p.名稱==='暴君閻羅').入手方法;
 for(const s of ['0.1%','188','10%','90%','閻羅之印3個','閻羅之印1個'])assert(boss.includes(s),s);
});
