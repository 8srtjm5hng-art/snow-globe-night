// 给 Nina 的部分：雪原树下六份礼物、树上的物理挂饰、原子树顶、月亮上的祝福星球、水晶球底座铭牌
{
const T = THREE, { rnd: R, V, Bag, clamp, mix, smooth } = X, { box, cyl, ball, tor } = X.g, { w0, w1, w2, w3 } = X;
const N = X.nina = {};
const KEY = 'globe.nina';
N.keep = (() => { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch { return {}; } })();
N.save = () => { try { localStorage.setItem(KEY, JSON.stringify(N.keep)); } catch {} N.sync(); };
const GOLD = [2.9, 1.55, .60], ROSE = [2.6, .62, 1.0], PEARL = [2.0, 1.6, 1.8];
const sparkle = (p, n, sp, c = GOLD, size = .1) => { for (let i = 0; i < n; i++) { const a = R() * 6.283, b = Math.acos(2 * R() - 1), s = sp * (.35 + R()); X.emit(p.x, p.y, p.z, Math.sin(b) * Math.cos(a) * s, Math.cos(b) * s + sp * .3, Math.sin(b) * Math.sin(a) * s, c, size * (.6 + R() * .7), .8 + R() * .9, sp, 2.2); } };
const v3 = V(), v4 = V();
const scr = p => X.scr ? X.scr(p) : [0, 0, 9];
const near = (x, y, p, r) => { const [a, b, z] = scr(p); return z < 1 && Math.hypot(a - x, b - y) < r; };
const pxR = (p, r) => { const L = X.levels?.[0]; if (!L) return 0; return r * L.s * innerHeight / X.H / X.cam.position.distanceTo(p); };

// ---------- 画布贴图：字体到了再重画一次 ----------
const texs = [];
const ctex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; t.redraw = () => { const g = c.getContext('2d'); g.clearRect(0, 0, w, h); draw(g, w, h); t.needsUpdate = true; }; t.redraw(); texs.push(t); return t; };
if (document.fonts) Promise.allSettled(['italic 600 48px "Cormorant Garamond"', '64px "Great Vibes"', '600 40px "Noto Serif SC"'].map(f => document.fonts.load(f))).then(() => texs.forEach(t => t.redraw()));
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };

// ---------- 柔光：始终朝着镜头的一团光 ----------
const haloMat = (c, k) => new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { c: { value: new T.Color(c) }, k: { value: k } },
  vertexShader: 'varying vec2 v;void main(){v=uv*2.-1.;vec4 m=modelViewMatrix*vec4(0.,0.,0.,1.);m.xy+=position.xy*length(modelMatrix[0].xyz);gl_Position=projectionMatrix*m;}',
  fragmentShader: 'varying vec2 v;uniform vec3 c;uniform float k;void main(){float d=length(v);float a=(exp(-d*d*6.)*.75+exp(-d*12.)*.9)*(1.-smoothstep(.75,1.,d));gl_FragColor=vec4(c*a*k,1.);}' });
const halo = (c, size, k = 1) => { const m = new T.Mesh(new T.PlaneGeometry(size, size), haloMat(c, k)); m.frustumCulled = false; m.renderOrder = 6; m.raycast = () => {}; return m; };
const sprite = (tex, w, h) => { const s = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, fog: false })); s.scale.set(w, h, 1); s.renderOrder = 7; return s; };
const hex3 = h => { const c = parseInt(h.slice(1), 16); return new T.Vector3((c >> 16 & 255) / 255, (c >> 8 & 255) / 255, (c & 255) / 255); };

// ==================== 雪原：树下的六份礼物 ====================
const s1 = w1.scene, tree = w1.tree;
const GIFTS = N.gifts = [
  { id: 'dessert', name: '电子甜品店', a: -1.22, r: 2.42, w: .60, h: .44, d: .50, box: '#7a1c46', rib: '#efc98d', ry: .32, pat: ['dots', '#7a1c46', '#e8bd78'] },
  { id: 'crystal', name: '好运水晶球', a: -.78, r: 2.72, w: .40, h: .36, d: .40, box: '#efe1e8', rib: '#a01d3e', ry: -.42, pat: ['flakes', '#f1e4ea', '#d77a95'] },
  { id: 'pet', name: '电子小鹿', a: -.34, r: 2.38, w: .54, h: .52, d: .46, box: '#4a2f73', rib: '#f3c3c8', ry: .14, pat: ['stars', '#4a2f73', '#f0c77e'] },
  { id: 'wish', name: '圣诞许愿树', a: .1, r: 2.74, w: .46, h: .32, d: .40, box: '#b3264f', rib: '#f6eef2', ry: .5, pat: ['stripes', '#b3264f', '#f6e6ea'] },
  { id: 'flower', name: '永不凋谢的花', a: .52, r: 2.4, w: .34, h: .62, d: .34, box: '#e7a7b4', rib: '#7a1c46', ry: -.2, pat: ['hearts', '#eab0bd', '#fff4f6'] },
  { id: 'planets', name: '祝福星球', a: .95, r: 2.66, w: .25, h: .38, round: 1, box: '#22305e', rib: '#e0ac66', ry: 0, pat: ['cosmos', '#202c5c', '#f0c77e'] }
];
const paper = X.mat({ roughness: .5, metalness: .14, envMapIntensity: .85 }), TILE = .2;
// 包装纸花样：一张能无缝平铺的小图
const star5 = (g, x, y, r) => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? r * .45 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.fill(); };
const heart = (g, x, y, r) => { g.beginPath(); g.moveTo(x, y + r * .9); g.bezierCurveTo(x - r * 1.4, y - r * .1, x - r * .6, y - r * 1.1, x, y - r * .35); g.bezierCurveTo(x + r * .6, y - r * 1.1, x + r * 1.4, y - r * .1, x, y + r * .9); g.fill(); };
const flake = (g, x, y, r) => { g.lineWidth = r * .16; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3, cx = Math.cos(a), sy = Math.sin(a); g.moveTo(x, y); g.lineTo(x + cx * r, y + sy * r); for (const k of [.55, .8]) { const px = x + cx * r * k, py = y + sy * r * k, l = r * (.95 - k) * .9; for (const sgn of [-1, 1]) { const b = a + sgn * .7; g.moveTo(px, py); g.lineTo(px + Math.cos(b) * l, py + Math.sin(b) * l); } } } g.stroke(); };
const wrap = ([kind, bg, ink]) => { const t = ctex(256, 256, (g, w) => { g.fillStyle = bg; g.fillRect(0, 0, w, w); g.fillStyle = g.strokeStyle = ink; const at = (f, pts) => { for (const [x, y, r] of pts) for (const dx of [-w, 0, w]) for (const dy of [-w, 0, w]) f(g, x + dx, y + dy, r); };
    if (kind === 'dots') { at((g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fill(); }, [[32, 32, 15], [160, 32, 15], [96, 160, 15], [224, 160, 15], [96, 96, 5], [224, 224, 5], [32, 224, 5], [160, 96, 5]]); }
    if (kind === 'flakes') { at(flake, [[64, 64, 34], [192, 192, 34]]); g.globalAlpha = .55; at((g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fill(); }, [[192, 64, 5], [64, 192, 5], [128, 128, 4], [20, 128, 3], [128, 20, 3]]); g.globalAlpha = 1; }
    if (kind === 'stars') { at(star5, [[64, 70, 24], [192, 190, 24], [190, 60, 11], [60, 196, 11]]); g.globalAlpha = .6; at((g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fill(); }, [[128, 128, 4], [230, 120, 3], [120, 236, 3], [20, 20, 3]]); g.globalAlpha = 1; }
    if (kind === 'stripes') { g.lineWidth = 22; for (let k = -2; k < 4; k++) { g.beginPath(); g.moveTo(k * 128 - 20, -20); g.lineTo(k * 128 + 276, 276); g.stroke(); } g.globalAlpha = .45; g.lineWidth = 6; for (let k = -2; k < 4; k++) { g.beginPath(); g.moveTo(k * 128 + 44, -20); g.lineTo(k * 128 + 340, 276); g.stroke(); } g.globalAlpha = 1; }
    if (kind === 'hearts') { at(heart, [[64, 64, 22], [192, 192, 22]]); g.globalAlpha = .7; at((g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fill(); }, [[192, 64, 7], [64, 192, 7]]); g.globalAlpha = 1; }
    if (kind === 'cosmos') { at((g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fill(); g.lineWidth = r * .35; g.beginPath(); g.ellipse(x, y, r * 2.1, r * .7, -.35, 0, 6.283); g.stroke(); }, [[70, 80, 13], [196, 196, 9]]); at(star5, [[200, 60, 10], [50, 200, 8]]); at((g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fill(); }, [[128, 140, 3], [240, 120, 2.5], [140, 240, 2.5], [20, 20, 2.5], [110, 20, 2]]); }
  }); t.wrapS = t.wrapT = T.RepeatWrapping; return new T.MeshStandardMaterial({ map: t, roughness: .55, metalness: .08, envMap: X.env, envMapIntensity: .8 }); };
