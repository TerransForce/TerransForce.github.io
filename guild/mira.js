import { T, v, pi, sin, cos, group, mesh, texture, flat, link, batch } from './atelier.js';

const ivory = 0xffebd1,
  gilt = 0xcc8c44,
  ink = 0x291628;
const up = v(0, 1, 0);
const smooth = (x) => Math.max(0, Math.min(1, x));
const fabric = new T.MeshPhongMaterial({
  color: ivory,
  specular: 0x53443e,
  shininess: 13,
  side: T.DoubleSide,
});
const leather = new T.MeshPhongMaterial({
  color: 0x422532,
  specular: 0x49312a,
  shininess: 23,
  side: T.DoubleSide,
});
const velvet = new T.MeshPhongMaterial({
  color: 0x0d3740,
  specular: 0x373323,
  shininess: 15,
  side: T.DoubleSide,
});
const trim = new T.MeshPhongMaterial({
  color: gilt,
  specular: 0xead294,
  shininess: 25,
  side: T.DoubleSide,
});

// Rings describe a tailored cross section, with additional pleats in the gathered linen.
// The local y axis runs from shoulder to cuff, or knuckle to fingertip.
function tailor(parent, material, rows, fold = 0, n = 32) {
  const pos = [],
    indices = [],
    uv = [];
  rows.forEach(([h, rx, rz = rx, offset = 0], i) => {
    for (let j = 0; j <= n; j++) {
      const a = (2 * pi * j) / n;
      const f =
        1 + fold * (0.06 * cos(9 * a + h * 4) + 0.036 * sin(13 * a - h * 3) + 0.028 * cos(27 * h + a * 3));
      pos.push(cos(a) * rx * f, h, sin(a) * rz * f + offset);
      uv.push(j / n, h);
      if (i && j) {
        const k = i * (n + 1) + j;
        indices.push(k - n - 2, k - 1, k, k - n - 2, k, k - n - 1);
      }
    }
  });
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return mesh(parent, geo, material, 0, 0, 0);
}
function arm(scene, s) {
  const upper = group(scene),
    lower = group(scene);
  tailor(
    upper,
    fabric,
    [
      [-0.15, 0.014],
      [-0.12, 0.066],
      [-0.06, 0.087],
      [0.03, 0.103],
      [0.13, 0.107],
      [0.22, 0.103],
      [0.27, 0.096],
      [0.32, 0.094],
      [0.39, 0.085],
      [0.45, 0.081],
      [0.52, 0.079],
      [0.66, 0.077],
      [0.78, 0.086],
      [0.81, 0.082],
      [0.84, 0.089],
      [0.95, 0.085],
      [1.07, 0.067],
      [1.12, 0.025],
    ],
    1,
    56,
  );
  tailor(upper, velvet, [
    [0.23, 0.114],
    [0.265, 0.111],
    [0.315, 0.109],
    [0.35, 0.106],
  ]);
  for (const y of [0.23, 0.335])
    tailor(upper, trim, [
      [y, 0.116 - 0.08 * (y - 0.23)],
      [y + 0.014, 0.115 - 0.08 * (y - 0.23)],
    ]);
  tailor(
    lower,
    fabric,
    [
      [-0.16, 0.025],
      [-0.12, 0.061],
      [-0.045, 0.079],
      [0.07, 0.09],
      [0.18, 0.087],
      [0.29, 0.071],
      [0.31, 0.078],
      [0.37, 0.069],
      [0.43, 0.062],
      [0.48, 0.065],
      [0.55, 0.057],
      [0.6, 0.053],
      [0.65, 0.042],
    ],
    0.8,
    48,
  );
  tailor(lower, velvet, [
    [0.47, 0.078],
    [0.51, 0.074],
    [0.68, 0.061],
    [0.87, 0.05],
    [0.91, 0.051],
  ]);
  for (const [y, r] of [
    [0.473, 0.079],
    [0.53, 0.073],
    [0.824, 0.055],
    [0.88, 0.054],
  ])
    tailor(lower, trim, [
      [y, r],
      [y + 0.018, r - 0.001],
    ]);
  tailor(
    lower,
    ivory,
    [
      [0.905, 0.045],
      [0.984, 0.062],
      [0.996, 0.037],
    ],
    1.6,
    56,
  );
  tailor(lower, leather, [
    [0.86, 0.043],
    [0.97, 0.038],
    [1, 0.036],
  ]);
  batch(upper);
  batch(lower);
  const palm = group(scene);
  // Supple gloves with independently curved fingers and an opposing thumb.
  tailor(palm, leather, [
    [-0.046, 0.029, 0.018],
    [-0.021, 0.039, 0.021],
    [0.01, 0.043, 0.022],
    [0.039, 0.045, 0.019],
    [0.059, 0.039, 0.014],
    [0.064, 0.017, 0.01],
  ]);
  const digits = [];
  for (let j = 0; j < 4; j++) {
    const finger = group(palm, s * (j - 1.5) * 0.021, 0.047 - 0.003 * Math.abs(j - 1), 0);
    const len = [0.081, 0.088, 0.079, 0.066][j],
      r = 0.0108 - j * 0.00065;
    tailor(
      finger,
      leather,
      [
        [0, r],
        [len * 0.37, r * 0.99, r, -0.002],
        [len * 0.64, r * 0.93, r * 0.95, -0.008],
        [len * 0.87, r * 0.8, r * 0.87, -0.017],
        [len * 0.96, r * 0.63, r * 0.68, -0.021],
        [len, 0.001, 0.001, -0.024],
      ],
      0,
      12,
    );
    finger.rotation.z = -s * (j - 1.5) * 0.085;
    digits.push(finger);
  }
  const thumb = group(palm, -s * 0.03, -0.003, 0.004);
  tailor(
    thumb,
    leather,
    [
      [0, 0.016],
      [0.03, 0.016, 0.015, -0.007],
      [0.048, 0.013, 0.012, -0.016],
      [0.073, 0.01, 0.01, -0.024],
      [0.079, 0.002, 0.003, -0.026],
    ],
    0,
    16,
  );
  thumb.rotation.z = s * 0.67;
  return (shoulder, target, grip, wave) => {
    const delta = target.clone().sub(shoulder),
      length = delta.length();
    delta.normalize();
    const bend = v(s * 0.64, -1, -0.48);
    bend.addScaledVector(delta, -delta.dot(bend)).normalize();
    const elbow = shoulder
      .clone()
      .lerp(target, 0.51)
      .addScaledVector(bend, Math.sqrt(Math.max(0.001, 0.366 ** 2 - (length / 2) ** 2)));
    elbow.y = Math.max(elbow.y, 1.124);
    const wrist = target.clone().lerp(elbow, 0.112);
    link(upper, shoulder, elbow, 0.9);
    upper.position.copy(shoulder);
    link(lower, elbow, wrist, 0.88);
    lower.position.copy(elbow);
    palm.position.copy(wrist);
    const resting = v(-s * 0.55, -0.17, 0.82);
    const axis = resting.lerp(v(-s * 0.87, 0.12, 0.44), grip).lerp(v(0.14 * s, 0.99, 0.06), wave);
    palm.quaternion.setFromUnitVectors(up, axis.normalize());
    palm.rotateY(-s * (grip * 0.87 + 0.24));
    for (const [j, digit] of digits.entries())
      digit.rotation.x = -0.16 - 0.1 * j - 0.6 * grip + 0.32 * wave;
    thumb.rotation.x = -0.38 - grip * 0.4;
  };
}

