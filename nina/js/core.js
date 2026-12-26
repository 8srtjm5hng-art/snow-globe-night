// 核心：渲染器、材质、天空、飘雪，以及"球中世界"的嵌套渲染
const X = {};
{
const T = THREE;
X.calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
X.small = Math.min(innerWidth, innerHeight) < 560;
let seed = 20261225;
X.rnd = () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const R = X.rnd;
X.mix = (a, b, t) => a + (b - a) * t; X.clamp = (v, a, b) => Math.min(b, Math.max(a, v)); X.smooth = (a, b, v) => { const t = X.clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
X.V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);

X.Bag = class { // 合并小零件
  constructor() { this.p = []; this.n = []; this.c = []; this.m = new T.Matrix4(); this.e = new T.Euler(); this.q = new T.Quaternion(); }
  add(geo, color, x = 0, y = 0, z = 0, o = {}) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone(), s = o.s ?? 1, k = Array.isArray(s) ? s : [s, s, s]; this.q.setFromEuler(this.e.set(o.rx || 0, o.ry || 0, o.rz || 0));
    g.applyMatrix4(this.m.compose(X.V(x, y, z), this.q, X.V(...k))); const a = g.attributes.position.array, b = g.attributes.normal.array, c = new T.Color(color);
    for (let i = 0; i < a.length; i += 3) { this.p.push(a[i], a[i + 1], a[i + 2]); this.n.push(b[i], b[i + 1], b[i + 2]); this.c.push(c.r, c.g, c.b); } return this;
  }
  mesh(mat) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3)); return new T.Mesh(g, mat); }
};
X.g = { box: (w, h, d) => new T.BoxGeometry(w, h, d), cyl: (a, b, h, n = 14) => new T.CylinderGeometry(a, b, h, n), cone: (r, h, n = 14) => new T.ConeGeometry(r, h, n), ball: (r, n = 18) => new T.SphereGeometry(r, n, Math.round(n * .7)), tor: (r, t, n = 48, a = Math.PI * 2) => new T.TorusGeometry(r, t, 6, n, a), lathe: (p, n = 40) => new T.LatheGeometry(p.map(q => new T.Vector2(...q)), n) };

const gl = X.gl = new T.WebGLRenderer({ canvas: document.getElementById('stage'), antialias: false, powerPreference: 'high-performance' }); gl.autoClear = false;
const U = X.U = { uTime: { value: 0 }, uPx: { value: 900 }, uAurora: { value: null }, uRes: { value: new T.Vector2() } };
X.NOISE = `
float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}`;

const quad = new T.Mesh(new T.PlaneGeometry(2, 2)), flat = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), qs = new T.Scene(); quad.frustumCulled = false; qs.add(quad);
const pass = (fs, uniforms, extra) => new T.ShaderMaterial({ vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: fs, uniforms, depthTest: false, depthWrite: false, ...extra });
const blit = (mat, rt) => { quad.material = mat; gl.setRenderTarget(rt); gl.render(qs, flat); };

// 极光贴图
const aRT = new T.WebGLRenderTarget(X.small ? 512 : 768, X.small ? 160 : 256, { type: T.HalfFloatType, depthBuffer: false, wrapS: T.RepeatWrapping }); U.uAurora.value = aRT.texture;
const aMat = pass(`varying vec2 v;uniform float uTime;${X.NOISE}
void main(){float az=v.x*6.28318,el=v.y*1.35+.02;vec3 d=vec3(cos(az)*cos(el),sin(el),sin(az)*cos(el));vec3 sum=vec3(0.);float t=uTime*.022;
for(int i=0;i<26;i++){float k=float(i)/26.;float h=1.+k*.75;vec2 p=d.xz/(d.y+.16)*h*1.05+3.7;vec2 q=p+vec2(vn(p*.9+t)*1.5,vn(p*.8-t*1.3+7.)*1.5);float n=vn(q*vec2(.95,.7)+vec2(t*1.4,0.));
float ridge=pow(1.-abs(n*2.-1.),11.);float ray=.55+.45*vn(q*9.+t*6.);vec3 c=mix(vec3(.16,.95,.62),vec3(.95,.26,.62),smoothstep(.02,.42,k));c=mix(c,vec3(.42,.20,.95),smoothstep(.45,1.,k));sum+=c*ridge*ray*exp(-k*2.3)*smoothstep(0.,.05,k+.02);}
gl_FragColor=vec4(sum*.23*smoothstep(.02,.2,el)*smoothstep(1.4,.75,el),1.);}`, { uTime: U.uTime });
let aTick = 0; X.auroraTick = () => { if (!(aTick++ % (X.calm ? 1e6 : 3))) blit(aMat, aRT); };

