// Geometry shared by the room, character and props. One scene unit is a metre.
import * as T from './vendor/three.js';
export { T };
export const v = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
export const pi = Math.PI,
  { sin, cos } = Math;
export const gold = 0xe9a948,
  oak = 0x743e2b,
  walnut = 0x3d2022,
  brass = 0xaf642a;
export const jade = 0x106267,
  wine = 0x9c2639,
  paper = 0xffdf9d,
  ink = 0x261621;
let seed = 952;
export const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
export function group(parent, x = 0, y = 0, z = 0) {
  const g = new T.Group();
  parent.add(g);
  g.position.set(x, y, z);
  return g;
}
const materials = new Map();
function material(c) {
  if (c.isMaterial) return c;
  if (!materials.has(c)) {
    const metal = c === gold || c === brass;
    materials.set(
      c,
      new T.MeshPhongMaterial({
        color: c,
        shininess: metal ? 32 : 12,
        specular: metal ? 0xffcf85 : 0x151013,
      }),
    );
  }
  return materials.get(c);
}
export const flat = (color) => new T.MeshBasicMaterial({ color });
export function mesh(p, g, c, x, y, z) {
  const a = new T.Mesh(g, material(c));
  a.position.set(x, y, z);
  p.add(a);
  return a;
}
const cube = new T.BoxGeometry(),
  oval = new T.SphereGeometry(1, 20, 14),
  plane = new T.PlaneGeometry();
export function box(p, c, x, y, z, w, h, d) {
  const m = mesh(p, cube, c, x, y, z);
  m.scale.set(w, h, d);
  return m;
}
export function ball(p, c, x, y, z, w, h = w, d = w) {
  const m = mesh(p, oval, c, x, y, z);
  m.scale.set(w, h, d);
  return m;
}
export function cyl(p, c, x, y, z, top, bottom, h, n = 24) {
  return mesh(p, new T.CylinderGeometry(top, bottom, h, n), c, x, y, z);
}
export function ring(p, c, x, y, z, r, t) {
  return mesh(p, new T.TorusGeometry(r, t, 6, 32), c, x, y, z);
}
export function stroke(p, c, r, ...points) {
  const path = new T.CatmullRomCurve3(points.map((a) => v(...a)));
  return mesh(p, new T.TubeGeometry(path, points.length * 4, r, 7), c, 0, 0, 0);
}
export function link(m, a, b, r = 1) {
  const dir = b.clone().sub(a);
  m.position.lerpVectors(a, b, 0.5);
  m.scale.set(r, dir.length(), r);
  m.quaternion.setFromUnitVectors(v(0, 1), dir.normalize());
}
export function beam(p, c, r, a, b) {
  const m = box(p, c, 0, 0, 0, 1, 1, 1);
  link(m, v(...a), v(...b), r);
  return m;
}
export function texture(width, height, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext('2d'), width, height);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}
export function picture(p, map, x, y, z, w, h, lit = true) {
  const m = mesh(
    p,
    plane,
    lit
      ? new T.MeshLambertMaterial({ map, transparent: true })
      : new T.MeshBasicMaterial({ map, transparent: true }),
    x,
    y,
    z,
  );
  m.scale.set(w, h, 1);
  return m;
}
const halo = texture(128, 128, (ctx) => {
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, '#fff');
  g.addColorStop(0.38, '#ffffff64');
  g.addColorStop(1, '#ffffff00');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
});
const shade = new T.MeshBasicMaterial({
  map: halo,
  transparent: true,
  depthWrite: false,
  color: 0x17091a,
  opacity: 0.82,
});
export function shadow(p, x, y, z, w, d) {
  const m = mesh(p, plane, shade, x, y + 0.002, z);
  m.rotation.x = -pi / 2;
  m.scale.set(w, d, 1);
  return m;
}
export function shine(p, x, y, z, r, color = 0xff9533) {
  const sprite = new T.Sprite(
    new T.SpriteMaterial({
      map: halo,
      color,
      blending: T.AdditiveBlending,
      opacity: 0.55,
      depthWrite: false,
    }),
  );
  p.add(sprite);
  sprite.position.set(x, y, z);
  sprite.scale.set(r, r, 1);
  return sprite;
}
// Batch fixed scenery by material to keep draw calls independent of the book count.
export function batch(root) {
  const parts = new Map();
  root.updateWorldMatrix(true, true);
  const inv = root.matrixWorld.clone().invert();
  root.traverse((m) => {
    if (!m.isMesh || m.material.transparent) return;
    if (!parts.has(m.material)) parts.set(m.material, []);
    parts.get(m.material).push(m);
  });
  for (const [mat, items] of parts) {
    if (items.length < 2) continue;
    const geometries = items.map((m) => {
      const geom = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
      geom.applyMatrix4(inv.clone().multiply(m.matrixWorld));
      m.removeFromParent();
      return geom;
    });
    mesh(root, T.mergeGeometries(geometries), mat, 0, 0, 0);
    geometries.forEach((g) => g.dispose());
  }
  return root;
}
export function star(p, x, y, z, s) {
  const g = group(p, x, y, z);
  for (let i = 0; i < 4; i++) {
    const r = i % 2 ? 0.66 : 1;
    ball(g, gold, 0, 0, 0, s * 0.1, s * r, s * 0.04).rotation.z = (i * pi) / 4;
  }
  ring(g, gold, 0, 0, 0, s * 0.63, s * 0.04);
  ball(g, jade, 0, 0, s * 0.06, s * 0.18);
  return g;
}
