// 花海：每一格是阻尼弹簧，点按与脚步激起颤动；花茎按弧线弯折
import * as T from './vendor/three.module.min.js';
import { U, COMMON, NOISE, FIELD, height } from './light.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);

// ——— 几何 ———
function flowerGeo(lod) {
  if (lod < 0) return hiFlower();
  const p = [], k = [], ix = []; // k: 部位, u, v, 随机
  const vert = (x, y, z, a, b, c, d) => { p.push(x, y, z); k.push(a, b, c, d); return p.length / 3 - 1; };
  if (lod < 2) {
    const P = 8, C = lod ? 1 : 4, R = lod ? 1 : 5;
    for (let i = 0; i < P; i++) {
      const a = i / P * 6.28319 + (i % 2) * .05, c = Math.cos(a), s = Math.sin(a), ly = (i % 2) * .012, b = p.length / 3, rr = (i * 7 % 8) / 8;
      for (let r = 0; r <= R; r++) for (let q = 0; q <= C; q++) {
        const t = r / R, w = q / C * 2 - 1, tooth = lod ? 0 : .06 * Math.abs(Math.sin(w * 4.7)) + .10 * w * w, wd = lod ? .30 + t * .26 : .37 * Math.pow(Math.sin(Math.min(1, t * .80 + .015) * 2.22), .85), rad = (lod ? .10 + t * .92 - Math.pow(Math.abs(w), 3) * t * .20 : .07 + t * (.92 + rr * .10) * (1 - tooth * Math.pow(t, 5)));
        const y = ly + .17 * t - .20 * t * t + (lod ? 0 : -.10 * w * w * Math.sin(t * 2.6) + .03 * Math.sin(w * 4 + i) * t) + (rr - .5) * .26 * t; vert(c * rad - s * w * wd, y, s * rad + c * w * wd, 1, t, w, rr);
      }
      for (let r = 0; r < R; r++) for (let q = 0; q < C; q++) { const o = b + r * (C + 1) + q, n = o + C + 1; ix.push(o, o + 1, n, o + 1, n + 1, n); }
    }
    const n = lod ? 5 : 9, c0 = vert(0, .10, 0, 2, 0, 0, 0); for (let i = 0; i <= n; i++) { const a = i / n * 6.28319; vert(Math.cos(a) * .17, .035, Math.sin(a) * .17, 2, 1, 0, 0); if (i) ix.push(c0, c0 + i, c0 + i + 1); }
    if (!lod) { const c1 = vert(0, -.12, 0, 3, 0, 0, 0); for (let i = 0; i <= 7; i++) { const a = i / 7 * 6.28319; vert(Math.cos(a) * .15, .0, Math.sin(a) * .15, 3, 1, 0, 0); if (i) ix.push(c1, c1 + i, c1 + i + 1); } }
    const sg = lod ? 3 : 7; for (const [dx, dz] of lod ? [[1, 0]] : [[1, 0], [0, 1]]) { const b = p.length / 3; for (let i = 0; i <= sg; i++) { vert(dx, i / sg, dz, 0, -1, 0, 0); vert(dx, i / sg, dz, 0, 1, 0, 0); if (i) { const o = b + i * 2; ix.push(o - 2, o - 1, o, o - 1, o + 1, o); } } }
    const L = lod ? 5 : 17; for (let i = 0; i < L; i++) { const a = i * 2.4 + .3, h = .10 + (i / L) * .72, len = (lod ? .26 : .20) * (1.25 - h * .7), b = p.length / 3, up = .10 + (i % 3) * .05, n = lod ? 1 : 2; for (let q = 0; q <= n; q++) { const t = q / n, w = lod ? (1 - t) * .010 + .001 : (.0042 * (1 - t * .8)); const x = Math.cos(a) * len * t, z = Math.sin(a) * len * t, y = up * t - .06 * t * t; vert(x - Math.sin(a) * w, h, z + Math.cos(a) * w, 4, y, t, 0); vert(x + Math.sin(a) * w, h, z - Math.cos(a) * w, 4, y, t, 0); if (q) { const o = b + q * 2; ix.push(o - 2, o - 1, o, o - 1, o + 1, o); } } }
    // 陪衬的细草
    const G = lod ? 2 : 6; for (let i = 0; i < G; i++) { const a = i * 1.7 + .9, d = .05 + (i * .37 % 1) * .14, b = p.length / 3, H = .52 + (i * .61 % 1) * .42, n = lod ? 2 : 4; for (let q = 0; q <= n; q++) { const t = q / n, w = (lod ? .0065 : .0038) * (1 - t * .95); vert(Math.cos(a) * d - Math.sin(a) * w, t * H, Math.sin(a) * d + Math.cos(a) * w, 5, t, 0, i); vert(Math.cos(a) * d + Math.sin(a) * w, t * H, Math.sin(a) * d - Math.cos(a) * w, 5, t, 0, i); if (q) { const o = b + q * 2; ix.push(o - 2, o - 1, o, o - 1, o + 1, o); } } }
  } else { for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28319; vert(Math.cos(a), 0, Math.sin(a), 1, .7, 0, .5); } ix.push(0, 1, 2, 0, 2, 3, 0, 3, 4, 0, 4, 5); }
  const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('aK', new T.Float32BufferAttribute(k, 4)); g.setIndex(ix); return g;
}