// 反射环境
{
  const e = new T.Scene(); e.add(new T.Mesh(new T.SphereGeometry(20, 24, 16), new T.ShaderMaterial({ side: T.BackSide, vertexShader: 'varying float y;void main(){y=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying float y;void main(){vec3 c=mix(vec3(.50,.17,.30),vec3(.06,.045,.18),smoothstep(-.05,.6,y));c=mix(vec3(.34,.22,.36),c,smoothstep(-.35,.0,y));gl_FragColor=vec4(c,1.);}' })));
  const b = (c, k, x, y, z, s, sy = s) => { const m = new T.Mesh(new T.SphereGeometry(1, 10, 8), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k) })); m.position.set(x, y, z); m.scale.set(s, sy, s); e.add(m); };
  b('#fff0e0', 9, -8, 9, 10, 2.1, 3); b('#ffb0c8', 5, 11, 4, 6, 1.2, 3); b('#8fe8d0', 2.4, 4, 13, -10, 4, 1.4); for (let i = 0; i < 60; i++) { const a = R() * 6.283; b(['#ffc27a', '#ffd9a8', '#ff8f9c'][i % 3], 16, Math.cos(a) * 14, R() * 12 - 4, Math.sin(a) * 14, .16 + R() * .22); }
  const pm = new T.PMREMGenerator(gl); X.env = pm.fromScene(e, .012).texture; pm.dispose();
}
const M = (o) => new T.MeshStandardMaterial({ vertexColors: true, envMap: X.env, ...o });
X.mat = M; X.std = M({ roughness: .78, metalness: 0, envMapIntensity: .45 }); X.shiny = M({ roughness: .32, metalness: .35, envMapIntensity: .9 }); X.lit = (c, k) => new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k) });
X.bulbs = (p, c, size, o = {}) => { const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(p, 3)); q.setAttribute('c', new T.Float32BufferAttribute(c, 3));
  const m = new T.Points(q, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { uPx: U.uPx, uTime: U.uTime, s: { value: size }, k0: o.power || { value: 1 }, soft: { value: o.soft || 0 } },
    vertexShader: 'attribute vec3 c;uniform float uPx,s,uTime,k0;varying vec3 k;void main(){vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=max(1.6,s*uPx/-m.z);float h=fract(dot(position,vec3(3.1,7.7,1.3)));k=c*k0*(.70+.30*sin(uTime*(1.+h*2.)+h*40.));}',
    fragmentShader: 'varying vec3 k;uniform float soft;void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;float a=mix((exp(-d*d*16.)*1.6+exp(-d*3.8)*.30)*(1.-d),smoothstep(1.,.86,d)*(.30+.25*d),soft);gl_FragColor=vec4(k*a,1.);}' })); m.frustumCulled = false; m.renderOrder = 5; return m; };

