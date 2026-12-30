import {
  pi,
  group,
  box,
  cyl,
  ball,
  star,
  batch,
  shadow,
  texture,
  picture,
  ink,
  oak,
  paper,
  gold,
  brass,
  walnut,
  wine,
  jade,
} from './atelier.js';

function volume(scene, color) {
  const root = group(scene);
  const base = group(root);
  box(base, color, 0, 0, 0, 0.45, 0.021, 0.552);
  box(base, paper, 0, 0.052, 0, 0.428, 0.084, 0.519);
  for (let i = 0; i < 4; i++) box(base, 0xdca665, 0, 0.025 + i * 0.018, 0.26, 0.42, 0.003, 0.002);
  box(base, color, -0.215, 0.055, 0, 0.036, 0.107, 0.551);
  for (const z of [-0.218, -0.18, 0.18, 0.218]) box(base, gold, -0.216, 0.055, z, 0.038, 0.11, 0.014);
  batch(base);
  const cover = group(root, -0.216, 0.106, 0);
  box(cover, color, 0.216, 0, 0, 0.45, 0.022, 0.553);
  for (const s of [-1, 1]) {
    box(cover, gold, 0.216 + s * 0.19, 0.012, 0, 0.007, 0.003, 0.49);
    box(cover, gold, 0.216, 0.012, s * 0.24, 0.39, 0.003, 0.007);
  }
  star(cover, 0.216, 0.016, -0.052, 0.112).rotation.x = -pi / 2;
  const foil = texture(768, 960, () => {});
  const coverArt = picture(cover, foil, 0.216, 0.015, 0, 0.368, 0.462, false);
  coverArt.rotation.x = -pi / 2;
  function label(title) {
    const c = foil.image.getContext('2d');
    c.clearRect(0, 0, 768, 960);
    c.strokeStyle = '#ecc478';
    c.lineWidth = 3;
    c.fillStyle = '#ffe1a4';
    c.textAlign = 'center';
    c.font = '31px Georgia,serif';
    c.fillText('K A N G H U I   D U', 384, 106);
    c.font = 'small-caps 82px Georgia,serif';
    c.fillText(title, 384, 751, 668);
    for (const x of [0, 768])
      for (const y of [0, 960]) {
        c.save();
        c.translate(x, y);
        c.scale(x ? -1 : 1, y ? -1 : 1);
        c.beginPath();
        c.moveTo(0, 158);
        c.quadraticCurveTo(14, 40, 103, 30);
        c.bezierCurveTo(150, 26, 128, 96, 91, 61);
        c.quadraticCurveTo(55, 24, 12, 124);
        c.moveTo(28, 0);
        c.bezierCurveTo(33, 75, 105, 75, 130, 0);
        c.stroke();
        c.restore();
      }
    c.beginPath();
    c.moveTo(195, 805);
    c.lineTo(573, 805);
    c.stroke();
    c.fillText('✧', 384, 894);
    foil.needsUpdate = true;
  }
  box(cover, paper, 0.216, -0.012, 0, 0.419, 0.005, 0.52);
  batch(cover);
  return { root, cover, label, shade: shadow(scene, 0, 1, 0, 0.86, 0.86) };
}

export function props(scene) {
  const books = [volume(scene, wine), volume(scene, jade)];
  const sheet = group(scene);
  box(sheet, paper, 0, 0, 0, 0.482, 0.008, 0.57);
  // The canvas is local to the page. The text never goes to a rendering service.
  const letters = texture(640, 480, () => {});
  const ctx = letters.image.getContext('2d');
  const lines = [];
  for (let i = 0; i < 4; i++) {
    const line = picture(sheet, letters, 0, 0.008, -0.134 + i * 0.09, 0.396, 0.09);
    line.geometry = line.geometry.clone();
    line.rotation.x = -pi / 2;
    lines.push(line);
  }
  function inscribe(subject, body) {
    ctx.clearRect(0, 0, 640, 480);
    ctx.fillStyle = '#34202b';
    ctx.font = 'italic 51px Georgia, serif';
    const rows = [subject, '', '', ''];
    let i = 1;
    for (const char of body) {
      if (char === '\n' || ctx.measureText(rows[i] + char).width > 625) i++;
      if (i > 3) break;
      if (char !== '\n') rows[i] += char;
    }
    rows.forEach((row, i) => ctx.fillText(row, 0, 120 * i + 81, 630));
    letters.needsUpdate = true;
  }
  function reveal(time) {
    lines.forEach((line, i) => {
      const fraction = Math.max(0, Math.min(1, (time - 0.36 - i * 0.195) / 0.195));
      line.visible = time > 0 && time < 1.48 && fraction > 0;
      if (!line.visible) return;
      const uv = line.geometry.attributes.uv;
      for (let j = 0; j < 4; j++) uv.setXY(j, j % 2 ? fraction : 0, 1 - (i + (j > 1 ? 1 : 0)) / 4);
      uv.needsUpdate = true;
      line.scale.x = 0.396 * fraction;
      line.position.x = -0.198 * (1 - fraction);
    });
  }
  const fold = group(sheet, 0, 0.008, -0.142);
  box(fold, 0xffeabb, 0, 0, -0.072, 0.482, 0.007, 0.144);
  const wax = cyl(sheet, wine, 0, 0.023, 0, 0.043, 0.047, 0.019);
  star(wax, 0, 0.011, 0, 0.031).rotation.x = -pi / 2;
  const nib = group(scene);
  cyl(nib, brass, 0, 0.132, 0, 0.01, 0.002, 0.264, 8);
  for (let i = 0; i < 14; i++) {
    const w = 0.009 + 0.043 * Math.sin(pi * (i / 14) ** 0.89);
    for (const s of [-1, 1])
      ball(nib, i % 3 ? 0x177b76 : jade, s * w * 0.56, 0.195 + i * 0.018, 0, 0.012, w, 0.009).rotation.z =
        -s * 0.72;
  }
  cyl(nib, gold, 0, 0.293, 0, 0.002, 0.006, 0.319);
  batch(nib);
  const well = group(scene, 0.586, 1.001, 0.266);
  cyl(well, ink, 0, 0.053, 0, 0.051, 0.078, 0.106, 8);
  cyl(well, gold, 0, 0.113, 0, 0.056, 0.056, 0.02);
  cyl(well, ink, 0, 0.124, 0, 0.041, 0.041, 0.009);
  shadow(well, 0, 0, 0, 0.34, 0.29);
  const seal = group(scene);
  cyl(seal, brass, 0, 0.024, 0, 0.037, 0.061, 0.048);
  cyl(seal, oak, 0, 0.107, 0, 0.032, 0.017, 0.128);
  ball(seal, wine, 0, 0.169, 0, 0.04);
  batch(seal);
  const tray = group(scene, -0.754, 1.006, 0.232);
  for (let i = 0; i < 5; i++) box(tray, paper, 0, i * 0.012, 0, 0.347, 0.01, 0.208).rotation.y = 0.03 * i;
  const bell = group(scene, -0.974, 1, 0.35);
  cyl(bell, walnut, 0, 0.016, 0, 0.103, 0.121, 0.032);
  ball(bell, gold, 0, 0.037, 0, 0.091, 0.089, 0.091);
  cyl(bell, brass, 0, 0.126, 0, 0.011, 0.011, 0.041);
  cyl(bell, gold, 0, 0.148, 0, 0.034, 0.034, 0.016);
  return { books, sheet, nib, seal, inscribe, reveal, fold, wax };
}
