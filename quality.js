// 画质：花海和水按「场景倍率」画，再锐化放大到「屏幕倍率」；人物和光点始终按屏幕倍率画
export const TIERS = [[.8, 1.3], [1, 1.6], [1.2, 2], [1.5, 2.5], [1.8, 3], [2.2, 3], [3, 3]];
const TOP = TIERS.length - 1, WIN = 40;
export function makeQuality(apply, o = {}) {
  const Q = { mode: 'auto', tier: 3, cap: TOP, free: false, log: [] }; let buf = [], skip = 20, ref = 0, pend = 0, calm = 0, cuts = 0, tried = 0;
  const lo = () => Q.mode === 'high' ? 3 : 0, go = (t, w) => { Q.tier = t; pend = w; skip = 14; buf = []; Q.log.push([w, t]); apply(t); };
  Q.set = (mode, tier) => { Q.mode = mode; Q.cap = TOP; Q.free = false; ref = calm = tried = 0; go(mode === 'high' ? 5 : mode === 'low' ? 1 : tier ?? 3, 0); };
  // 每 40 帧看一次中位数。升了变卡就退回；降了没变快，说明卡的不是分辨率，把清晰度还回来
  Q.frame = ms => {
    if (ms > 250) { buf = []; skip = 8; return; } if (skip > 0) { skip--; return; } buf.push(ms); if (buf.length < WIN) return;
    const m = buf.sort((a, b) => a - b)[WIN >> 1]; buf = []; if (Q.mode === 'low') return;
    if (pend === 1) { pend = 0; if (m > Math.max(21, ref * 1.15)) { Q.cap = Q.tier - 1; calm = 0; return go(Q.tier - 1, 0); } ref = m; calm = 0; return; }
    if (pend < 0) { const n = -pend; pend = 0; if (m > ref * .92) { if (n === 1 && m > 36 && Q.tier > lo()) return go(Q.tier - 1, -2); Q.free = true; Q.cap = Math.max(Q.cap, Q.tier + n); return go(Q.tier + n, 0); } ref = m; Q.cap = Q.tier; calm = -6; return; }
    ref = m; calm++;
    if (m > 29 && !Q.free && Q.tier > lo()) return go(Q.tier - 1, -1);
    if (m > 42 && Q.tier <= lo() && cuts < 3) { cuts++; o.thin?.(); skip = 14; return; }
    if (m > 48 && Q.free && Q.tier > lo() && !tried) { tried = 1; Q.free = false; calm = 0; return; }
    if (calm >= 2 && Q.tier < Math.min(Q.cap, o.top ?? TOP) && (m < 19 || Q.free && m < 36)) return go(Q.tier + 1, 1);
    if (calm === 8) o.settle?.(Q);
  };
  return Q;
}