// ---------- 天空 ----------
X.sky = o => {
  const g = new T.Group(), c3 = a => `vec3(${a.map(v => v.toFixed(4)).join()})`;
  const dome = new T.Mesh(new T.SphereGeometry(1, 32, 24), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, depthTest: false, uniforms: { uAurora: U.uAurora, uTime: U.uTime }, vertexShader: 'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
    fragmentShader: `varying vec3 d;uniform sampler2D uAurora;uniform float uTime;${X.NOISE}
void main(){vec3 n=normalize(d);float y=max(n.y,0.);vec3 c=mix(${c3(o.h)},${c3(o.l)},smoothstep(0.,.16,y));c=mix(c,${c3(o.m)},smoothstep(.10,.38,y));c=mix(c,${c3(o.t)},smoothstep(.3,.8,y));
float az=atan(n.z,n.x)/6.28318;${o.milky ? `vec3 mw=normalize(vec3(-.46,.80,.21));float b=dot(n,mw);vec3 u1=normalize(cross(mw,vec3(0.,0.,1.)));vec2 q=vec2(atan(dot(n,cross(mw,u1)),dot(n,u1))*2.2,b*3.2);float f=fbm(q*1.9+3.),f2=fbm(q*4.3+9.),lane=fbm(q*vec2(1.5,3.2)+20.);
float bw=b+(.12*(f-.5));float band=exp(-bw*bw*48.);float dust=smoothstep(.42,.68,lane)*exp(-bw*bw*160.);c+=band*(vec3(.16,.075,.22)*(.35+f)+vec3(.34,.13,.20)*pow(f2,2.2)*1.6)*(1.-.72*dust)+exp(-bw*bw*120.)*vec3(.20,.13,.15)*(f*f2*2.4)*(1.-.8*dust);` : `float cl=fbm(vec2(az*34.,y*22.-uTime*.004));c+=${c3(o.cloud || [.20, .065, .095])}*smoothstep(.5,.85,cl)*exp(-y*9.);`}
c+=texture2D(uAurora,vec2(az,(asin(y)-.02)/1.35)).rgb*${(o.aurora ?? 1).toFixed(2)};gl_FragColor=vec4(c,1.);}` }));
  dome.frustumCulled = false; dome.renderOrder = -10; g.add(dome);
  const n = o.stars || 1300, p = [], s = []; while (p.length < n * 3) { const a = R() * 6.283, y = (o.low ?? .05) + (1 - (o.low ?? .05)) * R() ** 1.1, r = Math.sqrt(Math.max(0, 1 - y * y)), x = Math.cos(a) * r, z = Math.sin(a) * r, d = (-.46 * x + .80 * y + .21 * z) / .946, dense = o.milky && p.length > n * 1.1; if (dense && R() > Math.exp(-d * d * 30)) continue; p.push(x, y, z); s.push(dense ? R() ** 4 * 1.3 + .5 : R() ** 5 * 3.2 + .9, R()); }
  const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(p, 3)); q.setAttribute('s', new T.Float32BufferAttribute(s, 2));
  const m = new T.Points(q, new T.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, blending: T.AdditiveBlending, uniforms: { uTime: U.uTime, uPx: U.uPx }, vertexShader: 'attribute vec2 s;uniform float uTime,uPx;varying float a,h;void main(){vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;h=s.y;a=(.5+.5*sin(uTime*(.6+s.y*2.)+s.y*60.))*.6+.4;float z=(s.x+.8)*uPx*.00075;a*=min(1.,z*z)*smoothstep(-.02,.2,position.y);gl_PointSize=max(1.,z);}', fragmentShader: 'varying float a,h;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(mix(vec3(1.,.86,.9),vec3(.8,.86,1.),h)*a*smoothstep(1.,.1,d)*1.05,1.);}' }));
  m.frustumCulled = false; m.renderOrder = -9; g.add(m); return g;
};

