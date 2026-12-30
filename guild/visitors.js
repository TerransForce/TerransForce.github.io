// Coordinates are in the painted room. Split the glass at the leading,
// and keep the travellers in the aisles between counter and back wall.
const glass = new Path2D();
for (const [a, b] of [
  [570, 625],
  [631, 683],
  [710, 773],
  [778, 837],
  [842, 904],
  [909, 968],
  [995, 1046],
  [1053, 1106],
]) {
  const side = a < 700 || a > 980;
  for (const [top, base] of side
    ? [
        [211, 378],
        [384, 491],
      ]
    : [
        [154, 226],
        [232, 378],
        [384, 491],
      ]) {
    glass.rect(a, top, b - a, base - top);
  }
}
glass.moveTo(713, 149);
glass.quadraticCurveTo(723, 112, 746, 97);
glass.quadraticCurveTo(763, 108, 772, 149);
glass.moveTo(780, 149);
glass.quadraticCurveTo(790, 106, 805, 97);
glass.quadraticCurveTo(826, 121, 832, 149);
glass.moveTo(845, 149);
glass.quadraticCurveTo(852, 119, 869, 98);
glass.quadraticCurveTo(888, 110, 900, 149);
glass.moveTo(911, 149);
glass.quadraticCurveTo(917, 115, 937, 98);
glass.quadraticCurveTo(957, 118, 962, 149);
const diamonds = new Path2D();
for (const x of [569, 1052]) {
  for (let y = 100; y < 375; y += 54) {
    diamonds.moveTo(x, y);
    diamonds.lineTo(x + 56, y + 108);
    diamonds.moveTo(x + 56, y);
    diamonds.lineTo(x, y + 108);
  }
}
const aisle = new Path2D(
  'M115 312 H1556 V680 H1493 V558 L1466 541 L1424 531 H260 L192 547 L177 558 V684 H115 Z',
);
const furniture = new Path2D(
  'M237 537 V497 H257 V484 H282 V452 H307 V482 H353 V494 H364 V507 H375 V540 Z M374 540 Q376 518 401 514 V505 H409 L410 514 Q433 515 436 540 Z M1248 538 L1261 509 H1270 L1310 429 L1344 410 L1335 456 L1280 508 V530 H1295 V494 H1418 V540 Z M1439 280 L1506 267 L1587 309 L1591 488 H1442 V426 L1460 401 Z',
);
const mapTable = new Path2D('M1241 941 V790 Q1223 727 1509 694 L1507 669 L1588 661 L1672 638 V941 Z');
function flight(c, sky, elapsed, kind, direction, duration, scale, level, drift) {
  if (elapsed < 0 || elapsed >= duration) return;
  const progress = elapsed / duration;
  const x = 837 + (progress - 0.5) * direction * 778;
  const phase = elapsed * (kind === 0 ? 1.23 : 1.7);
  const beat = phase % 1;
  const wing = Math.floor(phase) % 4 === 3 ? 1 : beat < 0.28 ? 0 : beat < 0.45 ? 1 : beat < 0.75 ? 2 : 1;
  const y =
    level +
    drift * (progress - 0.5) +
    Math.sin(progress * 6.28) * 10 -
    (kind === 1 ? 30 : 64) * Math.sin(progress * Math.PI) ** 4 +
    (kind === 2 ? Math.sin(3 * elapsed) * 3.8 : -2.5 * Math.cos(phase * 6.28));
  const frame = kind === 2 ? 0 : wing;
  // The downstroke extends a little below the other two cels.
  const [sourceY, pin, height] = [
    [0, 226, frame === 2 ? 432 : 412],
    frame === 2 ? [434, 219, 410] : [414, 239, 426],
    [848, 181, 367],
  ][kind];
  c.save();
  c.translate(x, y);
  c.scale(direction * scale, scale);
  c.rotate(kind === 2 ? 0.04 * Math.sin(2 * elapsed) : 0.055 * Math.cos(progress * 6.28) + drift / 778);
  c.globalAlpha = kind === 2 ? 0.94 : 0.85;
  c.drawImage(sky, frame * 427, sourceY, 427, height, -213, -pin, 427, height);
  if (kind === 2) {
    // The four blades foreshorten around the vertical mast.
    c.translate(16, -148);
    c.strokeStyle = '#362339';
    c.lineCap = 'round';
    c.lineWidth = 10;
    for (let i = 0; i < 4; i++) {
      const a = elapsed * 27 + (i * Math.PI) / 2;
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(224 * Math.cos(a), 21 * Math.sin(a));
      c.stroke();
    }
    c.lineWidth = 4;
    c.globalAlpha = 0.5;
    c.beginPath();
    c.ellipse(0, 0, 224, 21, 0, 0, Math.PI * 2);
    c.stroke();
  }
  c.restore();
}

