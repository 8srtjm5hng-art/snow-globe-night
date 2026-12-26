// 交互：在四个首尾相接的世界里穿行，每个世界有自己的手势
{
const T = THREE, { U, rnd: R, clamp, smooth, V, worlds, w0, w1, w2, w3 } = X, $ = id => document.getElementById(id), stage = $('stage'), ease = (dt, r) => 1 - Math.exp(-dt * r);
const store = { get(k) { try { return localStorage.getItem('globe.' + k); } catch { return null; } }, set(k, v) { try { localStorage.setItem('globe.' + k, v); } catch {} } };
const ROSE = [2.6, .62, 1.0], GOLD = [2.9, 1.55, .60], PEARL = [2.0, 1.6, 1.8], mod = i => ((i % 4) + 4) % 4;

// ---------- 旅程：pos 的整数部分是所在的世界，小数部分是朝球门走了多远 ----------
let way = 1, pos = 0, posT = 0, trip = null, cur = 0, f = 0, idle = 0, px = 0, py = 0, still = 0; const W = () => worlds[cur];
const LIM = [.34, 1e9, .30, .42];
const go = to => { if (trip && trip.b === to) return; if (X.calm) { document.body.classList.add('veil'); setTimeout(() => { pos = posT = to; trip = null; document.body.classList.remove('veil'); }, 260); return; } const n = Math.abs(to - pos); if (n < .001) return; X.sound.dive(Math.sign(to - pos)); trip = { a: pos, b: to, t: 0, d: 1.1 + 3.4 * n ** .82 }; };
const inward = () => { did('in'); go(Math.floor((trip ? trip.b : pos) + 1.001)); }, outward = () => { did('out'); go(Math.ceil((trip ? trip.b : pos) - 1.001)); };
const visit = k => { const p = Math.round(trip ? trip.b : pos), d = mod(k - p); if (d || Math.abs(pos - p) > .01) { go(p + d); did('in'); } };
const enter = i => { cur = i; X.clearPool(); X.emitScene?.remove(X.pool); X.emitScene = W().scene; W().scene.add(X.pool); const w = W(); w.yaw = Math.atan2(Math.sin(w.yaw), Math.cos(w.yaw)); X.sound.at(i); document.body.dataset.world = w.id; meteors.length = 0; $('hint').classList.remove('in'); tellHint(); };
const travel = dt => {
  if (trip) { trip.t += dt / trip.d; const u = Math.min(1, trip.t), s = u * u * u * (u * (u * 6 - 15) + 10); pos = posT = trip.a + (trip.b - trip.a) * s; if (u >= 1) { pos = posT = trip.b; trip = null; } }
  else { pos += (posT - pos) * ease(dt, 5); still += dt; const q = posT - Math.floor(posT); if (still > .9 && q > .001 && q < .999) { if (way > 0 ? q > .55 : 1 - q < .12) go(Math.ceil(posT)); else if (way < 0) go(Math.floor(posT)); } if (Math.abs(pos - posT) < 1e-4) pos = posT; }
  const n = Math.floor(pos + 1e-6); f = Math.max(0, pos - n); if (mod(n) !== cur) enter(mod(n));
};
// 界面压在画面下方，所以把构图中心往上抬一点；越往球门里走，抬得越少
const lift = () => (dock.offsetHeight + 12) * .42 * X.H / innerHeight;
{ const plan = X.proj; X.proj = L => { if (!L.up) { const root = L === X.levels0; L.cy += lift() * (root ? 1 - smooth(0, .8, f) : L.s / X.S0); L.up = 1; } plan(L); }; }

// ---------- 取点 ----------
const ray = new T.Raycaster(), nd = new T.Vector2(), v3 = V(), pl = new T.Plane(), right = V(), upv = V(), fwd = V();
const aim = (x, y) => { nd.set(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2); ray.setFromCamera(nd, X.cam); return ray; };
const toScreen = p => { v3.copy(p).project(X.cam); return [(v3.x + 1) / 2 * innerWidth, (1 - v3.y) / 2 * innerHeight, v3.z]; };
const facing = (x, y, at, out = V()) => { pl.setFromNormalAndCoplanarPoint(v3.copy(fwd).negate(), at); return aim(x, y).ray.intersectPlane(pl, out) || out.copy(at); };
const MID = [V(0, 1.42, 1.2), V(0, 3, 2.7), V(0, 5, -3), V(0, 3.4, 1.5)];
const at = (x, y, out) => facing(x, y, MID[cur], out);
const gate = (x, y, pad = 0) => { const d = X.levels?.[0].d; if (!d) return false; if (cur === 1 && fwd.x * W().portal.c.x + fwd.z * W().portal.c.z > -.6) return false; const k = X.W / innerWidth, R0 = d.R / k; return Math.hypot(x - d.x / k, y - (innerHeight - d.y / k)) < Math.max(R0, 24) + pad; };
const hitObj = (x, y, o) => aim(x, y).intersectObject(o, true)[0];
X.hit3 = hitObj; X.scr = toScreen; X.visit = visit;

// ---------- 效果 ----------
const sparkle = (p, n, sp, c = GOLD, size = .13) => { for (let i = 0; i < n; i++) { const a = R() * 6.283, b = Math.acos(2 * R() - 1), s = sp * (.35 + R()); X.emit(p.x, p.y, p.z, Math.sin(b) * Math.cos(a) * s, Math.cos(b) * s + sp * .3, Math.sin(b) * Math.sin(a) * s, c, size * (.6 + R() * .7), .8 + R() * .9, sp, 2.2); } };
const HEART = a => { const s = Math.sin(a); return [16 * s * s * s / 16, (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a) + 2) / 16]; };
const burst = (p, pw) => { X.flash.value = Math.max(X.flash.value, .08 * pw); X.sound.jingle(); const N = X.small ? 150 : 230; for (let k = 0; k < 2; k++) for (let i = 0; i < N; i++) { const [hx, hy] = HEART(i / N * 6.283), m = (k ? 3.1 : 5.0) * pw * (1 + (R() - .5) * .07); X.emit(p.x, p.y, p.z, (right.x * hx + upv.x * hy) * m, upv.y * hy * m + .35, (right.z * hx + upv.z * hy) * m, k ? GOLD : R() < .25 ? PEARL : ROSE, .15 * (.7 + R() * .6), 1.7 + R() * 1.3, .40, 2.1); } };
const meteors = [], meteor = X.meteor = n => { for (let i = 0; i < n; i++) meteors.push({ w: i * .25 + R() * .1, x: 2 + R() * 11, y: 8 + R() * 4, l: 1, s: 15 + R() * 7 }); };
const meteorTick = dt => { for (let i = meteors.length - 1; i >= 0; i--) { const m = meteors[i]; if ((m.w -= dt) > 0) continue; const n = Math.max(4, Math.ceil(m.s * dt / .07)); for (let k = 0; k < n; k++) { const d = m.s * dt / n; m.x -= d * .88; m.y -= d * .40; X.emit(m.x, m.y, -12, 0, 0, 0, [1.5, 1.1, 1.3], .42, .30 + R() * .35, 0, 1); } if ((m.l -= dt * .85) < 0) meteors.splice(i, 1); } };

