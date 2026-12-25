import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = path => fs.readFileSync(path, 'utf8');
const page = read('content/pages/任務攻略/限時活動/消失的聖誕樹之謎下.md');

test('5層迷宮後的頂樓無法寵郵', () => {
  const section=page.split('## 3.')[1].split('## 4.')[0];
  assert(section.includes('通過5層迷宮後的頂樓（盜賊團密道出口）無法寵郵'));
});

test('先醫院巴克亞再哨兵，入場失敗檢查信件及兩段對話', () => {
  const start=page.split('## 1.')[1].split('## 2.')[0];
  assert(start.includes('找哨兵前，別忘了先完成上篇的醫院對話'));
  assert(start.includes('醫院（77,93）找巴克亞（12,8）'));
  assert(start.indexOf('找巴克亞（12,8）')<start.indexOf('哨兵（13,2）'));
  assert(start.includes('#領獎雷克塔爾鎮--醫院--巴克亞'));
  assert(page.includes('「這不是你該來的地方」'));
  assert(page.includes('是否帶著信'));
  assert(page.includes('醫院的巴克亞、鎮長家的哨兵'));
});

test('下篇四張固定地圖存在並連結原圖，座標與流程一致', () => {
  const config=JSON.parse(read('content/data/quest-maps/christmas-tree-lower.json'));
  assert.deepEqual(config.maps.map(m=>m.id),[43700,43710,33000,43000]);
  for(const m of config.maps){
    const url='/img/maps/消失的聖誕樹之謎下/'+m.assetName+'.webp';
    assert(fs.existsSync('public'+url));
    assert.equal(page.split(']('+url+')').length-1,2);
  }
  assert.deepEqual(config.maps[0].routes,[[[77,93],[86,46]]]);
  assert.deepEqual(config.maps[1].points[1].slice(0,2),[12,8]);
  assert.deepEqual(config.maps[2].points[1].slice(0,2),[555,396]);
  assert.deepEqual(config.maps[3].points[1].slice(0,2),[523,850]);
  for(const url of ['/地圖/庫魯克斯島/雷克塔爾鎮/','/地圖/米內葛爾島/坎那貝拉村/','/地圖/庫魯克斯島/米諾基亞村/'])assert(page.includes(url));
});

test('聖誕樹下篇保留流程、選項分支及修正後的迷宮資料', () => {
  for (const value of ['2026/12/17～2026/12/31', '13,2', '不可省略', '555,396',
    '選「否」', '選「是」', '伍瑟德的指環', '馬基夫的路線圖', '冰域雪珠',
    '| 1F | 97～101 |', '| 2F | 100～104 |', '| 5F | 108～111 |', '共9層', 'Lv112～114', '最多4隻',
    '純水水晶', '46,49', '隨機一隻聖誕熊',
    'sites.google.com/view/goodluck2cg/']) assert(page.includes(value), value);
});

test('蜥蜴武士固定五隻 Lv120 與九層迷宮一般遭遇分開記錄', () => {
  const boss = page.split('## 4.')[1].split('## 5.')[0];
  const maze = page.split('## 5.')[1].split('## 攜帶寵物')[0];
  assert(boss.includes('蜥蜴武士王戰固定5隻敵人，皆為Lv120'));
  assert(maze.includes('通過9層迷宮'));
  assert(maze.includes('峽谷小路共9層，怪物Lv112～114，每場最多4隻'));
  assert(!maze.includes('Lv120'));
  assert(!maze.includes('10層'));
  assert(!maze.includes('5隻'));
});

test('入口直接戰鬥後進密道，沒有是否選項或飾品兌換', () => {
  const entrance = page.split('## 2.')[1].split('## 3.')[0];
  assert(entrance.includes('對話直接進入戰鬥，獲勝後傳送到**盜賊團密道入口**'));
  assert(!entrance.includes('選「是」'));
  assert(!entrance.includes('選「否」'));
  assert(!page.includes('入口減耗飾品'));
  assert(!page.includes('在步驟2選「否」'));
});

test('練功一人持信帶全隊，豬人諸刃搭配騎士之譽', () => {
  assert(page.includes('練功入場只需隊內一人持有「給巴克亞的信」，即可帶全隊進入'));
  assert(page.includes('赤盔野豬戰士（豬人）只會諸刃'));
  assert(page.includes('騎士之譽**可低傷練功'));
});

test('第1至4層樓梯小地圖可見，第5層傳送石不可見且可能被牆遮住', () => {
  assert(page.includes('第1～4層的樓梯在小地圖上看得到'));
  assert(page.includes('第5層出口是傳送石，小地圖看不到，且可能被牆壁遮住'));
  assert(!page.includes('樓梯在地圖上可辨認'));
});

test('伍瑟德戰後對話選否領飾品或選是交信換指環，五種飾品換隨機聖誕熊', () => {
  for (const value of ['（86,46）** 進入鎮長的家', '月待花附近', '可疑的人（63,11）',
    '擊敗伍瑟德後再對話', '選「否」：** 交出「給巴克亞的信」，換取五種聖誕飾品中的一件',
    '任務在此中斷', '湊齊**五種聖誕飾品**',
    '亞諾曼城冒險者旅館', '隨機一隻聖誕熊', '要練功選「是」；要解任務領獎選「否」']) {
    assert(page.includes(value), value);
  }
  assert(!page.includes('五種被祝福的聖誕鈴鐺'));
  const wuther = page.split('## 3.')[1].split('## 4.')[0];
  assert(wuther.includes('選「否」：** 交出「給巴克亞的信」，換取五種聖誕飾品中的一件'));
  assert(wuther.includes('要兌換的角色必須自己持有信件，沒有信就換不到物品'));
  assert(wuther.includes('選「是」：** 交出「給巴克亞的信」，取得**伍瑟德的指環**並被傳送出去'));
  const lizard = page.split('## 4.')[1].split('## 5.')[0];
  assert(lizard.includes('米諾基亞村東門外'));
  assert(lizard.includes('蜥蜴武士（523,850）** 交談進入戰鬥'));
  assert(!lizard.includes('選「否」'));
  assert(!lizard.includes('鈴鐺'));
});

test('聖誕飾品列出對應技能減耗30%與耐久50', () => {
  for (const [item, skill] of [['聖誕帽','精神衝擊波'],['拐杖糖','因果報應'],['鈴鐺','超強補血魔法'],['鹿角','裂空斬'],['紅襪','亂射']]) {
    assert(page.includes(`| ${item} | ${skill}耗魔減少30% | 50 |`));
  }
  assert(page.includes('被祝福的聖誕鈴鐺：超強補血魔法耗魔減少30%，耐久50'));
});

test('寵物捷徑保留任務道具限制，上下篇互連並提醒保留信件', () => {
  for (const value of ['尤瑟', '523,850', '聖誕鼠大王', '寵物捷徑僅供通行',
    '沒有後續任務所需道具', '](/任務攻略/限時活動/消失的聖誕樹之謎/)']) {
    assert(page.includes(value), value);
  }
  const upper = read('content/pages/任務攻略/限時活動/消失的聖誕樹之謎.md');
  assert(upper.includes('](/任務攻略/限時活動/消失的聖誕樹之謎下/)'));
  assert(upper.includes('請保留「給巴克亞的信」'));
  assert(upper.includes('丟信步驟僅適用於重刷上篇'));
  const nav = JSON.parse(read('content/nav-order.json'));
  assert.equal(nav.indexOf('消失的聖誕樹之謎（下）'), nav.indexOf('消失的聖誕樹之謎（上）') + 1);
});