const boxUV = (geo, w, h, d) => { const uv = geo.attributes.uv, dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]]; for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) { const i = f * 4 + k; uv.setXY(i, uv.getX(i) * dims[f][0] / TILE, uv.getY(i) * dims[f][1] / TILE); } return geo; };
const cylUV = (geo, r, h) => { const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 6.283 * r / TILE, uv.getY(i) * h / TILE); return geo; };
const bowOn = (b, rib, y, k) => { for (let i = 0; i < 4; i++) b.add(tor(.075 * k, .02 * k, 16), rib, Math.cos(i * 1.571 + .4) * .066 * k, y + .055 * k, Math.sin(i * 1.571 + .4) * .066 * k, { ry: -(i * 1.571 + .4), rz: -.5, s: [1, .72, 1.5] }); b.add(ball(.032 * k, 10), rib, 0, y + .03 * k, 0); };
for (const o of GIFTS) {
  const b = new Bag(), L = new Bag(), lh = .075, bh = o.h - .045, bw = Math.min(o.w, o.d || o.w) * .17;
  if (o.round) {
    const r = o.w; o.pb = cylUV(cyl(r, r, bh, 32), r, bh).translate(0, bh / 2, 0); for (const ry of [0, Math.PI / 2]) b.add(box(bw, bh + .004, r * 2 + .008), o.rib, 0, bh / 2, 0, { ry });
    o.pl = cylUV(cyl(r + .02, r + .02, lh, 32), r + .02, lh).translate(0, lh / 2, 0); L.add(cyl(r + .024, r + .024, lh * .5, 32), o.rib, 0, lh / 2, 0); for (const ry of [0, Math.PI / 2]) L.add(box(bw, lh + .006, r * 2 + .04), o.rib, 0, lh / 2, 0, { ry });
  } else {
    o.pb = boxUV(box(o.w, bh, o.d), o.w, bh, o.d).translate(0, bh / 2, 0); b.add(box(bw, bh + .004, o.d + .006), o.rib, 0, bh / 2, 0).add(box(o.w + .006, bh + .004, bw), o.rib, 0, bh / 2, 0);
    o.pl = boxUV(box(o.w + .03, lh, o.d + .03), o.w + .03, lh, o.d + .03).translate(0, lh / 2, 0); L.add(box(bw, lh + .006, o.d + .036), o.rib, 0, lh / 2, 0).add(box(o.w + .036, lh + .006, bw), o.rib, 0, lh / 2, 0);
  }
  bowOn(L, o.rib, lh, clamp(o.w / .5, .72, 1.12));
  const pm = wrap(o.pat), g = new T.Group(), body = new T.Group(), lid = new T.Group(); body.add(new T.Mesh(o.pb, pm), b.mesh(paper)); lid.add(new T.Mesh(o.pl, pm), L.mesh(paper)); lid.position.y = bh - .03;
  const glow = halo('#ffc890', o.w * 4.2, 0); glow.position.y = bh + .05;
  g.add(body, lid, glow); g.position.set(Math.sin(o.a) * o.r, 0, Math.cos(o.a) * o.r); g.rotation.y = o.ry; s1.add(g);
  const tw = new T.Group(), tLid = lid.clone(); tw.add(body.clone(), tLid); tw.position.copy(g.position); tw.rotation.y = o.ry; tw.scale.y = -1; s1.add(tw);
  Object.assign(o, { g, tw, lid, tLid, glow, y0: lid.position.y, half: (o.round ? o.w : o.w / 2) + .015, open: N.keep.opened?.[o.id] ? 1 : 0, t: -1 });
}
const lidPose = (o, u) => { // u: 0 合着，1 半开着、透出暖光
  const th = .52 * u, h = o.half; o.lid.position.set(-h + Math.cos(th) * h, o.y0 + Math.sin(th) * h, 0); o.lid.rotation.set(0, 0, th);
};
const giftTick = (dt, t) => {
  const sq = X.aspect < .85 ? .8 : 1; // 竖屏把礼物收拢一点，免得最左边那份被屏幕切掉
  for (const o of GIFTS) {
    if (o.sq !== sq) { o.sq = sq; o.g.position.set(Math.sin(o.a * sq) * o.r, 0, Math.cos(o.a * sq) * o.r); o.tw.position.copy(o.g.position); }
    if (o.t >= 0) { o.t += dt / 1.05; const u = Math.min(1, o.t), e = smooth(.45, 1, u); lidPose(o, e); o.lid.position.y += Math.sin(Math.PI * u) * .55; o.lid.rotation.y = (1 - e) * u * 5; if (u >= 1) o.t = -1; }
    else { lidPose(o, o.open); if (!o.open && !X.calm) o.lid.rotation.z = Math.max(0, Math.sin(t * 2.2 + o.a * 9)) ** 24 * .05; }
    o.tLid.position.copy(o.lid.position); o.tLid.rotation.copy(o.lid.rotation);
    const k = o.open ? .55 + .12 * Math.sin(t * 1.7 + o.a * 5) : 0; o.glow.material.uniforms.k.value += (k - o.glow.material.uniforms.k.value) * Math.min(1, dt * 3);
  }
};
// 六份礼物都拆开以后：树上的灯一圈圈亮上去，树顶的星闪一下，夜空下一场流星雨
const STAR = V(0, 6.24, 0);
const finale = () => { w1.pulse?.(1); sparkle(STAR, 90, 1.3, GOLD, .1); sparkle(STAR, 40, .9, ROSE, .08); X.sound.jingle(); [0, 2, 4, 7, 9].forEach((k, i) => setTimeout(() => X.sound.bell(k), 350 + i * 280)); X.meteor?.(14); setTimeout(() => X.meteor?.(10), 2800); };
let finT = 0, tripAt = -1e9; // 等人停在雪原上（不在去月亮的路上、没开着对话框）一秒多再开始
const finaleTick = dt => { const pos = X.debug?.pos ?? 1, ok = !N.keep.finale && GIFTS.every(o => o.open) && document.body.dataset.world === 'lake' && !document.querySelector('dialog[open]') && performance.now() - tripAt > 5000 && Math.abs(pos - Math.round(pos)) < .02; finT = ok ? finT + dt : 0; if (finT > 1.2) { finT = 0; N.keep.finale = 1; N.save(); finale(); X.toast('六份礼物都拆开了。抬头看'); } };
N._finale = finale;
const giftAt = (x, y) => { let best = null, bd = 1e9; for (const o of GIFTS) { const h = X.hit3?.(x, y, o.g); if (h && h.distance < bd) { bd = h.distance; best = o; } } return best; };
const openGift = o => {
  X.sound.jingle(); X.did?.('gift'); const top = o.g.position.clone().setY(o.h + .1);
  if (!o.open) { o.open = 1; o.t = 0; (N.keep.opened ||= {})[o.id] = 1; N.save(); sparkle(top, 46, .9, ROSE, .07); sparkle(top, 30, .7, GOLD, .06); }
  else sparkle(top, 18, .6, GOLD, .06);
  if (o.id === 'planets') { planetsFly(top); return; }
  setTimeout(() => N.show?.(o.id), o.t >= 0 ? 950 : 260);
};
const PCOL = [[.9, 1.3, 2.9], [2.9, 1.5, .7], [2.9, 2.7, 1.6], [2.8, 1.0, 1.7], [.9, 2.8, 2.0]];
const planetsFly = p => { // 五颗星球从礼物盒里飞出去，飞向月亮
  tripAt = performance.now(); X.toast('五颗祝福星球从盒子里飞出去了，它们在月亮上等你'); X.sound.bell(7);
  PCOL.forEach((c, k) => { for (let i = 0; i < 26; i++) X.emit(p.x, p.y, p.z, (R() - .5) * .25 + (k - 2) * .18, 2.2 + i * .07 + R() * .2, (R() - .5) * .25 - .3, c, .13 - i * .003, 1.3 + R() * .5, -.2, .6); });
  setTimeout(() => X.visit?.(3), 1900);
};