// ---------- 飘雪 ----------
X.snow = o => {
  const n = Math.round((o.n || 4000) * (X.small ? .6 : 1)), B = o.box || [26, 13, 26], p = [], s = []; for (let i = 0; i < n; i++) { p.push(R() * B[0], R() * B[1], R() * B[2]); s.push(R(), R(), i / n); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('s', new T.Float32BufferAttribute(s, 3));
  const u = { uTime: U.uTime, uPx: U.uPx, fall: { value: 0 }, wind: { value: new T.Vector2() }, amt: { value: .6 }, c0: { value: X.V(...(o.at || [0, 0, 0])) }, storm: { value: 0 }, warm: { value: o.warm ?? 1 } };
  const m = new T.Points(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: u, vertexShader: `attribute vec3 s;uniform float uTime,uPx,fall,amt,storm,warm;uniform vec2 wind;uniform vec3 c0;varying vec4 k;varying float b,rt;const vec3 B=vec3(${B.map(v => v.toFixed(2)).join()});
void main(){float v=.55+.9*s.x;vec3 p=position;p.y-=fall*v;p.xz+=wind*(.6+s.y);p.x+=sin(uTime*(.5+s.y)+s.x*40.)*.28;p.z+=cos(uTime*(.4+s.x)+s.y*40.)*.28;p=mod(p-c0+vec3(B.x*.5,.3,B.z*.5),B)+c0-vec3(B.x*.5,.3,B.z*.5);
float a0=storm*(2.+s.x*4.)*exp(-length(p.xz)*.12);float cs=cos(a0),sn=sin(a0);p.xz=mat2(cs,sn,-sn,cs)*p.xz;p.y+=storm*sin(s.y*30.+uTime*3.)*.8;
vec4 m=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;float d=-m.z;float near=smoothstep(7.,2.5,d);float px=(.030+.048*s.y*s.y)*(1.+near*.9)*uPx/d;gl_PointSize=clamp(px,1.,64.);b=near;rt=uTime*(s.x-.5)*1.5+s.y*6.;
float a=step(s.z,amt+storm*.4)*smoothstep(.6,2.2,d)*smoothstep(-.05,.35,p.y-c0.y)*smoothstep(34.,14.,d);a*=mix(.88,.32,near)*min(1.,px*.55);float w=exp(-length(p.xz)*.42)*warm;k=vec4(mix(vec3(.62,.52,.78),vec3(1.5,.98,.62),clamp(w*1.7,0.,1.)),a);}`,
    fragmentShader: `varying vec4 k;varying float b,rt;void main(){vec2 q=gl_PointCoord-.5;float d=length(q)*2.;if(d>1.)discard;float soft=smoothstep(1.,.15,d);float a=atan(q.y,q.x)+rt;float arm=abs(cos(a*3.));float fl=smoothstep(.16,.02,(1.-arm)*d*1.6)*smoothstep(1.,.8,d)+smoothstep(.28,.18,d);fl=max(fl,smoothstep(.10,.0,abs(d-.52+.2*(1.-arm)))*step(.72,arm)*.8);gl_FragColor=vec4(k.rgb,k.a*mix(soft,max(clamp(fl,0.,1.),soft*.28),b));}` }));
  m.frustumCulled = false; m.renderOrder = 8; m.u = u; m.tick = dt => { u.fall.value += dt * (.6 + u.amt.value * .7); u.wind.value.x += dt * .10; u.storm.value *= Math.exp(-dt * .55); }; return m;
};

