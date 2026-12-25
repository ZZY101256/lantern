// 发光的老树、水里的椅子、走进雾里的电线杆、河灯、花瓣与光尘
import * as T from './vendor/three.module.min.js';
import { U, COMMON, NOISE, TREE, CHAIR, height } from './light.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
export const rng = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const solid = (defs, col, o = {}) => new T.ShaderMaterial({ side: T.DoubleSide, defines: defs, uniforms: { ...U, uCol: { value: new T.Color(col) }, uTr: { value: new T.Color(o.tr ?? '#000') } },
  vertexShader: /* glsl */`${COMMON}varying vec3 vW,vN,vL;varying float vR;
#ifdef LEAF
attribute vec4 aL;
#endif
#ifdef BARK
attribute vec2 aB;varying vec2 vB;
#endif
void main(){vL=position;vR=0.;vec3 n=normal;
#ifdef BARK
  vB=aB;
#endif
#ifdef USE_INSTANCING
  vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);n=mat3(modelMatrix)*mat3(instanceMatrix)*n;
#else
  vec4 w=modelMatrix*vec4(position,1.);n=mat3(modelMatrix)*n;
#endif
#ifdef LEAF
  vR=aL.w;float g=gust(w.xz);w.xyz+=vec3(.86,-.2,.5)*(g*.16)+vec3(sin(uTime*(5.+aL.w*4.)+aL.w*50.),cos(uTime*(4.+aL.w*5.)+aL.w*30.),0.)*.02*(.4+g*2.);n=mix(normalize(n),aL.xyz,.6);
#endif
  vW=w.xyz;vN=normalize(n);gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader: /* glsl */`${COMMON}varying vec3 vW,vN,vL;varying float vR;uniform vec3 uCol,uTr;
#ifdef BARK
varying vec2 vB;
#endif
void main(){vec3 v=normalize(vW-cameraPosition),N=normalize(vN);
#ifndef LEAF
  if(dot(N,v)>0.)N=-N;
#endif
  vec3 al=uCol;float bump=.5;
#ifdef BARK
  float r1=vn(vec2(vB.x*24.+vn(vB*vec2(6.,2.))*3.,vB.y*2.6)),r2=vn(vec2(vB.x*52.+r1*4.,vB.y*9.)),r3=vn(vB*vec2(150.,60.));float cr=smoothstep(.26,.58,r1*.62+r2*.38);al*=(.16+cr*1.0)*(.62+.76*r3)*(.8+.4*vn(vB*vec2(5.,1.2)));vec3 s=normalize(cross(N,vec3(0.,1.,.01)));N=normalize(N+s*(dFdx(cr)+dFdy(cr))*-2.6+(r3-.5)*.5);al=mix(al,vec3(.055,.066,.040),smoothstep(.62,.8,vn(vL.xz*1.2+vL.y*.7))*.6);
#endif
#ifdef WOOD
  float g=vn(vec2(vL.x*2.+vL.y*3.,(vL.y+vL.z)*60.))*.6+vn(vL.xy*14.)*.4;al*=.6+g*.8;N=normalize(N+(g-.5)*.2);
#endif
  float sh=shadowS(vW+N*.05+uSun*.08,1.8,h21(gl_FragCoord.xy)),cs=cloudS(vW.xz),vl=max(dot(v,uSun),0.),ndl=dot(N,uSun),fr=1.-abs(dot(N,v));vec3 S=SUNC*2.2*cs;
#ifdef LEAF
  al*=.6+vR*.8;
#endif
  vec3 c=al*(mix(AMBD,AMBU,N.y*.5+.5)*1.15+S*max(ndl,0.)*sh);
#ifdef LEAF
  c+=uTr*(.6+vR*.8)*S*sh*(.12+.8*pow(vl,3.));
#else
  c+=uTr*S*sh*(ndl<0.?1.:.2)*(.12+.7*pow(vl,2.));
#endif
  c+=S*pow(fr,3.)*pow(vl,3.)*.22*sh;c+=al*vec3(1.,.5,.2)*lampL(vW)*1.8;
#ifdef LEAF
  {float tw=.75+.25*sin(uTime*.7+vR*40.);vec3 tm=tremor(vW.xz,vR);c+=uTr*(.022+.050*vR*vR+uTree*(.30+.75*vR*vR))*tw+vec3(.95,.75,1.2)*tm.z*.10;}
#endif
#ifdef GLOSS
  c+=skyLod(reflect(v,N),4.)*(.04+.4*pow(fr,4.));
#endif
  gl_FragColor=vec4(fogged(c,vW),distance(vW,cameraPosition));}` });

function tube(pts, r0, r1, sd, L0 = 0) { const p = [], b = [], ix = [], n = pts.length; let ref = V(.3, .1, 1).normalize(), L = L0; for (let i = 0; i < n; i++) { const d = pts[Math.min(i + 1, n - 1)].clone().sub(pts[Math.max(i - 1, 0)]).normalize(), s = ref.clone().cross(d).normalize(), q = d.clone().cross(s); ref = q.clone(); if (i) L += pts[i].distanceTo(pts[i - 1]); const r = Array.isArray(r0) ? r0[i] : r0 + (r1 - r0) * i / (n - 1); for (let k = 0; k <= sd; k++) { const a = k / sd * 6.28319, c = pts[i].clone().addScaledVector(s, Math.cos(a) * r).addScaledVector(q, Math.sin(a) * r); p.push(c.x, c.y, c.z); b.push(k / sd * Math.max(.35, Math.min(1.6, r * 3.2)), L); } if (i) for (let k = 0; k < sd; k++) { const a = (i - 1) * (sd + 1) + k, e = a + sd + 1; ix.push(a, e, a + 1, e, e + 1, a + 1); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('aB', new T.Float32BufferAttribute(b, 2)); g.setIndex(ix); g.computeVertexNormals(); return g; }
function merge(L, ab) { let n = 0, m = 0; for (const g of L) { n += g.attributes.position.count; m += g.index ? g.index.count : g.attributes.position.count; } const P = new Float32Array(n * 3), N = new Float32Array(n * 3), A = new Float32Array(n * 2), I = new Uint32Array(m); let a = 0, b = 0; for (const g of L) { P.set(g.attributes.position.array, a * 3); N.set(g.attributes.normal.array, a * 3); if (ab && g.attributes.aB) A.set(g.attributes.aB.array, a * 2); const c = g.index ? g.index.count : g.attributes.position.count; for (let i = 0; i < c; i++) I[b++] = (g.index ? g.index.array[i] : i) + a; a += g.attributes.position.count; } const o = new T.BufferGeometry(); o.setAttribute('position', new T.BufferAttribute(P, 3)); o.setAttribute('normal', new T.BufferAttribute(N, 3)); o.setAttribute('aB', new T.BufferAttribute(A, 2)); o.setIndex(new T.BufferAttribute(I, 1)); return o; }

function growTree(seed, H, R0, o = {}) { // 递归分枝，枝干按截面积守恒变细
  const R = rng(seed), G = [], tips = [], lim = o.lim ?? .010, sides = o.sides ?? 11;
  const rec = (p, d, r, len, lv) => {
    const n = lv === 0 ? 10 : lv < 3 ? 7 : 5, pts = [p.clone()], rs = [], r1 = r * (lv === 0 ? .66 : .62), ds = [d.clone()]; let q = p.clone(), e = d.clone(); const bend = lv === 0 ? .10 : .20 + lv * .035;
    for (let i = 1; i <= n; i++) { e.add(V((R() - .5) * bend * 2, (R() - .5) * bend * 1.4 + (lv > 0 ? .045 - (lv > 2 ? .03 : 0) : 0), (R() - .5) * bend * 2)).normalize(); q = q.clone().addScaledVector(e, len / n); pts.push(q); ds.push(e.clone()); }
    for (let i = 0; i <= n; i++) { const t = i / n; rs.push((r + (r1 - r) * t) * (lv === 0 ? 1 + 1.25 * Math.exp(-t * 7) : 1 + .25 * Math.exp(-t * 9))); }
    const g = tube(pts, rs, 0, Math.max(3, sides - lv * 2)); if (lv === 0) { const a = g.attributes.position; for (let i = 0; i < a.count; i++) { const y = a.getY(i), k = Math.exp(-Math.max(0, y) * 1.1), an = Math.atan2(a.getZ(i), a.getX(i)), f = 1 + k * .45 * Math.sin(an * 5 + 1) + .05 * Math.sin(an * 7 + y * 1.5); a.setX(i, a.getX(i) * f); a.setZ(i, a.getZ(i) * f); } g.computeVertexNormals(); } G.push(g);
    if (r1 < lim * 1.15 || lv > 7) { tips.push(q, pts[n >> 1]); return; }
    const kids = lv === 0 ? 4 : 2, a0 = R() * 6.28; for (let i = 0; i < kids; i++) { const f = i === 0 ? .80 : lv === 0 ? .62 - i * .05 : .60 + R() * .12, a = a0 + i * (lv === 0 ? 1.75 : 3.0) + R() * .7, b = ds[n], s = V(Math.cos(a), .05, Math.sin(a)); s.addScaledVector(b, -s.dot(b)).normalize(); const sp = (i === 0 ? .30 : .85) * (.75 + R() * .5) * (o.spread ?? 1); rec(q, b.clone().addScaledVector(s, sp).normalize(), r1 * f, len * (lv === 0 ? .62 : .80) * (.78 + R() * .36), lv + 1); }
    if (lv > 0 && lv < 5) { const m = 1 + (R() * 2 | 0); for (let i = 0; i < m; i++) { const k = 2 + (R() * (n - 2) | 0), a = R() * 6.28, b = ds[k], s = V(Math.cos(a), .1, Math.sin(a)); s.addScaledVector(b, -s.dot(b)).normalize(); rec(pts[k], b.clone().addScaledVector(s, 1.1).normalize(), r1 * .34, len * .5 * (.6 + R() * .5), lv + 2); } }
  }; rec(V(0, -.5, 0), V(.10, 1, .05).normalize(), R0, H * .30, 0); return { geo: merge(G, true), tips };
}

export function build(scene, lite) {
  const out = {}, D = new T.Object3D(), R = rng(42), add = (g, m, x = 0, y = 0, z = 0, ry = 0, cast = true) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.rotation.y = ry; o.castShadow = cast; scene.add(o); return o; };
  const bark = solid({ BARK: 1 }, '#4d4550'), wood = solid({ WOOD: 1 }, '#8a7a72'), metal = solid({ GLOSS: 1 }, '#3c3c48');
  // 老树：满树垂下来的花，自己带着微光
  { const y = height(TREE.x, TREE.z) - .1, { geo, tips } = growTree(17, 14.5, .55, { lim: lite ? .013 : .010, sides: 13 }); add(geo, bark, TREE.x, y, TREE.z);
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([0, 0, 0, -.034, .030, .012, -.022, .064, .004, .022, .064, .004, .034, .030, .012], 3)); g.setIndex([0, 1, 2, 0, 2, 3, 0, 3, 4]); g.computeVertexNormals();
    const L = [], per = lite ? 22 : 38; tips.forEach((t, k) => { for (let i = 0; i < per; i++) { const u = R() * 6.28, w = R() * 2 - 1, q = Math.sqrt(1 - w * w), rr = Math.cbrt(R()) * .52; L.push([t.clone().add(V(Math.cos(u) * q * rr, w * rr * .8, Math.sin(u) * q * rr)), 1]); } if (R() < .46) { const len = .8 + R() * 2.7, n = Math.floor(len / (lite ? .085 : .05)), a = R() * 6; for (let i = 0; i < n; i++) { const f = i / n; L.push([t.clone().add(V(Math.sin(f * 3 + a) * .05 + (R() - .5) * .12 * (1 - f * .75), -f * len, Math.cos(f * 2.4 + a) * .05 + (R() - .5) * .12 * (1 - f * .75))), 1.05 - f * .45]); } } });
    const m = new T.InstancedMesh(g, out.leafMat = solid({ LEAF: 1 }, '#b9a0bb', { tr: '#e8a3ad' }), L.length), a = new Float32Array(L.length * 4), c = V(0, 8.5, 0); L.forEach(([p, s], i) => { D.position.copy(p); D.rotation.set(R() * 6, R() * 6, R() * 6); D.scale.setScalar((lite ? 1.9 : 1.45) * s * (.75 + R() * .6)); D.updateMatrix(); m.setMatrixAt(i, D.matrix); const n = p.clone().sub(c).normalize(); a.set([n.x, n.y, n.z, R()], i * 4); }); g.setAttribute('aL', new T.InstancedBufferAttribute(a, 4)); m.position.set(TREE.x, y, TREE.z); m.castShadow = true; m.frustumCulled = false; scene.add(m); out.blossoms = L.length; }
  // 椅子：四条腿浸在水里，朝着光
  { const b = (w, h, d, x, y, z, rx = 0) => { const g = new T.BoxGeometry(w, h, d); if (rx) g.rotateX(rx); return g.translate(x, y, z); }, L = [b(.43, .032, .41, 0, .45, 0)]; for (const s of [-1, 1]) { L.push(b(.034, .75, .034, s * .185, .07, -.18), b(.034, 1.28, .034, s * .185, .33, .19, .07), b(.024, .024, .34, s * .185, .26, 0)); } for (const y of [.64, .77, .90]) L.push(b(.36, .052, .015, 0, y, .205 + (y - .45) * .07, .07)); L.push(b(.34, .024, .024, 0, .30, -.18)); const m = add(merge(L), wood, CHAIR.x, -.16, CHAIR.z, -.17 + .38); m.rotation.z = .028; out.chair = m; }
  // 树下的秋千
  { const g = merge([new T.BoxGeometry(.52, .035, .22).translate(0, -3.0, 0), tube([V(-.21, 0, 0), V(-.21, -1.5, 0), V(-.21, -3, 0)], .009, .009, 5), tube([V(.21, 0, 0), V(.21, -1.5, 0), V(.21, -3, 0)], .009, .009, 5)], true), y = 1.0; out.swing = add(g, wood, TREE.x + 2.5, y + 3.3, TREE.z + 1.7, .3); add(tube([V(-2.5, -.45, -1.7), V(-1.2, .10, -.8), V(0, .02, 0), V(.9, .12, .5), V(1.7, .45, .8)], [.15, .10, .070, .05, .018], 0, 9), bark, TREE.x + 2.5, y + 3.3, TREE.z + 1.7); out.sw = { a: .16, v: 0 }; }
  // 电线杆，站在水里，一根根走进雾里
  { const P = [], pole = [], wire = []; for (let i = 0; i < 15; i++) P.push(V(15 - i * 1.1 + Math.sin(i * 1.3) * .3, -.8, 6 - i * 15)); P.forEach((p, i) => { const lean = Math.sin(i * 7.3) * .028, top = V(p.x + lean * 8, 7.6, p.z); pole.push(tube([p, p.clone().lerp(top, .5), top], .115, .075, 8)); for (const [h, w] of [[-.32, .95], [-.98, .68]]) pole.push(new T.BoxGeometry(w * 2, .09, .09).translate(top.x, top.y + h, top.z)); for (const o of [-.82, -.28, .28, .82]) pole.push(new T.CylinderGeometry(.03, .045, .13, 7).translate(top.x + o, top.y - .21, top.z)); if (i) { const q = P[i - 1], ql = Math.sin((i - 1) * 7.3) * .028; for (const [h, o] of [[-.15, -.82], [-.15, .82], [-.15, .28], [-.90, -.55], [-.90, .55]]) { const A = V(q.x + ql * 8 + o, 7.6 + h, q.z), B = V(p.x + lean * 8 + o, 7.6 + h, p.z), pts = []; for (let j = 0; j <= 16; j++) { const t = j / 16; pts.push(A.clone().lerp(B, t).add(V(0, -4 * t * (1 - t) * .85, 0))); } wire.push(tube(pts, .012, .012, 3)); } } }); add(merge(pole, true), wood, 0, 0, 0, 0, false); add(merge(wire, true), metal, 0, 0, 0, 0, false); }
  // 远处岸上的树
  { const ks = [1, 2, 3].map(i => growTree(60 + i, 11, .30, { lim: .028, sides: 7, spread: .8 }).geo), M = ks.map(() => []); for (let i = 0; i < 40; i++) { const a = -Math.PI / 2 + (R() - .5) * 2.6, d = 175 + R() * 90, x = Math.cos(a) * d, z = Math.sin(a) * d - 10; D.position.set(x, height(x, z) - .4, z); D.rotation.set(0, R() * 6.28, 0); D.scale.setScalar(.8 + R() * .9); D.updateMatrix(); M[i % 3].push(D.matrix.clone()); } ks.forEach((g, i) => { const m = new T.InstancedMesh(g, bark, M[i].length); M[i].forEach((q, j) => m.setMatrixAt(j, q)); m.frustumCulled = false; scene.add(m); }); }
  // 河灯：aS = 位置与亮度，aQ = 缩放、朝向、倾斜
  { const n = 84, g = new T.InstancedBufferGeometry(), b = new T.BoxGeometry(.24, .26, .24, 1, 3, 1).translate(0, .15, 0); for (const k of ['position', 'normal']) g.setAttribute(k, b.attributes[k]); g.setIndex(b.index); const a = new T.InstancedBufferAttribute(new Float32Array(n * 4), 4), q = new T.InstancedBufferAttribute(new Float32Array(n * 4), 4); g.setAttribute('aS', a); g.setAttribute('aQ', q); g.instanceCount = n; out.lampA = a; out.lampQ = q; out.lampN = n; out.lamps = add(g, new T.ShaderMaterial({ uniforms: U, side: T.DoubleSide, vertexShader: /* glsl */`${COMMON}attribute vec4 aS,aQ;varying vec3 vW,vL;varying float vF,vO;
void main(){float s=aQ.x,r=aQ.y;vec3 p=position*s;p.xz*=1.-.22*position.y/.28;p.yz=mat2(cos(aQ.z),sin(aQ.z),-sin(aQ.z),cos(aQ.z))*p.yz;p.xy=mat2(cos(aQ.w),sin(aQ.w),-sin(aQ.w),cos(aQ.w))*p.xy;p.xz=mat2(cos(r),sin(r),-sin(r),cos(r))*p.xz;
  vL=position;vO=aS.w;float sd=r*7.;vF=aS.w*(.84+.16*sin(uTime*(6.+fract(sd)*3.)+sd)*sin(uTime*2.3+sd*2.));vW=aS.xyz+p;gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`, fragmentShader: /* glsl */`${COMMON}varying vec3 vW,vL;varying float vF,vO;
void main(){float y=vL.y/.28,ed=min(abs(vL.x),abs(vL.z))/.12;float fr=max(smoothstep(.86,.96,ed),step(.94,y));float core=exp(-pow((y-.32)*2.1,2.))*(1.-ed*.35);vec3 v=normalize(vW-cameraPosition);
  vec3 c=mix(vec3(1.,.36,.13),vec3(1.,.70,.40),core)*(.22+2.1*core)*vF;vec3 cold=vec3(.20,.21,.28)*(AMBU*1.6+SUNC*(.30+.9*pow(max(dot(v,uSun),0.),4.)))*(.8+.4*y);c+=cold*(1.-min(vO,1.)*.8);c*=.86+.14*vn(vL.xy*120.+vL.z*90.);c=mix(c,vec3(.035,.026,.03),fr*.85);gl_FragColor=vec4(fogged(c,vW),distance(vW,cameraPosition));}` }), 0, 0, 0, 0, false); out.lamps.frustumCulled = false; }
  // 薄雾：几层横着飘的光幕（只叠加颜色，不碰距离通道）
  const glowBlend = { transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.SrcAlphaFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor };
  { const n = 16, g = new T.InstancedBufferGeometry(), b = new T.PlaneGeometry(1, 1, 1, 1); g.setAttribute('position', b.attributes.position); g.setAttribute('uv', b.attributes.uv); g.setIndex(b.index); const a = new Float32Array(n * 4); for (let i = 0; i < n; i++) a.set([R(), i / n, R(), R()], i * 4); g.setAttribute('aS', new T.InstancedBufferAttribute(a, 4)); out.mist = add(g, new T.ShaderMaterial({ ...glowBlend, uniforms: U, vertexShader: /* glsl */`${COMMON}attribute vec4 aS;varying vec2 vQ;varying vec3 vW;varying float vA;void main(){float z=mix(-14.,-92.,aS.y),w=46.+aS.x*34.,h=2.6+aS.z*4.2;vec3 p=vec3((aS.x-.5)*40.+sin(uTime*.02+aS.w*9.)*7.+position.x*w,.05+(position.y+.5)*h,z);vQ=vec2(uv.x*w*.10+aS.w*30.,uv.y);vW=p;vA=smoothstep(4.,16.,distance(p,cameraPosition))*smoothstep(0.,.18,uv.x)*smoothstep(1.,.82,uv.x);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`, fragmentShader: /* glsl */`${COMMON}varying vec2 vQ;varying vec3 vW;varying float vA;void main(){float n=fbm(vec2(vQ.x-uTime*.018,vQ.y*1.3+uTime*.010))*1.25;float a=smoothstep(.34,.92,n)*pow(clamp(1.-vQ.y,0.,1.),1.5)*smoothstep(0.,.06,vQ.y)*clamp(vA,0.,1.)*.30;vec3 v=normalize(vW-cameraPosition);vec3 c=skyLod(normalize(vec3(v.x,.04,v.z)),5.)*1.08+SUNC*pow(max(dot(v,uSun),0.),14.)*.42;gl_FragColor=vec4(c,a);}` }), 0, 0, 0, 0, false); out.mist.frustumCulled = false; out.mist.renderOrder = 6; }
  // 落花
  { const n = lite ? 260 : 520, g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([0, -1, 0, -.55, -.2, .16, -.38, .85, .05, .38, .85, .05, .55, -.2, .16], 3)); g.setIndex([0, 1, 2, 0, 2, 3, 0, 3, 4]); const a = new Float32Array(n * 4).map(() => R()); g.setAttribute('aS', new T.InstancedBufferAttribute(a, 4)); const m = add(g, new T.ShaderMaterial({ side: T.DoubleSide, uniforms: U, vertexShader: /* glsl */`${COMMON}attribute vec4 aS;varying vec3 vW,vN;varying float vS;
void main(){float a=uTime*(1.0+aS.y*1.8)+aS.w*60.,s=.016+.014*aS.x;vec3 bx=vec3(30.,8.,30.);bool nr=aS.w<.42;vec3 c;
  if(nr){float t=fract(aS.x*7.+uTime*(.020+.012*aS.y)),q=aS.z*6.283,r=sqrt(aS.y)*6.5;c=vec3(-5.+cos(q)*r+t*7.,mix(9.5,.0,t),-36.+sin(q)*r+t*4.5);s*=1.25;}
  else{vec3 o=aS.xyz*bx+vec3(.86*uTime*.75,-uTime*.24,.5*uTime*.75)*(.7+aS.x*.6);vec3 q=cameraPosition;c=mod(o-q+bx*.5,bx)-bx*.5+q;c.y=mod(o.y,6.);}
  c+=vec3(sin(a*.5),cos(a*.4)*.4,cos(a*.45))*.35;c.y=max(c.y,.012);s*=smoothstep(.8,2.4,distance(c,cameraPosition))*(uFall>.5?.72:1.);
  vec3 p=position*s;float A=a,B2=a*.63;p.yz=mat2(cos(A),sin(A),-sin(A),cos(A))*p.yz;p.xz=mat2(cos(B2),sin(B2),-sin(B2),cos(B2))*p.xz;vec3 nn=vec3(0.,0.,1.);nn.yz=mat2(cos(A),sin(A),-sin(A),cos(A))*nn.yz;nn.xz=mat2(cos(B2),sin(B2),-sin(B2),cos(B2))*nn.xz;vN=nn;vS=aS.x;vW=c+p;gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`, fragmentShader: /* glsl */`${COMMON}varying vec3 vW,vN;varying float vS;void main(){vec3 v=normalize(vW-cameraPosition);float vl=max(dot(v,uSun),0.);vec3 k=uFall>.5?(uFall>1.5?vec3(1.05,1.0,.84):vec3(.95,1.0,1.10)):mix(uPt[2]*1.1,uPt[0],vS);vec3 c=k*(AMBU*1.2+SUNC*2.6*abs(dot(normalize(vN),uSun))*.5)+k*k*SUNC*3.*(.12+1.1*pow(vl,3.))+k*.05;gl_FragColor=vec4(fogged(c,vW),distance(vW,cameraPosition));}` }), 0, 0, 0, 0, false); m.frustumCulled = false; }
  // 光尘与萤火
  { const n = lite ? 240 : 420, g = new T.InstancedBufferGeometry(), b = new T.PlaneGeometry(2, 2); g.setAttribute('position', b.attributes.position); g.setIndex(b.index); const a = new Float32Array(n * 4).map(() => R()); g.setAttribute('aS', new T.InstancedBufferAttribute(a, 4)); out.dust = add(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.SrcAlphaFactor, blendDst: T.OneFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor, uniforms: U, vertexShader: /* glsl */`${COMMON}attribute vec4 aS;varying vec2 vQ;varying vec3 vC;varying float vA;void main(){bool fly=aS.w<.30;vec3 bx=fly?vec3(44.,3.6,60.):vec3(18.,5.,18.);vec3 o=aS.xyz*bx+vec3(sin(uTime*.23+aS.w*50.)*1.3+uTime*(fly?.05:.16),sin(uTime*.31+aS.x*40.)*.6,cos(uTime*.19+aS.y*60.)*1.3);vec3 q=fly?vec3(cameraPosition.x,1.9,cameraPosition.z-22.):cameraPosition+vec3(uSun.x,0.,uSun.z)*5.;vec3 p=mod(o-q+bx*.5,bx)-bx*.5+q;p.y=fly?.25+aS.y*3.2+sin(uTime*.4+aS.x*30.)*.3:abs(p.y-.05)+.05;
  float d=distance(p,cameraPosition),vl=max(dot((p-cameraPosition)/d,uSun),0.);float s=fly?.035+d*.0016:.004+.006*aS.x+d*.0006;vec4 m=viewMatrix*vec4(p,1.);m.xy+=position.xy*s;vQ=position.xy;float bl=pow(.5+.5*sin(uTime*(.5+aS.x)+aS.y*50.),3.);
  vC=fly?mix(vec3(1.1,.75,.42),vec3(.60,.72,1.25),step(.5,fract(aS.x*9.)))*1.8*bl:SUNC*(.4+4.*pow(vl,8.));vA=(fly?min(.85*uFly,1.):.10+.6*pow(vl,5.))*smoothstep(.5,1.8,d);gl_Position=projectionMatrix*m;}`, fragmentShader: `varying vec2 vQ;varying vec3 vC;varying float vA;void main(){float r=length(vQ);if(r>1.)discard;float a=pow(max(1.-r,0.),2.4);gl_FragColor=vec4(vC*(1.+3.*pow(max(1.-r,0.),8.)),a*vA);}` }), 0, 0, 0, 0, false); out.dust.frustumCulled = false; out.dust.renderOrder = 7; }
  { const n = 18 + 6 * 16, g = new T.InstancedBufferGeometry(), b = new T.PlaneGeometry(2, 2); g.setAttribute('position', b.attributes.position); g.setIndex(b.index); const a = new Float32Array(n * 4); for (let i = 0; i < n; i++) a.set([i < 18 ? -1 : Math.floor((i - 18) / 16), i < 18 ? i / 18 : R(), R(), R()], i * 4); g.setAttribute('aS', new T.InstancedBufferAttribute(a, 4)); out.guide = { a: { value: V() }, b: { value: V() }, k: { value: 0 }, f: { value: Array.from({ length: 6 }, () => new T.Vector4()) } };
    out.sparks = add(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.SrcAlphaFactor, blendDst: T.OneFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor, uniforms: { ...U, gA: out.guide.a, gB: out.guide.b, gK: out.guide.k, gF: out.guide.f }, vertexShader: /* glsl */`${COMMON}attribute vec4 aS;uniform vec3 gA,gB;uniform float gK;uniform vec4 gF[6];varying vec2 vQ;varying vec3 vC;varying float vA;void main(){vec3 p;float s;vQ=position.xy;
  if(aS.x<0.){float L=distance(gA,gB),t=fract(aS.y+uTime*.10),d=.7+t*min(L-.7,7.5);p=mix(gA,gB,clamp(d/max(L,.01),0.,1.));p.y=.10+.06*sin(uTime*2.+aS.y*30.);p.x+=sin(t*9.+uTime)*.10;s=.046+.030*aS.z;vA=gK*sin(t*3.1416);vC=vec3(1.30,.92,.52)*1.5;}
  else{vec4 F=gF[int(aS.x+.5)];float q=aS.y*6.283+uTime*(.5+aS.z),r=.25+aS.w*.75;p=vec3(F.x+cos(q)*r,.55+aS.z*.7+sin(uTime*1.3+aS.w*20.)*.18,F.y+sin(q*1.2)*r);p=mix(p,vec3(F.x,1.6,F.y),0.);s=(.030+.02*aS.w)*(.6+.4*F.z);vA=F.z*(.35+.65*pow(.5+.5*sin(uTime*(2.+aS.w*2.)+aS.y*30.),2.));vC=vec3(1.25,.80,.36)*1.7;}
  s*=1.+distance(p,cameraPosition)*.035;vec4 m=viewMatrix*vec4(p,1.);m.xy+=position.xy*s;gl_Position=projectionMatrix*m;}`, fragmentShader: `varying vec2 vQ;varying vec3 vC;varying float vA;void main(){float r=min(length(vQ),1.);gl_FragColor=vec4(vC*(1.+3.*pow(1.-r,8.)),clamp(vA,0.,1.)*pow(1.-r,2.2));}` }), 0, 0, 0, 0, false); out.sparks.frustumCulled = false; out.sparks.renderOrder = 8; }
  // 发光的鱼：每点亮一盏灯，就多一条跟着你
  { const n = 9, sg = 14, g = new T.InstancedBufferGeometry(), p = [], ix = [], W = u => u < .20 ? .030 + (.20 - u) * .62 : .118 * Math.pow(Math.sin(Math.min(1, (u - .14) / .86) * 3.02), .8) + .012; for (let i = 0; i <= sg; i++) { const u = i / sg; p.push(u, 0, -1, u, 0, 1); if (i) { const a = i * 2; ix.push(a - 2, a - 1, a, a - 1, a + 1, a); } } const wd = new Float32Array((sg + 1) * 2); for (let i = 0; i <= sg; i++) wd[i * 2] = wd[i * 2 + 1] = W(i / sg); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('aW', new T.BufferAttribute(wd, 1)); g.setIndex(ix); out.fishA = new T.InstancedBufferAttribute(new Float32Array(n * 4), 4); out.fishK = new T.InstancedBufferAttribute(new Float32Array(n * 2), 2); g.setAttribute('aF', out.fishA); g.setAttribute('aK', out.fishK); g.instanceCount = n;
    out.fish = add(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.SrcAlphaFactor, blendDst: T.OneFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor, uniforms: U, vertexShader: /* glsl */`${COMMON}attribute vec4 aF;attribute vec2 aK;attribute float aW;varying vec2 vQ;varying float vA,vI;void main(){float u=position.x,L=.54;vec2 q=vec2((u-.55)*L,position.z*aW*L*1.25);q.y+=sin(aF.w-u*4.6)*.085*L*(1.15-u);float c=cos(aF.z),s=sin(aF.z);vec3 p=vec3(aF.x+q.x*c-q.y*s,.008,aF.y+q.x*s+q.y*c);vQ=vec2(u,position.z);vA=aK.x;vI=aK.y;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);gl_Position.z-=.0006*gl_Position.w;}`, fragmentShader: /* glsl */`${NOISE}varying vec2 vQ;varying float vA,vI;void main(){float e=1.-vQ.y*vQ.y;float sp=smoothstep(.45,.75,vn(vec2(vQ.x*7.+vI*31.,vQ.y*2.2+vI*9.)));vec3 a=mix(vec3(.42,.62,1.35),vec3(1.35,.72,.62),step(.6,fract(vI*3.7)));vec3 c=mix(a*.55,vec3(1.2,1.1,1.25),sp*.7);c*=.55+.95*max(e,0.);c*=mix(.45,1.,smoothstep(.0,.35,vQ.x));gl_FragColor=vec4(c,vA*(.05+.50*pow(max(e,0.),1.6)));}` }), 0, 0, 0, 0, false); out.fish.frustumCulled = false; out.fish.renderOrder = 4; }
  // 引路的光柱
  { out.beam = { p: { value: new T.Vector4(0, 0, 0, 10) } }; const g = new T.PlaneGeometry(1, 1).translate(0, .5, 0), m = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.SrcAlphaFactor, blendDst: T.OneFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor, uniforms: { ...U, uBe: out.beam.p }, vertexShader: /* glsl */`${COMMON}uniform vec4 uBe;varying vec2 vQ;void main(){vec3 b=vec3(uBe.x,.05,uBe.y);vec2 d=normalize(b.xz-cameraPosition.xz+vec2(1e-4));float w=.62+uBe.w*.030;vec3 p=b+vec3(-d.y,0.,d.x)*position.x*w+vec3(0.,position.y*(6.4+uBe.w*.16),0.);vQ=vec2(position.x*2.,position.y);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`, fragmentShader: /* glsl */`${NOISE}uniform vec4 uBe;uniform float uTime;varying vec2 vQ;void main(){float x=1.-abs(vQ.x);float core=pow(max(x,0.),7.),h=pow(max(x,0.),2.2),y=max(1.-vQ.y,0.);float fl=.72+.28*vn(vec2(vQ.x*3.,vQ.y*7.-uTime*1.1));gl_FragColor=vec4(vec3(1.35,.80,.36)*(1.+core),uBe.z*(h*.30+core*.62)*pow(y,1.35)*fl*smoothstep(0.,.03,vQ.y)*(.82+.18*sin(uTime*2.4)));}` })); m.frustumCulled = false; m.renderOrder = 7; scene.add(m); out.beam.m = m; }
  // 雨丝
  { const n = lite ? 500 : 900, a = new Float32Array(n * 6), b = new Float32Array(n * 2); for (let i = 0; i < n; i++) { const s = [R(), R(), R()]; a.set([...s, ...s], i * 6); b.set([0, 1], i * 2); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(a, 3)); g.setAttribute('aE', new T.BufferAttribute(b, 1)); const m = new T.LineSegments(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.SrcAlphaFactor, blendDst: T.OneFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor, uniforms: U, vertexShader: /* glsl */`${COMMON}attribute float aE;varying float vA;varying vec3 vC;void main(){vec3 bx=vec3(16.,7.,16.),o=position*bx+vec3(uTime*.8,-uTime*(8.+position.x*3.),uTime*.5),q=cameraPosition+vec3(0.,1.,0.);vec3 p=mod(o-q+bx*.5,bx)-bx*.5+q;p+=vec3(.05,-.42,.03)*aE;float d=distance(p,cameraPosition);vA=uRain*(1.-aE*.75)*.30*smoothstep(1.,3.,d)*step(0.,p.y);vC=skyLod(vec3(0.,.3,-.95),4.)*1.4+vec3(.16,.19,.34)+vec3(1.,.55,.25)*lampL(p)*.5;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`, fragmentShader: 'varying float vA;varying vec3 vC;void main(){gl_FragColor=vec4(vC,vA);}' })); m.frustumCulled = false; m.renderOrder = 9; m.visible = false; scene.add(m); out.rain = m; }
  return out;
}

// ——— 镜面水：真实倒影 + 很轻的起伏 + 触碰的涟漪 ———
export function makeWater(scene) {
  const m = new T.Mesh(new T.PlaneGeometry(1400, 1400).rotateX(-Math.PI / 2), new T.ShaderMaterial({ uniforms: { ...U, uRf: { value: null }, uRm: { value: new T.Matrix4() } }, vertexShader: `varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`, fragmentShader: /* glsl */`${COMMON}uniform sampler2D uRf;uniform mat4 uRm;uniform vec4 uEd[3],uCh,uMk[2];varying vec3 vW;
vec2 dn(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*(3.-2.*f),du=6.*f*(1.-f);float a=h21(i),b=h21(i+vec2(1,0)),c=h21(i+vec2(0,1)),d=h21(i+vec2(1,1));return du*(vec2(b-a,c-a)+(a-b-c+d)*u.yx);}
void main(){vec3 v=vW-cameraPosition;float d=length(v);v/=d;vec2 p=vW.xz;float t=uTime,nf=exp(-d*.045);
  float calm=mix(.35,1.,smoothstep(.35,.7,fbm(p*.045+t*.012)));
  vec2 g=(dn(p*.55+vec2(t*.16,t*.09))*.55+dn(p*1.7-vec2(t*.20,-t*.13))*.30+dn(p*5.2+vec2(t*.35,t*.3))*.13*nf)*calm;
  float rg=0.;for(int i=0;i<6;i++){vec4 R=uRing[i];if(R.z>8.)continue;vec2 q=p-R.xy;float l=length(q),x=l-R.z*2.1;float e=exp(-x*x*3.2)*exp(-R.z*.42)*R.w;g+=q/(l+.02)*cos(x*13.)*e*2.4;rg+=e*max(cos(x*13.),0.);}
  if(uRain>.01)for(int k=0;k<3;k++){float sc=k==0?1.5:k==1?2.3:3.4;vec2 q=p*sc+float(k)*7.3,ci=floor(q),cf=fract(q)-.5;float ti=t*(.8+.13*float(k))+h21(ci+float(k)*3.)*9.,ph=fract(ti);vec2 o=(h22(ci+floor(ti)*1.7)-.5)*.5;vec2 e=cf-o;float l=length(e),x=l-ph*.42,w=exp(-x*x*900.)*(1.-ph)*uRain*smoothstep(34.,8.,d);g+=e/(l+.01)*sin(x*70.)*w*6.;rg+=w*.55*step(0.,x+.03);}
  float hole=0.,foam=0.;for(int i=0;i<3;i++){vec4 E=uEd[i];if(E.z<=0.)continue;vec2 q=p-E.xy;float l=length(q),a=atan(q.y,q.x),e=exp(-l*l/(E.z*E.z)*1.6);float sp=sin(a*3.+l*4.2-t*3.2);foam+=smoothstep(.55,1.,sp)*e*smoothstep(.15,.6,l);g+=(q/(l+.05)*sp*1.5+vec2(-q.y,q.x)/(l+.2)*.9)*e*E.w;hole+=exp(-l*l*2.2)*E.w;}
  vec3 N=normalize(vec3(-g.x*.050,1.,-g.y*.050));vec4 c4=uRm*vec4(vW,1.);vec2 uv=c4.xy/c4.w+vec2(g.x*.012,g.y*.026)*mix(1.,.5,smoothstep(0.,60.,d));
  float bl=.0016+.0030*smoothstep(0.,40.,d);vec3 rf=texture2D(uRf,uv).rgb*.4+(texture2D(uRf,uv+vec2(0.,bl*2.)).rgb+texture2D(uRf,uv-vec2(0.,bl*2.)).rgb+texture2D(uRf,uv+vec2(bl,0.)).rgb+texture2D(uRf,uv-vec2(bl,0.)).rgb)*.15;
  float nv=max(dot(N,-v),0.),F=.045+.955*pow(1.-nv,3.6);vec3 deep=mix(vec3(.006,.010,.026),vec3(.030,.026,.060),fbm(p*.35)*.7);
  vec3 c=deep*(1.-F)+rf*(F*.90+.07);float sp=pow(max(dot(reflect(v,normalize(vec3(-g.x*.20,1.,-g.y*.20))),uSun),0.),420.);c+=SUNC*sp*1.1;if(uSea>.01){vec2 q=p*2.6,ci=floor(q);float h=h21(ci);vec2 o=fract(q)-.5-(h22(ci+3.)-.5)*.6;float st=step(.70,h)*exp(-dot(o,o)*260.)*(.5+.5*sin(t*(1.+h*3.)+h*50.));vec2 q2=p*6.1,c2=floor(q2);float h2=h21(c2+9.);vec2 o2=fract(q2)-.5;st+=step(.86,h2)*exp(-dot(o2,o2)*160.)*.35;c+=mix(vec3(.55,.75,1.5),vec3(1.4,.95,.55),step(.9,h))*st*3.6*uSea*mix(nf,1.,.35);c+=vec3(.05,.09,.24)*fbm(p*.28+t*.03)*uSea*.55;}c+=(vec3(.40,.52,1.1)*mix(1.,.6,uNight)+SUNC*.5)*rg*.28;c*=1.-.8*min(hole,1.);c+=(vec3(.42,.52,1.)*.16+SUNC*.14)*foam;c+=vec3(1.,.42,.14)*lampL(vec3(p.x,-.1,p.y))*(.10+.20*F+.10*max(g.x+g.y,0.));
  {float tl=trail(p);c+=vec3(.30,.42,1.)*tl*(.030+.16*smoothstep(.62,.95,vn(p*7.+t*.25)*.7+vn(p*17.-t*.3)*.4));}
  for(int i=0;i<2;i++){vec4 M=uMk[i];if(M.w<=0.)continue;float l=length(p-M.xy)-M.z;c+=(i==0?vec3(1.5,.86,.42):vec3(.62,.85,1.6))*(exp(-l*l*900.)*.95+exp(-l*l*60.)*.16)*M.w;}
  if(uCh.w>0.){float l=length(p-uCh.xy),R=.22+uCh.z*.75;c+=vec3(.75,.85,1.3)*(exp(-pow((l-R)*16.,2.))*.55+exp(-l*l*9.)*.18)*uCh.w;}
  gl_FragColor=vec4(fogged(c,vW),d);}` })); m.frustumCulled = false; m.renderOrder = 2; scene.add(m); return m;
}
