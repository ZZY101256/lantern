// 对话的样子、“跳过”的说法、每段的镜头和天气、路上会遇到的事
import { AIR } from './sets.js';
export const SKIPS = ['翻过这一页', '先往前漂', '让它沉下去', '下次再看', '留给以后', '轻轻合上', '不看了，走吧', '把它放回水里', '等想起来再说'];
// 一句话用什么样子说出来
let last = '';
export function styleOf(t, m, second) {
  if (/^phone/.test(m.scene) && !/wipe|gather/.test(m.mini)) return 'chat';
  if (/^「/.test(t)) return 'bub'; if (m.own || /^(trace|flip)$/.test(m.mini) && /^(desk|study)$/.test(m.scene)) return 'note'; if (m.mini === 'flip') return second ? 'film' : 'ink';
  const P = m.a.length + m.b.length > 60 ? ['side', 'sub', 'ink'] : ['vert', 'ink', 'type', 'film', 'side', 'sub'].filter(s => s !== last); return last = P[Math.random() * P.length | 0];
}
// 每段记忆的镜头：远近高低、慢慢绕、天光、颜色、天气
const SH = { std: [4.9, 1.32, -.075, 47, 0], near: [3.7, 1.42, -.035, 43, 0], high: [5.7, 2.75, -.225, 46, 0], far: [6.6, 1.15, -.015, 40, 0], orb: [4.8, 1.25, -.065, 46, .30], low: [4.6, 1.02, -.010, 48, 0] };
export const shot = m => { const fix = /^(fire|stars|gather|catch|look|echo|trace|drag|balance|clap)$/.test(m.mini), k = fix ? (/^(clap|echo)$/.test(m.mini) ? ['std', 'orb'][Math.random() * 2 | 0] : 'std') : m.mini === 'push' ? 'high' : m.mini === 'skip' ? ['std', 'low'][Math.random() * 2 | 0] : ['near', 'high', 'far', 'orb', 'low', 'near', 'orb'][Math.random() * 7 | 0], s = SH[k], a = AIR[m.set] || [.9, 1, 1, 1], T = m.tags || []; return { D: s[0], h: s[1], pit: s[2], fov: s[3], orb: s[4], night: a[0], tint: [a[1], a[2], a[3]], rain: T.includes('rain') ? 1 : 0, snow: T.includes('snow') ? 1 : 0 }; };
// 路上的事：不一定会遇到。每点亮一盏灯，只有一成多的机会，一局最多两次
export const EVENTS = { rain: '下雨了。雨会浇小你的火', meteor: '流星来了。碰一碰它们，火会旺一点', whale: '水底下，有什么很大的东西游过来了', fog: '起雾了。跟着那道光柱走', fleet: '看，不是只有你一盏', petals: '起风了，花瓣会推着你往前走', stars: '水里全是星星。漂过去，把它们带走' };
export const roll = () => { const W = { rain: 1, meteor: 1, whale: .45, fog: .8, fleet: 1, petals: 1, stars: 1 }, o = {}; let n = 0; for (let k = 1; k < 9 && n < 2; k++) { if (Math.random() > .1) continue; const ks = Object.keys(W); let t = Math.random() * ks.reduce((a, q) => a + W[q], 0); for (const q of ks) if ((t -= W[q]) <= 0) { o[k] = q; delete W[q]; n++; break; } } return o; };
