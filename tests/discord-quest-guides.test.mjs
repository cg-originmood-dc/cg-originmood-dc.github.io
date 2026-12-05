import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const newGuides = [
  'content/pages/任務攻略/主線任務/海底世界系列/黑潮遺跡.md',
  'content/pages/任務攻略/主線任務/海底世界系列/太晶之謎-砂之鎧.md',
  'content/pages/任務攻略/主線任務/天空之城系列/艾爾瑪城傳送許可證.md',
  'content/pages/任務攻略/主線任務/天空之城系列/魔盜團據點.md',
  'content/pages/任務攻略/主線任務/天空之城系列/雷鳴之森.md',
  'content/pages/任務攻略/主線任務/天空之城系列/墮落的暗靈.md',
  'content/pages/任務攻略/主線任務/混沌雙子系列/應許之地.md',
  'content/pages/職業技能任務/心眼技能任務.md',
  'content/pages/職業技能任務/鬥志昂揚魔法.md',
  'content/pages/職業技能任務/月讀之海-仙人專技.md',
  'content/pages/職業技能任務/鋒上魂.md',
  'content/pages/任務攻略/專屬任務/御法劍仙就職任務.md',
  'content/pages/任務攻略/專屬任務/家族水晶鑄造.md',
  'content/pages/任務攻略/專屬任務/荒古妖王.md',
  'content/pages/任務攻略/限時活動/勇者小戰場.md',
  'content/pages/任務攻略/限時活動/新年集靈珠.md',
  'content/pages/任務攻略/限時活動/元宵燈會-2026.md',
  'content/pages/任務攻略/限時活動/第八軍團長選拔試煉.md',
  'content/pages/任務攻略/限時活動/卡牌魔法屋.md',
];

test('19 篇新增 Discord 攻略存在、具完整 frontmatter 並已註冊於 nav-order.json', () => {
  const navOrder = JSON.parse(fs.readFileSync('content/nav-order.json', 'utf8'));
  const navSet = new Set(navOrder);

  for (const relPath of newGuides) {
    assert(fs.existsSync(relPath), `缺少頁面: ${relPath}`);
    const body = fs.readFileSync(relPath, 'utf8');
    const titleMatch = body.match(/^title:\s*"([^"]+)"/m);
    assert(titleMatch, `缺少 title frontmatter: ${relPath}`);
    assert(body.includes('\nbreadcrumb:\n'), `缺少 breadcrumb frontmatter: ${relPath}`);
    assert(navSet.has(titleMatch[1]), `nav-order.json 缺少標題 "${titleMatch[1]}" (${relPath})`);
  }
});

test('所有新增攻略嵌入圖片皆存在且為非空檔案，且無斷裂站內連結', () => {
  const validPageRoutes = new Set();
  const walkPages = (dir) => {
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, ent.name);
      if (ent.isDirectory()) walkPages(full);
      else if (ent.name.endsWith('.md')) {
        const rel = '/' + path.relative('content/pages', full).replace(/\.md$/, '');
        validPageRoutes.add(rel);
      }
    }
  };
  walkPages('content/pages');

  let imageCount = 0;
  for (const relPath of newGuides) {
    const body = fs.readFileSync(relPath, 'utf8');
    const imgs = [...body.matchAll(/!\[[^\]]*\]\((\/img\/[^)]+)\)/g)].map((m) => m[1]);
    assert(imgs.length >= 1, `頁面未包含圖片: ${relPath}`);

    for (const imgUrl of imgs) {
      const diskPath = path.join('public', imgUrl);
      assert(fs.existsSync(diskPath), `圖片檔不存在: ${diskPath} (引用自 ${relPath})`);
      assert(fs.statSync(diskPath).size > 0, `圖片檔為空: ${diskPath}`);
      imageCount += 1;
    }

    const links = [...body.matchAll(/(?<!!)\[[^\]]+\]\((\/[^)]+)\)/g)].map((m) => m[1]);
    for (const link of links) {
      const clean = decodeURIComponent(link).replace(/\/$/, '');
      if (clean.startsWith('/公告存檔/')) {
        const id = clean.replace('/公告存檔/', '');
        assert(fs.existsSync(`content/公告存檔/${id}.md`), `公告不存在: ${clean} (引用自 ${relPath})`);
      } else {
        assert(validPageRoutes.has(clean), `無效站內連結: ${clean} (引用自 ${relPath})`);
      }
    }
  }
  assert.equal(imageCount, 102);
});
