/* Conversation elements for Cartoon Studio: 111 animated 3D models, built from three.js primitives in code,
   that pop up when a line talks about them. Injected into studio.html by template/elements.py. No asset files. */
(() => {
"use strict";
const INK = "#1f1526", W = "#ffffff", RED = "#e8503f", ORG = "#f39a2b", YEL = "#ffd23f", GRN = "#4caf50",
  DGRN = "#2e7d46", BLU = "#3d8bfd", SKY = "#9fd4ff", NAVY = "#2d3a66", PUR = "#8e63d9", PNK = "#f47ca0",
  BRN = "#8b5a2b", TAN = "#e0a85c", CRM = "#fff1d0", GRY = "#b9c0cc", DGRY = "#5c6473", BLK = "#2b2b33", GLD = "#f5b82e";

/* ---------- small modelling kit over three.js (units: a box about 100 wide, y up, +z faces the viewer) ---------- */
const T3 = () => window.THREE;
const MATS = {}, PI = Math.PI;
const mat = (c) => MATS[c] || (MATS[c] = new (T3().MeshStandardMaterial)({ color: c, roughness: 0.42, metalness: 0.04, emissive: c, emissiveIntensity: 0.08, side: T3().DoubleSide }));
const at = (o, x = 0, y = 0, z = 0) => (o.position.set(x, y, z), o);
const mesh = (g, c, x, y, z) => at(new (T3().Mesh)(g, mat(c)), x, y, z);
/* rounded box */
function B(w, h, d, c, x, y, z, r = Math.min(w, h, d) * 0.28) {
  const g = new (T3().BoxGeometry)(2, 2, 2, 10, 10, 10), p = g.attributes.position, n = g.attributes.normal;
  r = Math.min(r, w / 2, h / 2, d / 2);
  const half = [w / 2, h / 2, d / 2];
  for (let i = 0; i < p.count; i++) {
    const v = [p.getX(i), p.getY(i), p.getZ(i)].map((u, a) => {
      const k = Math.round(Math.abs(u) * 5), H = half[a];
      const m = k <= 2 ? (H - r) * k / 2 : H - r + r * [0, 0, 0, 0.3, 0.65, 1][k];
      return Math.sign(u) * m;
    });
    const inner = v.map((u, a) => Math.max(-(half[a] - r), Math.min(half[a] - r, u)));
    let q = v.map((u, a) => u - inner[a]), L = Math.hypot(...q) || 1;
    q = q.map((u) => u / L);
    p.setXYZ(i, inner[0] + q[0] * r, inner[1] + q[1] * r, inner[2] + q[2] * r);
    n.setXYZ(i, q[0], q[1], q[2]);
  }
  return mesh(g, c, x, y, z);
}
const S = (r, c, x, y, z, sx = 1, sy = 1, sz = 1) => { const m = mesh(new (T3().SphereGeometry)(r, 28, 20), c, x, y, z); m.scale.set(sx, sy, sz); return m; };
const Y = (rt, rb, h, c, x, y, z) => mesh(new (T3().CylinderGeometry)(rt, rb, h, 32), c, x, y, z);
const K = (r, h, c, x, y, z, seg = 32) => mesh(new (T3().ConeGeometry)(r, h, seg), c, x, y, z);
const O = (R, r, c, x, y, z, arc = PI * 2) => mesh(new (T3().TorusGeometry)(R, r, 14, 48, arc), c, x, y, z);
/* half sphere, flat side down */
const DOME = (r, c, x, y, z) => mesh(new (T3().SphereGeometry)(r, 32, 16, 0, PI * 2, 0, PI / 2), c, x, y, z);
const rot = (o, x = 0, y = 0, z = 0) => (o.rotation.set(x, y, z), o);
const G = (kids, x, y, z) => { const g = new (T3().Group)(); for (const k of kids.flat()) g.add(k); return at(g, x, y, z); };
const anim = (o, f) => (o.userData.anim = f, o);
const V3 = (p) => new (T3().Vector3)(p[0], p[1], p[2] || 0);
/* round stroke through points */
function LN(pts, r, c) {
  const out = [];
  pts.forEach((p, i) => {
    out.push(S(r, c, p[0], p[1], p[2] || 0));
    if (!i) return;
    const a = V3(pts[i - 1]), b = V3(p), d = b.clone().sub(a), m = Y(r, r, d.length(), c);
    m.position.copy(a.add(b).multiplyScalar(0.5));
    m.quaternion.setFromUnitVectors(V3([0, 1, 0]), d.normalize());
    out.push(m);
  });
  return G(out);
}
/* extruded outline, written like an SVG path in a 100 x 100 box (y down): M L H V Q C S Z, absolute */
function X(path, depth, c, z = 0, bevel = 3) {
  const s = new (T3().Shape)(), t = path.match(/[MLHVQCSZ]|-?[\d.]+/g);
  let i = 0, cmd = "", px = 0, py = 0, cx = 0, cy = 0;
  const n = () => +t[i++], xy = () => [n() - 50, 50 - n()];
  while (i < t.length) {
    if (/[MLHVQCSZ]/.test(t[i])) cmd = t[i++];
    if (cmd === "Z") continue;
    let p;
    if (cmd === "M") { p = xy(); s.moveTo(...p); cmd = "L"; }
    else if (cmd === "L") { p = xy(); s.lineTo(...p); }
    else if (cmd === "H") { p = [n() - 50, py]; s.lineTo(...p); }
    else if (cmd === "V") { p = [px, 50 - n()]; s.lineTo(...p); }
    else if (cmd === "Q") { const q = xy(); p = xy(); s.quadraticCurveTo(...q, ...p); }
    else {
      const a = cmd === "S" ? [2 * px - cx, 2 * py - cy] : xy(), b = xy();
      p = xy();
      s.bezierCurveTo(...a, ...b, ...p);
      [cx, cy] = b;
    }
    [px, py] = p;
    if (cmd !== "C" && cmd !== "S") { cx = px; cy = py; }
  }
  const g = new (T3().ExtrudeGeometry)(s, { depth: Math.max(0.1, depth - 2 * bevel), bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 4, curveSegments: 20 });
  g.translate(0, 0, -(depth - 2 * bevel) / 2);
  return mesh(g, c, 0, 0, z);
}
const HEARTP = (cx, cy, s) => `M${cx} ${cy + 36 * s}C${cx - 62 * s} ${cy - 4 * s} ${cx - 36 * s} ${cy - 46 * s} ${cx} ${cy - 18 * s}C${cx + 36 * s} ${cy - 46 * s} ${cx + 62 * s} ${cy - 4 * s} ${cx} ${cy + 36 * s}Z`;
const STARP = (cx, cy, r) => { let d = ""; for (let i = 0; i < 10; i++) { const a = -PI / 2 + i * PI / 5, q = i % 2 ? r * 0.48 : r; d += (i ? "L" : "M") + (cx + q * Math.cos(a)).toFixed(1) + " " + (cy + q * Math.sin(a)).toFixed(1); } return d + "Z"; };
const steam = (x, y, z) => [0, 1, 2].map((i) => anim(S(5, W, x + (i - 1) * 12, y, z), (t, o) => { const u = (t * 0.55 + i * 0.37) % 1; o.position.y = y + u * 30; o.position.x = x + (i - 1) * 12 + Math.sin(u * 7 + i) * 4; o.scale.setScalar(Math.sin(u * PI) * 1.1 + 0.05); }));
const wheel = (x, y, z, r, w = 9) => anim(G([rot(Y(r, r, w, BLK), PI / 2), rot(Y(r * 0.45, r * 0.45, w + 2, GRY), PI / 2), B(r * 0.7, r * 0.14, w + 3, DGRY)], x, y, z), (t, o) => o.rotation.z = -t * 5);
const spin = (o, speed, axis = "z") => anim(o, (t) => o.rotation[axis] = t * speed);
const plate = () => [Y(46, 36, 6, W, 0, -16), rot(O(43, 3, W, 0, -13), PI / 2), Y(30, 30, 2, "#e9edf4", 0, -12.4)];
const bowl = (c) => [rot(DOME(40, c), PI), Y(20, 24, 7, c, 0, -38), rot(O(39, 3.5, c, 0, 0), PI / 2)];
const scatter = (n, r, y, c, size, seed = 1) => Array.from({ length: n }, (_, i) => { const a = i * 2.4 + seed, q = r * Math.sqrt((i + 0.5) / n); return S(size, c, q * Math.cos(a), y + (1 - q / r) * 6, q * Math.sin(a)); });
const win = (x, y, z, w = 11, h = 11) => B(w, h, 3, SKY, x, y, z, 1.2);
const win3 = (xs, ys, z, w, h) => xs.flatMap((x) => ys.map((y) => win(x, y, z, w, h)));
const cup = (c, liquid) => [Y(26, 20, 44, c, 0, -4), Y(22.5, 22.5, 2, liquid, 0, 18.5), rot(O(24.5, 2.5, c, 0, 18), PI / 2), O(13, 4.5, c, 27, -2)];
const glass = (c, top) => [Y(24, 19, 46, c, 0, -8), Y(27, 24.5, 16, top, 0, 23), rot(O(26, 1.8, W, 0, 31), PI / 2)];
const badge = (c) => [rot(Y(44, 44, 16, c), PI / 2), O(44, 5, c, 0, 0, 0)];

/* ---------- Middle Eastern animals: they stand in the frame, side on, facing +x ---------- */
const ANIMALS = new Set(["camel", "donkey", "goat", "sheep", "horse", "cow", "rooster"]);
const leg = (x, z, len, w, c, hoof, ph) => anim(G([B(w, len, w, c, 0, -len / 2, 0), B(w * 1.25, w * 0.8, w * 1.25, hoof, w * 0.12, -len, 0, 2)], x, 0, z), (t, o) => o.rotation.z = Math.sin(t * 9 + ph) * 0.3 * Math.max(0, 1 - t / 0.9));
const legs = (dx, dz, y, len, w, c, hoof) => [[dx, dz, 0], [dx, -dz, PI], [-dx, dz, PI], [-dx, -dz, 0]].map(([x, z, ph]) => at(leg(0, 0, len, w, c, hoof, ph), x, y, z));
const eyes = (x, y, z, r = 2.6) => [-1, 1].map((k) => anim(S(r, INK, x, y, k * z), (t, o) => o.scale.y = (t % 2.1) < 0.12 ? 0.15 : 1.15));
const nod = (kids, x, y, amt = 0.09) => anim(G(kids, x, y, 0), (t, o) => o.rotation.z = Math.sin(t * 2.3) * amt);
function beast(o) {
  const { c, c2 = c, hoof = "#3a2a22", len = 62, h = 30, w = 28, legH = 30, legW = 8, neck = 24, lean = 0.6, hl = 24, hh = 18, ears = [14, 4.5], tail = 22 } = o;
  const nx = Math.sin(lean) * neck, ny = Math.cos(lean) * neck;
  const head = [
    rot(B(legW * 1.6, neck + 12, legW * 1.7, c, nx / 2, ny / 2, 0), 0, 0, -lean),
    B(hl, hh, hh, c, nx + hl * 0.28, ny + 2, 0), B(hl * 0.45, hh * 0.72, hh * 0.86, c2, nx + hl * 0.68, ny - 1, 0),
    ...eyes(nx + hl * 0.34, ny + hh * 0.22, hh * 0.5),
    ...[-1, 1].map((k) => rot(K(ears[1], ears[0], c, nx, ny + hh * 0.45 + ears[0] * 0.4, k * hh * 0.36, 10), k * 0.3, 0, 0.25)),
    ...(o.head ? o.head(nx, ny, hl, hh) : [])
  ];
  return [
    B(len, h, w, c, 0, 0, 0, h * 0.45),
    ...legs(len * 0.34, w * 0.3, -h * 0.25, legH, legW, o.leg || c, hoof),
    nod(head, len * 0.42, h * 0.18),
    anim(G([LN([[0, 0, 0], [-tail * 0.5, -tail * 0.45, 0], [-tail * 0.6, -tail, 0]], 2.2, c), S(4.5, o.tuft || c, -tail * 0.6, -tail - 2, 0, 1, 1.4, 1)], -len * 0.48, h * 0.2, 0), (t, g) => g.rotation.z = Math.sin(t * 4) * 0.18),
    ...(o.body ? o.body(len, h, w) : [])
  ];
}

const ART = {
  camel: () => beast({ c: "#d8ac72", c2: "#e8c690", len: 58, h: 30, w: 26, legH: 46, legW: 7.5, neck: 40, lean: 0.55, hl: 22, hh: 15, ears: [8, 3.5], tail: 24, body: (l, h, w) => [S(17, "#d8ac72", -4, h * 0.5, 0, 1.15, 1.2, 0.8), B(30, 8, w + 4, "#b8323c", -4, h * 0.56, 0), B(30, 14, w + 6, "#2d3a66", -4, h * 0.3, 0, 2), B(30, 4, w + 7, GLD, -4, h * 0.3, 0, 1)] }),
  donkey: () => beast({ c: "#8f8a86", c2: "#e9e2d6", neck: 24, lean: 0.62, hl: 26, ears: [28, 5.5], tuft: "#3a3432", head: (nx, ny) => [rot(B(7, 30, 6, "#4a4442", nx * 0.5 - 7, ny * 0.6 + 4, 0, 2), 0, 0, -0.62)], body: (l, h, w) => [B(20, 6, w + 3, "#b8323c", -4, h * 0.5, 0), B(20, 3, w + 5, GLD, -4, h * 0.4, 0, 1)] }),
  goat: () => beast({ c: "#f4efe4", c2: "#e3cdb4", len: 50, h: 28, legH: 24, legW: 7, neck: 20, lean: 0.55, hl: 20, hh: 17, ears: [15, 4.5], tail: 10, head: (nx, ny, hl, hh) => [...[-1, 1].map((k) => rot(O(9, 2.6, "#8b6a45", nx - 5, ny + hh * 0.55, k * 5, PI * 0.9), 0, 0, 0.5)), rot(K(4.5, 14, "#cfc6b4", nx + hl * 0.5, ny - hh * 0.75, 0, 10), PI)], body: () => [S(10, "#5a4232", -10, 6, 12, 1.3, 1, 0.45), S(8, "#5a4232", 12, -4, -12.5, 1.2, 1, 0.4)] }),
  sheep: () => beast({ c: "#3a302c", c2: "#4a3e38", len: 46, h: 28, legH: 22, legW: 7, neck: 14, lean: 0.8, hl: 20, hh: 17, ears: [13, 4.5], tail: 8, body: () => [...[[-20, 4], [-8, 10], [6, 10], [18, 6], [-14, -6], [2, -6], [16, -6]].flatMap(([x, y]) => [-1, 1].map((k) => S(13, "#fbf7ee", x, y, k * 7))), S(10, "#fbf7ee", -26, 2, 0), S(9, "#fbf7ee", 26, 16, 0)] }),
  horse: () => beast({ c: "#9a5a2e", c2: "#c08a5a", len: 60, legH: 40, legW: 8, neck: 34, lean: 0.55, hl: 27, ears: [13, 4], tail: 34, tuft: "#2b1c14", head: (nx, ny) => [rot(B(8, 40, 7, "#2b1c14", nx * 0.5 - 8, ny * 0.55 + 4, 0, 3), 0, 0, -0.55)], body: (l, h, w) => [B(24, 7, w + 3, "#2e7d46", -4, h * 0.5, 0), B(24, 3, w + 5, GLD, -4, h * 0.4, 0, 1)] }),
  cow: () => beast({ c: "#f7f3ea", c2: "#f0b8a8", len: 64, h: 36, w: 32, legH: 26, legW: 10, neck: 16, lean: 0.9, hl: 26, hh: 22, ears: [13, 5], tail: 28, tuft: "#2b2b33", head: (nx, ny, hl, hh) => [-1, 1].map((k) => rot(K(3, 12, CRM, nx + 3, ny + hh * 0.7, k * 5, 10), k * 0.5, 0, -0.2)), body: (l, h, w) => [S(14, BLK, -12, 6, w * 0.42, 1.3, 1, 0.4), S(11, BLK, 16, -4, w * 0.44, 1.1, 1, 0.35), S(13, BLK, 6, 8, -w * 0.43, 1.2, 1, 0.4), S(9, "#f0b8a8", -8, -h * 0.5, 0)] }),
  rooster: () => [S(22, "#c8502a", 0, 0, 0, 1.15, 1, 0.85), nod([B(13, 28, 13, "#e8862a", 4, 10, 0), S(12, "#e8862a", 8, 26, 0), ...eyes(13, 29, 10, 2.4), rot(K(5, 13, YEL, 23, 24, 0), 0, 0, -PI / 2), ...[0, 1, 2].map((i) => S(4.5 - i * 0.5, RED, 11 - i * 6, 39 - i, 0)), S(4, RED, 18, 17, 0, 0.8, 1.4, 0.8)], 14, 8, 0.14), ...[["#2e7d46", 0.5], ["#2d3a66", 0.9], ["#2b2b33", 1.3]].map(([c, a], i) => rot(S(13, c, -26 - i * 2, 16 - i * 7, 0, 1.9, 0.5, 0.35), 0, 0, -1.1 + a * 0.45)), ...[-1, 1].map((k) => S(12, "#a83a20", -3, 0, k * 17, 1.3, 0.8, 0.35)), ...[-8, 8].flatMap((z) => [LN([[0, -20, z], [2, -36, z]], 2, ORG), LN([[2, -36, z], [10, -37, z]], 2, ORG)])],
  /* food */
  rice: () => [...plate(), S(28, CRM, 0, -12, 0, 1.1, 0.75, 1.1), ...scatter(26, 27, 4, "#fffbe8", 3.2), S(6, ORG, 8, 10, 14), S(5, GRN, -12, 9, 12), B(20, 9, 11, "#b5651d", -2, 13, 2)],
  friedrice: () => [...plate(), S(29, "#d98a32", 0, -12, 0, 1.1, 0.72, 1.1), ...scatter(20, 27, 3, "#e9a548", 3.4), ...scatter(8, 24, 6, GRN, 3, 3), ...scatter(6, 22, 6, RED, 3, 5), S(17, W, 0, 12, 0, 1.15, 0.3, 1.1), S(7.5, YEL, 1, 15.5, 2, 1, 0.75, 1)],
  noodles: () => [...bowl(RED), Y(37, 37, 2, "#ffe08a", 0, -1), ...[0, 1, 2, 3, 4, 5].map((i) => rot(O(8 + i * 4, 2.4, "#f2bf3a", (i % 3 - 1) * 5, 1 + i % 2 * 2, (i % 2 - 0.5) * 6, PI * 1.6), PI / 2, 0, i)), LN([[2, 6, 10], [44, 40, 4]], 2.6, BRN), LN([[12, 4, 12], [52, 34, 8]], 2.6, BRN), ...steam(-10, 10, 0)],
  bread: () => [B(70, 34, 40, TAN, 0, -10), S(20, TAN, -16, 8, 0, 1.15, 0.9, 1), S(20, TAN, 16, 8, 0, 1.15, 0.9, 1), ...[-20, 0, 20].map((x) => rot(B(5, 4, 30, "#f7d9a0", x, 25.5 - Math.abs(x) * 0.06, 0), 0, 0.5, 0))],
  burger: () => [Y(38, 36, 14, TAN, 0, -26), Y(41, 41, 11, "#7a3f22", 0, -13), rot(B(62, 4, 62, YEL, 0, -5, 0, 1.5), 0, PI / 4), Y(43, 43, 5, RED, 0, -1), ...Array.from({ length: 14 }, (_, i) => S(8, GRN, 37 * Math.cos(i * PI / 7), 4, 37 * Math.sin(i * PI / 7), 1, 0.45, 1)), Y(36, 36, 4, GRN, 0, 4), G([DOME(40, TAN)], 0, 7).translateY(0), ...scatter(12, 28, 39, CRM, 2.2, 2).map((s, i) => (s.position.y = 7 + Math.sqrt(1600 - s.position.x ** 2 - s.position.z ** 2), s))],
  pizza: () => [X("M10 24Q50 2 90 24L50 96Z", 12, YEL), X("M10 24Q50 2 90 24L84 36Q50 18 16 36Z", 18, TAN), ...[[38, 44, 8], [62, 42, 7], [50, 63, 7]].map(([x, y, r]) => rot(Y(r, r, 4, RED, x - 50, 50 - y, 7), PI / 2)), S(3.5, DGRN, 3, 10, 8), S(3.5, DGRN, -7, -8, 8), S(3, DGRN, 12, -2, 8)],
  chicken: () => [S(30, "#d9822b", 10, 10, 0, 1.1, 0.95, 0.9), LN([[-6, -6], [-30, -28]], 9, "#d9822b"), LN([[-28, -26], [-38, -36]], 5, CRM), S(7, CRM, -44, -34), S(7, CRM, -36, -43), S(8, "#f0a94e", 18, 22, 18, 1.2, 0.8, 0.6)],
  meat: () => [S(36, "#c4453a", 0, 0, 0, 1.2, 0.95, 0.4), S(30, "#e07265", 2, -1, 5, 1.18, 0.9, 0.35), rot(O(9, 4.5, CRM, 10, 4, 15), 0, 0, 0), LN([[-24, 8, 14], [-14, -4, 16], [-18, -16, 13]], 2.2, CRM), LN([[0, 24, 12], [4, 16, 16]], 2.2, CRM)],
  fish: () => [anim(G([S(30, BLU, -6, 0, 0, 1.3, 0.85, 0.55), S(24, SKY, -8, -8, 3, 1.3, 0.6, 0.6), anim(G([X("M50 50L78 26Q68 50 78 74Z", 8, ORG)], 28, 0), (t, o) => o.rotation.y = Math.sin(t * 7) * 0.45), rot(K(10, 20, ORG, -4, 27, 0), 0, 0, -0.5), S(7, W, -30, 8, 13), S(3.6, INK, -31, 8, 19), O(8, 1.6, INK, -38, -8, 13, PI * 0.8)]), (t, o) => o.rotation.z = Math.sin(t * 3) * 0.08)],
  egg: () => [X("M12 52C8 30 30 28 40 18S76 16 80 34S98 56 84 74S52 78 40 86S16 76 12 52Z", 12, W), S(19, YEL, 0, 0, 6, 1, 1, 0.8), S(5, "#fff3b0", -7, 8, 20)],
  salad: () => [...bowl(W), S(18, GRN, -18, 8, 0), S(20, DGRN, 2, 15, -8), S(17, GRN, 20, 7, 0), S(11, RED, -8, 10, 18), S(10, RED, 18, 14, 10), S(9, ORG, 4, 6, 20, 1.3, 0.7, 1), rot(O(9, 3, "#c9f0a0", -18, 20, 8), 1)],
  soup: () => [...bowl(BLU), Y(37, 37, 2, ORG, 0, -1), ...scatter(7, 28, -2, GRN, 3, 2), ...scatter(5, 22, -2, RED, 3.4, 4), LN([[18, 0, 6], [44, 30, 0]], 3.4, GRY), ...steam(-6, 10, 0)],
  fruit: () => [S(26, RED, -16, 2, 0), S(22, RED, -6, 0, 2), LN([[-13, 24], [-9, 38]], 2.4, BRN), rot(S(9, GRN, 2, 36, 0, 1.4, 0.35, 0.8), 0, 0, 0.4), S(21, ORG, 22, -12, 14), S(3, DGRN, 24, 10, 16), LN([[20, -34, 8], [38, -24, 2], [42, -6, -4]], 7, YEL)],
  dates: () => [Y(46, 34, 8, TAN, 0, -18), ...[[-20, -8, 4, 0.9], [18, -8, 6, -0.8], [0, -6, 18, 1.5], [-6, 4, -2, 0.15], [12, 6, -6, -0.4], [2, -9, -20, 1.2]].map(([x, y, z, a], i) => rot(S(10, i % 2 ? "#8f4a24" : "#a0552a", x, y, z, 1, 1.75, 1), 0, 0, a)), rot(S(9, GRN, 28, 8, -10, 1.6, 0.3, 0.8), 0, 0, 0.5)],
  cake: () => [Y(46, 46, 5, W, 0, -30), Y(34, 34, 34, "#f7d9a0", 0, -10), Y(35.5, 35.5, 10, PNK, 0, 11), ...Array.from({ length: 12 }, (_, i) => S(5.5, PNK, 33 * Math.cos(i * PI / 6), 7 - (i % 3) * 3, 33 * Math.sin(i * PI / 6), 1, 1.5, 1)), Y(3.5, 3.5, 18, SKY, 0, 25), anim(S(5, ORG, 0, 39, 0, 0.85, 1.4, 0.85), (t, o) => o.scale.y = 1.4 + Math.sin(t * 17) * 0.18), S(6, RED, -18, 19, 12), S(6, RED, 18, 19, 8), S(6, RED, -4, 19, -20)],
  icecream: () => [rot(K(21, 48, TAN, 0, -22), PI), rot(O(12, 1.4, "#b57a35", 0, -18), PI / 2), rot(O(17, 1.4, "#b57a35", 0, -7), PI / 2), S(18, PNK, -11, 7), S(18, "#8fe0c0", 11, 7), S(19, CRM, 0, 24), S(7, RED, 0, 43)],
  chocolate: () => [B(46, 80, 10, "#6b3a22"), ...[-11, 11].flatMap((x) => [32, 14].map((y) => B(19, 15, 6, "#7d472b", x, y, 5))), B(49, 46, 15, PUR, 0, -18), B(30, 7, 3, GLD, 0, -18, 8)],
  /* drinks */
  water: () => [Y(24, 19, 50, "#d9efff", 0, -2), Y(24.6, 21, 30, "#4fb2ff", 0, -12), rot(O(23.6, 2, W, 0, 23), PI / 2), ...[0, 1, 2].map((i) => anim(S(3, W, -8 + i * 8, -16, 23), (t, o) => o.position.y = -22 + (t * 14 + i * 11) % 26))],
  coffee: () => [Y(42, 34, 5, W, 0, -30), ...cup(W, "#5b3219"), Y(24.3, 21.8, 12, RED, 0, -8), ...steam(0, 26, 0)],
  tea: () => [Y(34, 28, 4, GLD, 0, -36), Y(17, 20, 26, "#c8561f", 0, -20), Y(21, 16, 18, "#c8561f", 0, 1), Y(19, 21, 12, "#eef8ff", 0, 16), rot(O(18.5, 1.8, GLD, 0, 22), PI / 2), rot(O(17, 1.6, GLD, 0, -6), PI / 2), O(12, 2.6, GLD, 23, -8), rot(S(9, GRN, 4, 25, 4, 1.4, 0.3, 0.8), 0, 0.6, 0.2), ...steam(0, 28, 0)],
  juice: () => [...glass(ORG, "#ffe9b8"), LN([[2, 10, 0], [14, 44, 0], [30, 46, 0]], 3, RED), G([rot(Y(15, 15, 5, YEL), PI / 2), rot(Y(10, 10, 6, ORG), PI / 2)], -24, 31, 6)],
  milk: () => [B(42, 54, 34, W, 0, -10, 0, 4), X("M29 30L42 12H58L71 30Z", 32, SKY, 0, 2), B(26, 8, 10, BLU, 0, 40, 0, 2), B(43.5, 20, 35.5, BLU, 0, -16, 0, 3), S(8, W, 0, -16, 18, 1.2, 1, 0.3)],
  soda: () => [Y(23, 23, 62, RED), Y(17, 23, 7, GRY, 0, 34), Y(23, 17, 7, GRY, 0, -34), Y(23.5, 23.5, 16, W, 0, 0), rot(O(6, 2, DGRY, 0, 39), PI / 2), ...[0, 1, 2, 3].map((i) => anim(S(3, W), (t, o) => { const u = (t * 0.7 + i * 0.27) % 1; o.position.set(-14 + i * 9, 38 + u * 20, 6); o.scale.setScalar(1 - u * 0.7); }))],
  /* home */
  house: () => [B(62, 46, 48, CRM, 0, -18, 0, 3), rot(K(52, 36, RED, 0, 23, 0, 4), 0, PI / 4), B(10, 24, 10, BRN, 20, 30, 0, 2), B(16, 27, 4, BRN, 0, -27, 24), S(2, GLD, 4, -27, 27), ...win3([-19, 19], [-12], 24, 13, 13)],
  door: () => [B(54, 88, 10, TAN, 0, 0, -3, 3), anim(G([B(44, 80, 7, BRN, 22, 0, 0, 2), B(30, 28, 3, "#a8713c", 22, 20, 4), B(30, 28, 3, "#a8713c", 22, -18, 4), S(4, GLD, 36, 0, 7)], -22, 0, 4), (t, o) => o.rotation.y = -Math.max(0, Math.sin(t * 2.2 - 0.8)) * 0.6)],
  bed: () => [B(10, 56, 56, BRN, -40, -4, 0, 3), B(8, 34, 56, BRN, 40, -15, 0, 3), B(76, 16, 52, W, 0, -16), B(20, 10, 40, SKY, -25, -4), B(48, 8, 54, BLU, 14, -7, 0, 3)],
  sofa: () => [B(70, 36, 16, GRN, 0, 8, -17, 7), B(72, 18, 46, GRN, 0, -14, 0, 6), B(16, 34, 48, DGRN, -40, -6, 0, 8), B(16, 34, 48, DGRN, 40, -6, 0, 8), B(32, 8, 36, "#66c46a", -17, -3, 4), B(32, 8, 36, "#66c46a", 17, -3, 4), rot(B(20, 20, 9, YEL, -20, 10, -6, 4.5), -0.15, 0, 0.25), ...[-36, 36].map((x) => Y(3, 3, 9, BRN, x, -27, 16))],
  table: () => [B(86, 8, 52, TAN, 0, 4, 0, 3), ...[-36, 36].flatMap((x) => [-20, 20].map((z) => Y(4, 3, 42, BRN, x, -20, z))), Y(9, 7, 17, SKY, -16, 16.5, 0), Y(16, 14, 3, W, 18, 9.5, 4), S(8, RED, 18, 17, 4)],
  chair: () => [B(46, 8, 44, TAN, 0, -6, 0, 3), ...[-19, 19].flatMap((x) => [[x, 17]].map(() => Y(3.5, 3, 38, BRN, x, -28, 17))), ...[-19, 19].map((x) => Y(3.5, 3.5, 90, BRN, x, -2, -18)), B(42, 13, 6, TAN, 0, 34, -18), B(42, 10, 6, TAN, 0, 15, -18)],
  tv: () => [B(86, 60, 16, DGRY, 0, -4, 0, 9), B(60, 46, 4, SKY, -9, -4, 8, 4), X("M14 68L30 48L40 60L50 46L68 68Z", 3, GRN, 10, 0.8), S(6, YEL, -26, 8, 10, 1, 1, 0.4), rot(Y(5, 5, 6, ORG, 32, 8, 9), PI / 2), rot(Y(5, 5, 6, GRY, 32, -8, 9), PI / 2), LN([[-14, 46], [0, 27], [18, 48]], 2, BLK), ...[-32, 32].map((x) => Y(4, 2, 10, BLK, x, -37, 0))],
  fridge: () => [B(48, 90, 36, "#dfeaf5", 0, 0, 0, 7), B(49, 2.5, 37, DGRY, 0, 13, 0, 1), LN([[-15, 34, 20], [-15, 21, 20]], 2.6, DGRY), LN([[-15, 4, 20], [-15, -18, 20]], 2.6, DGRY), B(13, 13, 2, YEL, 8, -4, 18.5, 1), S(4.5, RED, 9, 28, 18, 1, 1, 0.6)],
  stove: () => [B(72, 46, 46, GRY, 0, -22, 0, 4), B(76, 8, 50, DGRY, 0, 4, 0, 2), B(48, 27, 3, BLK, 0, -25, 23.5, 2), LN([[-16, -15, 26], [16, -15, 26]], 2, GRY), Y(22, 22, 18, RED, 0, 18, 0), Y(24, 24, 4, DGRY, 0, 29, 0), S(5, DGRY, 0, 33), LN([[-22, 20], [-34, 20]], 3, BLK), LN([[22, 20], [34, 20]], 3, BLK), ...steam(0, 36, 0), ...[-24, -13].map((x) => S(3, RED, x, -5, 24))],
  lamp: () => [Y(16, 34, 34, YEL, 0, 18), Y(3, 3, 46, DGRY, 0, -18), Y(20, 24, 7, DGRY, 0, -42), anim(S(9, CRM, 0, 1), (t, o) => o.scale.setScalar(1 + Math.sin(t * 6) * 0.1)), ...[-1, 1].map((k) => anim(G([LN([[k * 30, -4], [k * 42, -12]], 2.4, GLD)]), (t, o) => o.visible = Math.sin(t * 6) > -0.4))],
  clock: () => [rot(Y(36, 36, 18, RED), PI / 2), rot(Y(29, 29, 3, W), PI / 2).translateY(9), ...Array.from({ length: 12 }, (_, i) => S(1.7, INK, 23 * Math.cos(i * PI / 6), 23 * Math.sin(i * PI / 6), 11)), spin(G([LN([[0, 0], [0, 20]], 2, INK)], 0, 0, 13), -3), spin(G([LN([[0, 0], [0, 13]], 2.8, INK)], 0, 0, 13), -0.6), S(4, RED, 0, 0, 14), DOME(12, RED, -24, 32).rotateZ(0.6), DOME(12, RED, 24, 32).rotateZ(-0.6), LN([[-22, -28], [-32, -42]], 3.5, DGRY), LN([[22, -28], [32, -42]], 3.5, DGRY), S(4, DGRY, 0, 42)],
  key: () => [rot(G([O(17, 7, GLD, -20, 18), LN([[-8, 6], [32, -34]], 6, GLD), LN([[16, -18], [26, -8]], 4.5, GLD), LN([[28, -30], [39, -19]], 4.5, GLD)]), 0, 0, 0)],
  fan: () => [Y(20, 24, 7, DGRY, 0, -44), Y(3.5, 3.5, 34, DGRY, 0, -26), O(34, 3, GRY, 0, 12, 6), O(22, 1.4, GRY, 0, 12, 10), spin(G([0, 1, 2].map((i) => rot(G([S(14, BLU, 0, 16, 0, 0.75, 1.15, 0.16)]), 0, 0, i * PI * 2 / 3)), 0, 12, 3), 9), S(7, W, 0, 12, 9), rot(Y(9, 9, 14, DGRY, 0, 12, -5), PI / 2)],
  ac: () => [B(90, 36, 24, W, 0, 16, 0, 9), B(74, 5, 3, DGRY, 0, 6, 12), S(3, GRN, 34, 24, 12), ...[-26, 0, 26].map((x, i) => anim(G([LN([[0, 0], [-5, -9], [3, -18], [-2, -27]], 2.6, "#4fb2ff")], x, -10, 4), (t, o) => { const u = (t * 0.8 + i * 0.3) % 1; o.position.y = -5 - u * 16; o.scale.setScalar(0.55 + Math.sin(u * PI) * 0.45); }))],
  washer: () => [B(68, 84, 44, "#eef2f8", 0, 0, 0, 7), B(68.5, 2, 44.5, DGRY, 0, 24, 0, 0.8), rot(Y(4.5, 4.5, 4, BLU, -20, 33, 22), PI / 2), B(22, 8, 3, DGRY, 14, 33, 22), O(23, 5, GRY, 0, -9, 23), rot(Y(21, 21, 3, SKY, 0, -9, 21), PI / 2), spin(G([S(8, BLU, -7, -5, 0, 1, 1, 0.3), S(7, PNK, 8, -2, 0, 1, 1, 0.3), S(7, YEL, 1, 9, 0, 1, 1, 0.3)], 0, -9, 23), 5)],
  /* gadgets and work */
  phone: () => [B(46, 88, 9, BLK, 0, 0, 0, 7), B(39, 74, 2, SKY, 0, 1, 4.6, 0.8), B(14, 3.5, 2, DGRY, 0, 40.5, 4.6, 0.8), ...[[-9, 24, RED], [9, 24, GRN], [-9, 6, YEL], [9, 6, PUR]].map(([x, y, c]) => B(13, 13, 4, c, x, y, 6)), B(29, 9, 4, W, 0, -27, 6), anim(S(7, RED, 22, 40, 8), (t, o) => o.scale.setScalar(1 + Math.max(0, Math.sin(t * 8)) * 0.3))],
  laptop: () => [B(80, 6, 52, GRY, 0, -28, 6, 2), B(30, 1.5, 14, DGRY, 0, -24.5, 20, 0.6), B(60, 1.5, 20, DGRY, 0, -24.5, -2, 0.6), rot(G([B(72, 50, 5, DGRY, 0, 25, 0, 3), B(64, 42, 2, SKY, 0, 25, 2.8, 0.8), B(34, 4.5, 2, BLU, -10, 36, 4), B(46, 4.5, 2, W, -4, 27, 4), B(24, 4.5, 2, BLU, -15, 18, 4), B(18, 12, 2, ORG, 18, 14, 4)], 0, -26, -20), -0.18)],
  headphones: () => [O(34, 5, PUR, 0, 0, 0, PI), ...[-34, 34].flatMap((x) => [B(20, 36, 24, BLK, x, -12, 0, 9), B(9, 28, 27, PUR, x - Math.sign(x) * 9, -12, 0, 4)]), ...[0, 1].map((i) => anim(G([S(5, INK, 0, 0), LN([[4, 0], [4, 16], [11, 13]], 1.6, INK)], -12 + i * 24, -10, 0), (t, o) => { const u = (t * 0.6 + i * 0.5) % 1; o.position.y = -16 + u * 26; o.scale.setScalar(Math.sin(u * PI) + 0.05); }))],
  camera: () => [B(84, 56, 32, BLK, 0, -6, 0, 9), B(30, 14, 20, DGRY, -2, 27, 0, 4), rot(Y(23, 24, 16, GRY, 0, -6, 22), PI / 2), rot(Y(17, 17, 6, NAVY, 0, -6, 31), PI / 2), S(10, "#4a62a8", 0, -6, 32, 1, 1, 0.45), S(3, W, -5, 0, 37), B(12, 8, 4, YEL, 29, 12, 17), Y(6, 6, 6, RED, 30, 24, 0)],
  mic: () => [S(18, GRY, 0, 24), Y(18, 14, 18, GRY, 0, 14), rot(O(18.4, 1.4, DGRY, 0, 22), PI / 2), rot(O(16, 1.4, DGRY, 0, 34), PI / 2), O(25, 3.5, DGRY, 0, 10, 0, PI).rotateZ(PI), LN([[0, -16], [0, -38]], 3.5, DGRY), Y(20, 24, 6, DGRY, 0, -42), Y(9, 9, 12, BLK, 0, 0)],
  charger: () => [B(36, 32, 24, W, -10, 22, 0, 7), ...[-18, -2].map((x) => B(5, 16, 5, GRY, x, 44, 0, 1)), LN([[-10, 4], [-10, -18], [-22, -30], [-34, -28], [-38, -44]], 4, DGRY), B(30, 48, 14, GRN, 24, -16, 4, 5), B(12, 6, 8, GRY, 24, 11, 4, 1.5), anim(X("M54 20L40 40H50L45 58L64 32H53Z", 8, YEL, 14, 1.5).translateX(22).translateY(-28), (t, o) => o.visible = (t * 2.5) % 1 < 0.75)],
  book: () => [rot(G([B(42, 62, 5, BLU, -21, 0, -5, 1.5), B(38, 56, 7, W, -20, 1, 0, 2), ...[14, 3, -8, -19].map((y) => B(27, 2.6, 2, GRY, -20, y, 4, 0.8))]), 0, 0.28, 0), rot(G([B(42, 62, 5, BLU, 21, 0, -5, 1.5), B(38, 56, 7, W, 20, 1, 0, 2), ...[14, 3, -8, -19].map((y) => B(27, 2.6, 2, GRY, 20, y, 4, 0.8))]), 0, -0.28, 0), Y(2.6, 2.6, 62, NAVY, 0, 0, -4)],
  pen: () => [rot(G([Y(9, 9, 54, YEL, 0, 2), Y(9.6, 9.6, 14, RED, 0, 36), S(9.4, RED, 0, 43, 0, 1, 0.7, 1), B(3.5, 24, 4, GRY, 0, 30, 10, 1.2), rot(K(9, 18, CRM, 0, -34), PI), rot(K(3, 6.5, INK, 0, -40), PI)]), 0, 0, -0.75)],
  bag: () => [B(62, 66, 34, RED, 0, -8, 0, 18), B(40, 28, 12, "#c93b30", 0, -22, 18, 5), LN([[-14, -12, 25], [14, -12, 25]], 2, GLD), O(14, 4, INK, 0, 27, -2, PI), LN([[-22, 10, 17], [0, 14, 19], [22, 10, 17]], 1.6, INK)],
  chart: () => [B(84, 6, 34, W, 0, -36, 0, 2), ...[[-26, 24, BLU], [0, 40, ORG], [26, 58, GRN]].map(([x, h, c], i) => anim(G([B(17, h, 17, c, 0, h / 2, 0, 2.5)], x, -33, 0), (t, o) => o.scale.y = Math.min(1, 0.15 + Math.max(0, t - i * 0.12) * 1.8))), LN([[-34, 0, 14], [-10, 18, 14], [8, 12, 14], [34, 38, 14]], 2.6, RED), rot(K(7, 13, RED, 38, 42, 14), 0, 0, -0.85)],
  document: () => [X("M22 6H62L80 24V94H22Z", 8, W, 0, 2), X("M62 6V24H80Z", 9, GRY, 1, 1), ...[14, 2, -10, -22].map((y) => B(38, 4, 2, BLU, 0, y, 4.5, 1)), B(22, 4, 2, BLU, -8, -32, 4.5, 1)],
  calendar: () => [B(78, 70, 14, W, 0, -6, 0, 5), B(80, 20, 16, RED, 0, 24, 0, 5), ...[-20, 20].map((x) => O(7, 2.6, DGRY, x, 35, 0).rotateY(PI / 2)), ...[2, -13, -28].flatMap((y, r) => [-25, -8, 9, 26].map((x, c) => B(11, 10, 5, r === 1 && c === 2 ? RED : "#cfd6e4", x, y, 7, 2)))],
  /* money and shopping */
  cash: () => [...[0, 1, 2, 3].map((i) => B(76, 6, 42, i % 2 ? "#7fcf88" : GRN, (i % 2) * 3 - 1.5, -18 + i * 6.5, 0, 1.5)), Y(12, 12, 2, DGRN, 0, 5, 0), B(16, 3, 44, W, 22, 4.5, 0, 1), anim(rot(B(64, 2, 34, "#8fdc98", 0, 26, 0, 0.8), 0.9, 0, 0.12), (t, o) => { o.position.y = 24 + Math.sin(t * 3) * 5; o.rotation.z = Math.sin(t * 2) * 0.2; })].map((o) => o),
  coins: () => [...[0, 1, 2, 3, 4].map((i) => Y(22, 22, 7, i % 2 ? GLD : YEL, -18 + (i % 2) * 2, -32 + i * 8, -6)), anim(G([rot(Y(24, 24, 8, YEL), PI / 2), O(17, 2.4, GLD, 0, 0, 4.5), X(STARP(50, 50, 12), 4, GLD, 5, 1)], 20, 2, 12), (t, o) => { o.rotation.y = t * 3; o.position.y = 2 + Math.abs(Math.sin(t * 3)) * 12; })],
  wallet: () => [B(56, 34, 6, GRN, 2, 26, -4, 2), B(80, 56, 20, BRN, 0, -8, 0, 8), B(34, 24, 8, "#a8713c", 26, -8, 10, 4), S(5, GLD, 18, -8, 15, 1, 1, 0.6), LN([[-32, 12, 10], [8, 12, 10]], 1.4, "#c58c52")],
  card: () => [rot(G([B(84, 54, 6, NAVY, 0, 0, 0, 3), B(17, 13, 3, GLD, -24, 6, 4, 1), B(46, 4.5, 2, W, -12, -14, 3.6, 1), B(12, 4.5, 2, W, 28, -14, 3.6, 1), rot(Y(9, 9, 2.5, RED, 18, 13, 3.6), PI / 2), rot(Y(9, 9, 2, "#ffb02e", 28, 13, 3.4), PI / 2)]), -0.15, 0, 0.12)],
  cart: () => [B(56, 28, 34, GRY, 4, -2, 0, 4), ...[-10, 4, 18].map((x) => B(4, 22, 1.5, W, x, -2, 17.5, 0.7)), B(20, 22, 18, ORG, -8, 20, 0), B(18, 30, 16, GRN, 14, 22, -4), S(9, RED, 24, 17, 6), LN([[-44, 30], [-32, 26], [-20, -20], [30, -20]], 3, DGRY), ...[-14, 24].flatMap((x) => [-14, 14].map((z) => wheel(x, -32, z, 9, 6)))],
  shoppingbag: () => [B(62, 58, 30, PNK, 0, -12, 0, 4), ...[10, -10].map((z) => O(14, 2.6, INK, 0, 17, z, PI)), X(HEARTP(50, 58, 0.34), 7, W, 16, 2)],
  gift: () => [B(62, 46, 54, RED, 0, -18, 0, 4), B(70, 15, 62, "#ff6f5e", 0, 13, 0, 4), B(13, 46.5, 55.5, YEL, 0, -18, 0, 1.5), B(13, 16, 63.5, YEL, 0, 13, 0, 1.5), rot(O(11, 4.5, YEL, -12, 28), 0, 0, 0.5), rot(O(11, 4.5, YEL, 12, 28), 0, 0, -0.5), S(6, YEL, 0, 23)],
  pricetag: () => [anim(G([X("M46 8H88Q94 8 94 14V54L48 96Q44 100 40 96L6 62Q2 58 6 54Z", 12, ORG), S(5.5, W, 29, 29, 6), LN([[-18, -10, 8], [8, 18, 8]], 3, W), S(5.5, W, -16, 14, 8), S(5.5, W, 8, -10, 8)]), (t, o) => o.rotation.z = Math.sin(t * 3) * 0.14), LN([[29, 29, 8], [42, 44, 0], [34, 50, -4]], 1.4, DGRY)],
  receipt: () => [X("M24 6H76V92L67 85L59 92L50 85L41 92L33 85L24 92Z", 6, W, 0, 1.2), ...[[0, 30, 30], [-5, 19, 20], [-4, 8, 22], [-6, -3, 18]].map(([x, y, w]) => B(w, 3.6, 2, GRY, x, y, 3.6, 1)), ...[19, 8, -3].map((y) => B(5, 3.6, 2, INK, 17, y, 3.6, 1)), B(32, 5, 2.5, INK, 0, -20, 3.6, 1)],
  /* places */
  office: () => [B(52, 88, 40, "#7fa8d8", 0, 0, 0, 3), B(58, 5, 46, NAVY, 0, 46, 0, 1.5), ...win3([-16, 0, 16], [32, 16, 0, -16], 20, 10, 10), B(16, 16, 4, BRN, 0, -36, 20, 1)],
  school: () => [B(86, 40, 34, TAN, 0, -24, 0, 2), B(36, 54, 40, TAN, 0, -17, 0, 2), rot(K(31, 24, RED, 0, 22, 0, 4), 0, PI / 4), rot(Y(8, 8, 3, W, 0, 3, 20.5), PI / 2), LN([[0, 6, 23], [0, 3, 23], [3, 3, 23]], 1, INK), LN([[0, 34], [0, 50]], 1.3, DGRY), anim(G([B(16, 10, 2, GRN, 8, 0, 0, 0.6)], 0, 45), (t, o) => o.rotation.y = Math.sin(t * 5) * 0.4), B(15, 23, 4, BRN, 0, -32, 20, 1), ...win3([-32, 32], [-14, -31], 17, 11, 10)],
  mosque: () => [B(54, 38, 42, "#f7e2b0", 0, -24, 0, 3), S(23, GRN, 0, -1, 0, 1, 1.05, 1), rot(K(8, 16, GRN, 0, 27, 0), 0), LN([[0, 33], [0, 39]], 1.2, GLD), O(5, 1.8, GLD, 0, 43, 0, PI * 1.55).rotateZ(0.9), ...[-37, 37].flatMap((x) => [Y(6, 7, 70, CRM, x, -8), Y(9, 9, 4, TAN, x, 18), K(8.5, 18, GRN, x, 38), S(2.2, GLD, x, 49)]), B(15, 22, 4, BRN, 0, -32, 21, 6), ...win3([-17, 17], [-22], 21, 8, 13)],
  shop: () => [B(72, 54, 40, CRM, 0, -18, 0, 2), ...[0, 1, 2, 3, 4, 5].flatMap((i) => [rot(B(13.4, 4, 26, i % 2 ? W : RED, -33.5 + i * 13.4, 17, 18, 1.5), 0.45), rot(Y(6.7, 6.7, 3, i % 2 ? W : RED, -33.5 + i * 13.4, 9, 30), PI / 2)]), B(74, 12, 42, RED, 0, 29, 0, 3), B(18, 32, 4, BRN, 18, -29, 20, 1), B(30, 22, 4, SKY, -14, -20, 20, 1), S(5, ORG, -20, -27, 24), S(5, GRN, -9, -27, 24)],
  restaurant: () => [Y(30, 26, 5, W, 0, -28), S(28, GRY, 0, -25, 0, 1, 0.85, 1), Y(33, 33, 4, DGRY, 0, -25), S(6, GLD, 0, 1), ...[-6, 0, 6].map((x) => LN([[-40 + x * 0.9, 34], [-40 + x * 0.9, 18]], 1.8, GRY)), LN([[-45, 18], [-35, 18], [-40, 14], [-40, -30]], 2.8, GRY), LN([[40, -30], [40, 2]], 3, GRY), X("M84 16Q96 24 94 48L88 52V16Z", 4, GRY, 0, 1), ...steam(0, 8, 0)],
  cafe: () => [B(74, 52, 40, "#c58c52", 0, -20, 0, 3), B(82, 13, 48, DGRN, 0, 11, 0, 4), G([Y(13, 10, 20, W, 0, 0), Y(11, 11, 2, BRN, 0, 10.5), O(7, 2.2, W, 14, 1)], -2, 29), ...steam(-2, 40, 0), B(30, 24, 4, SKY, -16, -18, 20, 1), B(17, 34, 4, "#7a4a24", 20, -28, 20, 1), LN([[-31, -18, 23], [-1, -18, 23]], 1, W)],
  hospital: () => [B(72, 62, 40, W, 0, -15, 0, 3), B(34, 30, 34, W, 0, 28, 0, 3), B(7, 21, 4, RED, 0, 28, 18, 1.2), B(21, 7, 4, RED, 0, 28, 18.4, 1.2), ...win3([-23, 23], [0, -19], 20, 12, 11), B(20, 25, 4, SKY, 0, -34, 20, 1), LN([[0, -23, 23], [0, -45, 23]], 0.8, DGRY)],
  bank: () => [X("M6 34L50 6L94 34Z", 36, GRY, 0, 2), B(84, 8, 38, W, 0, 13, 0, 2), ...[-28, -9.5, 9.5, 28].map((x) => Y(5, 6, 40, W, x, -11, 10)), B(70, 40, 18, GRY, 0, -11, -8, 2), B(84, 8, 40, GRY, 0, -34, 0, 2), B(92, 7, 46, DGRY, 0, -41, 0, 2), rot(Y(7, 7, 4, GLD, 0, 24, 19), PI / 2)],
  park: () => [Y(46, 46, 6, "#8fd06b", 0, -34), Y(4, 5, 34, BRN, -18, -16), S(20, GRN, -18, 12), S(13, GRN, -32, 0, 4), S(14, GRN, -4, 2, 4), B(38, 6, 16, TAN, 18, -20, 8, 2), B(38, 14, 4, TAN, 18, -8, 0, 1.5), ...[3, 33].map((x) => B(4, 12, 14, BRN, x, -27, 8, 1))],
  beach: () => [Y(46, 46, 6, "#f7d58a", 0, -36), S(44, "#4fb2ff", 0, -36, -14, 1, 0.14, 0.6), LN([[-4, -34], [4, 14]], 2.4, BRN), rot(G([DOME(34, RED), ...[0, 1, 2, 3].map((i) => mesh(new (T3().SphereGeometry)(34.6, 8, 16, i * PI / 2, PI / 4, 0, PI / 2), W))], 4, 10), 0, 0, -0.15), S(10, YEL, 30, -24, 14), S(8, YEL, 30, 36, -10)],
  mountain: () => [K(36, 72, "#6f8f6a", -14, -8, -4, 7), K(14.5, 29, W, -14, 14, -4, 7), K(30, 54, "#86a87f", 20, -17, 14, 7), K(12, 21.6, W, 20, 0, 14, 7), S(9, YEL, 30, 30, -8)],
  /* transport */
  car: () => [B(88, 24, 42, RED, 0, -10, 0, 9), B(48, 24, 38, RED, -4, 10, 0, 11), ...[20, -20].flatMap((z) => [B(19, 15, 3, SKY, -15, 11, z, 3), B(17, 15, 3, SKY, 7, 11, z, 3)]), B(3, 14, 30, SKY, 20, 10, 0, 1.4), S(5, YEL, 43, -8, 13), S(5, YEL, 43, -8, -13), ...[-27, 27].flatMap((x) => [-21, 21].map((z) => wheel(x, -22, z, 12)))],
  motorbike: () => [wheel(-30, -22, 0, 18, 10), wheel(30, -22, 0, 18, 10), B(40, 20, 18, RED, 2, -4, 0, 9), B(28, 9, 14, BLK, -18, 6, 0, 4), LN([[30, -22], [20, 14], [12, 22]], 3.5, DGRY), LN([[12, 22, -12], [12, 22, 12]], 2.6, BLK), LN([[-30, -22], [-4, -12], [8, -18]], 3.5, DGRY), S(6, YEL, 25, 10, 0)],
  bicycle: () => [...[-30, 30].map((x) => spin(G([O(19, 2.6, BLK, 0, 0), ...[0, 1, 2].map((i) => rot(B(36, 1.4, 1.4, GRY), 0, 0, i * PI / 3))], x, -16), -4)), LN([[-30, -16], [-10, 10], [20, 10], [-2, -16], [-30, -16]], 2.6, BLU), LN([[-14, 16], [-2, -16]], 2.6, BLU), LN([[30, -16], [18, 18], [30, 22]], 2.6, BLU), B(17, 5, 8, BLK, -15, 18, 0, 2), S(4.5, GRY, -2, -16)],
  bus: () => [B(88, 54, 38, YEL, 0, 2, 0, 10), ...[-28, -9, 10].flatMap((x) => [19, -19].map((z) => B(15, 18, 3, SKY, x, 12, z, 2))), B(12, 34, 3, SKY, 31, 4, 19, 2), B(3, 24, 30, SKY, 43.5, 12, 0, 1.4), B(89, 6, 39, ORG, 0, -10, 0, 2), ...[-26, 24].flatMap((x) => [-19, 19].map((z) => wheel(x, -26, z, 11)))],
  train: () => [B(56, 74, 46, BLU, 0, 4, 0, 16), ...[-13, 13].map((x) => B(19, 24, 3, SKY, x, 18, 23, 4)), B(57, 6, 47, W, 0, -3, 0, 2), S(5.5, YEL, -15, -19, 23), S(5.5, YEL, 15, -19, 23), B(30, 8, 20, DGRY, 0, -37, 8), ...[-22, 22].map((x) => LN([[x, -46, 26], [x * 0.7, -40, -20]], 2, DGRY))],
  plane: () => [anim(rot(G([rot(G([mesh(new (T3().CapsuleGeometry)(11, 66, 10, 24), "#e8f1fb", 0, 0, 0)]), 0, 0, -PI / 2), rot(B(22, 4, 94, "#e8f1fb", 2, -2, 0, 2), 0, 0, 0), B(14, 3.5, 40, BLU, -34, 1, 0, 1.6), X("M12 50L8 24H20L32 50Z", 4, RED, 0, 1), ...[-34, -20, 20, 34].length ? [-24, 24].map((z) => rot(Y(5.5, 5.5, 16, BLU, 6, -9, z), 0, 0, PI / 2)) : [], ...[-18, -6, 6, 18].map((x) => S(3, SKY, x, 3, 10.4))]), 0.28, -0.45, 0.22), (t, o) => { o.rotation.x = 0.28 + Math.sin(t * 2) * 0.18; o.position.y = Math.sin(t * 2.4) * 4; })],
  ship: () => [anim(G([X("M6 54H94L80 82H20Z", 36, NAVY, 0, 4), B(52, 20, 28, W, -2, 6, 0, 4), B(11, 24, 11, RED, -8, 26, 0, 4), ...[-18, -2, 14].map((x) => S(4, SKY, x, 6, 14.5, 1, 1, 0.5))]), (t, o) => o.rotation.z = Math.sin(t * 2.2) * 0.08), ...[-30, -10, 10, 30].map((x, i) => anim(S(14, "#4fb2ff", x, -32, 12, 1.2, 0.6, 0.8), (t, o) => o.position.y = -32 + Math.sin(t * 4 + i * 1.6) * 3))],
  /* clothing */
  shirt: () => [X("M34 8L8 22L19 46L30 40V92H70V40L81 46L92 22L66 8Q50 26 34 8Z", 14, BLU), LN([[0, 30, 8], [0, -38, 8]], 0.9, W), ...[18, 2, -14, -30].map((y) => S(2.4, W, 0, y, 8))],
  robe: () => [X("M38 6L20 16L6 58L22 63L30 40L23 94H77L70 40L78 63L94 58L80 16L62 6Q50 18 38 6Z", 14, "#f4f2ec"), LN([[0, 34, 8], [0, 6, 8]], 1.4, GLD), S(2.4, GLD, 0, 25, 8), S(2.4, GLD, 0, 14, 8), LN([[-11, 42, 7], [0, 35, 8], [11, 42, 7]], 1.3, GLD)],
  shoes: () => [...[[-6, -16, 16], [8, 8, -14]].map(([x, y, z], i) => G([B(70, 9, 30, BLK, 4, -13, 0, 3), S(20, BRN, 18, -5, 0, 1.3, 0.65, 0.72), Y(14, 17, 34, BRN, -16, 6, 0), rot(O(13, 2.6, "#c58c52", -16, 23), PI / 2), LN([[-4, 6, 13], [8, 2, 13]], 1.4, CRM), LN([[-4, 12, 13], [6, 8, 13]], 1.4, CRM)], x, y, z))],
  hat: () => [Y(46, 48, 6, TAN, 0, -18), Y(24, 28, 30, "#efc480", 0, -1), S(24, "#efc480", 0, 13, 0, 1, 0.55, 1), Y(28, 28.8, 11, RED, 0, -9)],
  glasses: () => [...[-23, 23].flatMap((x) => [O(18, 3.6, INK, x, 0), rot(Y(17, 17, 2, "#bfe4ff", x, 0), PI / 2), LN([[x - 8, 3, 3], [x, 10, 3]], 1.6, W), LN([[x * 1.78, 2, 0], [x * 1.95, 8, -22], [x * 1.9, 0, -40]], 2.6, INK)]), LN([[-6, 4], [0, 8], [6, 4]], 2.4, INK)],
  watch: () => [B(28, 34, 9, BRN, 0, 33, -4, 4), B(28, 34, 9, BRN, 0, -33, -4, 4), rot(Y(28, 28, 14, GLD), PI / 2), rot(Y(22, 22, 3, W, 0, 0, 7.5), PI / 2), LN([[0, 0, 10], [0, 15, 10]], 1.6, INK), spin(G([LN([[0, 0], [12, 0]], 1.6, RED)], 0, 0, 11), -2.5), S(2.6, INK, 0, 0, 11), B(8, 10, 8, GLD, 31, 0, 0, 2)],
  /* weather and nature */
  sun: () => [S(26, YEL), spin(G(Array.from({ length: 8 }, (_, i) => rot(G([rot(K(7, 17, ORG, 0, 39), 0)]), 0, 0, i * PI / 4))), 0.9), S(3.4, INK, -8, 5, 25), S(3.4, INK, 8, 5, 25), O(9, 2, INK, 0, -4, 25, PI).rotateZ(PI)],
  rain: () => [S(20, "#aebbd0", -20, 12), S(27, "#aebbd0", 4, 20), S(18, "#aebbd0", 28, 10), B(70, 18, 30, "#aebbd0", 2, 3, 0, 9), ...[-18, 4, 26].map((x, i) => anim(G([S(5, "#4fb2ff"), K(4.4, 10, "#4fb2ff", 0, 7)], x, -20, 4), (t, o) => { const u = (t * 1.3 + i * 0.37) % 1; o.position.y = -12 - u * 30; o.scale.setScalar(1.1 - u * 0.4); }))],
  cloud: () => [S(22, W, -24, 0), S(30, W, 2, 10), S(21, W, 29, -1), B(76, 26, 34, W, 2, -9, 0, 13), S(3.4, INK, -7, 3, 30), S(3.4, INK, 11, 3, 30), O(8, 1.8, INK, 2, -5, 29, PI).rotateZ(PI)],
  moon: () => [X("M62 6C20 2 2 46 14 70C26 98 70 102 94 70C62 82 38 62 40 40C42 22 50 12 62 6Z", 18, YEL, 0, 6), ...[[24, 24, 11], [38, 4, 7]].map(([x, y, r], i) => anim(G([X(STARP(50, 50, r), 7, CRM, 0, 2)], x, y), (t, o) => { o.rotation.y = t * 2 + i; o.scale.setScalar(1 + Math.sin(t * 5 + i * 2) * 0.18); }))],
  tree: () => [Y(6, 8, 40, BRN, 0, -24), S(24, GRN, 0, 20), S(19, DGRN, -20, 4), S(19, DGRN, 20, 4), S(17, GRN, 0, 0, 12), S(4, RED, -10, 22, 22), S(4, RED, 16, 10, 17), S(4, RED, -4, 0, 29), Y(20, 24, 4, "#8fd06b", 0, -44)],
  flower: () => [LN([[0, -46], [0, 2]], 3.2, DGRN), rot(S(11, GRN, -12, -24, 0, 1.4, 0.5, 0.4), 0, 0, -0.6), rot(S(11, GRN, 12, -24, 0, 1.4, 0.5, 0.4), 0, 0, 0.6), spin(G([...[0, 1, 2, 3, 4, 5].map((i) => S(14, PNK, 19 * Math.cos(i * PI / 3), 19 * Math.sin(i * PI / 3), 0, 1, 1, 0.45)), S(12, YEL, 0, 0, 5, 1, 1, 0.7)], 0, 18), 0.6)],
  cat: () => [S(32, ORG, 0, 0, 0, 1.12, 0.95, 0.9), ...[-1, 1].flatMap((k) => [rot(K(13, 26, ORG, k * 22, 29, 0, 4), 0, 0, -k * 0.35), rot(K(6.5, 15, PNK, k * 21, 28, 7, 4), 0, 0, -k * 0.35), anim(S(5, INK, k * 13, 4, 28), (t, o) => o.scale.y = (t % 1.7) < 0.12 ? 0.15 : 1.2), S(10, CRM, k * 7, -12, 26, 1, 0.8, 0.6), LN([[k * 20, -10, 27], [k * 44, -6, 22]], 0.8, INK), LN([[k * 20, -15, 27], [k * 43, -18, 22]], 0.8, INK)]), S(3.6, PNK, 0, -7, 33)],
  bird: () => [anim(G([S(28, BLU, -4, -6, 0, 1.15, 1, 0.95), S(19, BLU, 16, 22), S(20, SKY, -2, -14, 10, 1, 0.9, 0.85), S(5.5, W, 24, 27, 15), S(2.8, INK, 26, 27, 19.5), rot(K(8, 18, ORG, 40, 20, 0), 0, 0, -PI / 2), rot(S(14, BLU, -38, -2, 0, 1.4, 0.4, 0.8), 0, 0, -0.5), ...[24, -24].map((z) => anim(G([S(18, NAVY, -8, -4, 0, 1.15, 0.65, 0.2)], 0, 0, z), (t, o) => o.rotation.z = Math.sin(t * 11) * 0.35))]), (t, o) => o.position.y = Math.sin(t * 5.5) * 3), LN([[-8, -34], [-8, -46]], 2, ORG), LN([[8, -34], [8, -46]], 2, ORG)],
  /* health and sport */
  medicine: () => [Y(22, 22, 52, ORG, -14, -10), Y(19, 19, 14, W, -14, 24), Y(22.8, 22.8, 28, W, -14, -10), B(6, 18, 4, RED, -14, -10, 22, 1), B(18, 6, 4, RED, -14, -10, 22.4, 1), rot(G([mesh(new (T3().CapsuleGeometry)(10, 2, 8, 20), RED, 0, 8), Y(10, 10, 14, W, 0, -7), S(10, W, 0, -14)]), 0, 0, -0.7).translateX(14).translateY(26).translateZ(12)],
  ball: () => [spin(G([S(38, W), ...[[0, 0, 1], [0.89, 0.45, 0], [-0.89, 0.45, 0], [0, -0.45, 0.89], [0, 0.45, -0.89], [0.55, -0.84, 0], [-0.55, -0.84, 0], [0, 1, 0], [0, -0.45, -0.89]].map((v) => { const m = rot(Y(11.5, 11.5, 3, BLK), 0); m.quaternion.setFromUnitVectors(V3([0, 1, 0]), V3(v).normalize()); m.position.copy(V3(v).normalize().multiplyScalar(36.8)); return m; })]), 2.4, "y")],
  dumbbell: () => [anim(rot(G([rot(Y(5, 5, 56, GRY), 0, 0, PI / 2), ...[-1, 1].flatMap((k) => [rot(Y(23, 23, 11, DGRY, k * 26, 0), 0, 0, PI / 2), rot(Y(17, 17, 9, BLK, k * 36, 0), 0, 0, PI / 2), rot(Y(6, 6, 7, GRY, k * 44, 0), 0, 0, PI / 2)])]), 0, 0, 0.3), (t, o) => o.position.y = Math.sin(t * 4) * 6)],
  sneaker: () => [B(84, 12, 34, W, 0, -22, 0, 6), S(24, BLU, 14, -12, 0, 1.45, 0.6, 0.68), Y(15, 19, 30, BLU, -24, -3, 0), rot(O(14, 3, W, -24, 13), PI / 2), ...[-6, 4, 14].map((x, i) => LN([[x - 3, 2 - i * 4, 12], [x + 6, -2 - i * 4, 14]], 1.8, W)), LN([[-34, -14, 18], [-8, -18, 19], [22, -10, 18]], 2.4, YEL)],
  /* feelings and ideas */
  heart: () => [anim(G([X(HEARTP(50, 52, 0.82), 30, RED, 0, 12), S(6, "#ff9d90", -17, 16, 14, 1.3, 0.8, 0.4)]), (t, o) => o.scale.setScalar(1 + Math.pow(Math.max(0, Math.sin(t * 6)), 6) * 0.18))],
  lightbulb: () => [S(28, YEL, 0, 14), Y(19, 12, 18, YEL, 0, -10), Y(13, 13, 16, GRY, 0, -24), rot(O(13.4, 1.8, DGRY, 0, -21), PI / 2), rot(O(13.4, 1.8, DGRY, 0, -28), PI / 2), S(7, DGRY, 0, -33, 0, 1, 0.7, 1), LN([[-8, -6, 27], [-6, 12, 28], [0, 7, 29], [6, 12, 28], [8, -6, 27]], 1.6, ORG), anim(G([-1, 0, 1].flatMap((k) => [LN([[k * 34, 14 + 34 * (1 - Math.abs(k))], [k * 46, 14 + 46 * (1 - Math.abs(k))]], 2.6, GLD)]).concat([-1, 1].map((k) => LN([[k * 27, 38], [k * 36, 47]], 2.6, GLD)))), (t, o) => o.visible = (t * 2) % 1 < 0.7)],
  question: () => [O(19, 9, PUR, 0, 17, 0, PI * 1.45).rotateZ(-PI * 0.45), LN([[2.6, -1], [0, -6], [0, -14]], 9, PUR), S(10, PUR, 0, -34), S(9, PUR, -18.8, 19.8)],
  fire: () => [anim(G([X("M54 4Q58 26 72 36Q92 52 82 76Q74 96 50 96Q26 96 18 74Q12 52 30 34Q32 46 40 48Q34 24 54 4Z", 22, ORG, 0, 8), anim(X("M50 44Q70 64 64 78Q58 90 50 90Q42 90 36 78Q34 66 42 58Q42 66 48 66Q44 54 50 44Z", 14, YEL, 12, 4), (t, o) => o.scale.y = 1 + Math.sin(t * 13) * 0.1)]), (t, o) => { o.scale.y = 1 + Math.sin(t * 9) * 0.06; o.scale.x = 1 - Math.sin(t * 9) * 0.04; })],
  star: () => [X(STARP(50, 54, 50), 24, GLD, 0, 8), X(STARP(50, 54, 24), 6, YEL, 12, 2), S(3.6, INK, -8, 0, 17), S(3.6, INK, 8, 0, 17), O(8, 1.8, INK, 0, -8, 17, PI).rotateZ(PI)],
  trophy: () => [Y(27, 13, 40, GLD, 0, 18), rot(O(25.5, 3, YEL, 0, 37), PI / 2), O(13, 3.6, GLD, -26, 22, 0, PI).rotateZ(PI / 2), O(13, 3.6, GLD, 26, 22, 0, PI).rotateZ(-PI / 2), Y(5, 5, 20, GLD, 0, -12), Y(17, 20, 8, GLD, 0, -25), B(46, 14, 34, BRN, 0, -36, 0, 3), X(STARP(50, 30, 11), 6, YEL, 22, 1.5)],
  zzz: () => [[-18, -22, 1], [6, 2, 0.78], [26, 24, 0.58]].map(([x, y, s], i) => anim(G([X("M30 30H70V42L48 58H70V70H30V58L52 42H30Z", 14, BLU, 0, 4)], x, y), (t, o) => { o.scale.setScalar(s * (1 + Math.sin(t * 3 - i) * 0.14)); o.position.y = y + Math.sin(t * 3 - i) * 4; })),
  check: () => [...badge(GRN), LN([[-22, 0, 11], [-6, -16, 11], [23, 16, 11]], 7, W)],
  cross: () => [...badge(RED), LN([[-17, -17, 11], [17, 17, 11]], 7, W), LN([[17, -17, 11], [-17, 17, 11]], 7, W)]
};

/* what makes each one appear: English | Arabic (fusha and common dialect words).
   "_word" = multi word phrase with "_" for the space. */
const WORDS = {
  rice: ["rice kabsa biryani machboos mandi lunch dinner", "رز ارز كبسة برياني مندي مجبوس مكبوس غداء غدا عشاء عشا كشري"],
  friedrice: ["fried_rice", "رز_مقلي ارز_مقلي"],
  noodles: ["noodles noodle pasta spaghetti ramen", "معكرونة مكرونة نودلز اندومي باستا سباغيتي شعيرية"],
  bread: ["bread toast loaf bakery", "خبز خبزة عيش رغيف توست مخبز صمون"],
  burger: ["burger burgers hamburger sandwich", "برجر برغر همبرجر همبرغر ساندويتش سندويش شطيرة"],
  pizza: ["pizza", "بيتزا"],
  chicken: ["chicken", "دجاج دجاجة فراخ جاج دياي"],
  meat: ["meat steak beef lamb kebab barbecue bbq", "لحم لحمة كباب مشاوي مشوي ستيك"],
  fish: ["fish seafood", "سمك سمكة اسماك"],
  egg: ["egg eggs omelette breakfast", "بيض بيضة اومليت فطور افطار ريوق"],
  salad: ["salad vegetables veggies", "سلطة خضار خضروات تبولة"],
  soup: ["soup broth", "شوربة حساء مرق مرقة"],
  fruit: ["fruit fruits apple apples orange oranges mango banana grapes", "فواكه فاكهة تفاح تفاحة برتقال مانجو موز عنب بطيخ"],
  dates: ["dates", "تمر تمرة تمور رطب"],
  cake: ["cake dessert sweets birthday", "كيك كيكة كعك كعكة حلوى حلويات حلا كنافة عيد_ميلاد"],
  icecream: ["ice_cream icecream gelato", "ايس_كريم ايسكريم بوظة جيلاتي مثلجات"],
  chocolate: ["chocolate", "شوكولاتة شوكولا شكولاته"],
  water: ["water thirsty", "ماء ماي مويه موية ميه مياه عطشان"],
  coffee: ["coffee espresso latte cappuccino", "قهوة قهوه كوفي لاتيه اسبريسو كابتشينو"],
  tea: ["tea", "شاي شاهي تشاي اتاي"],
  juice: ["juice lemonade smoothie", "عصير عصاير ليموناضة"],
  milk: ["milk", "حليب لبن"],
  soda: ["soda cola pepsi soft_drink", "بيبسي كولا مشروب_غازي صودا"],
  house: ["house home apartment", "بيت منزل دار شقة حوش"],
  door: ["door doorbell knock", "باب ابواب جرس"],
  bed: ["bed bedroom pillow", "سرير فراش مخدة وسادة غرفة_النوم"],
  sofa: ["sofa couch", "كنبة كنب اريكة صوفا"],
  table: ["table desk", "طاولة طاوله ترابيزة سفرة"],
  chair: ["chair seat", "كرسي كراسي"],
  tv: ["tv television movie netflix series", "تلفزيون تلفاز تليفزيون مسلسل فيلم"],
  fridge: ["fridge refrigerator freezer", "ثلاجة تلاجة فريزر براد"],
  stove: ["stove oven cook cooking kitchen", "فرن بوتاجاز طباخ طبخ اطبخ نطبخ تطبخ مطبخ"],
  lamp: ["lamp lights light_bulb electricity", "مصباح لمبة لمبه كهرباء كهربا"],
  clock: ["clock hour late alarm what_time", "ساعة وقت متأخر تأخرت تاخرت منبه موعد"],
  key: ["key keys password", "مفتاح مفاتيح مفتاحي"],
  fan: ["fan", "مروحة"],
  ac: ["ac air_conditioner conditioning", "مكيف تكييف كنديشن"],
  washer: ["laundry washing_machine", "غسالة غسيل"],
  phone: ["phone mobile iphone call whatsapp message app", "جوال هاتف تلفون تليفون موبايل ايفون واتساب رسالة اتصل اتصال تطبيق"],
  laptop: ["laptop computer pc website internet online", "لابتوب كمبيوتر حاسوب حاسب انترنت موقع اونلاين"],
  headphones: ["headphones earphones headset airpods music song podcast", "سماعة سماعات موسيقى اغنية بودكاست"],
  camera: ["camera photo photos picture video selfie", "كاميرا صورة صور تصوير فيديو سيلفي"],
  mic: ["mic microphone voice sing", "مايك ميكروفون صوت صوتك غني"],
  charger: ["charger battery charge", "شاحن بطارية اشحن شحن"],
  book: ["book books read reading study story quran", "كتاب كتب اقرأ قراءة قصة مكتبة قرآن مصحف مذاكرة ادرس دراسة"],
  pen: ["pen pencil write writing sign", "قلم اقلام اكتب كتابة وقع"],
  bag: ["bag backpack luggage suitcase", "شنطة شنطه حقيبة حقيبه جنطة"],
  chart: ["chart sales profit growth business statistics marketing", "مبيعات ارباح ربح نمو احصائيات تسويق تجارة مشروع"],
  document: ["document file paper contract report exam", "ملف مستند ورقة اوراق عقد تقرير امتحان اختبار"],
  calendar: ["calendar date appointment tomorrow weekend week month year holiday", "تقويم تاريخ بكرة بكره بكرا باجر غدوة اسبوع شهر سنة اجازة عطلة"],
  cash: ["money cash salary dollar dollars riyal riyals dirham pay paid", "فلوس مال مصاري دراهم ريال ريالات درهم دينار جنيه راتب دفع ادفع"],
  coins: ["coin coins savings save_money cheap", "نقود قروش هلل فكة ادخار وفر رخيص"],
  wallet: ["wallet purse", "محفظة محفظتي بوك جزدان"],
  card: ["card credit_card visa", "بطاقة فيزا مدى كرت"],
  cart: ["cart shopping supermarket grocery groceries", "عربة عربية_التسوق سوبرماركت بقالة اغراض مقاضي تسوق"],
  shoppingbag: ["shop_online mall buy bought purchase", "مول اشتري اشتريت شراء نشتري طلبية"],
  gift: ["gift gifts present surprise", "هدية هديه هدايا مفاجأة"],
  pricetag: ["price discount sale offer expensive", "سعر اسعار خصم تخفيض تخفيضات عرض عروض غالي"],
  receipt: ["receipt bill invoice", "فاتورة فاتوره ايصال"],
  office: ["office work job company meeting boss", "مكتب دوام شغل وظيفة شركة اجتماع مدير"],
  school: ["school class teacher student university college", "مدرسة مدرسه جامعة معلم طالب طلاب كلية"],
  mosque: ["mosque pray prayer masjid friday", "مسجد جامع صلاة صلاه اصلي نصلي الجمعة اذان المغرب العشاء الفجر"],
  shop: ["shop store market souq", "محل دكان متجر سوق بقال"],
  restaurant: ["restaurant menu order_food eat eating hungry food meal", "مطعم منيو جوعان جوعانة جعان اكل الاكل ناكل نأكل تاكل ياكل نتغدى نتعشى وجبة طعام"],
  cafe: ["cafe café coffee_shop", "كافيه مقهى قهوجي"],
  hospital: ["hospital clinic doctor nurse sick", "مستشفى عيادة طبيب دكتور ممرضة مريض تعبان"],
  bank: ["bank atm loan transfer", "بنك مصرف صراف قرض تحويل حوالة"],
  park: ["park garden picnic", "حديقة حديقه منتزه بستان كشتة"],
  beach: ["beach sea ocean swim swimming", "بحر شاطئ شاطي سباحة اسبح"],
  mountain: ["mountain mountains hiking camping desert", "جبل جبال تخييم مخيم البر"],
  car: ["car drive driving taxi uber traffic", "سيارة سياره عربيتي عربيتك تاكسي اوبر زحمة اسوق سواقة موتر"],
  motorbike: ["motorbike motorcycle scooter delivery", "دراجة_نارية دباب موتوسيكل موتور توصيل مندوب"],
  bicycle: ["bicycle bike cycling", "دراجة سيكل عجلة بسكليت"],
  bus: ["bus", "باص حافلة اتوبيس"],
  train: ["train metro station", "قطار مترو محطة"],
  plane: ["plane airplane flight airport travel trip fly", "طيارة طائرة مطار سفر اسافر نسافر مسافر رحلة"],
  ship: ["ship boat cruise", "سفينة قارب مركب لنج"],
  shirt: ["shirt t_shirt clothes clothing wear", "قميص تيشيرت ملابس هدوم"],
  robe: ["dress thobe abaya robe", "ثوب دشداشة كندورة عباية عباءة فستان جلابية"],
  shoes: ["shoes shoe boots sandals", "جزمة حذاء احذية نعال صندل"],
  hat: ["hat cap", "قبعة طاقية كاب"],
  glasses: ["glasses sunglasses", "نظارة نظاره نظارات"],
  watch: ["wristwatch", "ساعة_يد"],
  sun: ["sun sunny hot summer morning weather", "شمس الشمس حر الصيف صيف صباح الجو"],
  rain: ["rain raining rainy umbrella winter", "مطر امطار تمطر مظلة شمسية الشتاء شتاء"],
  cloud: ["cloud clouds cloudy sky", "غيم غيوم سحاب السماء"],
  moon: ["moon night tonight stars ramadan eid", "قمر الليل الليلة ليلة نجوم رمضان العيد هلال"],
  tree: ["tree trees forest farm palm", "شجرة شجر اشجار نخلة نخل مزرعة غابة"],
  flower: ["flower flowers rose", "وردة ورد ورود زهرة زهور"],
  camel: ["camel camels", "جمل الجمل ناقة ابل بعير"],
  donkey: ["donkey donkeys", "حمار حمير جحش"],
  goat: ["goat goats", "عنز عنزة ماعز معز تيس"],
  sheep: ["sheep lambs", "خروف خرفان غنم اغنام نعجة طلي"],
  horse: ["horse horses", "حصان خيل خيول فرس"],
  cow: ["cow cows", "بقرة بقر ثور"],
  rooster: ["rooster hen chickens", "ديك ديوك دجاجتي"],
  cat: ["cat cats kitten", "قطة قطه بسة قطوة"],
  bird: ["bird birds falcon parrot", "طير طيور عصفور صقر ببغاء حمامة"],
  medicine: ["medicine pill pills pharmacy headache fever", "دواء دوا ادوية علاج صيدلية حبوب صداع حمى"],
  ball: ["ball football soccer match game goal", "كرة كورة مباراة ماتش ملعب هدف"],
  dumbbell: ["gym workout exercise fitness muscles diet", "جيم تمرين تمارين رياضة نادي عضلات رجيم"],
  sneaker: ["running run jog jogging walk sneakers", "جري اجري نركض اركض مشي نتمشى"],
  heart: ["love heart miss_you marriage wedding", "حب احب نحب تحب قلبي قلب حبيبي زواج عرس اشتقت"],
  lightbulb: ["idea ideas think solution", "فكرة فكره افكار افكر حل"],
  question: ["question why how_come what_if", "سؤال سوال ليش لماذا ليه"],
  fire: ["fire amazing awesome trending smoke", "نار حريق دخان رهيب خرافي ولعت"],
  star: ["star excellent great perfect best wow", "نجمة ممتاز رائع عظيم احسن افضل تحفة"],
  trophy: ["win winner won trophy champion success congratulations prize", "فاز فزنا فوز كأس بطل نجاح نجحت مبروك جائزة"],
  zzz: ["sleep sleeping sleepy tired nap", "نوم نايم انام ننام نعسان تعبت"],
  check: ["yes done correct agreed deal sure", "تمام صح اكيد موافق خلاص ابشر"],
  cross: ["never wrong forgot lost problem cancel", "لا_لا غلط خطأ نسيت ضاع ضيعت مشكلة ممنوع"]
};
/* broad words: dropped when the same line names something specific */
const WEAK = new Set(["restaurant", "check", "cross", "question", "star", "fire", "clock", "calendar", "sun", "house"]);
/* for the AI script: ids it may hint per line */
const IDS = Object.keys(ART);

const norm = (s) => s.toLowerCase().replace(/[\u064B-\u065F\u0670\u0640]/g, "").replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/ؤ/g, "و").replace(/ئ/g, "ي").replace(/é/g, "e");
const INDEX = [new Map(), new Map()]; // latin, arabic
const PHRASE = [];
for (const [id, groups] of Object.entries(WORDS)) groups.forEach((g, gi) => g.split(" ").forEach((w) => {
  const k = norm(w.replace(/_/g, " ")), ar = gi === 1;
  if (k.includes(" ")) PHRASE.push([k.split(" "), id, ar]);
  else if (!INDEX[ar ? 1 : 0].has(k)) INDEX[ar ? 1 : 0].set(k, id);
}));

const PRE = ["وبال", "وال", "فال", "بال", "كال", "هال", "عال", "لل", "ال", "و", "ف", "ب", "ل", "ع"];
const SUF = ["تها", "تهم", "تنا", "تكم", "تي", "تك", "ته", "ها", "هم", "نا", "كم", "ين", "ات", "ي", "ك", "ه"];
function arVariants(w) {
  const stems = [w];
  for (const p of PRE) if (w.startsWith(p) && w.length - p.length >= (p.length > 1 ? 2 : 3)) stems.push(w.slice(p.length));
  const out = [...stems];
  for (const s of stems) for (const x of SUF) if (s.endsWith(x) && s.length - x.length >= 3) {
    const b = s.slice(0, -x.length);
    out.push(b);
    if (x[0] === "ت" || x === "ات") out.push(b + "ه");
  }
  return out;
}
function enVariants(w) {
  const out = [w];
  if (w.endsWith("'s")) out.push(w.slice(0, -2));
  if (w.endsWith("es") && w.length > 4) out.push(w.slice(0, -2));
  if (w.endsWith("s") && w.length > 3) out.push(w.slice(0, -1));
  return out;
}
const tokens = (text) => text.trim().split(/\s+/).map((w) => norm(w).replace(/[^\p{L}\p{N}' ]+/gu, ""));
const isAr = (w) => /[\u0600-\u06FF]/.test(w);
/* [{ id, word }] in speaking order: at most two per line, the specific ones first */
function match(text, hint) {
  const T = tokens(text || ""), found = [], used = new Set();
  /* "بالمية" / "في المية" is "percent", not water */
  T.forEach((w, i) => { if (w === "بالميه" || (w === "الميه" && T[i - 1] === "في")) T[i] = ""; });
  const arPre = (w, k) => w === k || arVariants(w).includes(k);
  for (const [ks, id, ar] of PHRASE) for (let i = 0; i + ks.length <= T.length; i++) {
    if (ks.every((k, j) => !used.has(i + j) && (ar ? arPre(T[i + j], k) : T[i + j] === k))) {
      found.push({ id, word: i });
      ks.forEach((_, j) => used.add(i + j));
    }
  }
  T.forEach((w, i) => {
    if (used.has(i) || !w) return;
    const ar = isAr(w), map = INDEX[ar ? 1 : 0];
    let id;
    for (const v of ar ? arVariants(w) : enVariants(w)) if (id = map.get(v)) break;
    if (!ar && w === "watch" && /^(a|my|your|his|her|the|new)$/.test(T[i - 1] || "")) id = "watch";
    if (id) found.push({ id, word: i });
  });
  if (hint && ART[hint] && !found.some((f) => !WEAK.has(f.id))) found.push({ id: hint, word: 0 });
  const strong = found.filter((f) => !WEAK.has(f.id)), list = strong.length ? strong : found;
  const seen = new Set();
  return list.sort((a, b) => a.word - b.word).filter((f) => !seen.has(f.id) && seen.add(f.id)).slice(0, 2);
}

/* ---------- rendering: its own small WebGL view, then an ink edge like the characters ---------- */
const SIZE = 440, FILL = 0.78;
let view = null;
function stageView() {
  if (view) return view;
  const THREE = T3();
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1);
  renderer.setSize(SIZE, SIZE, false);
  renderer.setClearColor(0, 0);
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(22, 1, 1, 2000);
  cam.position.set(0, 100, 330);
  cam.lookAt(0, 0, 0);
  scene.add(new THREE.HemisphereLight("#ffffff", "#7a6a8c", 1.7));
  const sun = new THREE.DirectionalLight("#fff4e0", 2.1);
  sun.position.set(-90, 130, 120);
  scene.add(sun);
  const rim = new THREE.DirectionalLight("#bcd8ff", 1.2);
  rim.position.set(120, 40, -80);
  scene.add(rim);
  const canvas = () => { const c = document.createElement("canvas"); c.width = c.height = SIZE; return c; };
  return view = { renderer, scene, cam, ink: canvas(), art: canvas() };
}
const MODELS = {};
const CAMEL_URL = "https://cdn.jsdelivr.net/gh/arobdesign/lab-efek-test@774ab72/studio-arab/models/benda/unta.glb";
let camelAsked = false, camelTurn = 0;
function loadCamel() {
  if (camelAsked || !window.THREE) return;
  camelAsked = true;
  import("https://cdn.jsdelivr.net/npm/three@0.187.0/examples/jsm/loaders/GLTFLoader.js/+esm")
    .then(({ GLTFLoader }) => new GLTFLoader().loadAsync(CAMEL_URL))
    .then((gltf) => {
      const THREE = T3(), body = gltf.scene, box = new THREE.Box3().setFromObject(body), c = box.getCenter(new THREE.Vector3()), s = box.getSize(new THREE.Vector3());
      body.position.sub(c);
      const inner = G([body]);
      /* the model looks along +z; the built animals face +x */
      inner.rotation.y = Math.PI / 2;
      const root = G([inner]);
      root.scale.setScalar(100 * FILL / Math.max(s.x, s.y, s.z * 0.9));
      MODELS.camel = { root, anims: [] };
      camelProto = gltf.scene.clone(true);
      camelProto.position.set(0, 0, 0);
      const holder = G([camelProto]);
      holder.rotation.y = Math.PI / 2;
      camelProto = G([holder]);
      const old = PROPS.get("camel");
      if (old) old.root.visible = false;
    })
    .catch((e) => console.log("camel model", e));
}
/* built once: centred and scaled so every element fills the same frame */
function model(id) {
  if (MODELS[id]) return MODELS[id];
  const THREE = T3(), body = G([ART[id]()]);
  const anims = [];
  body.traverse((o) => o.userData.anim && anims.push(o));
  for (const o of anims) o.userData.anim(0.8, o);
  body.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(body), c = box.getCenter(new THREE.Vector3()), s = box.getSize(new THREE.Vector3());
  body.position.sub(c);
  const root = G([body]);
  root.scale.setScalar(100 * FILL / Math.max(s.x, s.y, s.z * 0.8));
  return MODELS[id] = { root, anims };
}
/* one element at age t (seconds since it appeared), on a transparent SIZE x SIZE canvas */
function render3d(id, t, turn = 0) {
  const v = stageView(), m = model(id);
  for (const o of m.anims) o.userData.anim(t, o);
  const spinIn = Math.pow(1 - Math.min(1, t / 0.6), 3) * -Math.PI * 2;
  if (ANIMALS.has(id)) m.root.rotation.set(0, turn + Math.sin(t * 1.3) * 0.08, 0);
  else m.root.rotation.set(Math.sin(t * 1.9) * 0.05, spinIn + turn + Math.sin(t * 1.7) * 0.5, 0);
  v.scene.add(m.root);
  v.renderer.render(v.scene, v.cam);
  v.scene.remove(m.root);
  const k = v.ink.getContext("2d");
  k.globalCompositeOperation = "source-over";
  k.clearRect(0, 0, SIZE, SIZE);
  for (let i = 0; i < 16; i++) k.drawImage(v.renderer.domElement, 6 * Math.cos(i * Math.PI / 8), 6 * Math.sin(i * Math.PI / 8));
  k.globalCompositeOperation = "source-in";
  k.fillStyle = INK;
  k.fillRect(0, 0, SIZE, SIZE);
  const a = v.art.getContext("2d");
  a.clearRect(0, 0, SIZE, SIZE);
  a.drawImage(v.ink, 0, 0);
  a.drawImage(v.renderer.domElement, 0, 0);
  return v.art;
}

const LINES = new WeakMap();
function itemsOf(line) {
  const key = line.text + "|" + (line.el || "") + "|" + (line.elFor || "");
  let c = LINES.get(line);
  if (!c || c.key !== key) LINES.set(line, c = { key, items: match(line.text, line.elFor === line.text ? line.el : "") });
  if (c.items.some((i) => i.id === "camel")) loadCamel();
  return c.items;
}

/* a free place for the sticker: near the speaker, never over a face */
const SPOTS = [[0.2, 0.2], [0.8, 0.2], [0.5, 0.15], [0.19, 0.36], [0.81, 0.36], [0.19, 0.56], [0.81, 0.56]];
const held = new Map();
function place(key, W0, H, d, heads, speaker, taken) {
  const score = ([fx, fy]) => {
    const x = fx * W0, y = fy * H;
    let s = 0;
    for (const h of heads) s += Math.max(0, d * 0.45 + h.r - Math.hypot(x - h.x, y - h.y)) * 8;
    for (const [tx, ty] of taken) if (Math.abs(tx - fx) < 0.2 && Math.abs(ty - fy) < 0.12) s += 1e6;
    if (speaker) s += Math.hypot(x - speaker.x, y - (speaker.y - speaker.r - d * 0.6)) * 0.35;
    return s + fy * H * 0.05;
  };
  let best = SPOTS[0], bs = Infinity;
  for (const p of SPOTS) { const s = score(p); if (s < bs) { bs = s; best = p; } }
  const old = held.get(key);
  if (old && score(old) < bs + d * 0.9) best = old;
  held.set(key, best);
  return best;
}
const back = (t) => 1 + 2.7 * Math.pow(t - 1, 3) + 1.7 * Math.pow(t - 1, 2);

/* o: { line, key, t (seconds into the line), times (seconds per word), heads [{x,y,r}], speaker {x,y,r} } */
function draw(g, W0, H, o) {
  if (!window.THREE) return;
  const items = itemsOf(o.line).filter((i) => !ANIMALS.has(i.id));
  if (!items.length) return;
  const taken = [], wide = W0 > H, d = (wide ? H * 0.27 : W0 * (items.length > 1 ? 0.29 : 0.34));
  items.forEach((it, n) => {
    const at = Math.max(0, Math.min((o.times[it.word] ?? 0) - 0.08, o.line.dur - 0.9)), age = o.t - at;
    const key = o.key + ":" + n;
    const left = o.line.dur - o.t;
    if (age < 0) return;
    const [fx, fy] = place(key, W0, H, d, o.heads, o.speaker, taken);
    taken.push([fx, fy]);
    const k = back(Math.min(1, age / 0.34)), out = Math.min(1, Math.max(0, left / 0.16));
    const s = d * 1.3 * k * (0.7 + 0.3 * out);
    g.save();
    g.globalAlpha = Math.min(1, age / 0.1) * out;
    g.translate(fx * W0, fy * H + Math.sin(age * 3.2 + n) * d * 0.035);
    g.rotate(Math.sin(age * 2.1) * 0.04);
    g.shadowColor = "rgba(20,10,30,.45)";
    g.shadowBlur = d * 0.08;
    g.shadowOffsetY = d * 0.06;
    g.drawImage(render3d(it.id, age, n ? -0.35 : 0.15), -s / 2, -s / 2, s, s);
    g.shadowColor = "transparent";
    /* a little burst as it lands */
    if (age < 0.4) {
      g.strokeStyle = "#fff"; g.lineCap = "round"; g.lineWidth = d * 0.035; g.globalAlpha = (1 - age / 0.4);
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4 + 0.3, r = d * (0.55 + age * 0.9);
        g.beginPath(); g.moveTo(Math.cos(a) * r, Math.sin(a) * r); g.lineTo(Math.cos(a) * (r + d * 0.11), Math.sin(a) * (r + d * 0.11)); g.stroke();
      }
    }
    g.restore();
  });
}

/* animals are not stickers: they are real 3D models that walk in and stand on the floor of the set,
   sized against the characters (an adult character is about 1.95 units tall) */
const HEIGHT = { camel: 2.15, horse: 1.75, donkey: 1.35, cow: 1.35, goat: 0.9, sheep: 0.85, rooster: 0.55 };
let camelProto = null;
const PROPS = new Map();
function prop(id) {
  const real = id === "camel" && camelProto, key = id + (real ? "+" : "");
  let p = PROPS.get(key);
  if (p) return p;
  const THREE = T3(), body = real ? camelProto.clone(true) : G([ART[id]()]), anims = [];
  body.traverse((o) => { o.userData.anim && anims.push(o); if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  for (const o of anims) o.userData.anim(2, o);
  body.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(body), c = box.getCenter(new THREE.Vector3()), size = box.getSize(new THREE.Vector3());
  body.position.x -= c.x;
  body.position.y -= box.min.y;
  body.position.z -= c.z;
  const root = G([body]);
  root.scale.setScalar(HEIGHT[id] / size.y);
  root.userData.animal = true;
  PROPS.set(key, p = { root, anims });
  return p;
}
/* list: [{ id, x, z, side, age }] for this frame; age = seconds since it was first mentioned */
function stage(scene, list) {
  for (const p of PROPS.values()) p.root.visible = false;
  for (const a of list) {
    const p = prop(a.id);
    if (p.root.parent !== scene) scene.add(p.root);
    const k = Math.min(1, a.age / 1.2), walk = k < 1;
    for (const o of p.anims) o.userData.anim(walk ? a.age : 2 + a.age, o);
    p.root.visible = true;
    p.root.position.set(a.x + a.side * (a.slide ?? 0.9) * (1 - k), walk ? Math.abs(Math.sin(a.age * 9)) * 0.04 : 0, a.z);
    p.root.rotation.y = a.side > 0 ? Math.PI + 0.55 : -0.55;
  }
}
/* the animals a line talks about, with the word that names each: [{ id, word }] */
function animals(line) {
  return itemsOf(line).filter((i) => ANIMALS.has(i.id));
}

window.SAEL = { IDS, match, draw, render3d, stage, animals, ready: () => !!window.THREE };
})();