// ---------- 火花池 ----------
{
  const N = X.small ? 1800 : 3200, P = new Float32Array(N * 3), C = new Float32Array(N * 4), S = new Float32Array(N), v = new Float32Array(N * 3), L = new Float32Array(N), Mx = new Float32Array(N), G = new Float32Array(N), D = new Float32Array(N), B = new Float32Array(N * 3), Z = new Float32Array(N); let h = 0;
  const g = new T.BufferGeometry(), at = [new T.BufferAttribute(P, 3), new T.BufferAttribute(C, 4), new T.BufferAttribute(S, 1)]; g.setAttribute('position', at[0]); g.setAttribute('c', at[1]); g.setAttribute('s', at[2]);
  const m = X.pool = new T.Points(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { uPx: U.uPx }, vertexShader: 'attribute vec4 c;attribute float s;uniform float uPx;varying vec4 k;void main(){k=c;vec4 m=viewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=s<=0.?0.:max(1.5,s*uPx/-m.z);}', fragmentShader: 'varying vec4 k;void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;gl_FragColor=vec4(k.rgb*k.a*(exp(-d*d*22.)*1.8+exp(-d*4.5)*.4)*(1.-d),1.);}' })); m.frustumCulled = false; m.renderOrder = 9;
  X.emit = (x, y, z, vx, vy, vz, c, size, life, grav = 0, drag = 1) => { const i = h, j = i * 3; h = (h + 1) % N; P[j] = x; P[j + 1] = y; P[j + 2] = z; v[j] = vx; v[j + 1] = vy; v[j + 2] = vz; B[j] = c[0]; B[j + 1] = c[1]; B[j + 2] = c[2]; Z[i] = size; L[i] = Mx[i] = life; G[i] = grav; D[i] = drag; };
  X.poolTick = dt => { for (let i = 0; i < N; i++) { if (L[i] <= 0) { S[i] = 0; continue; } L[i] -= dt; const k = Math.exp(-D[i] * dt), j = i * 3; v[j] *= k; v[j + 1] = v[j + 1] * k - G[i] * dt; v[j + 2] *= k; P[j] += v[j] * dt; P[j + 1] += v[j + 1] * dt; P[j + 2] += v[j + 2] * dt; const u = Math.max(0, L[i] / Mx[i]); C.set([B[j], B[j + 1], B[j + 2], Math.min(1, u * 1.8) * (1 + .35 * Math.sin(L[i] * 30 + i))], i * 4); S[i] = Z[i] * (.45 + .55 * u); } at.forEach(a => a.needsUpdate = true); };
  X.clearPool = () => { L.fill(0); };
}

// ---------- 球门：一张永远朝向镜头的圆片，里面是下一个世界 ----------
const FOV = 32, TV = Math.tan(FOV / 2 * Math.PI / 180);
X.portal = (c, r, kind, rim) => {
  const u = { ce: { value: c }, rw: { value: 1 }, uC: { value: new T.Vector2() }, uR: { value: 1 }, uRes: U.uRes, tex: { value: null }, open: { value: 0 }, glass: { value: 1 }, uTime: U.uTime, rim: { value: X.V(...rim) }, uAurora: U.uAurora };
  const m = new T.Mesh(new T.PlaneGeometry(2.02, 2.02), new T.ShaderMaterial({ transparent: true, uniforms: u, vertexShader: 'uniform vec3 ce;uniform float rw;void main(){vec4 m=viewMatrix*vec4(ce,1.);m.xy+=position.xy*rw;gl_Position=projectionMatrix*m;}',
    fragmentShader: `uniform vec2 uC,uRes;uniform float uR,open,glass,uTime;uniform sampler2D tex;uniform vec3 rim;${X.NOISE}
void main(){vec2 p=(gl_FragCoord.xy-uC)/uR;float l=length(p);if(l>1.)discard;float z=sqrt(max(0.,1.-l*l));vec3 n=vec3(p,z);
vec2 q=p*mix(1.,.70+.30*l*l*l,glass);vec3 c=mix(rim*(.35+.5*z),texture2D(tex,(uC+q*uR)/uRes).rgb,open);
${kind === 'glass' ? `float f=pow(1.-z,2.6);c*=1.-glass*.55*smoothstep(.72,1.,l);c+=glass*rim*(f*.55+smoothstep(.93,.985,l)*smoothstep(1.,.985,l)*.8);
vec2 w=p-vec2(-.46,.52);w=mat2(.80,-.60,.60,.80)*w;float hl=smoothstep(.20,.12,abs(w.x)*.8)*smoothstep(.13,.07,abs(w.y+w.x*w.x*1.2));hl*=1.-.55*smoothstep(.022,.008,abs(w.x));c+=glass*hl*vec3(.62,.55,.72)*.62;
float h2=exp(-dot(p-vec2(.55,-.58),p-vec2(.55,-.58))*60.);c+=glass*h2*vec3(1.4,.72,.30)*.55;` : kind === 'moon' ? `float a=glass;vec2 t=p/(1.+z*.55);float cr=fbm(t*3.1+3.)*.8+.25*fbm(t*9.);vec2 cc=t*4.2;vec2 ic=floor(cc);float ring=0.;for(int i=-1;i<2;i++)for(int j=-1;j<2;j++){vec2 g=ic+vec2(i,j);vec2 o=g+.2+.6*vec2(hash(g),hash(g+7.));float rr=.12+.26*hash(g+3.);float d=length(cc-o)/rr;ring+=smoothstep(1.15,.95,d)*(smoothstep(.55,1.,d)*.5-.24);}
vec3 s=vec3(1.18,.96,.86)*(.52+.62*smoothstep(.2,.8,cr)+ring*.5)*(.55+.45*z);c=mix(c,s,a);c+=(1.-a)*glass*0.;c+=rim*pow(1.-z,3.)*.5*smoothstep(0.,.25,a+.2*(1.-smoothstep(.75,1.,uR/length(uRes*.5))));` : `float a=glass;vec2 t=vec2(atan(p.x,z)+uTime*.012,asin(clamp(p.y,-1.,1.)));float land=smoothstep(.47,.56,fbm(t*2.3+5.));float cl=smoothstep(.46,.80,fbm(t*vec2(3.4,5.2)+uTime*.006+11.));
vec3 s=mix(vec3(.055,.085,.27),vec3(.34,.28,.46),land);s+=vec3(.9,.85,1.)*smoothstep(.55,.95,abs(p.y)+.12*vn(t*9.))*.5;s=mix(s,vec3(.80,.70,.88),cl*.55);float day=smoothstep(-.55,.65,dot(n,normalize(vec3(.5,.55,.55))));s*=.10+1.05*day;
float city=step(.80,hash(floor(t*34.)))*land*(1.-cl)*(1.-smoothstep(.1,.65,day));s+=vec3(2.6,1.35,.5)*city*smoothstep(.5,.1,length(fract(t*34.)-.5))*1.6;s+=vec3(.12,.85,.62)*exp(-pow((p.y-.62-.05*sin(t.x*7.))*15.,2.))*.5;
c=mix(c,s,a);c+=(rim*pow(1.-z,2.4)*.9)*(1.-smoothstep(.55,1.,uR/length(uRes*.5)));`}
gl_FragColor=vec4(c,clamp((1.-l)*uR,0.,1.));}` })); m.frustumCulled = false; m.renderOrder = -5; m.u = u; m.r = r; m.c = c; m.kind = kind; return m;
};

