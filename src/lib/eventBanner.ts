export interface BannerEvent {
  n: string;
  t: string;
  s: string;
  e: string;
  u: string;
  gn: string;
  gu: string;
  p: number;
}

/** 只選進行中的活動：先按編輯優先順序，再按截止時間。 */
export function selectBannerEvent(events: BannerEvent[], now: number): BannerEvent | null {
  return events
    .filter((v) => {
      const start = Date.parse(v.s);
      const end = Date.parse(v.e);
      return Number.isFinite(start) && Number.isFinite(end) && now >= start && now < end;
    })
    .sort((a, b) => b.p - a.p || Date.parse(a.e) - Date.parse(b.e))[0] ?? null;
}