// ---------- 每个世界自己的动作 ----------
let shook = 0, tune = 0, later = []; const after = (s, run) => later.push([s, run, cur]);
const stirGlobe = k => { w0.stir(k * 3 * (R() < .5 ? -1 : 1), k); w1.snow.u.storm.value = Math.max(w1.snow.u.storm.value, 1.3 * k); };
const shake = () => { if (shook > 0) return; shook = 1.3; if (cur === 0) { stirGlobe(1); w1.kick(2, .6); X.sound.jingle(); did('shake'); } else if (cur === 1) { w1.shake(); X.sound.jingle(); did('shake1'); } else if (cur === 2) { w2.snow.u.storm.value = 1.2; X.sound.jingle(); } else { meteor(8); X.sound.bell(8); w3.snow.u.storm.value = .8; } };
const ring = o => { o.f = 1; o.v += (R() < .5 ? -1 : 1) * (5 + R() * 5); sparkle(o.now, 22, 1, [2.8, 1.5, .8], .09); X.sound.bell(Math.round(clamp((o.p.y - 1) / 5, 0, 1) * 8)); did('bell'); };
const pickOrn = (x, y, pad) => { let b = null, bd = 1e9; for (const o of w1.tree.orn) { if (o.now.x * fwd.x + o.now.z * fwd.z > -.12) continue; const [a, c, z] = toScreen(o.now); if (z > 1) continue; const d = Math.hypot(a - x, c - y), r = o.r * X.levels[0].s * innerHeight / X.H / X.cam.position.distanceTo(o.now) + pad; if (d < r && d < bd) { bd = d; b = o; } } return b; };
const lantern = (x, y, quiet) => { const p = facing(x, y, V(0, 3, -1 - R() * 5)); p.y = Math.max(.9, p.y); w2.release(p); sparkle(p, 10, .5, GOLD, .10); if (!quiet) X.sound.bell(tune++ * 2); did('lantern'); };
const star = (x, y, start, gap) => { if (w3.star(aim(x, y).ray, start, gap)) { X.sound.soft(Math.floor((1 - y / innerHeight) * 9)); if (!start) did('star'); return true; } };
const heart = (x, y, pw = 1) => {
  did('hold'); if (cur === 0) { w0.fogUp(); w0.heart(); X.sound.bell(4); return; } if (cur === 1) return burst(at(x, y), .6 + pw * .5);
  const S = Math.min(innerWidth, innerHeight) * (.17 + .07 * pw), n = cur === 2 ? 26 : 22; x = clamp(x, S * 1.1, innerWidth - S * 1.1); y = clamp(y, S * 1.2, innerHeight - S);
  if (cur === 2) { w2.ln.love = 11; for (let i = 0; i < n; i++) { const [hx, hy] = HEART(i / n * 6.283), p = facing(x + hx * S, y - hy * S, V(0, 3, -4)); after(.4 + i * .06, () => { w2.ln.add_(p, .20, .44, 1); X.sound.soft(i); }); } return; }
  for (let i = 0; i <= n; i++) { const [hx, hy] = HEART(i / n * 6.283), X1 = x + hx * S, Y1 = y - hy * S; after(i * .045, () => star(X1, Y1, i === 0, .42)); }
};
const candle = () => { w0.lit = w0.lit > .5 ? 0 : 1; if (w0.lit) for (const m of w0.flames) sparkle(m.position, 8, .3, GOLD, .05); X.sound.soft(w0.lit ? 5 : 1); };
const tap = (x, y) => {
  if (gate(x, y)) return inward();
  if (X.nina?.tap(cur, x, y)) return;
  if (cur === 0) { if (hitObj(x, y, w0.key)) return music(); if (w0.flames.some(m => { const [a, b] = toScreen(m.position); return Math.hypot(a - x, b - y) < 46; })) return candle(); if (hitObj(x, y, w0.base)) return music(); if (hitObj(x, y, w0.gift)) { sparkle(w0.gift.position.clone().setY(.5), 40, .8, ROSE, .06); X.sound.jingle(); return; } const h = hitObj(x, y, w0.pane); if (h) { w0.wipe(h.point, true); w0.lift(); } return; }
  if (cur === 1) { const o = pickOrn(x, y, 12); if (o) return ring(o); const p = at(x, y); if (Math.abs(p.dot(right)) < 2.5 && p.y < 6.7) { w1.pulse(p.y); sparkle(p, 10, .8); X.sound.bell(Math.floor(clamp(p.y / 6.6, 0, .99) * 9)); } else { sparkle(p, 14, .9, PEARL, .10); X.sound.soft(6); } return; }
  if (cur === 2) return lantern(x, y);
  if (hitObj(x, y, w3.snowmen)) { w3.snowmen.hop = 1; X.sound.jingle(); sparkle(w3.snowmen.position.clone().setY(1.5), 24, .8, PEARL, .09); return; }
  for (const [i, s] of w3.hang.entries()) { const [a, b] = toScreen(s.position); if (Math.hypot(a - x, b - y) < 34) { sparkle(s.position, 26, 1, GOLD, .10); X.sound.bell(3 + i); return; } }
  star(x, y, false); meteor(1);
};