// ---------- 被领养的小鹿：名字浮在它头顶 ----------
const FAWN = V(4.75, .62, .35);
const fawns = s1.children.filter(c => c.isGroup && Math.abs(c.position.x - 4.75) < .01 && Math.abs(c.position.z - .35) < .01); let hop = 0; // 小鹿和它在冰面上的倒影
const hopTick = dt => { if (hop <= 0) return; hop = Math.max(0, hop - dt / .9); const u = 1 - hop, y = Math.abs(Math.sin(u * Math.PI * 2)) * (u < .5 ? .16 : .09); fawns.forEach(f => f.position.y = f.scale.y < 0 ? -y : y); };
let fawnTag = null;
const fawnTex = ctex(512, 128, (g, w, h) => { const n = N.keep.pet?.name; if (!n) return; g.font = '600 56px "Noto Serif SC",serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = 'rgba(20,6,30,.9)'; g.shadowBlur = 14; g.fillStyle = '#ffd9a0'; g.fillText(n + ' ♥', w / 2, h / 2 + 4); });
const fawnSync = () => { const has = !!N.keep.pet?.name; if (has && !fawnTag) { fawnTag = sprite(fawnTex, 1.5, .375); fawnTag.position.set(FAWN.x - .1, 1.2, FAWN.z); s1.add(fawnTag); } if (fawnTag) fawnTag.visible = has; fawnTex.redraw(); };

// ---------- 许愿树：三个愿望变成会发光的挂饰 ----------
const WCOL = ['#ffd479', '#ff8fb1', '#9fe6ff'], WNUM = ['一', '二', '三'], WAT = [[.24, 2.45, .97], [.43, .52, .95], [.63, 2.2, .93]];
const wishes = WCOL.map((c, i) => { const g = new T.Group(), b = new T.Mesh(X.g.ball(.1, 20), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(1.25), fog: false })), cap = new T.Mesh(cyl(.026, .03, .04, 10), new T.MeshStandardMaterial({ color: 0xe8bd78, roughness: .25, metalness: .95, envMap: X.env })); cap.position.y = .105; const hl = halo(c, .95, .95); g.add(b, cap, hl); g.visible = false; g.base = tree.limb(WAT[i][0], WAT[i][1], WAT[i][2]); g.base.y -= .14; g.base.addScaledVector(V(Math.cos(WAT[i][1]), 0, Math.sin(WAT[i][1])), .08); g.position.copy(g.base); g.hl = hl; g.fly = -2; s1.add(g); return g; });
N.hangWishes = fly => { const ws = N.keep.wishes; wishes.forEach((g, i) => { g.visible = !!ws; g.text = ws?.[i] || ''; if (ws && fly) { g.fly = 0 - i * .35; g.from = GIFTS[3].g.position.clone().setY(.4); } }); };
const wishTick = (dt, t) => { const s = tree.sh.sway.value; wishes.forEach((g, i) => { if (!g.visible) return; const h = g.base.y / 6, at = v3.set(g.base.x + s.x * h * h, g.base.y + Math.sin(t * 1.3 + i * 2) * .015, g.base.z + s.y * h * h);
  if (g.fly > -2 && g.fly < 1) { g.fly += dt / 1.5; const u = clamp(g.fly, 0, 1), e = u * u * (3 - 2 * u); g.position.lerpVectors(g.from, at, e); g.position.y += Math.sin(Math.PI * e) * 1.2; if (u > 0 && u < 1 && R() < .7) X.emit(g.position.x, g.position.y, g.position.z, 0, 0, 0, i === 1 ? ROSE : i === 2 ? [1, 2.2, 2.9] : GOLD, .09, .7, 0, 1); if (g.fly >= 1) { g.fly = -2; sparkle(at, 24, .6, GOLD, .07); X.sound.bell(4 + i * 2); } }
  else g.position.copy(at); g.hl.material.uniforms.k.value = .75 + .25 * Math.sin(t * 2.1 + i * 2.2); }); };

// ---------- 树上的物理：土星环彩球、公式小卡、原子树顶 ----------
const ringed = tree.orn.filter((q, i) => i % 6 === 2), o3 = new T.Object3D(), mA = new T.Matrix4(), mL = new T.Matrix4().compose(V(0, -1.14, 0), new T.Quaternion().setFromEuler(new T.Euler(.46, 0, .18)), V(1, 1, 1));
const ringGeo = new T.TorusGeometry(1.72, .085, 6, 44).rotateX(Math.PI / 2), rings = new T.InstancedMesh(ringGeo, new T.MeshStandardMaterial({ color: 0xf0cf96, roughness: .22, metalness: .95, envMap: X.env, envMapIntensity: 1.5 }), ringed.length); rings.frustumCulled = false; s1.add(rings);
const ringTick = t => { const s = tree.sh.sway.value; ringed.forEach((q, i) => { const h = q.p.y / 6; o3.position.set(q.p.x + s.x * h * h, q.p.y, q.p.z + s.y * h * h); o3.rotation.set(Math.sin(t * .9 + q.s * 30) * .03, q.s * 6, q.a); o3.scale.setScalar(q.r); o3.updateMatrix(); rings.setMatrixAt(i, mA.multiplyMatrices(o3.matrix, mL)); }); rings.instanceMatrix.needsUpdate = true; };

