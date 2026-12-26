import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import sharp from 'sharp';

const config = JSON.parse(fs.readFileSync('content/data/quest-maps/erased-continent.json', 'utf8'));
const quest = fs.readFileSync('content/pages/任務攻略/主線任務/海底世界系列/被抹去的大陸.md', 'utf8');

test('七張任務地圖均存在、可解碼，並出現在攻略內', async () => {
  assert.equal(config.maps.length, 7);
  for (const map of config.maps) {
    const file = `${config.outputDirectory}/${map.assetName}.webp`;
    assert(quest.includes(file.replace(/^public/, '')), map.assetName);
    const metadata = await sharp(file).metadata();
    assert.equal(metadata.format, 'webp');
    assert(metadata.width >= 950);
    assert(metadata.height > 300);
  }
});

test('地下通道進出口、地牢站位和 NPC 座標分開標示', () => {
  const passage = config.maps.find(map => map.id === 38699);
  assert.deepEqual(passage.routes, [[[95, 20], [7, 2]]]);
  const jail = config.maps.find(map => map.id === 38700);
  assert.deepEqual(jail.routes, [[[35, 36], [21, 10]]]);
  assert.deepEqual(jail.points[1].slice(0, 2), [21, 8]);
  assert.deepEqual(jail.points[2].slice(0, 2), [25, 16]);
  assert(!jail.transitions?.length, '不可把未確認傳送落點畫成路線');
  assert(quest.includes('不用走進牢房'));
  assert(quest.includes('不需解散隊伍'));
  assert(quest.includes('囚犯與軍官之間不是步行路線'));
});

test('流程無重複步驟，保留暗號及神木外路線', () => {
  assert.equal((quest.match(/^### [1-6]\. /gm) || []).length, 6);
  assert(quest.includes('冒險之心永不歇止'));
  assert(quest.includes('已知道暗號可省略'));
  assert(quest.includes('禁地追蹤/frelia-overview.webp'));
  assert(quest.includes('/禁地追蹤#1-從維諾亞村穿過海底洞窟'));
});
