// Each cel contains the whole silhouette, including the object and both
// hands. Index by elapsed time so a slow display can't desync the pickup.
const clamp = (x) => Math.min(1, Math.max(0, x));
const step = (x, a, b) => {
  const v = clamp((x - a) / (b - a));
  return v * v * (3 - 2 * v);
};
const mix = (a, b, w) => a + (b - a) * w;
// Second row: stay to the left of the brass armillary sphere.
const shelf = { publications: 245, experience: 316, news: 285, projects: 266, workshop: 329, about: 300 };
const names = {
  publications: 'Publications',
  experience: 'Experience',
  news: 'News',
  projects: 'Projects',
  workshop: 'Workshop',
  about: 'Profile',
};
const counter = 533;
const home = 836;
export const pickupSeconds = (key) => (key === 'contact' ? 2.65 : 4.12);

// Registration points measured at the collar beneath the hair, not
// silhouette bounds (which would recenter the whole body on a raised arm).
const pins = {
  wave: [216, 216, 216, 216, 216, 216, 216, 216, 216],
  pivot: [224, 211, 203, 221, 220, 208, 218, 206, 195],
  reach: [233, 238, 239, 243, 248, 255, 259, 256, 251],
  return: [247, 237, 233, 232, 226, 217, 217, 216, 216],
  give: [332, 332, 334, 334],
  post: [215, 211, 211, 209, 211, 216, 222, 221, 223],
  seal: [220, 215, 215, 220, 218, 218, 223, 220, 221],
};
// Small holds at the start and apex of a gesture. The body turns first
// on the way out and settles into a carry before the last steps home.
const wave = [
  [0.08, 1],
  [0.15, 2],
  [0.22, 3],
  [0.3, 4],
  [0.38, 5],
  [0.47, 6],
  [0.57, 7],
  [0.68, 8],
  [0.81, 7],
  [0.92, 6],
  [1.04, 7],
  [1.15, 8],
  [1.27, 7],
  [1.37, 6],
  [1.46, 5],
  [1.55, 4],
  [1.63, 3],
  [1.71, 2],
  [1.8, 1],
  [1.9, 0],
];
const walk = [
  [0, 'pivot', 0],
  [0.1, 'pivot', 1],
  [0.18, 'pivot', 2],
  [0.26, 'pivot', 3],
  [0.36, 'pivot', 4],
  [0.72, 'pivot', 5],
  [0.88, 'pivot', 6],
  [1.04, 'pivot', 7],
  [1.19, 'pivot', 8],
  [1.36, 'reach', 0],
  [1.5, 'reach', 1],
  [1.59, 'reach', 2],
  [1.68, 'reach', 3],
  [1.78, 'reach', 4],
  [1.92, 'reach', 5],
  [2.09, 'reach', 6],
  [2.21, 'reach', 7],
  [2.34, 'reach', 8],
  [2.45, 'return', 0],
  [2.56, 'return', 1],
  [2.84, 'return', 2],
  [3.06, 'return', 3],
  [3.24, 'return', 4],
  [3.36, 'return', 5],
  [3.47, 'return', 6],
  [3.59, 'return', 7],
  [3.68, 'give', 0],
  [3.78, 'give', 1],
  [3.89, 'give', 2],
  [4.03, 'give', 3],
];
// Give the side step to the inkwell the same pace as the walk to the stacks.
const stationery = [
  [0, 0],
  [0.39, 1],
  [0.82, 2],
  [1.06, 3],
  [1.34, 4],
  [1.62, 5],
  [1.88, 6],
  [2.12, 7],
  [2.34, 8],
];
const writing = [
  [0, 0],
  [0.62, 1],
  [0.86, 2],
  [1, 0],
  [1.15, 1],
  [1.27, 2],
  [1.45, 3],
  [1.65, 4],
  [1.93, 5],
  [2.28, 6],
  [2.59, 7],
  [2.91, 8],
];
function keyAt(keys, time) {
  for (let i = keys.length - 1; i >= 0; i--) if (time >= keys[i][0]) return keys[i];
  return keys[0];
}
function cel(sheet, i, x, y, q, extra = {}) {
  const cell = sheet === 'give' ? 627 : 418;
  return { sheet, i, x, y, q, cell, pin: pins[sheet][i], away: 0, focus: x, roll: 0, ...extra };
}