const TAGS = [
  ['E = mc²', .50, 1.02, '质量和能量是同一种东西：一点点质量，就藏着巨大的能量。'],
  ['F = ma', .17, 2.22, '牛顿第二定律：想改变运动，就需要一点力。'],
  ['ΔS ≥ 0', .31, .52, '熵增定律：世界总在变得更乱，星星却在混乱里诞生。'],
  ['λ = h/p', .40, 2.72, '德布罗意：每个粒子也是一段波。'],
  ['T² ∝ a³', .10, 1.2, '开普勒第三定律：离太阳越远的行星，一年越长。'],
  ['∮E·dA = Q/ε₀', .34, 4.35, '高斯定律：穿出一个曲面的电场，只取决于里面装了多少电荷。'],
  ['c ≈ 3×10⁸ m/s', .22, 5.7, '光速：从太阳到地球，光只要走 8 分 20 秒。']
];
const tagGeo = new T.PlaneGeometry(.6, .345) /* 卡片挂在松针外面一点，字不被挡住 */, backMat = new T.MeshBasicMaterial({ color: new T.Color('#c9b6b4') }), strMat = new T.MeshBasicMaterial({ color: new T.Color('#caa66a') });
const tags = TAGS.map(([f, tt, az, info], i) => {
  const tex = ctex(320, 182, (g, w, h) => { g.fillStyle = '#f5e9de'; rr(g, 4, 4, w - 8, h - 8, 18); g.fill(); g.strokeStyle = '#c9974e'; g.lineWidth = 5; rr(g, 12, 12, w - 24, h - 24, 12); g.stroke(); g.fillStyle = '#8a6a50'; g.beginPath(); g.arc(w / 2, 30, 7, 0, 6.283); g.fill();
    g.fillStyle = g.strokeStyle = '#561030'; g.lineWidth = 1.6; g.textAlign = 'center'; g.textBaseline = 'middle'; let fs = 72; g.font = `italic 600 ${fs}px "Cormorant Garamond",Georgia,serif`; while (g.measureText(f).width > w - 46 && fs > 30) { fs -= 2; g.font = `italic 600 ${fs}px "Cormorant Garamond",Georgia,serif`; } g.fillText(f, w / 2, h / 2 + 14); g.strokeText(f, w / 2, h / 2 + 14); });
  const g = new T.Group(), card = new T.Mesh(tagGeo, new T.MeshBasicMaterial({ map: tex, color: new T.Color(.95, .9, .9) })), back = new T.Mesh(tagGeo, backMat), str = new T.Mesh(cyl(.004, .004, .16, 4), strMat);
  card.position.y = -.17; back.position.y = -.17; back.rotation.y = Math.PI; str.position.y = .07; g.add(card, back, str);
  const p = tree.limb(tt, az, 1.0); p.addScaledVector(V(Math.cos(az), 0, Math.sin(az)), .24); p.y -= .1; g.base = p; g.position.copy(p); g.rotation.y = Math.atan2(Math.cos(az), Math.sin(az)); g.info = f + '：' + info.replace(/^[^：]*：/, ''); g.raw = info; g.f = f; g.card = card; s1.add(g); return g;
});
const tagTick = t => { const s = tree.sh.sway.value; tags.forEach((g, i) => { const h = g.base.y / 6; g.position.set(g.base.x + s.x * h * h, g.base.y, g.base.z + s.y * h * h); g.rotation.z = X.calm ? 0 : Math.sin(t * 1.1 + i * 1.7) * .07 - s.x * .3; }); };
const tagAt = (x, y) => { for (const g of tags) { g.card.getWorldPosition(v4); const d = v4.clone().sub(X.cam.position), n = V(0, 0, 1).applyQuaternion(g.quaternion); if (d.dot(n) > 0) continue; if (near(x, y, v4, Math.max(22, pxR(v4, .24)))) return g; } return null; };

// 原子树顶：三条电子轨道绕着金色的星
const atom = new T.Group(); atom.position.set(0, 6.24, 0); s1.add(atom);
const orbMat = new T.MeshBasicMaterial({ color: new T.Color(1.0, .78, .55), transparent: true, opacity: .55, depthWrite: false, fog: false }), eMat = new T.MeshBasicMaterial({ color: new T.Color(1.6, 1.3, 1.1), fog: false });
const els = [0, 2.094, 4.189].map((ry, k) => { const a = new T.Group(), b = new T.Group(); a.rotation.y = ry; b.rotation.x = 1.2; a.add(b); atom.add(a); const o = new T.Mesh(new T.TorusGeometry(.52, .006, 4, 96).rotateX(Math.PI / 2), orbMat); b.add(o); const e = new T.Mesh(X.g.ball(.03, 10), eMat), h = halo('#ffd6a8', .3, 1.1); e.add(h); b.add(e); return { e, k }; });
const atomTick = t => { els.forEach(({ e, k }) => { const a = t * (X.calm ? .3 : 1.5) + k * 2.1; e.position.set(Math.cos(a) * .52, 0, Math.sin(a) * .52); }); atom.rotation.y = t * .12; };

// ---------- 雪原的点按与每帧 ----------
const t1 = w1.tick; w1.tick = (dt, t) => { t1(dt, t); giftTick(dt, t); finaleTick(dt); hopTick(dt); ringTick(t); tagTick(t); wishTick(dt, t); atomTick(t); };

