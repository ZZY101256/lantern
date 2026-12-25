// 后期：泛光、体积光、调色、颗粒
import * as T from './vendor/three.module.min.js';
import { U } from './light.js';
const VS = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
export function makePost(r, lite) {
  const cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), sc = new T.Scene(), q = new T.Mesh(new T.PlaneGeometry(2, 2)); q.frustumCulled = false; sc.add(q);
  const mk = (fs, un) => new T.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms: un, depthTest: false, depthWrite: false });
  const rt = (o = {}) => new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, depthBuffer: false, ...o });
  const main = rt({ depthBuffer: true, samples: 4 }), mips = Array.from({ length: 6 }, () => rt()), ups = Array.from({ length: 5 }, () => rt()), rayA = rt(), rayB = rt(), sharp = rt(), hi = rt(), pre = rt(), strk = rt();
  const down = mk(`uniform sampler2D t;uniform vec2 px;uniform float first;varying vec2 u;vec3 s(vec2 o){vec3 c=min(texture2D(t,u+o*px).rgb,vec3(12.));if(first>.5){float l=dot(c,vec3(.3,.55,.15));c*=smoothstep(.25,1.6,l)/(1.+l*.12);}return c;}
    void main(){vec3 c=s(vec2(0.))*.25+(s(vec2(1,1))+s(vec2(-1,1))+s(vec2(1,-1))+s(vec2(-1,-1)))*.125+(s(vec2(2,0))+s(vec2(-2,0))+s(vec2(0,2))+s(vec2(0,-2)))*.0625;gl_FragColor=vec4(c,1.);}`, { t: { value: null }, px: { value: new T.Vector2() }, first: { value: 0 } });
  const up = mk(`uniform sampler2D t,b;uniform vec2 px;varying vec2 u;void main(){vec3 c=vec3(0.);for(int x=-1;x<2;x++)for(int y=-1;y<2;y++){float w=(x==0?2.:1.)*(y==0?2.:1.);c+=texture2D(t,u+vec2(x,y)*px*1.2).rgb*w;}gl_FragColor=vec4(c/16.*.82+texture2D(b,u).rgb*.5,1.);}`, { t: { value: null }, b: { value: null }, px: { value: new T.Vector2() } });
  const ray = mk(`uniform sampler2D t;uniform vec2 sun;uniform float step1,j;varying vec2 u;float h(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
    void main(){vec2 d=(sun-u)*step1;vec2 p=u+d*h(gl_FragCoord.xy+j);vec3 c=vec3(0.);float w=1.,s=0.;for(int i=0;i<10;i++){c+=texture2D(t,clamp(p,0.,1.)).rgb*w;s+=w;w*=.93;p+=d;}gl_FragColor=vec4(c/s,1.);}`, { t: { value: null }, sun: { value: new T.Vector2(.5, .5) }, step1: { value: .07 }, j: { value: 0 } });
  const dof = mk(`uniform sampler2D t;uniform vec2 px;uniform float foc,ap,hgt;varying vec2 u;float h(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
    float coc(float d){return min(abs(1./foc-1./max(d,.05))*ap*hgt,hgt*.020);}
    void main(){vec4 c0=texture2D(t,u);float cc=coc(c0.a);vec3 s=min(c0.rgb,vec3(14.));float w=1.;float mx=max(cc,hgt*.009),a=h(gl_FragCoord.xy)*6.283;
      for(int i=0;i<NS;i++){float r=sqrt((float(i)+.5)/float(NS))*mx,g=a+float(i)*2.39996;vec4 c=texture2D(t,u+vec2(cos(g),sin(g))*r*px);float k=coc(c.a);if(c.a>c0.a)k=min(k,cc*1.6+.5);float q=smoothstep(r-1.,r+1.,k);s+=min(c.rgb,vec3(14.))*q;w+=q;}gl_FragColor=vec4(s/w,c0.a);}`.replace(/NS/g, lite ? '14' : '26'), { t: { value: null }, px: { value: new T.Vector2() }, foc: U.uFoc, ap: U.uAp, hgt: { value: 800 } });
  // 放大：双三次取样 + 收边锐化，亮点先压一压，不会出现黑边
  const upS = mk(`uniform sampler2D t;uniform vec2 ts;uniform float sh;varying vec2 u;vec3 g(vec2 p){vec3 c=min(texture2D(t,p).rgb,vec3(30.));return c/(1.+dot(c,vec3(.3,.55,.15)));}
    void main(){vec2 p=u/ts,tc=floor(p-.5)+.5,f=p-tc,w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),wm=w1+w2,a=(tc-1.)*ts,b=(tc+2.)*ts,m=(tc+w2/wm)*ts;
      float k0=wm.x*w0.y,k1=w0.x*wm.y,k2=wm.x*wm.y,k3=w3.x*wm.y,k4=wm.x*w3.y;vec3 c=(g(vec2(m.x,a.y))*k0+g(vec2(a.x,m.y))*k1+g(m)*k2+g(vec2(b.x,m.y))*k3+g(vec2(m.x,b.y))*k4)/(k0+k1+k2+k3+k4);
      vec3 n=g(u+vec2(0.,ts.y)),s=g(u-vec2(0.,ts.y)),e=g(u+vec2(ts.x,0.)),w=g(u-vec2(ts.x,0.)),lo=min(min(n,s),min(e,w)),hh=max(max(n,s),max(e,w)),q=(n+s+e+w)*.25;vec3 L=vec3(.3,.59,.11);float ln=dot(n,L),ls=dot(s,L),le=dot(e,L),lw=dot(w,L),lc=dot(c,L),rg=max(max(max(ln,ls),max(le,lw)),lc)-min(min(min(ln,ls),min(le,lw)),lc),ed=smoothstep(.07,.22,rg);vec2 gr=vec2(le-lw,ln-ls);if(ed>.01&&dot(gr,gr)>1e-5){vec2 tg=normalize(vec2(-gr.y,gr.x))*ts;c=mix(c,(c+(g(u+tg)+g(u-tg))+(g(u+tg*2.6)+g(u-tg*2.6))*.8)/4.6,ed*.85);}vec3 z=c+(c-q)*sh*(1.-ed);z=clamp(z,min(lo,c)*.94,max(hh,c)*1.04);z=max(z,0.);gl_FragColor=vec4(z/max(1.-dot(z,vec3(.3,.55,.15)),.03),1.);}`, { t: { value: null }, ts: { value: new T.Vector2() }, sh: { value: .55 } });
  const stS = mk(`uniform sampler2D t;uniform float asp;varying vec2 u;void main(){vec3 st=vec3(0.);for(int i=-9;i<=9;i++){float f=float(i);st+=max(texture2D(t,u+vec2(f*.034/asp*1.6,0.)).rgb-.55,0.)*exp(-f*f*.035);}gl_FragColor=vec4(st,1.);}`, { t: { value: null }, asp: { value: 1 } });
  const fin = mk(`uniform sampler2D t,bl,ry,sk;uniform float time,asp,fade,sunOn,bar,expo;uniform vec3 tint;uniform vec2 sun;varying vec2 u;
    float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
    vec3 tm(vec3 x){vec3 a=x*(2.51*x+.03),b=x*(2.43*x+.59)+.14;return clamp(a/b,0.,1.);}
    void main(){vec2 c=u-.5;float r2=dot(c*vec2(min(asp,1.6),1.),c*vec2(min(asp,1.6),1.));vec2 ca=c*r2*.0035;
      vec3 k=vec3(texture2D(t,u+ca).r,texture2D(t,u).g,texture2D(t,u-ca).b),b=texture2D(bl,u).rgb;
      // 柔光镜：高光向四周化开；光柱；横向的宽银幕拉丝；红晕
      k=mix(k,b*.52,.13);k+=b*.038;k+=texture2D(ry,u).rgb*.17*sunOn;vec3 st=texture2D(sk,u).rgb;k+=st*vec3(.35,.48,1.)*.006;
      float lb=dot(b,vec3(.3,.5,.2));k+=vec3(1.,.22,.10)*smoothstep(.25,2.2,lb)*.045;
      k*=expo*tint;k=mix(vec3(dot(k,vec3(.25,.6,.15))),k,1.10);k=pow(tm(k),vec3(1./2.2));float l=dot(k,vec3(.3,.59,.11));
      k+=mix(vec3(-.014,.006,.036),vec3(.020,.004,-.016),smoothstep(.10,.72,l));k=mix(k,k*k*(3.-2.*k),.34);k=k*.955+vec3(.016,.015,.034);
      k*=1.-smoothstep(.14,1.05,r2)*.50;k+=(h(gl_FragCoord.xy+fract(time)*91.)-.5)*.034*(1.-l*.55);
      k=mix(k,vec3(.012,.012,.026),fade);float ba=.5-abs(u.y-.5);k*=smoothstep(bar-.0012,bar+.0012,ba);gl_FragColor=vec4(k,1.);}`, { t: { value: null }, bl: { value: null }, ry: { value: null }, sk: { value: null }, time: { value: 0 }, asp: { value: 1 }, expo: { value: .47 }, tint: { value: new T.Vector3(1, 1, 1) }, fade: { value: 0 }, bar: { value: 0 }, sun: { value: new T.Vector2() }, sunOn: { value: 1 } });
  const go = (m, t) => { q.material = m; r.setRenderTarget(t); r.render(sc, cam); };
  return {
    main, fin, dof,
    hi,
    // w,h：场景；W,H：屏幕。泛光的大小固定，换画质时光晕不会变
    size(w, h, W = w, H = h) { main.setSize(w, h); sharp.setSize(w, h); hi.setSize(W, H); const bh = 420, bw = Math.round(bh * w / h); pre.setSize(Math.max(bw >> 1, W >> 1), Math.max(bh >> 1, H >> 1)); mips.forEach((m, i) => m.setSize(Math.max(2, bw >> (i + 1)), Math.max(2, bh >> (i + 1)))); ups.forEach((m, i) => m.setSize(mips[i].width, mips[i].height)); strk.setSize(mips[2].width, mips[2].height); const a = Math.max(2, bw >> 2), b = Math.max(2, bh >> 2); rayA.setSize(a, b); rayB.setSize(a, b); },
    render(time, sun, on, dots) {
      dof.uniforms.t.value = main.texture; dof.uniforms.px.value.set(1 / main.width, 1 / main.height); dof.uniforms.hgt.value = main.height; go(dof, sharp);
      upS.uniforms.t.value = sharp.texture; upS.uniforms.ts.value.set(1 / main.width, 1 / main.height); go(upS, hi); dots(hi);
      let src = hi; [pre, ...mips].forEach((m, i) => { down.uniforms.t.value = src.texture; down.uniforms.px.value.set(1 / src.width, 1 / src.height); down.uniforms.first.value = i ? 0 : 1; go(down, m); src = m; });
      src = mips[5]; for (let i = 4; i >= 0; i--) { up.uniforms.t.value = src.texture; up.uniforms.b.value = mips[i].texture; up.uniforms.px.value.set(1 / src.width, 1 / src.height); go(up, ups[i]); src = ups[i]; }
      ray.uniforms.sun.value.copy(sun); ray.uniforms.t.value = mips[1].texture; ray.uniforms.step1.value = .092; go(ray, rayA); ray.uniforms.t.value = rayA.texture; ray.uniforms.step1.value = .0092; go(ray, rayB);
      stS.uniforms.t.value = mips[3].texture; stS.uniforms.asp.value = main.width / main.height; go(stS, strk);
      const f = fin.uniforms; f.t.value = hi.texture; f.bl.value = ups[0].texture; f.ry.value = rayB.texture; f.sk.value = strk.texture; f.time.value = time; f.asp.value = main.width / main.height; f.sun.value.copy(sun); f.sunOn.value = on; go(fin, null);
    },
  };
}
