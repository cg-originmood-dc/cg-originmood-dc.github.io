import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {parse} from 'csv-parse/sync';
import {selectBannerEvent} from '../src/lib/eventBanner.ts';

const config=JSON.parse(readFileSync('content/data/活動橫幅.json','utf8'));
const rows=parse(readFileSync('content/data/限時活動.csv','utf8'),{columns:true,bom:true,relax_column_count:true});
const iso=s=>s ? s.replace(' ','T')+(s.length===16?':00':'')+'+08:00' : '';
const events=rows.map(r=>{
 const i=config.優先活動.findIndex(v=>v.活動===r.活動&&v.期別===r.期別);
 return {n:r.期別,t:config.優先活動[i]?.標題||r.期別,p:i<0?0:config.優先活動.length-i,s:iso(r.開始),e:iso(r.結束),u:r.頁面,gn:'',gu:''};
});
test('12/4全站主打聖誕樹任務，標題完整並連到攻略',()=>{
 const live=selectBannerEvent(events,Date.parse('2026-12-04T12:00:00+08:00'));
 assert.equal(live.t,'消失的聖誕樹之謎（上）');
 assert.equal(live.u,'/任務攻略/限時活動/消失的聖誕樹之謎');
 assert.equal(live.n,'2026聖誕活動'); // 關閉狀態沿用期別，不受顯示標題變更影響。
});
test('主打活動開始前或結束後不顯示，改選其他有效活動',()=>{
 for(const at of ['2026-12-03T11:59:59+08:00','2026-12-17T12:00:00+08:00']){
  const live=selectBannerEvent(events,Date.parse(at));
  assert(live);
  assert.notEqual(live.n,'2026聖誕活動');
 }
 assert.equal(selectBannerEvent(events,Date.parse('2030-01-01T00:00:00+08:00')),null);
});
test('無主打優先時仍取最早截止，且不修改輸入陣列',()=>{
 const copy=events.map(e=>({...e,p:0}));
 const before=JSON.stringify(copy);
 assert.equal(selectBannerEvent(copy,Date.parse('2026-12-04T12:00:00+08:00')).n,'2026十一月黑耀帝尊寶盒');
 assert.equal(JSON.stringify(copy),before);
});
