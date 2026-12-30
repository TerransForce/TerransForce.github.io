// Room coordinates. The glass is behind reception. The noticeboard reader
// and the cartographer are both on the public side of the desk.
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

// Keep the boots in one place as she compares the sealed sheet with the
// board. The columns have different registration points under the heels.
const reader = { x: 264, floor: 904, scale: 1.02 };
const boot = [232, 206, 206];
const reading = [
  [0, 2],
  [0.85, 3],
  [2.2, 4],
  [3.7, 3],
  [3.98, 2],
  [4.17, 1],
  [4.36, 5],
  [5.18, 0],
  [7.4, 1],
  [7.68, 2],
  [9.5, 3],
  [10.72, 4],
  [12.35, 3],
  [12.58, 2],
  [12.8, 1],
  [13, 5],
  [14.7, 0],
  [16.65, 1],
  [16.92, 2],
];
export function atNoticeboard(x, y) {
  const dx = (x - reader.x) / reader.scale;
  const h = (reader.floor - y) / reader.scale;
  if (h < 0 || h > 595) return false;
  if (h > 495) return dx > -66 && dx < 116;
  if (h > 340) return dx > -136 && dx < 106;
  if (h > 130) return dx > -90 && dx < 125;
  return Math.abs(dx) < 54;
}
function noticeboardReader(c, sheet, time) {
  const phase = time % 18.2;
  const frame = reading.findLast(([at]) => at <= phase)[1];
  const col = frame % 3,
    row = Math.floor(frame / 3);
  c.save();
  c.translate(reader.x, reader.floor);
  c.scale(reader.scale, reader.scale);
  c.save();
  c.scale(115, 16);
  const shadow = c.createRadialGradient(0, 0, 0, 0, 0, 1);
  shadow.addColorStop(0, '#1a0714db');
  shadow.addColorStop(1, '#1a071400');
  c.fillStyle = shadow;
  c.fillRect(-1, -1, 2, 2);
  c.restore();
  c.drawImage(sheet, col * 418, row * 627, 418, 627, -boot[col], -609, 418, 627);
  c.restore();
}
// Coordinates of each fingertip in its own 512-pixel square. The palm
// stays on the table as his eyes follow the route from west to east.
const cartographer = { x: 1206, y: 303, scale: 0.704 };
const tips = [
  [28, 485],
  [151, 482],
  [237, 483],
  [279, 486],
  [295, 492],
  [341, 493],
];
const tracing = [
  [0, 0],
  [1.35, 1],
  [1.53, 2],
  [1.73, 3],
  [2.52, 4],
  [2.77, 5],
  [4.34, 4],
  [4.53, 3],
  [4.72, 2],
  [5.45, 1],
  [5.72, 0],
];
// The painted table is brought forward so the map stays above the navigation.
// Keep it in the same world position during the move into Projects.
const rim = new Path2D(
  'M1240 780 C1240 728 1359 701 1502 690 Q1503 685 1510 683 Q1504 669 1520 658 L1604 674 L1633 678 Q1635 661 1648 663 L1672 668 V1028 H1285 V966 L1281 947 L1284 928 L1279 890 Q1252 867 1253 812 Q1239 802 1240 780 Z',
);
export function mapTable(c, salon) {
  c.save();
  c.translate(1672, -282);
  c.scale(1.19, 1.19);
  c.translate(-1672, 0);
  c.clip(rim);
  c.drawImage(salon, 0, 0, 1672, 844, 0, 0, 1672, 844);
  // Carry the carved apron and legs to the lower edge of the room.
  c.drawImage(salon, 1240, 843, 432, 98, 1240, 843, 432, 185);
  c.restore();
}
export function atMap(x, y) {
  const dx = (x - cartographer.x) / cartographer.scale;
  const h = (y - cartographer.y) / cartographer.scale;
  if (y >= 628 && x > 1175) return true;
  if (h < 9 || h > 496) return false;
  if (h < 97) return dx > 184 && dx < 332;
  if (h < 206) return dx > 75 && dx < 430;
  return dx > 14 && dx < 477;
}
function mapReader(c, sheet, time) {
  const phase = time % 7.6;
  const frame = tracing.findLast(([at]) => phase >= at)[1];
  c.save();
  c.translate(cartographer.x, cartographer.y);
  c.scale(cartographer.scale, cartographer.scale);
  c.lineWidth = 4;
  c.strokeStyle = '#8d2e1e';
  c.lineCap = 'round';
  c.setLineDash([5, 8]);
  c.beginPath();
  c.moveTo(...tips[0]);
  for (let i = 1; i <= frame; i++) {
    const [x, y] = tips[i],
      [left, last] = tips[i - 1];
    c.quadraticCurveTo((left + x) / 2, (last + y) / 2 + (i % 2 ? 14 : -10), x, y);
  }
  c.stroke();
  c.setLineDash([]);
  for (const i of [0, 5]) {
    c.fillStyle = '#fdd488';
    c.beginPath();
    c.arc(...tips[i], 7, 0, Math.PI * 2);
    c.fill();
    c.stroke();
  }
  // The same cel contains his shoulders, both hands and face. The edge of
  // the map hides just his belt between his sleeves.
  const [upper, lower, inner, end] = [
    [86, 90, 0, 0],
    [148, 165, 60, 76],
    [196, 230, 97, 133],
    [222, 272, 126, 174],
    [247, 285, 144, 195],
    [266, 330, 160, 214],
  ][frame];
  c.beginPath();
  c.rect(0, 0, 512, 371);
  c.moveTo(upper, 370);
  c.lineTo(lower, 418);
  c.lineTo(lower + 46, 512);
  c.lineTo(0, 512);
  c.lineTo(0, 423);
  c.lineTo(end, 423);
  c.lineTo(inner, 370);
  c.closePath();
  c.moveTo(387, 370);
  c.lineTo(512, 370);
  c.lineTo(512, 512);
  c.lineTo(346, 512);
  c.lineTo(346, 421);
  c.lineTo(376, 410);
  c.lineTo(390, 397);
  c.closePath();
  c.clip();
  c.shadowColor = '#2a0a08a8';
  c.shadowBlur = 5;
  c.shadowOffsetY = 3;
  c.drawImage(sheet, (frame % 3) * 512, Math.floor(frame / 3) * 512, 512, 512, 0, 0, 512, 512);
  c.restore();
}
export function visitors(c, art, time) {
  if (art.reader) noticeboardReader(c, art.reader, time);
  if (art.cartographer) mapReader(c, art.cartographer, time);
}