// ==================== 月亮：五颗祝福星球绕着一颗星 ====================
const s3 = w3.scene, orr = new T.Group(), disk = new T.Group(); orr.add(disk); s3.add(orr); disk.rotation.set(.82, 0, .06);
const PL = N.planets = [
  { id: 'Gravity', zh: '引力', c1: '#7fa6ff', c2: '#16246a', a: .74, r: .13, band: 0, bless: '无论距离多远，依然可以彼此牵挂', sci: '万有引力 F = Gm₁m₂ / r²：距离再远，这股力也永远不会变成零。' },
  { id: 'Inertia', zh: '惯性', c1: '#ffb36b', c2: '#5a260a', a: 1.05, r: .11, band: 2, bless: '保持自己的节奏，不必被别人推着走', sci: '牛顿第一定律：没有外力时，物体会一直保持它原本的运动状态。' },
  { id: 'Light', zh: '光', c1: '#fff3c8', c2: '#d98a00', a: 1.36, r: .12, band: 0, glow: .35, bless: '愿你永远拥有属于自己的光芒', sci: '光在真空中以 c ≈ 3×10⁸ m/s 传播，不需要借助任何介质。' },
  { id: 'Entropy', zh: '熵', c1: '#ff9ec0', c2: '#3b1d6e', a: 1.70, r: .145, band: 3.2, bless: '即使生活偶尔混乱，也可以很美好', sci: '熵增定律：孤立系统总在走向混乱，而星云正是在混乱里孕育出新的恒星。' },
  { id: 'Equilibrium', zh: '平衡', c1: '#7dffcf', c2: '#0c4d48', a: 2.06, r: .12, band: 1.2, bless: '不必每时每刻都追求最优解', sci: '受力平衡：合力为零时，静止和匀速直线运动都是一种稳定。' }
];
const sunW = V();
const pMat = p => new T.ShaderMaterial({ uniforms: { c1: { value: hex3(p.c1) }, c2: { value: hex3(p.c2) }, sun: { value: sunW }, band: { value: p.band }, glow: { value: p.glow || 0 }, hi: { value: 0 } },
  vertexShader: 'varying vec3 wn,wp,on;void main(){on=normal;wn=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);wp=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader: 'uniform vec3 c1,c2,sun;uniform float band,glow,hi;varying vec3 wn,wp,on;void main(){vec3 n=normalize(wn),L=normalize(sun-wp),E=normalize(cameraPosition-wp);float lit=smoothstep(-.3,.85,dot(n,L));float b=band>0.?.5+.5*sin(on.y*band*5.+sin(on.x*3.+on.z*4.)*1.7):.6;vec3 base=mix(c2,c1,.45+.55*b);vec3 col=mix(c2*.22,base,lit);float rim=pow(1.-max(dot(n,E),0.),2.6);col+=c1*rim*(.35+.6*lit);col=mix(col,c1*1.25+.15,glow);col*=1.+hi*.6;gl_FragColor=vec4(col,1.);}' });
const sun = new T.Mesh(X.g.ball(.2, 28), new T.ShaderMaterial({ uniforms: { uTime: X.U.uTime }, vertexShader: 'varying vec3 n,wp;void main(){n=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);wp=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}', fragmentShader: 'varying vec3 n,wp;void main(){float f=max(dot(normalize(n),normalize(cameraPosition-wp)),0.);gl_FragColor=vec4(mix(vec3(1.,.62,.36),vec3(1.,.96,.86),f*f),1.);}' }));
disk.add(sun); const sh1 = halo('#ffd2a0', 1.9, 1.1), sh2 = halo('#ff9ec0', 4.2, .32); sun.add(sh1, sh2);
const orbitMat = new T.LineBasicMaterial({ color: 0xf3c3c8, transparent: true, opacity: .26, depthWrite: false, fog: false });
const labTex = p => ctex(360, 116, (g, w, h) => { g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = 'rgba(10,4,24,.95)'; g.shadowBlur = 10; g.font = 'italic 600 50px "Cormorant Garamond",Georgia,serif'; g.fillStyle = p.seen ? p.c1 : '#f7ecf2'; g.fillText(p.id, w / 2, 40); g.font = '700 34px "Noto Serif SC",serif'; g.fillStyle = 'rgba(247,236,242,.95)'; g.fillText(p.zh, w / 2, 90); });
const seen = new Set(N.keep.seenP || []);
PL.forEach((p, i) => {
  const pts = []; for (let k = 0; k <= 160; k++) { const a = k / 160 * 6.283; pts.push(V(Math.cos(a) * p.a, 0, Math.sin(a) * p.a)); } disk.add(new T.LineLoop(new T.BufferGeometry().setFromPoints(pts), orbitMat));
  p.m = new T.Mesh(X.g.ball(p.r, 28), pMat(p)); p.m.rotation.z = .3; disk.add(p.m); p.h = halo(p.c1, p.r * (p.glow ? 9 : 5.5), p.glow ? .8 : .42); p.m.add(p.h);
  if (p.id === 'Gravity') { const f = new T.Mesh(new T.TorusGeometry(p.r * 1.9, .004, 4, 64).rotateX(Math.PI / 2), new T.MeshBasicMaterial({ color: 0xa8c0ff, transparent: true, opacity: .5, depthWrite: false, fog: false })); p.m.add(f); }
  if (p.id === 'Equilibrium') { const ring = new T.Mesh(new T.TorusGeometry(p.r * 1.75, .012, 4, 72).rotateX(Math.PI / 2), new T.MeshBasicMaterial({ color: 0x9fffe0, transparent: true, opacity: .7, depthWrite: false, fog: false })); ring.rotation.z = .35; p.m.add(ring); }
  p.seen = seen.has(p.id); p.tex = labTex(p); p.lab = sprite(p.tex, .9, .29); p.lab.material.color.setScalar(1.3); s3.add(p.lab); p.ang = i * 1.3; p.hi = 0;
});
const eq = PL[4], tiny = new T.Mesh(X.g.ball(.032, 12), new T.MeshBasicMaterial({ color: new T.Color(N.keep.egg ? '#ffd479' : '#c9c4d8'), fog: false })); disk.add(tiny); const tinyH = halo('#ffd479', .22, N.keep.egg ? .9 : .25); tiny.add(tinyH);
const orrTick = (dt, t) => {
  const phone = X.aspect < .85; orr.position.set(phone ? .3 : -2.55, phone ? 2.75 : 4.15, phone ? -6.8 : -5.2); orr.scale.setScalar(phone ? .8 : 1.12); orr.updateMatrixWorld();
  sun.getWorldPosition(sunW);
  PL.forEach(p => { p.ang += dt * (X.calm ? .05 : .5) * (.74 / p.a) ** 1.5; p.m.position.set(Math.cos(p.ang) * p.a, 0, Math.sin(p.ang) * p.a); p.m.rotation.y += dt * .6; p.hi += ((p === N.sel ? 1 : 0) - p.hi) * Math.min(1, dt * 5); p.m.material.uniforms.hi.value = p.hi; p.m.scale.setScalar(1 + p.hi * .3);
    p.m.getWorldPosition(v3); p.lab.position.copy(v3); p.lab.position.y -= (p.r * orr.scale.x + .2); const ls = orr.scale.x * (phone ? 1.35 : 1.15); p.lab.scale.set(1.05 * ls, .339 * ls, 1); });
  const ma = t * (X.calm ? .4 : 1.7); tiny.position.set(eq.m.position.x + Math.cos(ma) * .34, Math.sin(ma) * .12, eq.m.position.z + Math.sin(ma) * .34);
  sh1.material.uniforms.k.value = 1.05 + .1 * Math.sin(t * 2);
};
const t3 = w3.tick; w3.tick = (dt, t) => { t3(dt, t); orrTick(dt, t); };
const planetAt = (x, y) => { tiny.getWorldPosition(v3); const [tx, ty, tz] = scr(v3); eq.m.getWorldPosition(v3); const [ex, ey] = scr(v3), dt = Math.hypot(tx - x, ty - y); if (tz <= 1 && dt < 20 && dt < Math.hypot(ex - x, ey - y)) return 'egg'; let best = null, bd = 1e9; for (const p of PL) { p.m.getWorldPosition(v3); const [a, b, z] = scr(v3); if (z > 1) continue; const d = Math.hypot(a - x, b - y); if (d < Math.max(26, pxR(v3, p.r * orr.scale.x) * 1.7) && d < bd) { bd = d; best = p; } } if (best) return best; sun.getWorldPosition(v3); return near(x, y, v3, Math.max(26, pxR(v3, .3 * orr.scale.x))) ? 'sun' : null; };
let sunN = 0;
const tapPlanet = k => {
  if (k === 'egg') { N.keep.egg = 1; N.save(); tiny.material.color.set('#ffd479'); tinyH.material.uniforms.k.value = .9; tiny.getWorldPosition(v3); sparkle(v3, 30, .6, GOLD, .06); X.sound.bell(8); N.card?.({ egg: 1 }); return; }
  if (k === 'sun') { sunN++; sun.getWorldPosition(v3); sparkle(v3, 26, .7, GOLD, .07); X.sound.bell(5); N.card?.({ sun: 1, n: sunN, seen: seen.size }); return; }
  X.did?.('planet'); N.sel = k; seen.add(k.id); N.keep.seenP = [...seen]; N.save(); if (!k.seen) { k.seen = true; k.tex.redraw(); } k.m.getWorldPosition(v3); sparkle(v3, 28, .6, [k.c1 === '#7fa6ff' ? 1 : 2.6, 1.8, 2.4], .07); X.sound.bell(2 + PL.indexOf(k) * 1.5 | 0); N.card?.({ p: k, seen: seen.size });
};

// ==================== 窗边：水晶球底座上的铜牌 ====================
const plateTex = ctex(512, 128, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#f6d9a0'); gr.addColorStop(.5, '#d9a45c'); gr.addColorStop(1, '#a8743a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(90,50,20,.55)'; g.lineWidth = 4; g.strokeRect(10, 10, w - 20, h - 20);
  g.fillStyle = '#4a2410'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '84px "Great Vibes","Snell Roundhand",cursive'; g.fillText('Nina', w / 2, h / 2 + 6); g.font = '30px serif'; g.fillText('✦', w / 2 - 128, h / 2 + 4); g.fillText('✦', w / 2 + 128, h / 2 + 4); });
{ const len = .5 / .812, plate = new T.Mesh(new T.CylinderGeometry(.812, .806, .125, 24, 1, true, -len / 2, len), new T.MeshStandardMaterial({ map: plateTex, roughness: .32, metalness: .85, envMap: X.env, envMapIntensity: 1.3 })); plate.position.y = .435; w0.base.add(plate); }

// ==================== 窗边：桌上的牛顿摆 ====================
const cradle = new T.Group(), balls = [], CL = .27, CR = .044, TOPY = .45, ZS = .1, WOM = Math.sqrt(9.8 / CL); // 摆长 0.27，周期 T = 2π√(L/g) ≈ 1 秒
{
  const b = new Bag(), m = new Bag(), G = X.C.GOLD;
  b.add(box(.66, .05, .30), '#2a1220', 0, .025, 0).add(box(.62, .018, .26), '#3a1a2a', 0, .059, 0);
  for (const z of [-ZS, ZS]) { for (const x of [-.29, .29]) m.add(cyl(.009, .011, TOPY - .06, 10), G, x, (TOPY + .06) / 2, z).add(ball(.016, 10), G, x, .07, z); m.add(cyl(.009, .009, .58, 10), G, 0, TOPY, z, { rz: Math.PI / 2 }); for (const x of [-.29, .29]) m.add(ball(.014, 10), G, x, TOPY, z); }
  m.add(box(.67, .008, .008), G, 0, .05, .15).add(box(.67, .008, .008), G, 0, .05, -.15).add(box(.008, .008, .30), G, .33, .05, 0).add(box(.008, .008, .30), G, -.33, .05, 0);
  cradle.add(b.mesh(X.mat({ roughness: .22, metalness: .15, envMapIntensity: 1.1 })), m.mesh(X.mat({ roughness: .2, metalness: .95, envMapIntensity: 1.4 })));
  const steel = new T.MeshStandardMaterial({ color: 0xf4eaf2, roughness: .05, metalness: 1, envMap: X.env, envMapIntensity: 1.7 }), thread = new T.MeshBasicMaterial({ color: new T.Color(.55, .48, .56) }), Ls = Math.hypot(CL - CR, ZS);
  for (let i = 0; i < 5; i++) { const g = new T.Group(); g.position.set((i - 2) * (CR * 2 + .0015), TOPY, 0); const q = new T.Mesh(ball(CR, 28), steel); q.position.y = -CL; g.add(q);
    for (const z of [-ZS, ZS]) { const c = new T.Mesh(cyl(.0022, .0022, Ls, 4), thread); c.position.set(0, -(CL - CR) / 2, z / 2); c.rotation.x = Math.atan2(z, CL - CR); g.add(c); }
    cradle.add(g); balls.push(g); }
  const hit = new T.Mesh(box(.68, TOPY + .02, .32).translate(0, (TOPY + .02) / 2, 0), new T.MeshBasicMaterial()); hit.visible = false; cradle.add(hit); // 线之间的空隙也算点中
  w0.scene.add(cradle);
}
const CP = N._cp = { wide: [1.5, -.76, -.36, 1.25], tall: [-.98, 1.04, .45, .8] }; // x, z, 转角, 大小
let camp = .45, cph = 0, cs = 0, clicks = 0;
const cradleTick = dt => {
  const [cx, cz, cr, ck] = CP[X.aspect < .85 ? 'tall' : 'wide']; cradle.position.set(cx, 0, cz); cradle.rotation.y = cr; cradle.scale.setScalar(ck);
  if (X.calm) { balls.forEach(g => g.rotation.z = 0); return; }
  cph += dt * WOM; camp = Math.max(.2, camp * Math.exp(-dt * .1)); const s = Math.sin(cph), a = camp * s;
  balls[0].rotation.z = Math.min(0, a); balls[4].rotation.z = Math.max(0, a); for (let i = 1; i < 4; i++) balls[i].rotation.z = s * .004 * (i - 2);
  if (cs && Math.sign(s) !== Math.sign(cs) && clicks > 0) { clicks--; X.sound.soft(s > 0 ? 7 : 5); }
  cs = s;
};
let puff = 0; // 点一下杯子，热气一下子冒得浓一点
const t0 = w0.tick; w0.tick = (dt, t) => { t0(dt, t); cradleTick(dt, t); if (w0.mug) { puff = Math.max(0, puff - dt / 2.5); w0.mug.steam.material.uniforms.uK.value = 1 + puff * 1.6; } };

// ==================== 小镇：街尾的小天文台，望远镜对着月亮 ====================
const obs = new T.Group(), OBS = V(2.35, 0, -13.6), MOONC = w2.portal.c, DR = 1.08, DH = 1.75;
const toMoon = MOONC.clone().sub(V(OBS.x, DH + .25, OBS.z)), EL = Math.atan2(toMoon.y, Math.hypot(toMoon.x, toMoon.z));
{
  const b = new Bag(), m = new Bag(), lit = new Bag(), G = X.C.GOLD, WALL = '#cdbfd9', TRIM = '#5b3a66';
  b.add(cyl(DR + .14, DR + .2, .22, 40), '#4a2f58', 0, .11, 0).add(cyl(DR, DR, DH - .22, 40), WALL, 0, .22 + (DH - .22) / 2, 0).add(cyl(DR + .07, DR + .07, .12, 40), TRIM, 0, DH, 0);
  b.add(box(.62, 1.0, .14), '#8d1433', 0, .76, -DR + .02).add(box(.74, .09, .2), TRIM, 0, 1.3, -DR + .02).add(tor(.15, .045, 18), '#2f5b4c', 0, .9, -DR - .07).add(ball(.04, 8), '#c4204e', 0, 1.06, -DR - .09); // 门和花环
  for (const a of [-.95, .95]) b.add(cyl(.17, .17, .1, 16), TRIM, Math.sin(a) * DR, 1.25, -Math.cos(a) * DR, { rx: Math.PI / 2, rz: a }), lit.add(cyl(.13, .13, .11, 16), '#fff', Math.sin(a) * (DR + .005), 1.25, -Math.cos(a) * (DR + .005), { rx: Math.PI / 2, rz: a });
  lit.add(box(.36, .2, .05), '#fff', 0, 1.12, -DR - .055);
  for (let i = 0; i < 2; i++) b.add(box(.86 - i * .14, .12, .3), '#e9dff0', 0, .06 + i * .12, -DR - .3 + i * .1); // 门前积雪台阶
  const dome = (r, t0, t1) => new T.SphereGeometry(r, 40, 16, Math.PI * 1.5 + .2, Math.PI * 2 - .4, t0, t1); // 开缝朝着看的人
  m.add(dome(DR + .04, 0, Math.PI / 2), '#b9b0d4', 0, DH + .06, 0).add(dome(DR + .07, 0, .62), '#f1e6f7', 0, DH + .06, 0);
  obs.add(b.mesh(X.mat({ roughness: .62, envMapIntensity: .55 })), m.mesh(X.mat({ side: T.DoubleSide, roughness: .3, metalness: .55, envMapIntensity: 1.1 })), lit.mesh(X.win));
  // 圆顶开缝里伸出的黄铜望远镜
  const tube = new T.Group(), tb = new Bag(), L = 1.9; tb.add(cyl(.1, .13, L, 20), '#c99a55', 0, 0, 0).add(cyl(.145, .145, .16, 20), G, 0, L / 2 - .06, 0).add(cyl(.13, .13, .05, 20), '#1a1024', 0, L / 2 + .02, 0).add(tor(.115, .022, 20), G, 0, .2, 0, { rx: Math.PI / 2 }).add(tor(.125, .022, 20), G, 0, -.45, 0, { rx: Math.PI / 2 }).add(cyl(.045, .06, .3, 12), '#3a2a40', 0, -L / 2 - .12, 0).add(cyl(.035, .035, .5, 8), G, .17, .25, 0);
  const tm = tb.mesh(X.mat({ roughness: .24, metalness: .9, envMapIntensity: 1.4 })); tm.position.y = .55; tube.add(tm); tube.position.y = DH + .3; obs.add(tube); obs.tube = tube;
  const inner = new T.Mesh(new T.SphereGeometry(DR - .02, 32, 10, 0, Math.PI * 2, 0, Math.PI / 2), new T.MeshBasicMaterial({ color: 0x140a1e, side: T.BackSide })); inner.position.y = DH + .06; inner.raycast = () => {}; obs.add(inner);
  const glowIn = halo('#ffc890', 1.5, .5); glowIn.position.y = DH + .45; obs.add(glowIn);
  const lens = halo('#ffe2a8', .9, .55); lens.position.set(0, L / 2 + .06, 0); tm.add(lens);
  const door = halo('#ffb070', 1.6, .55); door.position.set(0, 1.0, -DR - .25); obs.add(door);
  const p = [], c = []; for (let i = 0; i < 36; i++) { const a = i / 36 * 6.283; p.push(Math.cos(a) * (DR + .1), DH + .02, Math.sin(a) * (DR + .1)); c.push(...(i % 4 ? [1.8, 1.0, .42] : [1.8, .5, .7])); } obs.add(X.bulbs(p, c, .34));
  obs.position.copy(OBS); obs.rotation.y = Math.atan2(toMoon.x, toMoon.z); w2.scene.add(obs);
  // 镜筒的方向：在“镜头—镜筒—月亮”这个平面里，从开缝探出来，画面上正好指向月亮
  const piv = V(OBS.x, DH + .3, OBS.z), um = MOONC.clone().sub(piv).normalize(), uc = V(0, 2.15, 15.6).sub(piv).normalize(), d = um.addScaledVector(uc, 1.2).normalize().applyAxisAngle(V(0, 1, 0), -obs.rotation.y);
  tube.quaternion.setFromUnitVectors(V(0, 1, 0), d);
}
// 点一下：一道很淡的光从镜筒一直连到月亮
const beamU = { k: { value: 0 }, uTime: X.U.uTime }, tip = V(), beam = new T.Mesh(new T.CylinderGeometry(1.1, .07, 1, 20, 1, true).translate(0, .5, 0), new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, uniforms: beamU,
  vertexShader: 'varying float f,y;void main(){y=uv.y;vec4 m=modelViewMatrix*vec4(position,1.);f=abs(dot(normalize(normalMatrix*normal),normalize(-m.xyz)));gl_Position=projectionMatrix*m;}',
  fragmentShader: 'varying float f,y;uniform float k,uTime;void main(){float a=f*f*(.35+.65*smoothstep(0.,.08,y))*(1.-.45*y)*(.8+.2*sin(y*60.-uTime*6.));gl_FragColor=vec4(vec3(1.,.82,.55)*a*k*1.1,1.);}' }));
