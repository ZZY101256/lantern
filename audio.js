// 实时合成：风过花海、低沉的弦、稀疏的钢琴；点按是一声远处的琴
export function makeAudio() {
  let c, out, rev, wg, wf, rg2, rn, on = true, timer; const f = s => 220 * Math.pow(2, s / 12), SAD = [[-12, 3, 7, 10, 14], [-16, 0, 3, 8, 12], [-9, 2, 7, 10, 15], [-14, 2, 5, 10, 14]], JOY = [[-9, 3, 7, 10, 14], [-14, 2, 5, 10, 17], [-12, 3, 7, 10, 15], [-16, 0, 3, 8, 15]]; let CH = SAD;
  const nb = () => { const b = c.createBuffer(1, c.sampleRate * 5, c.sampleRate), d = b.getChannelData(0); let a = 0, q = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; a = .985 * a + w * .06; q = .6 * q + w * .4; d[i] = a * .8 + q * .12; } return b; }; let buf;
  const A = {
    start() {
      if (c) { c.resume(); return; } const AC = self.AudioContext || self.webkitAudioContext; if (!AC) return; c = new AC(); buf = nb(); out = c.createGain(); out.gain.value = 0; out.connect(c.destination); out.gain.linearRampToValueAtTime(on ? .9 : 0, c.currentTime + 5);
      rev = c.createConvolver(); const L = c.sampleRate * 5, b = c.createBuffer(2, L, c.sampleRate); for (let k = 0; k < 2; k++) { const d = b.getChannelData(k); let z = 0; for (let i = 0; i < L; i++) { z = z * .55 + (Math.random() * 2 - 1) * .45; d[i] = z * Math.pow(1 - i / L, 2.6) * 1.6; } } rev.buffer = b; const rg = c.createGain(); rg.gain.value = .55; rev.connect(rg); rg.connect(out);
      const n = c.createBufferSource(); n.buffer = buf; n.loop = true; wf = c.createBiquadFilter(); wf.type = 'lowpass'; wf.frequency.value = 500; wg = c.createGain(); wg.gain.value = .14; n.connect(wf); wf.connect(wg); wg.connect(out); n.start();
      const n2 = c.createBufferSource(); n2.buffer = buf; n2.loop = true; n2.playbackRate.value = 1.7; const hf = c.createBiquadFilter(); hf.type = 'bandpass'; hf.frequency.value = 3600; hf.Q.value = .5; rg2 = c.createGain(); rg2.gain.value = 0; n2.connect(hf); hf.connect(rg2); rg2.connect(out); n2.start();
      const n3 = c.createBufferSource(); n3.buffer = buf; n3.loop = true; n3.playbackRate.value = 1.3; const rf = c.createBiquadFilter(); rf.type = 'highpass'; rf.frequency.value = 1500; rn = c.createGain(); rn.gain.value = 0; n3.connect(rf); rf.connect(rn); rn.connect(out); n3.start();
      let k = 0; const loop = () => { const ch = CH[k++ % 4], t = c.currentTime; for (const s of ch.slice(0, 4)) for (const dt of [-4, 5]) { const o = c.createOscillator(), g = c.createGain(), l = c.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.value = f(s - 12); o.detune.value = dt; l.type = 'lowpass'; l.frequency.value = 420; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.012, t + 5); g.gain.linearRampToValueAtTime(0, t + 13); o.connect(l); l.connect(g); g.connect(out); g.connect(rev); o.start(t); o.stop(t + 13.2); }
        [0, 1.4, 3.1, 5.2, 7.6].forEach((d, i) => { if (Math.random() < .72) setTimeout(() => A.key(ch[(i * 2 + 1) % 5] + (i % 3 === 2 ? 12 : 0), .050 + Math.random() * .025), d * 1000 + Math.random() * 260); }); timer = setTimeout(loop, 10200); }; loop();
    },
    toggle() { on = !on; if (c) { out.gain.cancelScheduledValues(c.currentTime); out.gain.setTargetAtTime(on ? .9 : 0, c.currentTime, .2); } return on; },
    hold(h) { if (c) h ? c.suspend() : c.resume(); },
    key(s, v = .08) { if (!c) return; const t = c.currentTime, F = f(s); [[1, 1, 4.2], [2.001, .42, 2.6], [3.004, .16, 1.6], [4.01, .07, 1]].forEach(([k, a, d]) => { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = F * k; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * a, t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g); g.connect(out); g.connect(rev); o.start(t); o.stop(t + d); }); },
    rustle(v) { if (!c) return; const t = c.currentTime; rg2.gain.cancelScheduledValues(t); rg2.gain.setTargetAtTime(v, t, .03); rg2.gain.setTargetAtTime(0, t + .10, .28 + v); },
    mood(joy) { CH = joy ? JOY : SAD; },
    rain(g) { if (rn) rn.gain.setTargetAtTime(g * .42, c.currentTime, .8); },
    chord(L, v = .06, gap = .16) { L.forEach((s, i) => setTimeout(() => A.key(s, v), i * gap * 1000)); },
    wind(g) { if (wg) { wg.gain.setTargetAtTime(.09 + g * .20, c.currentTime, .5); wf.frequency.setTargetAtTime(320 + g * 620, c.currentTime, .5); } },
  }; return A;
}
