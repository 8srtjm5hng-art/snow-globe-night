// 八音盒：四音一组不断循环的钟声动机（Shchedryk，1916，公有领域），低音一层层往下走
{
  let ac, out, wet, on = false, next = 0, bar = 0, timer, place = 0;
  const hz = m => 440 * 2 ** ((m - 69) / 12), Q = .40;
  const boot = () => { if (ac) { ac.resume(); return true; } const A = window.AudioContext || window.webkitAudioContext; if (!A) return false; ac = new A(); out = ac.createGain(); out.gain.value = .5; out.connect(ac.createDynamicsCompressor()).connect(ac.destination); const n = ac.sampleRate * 3, b = ac.createBuffer(2, n, ac.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3; } const cv = ac.createConvolver(); cv.buffer = b; wet = ac.createGain(); wet.gain.value = .4; wet.connect(cv).connect(out); return true; };
  const tone = (m, t, v = .2, len = 2.2) => { for (const [k, a, d] of [[1, 1, 1], [2, .28, .6], [4.02, .16, .28], [6.8, .05, .12]]) { if (hz(m) * k > 16000) continue; const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = hz(m) * k; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * a, t + .004); g.gain.exponentialRampToValueAtTime(.0001, t + len * d); o.connect(g); g.connect(out); g.connect(wet); o.start(t); o.stop(t + len * d + .05); } };
  const pad = (m, t, len, v) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle'; o.frequency.value = hz(m); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + len * .4); g.gain.linearRampToValueAtTime(0, t + len); o.connect(g); g.connect(out); g.connect(wet); o.start(t); o.stop(t + len + .05); };
  const wind = (t, len, f, v) => { const n = ac.createBufferSource(), b = ac.createBuffer(1, ac.sampleRate * len, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.sin(i / d.length * Math.PI) ** 2; n.buffer = b; const w = ac.createBiquadFilter(); w.type = 'bandpass'; w.Q.value = .8; w.frequency.setValueAtTime(f * .5, t); w.frequency.exponentialRampToValueAtTime(f * 2, t + len); const g = ac.createGain(); g.gain.value = v; n.connect(w).connect(g); g.connect(out); g.connect(wet); n.start(t); };
  // 每小节：四音动机 + 低音 + 所在世界的声部
  const BASS = [55, 53, 51, 50, 48, 51, 50, 50], TOP = [0, 0, 0, 0, 3, 3, 0, 0];
  const plan = () => { while (on && next < ac.currentTime + .4) { const k = bar % 8, up = place === 3 ? 12 : 0, up2 = TOP[k], v = place === 3 ? .09 : .13; [[0, 82], [1, 81], [1.5, 82], [2, 79]].forEach(([b, m]) => tone(m + up2 + up - (place === 2 ? 0 : 0), next + b * Q + Math.random() * .006, v, 1.9)); tone(BASS[k], next, .10, 2.6); if (place >= 1) tone(BASS[k] + 12, next + Q, .045, 1.8), tone(BASS[k] + 19, next + 2 * Q, .040, 1.8); if (place >= 2 && bar % 2 === 0) pad(BASS[k] + 12, next, 6 * Q, .030), pad(BASS[k] + 19, next, 6 * Q, .022); if (place === 3 && k % 4 === 3) tone(98, next + 2.5 * Q, .05, 2.6); next += 3 * Q; bar++; } };
  const G = [67, 70, 72, 74, 77, 79, 82, 84, 86];
  X.sound = {
    toggle() { if (!boot()) return false; on = !on; clearInterval(timer); if (on) { bar = 0; next = ac.currentTime + .1; plan(); timer = setInterval(plan, 120); } return on; }, at(i) { place = i; },
    bell(i) { if (boot()) tone(G[i == null ? Math.floor(Math.random() * 9) : i % 9] + 12, ac.currentTime, .16, 2.4); }, soft(i) { if (boot()) tone(G[i % 9] + 12, ac.currentTime, .06, 1.6); },
    jingle() { if (!boot()) return; const t = ac.currentTime; for (let i = 0; i < 9; i++) tone(96 + [0, 3, 7, 10][Math.floor(Math.random() * 4)], t + i * .055 + Math.random() * .03, .045, .7); wind(t, .8, 3200, .08); },
    dive(d) { if (!ac) return; const t = ac.currentTime; wind(t, 2.4, d > 0 ? 700 : 420, .10); [0, 3, 5, 7].forEach((k, i) => tone(G[d > 0 ? k : 7 - k] + 12, t + .25 + i * .22, .05, 2.4)); }
  };
  document.addEventListener('visibilitychange', () => { if (ac) document.hidden ? ac.suspend() : ac.resume(); });
}
