/* ---- the clean cut-out shared by every template that lifts a person off the background: MODNet (Apache-2.0), a portrait matting model that keeps hair and hands, run on the person's device. inject.py puts this file inside tpl.js. ----
   The model is not instant, so a cut-out is made from a snapshot of the picture: the edge and the pixels inside it always belong to the same moment. Export and seeking wait for it (mtSettle). */
const MT_ORT = "https://cdn.jsdelivr.net/npm/onnxruntime-web@1.22.0/dist/", MT_URL = "https://huggingface.co/Xenova/modnet/resolve/main/onnx/model.onnx";
let mtRt = null, mtSes = null, mtP = null, mtOff = false, mtSide = 384;
function mtLoad() {
  return (mtP ||= (async () => {
    mtRt = await import(MT_ORT + "ort.webgpu.min.mjs"); mtRt.env.wasm.wasmPaths = MT_ORT;
    let kept = null; try { kept = await caches.open("sawalef-matte"); } catch {}
    let res = await kept?.match(MT_URL);
    if (!res) { res = await fetch(MT_URL); if (!res.ok) throw new Error("model " + res.status); try { await kept?.put(MT_URL, res.clone()); } catch {} }
    const bytes = new Uint8Array(await res.arrayBuffer());
    let gpu = false; try { gpu = !!(await navigator.gpu?.requestAdapter()); } catch {}
    if (gpu) try { mtSes = await mtRt.InferenceSession.create(bytes, { executionProviders: ["webgpu"] }); mtSide = 512; } catch (e) { console.warn("matte gpu", e); }
    mtSes ||= await mtRt.InferenceSession.create(bytes, { executionProviders: ["wasm"] });
  })().catch((e) => { mtOff = true; console.warn("matte model", e); }));
}
const mtEntries = new WeakMap(), mtJobs = new Set();
let mtQueue = Promise.resolve(), mtAsked = false;
const mtBusy = () => mtJobs.size > 0 || (mtAsked && !mtSes && !mtOff);
/* the cut-out of picture src as it is now; id says whose it is, at says which moment. Returns the newest finished one ({el, box, mid, mask, found}), or null while there is none yet */
function mtCut(id, src, at) {
  mtLoad(); if (!mtSes) mtAsked = true;
  let e = mtEntries.get(id); if (!e) mtEntries.set(id, (e = { at: null, busy: false, done: null }));
  if (e.at !== at && !e.busy && mtSes) {
    const mw = src.videoWidth || src.width, mh = src.videoHeight || src.height; if (!mw || !mh) return e.done;
    const k = Math.min(1, 1280 / Math.max(mw, mh)), snap = document.createElement("canvas"); snap.width = Math.max(2, Math.round(mw * k)); snap.height = Math.max(2, Math.round(mh * k));
    snap.getContext("2d").drawImage(src, 0, 0, snap.width, snap.height);
    e.busy = true;
    const job = (mtQueue = mtQueue.then(() => mtRun(e, snap, at)).catch((err) => { console.warn("matte", err); mtOff = true; }).finally(() => { e.busy = false; e.at = at; mtJobs.delete(job); mtRepaint(); }));
    mtJobs.add(job);
  }
  return e.done;
}
async function mtRun(e, snap, at) {
  const w = snap.width, h = snap.height, r = Math.min(mtSide / Math.min(w, h), 960 / Math.max(w, h)), nw = Math.max(32, Math.round((w * r) / 32) * 32), nh = Math.max(32, Math.round((h * r) / 32) * 32), n = nw * nh;
  const small = (e.small ||= document.createElement("canvas")); small.width = nw; small.height = nh; const sx = small.getContext("2d", { willReadFrequently: true }); sx.imageSmoothingQuality = "high"; sx.drawImage(snap, 0, 0, nw, nh);
  const px = sx.getImageData(0, 0, nw, nh).data, x = new Float32Array(3 * n);
  for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) x[c * n + i] = (px[i * 4 + c] - 127.5) / 127.5;
  const out_ = await mtSes.run({ [mtSes.inputNames[0]]: new mtRt.Tensor("float32", x, [1, 3, nh, nw]) }), a = Float32Array.from(out_[mtSes.outputNames[0]].data);
  /* calm the shimmer between neighbouring frames of a clip, but never smear a hand that moved */
  const near = typeof at === "number" && typeof e.lastAt === "number" && Math.abs(at - e.lastAt) <= 2 && e.p?.length === a.length;
  if (near) for (let i = 0; i < n; i++) if (Math.abs(a[i] - e.p[i]) < 0.2) a[i] = a[i] * 0.7 + e.p[i] * 0.3;
  e.p = a; e.lastAt = at;
  const img = new ImageData(nw, nh); let found = 0, x0 = nw, y0 = nh, x1 = 0, y1 = 0;
  for (let i = 0; i < n; i++) {
    /* tighten the soft rim so no halo of the old background is left */
    const v = ez((a[i] - 0.22) / 0.62); img.data[i * 4 + 3] = v * 255;
    if (v > 0.5) { found++; const cx = i % nw, cy = (i / nw) | 0; if (cx < x0) x0 = cx; if (cx > x1) x1 = cx; if (cy < y0) y0 = cy; if (cy > y1) y1 = cy; }
  }
  const mask = (e.mask ||= document.createElement("canvas")); mask.width = nw; mask.height = nh; mask.getContext("2d").putImageData(img, 0, 0);
  const has = found > n * 0.02, c = (e.c ||= document.createElement("canvas")); c.width = w; c.height = h;
  if (has) { const g = c.getContext("2d"); g.drawImage(snap, 0, 0); g.globalCompositeOperation = "destination-in"; g.imageSmoothingQuality = "high"; g.drawImage(mask, 0, 0, w, h); c._v = (c._v || 0) + 1; e.ever = true; }
  /* a clip that was cut out stays cut out when the person steps out of the picture */
  e.done = { el: has || e.ever ? c : null, mask, found: found / n, box: has ? [x0 / nw, y0 / nh, (x1 + 1) / nw, (y1 + 1) / nh] : null };
}
let mtPaint = 0;
function mtRepaint() { if (mtPaint || !S.on || S.playing || S.busy) return; mtPaint = requestAnimationFrame(() => { mtPaint = 0; if (S.on && !S.playing && !S.busy) paint(); }); }
/* draws with fn until every cut-out it asked for is finished */
async function mtSettle(fn) { await mtLoad(); mtAsked = false; for (let i = 0; i < 4; i++) { fn(); if (!mtJobs.size) return; while (mtJobs.size) await Promise.all([...mtJobs]); } fn(); }