// ---------- 触屏与鼠标 ----------
const pts = new Map(); let grab = '', hold = null, charge = 0, moved = 0, t0 = 0, turns = [], dir = 0, pinch = 0, timer, lastX = 0;
const sky = (x, y) => { aim(x, y); const d = ray.ray.direction, o = ray.ray.origin; for (let t = 2; t < 26; t += .5) { const a = o.x + d.x * t, b = o.y + d.y * t, c = o.z + d.z * t; if (Math.hypot(a, c) < 16 && b < w3.H(a, c)) return false; } return true; };
const pick = (x, y) => { if (cur === 0) { if (gate(x, y, 6) || hitObj(x, y, w0.base)) return 'globe'; return hitObj(x, y, w0.pane) ? 'pane' : 'turn'; } if (cur === 3 && !gate(x, y) && sky(x, y) && !hitObj(x, y, w3.snowmen)) return 'star'; return 'turn'; };
const release = fire => { clearTimeout(timer); if (hold && fire) heart(hold.x, hold.y, charge); hold = null; charge = 0; };
stage.addEventListener('pointerdown', e => {
  stage.setPointerCapture?.(e.pointerId); pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); idle = 0;
  if (pts.size === 1) { const x = lastX = e.clientX, y = e.clientY; moved = 0; t0 = performance.now(); turns = []; dir = 0; grab = trip ? '' : pick(x, y); (cur === 0 ? w1 : W()).yawV = 0; if (grab !== 'globe' && !trip) timer = setTimeout(() => { hold = { x, y }; charge = 0; }, 420); }
  else { release(false); w0.lift(); grab = ''; moved = 99; const [a, b] = [...pts.values()]; pinch = Math.hypot(a.x - b.x, a.y - b.y); }
});
stage.addEventListener('pointermove', e => {
  px = e.clientX / innerWidth * 2 - 1; py = e.clientY / innerHeight * 2 - 1; const p = pts.get(e.pointerId);
  if (!p) { if (e.pointerType === 'mouse' && !trip) { const x = e.clientX, y = e.clientY, o = cur === 1 ? pickOrn(x, y, 3) : null; stage.style.cursor = gate(x, y) ? 'zoom-in' : o || X.nina?.hover(cur, x, y) ? 'pointer' : (cur === 0 && pick(x, y) === 'pane') || cur === 3 && pick(x, y) === 'star' ? 'crosshair' : cur === 2 ? 'pointer' : 'grab'; if (o && !o.hov) { o.v += clamp(e.movementX * .5, -5, 5); o.f = Math.max(o.f, .16); o.hov = 1; setTimeout(() => o.hov = 0, 400); } } return; }
  const dx = e.clientX - p.x, dy = e.clientY - p.y, x0 = p.x, y0 = p.y; p.x = e.clientX; p.y = e.clientY; idle = 0;
  if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a.x - b.x, a.y - b.y); if (pinch && !trip) push(Math.log(d / pinch) / W().ratio * .85); pinch = d; return; }
  moved += Math.abs(dx) + Math.abs(dy); if (moved > 10 && !hold) clearTimeout(timer); if (hold) { hold.x = p.x; hold.y = p.y; return; } if (moved < 7 || !grab) return;
  if (grab === 'pane') { if (moved - Math.abs(dx) - Math.abs(dy) < 7) { const h = hitObj(x0, y0, w0.pane); h && w0.wipe(h.point, true); } const h = hitObj(p.x, p.y, w0.pane); if (h) { w0.wipe(h.point); if (moved > 90) did('wipe'); } else w0.lift(); return; }
  if (grab === 'star') { if (moved - Math.abs(dx) - Math.abs(dy) < 7) star(x0, y0, true); star(p.x, p.y); return; }
  spin(dx, dy, grab === 'globe'); if (moved > 70) did(grab === 'globe' ? 'globe' : 'turn');
  const s = Math.sign(dx), now = performance.now(); if (Math.abs(dx) > 3 && s !== dir) { dir = s; turns = turns.filter(t => now - t < 1000); turns.push(now); if (turns.length >= 5) { turns = []; shake(); } }
});
const spin = (dx, dy, globe) => { const k = 5.2 / Math.max(420, innerWidth), w = globe ? w1 : W(); w.yaw -= dx * k * (globe ? 1.5 : 1); w.yawV = clamp(X.mix(w.yawV, -dx * k * 60, .35), -2.2, 2.2); if (globe) w0.stir(dx * .035, Math.min(.12, Math.abs(dx) * .004)); w.pitch = clamp(w.pitch + dy * (globe ? .001 : .0022), -.06, cur === 1 && !globe ? .42 : .16); if (w === w1) w1.kick(dx * .006, 0); };
const push = d => { still = 0; way = Math.sign(d) || way; posT = clamp(posT + d, pos - .7, pos + .7); if (Math.abs(d) > .002) did(d > 0 ? 'in' : 'out'); };
const up = e => {
  const p = pts.get(e.pointerId); if (!p) return; pts.delete(e.pointerId); w0.lift(); if (pts.size) { pinch = 0; return; } const was = !!hold; grab = ''; release(e.type === 'pointerup');
  if (e.type !== 'pointerup' || was || moved > 8 || performance.now() - t0 > 450) return; if (trip) return; tap(p.x, p.y);
};
stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up); stage.addEventListener('contextmenu', e => e.preventDefault()); document.addEventListener('pointerleave', () => { px = py = 0; });
stage.addEventListener('wheel', e => { e.preventDefault(); if (!trip) push(-clamp(e.deltaY * (e.deltaMode ? 24 : 1), -90, 90) * .0011); }, { passive: false });
addEventListener('keydown', e => {
  if (document.querySelector('dialog[open]') || e.metaKey || e.ctrlKey || e.altKey) return; const k = e.key;
  if (k === 'ArrowUp') { e.preventDefault(); inward(); } else if (k === 'ArrowDown') { e.preventDefault(); outward(); } else if (k === 'ArrowLeft' || k === 'ArrowRight') { (cur === 0 ? w1 : W()).yawV += k === 'ArrowLeft' ? -.7 : .7; idle = 0; } else if (/^[1-4]$/.test(k)) visit(+k - 1);
  else if (k === ' ' && !/^(BUTTON|INPUT)$/.test(e.target.tagName)) { e.preventDefault(); heart(innerWidth * (cur === 2 ? .38 : .5), innerHeight * .34, 1); }
});