// ---------- 嵌套渲染 ----------
// 第 k 层画面里，像素 = 圆心 + s * 视线正切值；把下一层的圆心和 s 换成球门的圆心和半径，就能一层套一层
let W = 1, H = 1, rts = [], mips = [], q = 1; const levels = [0, 1, 2].map(() => ({ cam: new T.PerspectiveCamera(FOV, 1, .05, 320), cx: 0, cy: 0, s: 1 })), vv = X.V(); X.cam = levels[0].cam; X.levels0 = levels[0]; X.levelsAll = levels; X.levels = levels;
X.diag = () => TV * Math.hypot(1, X.aspect);
X.proj = L => { const n = L.cam.near, k = n / L.s; L.cam.projectionMatrix.makePerspective(-L.cx * k, (W - L.cx) * k, (H - L.cy) * k, -L.cy * k, n, L.cam.far); L.cam.projectionMatrixInverse.copy(L.cam.projectionMatrix).invert(); L.cam.updateMatrixWorld(); };
X.disc = (L, P) => { vv.copy(P.c).applyMatrix4(L.cam.matrixWorldInverse); const d = vv.length(), z = -vv.z; if (z <= .01 || d <= P.r) return null; const Rp = L.s * P.r / Math.sqrt(d * d - P.r * P.r); return { x: L.cx + L.s * vv.x / z, y: L.cy + L.s * vv.y / z, R: Rp, rw: Rp * z / L.s }; };
X.resize = () => {
  const d = Math.min(devicePixelRatio || 1, X.small ? 2 : 1.5) * q; gl.setPixelRatio(d); gl.setSize(innerWidth, innerHeight, false); const v = new T.Vector2(); gl.getDrawingBufferSize(v); W = v.x; H = v.y; X.aspect = W / H; X.W = W; X.H = H; U.uRes.value.set(W, H);
  rts.forEach(r => r.dispose()); mips.forEach(r => r.dispose()); rts = [0, 1, 2].map(() => new T.WebGLRenderTarget(W, H, { type: T.HalfFloatType, samples: d > 1.3 ? 2 : 4 })); mips = []; let a = W, b = H; for (let i = 0; i < 6; i++) { a = Math.max(2, a >> 1); b = Math.max(2, b >> 1); mips.push(new T.WebGLRenderTarget(a, b, { type: T.HalfFloatType, depthBuffer: false })); }
};
const px = { value: new T.Vector2() }, src = { value: null };
const bright = pass(`varying vec2 v;uniform sampler2D t;uniform vec2 px;void main(){vec3 s=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(float(i%2)*2.-1.,float(i/2)*2.-1.);vec3 c=min(texture2D(t,v+o*px).rgb,vec3(9.));float l=max(c.r,max(c.g,c.b));s+=c*smoothstep(.62,1.7,l);}gl_FragColor=vec4(s*.25,1.);}`, { t: src, px });
const down = pass(`varying vec2 v;uniform sampler2D t;uniform vec2 px;void main(){vec3 s=texture2D(t,v).rgb*4.;s+=texture2D(t,v+px).rgb+texture2D(t,v-px).rgb+texture2D(t,v+vec2(px.x,-px.y)).rgb+texture2D(t,v+vec2(-px.x,px.y)).rgb;gl_FragColor=vec4(s/8.,1.);}`, { t: src, px });
const up = pass(`varying vec2 v;uniform sampler2D t;uniform vec2 px;void main(){vec3 s=texture2D(t,v+vec2(-px.x*2.,0.)).rgb+texture2D(t,v+vec2(px.x*2.,0.)).rgb+texture2D(t,v+vec2(0.,px.y*2.)).rgb+texture2D(t,v+vec2(0.,-px.y*2.)).rgb;s+=2.*(texture2D(t,v+px).rgb+texture2D(t,v-px).rgb+texture2D(t,v+vec2(px.x,-px.y)).rgb+texture2D(t,v+vec2(-px.x,px.y)).rgb);gl_FragColor=vec4(s/12.*.92,1.);}`, { t: src, px }, { blending: T.AdditiveBlending, transparent: true });
const comp = pass(`varying vec2 v;uniform sampler2D t,b;uniform float uTime,flash;${X.NOISE}
void main(){vec3 c=texture2D(t,v).rgb+texture2D(b,v).rgb*.20;vec2 q=v-.5;c*=1.-dot(q,q)*.8;c+=flash*vec3(.5,.3,.34);c*=.76;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);c=clamp(c,0.,1.);c=max(mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.12),0.);c=mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));c+=(hash(v*913.+fract(uTime)*71.)-.5)*.016;gl_FragColor=vec4(c,1.);}`, { t: { value: null }, b: { value: null }, uTime: U.uTime, flash: X.flash = { value: 0 } });

