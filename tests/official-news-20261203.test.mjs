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

test('聖誕樹任務已確認開放，保留截止並同步本期流程',()=>{
 const event=rows('限時活動').find(r=>r.活動==='消失的聖誕樹之謎（上）');
 assert(event.備註.includes('玩家確認已開放'));
 assert.equal(event.結束,'2026-12-17 12:00');
 const page=text('content/pages/任務攻略/限時活動/消失的聖誕樹之謎.md');
 assert(page.includes('活動已開放'));
 assert(page.includes('克里夫（41,25）'));
 assert(event.關聯內容.includes('15層'));
 assert(event.關聯內容.includes('雷克塔爾鎮醫院'));
 assert(!/維護另預定|實際入場依開服/.test(page+event.備註));
});

test('聖誕樹初心流程取代早期版本，保留領獎限制及封印卡不確定性',()=>{
 const page=text('content/pages/任務攻略/限時活動/消失的聖誕樹之謎.md');
 for(const value of ['4A 時髦帽子','入場時會收走','42,67','362,491','這段對話不可省略','456,543','15層','勝利後，再','雷克塔爾鎮醫院','12,8','每個角色各領取','先丟掉「給巴克亞的信」','再從步驟1重新接任務','88～90','94～96','| 10F | 102～104 |','| 12F | 105～107 |','109～111','1,500～2,000','純水水晶','物理職業友善','可收寵郵','特殊系封印卡','掉落對象、數量與機率尚待確認','sites.google.com/view/goodluck2cg/'])assert(page.includes(value),value);
 for(const outdated of ['穿過9層','薰風村','21,19','Lv119～134','35,000','每隻約8,000','5張待鑑定'])assert(!page.includes(outdated),outdated);
 assert(page.includes('本站12/5實戰觀測的顯示範圍'));
 assert(page.includes('先確認每個角色背包有空格，否則領不到寶箱'));
 assert(page.includes('滿包時任務仍會繼續，但領不到寶箱'));
 assert(!page.includes('是否能補領尚待確認'));
 assert(!page.includes('對話後請逐一確認'));
 assert(!page.includes('信」不會收走，請保留'));
 assert(!page.includes('無法再進入迷宮'));
 const event=rows('限時活動').find(r=>r.活動==='消失的聖誕樹之謎（上）');
 assert(event.備註.includes('從頭重解才能再進迷宮'));
});

test('王戰血量保留原始觀測值，攻略只顯示整數約數',()=>{
 const data=JSON.parse(text('content/data/聖誕樹王戰觀測.json'));
 const page=text('content/pages/任務攻略/限時活動/消失的聖誕樹之謎.md');
 assert.deepEqual(data.enemies.map(e=>[e.name,e.level,e.observedMin,e.observedMax]),[
  ['紅帽哥布林',135,7008,8047],['可疑的商人',140,32050,35862],['赤盔野豬戰士',135,2477,2911]
 ]);
 for(const e of data.enemies)assert(page.includes(`| Lv${e.level}${e.name} | ${e.displayRange} |`));
 assert(page.includes('並非固定血量'));
 assert(!page.includes('尚無本期確認的頭目總血量'));
});

test('聖誕樹固定地圖完整，接任與領獎座標一致且不畫隨機迷宮路線',()=>{
 const data=JSON.parse(text('content/data/quest-maps/christmas-tree-upper.json'));
 const page=text('content/pages/任務攻略/限時活動/消失的聖誕樹之謎.md');
 assert.deepEqual(data.maps.map(m=>m.id),[30010,30017,30195,30001,43700,43710]);
 for(const map of data.maps){
  const url=`/img/maps/${data.assetFolder}/${map.assetName}.webp`;
  assert(fs.existsSync('public'+url),url);
  assert(page.includes(`](${url})`),url);
  const image=fs.readFileSync('public'+url);
  assert.equal(image.subarray(8,12).toString(),'WEBP');
 }
 assert.deepEqual(data.maps.find(m=>m.id===30001).routes,[
  [[262,408],[362,490]],[[362,490],[456,542]]
 ]);
 assert.deepEqual(data.maps.find(m=>m.id===30017).points[1].slice(0,2),[42,67]);
 assert.deepEqual(data.maps.find(m=>m.id===43710).points[1].slice(0,2),[12,8]);
 assert(page.includes('從亞諾曼城（135,55）進尤金尼亞堡'));
 assert(page.includes('堡內（42,67）進光榮大廳'));
 assert(page.includes('雷克塔爾鎮（77,93）進醫院'));
 assert(page.includes('15層隨機迷宮，路線每次不同'));
 assert(fs.existsSync('content/pages/地圖/庫魯克斯島/雷克塔爾鎮.md'));
});

test('王戰採用玩家補充的超毒、防禦與石化捕捉打法',()=>{
 const page=text('content/pages/任務攻略/限時活動/消失的聖誕樹之謎.md');
 for(const value of ['超強中毒魔法（超毒）','每次毒傷500以上','先清小怪再打王','反擊極高','四連擊（舞）','可用防禦應對，不會崩擊','Lv1聖誕靴精怪','先用石化控制小兵'])assert(page.includes(value),value);
 assert(!page.includes('捕捉條件仍待確認'));
 assert(!page.includes('每次毒傷約800～1,000'));
});