// 近景花：八片独立花瓣（顶端三齿、纵向浅槽）、管状花与花药、萼片、羽状细叶
function hiFlower() {
  const p = [], k = [], ix = [], vert = (x, y, z, a, b, c, d) => { p.push(x, y, z); k.push(a, b, c, d); return p.length / 3 - 1; }, H = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
  const R = 9, C = 8; for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28319 + (H(i, 1) - .5) * .13, c = Math.cos(a), s = Math.sin(a), b = p.length / 3, rr = H(i, 2), ly = (i % 2) * .020 + rr * .012, lift = (rr - .45) * .24, tw = (H(i, 3) - .5) * .22, wd0 = .355 + H(i, 4) * .05, len = .93 + H(i, 5) * .11;
    for (let r = 0; r <= R; r++) for (let q = 0; q <= C; q++) { const t = r / R, w = q / C * 2 - 1, tooth = .055 * Math.abs(Math.sin(w * 4.7)) + .085 * w * w, rad = .07 + t * len * (1 - tooth * Math.pow(t, 5)) , wd = wd0 * Math.pow(Math.sin(Math.min(1, t * .80 + .015) * 2.22), .85) * (1 - .05 * t), gr = .014 * Math.cos(w * 9.4) * Math.sin(t * 3), y = ly + .17 * t - .21 * t * t + lift * t * t - .10 * w * w * Math.sin(t * 2.6) + tw * w * t * .5 + gr + .030 * Math.sin(t * 5 + i * 2) * t * w; vert(c * rad - s * w * wd, y, s * rad + c * w * wd, 1, t, w, rr); }
    for (let r = 0; r < R; r++) for (let q = 0; q < C; q++) { const o = b + r * (C + 1) + q, n = o + C + 1; ix.push(o, o + 1, n, o + 1, n + 1, n); } }
  const c0 = vert(0, .075, 0, 2, 0, .2, 0); for (let i = 0; i <= 14; i++) { const a = i / 14 * 6.28319; vert(Math.cos(a) * .155, .03, Math.sin(a) * .155, 2, 1, .1, 0); if (i) ix.push(c0, c0 + i, c0 + i + 1); }
  for (let i = 0; i < 46; i++) { const a = i * 2.39996, r = Math.sqrt(i / 46) * .148, x = Math.cos(a) * r, z = Math.sin(a) * r, h = .055 + .045 * (1 - r * 4) + H(i, 6) * .035 + (r > .09 ? .035 : 0), y0 = .075 - r * r * 2, w = .0105, b = p.length / 3; for (let q = 0; q < 3; q++) { const e = q * 2.094 + i; vert(x + Math.cos(e) * w, y0 - .02, z + Math.sin(e) * w, 2, r * 6, 0, 0); vert(x * 1.12 + Math.cos(e) * w * 1.25, y0 + h * .72, z * 1.12 + Math.sin(e) * w * 1.25, 2, r * 6, .75, 0); } const tp = vert(x * 1.16, y0 + h, z * 1.16, 2, r * 6, 1, 0); for (let q = 0; q < 3; q++) { const o = b + q * 2, n = b + (q + 1) % 3 * 2; ix.push(o, n, o + 1, n, n + 1, o + 1, o + 1, n + 1, tp); } }
  for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28319 + .2, c = Math.cos(a), s = Math.sin(a), b = p.length / 3; for (let q = 0; q <= 3; q++) { const t = q / 3, r = .02 + t * .27, w = .042 * (1 - t) * (1 + t * 1.5) + .001, y = -.12 + .10 * Math.sqrt(t) + .01 * t; vert(c * r - s * w, y, s * r + c * w, 3, t, 0, 0); vert(c * r + s * w, y, s * r - c * w, 3, t, 0, 0); if (q) { const o = b + q * 2; ix.push(o - 2, o - 1, o, o - 1, o + 1, o); } } }
  { const b = p.length / 3, n = 6, sg = 14; for (let i = 0; i <= sg; i++) for (let q = 0; q <= n; q++) { const a = q / n * 6.28319; vert(Math.cos(a), i / sg, Math.sin(a), 0, .92, 0, 0); if (i && q < n) { const o = b + (i - 1) * (n + 1) + q, m = o + n + 1; ix.push(o, o + 1, m, o + 1, m + 1, m); } } }
  // 羽状复叶
  const strip = (h, a, b, w) => { const o = p.length / 3, dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz) || 1, nx = -dz / l * w, nz = dx / l * w; vert(a[0] - nx, h, a[2] - nz, 4, a[1], .2, 0); vert(a[0] + nx, h, a[2] + nz, 4, a[1], .2, 0); vert((a[0] + b[0]) / 2 - nx, h, (a[2] + b[2]) / 2 - nz, 4, (a[1] + b[1]) / 2 + .004, .5, 0); vert((a[0] + b[0]) / 2 + nx, h, (a[2] + b[2]) / 2 + nz, 4, (a[1] + b[1]) / 2 + .004, .5, 0); vert(b[0], h, b[2], 4, b[1], 1, 0); ix.push(o, o + 1, o + 2, o + 1, o + 3, o + 2, o + 2, o + 3, o + 4); };
  for (let i = 0; i < 9; i++) { const a = i * 2.4 + .3, h = .16 + i / 9 * .66, L = .19 * (1.2 - h * .75), c = Math.cos(a), s = Math.sin(a), P = t => [c * L * t, .42 * L * t - .30 * L * t * t, s * L * t]; for (let q = 0; q < 4; q++) strip(h, P(q / 4), P((q + 1) / 4), .0011); for (let q = 1; q < 6; q++) for (const sd of [-1, 1]) { const t = q / 6, o = P(t), l = L * .46 * (1 - t * .55), e = a + sd * (.85 - t * .2); strip(h, o, [o[0] + Math.cos(e) * l, o[1] + l * .16, o[2] + Math.sin(e) * l], .0009); if (q < 4) { const m = [o[0] + Math.cos(e) * l * .5, o[1] + l * .08, o[2] + Math.sin(e) * l * .5], e2 = e + sd * .7; strip(h, m, [m[0] + Math.cos(e2) * l * .42, m[1] + l * .06, m[2] + Math.sin(e2) * l * .42], .0008); } } }
  for (let i = 0; i < 20; i++) { const a = i * 1.7 + .9, d = .03 + (i * .37 % 1) * .17, b = p.length / 3, Hh = i < 8 ? .50 + (i * .61 % 1) * .46 : .12 + (i * .43 % 1) * .34, n = i < 8 ? 6 : 4; for (let q = 0; q <= n; q++) { const t = q / n, w = .0024 * (1 - t * .95); vert(Math.cos(a) * d - Math.sin(a) * w, t * Hh, Math.sin(a) * d + Math.cos(a) * w, 5, t, 0, i); vert(Math.cos(a) * d + Math.sin(a) * w, t * Hh, Math.sin(a) * d - Math.cos(a) * w, 5, t, 0, i); if (q) { const o = b + q * 2; ix.push(o - 2, o - 1, o, o - 1, o + 1, o); } } }
  const g0 = new T.BufferGeometry(); g0.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g0.setIndex(ix); g0.computeVertexNormals();
  const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('aN', g0.attributes.normal); g.setAttribute('aK', new T.Float32BufferAttribute(k, 4)); g.setIndex(ix); return g;
}

