// Room coordinates. The glass is behind reception. The noticeboard reader
// and the visitor at the owl stand are both on the public side of the desk.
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

// Keep the boots in one place as she compares the sealed sheet with the
// board. The columns have different registration points under the heels.
const reader = { x: 266, floor: 908, scale: 0.815 };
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
// Only the dwarf (bottom row) enters from the right. He stops to look at
// the clockwork owl from across the map table and leaves by the same door.
function owlVisitor(c, art, time, salon) {
  const t = (time % 26) - 7;
  if (!art.travellers || !art.guests || t < 0 || t >= 11) return;
  const distance = Math.min(t, 11 - t);
  const walking = distance < 2.15;
  const progress = Math.min(1, distance / 2.15);
  const x = 1874 - 419 * progress;
  const floor = 915 - 30 * progress;
  const beat = distance - 2.15;
  const frame = walking
    ? [1, 2, 3, 0][Math.floor(t * 4) % 4]
    : beat < 0.18
      ? 0
      : beat < 0.38
        ? 1
        : beat < 1.01
          ? 2
          : 3;
  const pivot = walking ? [222, 219, 223, 217][frame] : [231, 225, 218, 218][frame];
  const y = floor + (walking ? 4 * Math.cos(t * 4 * Math.PI) : 0);
  const side = beat < 0.38 && t > 5.5 ? 1 : -1;
  c.save();
  c.translate(x, y);
  c.scale((side * 350) / 428, 350 / 428);
  c.drawImage(
    walking ? art.travellers : art.guests,
    Math.round(frame * 443.5) + 2,
    445,
    439,
    442,
    -pivot,
    -437,
    439,
    442,
  );
  c.restore();
  c.save();
  c.clip(mapTable);
  c.drawImage(salon, 0, 0, 1672, 941);
  c.restore();
}

export function visitors(c, art, time, salon) {
  if (art.reader) noticeboardReader(c, art.reader, time);
  owlVisitor(c, art, time, salon);
}
