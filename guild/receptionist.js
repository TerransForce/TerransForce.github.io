// Each cel contains the whole silhouette, including the object and both
// hands. Index by elapsed time so a slow display can't desync the pickup.
const clamp = (x) => Math.min(1, Math.max(0, x));
const step = (x, a, b) => {
  const v = clamp((x - a) / (b - a));
  return v * v * (3 - 2 * v);
};
const mix = (a, b, w) => a + (b - a) * w;
const counter = 533;
const home = 836;
// Times are registered to each drawn grip. Positions are in hall coordinates.
// The roll is picked up at the counter, the notice on the far left and the
// demonstration owl by the stand on the far right.
const gestures = {
  about: {
    sheet: 'record',
    times: [0, 0.17, 0.35, 0.6, 0.76, 0.94, 1.12, 1.32, 1.51],
    target: 922,
    motion: [0.15, 0.56, 0.76, 1.36],
    focus: 4,
    item: [210, 350, 225, 105],
    end: 1.72,
  },
  projects: {
    sheet: 'map',
    times: [0, 0.38, 0.92, 1.18, 1.64, 1.91, 2.1, 2.28, 2.46],
    target: 1060,
    motion: [0.13, 0.9, 1.24, 2.12],
    focus: 83,
    item: [210, 304, 389, 193],
    end: 2.71,
  },
  news: {
    sheet: 'dispatch',
    times: [0, 0.68, 1.28, 1.5, 1.82, 2.18, 2.65, 2.93, 3.16],
    target: 290,
    motion: [0.05, 1.36, 1.76, 3.02],
    focus: -80,
    item: [206, 326, 246, 162],
    end: 3.34,
  },
  teaching: {
    sheet: 'owl',
    times: [0, 0.61, 1.24, 1.43, 1.88, 2.21, 2.68, 2.91, 3.09],
    target: 1327,
    motion: [0.05, 1.26, 1.62, 2.77],
    focus: 82,
    item: [213, 310, 248, 168],
    end: 3.31,
  },
};
export const pickupSeconds = (key) => gestures[key]?.end ?? (key === 'contact' ? 2.65 : 4.12);
export function artwork(key) {
  if (key === 'contact') return ['post', 'seal'];
  if (key === 'publications') return ['pivot', 'reach', 'return', 'give'];
  if (gestures[key]) return [gestures[key].sheet];
  return [];
}
function deliverItem(a, topic, t) {
  const { sheet, times, target, motion, focus, item, end } = gestures[topic];
  const [depart, arrive, leave, settle] = motion;
  const distance = step(a, depart, arrive) - step(a, leave, settle);
  const lift = step(a, times[6], end);
  const stride = Math.sin(distance * Math.PI * 5) * Math.sin(distance * Math.PI);
  const duck = sheet === 'record' ? step(a, 0.16, 0.45) - step(a, 0.59, 0.97) : 0;
  const x = mix(home, target, distance);
  // The skyline recedes behind Mia as she walks, while the object
  // grows with her approach. On the desk she can lean over the edge.
  const q = 0.834 - (sheet === 'record' ? 0.012 : 0.085) * distance + 0.017 * lift;
  const y = counter - 405 * q + 3 * stride + 20 * duck + 1.35 * Math.sin(t * 2.1);
  const i = times.findLastIndex((time) => a >= time);
  const handoff = cel(sheet, Math.max(0, i), x, y, q, {
    away: distance,
    focus: x + focus * distance,
    present: lift,
    roll: 0.015 * stride + 0.018 * distance * Math.sign(focus),
    mirror: sheet === 'dispatch' && i > 0 && i < 5,
    taken: a >= times[sheet === 'dispatch' ? 3 : 2],
  });
  const [cx, cy, w, h] = item;
  if (i >= 7) handoff.book = { x: x + (cx - handoff.pin) * q, y: y + cy * q, r: w * q, height: h * q };
  return handoff;
}