// Parametric facial and clothing surfaces, in the coordinate system of the painted material.
function surface(parent, material, area, sample, cols, rows) {
  const [x0, y0, x1, y1] = area;
  const geometry = new T.PlaneGeometry(1, 1, cols, rows);
  const { position, uv } = geometry.attributes;
  for (let i = 0; i < uv.count; i++) {
    const x = x0 + (x1 - x0) * uv.getX(i),
      y = y1 - (y1 - y0) * uv.getY(i);
    position.setXYZ(i, ...sample(x, y));
    uv.setXY(i, x / 1254, 1 - y / 1254);
  }
  geometry.computeVertexNormals();
  return mesh(parent, geometry, material, 0, 0, 0);
}
function facePoint(x, y) {
  const dx = (x - 630) * 0.00077,
    dy = (543 - y) * 0.00077;
  const z = 0.182 * Math.sqrt(Math.max(0.015, 1 - (dx / 0.231) ** 2 - ((dy - 0.19) / 0.249) ** 2));
  const bridge = 0.019 * Math.exp(-(((x - 630) / 36) ** 2 + ((y - 393) / 62) ** 2));
  return [dx, dy, z + bridge - 0.046];
}
function uniformPoint(x, y) {
  const dx = (x - 625) * 0.00121,
    dy = (650 - y) * 0.00126;
  const width = 0.194 + 0.05 * Math.exp(-(((y - 818) / 88) ** 2)) + 0.087 * Math.max(0, (y - 1024) / 190);
  const radius = 0.12 + 0.057 * Math.exp(-(((y - 793) / 105) ** 2));
  return [dx, dy, radius * Math.sqrt(Math.max(0, 1 - (dx / width) ** 2)) - 0.013];
}
function expressions(head) {
  // Two sliding lids follow each orbit. Their free margins meet along the eyelash.
  const lids = [];
  for (const [x, y, s] of [
    [544, 326, -1],
    [712, 321, 1],
  ]) {
    const upper = new T.PlaneGeometry(1, 1, 32, 6);
    const mat = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide });
    const colors = [];
    for (let i = 0; i < upper.attributes.position.count; i++) {
      const f = upper.attributes.uv.getY(i);
      const c = new T.Color(f < 0.01 ? 0x421a21 : f < 0.32 ? 0xd38f79 : 0xeeb29a);
      colors.push(c.r, c.g, c.b);
    }
    upper.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
    const lid = mesh(head, upper, mat, 0, 0, 0);
    lids.push((blink) => {
      lid.visible = blink > 0.015;
      if (!lid.visible) return;
      const { position, uv } = upper.attributes;
      for (let j = 0; j < uv.count; j++) {
        const u = uv.getX(j) * 2 - 1;
        const f = uv.getY(j);
        const opening = Math.sqrt(Math.max(0, 1 - u * u));
        const yy = y - 7 * u * s - (28 - 54 * blink * (1 - f)) * opening;
        const [a, b, c] = facePoint(x + u * 48, yy);
        position.setXYZ(j, a, b, c + 0.002);
      }
      position.needsUpdate = true;
    });
  }
  const mouth = new T.PlaneGeometry(1, 1, 32, 4);
  const lips = mesh(head, mouth, flat(0x853434), 0, 0, 0);
  return (blink, voice) => {
    lids.forEach((animate) => animate(blink));
    lips.visible = voice > 0.03;
    if (!lips.visible) return;
    const { position, uv } = mouth.attributes;
    for (let i = 0; i < uv.count; i++) {
      const u = uv.getX(i) * 2 - 1,
        f = uv.getY(i);
      const [x, y, z] = facePoint(633 + 39 * u, 460 - 5 * u * u + (1 - u * u) * (1 - f) * voice * 18);
      position.setXYZ(i, x, y, z + 0.0015);
    }
    position.needsUpdate = true;
  };
}