beam.frustumCulled = false; beam.renderOrder = 6; beam.raycast = () => {}; beam.visible = false; w2.scene.add(beam);
const obsTick = (dt, t) => {
  const tb = obs.tube; tb.rotation.z = Math.sin(t * .3) * .012; const k = beamU.k.value = Math.max(0, beamU.k.value - dt * .22); beam.visible = k > .001;
  if (beam.visible) { tb.children[0].children[0].getWorldPosition(tip); const d = MOONC.clone().sub(tip), L = d.length(); beam.position.copy(tip); beam.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); beam.scale.set(1, L, 1); }
};
const t2 = w2.tick; w2.tick = (dt, t) => { t2(dt, t); obsTick(dt, t); };
{ const r0 = w2.release; let n = 0, last = 0; w2.release = p => { r0(p); const now = performance.now(); if (now - last > 300) n++; last = now; if (n === 3 && !N.keep.lampTip) { N.keep.lampTip = 1; N.save(); setTimeout(() => X.toast('天灯为什么会飞：里面的空气被烤热、变轻，周围冷空气的浮力把它托了上去'), 700); } }; } // 第三盏天灯时讲一句浮力
N._obs = obs;

// ==================== 月亮：雪人旁边的小黑板 ====================
const board = new T.Group();
{
  const W = .66, Hh = .46, tex = ctex(512, 356, (g, w, h) => {
    g.fillStyle = '#1d2a25'; g.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(220,235,225,${Math.random() * .035})`; g.fillRect(Math.random() * w, Math.random() * h, 2 + Math.random() * 30, 1 + Math.random() * 3); } // 没擦干净的粉笔灰
    const chalk = (f, a = .9) => { g.save(); g.globalAlpha = a; g.strokeStyle = g.fillStyle = '#f3f0e6'; g.lineCap = g.lineJoin = 'round'; f(); g.restore(); };
    chalk(() => { g.font = 'italic 600 64px "Cormorant Garamond",Georgia,serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('F = G', w / 2 - 70, 92); g.font = 'italic 600 46px "Cormorant Garamond",Georgia,serif'; g.fillText('m₁ m₂', w / 2 + 70, 66); g.lineWidth = 4; g.beginPath(); g.moveTo(w / 2 + 18, 96); g.lineTo(w / 2 + 124, 94); g.stroke(); g.fillText('r²', w / 2 + 70, 126); });
    chalk(() => { g.lineWidth = 3.5; const y = 250; g.beginPath(); g.arc(120, y, 24, 0, 6.283); g.stroke(); g.beginPath(); g.arc(392, y, 15, 0, 6.283); g.stroke(); g.font = 'italic 600 34px "Cormorant Garamond",Georgia,serif'; g.textAlign = 'center'; g.fillText('m₁', 120, y + 58); g.fillText('m₂', 392, y + 52);
      for (const [a, b] of [[152, 222], [370, 290]]) { g.beginPath(); g.moveTo(a, y); g.lineTo(b, y); g.stroke(); const d = Math.sign(b - a); g.beginPath(); g.moveTo(b, y); g.lineTo(b - d * 14, y - 9); g.moveTo(b, y); g.lineTo(b - d * 14, y + 9); g.stroke(); }
      g.beginPath(); const hx = 256, hy = y - 6, r = 15; g.moveTo(hx, hy + r * .95); g.bezierCurveTo(hx - r * 1.5, hy - r * .1, hx - r * .6, hy - r * 1.2, hx, hy - r * .35); g.bezierCurveTo(hx + r * .6, hy - r * 1.2, hx + r * 1.5, hy - r * .1, hx, hy + r * .95); g.fillStyle = '#f7b6c4'; g.fill(); }, .85);
  });
  const wood = X.mat({ roughness: .7, envMapIntensity: .4 }), b = new Bag(), WD = '#6b3f2e';
  for (const k of [-1, 1]) b.add(cyl(.016, .02, 1.02, 8), WD, k * .26, .5, .04, { rz: k * .12, rx: -.12 });
  b.add(cyl(.016, .02, 1.02, 8), WD, 0, .48, -.2, { rx: .32 }).add(box(W + .08, .035, .07), WD, 0, .27, .08, { rx: -.12 }).add(box(W + .06, .035, .03), WD, 0, .52 + Hh / 2 + .02, .03, { rx: -.12 }).add(box(W + .06, .035, .03), WD, 0, .52 - Hh / 2 - .02, .11, { rx: -.12 });
  for (const k of [-1, 1]) b.add(box(.035, Hh + .07, .03), WD, k * (W / 2 + .02), .52, .07, { rx: -.12 });
  b.add(box(W + .12, .045, .1), '#f1e6f7', 0, .52 + Hh / 2 + .05, .02, { rx: -.12 }); // 板子上的一点积雪
  b.add(box(.07, .018, .018), '#f3f0e6', -.12, .3, .1).add(box(.05, .018, .018), '#f7b6c4', .05, .3, .1); // 粉笔
  const face = new T.Mesh(new T.PlaneGeometry(W, Hh), new T.MeshStandardMaterial({ map: tex, roughness: .92, envMap: X.env, envMapIntensity: .25, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: .16 }));
  face.position.set(0, .52, .088); face.rotation.x = -.12; board.add(b.mesh(wood), face);
  board.position.set(2.32, w3.H(2.32, .62) - .02, .62); board.rotation.y = -.32; board.scale.setScalar(1.15); w3.scene.add(board);
}
N._board = board;

// ---------- 交给 main.js 的点按 ----------
N.tap = (cur, x, y) => {
  if (cur === 1) {
    const o = giftAt(x, y); if (o) { openGift(o); return true; }
    if (near(x, y, STAR, Math.max(30, pxR(STAR, .5)))) { if (N.keep.finale) { finale(); X.toast('再下一场流星雨'); } else { const n = GIFTS.filter(o => !o.open).length; sparkle(STAR, 24, .5, GOLD, .07); X.sound.soft(6); X.toast(`树下还有 ${n} 份礼物没拆。全拆开以后，抬头看看`); } return true; }
    for (const [i, g] of wishes.entries()) if (g.visible && near(x, y, g.position, 30)) { sparkle(g.position, 20, .5, i === 1 ? ROSE : GOLD, .06); X.sound.bell(4 + i * 2); X.toast(`愿望${WNUM[i]}：${g.text}`); return true; }
    if (near(x, y, FAWN, Math.max(40, pxR(FAWN, .7)))) { hop = 1; sparkle(FAWN.clone().setY(1.1), 16, .5, ROSE, .07); if (N.keep.pet?.name) { N.keep.pet.mood = Math.min(5, (N.keep.pet.mood || 3) + 1); N.save(); X.sound.bell(6); X.toast(`${N.keep.pet.name} 蹭了蹭你的手心`); } else { X.sound.soft(3); X.toast('这只小鹿还没有名字。树下那份紫色的礼物里，有它的领养证'); } return true; }
    const g = tagAt(x, y); if (g) { g.card.getWorldPosition(v3); sparkle(v3, 14, .4, GOLD, .05); X.sound.soft(5); X.toast(g.f + '　' + g.raw); return true; }
    return false;
  }
  if (cur === 3) { const k = planetAt(x, y); if (k) { tapPlanet(k); return true; } if (X.hit3?.(x, y, board)) { board.getWorldPosition(v3); v3.y += .6; sparkle(v3, 24, .5, PEARL, .06); X.sound.soft(4); X.toast('万有引力：任何两样东西都在互相吸引，靠得越近，引力越大'); return true; } return false; }
  if (cur === 2 && X.hit3?.(x, y, obs)) { beamU.k.value = 1; obs.tube.children[0].children[0].getWorldPosition(v3); sparkle(v3, 30, .7, GOLD, .12); X.sound.bell(7); X.did?.('scope'); X.toast('小镇天文台：望远镜正对着月亮。1609 年，伽利略第一次用望远镜看清了月亮上的环形山'); return true; }
  if (cur === 0 && w0.mug && X.hit3?.(x, y, w0.mug.children[0])) { puff = 1; X.sound.soft(2); X.toast('热可可：牛顿冷却定律——杯子越烫，凉得越快。所以趁热喝'); return true; }
  if (cur === 0 && X.hit3?.(x, y, cradle)) { camp = .62; cph = -Math.PI / 2; cs = -1; clicks = 6; X.sound.soft(5); X.toast('牛顿摆：撞过去一颗球，另一头就飞出一颗。动量守恒，能量也守恒'); return true; }
  if (cur === 0 && X.hit3?.(x, y, w0.gift)) { sparkle(w0.gift.position.clone().setY(.5), 40, .8, ROSE, .06); X.sound.jingle(); X.toast('给 Nina 的礼物都放在雪原那棵大树下了'); setTimeout(() => X.visit?.(1), 1500); return true; }
  return false;
};
N._giftAt = giftAt; N._cradle = cradle; N.hover = (cur, x, y) => cur === 1 ? !!(giftAt(x, y) || near(x, y, FAWN, 40) || tagAt(x, y)) : cur === 3 ? !!(planetAt(x, y) || X.hit3?.(x, y, board)) : cur === 0 ? !!(X.hit3?.(x, y, cradle) || (w0.mug && X.hit3?.(x, y, w0.mug.children[0]))) : cur === 2 ? !!X.hit3?.(x, y, obs) : false;
N.sync = () => { fawnSync(); if (N.keep.wishes && !wishes[0].visible) N.hangWishes(false); };
N.sync();
}