// chain：从外到内的世界；f：在最外层世界里往球门走了多远
X.plan = (chain, f) => { X.f = f;
  let n = 0; for (let i = 0; i < 3; i++) {
    const L = levels[i], w = chain[i]; L.w = w; L.on = false; if (i) { const o = levels[i - 1]; if (!o.on || !o.d || o.d.R < 5 || o.d.x + o.d.R < 0 || o.d.x - o.d.R > W || o.d.y + o.d.R < 0 || o.d.y - o.d.R > H) break; L.cx = o.d.x; L.cy = o.d.y; L.s = o.d.R / X.diag(); } else { L.cx = W / 2; L.cy = H / 2; L.s = H / 2 / TV; }
    w.pose(i ? 0 : f, L.cam); X.proj(L); L.d = X.disc(L, w.portal); L.on = true; n++;
  } X.levels = levels; return n;
};
let lastT = 0; X.draw = () => {
  const D = Math.hypot(W, H) / 2, dT = U.uTime.value - lastT; lastT = U.uTime.value;
  for (let i = 2; i >= 0; i--) {
    const L = levels[i]; if (!L.on) continue; const rt = rts[i], k = rt.height / H, P = L.w.portal, inner = levels[i + 1], u = P.u;
    if (L.d) { u.uC.value.set(L.d.x * k, L.d.y * k); u.uR.value = L.d.R * k; u.rw.value = L.d.rw; const g = L.d.R / D; u.glass.value = P.kind === 'glass' ? 1 - X.smooth(.34, .92, g) : 1 - X.smooth(.24, .56, g); P.visible = true; } else P.visible = false;
    P.k = inner?.on ? Math.min(1, (P.k ?? 1) + dT * 1.4) : 0; u.open.value = P.k; u.tex.value = inner?.on ? rts[i + 1].texture : null; U.uRes.value.set(rt.width, rt.height); U.uPx.value = L.s * k; L.w.before?.(L);
    if (i) { const o = levels[i - 1].d, a = Math.max(0, Math.floor((o.x - o.R) * k) - 1), b = Math.max(0, Math.floor((o.y - o.R) * k) - 1); rt.scissor.set(a, b, Math.min(rt.width, Math.ceil((o.x + o.R) * k) + 1) - a, Math.min(rt.height, Math.ceil((o.y + o.R) * k) + 1) - b); rt.scissorTest = true; } else { rt.scissorTest = false; }
    gl.setRenderTarget(rt); gl.clear(); gl.render(L.w.scene, L.cam);
  }
  let s = rts[0]; mips.forEach((m, i) => { src.value = s.texture; px.value.set(1 / s.width, 1 / s.height); blit(i ? down : bright, m); s = m; }); for (let i = mips.length - 1; i > 0; i--) { src.value = mips[i].texture; px.value.set(.5 / mips[i].width, .5 / mips[i].height); blit(up, mips[i - 1]); }
  comp.uniforms.t.value = rts[0].texture; comp.uniforms.b.value = mips[0].texture; blit(comp, null);
};
let slow = 0, n = 0; X.adapt = dt => { if (++n < 90) return; slow = slow * .97 + (dt > 1 / 34 ? .03 : 0); if (slow > .6 && q > .5) { q *= .82; slow = 0; n = 0; X.resize(); } };