// Registration points measured at the collar beneath the hair, not
// silhouette bounds (which would recenter the whole body on a raised arm).
const pins = {
  ponder: [219, 220, 218, 219, 219, 221, 221, 220, 221],
  reply: [219, 219, 220, 219, 219, 219, 220, 220, 220],
  map: [221, 217, 222, 222, 215, 217, 220, 220, 223],
  dispatch: [218, 204, 185, 214, 218, 220, 227, 221, 210],
  record: [221, 218, 225, 227, 221, 228, 232, 224, 232],
  owl: [200, 185, 167, 193, 191, 208, 218, 213, 207],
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

function bookRun(a, t) {
  const [, sheet, pose] = keyAt(walk, a);
  const i = sheet === 'give' && a > 7 && (a - 7) % 5.8 < 0.18 ? 2 : pose;
  const sx = 245;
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
    label: 'Publications',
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

// Whole painted poses. Slow answers wait on the open page, with an
// occasional page turn. A reply always finishes the lookup before speaking.
const consult = [
  [0, 0],
  [0.1, 1],
  [0.27, 2],
  [0.41, 3],
  [0.55, 4],
  [0.77, 5],
  [0.94, 6],
  [1.09, 7],
  [1.32, 4],
];
const glance = [
  [0, 8],
  [0.25, 4],
  [0.38, 3],
  [0.5, 2],
  [0.6, 1],
  [0.73, 0],
];
const explain = [
  [0, 0],
  [0.08, 1],
  [0.21, 2],
  [0.34, 3],
  [0.5, 4],
  [0.63, 5],
  [0.78, 6],
  [1.04, 7],
  [1.23, 6],
  [1.5, 7],
  [1.74, 8],
  [1.94, 7],
  [2.12, 6],
  [2.3, 5],
  [2.42, 4],
  [2.55, 3],
  [2.72, 2],
  [2.86, 1],
  [3, 0],
];
const unsure = [
  [0, 0],
  [0.14, 1],
  [0.33, 2],
  [0.5, 3],
  [0.72, 2],
  [0.96, 3],
  [1.16, 2],
  [1.36, 1],
  [1.55, 0],
];
// Follow the recorded line. Rest during the pause after the name and between the three invitations.
const greet = [
  [0, 0],
  [0.11, 2],
  [0.25, 3],
  [0.74, 2],
  [0.91, 1],
  [1.08, 0],
  [1.29, 2],
  [1.43, 3],
  [1.7, 2],
  [1.87, 3],
  [2.12, 2],
  [2.3, 3],
  [2.5, 2],
  [2.79, 3],
  [3.21, 2],
  [3.49, 0],
  [3.82, 2],
  [3.98, 3],
  [4.25, 2],
  [4.43, 3],
  [4.65, 1],
  [4.91, 0],
  [5.02, 2],
  [5.21, 3],
  [5.42, 4],
  [5.6, 5],
  [5.89, 6],
  [6.08, 7],
  [6.29, 6],
  [6.61, 7],
  [6.88, 8],
  [7.1, 7],
  [7.21, 6],
  [7.44, 5],
  [7.62, 6],
  [7.94, 7],
  [8.12, 6],
  [8.32, 7],
  [8.47, 6],
  [8.63, 5],
  [8.8, 4],
  [8.94, 3],
  [9.18, 2],
  [9.31, 3],
  [9.47, 2],
  [9.63, 1],
  [9.79, 0],
];

export function conversation(phase, a, t, mood) {
  let sheet = 'reply',
    i;
  if (phase === 'lookup') {
    sheet = 'ponder';
    const cycle = a < 1.35 ? a : 0.56 + ((a - 1.35 + 0.94) % 3.5);
    i = keyAt(consult, cycle)[1];
  } else if (phase === 'voice') {
    // Alternate between two hand poses. The volume of the current syllable
    // selects an open or closed mouth within that pose.
    const level = mood.level();
    const cycle = a % 5.2;
    if (cycle < 0.12) i = 0;
    else if (cycle < 1.9 || cycle >= 4.7) i = level < 0.014 ? 0 : level > 0.095 ? 3 : 2;
    else if (cycle < 2.1 || cycle > 4.52) i = 4;
    else if (level < 0.014) i = cycle > 4.25 ? 8 : 7;
    else i = level > 0.095 ? 6 : 5;
  } else if (phase === 'answer' && a < 0.74) {
    sheet = 'ponder';
    i = keyAt(glance, a)[1];
  } else {
    const line = phase === 'greeting' ? greet : mood === 'uncertain' ? unsure : explain;
    const seconds = phase === 'answer' ? a - 0.74 : a;
    if (seconds > line.at(-1)[0]) return null;
    i = keyAt(line, seconds)[1];
  }
  const bow = sheet === 'ponder' ? (i === 8 ? 0 : Math.min(1, i / 2)) : i === 1 ? 0.72 : 0;
  const lean = 0.006 * Math.sin(t * 1.85) + (sheet === 'reply' ? -0.009 * Math.sin(a * 3) : 0);
  return cel(sheet, i, home, 551 - 408 * 0.845 + 2.3 * bow + 0.9 * Math.sin(t * 2), 0.845, {
    roll: lean,
    t,
  });
}

export function performanceAt(mode, topic, age, t, lookX, waveTime, reduced) {
  if (mode === 'fetch' || mode === 'offer') {
    const a = mode === 'offer' ? pickupSeconds(topic) + age : age;
    if (topic === 'contact') return mailRun(a, t);
    if (topic === 'publications') return bookRun(a, t);
    return deliverItem(a, topic, t);
  }
  if (mode === 'writing' || mode === 'sealed' || mode === 'sealing') {
    if (mode === 'writing' && age > 1.37) age = 0.55 + ((age - 0.55) % 0.82);
    if (mode === 'sealing') age += 1.4;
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

// Typeset directly on the blank face of the teal credential.
function card(c, i) {
  const [x, y, scale] = [
    [219, 304, 0.66],
    [210, 335, 0.79],
    [211, 350, 1],
  ][i - 6];
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);
  c.textAlign = 'center';
  c.fillStyle = '#ffe8b4';
  c.font = 'bold 25px Georgia,serif';
  c.fillText('Kanghui Du', 0, -1, 130);
  c.fillStyle = '#e5d4a3';
  c.font = '13px Georgia,serif';
  c.fillText('Kyoto University', 0, 19, 121);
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
  const touching =
    ['wave', 'reply', 'ponder'].includes(sheet) ||
    (sheet === 'seal' && i < 7) ||
    (sheet === 'pivot' && i < 4);
  c.rect(0, 0, 1672, touching ? 560 : counter + 1);
  if (sheet === 'map' && i === 2) c.rect(x - 7, counter, 170, 16);
  c.clip();
  c.translate(x, y + q * cell);
  c.rotate(p.roll);
  c.scale(p.mirror ? -q : q, q);
  c.translate(-pin, -cell);
  if ((sheet === 'wave' || sheet === 'reply') && i > 0) {
    // Trace the resting fingertips where they cross the bottom of the waistcoat.
    c.clip(new Path2D('M0 0 H418 V418 H174 L180 404 L203 386 H108 V418 H0 Z'));
  }
  if (sheet === 'ponder' && i > 0) {
    c.clip(
      new Path2D(
        i === 1
          ? 'M0 0 H418 V418 H246 L212 389 H177 L170 418 H0 Z'
          : 'M0 0 H418 V418 H300 L287 385 H129 L109 418 H0 Z',
      ),
    );
  }
  const inset = sheet === 'post' && i === 2 ? 19 : sheet === 'map' && i === 2 ? 10 : 1;
  c.drawImage(art[sheet], sx + inset, sy, cell - inset - 1, cell - 1, inset, 0, cell - inset - 1, cell - 1);
  if (sheet === 'wave') {
    c.save();
    c.translate(188, 108);
    c.scale(0.3, 0.3);
    c.translate(-549, -342);
    blink(c, p.t);
    c.restore();
  }
  if (sheet === 'record' && i >= 6) card(c, i);
  if (sheet === 'give' || (sheet === 'return' && i >= 6)) title(c, p);
  if (sheet === 'seal' && i < 3) ink(c, p, letter);
  c.restore();
}
