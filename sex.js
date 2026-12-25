// 性别：你是谁、对方是谁。文字里 {男|女} 跟着你变，TA 跟着对方变
export const SEX = { me: 'm', ta: 'f' };
const pro = s => s === 'm' ? '他' : '她';
// 陌生人那条线：文里写了「他／她」就照文里的，没写就按段落固定一个，每次都一样
export const strangerSex = m => { const t = [m[2], m[3], ...(m[8] || [])].join('').replace(/他们|其他/g, ''); if (/她/.test(t)) return 'f'; if (/他/.test(t)) return 'm'; let h = 0; for (const c of m[0]) h = (h * 31 + c.codePointAt(0)) >>> 0; return h % 7 < 4 ? 'm' : 'f'; };
export const tx = (s, ta = SEX.ta) => typeof s === 'string' ? s.replace(/\{([^{}|]*)\|([^{}]*)\}/g, (_, a, b) => SEX.me === 'm' ? a : b).replace(/ ?TA ?/g, pro(ta)) : s;
// 住同一间宿舍、借同一套西装这些，朋友和你性别一样时才会出现
const SAME = new Set(['三个和弦', '有吃的吗', '调料放多了', '借来的西装', '半夜的球赛', '换着穿']);
export const fits = (rel, m) => (!m[10] || m[10] === SEX.me) && !(rel === 'friend' && SEX.me !== SEX.ta && SAME.has(m[0]));