// ---------- 隔空手势接到同一套动作上 ----------
let wand = null, wandT = 0; X.act = { fist: inward, vee: outward, heart: () => heart(innerWidth * (cur === 2 ? .38 : .5), innerHeight * .34, 1), shake, spin: d => { if (!trip) spin(d * innerWidth * .5, 0, cur === 0); idle = 0; }, wand: (x, y) => { const n = !wand; wand ||= { x: x * innerWidth, y: y * innerHeight, hit: null }; wand.tx = x * innerWidth; wand.ty = y * innerHeight; if (n) wand.first = 1; }, wandOff: () => { if (wand) w0.lift(); wand = null; } };
X.onHands = on => { $('hand').setAttribute('aria-pressed', on); tellHint(); };
const wandTick = dt => {
  if (!wand || trip) return; const a = ease(dt, 14); wand.x += (wand.tx - wand.x) * a; wand.y += (wand.ty - wand.y) * a; const p = at(wand.x, wand.y); for (let i = 0; i < 3; i++) X.emit(p.x + (R() - .5) * .05, p.y + (R() - .5) * .05, p.z, (R() - .5) * .3, (R() - .5) * .3, 0, R() < .5 ? GOLD : ROSE, (cur ? .10 : .05) + R() * .05, .5 + R() * .5, .4, 1);
  if (cur === 0) { const h = !gate(wand.x, wand.y) && hitObj(wand.x, wand.y, w0.pane); if (h) w0.wipe(h.point, wand.first); else w0.lift(); } else if (cur === 1) { const o = pickOrn(wand.x, wand.y, 6); if (o && o !== wand.hit) ring(o); wand.hit = o; } else if (cur === 2) { if ((wandT -= dt) < 0) { wandT = .55; lantern(wand.x, wand.y); } } else star(wand.x, wand.y, wand.first); wand.first = 0;
};

