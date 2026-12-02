const $ = s => document.querySelector(s),
  rnd = n => (Math.random() * n) | 0,
  pick = a => a[rnd(a.length)];
const oil1 = n => Math.round(Math.max(0, n) * 10) / 10;
const OIL = '<i class="oil-drop" aria-label="oil"></i>';
const coinMark = n => `${n}<span class="res-coin" aria-label="gold">🪙</span>`;
const buttonResources = value =>
  esc(value)
    .replace(
      /([+−-]?\d+(?:\.\d+)?)\s*g\b/gi,
      '$1<span class="res-coin" aria-label="gold">🪙</span>',
    )
    .replace(/([+−-]?\d+(?:\.\d+)?)\s*oil\b/gi, '$1 <i class="oil-drop" aria-label="oil"></i>')
    .replace(
      /([+−-]?\d+(?:\.\d+)?)\s*crates?\b/gi,
      '$1 <span class="res-crate" aria-label="crates">📦</span>',
    );

const esc = s =>
  String(s == null ? "" : s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

/* ===== v3.1 Audio Engine ===== */
let mute = false,
  ac,
  masterBus,
  compNode,
  noiseBuf,
  activeVoices = 0,
  settingsOpen = false,
  resetConfirm = false,
  logOpen = false;
let audioVolume = 0.72;
try {
  mute = localStorage.getItem("rel_mute") === "1";
  const saved = Number(localStorage.getItem("rel_volume"));
  if (localStorage.getItem("rel_volume") !== null && Number.isFinite(saved))
    audioVolume = Math.max(0, Math.min(1, saved));
} catch (e) {}
const MAX_VOICES = 18;
function ensureAudio() {
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === "suspended") ac.resume().catch(() => {});
    if (!masterBus) {
      compNode = ac.createDynamicsCompressor();
      compNode.threshold.value = -14;
      compNode.knee.value = 12;
      compNode.ratio.value = 6;
      compNode.attack.value = 0.003;
      compNode.release.value = 0.15;
      masterBus = ac.createGain();
      masterBus.gain.value = mute ? 0 : audioVolume;
      masterBus.connect(compNode);
      compNode.connect(ac.destination);
    } else {
      masterBus.gain.setTargetAtTime(mute ? 0 : audioVolume, ac.currentTime, 0.03);
    }
    return ac;
  } catch (e) {
    return null;
  }
}
["pointerdown", "keydown"].forEach(ev =>
  window.addEventListener(
    ev,
    () => {
      if (mute) return;
      if (!ac) ensureAudio();
      else if (ac.state === "suspended") ac.resume().catch(() => {});
    },
    { passive: true },
  ),
);
function getNoise() {
  if (!ac) return null;
  if (noiseBuf) return noiseBuf;
  const len = ac.sampleRate * 2,
    buf = ac.createBuffer(1, len, ac.sampleRate),
    ch = buf.getChannelData(0);
  for (let i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1;
  return (noiseBuf = buf);
}
function tone(freq, dur, type = "triangle", vol = 0.08, delay = 0, endFreq = null, filterFreq = 0) {
  if (mute || activeVoices >= MAX_VOICES) return;
  const ctx = ensureAudio();
  if (!ctx) return;
  const t0 = ctx.currentTime + delay,
    d = Math.max(0.02, dur);
  activeVoices++;
  const o = ctx.createOscillator(),
    g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(Math.max(25, freq), t0);
  if (endFreq) o.frequency.exponentialRampToValueAtTime(Math.max(25, endFreq), t0 + d);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.linearRampToValueAtTime(vol, t0 + Math.min(0.015, d * 0.25));
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
  if (filterFreq > 0) {
    const flt = ctx.createBiquadFilter();
    flt.type = "lowpass";
    flt.frequency.value = filterFreq;
    o.connect(flt);
    flt.connect(g);
  } else o.connect(g);
  g.connect(masterBus);
  o.onended = () => {
    activeVoices = Math.max(0, activeVoices - 1);
  };
  o.start(t0);
  o.stop(t0 + d + 0.02);
}
function burst(dur, vol = 0.06, hp = 400, lp = 3200, delay = 0) {
  if (mute || activeVoices >= MAX_VOICES) return;
  const ctx = ensureAudio(),
    nb = getNoise();
  if (!ctx || !nb) return;
  const t0 = ctx.currentTime + delay,
    d = Math.max(0.02, dur);
  activeVoices++;
  const src = ctx.createBufferSource();
  src.buffer = nb;
  src.loop = true;
  const f1 = ctx.createBiquadFilter();
  f1.type = "highpass";
  f1.frequency.value = hp;
  const f2 = ctx.createBiquadFilter();
  f2.type = "lowpass";
  f2.frequency.value = lp;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.linearRampToValueAtTime(vol, t0 + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
  src.connect(f1);
  f1.connect(f2);
  f2.connect(g);
  g.connect(masterBus);
  src.onended = () => {
    activeVoices = Math.max(0, activeVoices - 1);
  };
  src.start(t0, Math.random());
  src.stop(t0 + d + 0.02);
}
let caveAmbience = null,
  caveDripTimer = null,
  caveAmbienceOn = false;
function caveDrip() {
  if (!caveAmbienceOn || mute || !ac || !masterBus) return;
  const t = ac.currentTime + 0.02,
    o = ac.createOscillator(),
    g = ac.createGain(),
    f = ac.createBiquadFilter();
  o.type = "sine";
  o.frequency.setValueAtTime(780 + Math.random() * 420, t);
  o.frequency.exponentialRampToValueAtTime(360 + Math.random() * 180, t + 0.2);
  f.type = "lowpass";
  f.frequency.value = 1500;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.009, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.24);
  o.connect(f);
  f.connect(g);
  g.connect(masterBus);
  o.start(t);
  o.stop(t + 0.27);
  caveDripTimer = setTimeout(caveDrip, 5200 + Math.random() * 6200);
}
function syncExpeditionAmbience(enabled) {
  enabled = !!enabled && !mute;
  if (enabled === caveAmbienceOn) return;
  if (enabled) {
    const ctx = ensureAudio();
    if (!ctx) return;
    caveAmbienceOn = true;
    const src = ctx.createBufferSource(),
      filter = ctx.createBiquadFilter(),
      gain = ctx.createGain();
    src.buffer = getNoise();
    src.loop = true;
    filter.type = "lowpass";
    filter.frequency.value = 380;
    filter.Q.value = 0.55;
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.setTargetAtTime(0.012, ctx.currentTime, 1.8);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(masterBus);
    src.start();
    const rumble = ctx.createOscillator(),
      rg = ctx.createGain();
    rumble.type = "sine";
    rumble.frequency.value = 48;
    rg.gain.setValueAtTime(0.0001, ctx.currentTime);
    rg.gain.setTargetAtTime(0.0045, ctx.currentTime, 2.4);
    rumble.connect(rg);
    rg.connect(masterBus);
    rumble.start();
    caveAmbience = { src, gain, rumble, rg };
    if (caveDripTimer) clearTimeout(caveDripTimer);
    caveDripTimer = setTimeout(caveDrip, 2600 + Math.random() * 2500);
  } else {
    caveAmbienceOn = false;
    if (caveDripTimer) clearTimeout(caveDripTimer);
    caveDripTimer = null;
    if (caveAmbience && ac) {
      const a = caveAmbience,
        t = ac.currentTime;
      a.gain.gain.cancelScheduledValues(t);
      a.gain.gain.setTargetAtTime(0.0001, t, 0.18);
      a.rg.gain.cancelScheduledValues(t);
      a.rg.gain.setTargetAtTime(0.0001, t, 0.18);
      try {
        a.src.stop(t + 1);
        a.rumble.stop(t + 1);
      } catch (e) {}
      caveAmbience = null;
    }
  }
}
function snd(f, d) {
  tone(f, d || 0.15, "triangle", 0.06);
}
function setAudioVolume(value) {
  audioVolume = Math.max(0, Math.min(1, Number(value) || 0));
  try {
    localStorage.setItem("rel_volume", String(audioVolume));
  } catch (e) {}
  if (ac && masterBus && !mute) masterBus.gain.setTargetAtTime(audioVolume, ac.currentTime, 0.025);
}
function toggleMute() {
  mute = !mute;
  try {
    localStorage.setItem("rel_mute", mute ? "1" : "0");
  } catch (e) {}
  if (ac && masterBus) masterBus.gain.setTargetAtTime(mute ? 0 : audioVolume, ac.currentTime, 0.03);
  render();
}
function sfx(name) {
  if (mute) return;
  switch (name) {
    case "select":
      tone(480, 0.045, "triangle", 0.045, 0, 560);
      burst(0.025, 0.02, 1200, 4000);
      break;
    case "paperClick":
      burst(0.035, 0.035, 1400, 5200);
      tone(240, 0.03, "triangle", 0.03, 0, 180);
      break;
    case "panelOpen":
      burst(0.08, 0.035, 900, 3600);
      tone(310, 0.09, "sine", 0.035, 0, 420);
      break;
    case "panelClose":
      burst(0.07, 0.03, 800, 3000);
      tone(380, 0.08, "sine", 0.03, 0, 260);
      break;
    case "stamp":
      burst(0.055, 0.075, 180, 1400);
      tone(115, 0.09, "triangle", 0.09, 0, 58);
      burst(0.03, 0.04, 1800, 6000, 0.01);
      break;
    case "paperwork":
      burst(0.09, 0.04, 1600, 5500);
      burst(0.04, 0.05, 220, 1600, 0.06);
      tone(130, 0.07, "triangle", 0.06, 0.06, 70);
      break;
    case "coin":
      tone(1180, 0.08, "sine", 0.05, 0, 1220);
      tone(1560, 0.14, "sine", 0.045, 0.045, 1540);
      break;
    case "upgrade":
      tone(330, 0.12, "triangle", 0.06);
      tone(440, 0.12, "triangle", 0.06, 0.07);
      tone(554, 0.22, "triangle", 0.07, 0.14);
      break;
    case "promotion":
      tone(392, 0.12, "triangle", 0.06);
      tone(494, 0.12, "triangle", 0.06, 0.08);
      tone(587, 0.14, "triangle", 0.06, 0.16);
      tone(784, 0.28, "sine", 0.07, 0.24);
      break;
    case "charter":
      tone(220, 0.28, "triangle", 0.07);
      tone(330, 0.26, "triangle", 0.06, 0.1);
      tone(440, 0.28, "triangle", 0.06, 0.2);
      tone(659, 0.45, "sine", 0.07, 0.32);
      burst(0.06, 0.06, 200, 1500, 0.35);
      break;
    case "achievement":
      burst(0.04, 0.06, 200, 1800);
      tone(523, 0.14, "triangle", 0.06, 0.03);
      tone(659, 0.26, "sine", 0.07, 0.11);
      break;
    case "descend":
      burst(0.05, 0.045, 120, 900);
      tone(140, 0.07, "triangle", 0.05, 0, 95);
      burst(0.045, 0.04, 140, 950, 0.1);
      tone(118, 0.08, "triangle", 0.05, 0.1, 78);
      break;
    case "crate":
      burst(0.05, 0.06, 250, 1800);
      tone(185, 0.08, "triangle", 0.07, 0, 120);
      tone(420, 0.06, "sine", 0.035, 0.05);
      break;
    case "oilRefill":
      tone(260, 0.08, "sine", 0.05, 0, 390);
      tone(340, 0.09, "sine", 0.05, 0.07, 510);
      burst(0.09, 0.025, 600, 2200, 0.02);
      break;
    case "oilSlosh":
      burst(0.14, 0.045, 500, 2600);
      tone(280, 0.12, "sine", 0.04, 0, 160);
      break;
    case "oilOut":
      burst(0.28, 0.06, 900, 4200);
      tone(160, 0.35, "sawtooth", 0.05, 0.02, 52, 500);
      break;
    case "ambush":
      tone(196, 0.14, "sawtooth", 0.07, 0, 185, 900);
      tone(208, 0.22, "sawtooth", 0.07, 0.1, 150, 1100);
      burst(0.14, 0.06, 300, 2000, 0.05);
      break;
    case "hit":
      burst(0.09, 0.08, 160, 1800);
      tone(135, 0.12, "triangle", 0.09, 0, 52);
      break;
    case "heavyHit":
      burst(0.14, 0.11, 100, 1400);
      tone(98, 0.2, "sawtooth", 0.1, 0, 38, 420);
      tone(62, 0.22, "sine", 0.1, 0, 34);
      break;
    case "parry":
      tone(940, 0.09, "triangle", 0.06, 0, 1120);
      tone(1420, 0.15, "sine", 0.05, 0.02, 880);
      burst(0.04, 0.05, 1800, 6500);
      break;
    case "heal":
      tone(440, 0.16, "sine", 0.055, 0, 460);
      tone(554, 0.2, "sine", 0.055, 0.08, 587);
      break;
    case "bow":
      tone(620, 0.06, "triangle", 0.055, 0, 260);
      burst(0.06, 0.05, 1200, 5000, 0.02);
      break;
    case "darkPact":
      tone(110, 0.32, "sawtooth", 0.06, 0, 82, 480);
      tone(164, 0.3, "sine", 0.055, 0.05, 123);
      burst(0.22, 0.03, 300, 1200, 0.04);
      break;
    case "victory":
      tone(392, 0.14, "triangle", 0.06);
      tone(494, 0.14, "triangle", 0.06, 0.08);
      tone(587, 0.24, "sine", 0.07, 0.16);
      break;
    case "flee":
      burst(0.04, 0.04, 400, 2200);
      burst(0.04, 0.04, 450, 2400, 0.08);
      burst(0.04, 0.04, 500, 2600, 0.16);
      tone(280, 0.18, "triangle", 0.04, 0, 170);
      break;
    case "talkOpen":
      tone(370, 0.09, "sine", 0.045);
      tone(466, 0.12, "sine", 0.045, 0.06);
      break;
    case "talkOk":
      tone(440, 0.12, "triangle", 0.055);
      tone(554, 0.18, "sine", 0.06, 0.07);
      break;
    case "talkPart":
      tone(415, 0.11, "triangle", 0.05);
      tone(392, 0.16, "triangle", 0.045, 0.09);
      break;
    case "talkFail":
      tone(260, 0.14, "sawtooth", 0.06, 0, 190, 800);
      tone(155, 0.22, "triangle", 0.065, 0.09, 105);
      break;
    case "talkClash":
      tone(220, 0.14, "sawtooth", 0.07, 0, 140, 900);
      tone(116, 0.24, "sawtooth", 0.08, 0.08, 75, 700);
      burst(0.12, 0.07, 200, 1800, 0.06);
      break;
    case "hurt":
      burst(0.1, 0.08, 220, 2400);
      tone(150, 0.18, "sawtooth", 0.08, 0, 65, 700);
      break;
    case "injury":
      burst(0.14, 0.09, 280, 2800);
      tone(180, 0.24, "sawtooth", 0.09, 0, 58, 650);
      tone(95, 0.26, "triangle", 0.08, 0.04, 48);
      break;
    case "stressSlip":
      tone(680, 0.06, "triangle", 0.045, 0, 540);
      tone(710, 0.07, "triangle", 0.04, 0.06, 490);
      burst(0.04, 0.025, 1800, 5200, 0.03);
      break;
    case "breakdown":
      tone(311, 0.18, "sawtooth", 0.06, 0, 277, 1100);
      tone(293, 0.22, "sawtooth", 0.06, 0.06, 220, 900);
      burst(0.16, 0.06, 600, 3200, 0.04);
      break;
    case "death":
      tone(196, 0.55, "triangle", 0.08, 0, 146, 700);
      tone(98, 0.65, "sine", 0.09, 0.05, 55);
      tone(130, 0.45, "sine", 0.05, 0.18, 88);
      break;
    case "bankWarn":
      tone(220, 0.16, "triangle", 0.06);
      tone(207, 0.24, "triangle", 0.065, 0.14);
      break;
    case "default":
      tone(160, 0.22, "sawtooth", 0.07, 0, 98, 600);
      tone(110, 0.32, "triangle", 0.08, 0.12, 68);
      break;
  }
}
/* Shared runtime state. Keep declarations here, before feature scripts load. */
let S,
  uid = 0;
let LIFE = {};
try {
  LIFE = JSON.parse(localStorage.getItem("rel_ach") || "{}");
} catch (e) {}