export async function receptionist(scene) {
  const art = new Image();
  art.src = new URL('./mira.webp', import.meta.url);
  await art.decode();
  const map = new T.CanvasTexture(art);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 8;
  const paint = new T.MeshBasicMaterial({ map, alphaTest: 0.38, side: T.DoubleSide });
  const body = group(scene),
    head = group(body, 0, 0.091, 0.036);
  surface(head, paint, [302, 0, 923, 566], facePoint, 112, 108);
  surface(body, paint, [399, 572, 854, 1254], uniformPoint, 60, 72);
  const neck = tailor(body, flat(0xd99876), [
    [0.039, 0.061, 0.054],
    [0.115, 0.058, 0.056],
    [0.189, 0.081, 0.064],
  ]);
  neck.position.z = 0.038;
  const expression = expressions(head);
  const arms = [arm(scene, -1), arm(scene, 1)];
  let gazeX = 0,
    gazeY = 0;
  return function animate(t, look, reach, hands, grip, talking, smile, wave) {
    gazeX += (look.x - gazeX) * 0.26;
    gazeY += (look.y - gazeY) * 0.26;
    body.position.set(reach.x, 1.627 + 0.006 * sin(t * 2.27) - reach.y, -0.44 + reach.z);
    body.rotation.set(reach.z * 0.51, gazeX * 0.24, 0.012 * sin(t * 1.84) - reach.x * 0.32);
    head.rotation.set(
      -0.055 + gazeY * 0.57 + 0.016 * sin(t * 2.4),
      gazeX * 0.38,
      0.026 * sin(t * 1.49) + 0.083 * smile,
    );
    const blink = smooth(1 - Math.abs(((t + 0.72) % 3.86) - 1.88) * 7.5);
    expression(blink, talking * (0.48 + 0.39 * sin(t * 19) + 0.13 * cos(t * 9)));
    body.updateMatrixWorld();
    for (let j = 0; j < 2; j++)
      arms[j](body.localToWorld(v((j ? 1 : -1) * 0.193, -0.074, -0.022)), hands[j], grip[j], j ? wave : 0);
  };
}