export function outside(c, sky, time, visitor) {
  if (!sky) return;
  const cycle = Math.floor(time / 48);
  const t = time % 48;
  const direction = cycle % 2 ? -1 : 1;
  if (!visitor && (t < 1.6 || (t > 9 && t < 17) || (t > 24 && t < 33) || t > 43)) return;
  c.save();
  c.clip(glass);
  flight(c, sky, t - 1.6, 0, direction, 7.4, 0.349, 233, -32);
  flight(c, sky, t - 17, 1, -direction, 6.7, 0.238, 232, 20);
  flight(c, sky, t - 18.16, 1, -direction, 5.75, 0.171, 196, 15);
  flight(c, sky, t - 33, 2, direction, 9.8, 0.237, 239, 12);
  if (visitor) {
    flight(
      c,
      sky,
      time - visitor.at + 0.62,
      visitor.kind,
      visitor.side,
      6.7,
      [0.34, 0.3, 0.26][visitor.kind],
      265,
      -42,
    );
  }
  c.strokeStyle = '#251b3080';
  c.lineWidth = 1.35;
  c.stroke(diamonds);
  c.restore();
}

function guest(c, art, side, kind, x, y, size, frame, pivot) {
  const s = size / 428;
  c.save();
  c.translate(x, y);
  c.scale(side * s, s);
  const sx = Math.round(frame * 443.5);
  c.drawImage(art, sx + 2, kind * 445, 439, 442, -pivot, -437, 439, 442);
  c.restore();
}
function walk(c, art, time, side, kind, x, floor, size) {
  const stride = time * (kind === 0 ? 0.87 : 1);
  const frame = [1, 2, 3, 0][Math.floor(stride * 4) % 4];
  const y = floor + 4.2 * Math.cos(stride * 4 * Math.PI);
  const pivot = kind === 0 ? [232, 241, 229, 235][frame] : [222, 219, 223, 217][frame];
  guest(c, art, side, kind, x, y, size, frame, pivot);
}

// Cross the rear aisle, behind Mia and the objects on the counter.
export function passers(c, art, time, salon) {
  const t = (time % 26) - 7.3,
    lap = Math.floor(time / 26);
  if (!art || t < 0 || t > 10) return;
  const side = lap % 2 ? 1 : -1,
    kind = lap % 2;
  c.save();
  c.clip(aisle);
  const x = 836 + side * (t / 10 - 0.5) * 1850;
  c.globalAlpha = Math.max(0, Math.min(1, (680 - Math.abs(x - 836)) / 145));
  walk(c, art, t, side, kind, x, 672, kind ? 275 : 329);
  c.globalAlpha = 1;
  c.clip(furniture);
  c.drawImage(salon, 0, 0, 1672, 941);
  c.restore();
}

// In the foreground guests stop briefly at the ends of the desk.
export function visitors(c, art, resting, time, salon) {
  const lap = Math.floor(time / 13),
    t = time % 13;
  if (!art || !resting || t < 0.45 || t > 8.95) return;
  const side = lap % 2 ? -1 : 1,
    kind = (lap + Math.floor(lap / 2)) % 2;
  const progress = Math.min(1, (t - 0.45) / 2.15, (8.95 - t) / 2.15);
  const x = 836 + side * (-1030 + progress * (kind ? 419 : 436));
  const floor = 915 - 30 * progress;
  const size = kind ? 350 : 432;
  c.save();
  c.fillStyle = '#1a0819a6';
  c.beginPath();
  c.ellipse(x, floor, 112, 13, 0, 0, 2 * Math.PI);
  c.fill();
  if (progress < 1) {
    walk(c, art, t, t > 6.8 ? -side : side, kind, x, floor, size);
  } else {
    // Settle both feet, turn towards the desk and look up.
    const beat = Math.min(t - 2.6, 6.8 - t);
    const frame = beat < 0.18 ? 0 : beat < 0.38 ? 1 : beat < 1.01 ? 2 : 3;
    const pivot = kind ? [231, 225, 218, 218][frame] : [247, 240, 221, 219][frame];
    guest(
      c,
      resting,
      beat < 0.38 && t > 4.7 ? -side : side,
      kind,
      x,
      floor,
      size + 1.5 * Math.sin(t * 2),
      frame,
      pivot,
    );
  }
  if (side < 0) {
    c.clip(mapTable);
    c.drawImage(salon, 0, 0, 1672, 941);
  }
  c.restore();
}