// ---------- 世界 ----------
X.World = class {
  constructor(o) { Object.assign(this, { yaw: 0, yawV: 0, pitch: 0, scene: new T.Scene(), ...o }); this.p0 = X.V(); this.t0 = X.V(); this.a = X.V(); this.b = X.V(); this.off = X.V(); this.q0 = new T.Quaternion(); }
  // 从远景出发，按等比速度靠近球门；f=1 时球门刚好盖住整个屏幕
  pose(f, cam) {
    this.view(X.aspect, this.p0, this.t0); const S = this.portal.c, r = this.portal.r, e = 1 - X.smooth(0, .42, f), y = this.yaw * e + X.par.x * .045 * (this.par ?? 1) * e, a = this.a.copy(this.p0).sub(this.t0); a.applyAxisAngle(X.UP, y); const h = Math.hypot(a.x, a.z), pt = X.clamp(this.pitch * e - X.par.y * .025 * e, -.12, .5); a.y += Math.tan(pt) * h;
    const P = a.add(this.t0); P.y = Math.max(P.y, this.floor ?? .35); const to = this.b.copy(P).sub(S), d0 = to.length(), D = X.diag(), d1 = r * Math.sqrt(1 + 1 / (D * D)), g = Math.pow(d1 / d0, f); to.normalize(); if (this.dir1) to.lerp(this.dir1, X.smooth(.05, .85, f)).normalize();
    cam.position.copy(S).addScaledVector(to, d0 * g); const k = Math.pow(g, 1.15) * (1 - X.smooth(.0, .92, f)); this.off.copy(this.t0).sub(S).multiplyScalar(k).add(S); cam.up.set(0, 1, 0); cam.lookAt(this.off); this.ratio = Math.log(d0 / d1);
  }
}; X.UP = X.V(0, 1, 0); X.par = { x: 0, y: 0 };
}
