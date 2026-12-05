import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

test('家族任務賽：修正海姆/唐納德誤複製之 NPC 站位，並維持既有殺人螳螂說明', () => {
  const txt = fs.readFileSync('content/pages/任務攻略/專屬任務/家族任務賽.md', 'utf8');
  assert(txt.includes('殺人螳螂會掉落大米'));
  assert(txt.includes('<strong>廚師海姆</strong>\n到家族廣場與廚師海姆（玩家截圖站位約 140, 118 附近）對話'));
  assert(txt.includes('<strong>守備官唐納德</strong>\n到家族廣場與守備官唐納德（玩家截圖站位約 132, 111 附近）對話'));
  assert.equal((txt.match(/到家族廣場與結界師\(141\.99\)對話/g) || []).length, 1);
});

test('初心家族成立任務：第10步獨立分段並維持既有空之石與領域之石交件敘述', () => {
  const txt = fs.readFileSync('content/pages/任務攻略/專屬任務/初心家族成立任務.md', 'utf8');
  assert(txt.includes('交出空之石和領域之石'));
  assert(txt.includes('\n\n10　湊齊３種物資'));
});

test('救贖之子：補齊傳送石(52.37)漏掉的右括號', () => {
  const txt = fs.readFileSync('content/pages/任務攻略/主線任務/混沌雙子系列/救贖之子.md', 'utf8');
  assert(!txt.includes('傳送石(52.37進入'));
  assert(txt.includes('傳送石(52.37)進入'));
});
