/* ---------- transition sounds, made in the browser (no AI quota): one per page turn, one per new angle ---------- */
let sfxBus = null, sfxNoise = null;
function sfxCues() {
  const P = pages(), out = [{ t: 0.12, k: "pop" }];
  P.forEach((p, i) => {
    if (i) {
      const kind = S.tpl === 30 ? "whip" : ["whip", "zoom", "slide", "spin"][(i - 1) % 4];
      if (kind === "zoom") out.push({ t: p.a - 0.34, k: "rise" }, { t: p.a, k: "boom" });
      else out.push({ t: p.a - 0.18, k: kind === "spin" ? "swish" : "whoosh" });
      out.push({ t: p.a + 0.34, k: "pop" });
    }
    const n = Math.max(1, Math.round((p.b - p.a) / 2.6));
    if (S.tpl !== 30) for (let j = 1; j < n; j++) out.push({ t: p.a + (j * (p.b - p.a)) / n, k: "thock" });
  });
  if (S.tpl === 32) return [{ t: 0.12, k: "pop" }, ...P.slice(1).map((p) => ({ t: p.a - 0.18, k: "whoosh" })), ...(S.sp.hand ? spTapTimes().map((t) => ({ t, k: "click" })) : [])].filter((c) => c.t >= 0 && c.t < S.dur);
  return out.filter((c) => c.t >= 0 && c.t < S.dur);
}
function sfxSynth(ac, out, at, k) {
  if (!sfxNoise || sfxNoise.sampleRate !== ac.sampleRate) {
    sfxNoise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const d = sfxNoise.getChannelData(0); let x = 1;
    for (let i = 0; i < d.length; i++) { x = (x * 16807) % 2147483647; d[i] = (x / 2147483647) * 2 - 1; }
  }
  const g = ac.createGain(); g.connect(out);
  const env = (peak, up, len) => { g.gain.setValueAtTime(0.0001, at); g.gain.linearRampToValueAtTime(peak, at + up); g.gain.exponentialRampToValueAtTime(0.0001, at + len); };
  const noise = (type, from, to, len, q) => { const s = ac.createBufferSource(), f = ac.createBiquadFilter(); s.buffer = sfxNoise; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(from, at); f.frequency.exponentialRampToValueAtTime(to, at + len); s.connect(f); f.connect(g); s.start(at, 0, len + 0.05); };
  const tone = (from, to, len) => { const o = ac.createOscillator(); o.frequency.setValueAtTime(from, at); o.frequency.exponentialRampToValueAtTime(to, at + len); o.connect(g); o.start(at); o.stop(at + len + 0.05); };
  if (k === "whoosh") { noise("bandpass", 350, 3600, 0.42, 0.9); env(0.42, 0.19, 0.42); }
  else if (k === "swish") { noise("bandpass", 4200, 700, 0.36, 1.6); env(0.36, 0.14, 0.36); }
  else if (k === "rise") { noise("highpass", 500, 5200, 0.36, 0.7); env(0.24, 0.32, 0.38); }
  else if (k === "boom") { tone(130, 46, 0.34); env(0.5, 0.008, 0.36); }
  else if (k === "click") { tone(2100, 900, 0.035); env(0.3, 0.002, 0.05); }
  else if (k === "pop") { tone(760, 330, 0.1); env(0.22, 0.006, 0.13); }
  else { tone(230, 90, 0.09); env(0.2, 0.004, 0.11); }
}
async function sfxMix(buf) {
  if (S.sfxOff) return buf;
  const ac = new OfflineAudioContext(Math.max(2, buf.numberOfChannels), buf.length, buf.sampleRate), src = ac.createBufferSource();
  src.buffer = buf; src.connect(ac.destination); src.start(0);
  for (const c of sfxCues()) sfxSynth(ac, ac.destination, c.t, c.k);
  return ac.startRendering();
}
function sfxLive(ac, start) { /* preview: the same sounds scheduled along the playback clock */
  sfxStop();
  if (S.sfxOff) return;
  sfxBus = ac.createGain(); sfxBus.connect(ac.destination);
  for (const c of sfxCues()) if (start + c.t >= ac.currentTime) sfxSynth(ac, sfxBus, start + c.t, c.k);
}
function sfxStop() { sfxBus?.disconnect(); sfxBus = null; }