// ---------- 提示 ----------
const touch = matchMedia('(pointer: coarse)').matches;
const HINT = { room: [['wipe', '玻璃上有雾，用手指划开，写字画画都行'], ['globe', '拨一拨水晶球，球里的雪会扬起来'], ['in', '点一下水晶球，走进去']], lake: [['gift', '树下有六份给 Nina 的礼物，点一份拆开'], ['bell', '点彩球听钟声，左右拖着绕树走一圈'], ['shake1', '快速来回晃，抖落满树的雪'], ['in2', '树上最大的那颗彩球里有灯火，点它进去']], town: [['lantern', '点一下夜空，放一盏天灯'], ['scope', '街尾有座小天文台，点它看看望远镜对着哪里'], ['hold', '长按再松手，天灯会排成一颗心'], ['in3', '月亮上好像有人，点它飞过去']], moon: [['planet', '夜空里五颗祝福星球绕着一颗星转，点一颗读它的祝福'], ['star', '在夜空里划一笔，连成你们的星座'], ['hop', '点一点两个雪人'], ['in4', '远处那颗小星球，点它回家']] };
const AIR = { room: '伸出食指在雾上写字，握拳走进水晶球', lake: '食指碰响彩球，挥手绕树转，握拳往里走', town: '食指一点放一盏天灯，握拳飞向月亮', moon: '食指划出星座，握拳飞回家，剪刀手往回退' };
let doneSet = new Set((store.get('done') || '').split(',').filter(Boolean)), hintT, toastT; const IN = ['in', 'in2', 'in3', 'in4'];
const tellHint = () => { clearTimeout(hintT); const id = W().id, h = HINT[id].find(h => !doneSet.has(h[0])), on = $('hand').getAttribute('aria-pressed') === 'true'; $('hint').textContent = on ? AIR[id] : h ? h[1] : ''; document.querySelectorAll('#worlds button').forEach((b, i) => b.setAttribute('aria-current', i === cur)); };
const did = X.did = k => { if (k === 'in') k = IN[cur]; if (doneSet.has(k)) return; doneSet.add(k); store.set('done', [...doneSet].join()); clearTimeout(hintT); hintT = setTimeout(tellHint, 1500); };
X.toast = s => { $('toast').textContent = s; $('say').classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => $('say').classList.remove('on'), 2600 + s.length * 110); };