function bookRun(a, topic, t) {
  const [, sheet, pose] = keyAt(walk, a);
  const i = sheet === 'give' && a > 7 && (a - 7) % 5.8 < 0.18 ? 2 : pose;
  const sx = shelf[topic];
  const travel = step(a, 0.2, 1.36) - step(a, 2.42, 3.61);
  const searching = step(a, 1.32, 1.79) - step(a, 1.96, 2.32);
  const bob = Math.sin(travel * Math.PI * 6) * Math.sin(travel * Math.PI);
  const lean = step(a, 3.66, 4.02);
  const settle = step(a, 4.0, 4.24);
  const x = mix(home, sx + 136, travel) - 7 * searching;
  const size = mix(341, 294, travel) + 9 * lean;
  const q = size / 407;
  const y =
    counter -
    size +
    16 * (1 - step(a, 0, 0.32)) +
    3 * bob -
    2 * searching +
    2 * lean +
    1.6 * settle * Math.sin(t * 2.1);
  const turn = Math.sin(Math.PI * travel);
  const p = cel(sheet, i, x, y, sheet === 'give' ? (q * 407) / 617 : q, {
    away: travel,
    focus: x - travel * 49,
    roll: 0.018 * bob - 0.028 * searching + 0.01 * turn,
    spine: { x: sx, y: 292, light: step(a, 1.05, 1.68) - step(a, 1.94, 2.39), lifted: a >= 1.92 },
    label: names[topic],
    reveal: step(a, 3.44, 3.93),
    present: lean,
  });
  if (sheet === 'give') {
    const [cx, cy] = [
      [326, 444],
      [322, 453],
      [329, 452],
      [328, 454],
    ][i];
    p.book = { x: x + (cx - p.pin) * p.q, y: y + cy * p.q, r: 237 * p.q };
  }
  return p;
}
function mailRun(a, t) {
  const i = keyAt(stationery, a)[1];
  const away = step(a, 0.04, 0.87) - step(a, 1.12, 2.17);
  const x = home + 332 * away;
  const q = 0.82 - 0.047 * away;
  const y = counter - 407 * q + 1.6 * Math.sin(t * 2);
  return cel('post', i, x, y, q, {
    away,
    focus: x + away * 62,
    roll: 0.035 * away,
    book: i >= 7 ? { x: x - 39, y: y + 328 * q, r: 154 } : null,
  });
}

export function performanceAt(mode, topic, age, t, lookX, waveTime, reduced) {
  if (mode === 'fetch' || mode === 'offer') {
    const a = mode === 'offer' ? pickupSeconds(topic) + age : age;
    return topic === 'contact' ? mailRun(a, t) : bookRun(a, topic, t);
  }
  if (mode === 'writing' || mode === 'sealed') {
    const i = mode === 'sealed' ? 8 : keyAt(writing, age)[1];
    const lift = step(age, 2.45, 2.97);
    const stamp = step(age, 1.92, 2.02) - step(age, 2.04, 2.2);
    const q = 0.818;
    return cel(
      'seal',
      i,
      home + (i < 3 ? Math.sin(age * 20) * 2 : 0),
      550 - q * 409 - 12 * (mode === 'sealed' ? 1 : lift) + stamp * 5,
      q,
      { inkTime: age },
    );
  }
  const waveIndex = !reduced && waveTime >= wave[0][0] && waveTime < 1.9 ? keyAt(wave, waveTime)[1] : 0;
  const lean = 0.006 * Math.sin(t * 1.85) + lookX * 0.012;
  return cel('wave', waveIndex, home, 551 - 408 * 0.845, 0.845, { roll: lean, t });
}

