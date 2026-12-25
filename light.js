// 全局光照：天空贴图、固定的太阳、云影、薄雾、花海的力场
import * as T from './vendor/three.module.min.js';
const e = 5.6 * Math.PI / 180, l = Math.hypot(.17, 1);
export const SUN = new T.Vector3(.17 / l * Math.cos(e), Math.sin(e), -1 / l * Math.cos(e)); // 太阳永远在这里
export const FIELD = { cx: 0, cz: -14, size: 256 };
export const TREE = { x: -5, z: -36 }, CHAIR = { x: 1.5, z: -9 }, PATCH = { x: -4.4, z: -1.2 };
export const U = {
  uNight: { value: 0 }, uRain: { value: 0 }, uStar: { value: 1 }, uMoonK: { value: 0 }, uAur: { value: 0 }, uFall: { value: 0 }, uFly: { value: 1 }, uMist: { value: 0 }, uSea: { value: 0 }, uBack: { value: 1 }, uHole: { value: [new T.Vector4(), new T.Vector4(), new T.Vector4()] }, uGa: { value: new T.Vector3(.34, .70, 1.22) }, uGb: { value: new T.Vector3(1.05, .98, .93) }, uGn: { value: new T.Vector3(.085, .125, .27) }, uSunT: { value: new T.Vector3(1, .585, .455) }, uAm: { value: new T.Vector3(1, 1, 1) }, uPt: { value: [new T.Vector3(.80, .78, .86), new T.Vector3(.55, .54, .84), new T.Vector3(.70, .36, .52), new T.Vector3(.34, .07, .20)] }, uCA: { value: new T.Vector3(1.42, .74, .34) }, uCB: { value: new T.Vector3(.46, .72, 1.45) }, uCP: { value: new T.Vector3(.80, .76, .98) }, uTree: { value: 0 }, uLp: { value: Array.from({ length: 12 }, () => new T.Vector4(0, 0, 0, 0)) }, uEd: { value: Array.from({ length: 3 }, () => new T.Vector4(0, 0, 0, 0)) }, uCh: { value: new T.Vector4(0, 0, 0, 0) }, uMk: { value: [new T.Vector4(), new T.Vector4()] }, uTrl: { value: null },
  uTime: { value: 0 }, uHi: { value: 0 }, uRes: { value: new T.Vector2(1, 1) }, uDep: { value: null }, uFoc: { value: 20 }, uAp: { value: .002 }, uSun: { value: SUN }, uSky: { value: null }, uS: { value: null }, uP: { value: null }, uOld: { value: null },
  uShadowMap: { value: null }, uShadowMat: { value: new T.Matrix4() }, uShadowTexel: { value: 1 / 2048 }, uEnd: { value: 0 }, uHero: { value: new T.Vector3() }, uGust: { value: .55 }, uRing: { value: Array.from({ length: 6 }, () => new T.Vector4(0, 0, 99, 0)) }, uHand: { value: [new T.Vector4(0, -99, 0, 0), new T.Vector4(0, -99, 0, 0)] },
};
const ss = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
// 水面在 y = 0；地面只比水浅一点，老树下是一座小丘，远处慢慢升成岸
export const height = (x, z) => -.36 + .13 * Math.sin(x * .07 + 1) * Math.cos(z * .06) + .07 * Math.sin(x * .19 - z * .13) + 1.25 * Math.exp(-((x - TREE.x) ** 2 + (z - TREE.z) ** 2) / 34) + ss(120, 420, Math.hypot(x, z + 20)) * (7 + 6 * Math.sin(x * .011 + 2) * Math.cos(z * .009));
export const NOISE = /* glsl */`
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 h22(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
`;
export const COMMON = /* glsl */`
uniform float uTime,uShadowTexel,uEnd,uGust,uNight,uTree,uRain,uStar,uMoonK,uAur,uFall,uFly,uMist,uSea,uBack;uniform vec4 uHole[3];uniform vec3 uGa,uGb,uGn,uSunT,uAm,uPt[4],uCA,uCB,uCP;uniform vec4 uLp[12];uniform sampler2D uTrl;uniform vec3 uSun,uHero;uniform vec4 uHand[2];uniform vec4 uRing[6];uniform sampler2D uSky,uS,uP,uOld,uShadowMap;uniform mat4 uShadowMat;
#include <packing>
${NOISE}
#define SUNC (uSunT*mix(1.,.10,uNight))
// 漂过的地方会记住光
float trail(vec2 p){vec2 u=(p-vec2(-26.,-66.))/vec2(46.,74.);vec2 e=abs(u-.5);return max(e.x,e.y)>.49?0.:textureLod(uTrl,u,0.).r;}
// 灯光：每盏亮着的河灯都真的照亮周围
float lampL(vec3 p){float s=0.;for(int i=0;i<12;i++){vec4 L=uLp[i];if(L.z<=0.)continue;vec3 d=p-vec3(L.x,L.w+.28,L.y);s+=L.z/(1.+dot(d,d)*.75);}return s;}
vec3 dec(vec3 s){s=min(s,vec3(.95));s*=s;vec3 c=s/(1.-s);float l=dot(c,vec3(.3,.55,.15));/* 亮部往下收，暗部不动 */c*=1./(1.+1.25*max(l-.16,0.));return c*mix(uGa,uGb,smoothstep(.03,.62,l))*mix(.62,1.,smoothstep(.02,.5,l))*mix(vec3(1.),uGn,uNight);}
vec2 skyUV(vec3 d){return vec2(atan(d.x,-d.z)*.1591549+.5,1.-(70.-asin(clamp(d.y,-1.,1.))*57.29578)/73.);}
vec3 skyLod(vec3 d,float lod){return dec(textureLod(uSky,skyUV(d),lod).rgb);}
float H(vec2 p){vec2 a=p-vec2(-5.,-36.);
  return -.36+.13*sin(p.x*.07+1.)*cos(p.y*.06)+.07*sin(p.x*.19-p.y*.13)+1.25*exp(-dot(a,a)/34.)+smoothstep(120.,420.,length(p+vec2(0.,20.)))*(7.+6.*sin(p.x*.011+2.)*cos(p.y*.009));}
// 灯、目标和人影旁边的花会让开
float hole(vec2 p){float h=0.;for(int i=0;i<3;i++){vec4 H4=uHole[i];if(H4.w<=0.)continue;h=max(h,H4.w*smoothstep(H4.z,H4.z*.55,distance(p,H4.xy)));}return h;}
// 花成片长在水里，中间留出通向落日的水路
float patchM(vec2 p){float n=fbm(p*.060+4.2)*.72+vn(p*.021+9.)*.36;float m=smoothstep(.45,.62,n);
  float cx=mix(.8,-2.,smoothstep(8.,-34.,p.y))+sin(p.y*.13)*1.8+max(-p.y-34.,0.)*.17;m*=smoothstep(1.6,5.2,abs(p.x-cx)+(vn(p*.5)-.5)*1.6);
  vec2 a=p-vec2(-5.,-36.);m=max(m,smoothstep(7.5,3.5,length(a))*.8);vec2 b=p-vec2(-4.4,-1.2);m=max(m,smoothstep(3.6,1.6,length(b)));return m;}
// 触碰激起的一圈颤动：xy 推力，z 能量（也会让花发亮）
vec3 tremor(vec2 p,float h){vec3 o=vec3(0.);for(int i=0;i<6;i++){vec4 R=uRing[i];if(R.z>8.)continue;vec2 q=p-R.xy;float l=length(q),f=l-R.z*5.2,tr=max(-f,0.);
  float e=smoothstep(.8,-.2,f)*exp(-tr*.36)*exp(-R.z*.16)*R.w;o.xy+=q/(l+.1)*e*cos(tr*3.6+h*2.)*.34;o.z+=e;}return o;}
vec2 fuv(vec2 p){return (p-vec2(${FIELD.cx}.,${FIELD.cz}.))/${FIELD.size}.+.5;}
float inF(vec2 u){vec2 e=abs(u-.5);return smoothstep(.5,.48,max(e.x,e.y));}
// 被压倒的程度与方向；旧痕只在颤动经过时醒来
vec4 pressAt(vec2 p){return vec4(0.);}
// 阵风：一道道从远处推过来
float gust(vec2 p){vec2 w=normalize(vec2(.86,.5));vec2 q=vec2(dot(p,w),dot(p,vec2(-w.y,w.x)));
  float g=vn(vec2(q.x*.038-uTime*.24,q.y*.017+uTime*.02));g=smoothstep(.32,.92,g);return (g*.85+.25*vn(q*.16-vec2(uTime*.8,0.)))*uGust;}
// 云影
float cloudS(vec2 p){float c=fbm(p*.0085-vec2(uTime*.010,uTime*.0045));return mix(.72,1.,smoothstep(.36,.60,c));}
vec3 fogged(vec3 c,vec3 w){vec3 v=w-cameraPosition;float d=length(v);v/=d;
  float low=exp(-max(w.y,0.)*.34),n=vn(w.xz*.030-uTime*.035)*.8+.35;float f=1.-exp(-max(d-4.,0.)*(.0030+.0092*low*n+uMist*.052*low));
  vec3 fc=skyLod(normalize(vec3(v.x,.035,v.z)),5.);float mu=max(dot(v,uSun),0.);fc+=SUNC*(pow(mu,12.)*.025+pow(mu,60.)*.06);fc=mix(fc,fc*.55+vec3(.030,.040,.075)+vec3(.9,.42,.16)*lampL(w)*.10,uMist);return mix(c,fc,f*.97);}
float shadow1(vec3 w){vec3 c=(uShadowMat*vec4(w,1.)).xyz;vec2 e=abs(c.xy-.5);if(max(e.x,e.y)>.49||c.z>1.)return 1.;return step(c.z-.0015,unpackRGBAToDepth(textureLod(uShadowMap,c.xy,0.)));}
float shadowS(vec3 w,float r,float rnd){vec3 c=(uShadowMat*vec4(w,1.)).xyz;vec2 e=abs(c.xy-.5);if(max(e.x,e.y)>.49||c.z>1.)return 1.;
  float a=rnd*6.283,v=0.;for(int i=0;i<6;i++){float t=a+float(i)*2.4,q=sqrt((float(i)+.5)/6.)*r*uShadowTexel;v+=step(c.z-.0012,unpackRGBAToDepth(textureLod(uShadowMap,c.xy+q*vec2(cos(t),sin(t)),0.)));}return v/6.;}
#define AMBU (uAm*vec3(.060,.092,.205)*mix(1.,.42,uNight))
#define AMBD (uAm*vec3(.026,.032,.072)*mix(1.,.5,uNight))
const float NIL=0.;
// 花色随地势成片变化：白、灰紫、藕色、酒红
vec3 petal(float r,vec2 p){float a=smoothstep(.36,.66,fbm(p*.017+3.7)),b=smoothstep(.40,.68,fbm(p*.012+21.));
  vec3 W=uPt[0],L=uPt[1],M=uPt[2],D=uPt[3];
  float w=mix(.66,.30,a),d=mix(.01,.07,b);return r<w?W:r<w+(1.-w-d)*.62?L:r<1.-d?M:D;}
vec3 petalAvg(vec2 p){float a=smoothstep(.36,.66,fbm(p*.017+3.7));return mix(uPt[0]*.66+uPt[1]*.22+uPt[2]*.04,uPt[0]*.30+uPt[1]*.24+uPt[2]*.24,a);}
`;
export function skyMat() {
  return new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: U,
    vertexShader: 'varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
    fragmentShader: /* glsl */`${COMMON}varying vec3 vD;
void main(){vec3 d=normalize(vD);vec2 uv=skyUV(d);float el=asin(clamp(d.y,-1.,1.))*57.3;
  float k=smoothstep(7.,17.,el)*.020;float a=fract(uTime*.0045),b=fract(a+.5);
  vec3 c=mix(dec(textureLod(uSky,uv+vec2((a-.5)*k,(a-.5)*k*.12),0.).rgb),dec(textureLod(uSky,uv+vec2((b-.5)*k,(b-.5)*k*.12),0.).rgb),abs(a-.5)*2.);
  // 深处的星
  vec3 sd=d*210.;vec3 ci=floor(sd);float sh=h21(ci.xy+ci.z*17.3);vec3 sf=fract(sd)-.5;float st=step(.9935,sh)*smoothstep(.32,.0,length(sf))*(.6+.4*sin(uTime*(1.+sh*40.)+sh*900.));
  float lum=dot(c,vec3(.33));c+=vec3(.75,.82,1.)*st*smoothstep(5.,17.,el)*smoothstep(.10,.030,lum)*.8*uStar;
  if(uMoonK>0.){vec3 mv=normalize(vec3(-.42,.235,-1.));float md=dot(d,mv),r=acos(clamp(md,-1.,1.))/.030;vec2 mp=vec2(dot(d,normalize(cross(mv,vec3(0.,1.,0.)))),d.y-mv.y)/.030;float disc=smoothstep(1.,.95,r),mr=.72+.42*fbm(mp*1.6+4.);c=mix(c,vec3(2.3,2.15,1.9)*mr*(1.-.25*r*r),disc*uMoonK);c+=vec3(.62,.66,.95)*(exp(-max(r-1.,0.)*.9)*.42+exp(-r*.13)*.13)*uMoonK*(1.-disc)*mix(.5,1.,uNight);}
  if(uAur>0.){float az=atan(d.x,-d.z);vec3 au=vec3(0.);for(int i=0;i<3;i++){float f=float(i),b=9.+f*7.+5.*sin(az*2.2+f*2.1+uTime*.05)+12.*(vn(vec2(az*2.6+f*7.,uTime*.05+f))-.5),h=el-b;float I=smoothstep(-1.5,1.5,h)*exp(-max(h,0.)*.105)*(.35+.65*vn(vec2(az*46.+f*9.+sin(uTime*.1+f)*2.,uTime*.22)))*(.35+.65*vn(vec2(az*5.-uTime*.04,f*3.)));au+=mix(vec3(.16,.95,.62),vec3(.50,.28,.95),clamp(h/17.,0.,1.))*I;}c+=au*uAur*.17*mix(.25,1.,uNight);}
  gl_FragColor=vec4(c,2000.);}` });
}

// 光点单独画在原生分辨率的画面上：自己比对远近（被前面的东西挡住就不画），自己算虚化
export const hiVS = v => 'uniform float uHi,uFoc,uAp;uniform vec2 uRes;' + v.replace(/\}\s*$/, 'if(uHi>.5){float s0=gl_PointSize,cc=min(abs(1./uFoc-1./max(vD,.05))*uAp*uRes.y,uRes.y*.020);gl_PointSize=min(s0+1.3*cc,96.);vA*=pow(s0/gl_PointSize,1.7);}}');
export const hiFS = f => 'uniform float uHi;uniform vec2 uRes;uniform sampler2D uDep;' + f.replace('gl_FragColor=', 'if(uHi>.5&&texture2D(uDep,gl_FragCoord.xy/uRes).a*1.006+.03<vD)discard;gl_FragColor=');
