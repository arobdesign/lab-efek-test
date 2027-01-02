// Runs Rudywizz Motion styles inside a hidden frame. Styles are set up ahead of time (async);
// drawing one frame is synchronous so it fits the Talk to cartoon preview and export loop.
import * as rm from './engine/rm.js';
import { cameraAt } from './engine/camera.js';
import { Compositor } from './engine/gl/compositor.js';

// Canvas text: Arabic runs right to left, without letter spacing (it would break the joins).
for (const name of ['fillText', 'strokeText']) {
  const draw = CanvasRenderingContext2D.prototype[name];
  CanvasRenderingContext2D.prototype[name] = function (text, ...rest) {
    if (!rm.AR.test(text)) return draw.call(this, text, ...rest);
    const { direction, textAlign, letterSpacing } = this;
    if (textAlign === 'start') this.textAlign = 'left';
    if (textAlign === 'end') this.textAlign = 'right';
    this.direction = 'rtl';
    this.letterSpacing = '0px';
    draw.call(this, text, ...rest);
    this.direction = direction;
    this.textAlign = textAlign;
    this.letterSpacing = letterSpacing;
  };
}

const SERIF = ['Fraunces', 'Cormorant Garamond', 'Instrument Serif', 'Gloock', 'Cinzel', 'Courier Prime', 'Caveat'];
async function arabicFaces() {
  const css = await (await fetch(new URL('engine/fonts/fonts.css', import.meta.url))).text();
  const seen = new Set();
  let out = '';
  for (const block of css.match(/@font-face\s*{[^}]*}/g)) {
    const get = (k) => block.match(new RegExp(k + ':\\s*([^;]+);'))[1].trim();
    const family = get('font-family').replace(/'/g, ''), weight = get('font-weight'), style = get('font-style');
    const key = family + weight + style;
    if (seen.has(key)) continue;
    seen.add(key);
    const file = SERIF.includes(family) ? `amiri-arabic-${+weight >= 600 ? 700 : 400}` : `cairo-arabic-${+weight >= 800 ? 900 : +weight >= 600 ? 700 : 400}`;
    out += `@font-face{font-family:'${family}';font-style:${style};font-weight:${weight};src:url(${new URL(`engine/fonts/${file}-normal.woff2`, import.meta.url)}) format('woff2');unicode-range:U+0600-06FF,U+0750-077F,U+08A0-08FF,U+FB50-FDFF,U+FE70-FEFF}`;
  }
  const el = (tag, props) => document.head.append(Object.assign(document.createElement(tag), props));
  const base = new URL('engine/fonts/', import.meta.url).href;
  el('style', { textContent: css.replace(/url\(\.\//g, 'url(' + base) + out });
}
const fontsReady = arabicFaces();

let W = 720, H = 1280, comp = null;
const scenes = new Map();

function api(canvas, p) {
  const ctx = canvas.getContext('2d', { alpha: true });
  return {
    ...rm, canvas, ctx, W, H, p,
    S: Math.min(W, H) / 1080, fps: 30, duration: p.duration,
    frameOf: (t) => Math.round(t * 30),
    rand: rm.rng(p.seed),
    bg(color) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, W, H);
      if (color && !p.alpha) { ctx.fillStyle = color; ctx.fillRect(0, 0, W, H); }
    },
    loadImage: (src) => new Promise((ok, fail) => { const im = new Image(); im.crossOrigin = 'anonymous'; im.onload = () => ok(im); im.onerror = () => fail(new Error('image')); im.src = src; }),
    cue() {},
    asset: (path) => new URL(path.startsWith('data:') ? path : 'engine/' + path, import.meta.url).href,
  };
}

function resize(w, h) {
  if (comp && w === W && h === H) return;
  W = w; H = h;
  comp = new Compositor(document.createElement('canvas'), W, H);
  scenes.clear();
}

/** Set a scene up. spec: { style, params, look, camera, grade } */
async function prepare(key, spec, w, h) {
  resize(w, h);
  if (scenes.has(key)) return;
  await fontsReady;
  const canvas = rm.offscreen(W, H);
  let style;
  if (spec.style === 'image') {
    const p = { duration: 5, seed: 1, ...spec.params };
    const a = api(canvas, p);
    const img = await a.loadImage(p.image);
    const k = Math.max(W / img.width, H / img.height);
    style = { frame: () => { a.bg('#000'); a.ctx.drawImage(img, (W - img.width * k) / 2, (H - img.height * k) / 2, img.width * k, img.height * k); } };
    scenes.set(key, { ...spec, canvas, p, draw: (t) => style.frame(a, t) });
    return;
  }
  const id = String(spec.style).replace(/[^a-z0-9-]/g, '');
  style = (await import(`./styles/${id}/style.js`)).default;
  const p = { ...style.defaults, seed: 1, fps: 30, ...spec.params };
  if (!p.text) p.text = style.defaults.text ?? '';
  const sample = 'Aaاب ' + JSON.stringify(spec.params).slice(0, 300);
  await Promise.all((style.fonts || []).map((f) => {
    const [family, weight = 400, st = 'normal'] = Array.isArray(f) ? f : [f];
    return document.fonts.load(`${st} ${weight} 100px "${family}"`, sample);
  }));
  const a = api(canvas, p);
  const state = (await style.setup?.(a)) || {};
  scenes.set(key, { ...spec, canvas, p, draw: (t) => style.frame(a, t, state) });
}

/** Draw a prepared scene at local time t; returns the finished canvas, or null if not ready. */
function draw(key, t) {
  const sc = scenes.get(key);
  if (!sc) return null;
  t = Math.max(0, Math.min(t, sc.p.duration));
  const ctx = sc.canvas.getContext('2d');
  ctx.save(); sc.draw(t); ctx.restore();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none';
  const cam = cameraAt(sc.camera, t, sc.p.duration, { seed: 1, aspect: W / H, out: 0 });
  const post = sc.p.alpha ? { grain: 0, vignette: 0, opaque: false } : { grain: 0.025, vignette: 0.2, grade: sc.grade || 'none', opaque: true };
  comp.frame({
    a: { canvas: sc.canvas, look: sc.look || 'none', lookOpts: {}, reveal: rm.clamp((t - 0.15) / (sc.p.duration * 0.6)), cams: [cam], lens: cam.lens, seed: 1, time: t },
    b: null, cams: null, tr: null, overlay: null, post, time: t, seed: 1, lens: cam.lens, weave: [0, 0], scale: 1, accumulate: false,
  });
  return comp.gl.canvas;
}

const keep = (keys) => { for (const k of scenes.keys()) if (!keys.includes(k)) scenes.delete(k); };

window.rw = { prepare, draw, keep };
window.rwReady?.();