// The same cover that is in the final cel is the click target. Keep type
// inside the gilt rules, clear of the thumbs.
function title(c, p) {
  const [cx, cy, tilt, scale = 1] =
    p.sheet === 'return'
      ? [
          [222, 326, 0.07, 0.48],
          [224, 343, 0, 0.6],
        ][p.i - 6]
      : [
          [340, 481, -0.08],
          [336, 500, 0],
          [341, 509, 0],
          [343, 512, 0],
        ][p.i];
  c.save();
  c.globalAlpha = p.reveal;
  c.translate(cx, cy);
  c.rotate(tilt);
  c.scale(scale, scale);
  c.lineWidth = 1.25;
  c.strokeStyle = '#c29557';
  c.fillStyle = '#471821';
  c.fillRect(-63, -12, 126, 24);
  c.strokeRect(-63, -12, 126, 24);
  c.textAlign = 'center';
  c.fillStyle = '#ffdfa1';
  c.font = 'bold 15px Georgia,serif';
  c.fillText(p.label.toUpperCase(), 0, 5, 115);
  c.restore();
}
function showShelf(c, art, spine) {
  const { x, y, light, lifted } = spine;
  if (!light && !lifted) return;
  c.save();
  c.translate(x, y);
  c.fillStyle = 'rgba(27,10,9,' + (lifted ? 0.82 : light * 0.65) + ')';
  c.fillRect(-12, -28, 24, 58);
  if (!lifted) {
    c.globalAlpha = light;
    // The narrow offset spine occupies the opening until the fingers close.
    c.drawImage(art.reach, 907, 432, 24, 48, -10, -32, 20, 37);
    c.drawImage(art.reach, 907, 432, 24, 48, -10, 4, 20, 25);
  }
  c.restore();
}

// Only the narrow strip below the nib is visible from across the desk.
// Reveal a short line per stroke, never draw over the knuckles or cuff.
function ink(c, p, letter) {
  const nib = [186, 211, 255][p.i];
  c.save();
  c.fillStyle = '#603820';
  c.font = 'italic 5px Georgia,serif';
  for (const [row, line] of letter.entries()) {
    const start = row ? 1 : 0.51;
    const progress = clamp((p.inkTime - start) / (row ? 0.3 : 0.36));
    const right = row === Number(p.inkTime >= 1) ? nib : 255;
    c.save();
    c.beginPath();
    c.rect(168, 401, right - 168, 10);
    c.clip();
    c.fillText(line.slice(0, Math.ceil(line.length * progress)).join(''), 170, 405 + row * 5, 84);
    c.restore();
  }
  c.restore();
}

export function drawActor(c, art, p, blink, letter = []) {
  if (p.spine) showShelf(c, art, p.spine);
  const { x, y, q, cell, pin, sheet, i } = p;
  const cols = sheet === 'give' ? 2 : 3;
  const sx = (i % cols) * cell,
    sy = Math.floor(i / cols) * cell;
  c.save();
  c.beginPath();
  // Keep the skirt below the back edge of the counter and let the hands
  // overlap the polished top only on the poses which rest on it.
  const touching = sheet === 'wave' || (sheet === 'seal' && i < 7) || (sheet === 'pivot' && i < 4);
  c.rect(0, 0, 1672, touching ? 560 : counter + 1);
  c.clip();
  c.translate(x, y + q * cell);
  c.rotate(p.roll);
  c.scale(q, q);
  c.translate(-pin, -cell);
  if (sheet === 'wave' && i > 0) {
    // Trace the resting fingertips where they cross the bottom of the waistcoat.
    c.clip(new Path2D('M0 0 H418 V418 H174 L180 404 L203 386 H108 V418 H0 Z'));
  }
  const inset = sheet === 'post' && i === 2 ? 19 : 1;
  c.drawImage(art[sheet], sx + inset, sy, cell - inset - 1, cell - 1, inset, 0, cell - inset - 1, cell - 1);
  if (sheet === 'wave') {
    c.save();
    c.translate(188, 108);
    c.scale(0.3, 0.3);
    c.translate(-549, -342);
    blink(c, p.t);
    c.restore();
  }
  if (sheet === 'give' || (sheet === 'return' && i >= 6)) title(c, p);
  if (sheet === 'seal' && i < 3) ink(c, p, letter);
  c.restore();
}
