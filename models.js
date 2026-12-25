// Shared 3D models. The home page animates gearset(); the still images are renders of the others.
import * as T from './three.module.min.js';
export { T };
const mat = (c, r = .55, m = 0) => new T.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
const add = (g, geo, m, x = 0, y = 0, z = 0) => {
  const o = new T.Mesh(geo, m); o.position.set(x, y, z);
  o.castShadow = o.receiveShadow = true; g.add(o); return o;
};
const extrude = (s, d, b = .025) => new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: b > 0, bevelSize: b, bevelThickness: b, bevelSegments: 2, curveSegments: 40 });
const hole = (s, x, y, r) => { const p = new T.Path(); p.absarc(x, y, r, 0, Math.PI * 2, true); s.holes.push(p); };

// Tooth outline for n teeth, module .1. Internal gears point their teeth inwards.
function toothPts(n, inner) {
  const m = .1, r = n * m / 2, pts = [], half = Math.PI * m / 4 - .008, k = Math.tan(20 * Math.PI / 180), s = inner ? -1 : 1;
  const root = r - s * 1.2 * m, tip = r + s * .92 * m;
  for (let i = 0; i < n; i++) {
    const a = i * 2 * Math.PI / n, wr = (half + 1.2 * m * k) / root, wt = (half - .92 * m * k) / tip;
    for (const [d, q] of [[-wr, root], [-wt, tip], [wt, tip], [wr, root]]) pts.push(new T.Vector2(Math.cos(a + d) * q, Math.sin(a + d) * q));
  }
  return pts;
}
export function gearset() {
  const S = 24, P = 18, R = 60, g = new T.Group();
  const dark = mat('#1d1e20', .5), pale = mat('#f4f3ef', .6), steel = mat('#8d9093', .35, .5);
  const ring = new T.Shape(); ring.absarc(0, 0, 3.55, 0, Math.PI * 2);
  ring.holes.push(new T.Path(toothPts(R, true)));
  for (let i = 0; i < 12; i++) hole(ring, Math.cos(i * Math.PI / 6 + .26) * 3.33, Math.sin(i * Math.PI / 6 + .26) * 3.33, .085);
  add(g, extrude(ring, .7), dark);
  const sunS = new T.Shape(toothPts(S)); hole(sunS, 0, 0, .42);
  for (let i = 0; i < 6; i++) hole(sunS, Math.cos(i * Math.PI / 3) * .75, Math.sin(i * Math.PI / 3) * .75, .13);
  const sun = add(g, extrude(sunS, .62), pale, 0, 0, .08);
  const plS = new T.Shape(toothPts(P)); hole(plS, 0, 0, .26);
  for (let i = 0; i < 5; i++) hole(plS, Math.cos(i * Math.PI * .4) * .53, Math.sin(i * Math.PI * .4) * .53, .13);
  const pg = extrude(plS, .62), pin = new T.CylinderGeometry(.25, .25, .95, 32).rotateX(Math.PI / 2), hex = new T.CylinderGeometry(.13, .13, .06, 6).rotateX(Math.PI / 2);
  const planets = [0, 1, 2].map(() => { const o = add(g, pg, pale, 0, 0, .08), p = add(g, pin, steel), h = add(g, hex, dark); return [o, p, h]; });
  g.userData.turn = t => {
    sun.rotation.z = t; const c = t * S / (S + R);
    planets.forEach(([o, p, h], i) => {
      const f = c + i * 2 * Math.PI / 3, x = Math.cos(f) * 2.1, y = Math.sin(f) * 2.1;
      o.position.set(x, y, .08); p.position.set(x, y, .42); h.position.set(x, y, .9);
      o.rotation.z = f + Math.PI - (2 * Math.PI / P) * (.5 - S * (f - t) / (2 * Math.PI)); h.rotation.z = c;
    });
  };
  g.userData.turn(.35); return g;
}
const tube = (g, pts, r, m) => add(g, new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p)), false, 'catmullrom', .15), 160, r, 10), m);
export function respooler() {
  const g = new T.Group(), dark = mat('#1d1e20'), pale = mat('#efeeea', .6), fil = mat('#ffc400', .4), steel = mat('#9a9da0', .3, .6);
  const spool = (x, y, full) => {
    const s = new T.Shape(); s.absarc(0, 0, 1.5, 0, Math.PI * 2); hole(s, 0, 0, .34);
    for (let i = 0; i < 6; i++) hole(s, Math.cos(i * 1.047 + .3) * .98, Math.sin(i * 1.047 + .3) * .98, .26);
    for (const z of [-.55, .45]) add(g, extrude(s, .08), full ? dark : pale, x, y, z);
    const n = 13; for (let i = 0; i < n; i++) add(g, new T.TorusGeometry(full ? 1.22 : .72, .042, 8, 90), fil, x, y, -.4 + i * .8 / (n - 1));
    add(g, new T.CylinderGeometry(full ? 1.2 : .7, full ? 1.2 : .7, .86, 60).rotateX(Math.PI / 2), fil, x, y, 0);
    add(g, new T.CylinderGeometry(.2, .2, 2.1, 30).rotateX(Math.PI / 2), steel, x, y, 0);
    const u = new T.Shape(); u.moveTo(-.75, 0); u.lineTo(.75, 0); u.lineTo(.3, y); u.absarc(0, y, .32, 0, Math.PI); u.closePath();
    for (const z of [-.95, .8]) add(g, extrude(u, .12), dark, x, 0, z);
  };
  add(g, new T.BoxGeometry(8.2, .22, 2.5), dark, 0, -.11, 0);
  spool(-2.35, 1.85, true); spool(2.35, 1.85, false);
  add(g, new T.BoxGeometry(.9, .9, .9), pale, 3.35, .45, 1.55);
  const arm = add(g, new T.BoxGeometry(.16, 2.5, .12), steel, .28, 1.35, .3); arm.rotation.z = -.22;
  add(g, new T.CylinderGeometry(.16, .16, .7, 24).rotateX(Math.PI / 2), dark, 0, .15, .2);
  add(g, new T.TorusGeometry(.28, .08, 14, 50), pale, .55, 2.55, 0);
  add(g, new T.CylinderGeometry(.24, .24, .12, 40).rotateX(Math.PI / 2), steel, .55, 2.55, 0);
  tube(g, [[-2.1, 3.06, 0], [-1, 3, 0], [.3, 2.86, 0], [.62, 2.86, 0], [.86, 2.6, 0], [1.3, 2.35, 0], [1.85, 2.4, 0]], .035, fil);
  return g;
}
export function fingerboard() {
  const g = new T.Group(), rail = mat('#1d1e20'), c = document.createElement('canvas'); c.width = 1024; c.height = 256;
  const x = c.getContext('2d'); x.fillStyle = '#c99a63'; x.fillRect(0, 0, 1024, 256);
  for (let i = 0; i < 90; i++) { x.strokeStyle = `rgba(105,62,28,${.06 + (i * 7 % 10) / 70})`; x.lineWidth = 1 + i % 3; x.beginPath(); const y0 = i * 2.9; for (let k = 0; k <= 1024; k += 16) x.lineTo(k, y0 + Math.sin(k / 170 + i / 14) * 7 + Math.sin(k / 61 + i) * 1.3); x.stroke(); }
  const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; tex.wrapS = tex.wrapT = T.RepeatWrapping; tex.repeat.set(.3, .5);
  const wood = new T.MeshStandardMaterial({ map: tex, roughness: .65 });
  add(g, new T.BoxGeometry(8.4, 2.9, .3), rail, 0, 0, -.15);
  const block = (w, px, py, slots, h = 1.2) => {
    const s = new T.Shape(), a = w / 2, b = h / 2, r = .12;
    s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.quadraticCurveTo(a, -b, a, -b + r); s.lineTo(a, b - r); s.quadraticCurveTo(a, b, a - r, b); s.lineTo(-a + r, b); s.quadraticCurveTo(-a, b, -a, b - r); s.lineTo(-a, -b + r); s.quadraticCurveTo(-a, -b, -a + r, -b);
    for (const [sx, sw] of slots) { const p = new T.Path(), q = .22, k = sw / 2 - q; p.absarc(sx + k, 0, q, -Math.PI / 2, Math.PI / 2); p.absarc(sx - k, 0, q, Math.PI / 2, Math.PI * 1.5); p.closePath(); s.holes.push(p); }
    add(g, extrude(s, .72, .07), wood, px, py, .08);
    if (slots.length) add(g, new T.BoxGeometry(w - .2, .7, .2), wood, px, py, .12);
  };
  block(2.3, -2.75, .68, [[0, 1.75]]); block(2.9, 0, .68, [[-.72, 1.1], [.72, 1.1]]); block(2.3, 2.75, .68, [[0, 1.75]]);
  block(3.6, -2.1, -.68, [[-.85, 1.45], [.95, 1.1]]); block(3.6, 2.1, -.68, [[.85, 1.45], [-.95, 1.1]]);
  return g;
}
export function cave() {
  const g = new T.Group(), rock = mat('#b9b6ad', .95), back = mat('#a08d74', 1), suit = mat('#e2401b', .7), dark = mat('#17181a'), pale = mat('#f4f3ef');
  const wob = (a, s) => Math.sin(a * 3.1 + s) * .16 + Math.sin(a * 7.3 + s * 2) * .08 + Math.sin(a * 17 + s) * .035;
  const path = [[-3.6, 4.6, .45], [-3.3, 3.4, .5], [-2.5, 2.2, .7], [-1, 1.5, .8], [.6, 1, 1.05], [2.2, .3, 1.45], [2.9, -1.3, 1.3], [1.8, -2.6, .8], [.2, -3.1, .6], [-1.4, -3.4, .7], [-2.4, -4.6, .5]];
  const cu = new T.CatmullRomCurve3(path.map(p => new T.Vector3(p[0], p[1], p[2])));
  const L = [], Rr = []; for (let i = 0; i <= 120; i++) { const t = i / 120, p = cu.getPoint(t), d = cu.getTangent(t), l = Math.hypot(d.x, d.y), nx = -d.y / l, ny = d.x / l; const a = p.z + wob(i / 5, 1), b = p.z + wob(i / 5, 4); L.push([p.x + nx * a, p.y + ny * a]); Rr.push([p.x - nx * b, p.y - ny * b]); }
  const poly = [...L, ...Rr.reverse()].filter(p => Math.abs(p[1]) < 4.45);
  const slab = (z, grow, c) => { const s = new T.Shape(); s.moveTo(-9, -4.5); s.lineTo(9, -4.5); s.lineTo(9, 4.5); s.lineTo(-9, 4.5); s.closePath(); s.holes.push(new T.Path(poly.map(([x, y], i) => new T.Vector2(x + Math.sin(i * .7 + z * 5) * grow, Math.max(-4.48, Math.min(4.48, y + Math.cos(i * .53 + z * 7) * grow)))))); add(g, extrude(s, .34, .03), mat(c, .95), 0, 0, z); };
  ['#8f8878', '#9c9686', '#aaa597', '#b9b5a8', '#c9c5b9', '#d8d5ca'].forEach((c, i) => slab(-2.1 + i * .38, .1 - i * .012, c));
  add(g, new T.PlaneGeometry(22, 12), back, 0, 0, -2.15);
  const m = new T.Group(); m.position.set(2.25, -.95, -.9); m.scale.setScalar(.8); g.add(m);
  add(m, new T.CapsuleGeometry(.17, .38, 6, 16), suit, 0, .62, 0); add(m, new T.SphereGeometry(.16, 24, 16), pale, 0, 1.12, 0);
  const hat = add(m, new T.SphereGeometry(.19, 24, 12, 0, 7, 0, 1.6), dark, 0, 1.15, 0); hat.rotation.z = .1;
  for (const s of [-1, 1]) { const l = add(m, new T.CapsuleGeometry(.075, .42, 4, 10), dark, s * .11, .17, s * .06); l.rotation.z = s * .16; }
  const a1 = add(m, new T.CapsuleGeometry(.06, .42, 4, 10), suit, -.28, .72, .08); a1.rotation.z = -.9;
  tube(m, [[-.45, .9, .1], [-.5, 2.2, .1], [-.55, 3.6, .1]], .018, pale);
  return g;
}