// ---------- 控制条 ----------
let msg = '圣诞快乐'; const dock = $('dock'), write = $('write'), help = $('help'), field = $('msg');
const music = () => { const on = X.sound.toggle(); $('music').setAttribute('aria-pressed', on); w0.wind = on; };
const breathe = () => { w0.write(msg); w0.heart(); };
document.querySelectorAll('#worlds button').forEach((b, i) => b.onclick = () => visit(i)); $('music').onclick = music; $('hand').onclick = () => X.startHands(); $('camoff').onclick = () => X.stopHands();
$('pen').onclick = () => { field.value = msg; write.showModal(); field.select(); }; $('how').onclick = () => help.showModal();
for (const d of [write, help]) d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-close]')) d.close(); });
$('writeform').addEventListener('submit', e => { e.preventDefault(); const s = field.value.trim(); write.close(); if (!s) return; msg = s; store.set('msg', s); keep(); const p = Math.round(trip ? trip.b : pos), d = mod(p); if (d) go(d > 1 ? p + 4 - d : p - d); setTimeout(breathe, d ? 1600 : 0); });
const full = $('full'); if (!document.fullscreenEnabled) full.hidden = true; full.onclick = () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => { full.hidden = true; });
document.addEventListener('fullscreenchange', () => full.setAttribute('aria-pressed', !!document.fullscreenElement));
document.querySelectorAll('[data-hand]').forEach(n => n.innerHTML = X.handIcon(n.dataset.hand));
const noCam = () => { $('hand').hidden = true; $('camnote').textContent = '当前这个应用不开放摄像头。想玩隔空手势，请用电脑或手机浏览器打开这一页。'; };
if (!navigator.mediaDevices?.getUserMedia) noCam(); else (async () => { try { const p = await window.claude?.use?.('permissions'); if (p && await p.state('camera') === 'unavailable') noCam(); } catch {} })();
const keep = () => window.claude?.hot?.snapshot?.(() => ({ at: cur, msg, draft: write.open ? field.value : null }));
const back = d => { msg = d.msg || store.get('msg') || msg; if (d.at) { pos = posT = d.at; enter(d.at); } if (d.draft != null) { field.value = d.draft; write.showModal(); } keep(); };

