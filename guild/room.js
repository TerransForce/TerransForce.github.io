import {
  T,
  pi,
  rand,
  v,
  sin,
  cos,
  box,
  ball,
  group,
  cyl,
  ring,
  beam,
  stroke,
  texture,
  picture,
  batch,
  flat,
  shine,
  shadow,
  star,
  gold,
  oak,
  walnut,
  brass,
  jade,
  wine,
  paper,
  ink,
} from './atelier.js';

const light = flat(0xffedaa);
const colors = [jade, 0x294763, wine, 0x555433, 0xab5733, 0x513055];
const grain = texture(1024, 256, (ctx, w, h) => {
  ctx.fillStyle = '#80432b';
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 1300; i++) {
    ctx.strokeStyle = rand() < 0.5 ? '#2e0c101b' : '#eeaf6c20';
    const x = rand() * w,
      y = rand() * h;
    ctx.beginPath();
    ctx.moveTo(x - 300, y);
    ctx.bezierCurveTo(x, y - 6, x + 70, y + 6, x + 400, y);
    ctx.stroke();
  }
});
const timber = new T.MeshLambertMaterial({ map: grain });
function lamp(p, x, y, z, size = 1) {
  const g = group(p, x, y, z);
  g.scale.setScalar(size);
  cyl(g, brass, 0, 0.03, 0, 0.14, 0.16, 0.06, 8);
  cyl(g, light, 0, 0.22, 0, 0.12, 0.13, 0.33, 8);
  for (let i = 0; i < 8; i++)
    cyl(g, walnut, 0.124 * cos((i * pi) / 4), 0.22, 0.124 * sin((i * pi) / 4), 0.009, 0.009, 0.34, 6);
  cyl(g, brass, 0, 0.44, 0, 0.044, 0.17, 0.12, 8);
  ring(g, gold, 0, 0.55, 0, 0.052, 0.012);
  return shine(g, 0, 0.23, 0.14, 1.22);
}
function frame(g, w, h, z, thickness = 0.04, c = gold) {
  for (const side of [-1, 1]) {
    box(g, c, 0, (side * h) / 2, z, w + thickness, thickness, 0.026);
    box(g, c, (side * w) / 2, 0, z, thickness, h, 0.026);
  }
}
function stacks(p, x, y, z, n) {
  for (let i = 0; i < n; i++) {
    const g = group(p, x, y + 0.077 * i, z);
    g.rotation.y = rand() * 0.5 - 0.25;
    const c = colors[i % 6];
    box(g, paper, 0, 0.038, 0, 0.39, 0.056, 0.28);
    for (const j of [0, 0.067]) box(g, c, 0, j, 0, 0.42, 0.011, 0.31);
    box(g, c, 0, 0.038, 0.148, 0.42, 0.077, 0.015);
    for (const j of [-1, 1]) box(g, gold, j * 0.155, 0.038, 0.16, 0.012, 0.077, 0.005);
  }
}
function shelf(g) {
  box(g, walnut, 0, 1.4, -0.22, 1.27, 2.8, 0.23);
  for (const i of [-1, 1]) {
    box(g, oak, i * 0.65, 1.4, 0, 0.088, 2.8, 0.52);
    box(g, brass, i * 0.65, 1.4, 0.264, 0.018, 2.8, 0.018);
  }
  for (let row = 0; row <= 6; row++) {
    const y = 0.16 + row * 0.43;
    box(g, timber, 0, y, 0.02, 1.4, 0.065, 0.57);
    box(g, brass, 0, y, 0.31, 1.38, 0.012, 0.015);
    if (row === 6) break;
    for (let x = -0.57; x < 0.52;) {
      const w = 0.06 + rand() * 0.085,
        h = 0.24 + rand() * 0.14,
        z = rand() * 0.065;
      box(g, colors[Math.floor(rand() * 6)], x + w / 2, y + 0.032 + h / 2, z + 0.063, w, h, 0.29);
      for (const a of [0.19, 0.79, 0.88])
        box(g, brass, x + w / 2, y + 0.032 + h * a, z + 0.211, w, 0.009, 0.008);
      x += w + 0.008;
    }
  }
  box(g, timber, 0, 2.83, 0, 1.52, 0.11, 0.62);
  stacks(g, 0, 2.9, 0, 3);
}
function windowScene(g) {
  const sky = texture(1024, 1024, (ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    ['#081137', '#173d76', '#4784ae', '#ffae89', '#803a75'].forEach((c, i) => grad.addColorStop(i / 4, c));
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 450; i++) {
      ctx.fillStyle = '#ffffea';
      ctx.beginPath();
      ctx.arc(rand() * w, rand() * 750, rand() * 2, 0, pi * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#fff6ca';
    ctx.shadowColor = '#c9f5ff';
    ctx.shadowBlur = 54;
    ctx.beginPath();
    ctx.arc(724, 318, 72, 0, pi * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    for (let j = 0; j < 3; j++) {
      ctx.fillStyle = ['#546093', '#393b68', '#212440'][j];
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let x = 0; x <= w + 40; x += 36)
        ctx.lineTo(x, 600 + j * 110 + 78 * sin(x * 0.016 + j) + 70 * rand());
      ctx.lineTo(w, h);
      ctx.fill();
    }
  });
  picture(g, sky, 0, 2.65, -3.65, 6.4, 5.9, false);
  for (let i = 0; i < 26; i++) {
    const x = rand() * 5 - 2.5,
      h = rand() * 0.75 + 1.05 + (i % 4 === 0 ? 0.66 : 0);
    const z = -3.4 + rand() * 0.52;
    cyl(g, 0x344261, x, h / 2, z, 0.127, 0.16, h, 8);
    cyl(g, 0x172441, x, h + 0.23, z, 0, 0.17, 0.46, 8);
    for (let y = 0.7; y < h; y += 0.24) box(g, light, x, y, z + 0.136, 0.045, 0.093, 0.016);
  }
  for (let i = -3; i <= 3; i++) box(g, walnut, i * 0.52, 2.35, -2.35, 0.061, 4.7, 0.09);
  for (let y of [1.15, 2.72, 3.83]) box(g, oak, 0, y, -2.35, 3.9, 0.072, 0.1);
  for (const r of [1.79, 1.9, 2.04]) {
    const pts = Array.from({ length: 19 }, (_, i) => [
      r * cos((pi * i) / 18),
      2.61 + r * sin((pi * i) / 18),
      -2.22,
    ]);
    stroke(g, r === 1.79 ? gold : walnut, r === 1.79 ? 0.031 : 0.096, ...pts);
  }
  for (const s of [-1, 1]) {
    for (let j = 0; j < 6; j++) {
      const x = s * (1.58 + j * 0.109);
      cyl(g, j % 2 ? wine : 0x701d39, x, 2.57, -2.14, 0.23, 0.07, 3.96, 16);
      cyl(g, gold, x, 1.62, -2.14, 0.139, 0.135, 0.07, 16);
    }
  }
}
function notice(g) {
  box(g, walnut, 0, 0, 0, 1.82, 1.69, 0.17);
  frame(g, 1.76, 1.63, 0.105, 0.095, oak);
  frame(g, 1.64, 1.51, 0.116, 0.019);
  star(g, 0, 0.87, 0.14, 0.21);
  for (let i = 0; i < 6; i++) {
    const p = group(g, ((i % 3) - 1) * 0.505, 0.34 - Math.floor(i / 3) * 0.67, 0.131);
    p.rotation.z = (rand() - 0.5) * 0.25;
    box(p, i % 2 ? 0xffdda2 : 0xe0b57c, 0, 0, 0, 0.416, 0.55, 0.009);
    ball(p, wine, 0, 0.235, 0.024, 0.041, 0.041, 0.022);
    box(p, oak, 0, 0.14, 0.012, 0.23, 0.024, 0.005);
    for (let j = 0; j < 6; j++)
      box(p, brass, 0, 0.07 - j * 0.045, 0.012, 0.16 + rand() * 0.14, 0.01, 0.005);
  }
}
function owl(g) {
  const base = group(g);
  cyl(base, walnut, 0, 0.08, 0, 0.29, 0.34, 0.16);
  cyl(base, gold, 0, 0.16, 0, 0.31, 0.31, 0.03);
  ball(base, brass, 0, 0.48, 0, 0.27, 0.32, 0.2);
  for (const s of [-1, 1]) {
    ball(base, jade, s * 0.226, 0.48, 0.012, 0.1, 0.254, 0.185).rotation.z = s * 0.32;
    for (let i = 0; i < 3; i++)
      ball(base, gold, s * 0.14 + 0.048 * (i - 1), 0.211, 0.132, 0.029, 0.039, 0.07);
  }
  star(base, 0, 0.43, 0.2, 0.142);
  batch(base);
  const head = group(g, 0, 0.78, 0);
  ball(head, oak, 0, 0, 0, 0.327, 0.259, 0.22);
  for (const s of [-1, 1]) {
    cyl(head, brass, s * 0.218, 0.184, 0, 0.006, 0.112, 0.24).rotation.z = -s * 0.42;
    ball(head, ink, s * 0.137, 0, 0.18, 0.13, 0.126, 0.067);
    ring(head, gold, s * 0.137, 0, 0.207, 0.124, 0.02);
    ball(head, flat(0x72faff), s * 0.137, 0, 0.244, 0.054, 0.071, 0.018);
  }
  cyl(head, gold, 0, -0.086, 0.246, 0.046, 0, 0.13, 5);
  return batch(head);
}
export function room(scene) {
  const g = group(scene);
  const flames = [];
  const targets = {};
  function target(name, x, y, z, w, h, d, anchor) {
    const m = box(scene, ink, x, y, z, w, h, d);
    m.visible = false;
    targets[name] = { m, point: v(...anchor) };
  }
  windowScene(g);
  box(g, walnut, 0, 5.32, -2.47, 13, 1.99, 0.22);
  for (let i = -15; i <= 15; i++) box(g, timber, 0, -0.063, i * 0.419, 14, 0.12, 0.412);
  box(g, wine, 0, 0.002, 3.6, 2.56, 0.017, 6.8);
  for (const s of [-1, 1]) {
    for (let i = 0; i < 2; i++) box(g, brass, s * (1.1 + 0.068 * i), 0.013, 3.6, 0.025, 0.008, 6.81);
    box(g, 0x693833, s * 4.39, 2.4, -2.48, 5, 5, 0.23);
    box(g, walnut, s * 5.33, 2.6, 1, 0.2, 5.2, 7);
    for (let i = 0; i < 6; i++) box(g, oak, s * 4.06, 0.27 + i * 0.38, -2.25, 4.16, 0.369, 0.06);
    for (const x of [1.93, 3.48, 5]) {
      box(g, walnut, s * x, 2.45, -1.96, 0.22, 4.9, 0.35);
      for (const y of [0.18, 2.97, 3.23]) box(g, brass, s * x, y, -1.96, 0.29, 0.086, 0.39);
    }
    beam(g, walnut, 0.23, [s * 1.9, 3.1, -1.96], [s * 0.72, 4.42, -1.96]);
    shelf(group(g, s * 2.68, 0, -1.71));
    const lampY = 2.49;
    for (const [x, y, z, r] of [
      [1.57, lampY, -0.58, 1.04],
      [3.88, 2.99, -1, 1.32],
      [3.36, 2.75, 1.79, 0.88],
    ]) {
      cyl(g, brass, s * x, y + 1.92, z, 0.014, 0.014, 2.76, 8);
      flames.push(lamp(g, s * x, y, z, r));
    }
    const banner = group(g, s * 3.91, 2.3, -1.73);
    box(banner, wine, 0, 0, 0, 0.61, 2.4, 0.035);
    frame(banner, 0.55, 2.34, 0.022, 0.017);
    star(banner, 0, 0.66, 0.05, 0.232);
    for (const z of [-0.9, 1.93, 4.6]) {
      box(g, walnut, s * 4.68, 2.34, z, 0.4, 4.8, 0.4);
      beam(g, oak, 0.25, [s * 4.68, 2.4, z], [s * 3, 4.46, z]);
    }
  }
  const board = group(g, -3.4, 1.61, 0.57);
  board.rotation.y = 0.48;
  notice(board);
  for (const s of [-1, 1]) box(board, walnut, s * 0.7, -1.1, 0, 0.093, 1.5, 0.104);
  const table = group(g, 3.45, 0, -0.14);
  box(table, timber, 0, 0.61, 0, 1.89, 1.22, 1.11);
  box(table, walnut, 0, 1.22, 0, 2.02, 0.11, 1.27);
  stacks(table, 0.54, 1.29, 0.11, 5);
  const bird = owl(group(scene, 3.21, 1.28, 0));
  shadow(table, -0.24, 1.277, 0, 1.3, 1.1);
  // Inlaid writing counter, with space on either side for the retrieval motion.
  box(g, walnut, 0, 0.51, 0, 3.28, 1.02, 1.04);
  for (let i = -4; i <= 4; i++) box(g, timber, i * 0.357, 0.5, 0.53, 0.345, 0.86, 0.048);
  box(g, oak, 0, 0.096, 0, 3.42, 0.156, 1.13);
  box(g, brass, 0, 0.89, 0, 3.49, 0.036, 1.21);
  box(g, timber, 0, 0.957, 0, 3.57, 0.086, 1.28);
  box(g, jade, 0, 0.48, 0.579, 1.16, 0.88, 0.055);
  const badge = group(g, 0, 0.48, 0.616);
  frame(badge, 1.08, 0.82, 0, 0.021);
  star(badge, 0, 0, 0.032, 0.355);
  for (const s of [-1, 1]) {
    box(g, brass, s * 1.52, 0.51, 0.574, 0.04, 0.78, 0.048);
    stacks(g, s * 1.25, 1, -0.21, 3);
    flames.push(lamp(g, s * 1.436, 1, 0.191, 0.79));
    shadow(g, s * 1.42, 1, 0.15, 0.64, 0.5);
    shadow(g, s * 1.25, 1, -0.21, 0.8, 0.62);
    shadow(g, s * 0.73, 1, -0.19, 0.76, 0.66);
  }
  shadow(g, 0, 0, 0, 5.36, 2.93);
  const map = group(g, 2.79, 0.79, 1.79);
  map.rotation.y = -0.34;
  cyl(map, timber, 0, 0, 0, 1.09, 1.07, 0.094, 40);
  cyl(map, oak, 0, -0.41, 0, 0.24, 0.38, 0.76);
  const chart = texture(768, 470, (ctx, w, h) => {
    ctx.fillStyle = '#edcf90';
    ctx.fillRect(0, 0, w, h);
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#844925';
    ctx.strokeRect(18, 18, w - 36, h - 36);
    for (let i = 0; i < 190; i++) {
      let x = rand() * w,
        y = rand() * h;
      if ((x < 265 && y < 137) || (x > 489 && y > 336) || sin(x * 0.021) + cos(y * 0.02) < 0) continue;
      ctx.beginPath();
      ctx.moveTo(x - 9, y);
      ctx.lineTo(x, y - 16);
      ctx.lineTo(x + 11, y);
      ctx.stroke();
    }
    ctx.setLineDash([10, 6]);
    ctx.strokeStyle = '#b93729';
    ctx.beginPath();
    ctx.moveTo(100, 123);
    ctx.bezierCurveTo(100, 320, 612, 50, 640, 345);
    ctx.stroke();
    ctx.font = 'bold 38px Georgia';
    ctx.fillStyle = '#53231b';
    ctx.fillText('Moonshot', 48, 100);
    ctx.fillText('CREST', 535, 397);
  });
  const routeMap = picture(map, chart, 0, 0.054, 0, 1.49, 0.94);
  routeMap.rotation.x = -pi / 2;
  for (const s of [-1, 1]) cyl(map, paper, s * 0.746, 0.118, 0, 0.073, 0.073, 1.02).rotation.x = pi / 2;
  flames.push(lamp(map, 0.47, 0.053, -0.69, 0.84));
  const fore = group(g, -3.2, 0.78, 2.33);
  cyl(fore, timber, 0, 0, 0, 1.03, 1, 0.12);
  cyl(fore, walnut, 0, -0.43, 0, 0.25, 0.36, 0.8);
  stacks(fore, 0.49, 0.06, 0.13, 5);
  flames.push(lamp(fore, 0.14, 0.06, 0.16, 1.35));
  target('news', -3.4, 1.62, 0.57, 1.75, 1.76, 0.65, [-3.19, 1.09, 1]);
  target('publications', -2.37, 1.72, -1.48, 1.25, 2.5, 0.6, [-2.31, 1.27, -1]);
  target('reception', 0, 1.28, -0.16, 1.42, 1.88, 0.99, [0, 0.55, 0.73]);
  target('workshop', 3.21, 1.73, 0, 1.26, 1.44, 1, [3.14, 1.16, 0.6]);
  target('projects', 2.78, 0.86, 1.78, 1.9, 0.4, 1.23, [2.43, 0.66, 2.09]);
  batch(g);
  return {
    targets,
    routeMap,
    tick(t) {
      bird.rotation.y = -0.36 + sin(t * 0.84) * 0.47;
      bird.rotation.z = 0.11 * sin(t * 1.38);
      flames.forEach(
        (s, i) => (s.material.opacity = 0.5 + 0.058 * sin(t * 5 + i) + 0.031 * sin(t * 12 - i)),
      );
    },
  };
}
