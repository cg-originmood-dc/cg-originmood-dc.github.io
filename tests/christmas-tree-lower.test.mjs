import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = path => fs.readFileSync(path, 'utf8');
const page = read('content/pages/任務攻略/限時活動/消失的聖誕樹之謎下.md');

test('聖誕樹下篇保留舊站流程、選項分支及迷宮資料', () => {
  for (const value of ['2026/12/17～2026/12/31', '13,2', '不可省略', '555,396',
    '選「否」', '選「是」', '伍瑟德的指環', '馬基夫的路線圖', '冰域雪珠',
    '| 1F | 97～101 |', '| 5F | 108～111 |', '共10層', 'Lv120', '最多5隻',
    '純水水晶', '46,49', '隨機一隻聖誕熊',
    'sites.google.com/view/goodluck2cg/']) assert(page.includes(value), value);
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