// ---------- 主循环 ----------
let lastT = 0;
const frame = now => { requestAnimationFrame(frame); if (document.hidden) { lastT = now; return; } const raw = (now - lastT) / 1000; lastT = now; X.step(clamp(raw, .001, .05)); X.adapt(raw); };
X.step = dt => {
  const t = U.uTime.value += dt; idle += dt; travel(dt); X.par.x += ((touch ? Math.sin(t * .23) * .5 : px) - X.par.x) * ease(dt, 2); X.par.y += ((touch ? 0 : py) - X.par.y) * ease(dt, 2);
  worlds.forEach((w, i) => { const held = pts.size && (w === W() || (cur === 0 && w === w1)); if (!held) { w.yaw += w.yawV * dt; w.yawV *= Math.exp(-dt * 1.4); if (i === 1 && cur === 0 && !X.calm && !trip) w.yawV += (.10 - w.yawV) * dt * .4; else if (i === 1 && (cur !== 1 || idle > 7)) { w.yaw = Math.atan2(Math.sin(w.yaw), Math.cos(w.yaw)); w.yaw *= Math.exp(-dt * (cur === 1 ? .35 : 0)); } } const L = LIM[i]; if (Math.abs(w.yaw) > L) { w.yaw = clamp(w.yaw, -L, L); w.yawV = 0; } });
  shook -= dt; X.flash.value *= Math.exp(-dt * 4); const chain = [W(), worlds[mod(cur + 1)], worlds[mod(cur + 2)]];
  X.S0 = X.H / 2 / Math.tan(16 * Math.PI / 180); X.levelsAll.forEach(L => L.up = 0); X.plan(chain, f);
  const q = X.cam.quaternion; right.set(1, 0, 0).applyQuaternion(q); upv.set(0, 1, 0).applyQuaternion(q); fwd.set(0, 0, -1).applyQuaternion(q);
  X.levels.forEach(L => { if (L.on && L.w.tick) L.w.tick(dt, t); }); if (!X.levels[1].on && cur === 0) w1.tick(dt, t);
  if (hold) { charge = Math.min(1, charge + dt / 1.1); const p = at(hold.x, hold.y), s = cur ? 1 : .4; for (let i = 0; i < 5; i++) { const a = R() * 6.283, r = (.5 + R() * .9) * s, x = Math.cos(a) * r, y = Math.sin(a) * r; X.emit(p.x + right.x * x + upv.x * y, p.y + upv.y * y, p.z + right.z * x + upv.z * y, -right.x * x * 2.6, -upv.y * y * 2.6, -right.z * x * 2.6, i % 2 ? ROSE : GOLD, (.07 + charge * .07) * s, .42, 0, .6); } }
  wandTick(dt); later.forEach(l => l[0] -= dt); const due = later.filter(l => l[0] <= 0); later = later.filter(l => l[0] > 0); due.forEach(l => l[2] === cur && l[1]());
  if (cur === 3 && !X.calm && R() < dt * .10) meteor(1); meteorTick(dt); X.poolTick(dt); X.auroraTick(); X.draw();
};
X.debug = { go, visit, inward, outward, heart, shake, tap, breathe, pick, gate, toScreen, set: p => { pos = posT = p; trip = null; }, get pos() { return pos; }, get f() { return f; }, get cur() { return cur; } };

X.resize(); let wide = X.aspect >= .85; addEventListener('resize', () => { X.resize(); if (wide !== (wide = X.aspect >= .85)) breathe(); }); enter(0);
const hot = window.claude?.hot; hot?.ready ? hot.ready(d => back(d || {})) : back(hot?.data || {});
Promise.race([document.fonts?.load('60px "Ma Shan Zheng"', msg) ?? 0, new Promise(r => setTimeout(r, 3500))]).catch(() => {}).then(breathe);
stage.addEventListener('webglcontextlost', e => { e.preventDefault(); X.toast('画面中断了，刷新一下就会回来。'); });
document.body.classList.add('up'); requestAnimationFrame(t => { lastT = t; frame(t); });
}
