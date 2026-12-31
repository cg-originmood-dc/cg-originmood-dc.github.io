/**
 * 精神衝擊波傷害公式。等級常數來自 content/data/精神衝擊波等級常數.csv。
 * 所有取整皆為 Math.trunc（向零截斷，對應試算表 TRUNC()，非 Math.floor／INT()）。
 */
export interface ShockwaveLevel {
  等級: number;
  精神門檻: number;
  精神倍率: number;
  基礎攻擊: number;
}

export function parseShockwaveLevels(
  rows: Record<string, string>[],
): ShockwaveLevel[] {
  return rows
    .map((r) => ({
      等級: Number(r.等級),
      精神門檻: Number(r.精神門檻),
      精神倍率: Number(String(r.精神倍率 ?? '').replace('%', '')),
      基礎攻擊: Number(r.基礎攻擊),
    }))
    .filter(
      (r) =>
        Number.isFinite(r.等級) &&
        Number.isFinite(r.精神門檻) &&
        Number.isFinite(r.精神倍率) &&
        Number.isFinite(r.基礎攻擊),
    )
    .sort((a, b) => a.等級 - b.等級);
}

export function shockwaveThreshold(level: number): number {
  return 100 + 20 * level;
}

export function shockwavePercent(level: number): number {
  return 60 + 2 * level;
}

export function shockwaveDelta(mind: number, level: number): number {
  const threshold = shockwaveThreshold(level);
  const diff = mind - threshold;
  return mind >= threshold ? diff : 2 * diff;
}

export function shockwaveAttack(mind: number, level: number, baseAttack: number): number {
  const delta = shockwaveDelta(mind, level);
  return baseAttack + Math.trunc((shockwavePercent(level) * delta) / 100);
}

export function shockwaveDen(attack: number, defense: number): number {
  return Math.trunc(attack / 3) + Math.max(defense, 1);
}

export function shockwaveDamage(attack: number, defense: number, roll = 100): number {
  const den = shockwaveDen(attack, defense);
  if (den <= 0) return NaN;
  return Math.trunc((attack * attack * roll) / (100 * den));
}
