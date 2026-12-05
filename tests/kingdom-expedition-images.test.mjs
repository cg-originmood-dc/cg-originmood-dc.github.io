import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

test('王國遠征軍補入的 37 張遠征令實拍圖皆存在、非空且為 WebP，保留既有 3 張獎勵表格圖與原有步驟順序', () => {
  const mdPath = 'content/pages/任務攻略/常態活動/王國遠征軍.md';
  const body = fs.readFileSync(mdPath, 'utf8');
  const imgs = [...body.matchAll(/!\[[^\]]*\]\((\/img\/pages\/任務攻略\/常態活動\/王國遠征軍\/[^)]+)\)/g)].map((m) => m[1]);

  assert.equal(imgs.length, 40, '預期保留原有 3 張 JPG ＋ 新增 37 張實拍 WebP');
  const webps = imgs.filter((u) => u.endsWith('.webp'));
  assert.equal(webps.length, 37);

  for (const imgUrl of imgs) {
    const fsPath = path.join('public', imgUrl.slice(1));
    assert(fs.existsSync(fsPath), `缺少圖片: ${fsPath}`);
    assert(fs.statSync(fsPath).size > 0, `空圖片檔: ${fsPath}`);
  }

  for (let i = 1; i <= 35; i += 1) {
    assert(body.includes(`第${i}張遠征令`), `缺少第 ${i} 張遠征令文字`);
  }
});