function flowerMat(lod, near, far, soft, ps) {
  return new T.ShaderMaterial({ side: T.DoubleSide, defines: lod < 0 ? { LOD: 0, HI: 1 } : { LOD: lod }, uniforms: { ...U, uRange: { value: new T.Vector4(near, far, soft, ps) } },
    vertexShader: /* glsl */`${COMMON}
attribute vec4 aK,aI,aC;
#ifdef HI
attribute vec3 aN;
#endif
uniform vec4 uRange;varying vec3 vW,vN,vC;varying vec4 vK;varying vec4 vL;varying float vG,vTr;
vec3 rotTo(vec3 v,vec3 u){vec3 a=vec3(u.z,0.,-u.x);float s=length(a);if(s<1e-4)return v;a/=s;float c=u.y;return v*c+cross(a,v)*s+a*dot(a,v)*(1.-c);}
void main(){vec2 o=modelMatrix[3].xz;vec2 cs=floor(o*.5+.5);float fl=h21(cs+7.3);vec2 q=aI.xy;if(fl>.5)q=q.yx;if(fract(fl*7.)>.5)q.x=modelMatrix[0].x-q.x;vec2 root=o+q;
  float rnd=fract(aC.x+fl*3.7),cd=distance(root,cameraPosition.xz)+abs(cameraPosition.y-uHero.y)*.45;
  float vis=smoothstep(uRange.y,uRange.y-uRange.z,cd+aC.w*uRange.z)*smoothstep(uRange.x-uRange.w,uRange.x,cd+aC.w*uRange.w);
  float pm=patchM(root);vis*=step(aC.y*.97+.015,pm)*(1.-hole(root));{vec3 hd=vec3(root.x,H(root)+aI.z,root.y)-cameraPosition;hd.y=min(abs(hd.y),hd.y<0.?abs(hd.y)*.35:9.);vis*=smoothstep(.50,.85,length(hd));}
  if(vis<.02){gl_Position=vec4(2.,2.,2.,1.);return;}
  float y0=H(root);vec4 P=vec4(0.);vec3 TR=tremor(root,aC.z);vec4 S=vec4(TR.xy,0.,0.);
  float hh=aI.z*(.80+.42*vn(root*.16)),gs=gust(root),ph=aC.z*6.283;
  // 弯折 = 阵风 + 弹簧位移 + 被压倒的方向；颤动 = 能量驱动的高频抖动
  float en=min(1.,TR.z)*.55;
  vec2 b=vec2(.86,.5)*(.07+gs*.52)*(.75+.5*aC.w)+vec2(sin(uTime*(1.7+aC.w)+ph),cos(uTime*(1.45+aC.y*.3)+ph*1.7))*(.045+gs*.075);
  b+=S.xy*1.25+vec2(sin(uTime*31.+ph*3.),cos(uTime*27.+ph*5.))*en*.13+(vec2(aC.y,aC.w)-.5)*.22;
  b=mix(b,P.xy*(1.28+aC.w*.24)+(vec2(aC.w,aC.y)-.5)*.5+S.xy*.5,P.z);
  float th=length(b);vec2 bd=b/(th+1e-4);th=min(th,1.52)+1e-3;
  float yaw=aI.w,cy=cos(yaw),sy=sin(yaw);vec3 p=position,w,n;float t=1.;
#if LOD<2
  float part=aK.x;
  if(part<.5||part>3.5){t=part<.5?p.y:p.y;if(part>4.5)t=p.y;}
#else
  float part=1.;
#endif
  float A=th*t,ho=hh*(1.-cos(A))/th,ve=hh*sin(A)/th;vec3 ax=vec3(root.x+bd.x*ho,y0+ve,root.y+bd.y*ho),tan_=vec3(bd.x*sin(A),cos(A),bd.y*sin(A));
  if(part>.5&&part<3.5){
    float sz=(.051+.024*aC.y)*vis*mix(1.,.86,P.z);
#if LOD>=2
    sz*=LOD==2?1.22:2.7;
#endif
    // 花头半仰，多数朝向天光
    vec3 up=normalize(vec3(cos(ph)*1.1,.72+aC.w*.9,sin(ph)-.25));up=normalize(mix(up,tan_,.45)+vec3(S.x,0.,S.y)*.5);
    vec3 l=vec3(p.x*cy-p.z*sy,p.y,p.x*sy+p.z*cy);l.y+=(length(p.xz)*(aC.y-.35)*.42);w=ax+rotTo(l,up)*sz;
    vec3 nl=part<1.5?normalize(vec3(-p.x*.35,1.,-p.z*.35)):normalize(vec3(p.x,.09,p.z)+vec3(0.,.05,0.));
#ifdef HI
    nl=part<1.5?aN*(aN.y<0.?-1.:1.):aN;
#endif
    nl=vec3(nl.x*cy-nl.z*sy,nl.y,nl.x*sy+nl.z*cy);n=rotTo(nl,up);
  }else if(part<.5){vec3 v=normalize(ax-cameraPosition);vec3 sd=vec3(p.x*cy-p.z*sy,0.,p.x*sy+p.z*cy);
#if LOD==1
    sd=normalize(cross(v,vec3(0,1,0)));
#endif
    w=ax+sd*aK.y*(.0031-.0013*t)*(LOD==1?1.35:1.)*vis;n=normalize(cross(tan_,sd)+tan_*.1);
#ifdef HI
    n=normalize(sd);
#endif
  }else{vec3 l=vec3(p.x*cy-p.z*sy,part>4.5?0.:aK.y,p.x*sy+p.z*cy)*vis;w=ax+rotTo(l,tan_);n=normalize(vec3(-l.z,.9,l.x)+.2);}
  vW=w;vN=n;vK=aK;vC=part<1.5&&part>.5?petal(rnd,root):vec3(0.);
  float hgt=clamp((w.y-y0)/hh,0.,1.);vL=vec4(cloudS(root)*shadow1(w+vec3(0.,.05,0.)),hgt,min(TR.z,1.4),gs);vTr=trail(root)*(.65+.35*sin(uTime*(.6+aC.w*.8)+ph))*(.45+.75*aC.x);
  vG=lampL(w);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
    fragmentShader: /* glsl */`${COMMON}
varying vec3 vW,vN,vC;varying vec4 vK;varying vec4 vL;varying float vG,vTr;
void main(){vec3 v=normalize(vW-cameraPosition),N=normalize(vN);if(dot(N,v)>0.)N=-N;
  float part=vK.x,sun=vL.x,vl=max(dot(v,uSun),0.),ndl=dot(N,uSun);vec3 S=SUNC*1.75*sun,al,tr;
  float ao=mix(.40,1.,smoothstep(.05,.92,vL.y));
#if LOD>=2
  part=1.;
#endif
  if(part<.5||part>3.5){al=mix(vec3(.060,.086,.050),vec3(.120,.150,.074),vL.y);if(part>4.5)al=mix(vec3(.066,.084,.046),vec3(.225,.215,.130),vK.y);al=mix(vec3(dot(al,vec3(.3,.6,.1))),al,.72);al*=vec3(.50,.62,.80);tr=al*vec3(1.05,.92,.80);}
  else if(part<1.5){al=vC;
#if LOD==0
    float t=vK.y,w=vK.z;
    float vein=vn(vec2(w*13.+vK.w*50.,t*1.6));
#ifdef HI
    float r1=vn(vec2(w*13.+vK.w*50.,t*1.6)),r2=vn(vec2(w*34.+vK.w*70.,t*3.));vein=r1*.65+r2*.35;al*=mix(1.12,.74,smoothstep(.35,.75,vein));N=normalize(N+cross(N,normalize(vec3(.3,1.,.2)))*(dFdx(vein)+dFdy(vein))*-.8);al*=mix(1.,.86,smoothstep(.1,.5,abs(fract(w*1.5+.5)-.5)));
#endif
    vein=vein*vein*smoothstep(.05,.5,t);al*=mix(1.,.90,vein);al*=mix(vec3(.62,.42,.56),vec3(1.),smoothstep(.0,.38,t));al*=.92+.16*vn(vec2(t*14.,w*11.)+vK.w*30.);
#else
    al*=mix(vec3(.74,.66,.70),vec3(1.),smoothstep(.0,.6,vK.y));
#endif
    tr=al*al*1.15+al*.10;}
  else if(part<2.5){float s=vn(vW.xz*900.);al=mix(vec3(.34,.21,.045),vec3(.14,.075,.02),vK.y)*(.6+.8*s);
#ifdef HI
    al=mix(vec3(.085,.030,.022),vec3(.46,.285,.055),smoothstep(.35,.95,vK.z+s*.25));
#endif
    tr=al*.25;}
  else{al=vec3(.05,.07,.03);tr=al*.4;}
  vec3 amb=mix(AMBD,AMBU,N.y*.5+.5);
  vec3 c=al*(amb*ao*1.18+S*max(ndl,0.)*.75*ao);
  c+=tr*S*ao*(ndl<0.?1.:.45)*(.22+.95*pow(vl,3.));           // 逆光透射
  c+=SUNC*sun*pow(1.-abs(dot(N,v)),3.)*pow(vl,4.)*.10*ao;
  c+=(al*2.6+tr*1.2)*vec3(1.,.50,.20)*vG;
  // 花自己带一点光；颤动经过时亮起来
  if(part>.5&&part<2.5){float core=1.-smoothstep(.0,.9,vK.y);c+=mix(vC,vec3(.55,.62,1.),.35)*(.020+.05*core)+mix(vec3(.45,.60,1.25),vec3(1.2,.72,.85),core)*vL.z*(.16+.75*core)*step(part,1.5);float tk=clamp(vTr*1.5,0.,1.)*step(part,1.5);float lm=dot(c,vec3(.3,.5,.2));c=mix(c,vec3(.20,.52,1.55)*(lm*.85+.10),tk*mix(.55,.88,uNight));c+=mix(vec3(.06,.24,.85),vec3(.45,.85,1.6),core)*tk*(.14+1.1*core)*mix(.6,1.1,uNight);}
  gl_FragColor=vec4(fogged(c,vW),distance(vW,cameraPosition));}` });
}

export function makeFlora(scene, lite) {
  const defs = lite ? [[-1, 3.8, .7, 2, 12], [0, 8, 1.6, 4, 12], [1, 24, 5, 8, 11], [2, 90, 14, 16, 5]] : [[-1, 5.5, 1, 2, 17], [0, 12, 2, 4, 17], [1, 36, 7, 8, 16], [2, 130, 22, 16, 8]];
  const LV = []; let near = -9, ps = 1, R = 0; const seed = (a) => { a = Math.imul(a ^ a >>> 15, 0x2c1b3c6d); a = Math.imul(a ^ a >>> 12, 0x297a2d39); return ((a ^ a >>> 15) >>> 0) / 4294967296; }; const rnd = () => seed(++R * 7919);
  for (const [lod, far, soft, cell, dens] of defs) {
    const g = flowerGeo(lod), n = Math.round(cell * cell * dens), I = new Float32Array(n * 4), C = new Float32Array(n * 4), m = Math.ceil(Math.sqrt(n));
    for (let i = 0; i < n; i++) { const x = ((i % m) + rnd()) / m * cell, z = (Math.floor(i / m) + rnd()) / Math.ceil(n / m) * cell; I.set([x, z, .74 + rnd() * .44, rnd() * 6.283], i * 4); C.set([rnd(), rnd(), rnd(), rnd()], i * 4); }
    g.setAttribute('aI', new T.InstancedBufferAttribute(I, 4)); g.setAttribute('aC', new T.InstancedBufferAttribute(C, 4)); g.instanceCount = n;
    LV.push({ g, mat: flowerMat(lod, near, far, soft, ps), far, near: near - ps * 2 - cell, cell, pool: [] }); near = far; ps = soft;
  }
  const fr = new T.Frustum(), pm = new T.Matrix4(), box = new T.Box3();
  return {
    LV, count: 0,
    update(cam, up) {
      pm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); fr.setFromProjectionMatrix(pm); const cx = cam.position.x, cz = cam.position.z, lift = Math.abs(cam.position.y - up) * .45; this.count = 0;
      for (const L of LV) {
        let k = 0; const c = L.cell, far = L.far - lift; if (far > 0) for (let i = Math.floor((cx - far) / c); i <= (cx + far) / c; i++) for (let j = Math.floor((cz - far) / c); j <= (cz + far) / c; j++) {
          const x = i * c, z = j * c, dx = Math.max(0, x - cx, cx - x - c), dz = Math.max(0, z - cz, cz - z - c); if (dx * dx + dz * dz > far * far) continue; const mx = Math.hypot(Math.max(Math.abs(x - cx), Math.abs(x + c - cx)), Math.max(Math.abs(z - cz), Math.abs(z + c - cz))); if (mx + lift < L.near + c) continue;
          const y = height(x + c / 2, z + c / 2); box.min.set(x - .5, y - 2 - c * .16, z - .5); box.max.set(x + c + .5, y + 2.6 + c * .16, z + c + .5); if (!fr.intersectsBox(box)) continue;
          let m = L.pool[k]; if (!m) { m = new T.Mesh(L.g, L.mat); m.frustumCulled = false; m.matrixAutoUpdate = false; scene.add(m); L.pool.push(m); } k++; m.visible = true; m.matrix.makeScale(c, 1, 1).setPosition(x, 0, z); m.matrixWorld.copy(m.matrix); this.count += L.g.instanceCount;
        }
        for (let i = k; i < L.pool.length; i++) L.pool[i].visible = false;
      }
    },
  };
}

export function makeGround(scene) {
  const p = [], ix = [], R = 150, S = 220; p.push(0, 0, 0); for (let i = 1; i <= R; i++) { const r = .35 * i + Math.pow(i / R, 5.2) * 1900; for (let k = 0; k < S; k++) { const a = k / S * 6.28319; p.push(Math.cos(a) * r, 0, Math.sin(a) * r); const b = 1 + (i - 1) * S, c = b - S, q = (k + 1) % S; if (i === 1) ix.push(0, b + q, b + k); else ix.push(c + k, c + q, b + k, c + q, b + q, b + k); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(ix);
  const m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: U,
    vertexShader: `${COMMON}varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);w.y=H(w.xz);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: /* glsl */`${COMMON}varying vec3 vW;
void main(){vec2 p=vW.xz;vec3 v=vW-cameraPosition;float d=length(v);v/=d;vec3 N=normalize(cross(dFdx(vW),dFdy(vW)));if(N.y<0.)N=-N;
  vec4 P=pressAt(p);float g=gust(p),cs=cloudS(p),vl=max(dot(v,uSun),0.);float graze=clamp(1.-abs(v.y)*1.6,0.,1.);
  float n1=fbm(p*2.3),n2=vn(p*9.);float n3=vn(p*31.);vec3 soil=mix(vec3(.045,.062,.038),vec3(.150,.182,.104),n1*.55+n2*.35+n3*.30);
  float pk=0.;float cov=patchM(p)*.6*smoothstep(60.,150.,d)*1.;float sp=vn(p*mix(4.5,1.1,smoothstep(60.,300.,d)))*.6+vn(p*1.9)*.4;cov*=.55+sp*.95;
  vec3 pt=petalAvg(p);vec3 al=mix(soil,pt,clamp(cov,0.,.95));
  float sh=d<70.?shadowS(vW+vec3(0.,.12,0.),2.2,h21(gl_FragCoord.xy)):1.;vec3 S=SUNC*2.35*cs*sh;
  // 近处地面：枯叶、落瓣
  {float q=smoothstep(7.,2.,d);vec2 lp=p*34.;vec2 id=floor(lp);vec2 f=fract(lp)-.5+(h22(id)-.5)*.5;float an=h21(id+3.)*6.283;f=mat2(cos(an),sin(an),-sin(an),cos(an))*f;float r=h21(id+9.);float m=smoothstep(.37,.29,length(f*vec2(1.+.5*f.y,1.7+.9*h21(id+2.)))+(vn(p*150.)-.5)*.16)*q;
   vec3 lc=r<.15?petal(h21(id+5.),p)*.62:mix(vec3(.115,.085,.050),vec3(.20,.165,.105),h21(id+7.));al=mix(al,lc*(.6+.6*vn(p*120.)),m*step(r,.62)*.80);al*=mix(1.,.55+.75*fbm(p*17.),q);al*=1.+q*.55;}
  float occl=mix(.92,1.,smoothstep(10.,60.,d));occl=mix(occl,1.15,pk);
  vec3 c=al*(AMBU*1.02*occl+S*(max(dot(N,uSun),0.)*.85+.10)*occl);
  c+=pt*pt*S*cov*(.10+.62*pow(vl,3.))*(.8+g*.5);
  c+=al*vec3(1.,.5,.2)*lampL(vW)*1.6;c*=.86+g*.30*smoothstep(20.,90.,d);
  gl_FragColor=vec4(fogged(c,vW),distance(vW,cameraPosition));}` })); m.frustumCulled = false; scene.add(m); return m;
}
