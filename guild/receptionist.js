import { elbow } from './vendor/dragonbones-ik.js';

const mix = (a, b, u) => a + (b - a) * u;
const clamp = (x) => Math.min(1, Math.max(0, x));
const smooth = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x));
const step = (t, a, b) => smooth((t - a) / (b - a));
const point = (x, y) => ({ x, y });
const blend = (a, b, f) => point(mix(a.x, b.x, f), mix(a.y, b.y, f));
const length = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);
const angle = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);
const tip = (p, r, a) => point(p.x + r * Math.cos(a), p.y + r * Math.sin(a));

// Each index points to an actual spine in the painted bookcase.
const catalogue = {
  about: [272, 373, 0],
  experience: [349, 372, 0],
  news: [303, 297, 0],
  publications: [244, 295, 1],
  workshop: [372, 296, 1],
  projects: [323, 373, 1],
  contact: [1287, 479, 2],
};
export const pickupSeconds = 4.65;

// Blocking, in hall units. Head leads shoulders. At the shelf the hand
// remains in world space during contact, even as the body shifts weight.
export function performanceAt(mode, topic, age, t, lookX, lookY, waveTime, reduced) {
  const fetch = mode === 'fetch',
    offer = mode === 'offer';
  const writing = mode === 'writing',
    sealed = mode === 'sealed';
  const delivery = fetch || offer;
  const [sx, sy, item] = catalogue[topic] || catalogue.about;
  const a = fetch ? age : offer ? pickupSeconds : 0;
  const flip = delivery && item === 2 ? -1 : 1;
  const phase = (x, y) => step(a, x, y);
  const away = phase(0.28, 1.54) - phase(2.76, 4.08);
  const scale = 1 - 0.19 * away;
  const stride = Math.sin(Math.PI * away);
  const scan = phase(1.38, 1.68) - phase(1.84, 2.12);
  const x = mix(836, sx + flip * 173, away) + flip * 8 * scan;
  const nod = delivery || writing || sealed ? 0 : step(waveTime, 0, 0.22) - step(waveTime, 0.22, 0.66);
  const y = 384 - 12 * away + stride * Math.sin(away * Math.PI * 7) * 5 + Math.sin(t * 2.1) * 2.2 + nod * 4;
  const wrist = point(((sx - x) * flip) / scale, (sy - y) / scale);
  const turn = (delay) =>
    2 * (phase(0.04 + delay, 0.56 + delay) - phase(3.48 + delay, 4.03 + delay)) +
    2 * (phase(1.02 + delay, 1.48 + delay) - phase(2.4 + delay, 2.94 + delay));
  const head = Math.round(turn(0)),
    body = Math.round(turn(0.105));
  const tilt =
    0.041 * Math.sin(t * 1.7) +
    0.066 * lookX +
    0.08 * nod -
    0.105 * scan +
    (sy < 350 ? 0.13 : -0.14) * (phase(1.4, 1.82) - phase(2.25, 2.75)) -
    (writing ? 0.14 : 0);
  const pose = { head, body, tilt, x, y, flip, scale, lookX, lookY, t, away };
  const left = point(-48, 150),
    right = point(49, 153);
  const gesture = reduced ? 0 : step(waveTime, 0, 0.55) - step(waveTime, 1.58, 2.18);
  pose.wave = delivery ? gesture * (1 - phase(0, 0.33)) : writing || sealed ? 0 : gesture;
  pose.sway = gesture * Math.sin(waveTime * 11);
  pose.left = left;
  pose.right = right;
  pose.la = 1.55;
  pose.ra = -1.55;
  if (delivery) {
    const walk = phase(0.045, 0.57) - phase(3.56, 4.05);
    const swing = 28 * stride * Math.sin(away * 12);
    const reach = phase(1.18, 1.98);
    const pull = phase(2.28, 2.78);
    const cradle = phase(3.36, 4.04);
    const present = phase(4.01, 4.55);
    const bounce = Math.sin(Math.PI * present);
    pose.bend = phase(0.59, 1.22) - phase(3.48, 3.97);
    pose.right = blend(right, point(87 + swing, 168), walk);
    pose.ra = mix(-1.55, -2.96, walk);
    const travelling = blend(left, point(-93 - swing, 164), walk);
    const browsing = point(wrist.x + 44 + 24 * scan, wrist.y + 20 + scan * (sy < 350 ? 38 : -50));
    pose.left = blend(travelling, browsing, reach);
    pose.la = mix(1.55, 3.05, walk) + reach * 2.28;
    const hold = point(
      -107 + cradle * 107,
      72 + Math.sin(away * 13) * stride * 5 + present * 23 - 12 * bounce + 2 * Math.sin(t * 2),
    );
    const home = blend(wrist, hold, pull);
    const r = mix(item === 2 ? 87 : 63, 117, pull) + cradle * 21 + present * 37 + 6 * bounce;
    const width = mix(item === 2 ? 65 : 19, r, pull);
    const onShelf = phase(1.38, 1.9) - phase(2.28, 2.63);
    pose.shine = { x: sx, y: sy, p: onShelf };
    if (a >= 2.13) {
      pose.book = {
        ...home,
        r,
        width,
        index: item,
        topic,
        rotation: -0.18 * Math.sin(pull * Math.PI) - 0.09 * stride,
      };
    }
    const grip = phase(1.86, 2.13);
    const contact = point(home.x - width * 0.395 + 34 * (1 - pull) - 10 * pull, home.y + r * 0.27);
    pose.left = blend(pose.left, contact, grip);
    pose.la = mix(pose.la, 2 * Math.PI - 0.74 + 1.4 * pull, grip);
    pose.grab = grip;
    const join = phase(2.6, 3.36);
    pose.right = blend(pose.right, point(home.x + width * 0.395 + 9, home.y + r * 0.27), join);
    pose.ra = mix(pose.ra, -0.68, join);
    pose.support = join;
  } else if (writing || sealed) {
    const s = sealed ? 3.16 : age;
    const up = step(s, 1.91, 2.84);
    const press = step(s, 1.38, 1.68) - step(s, 1.68, 2);
    const writingHand = point(
      -72 + 44 * step(s, 0.45, 1.45) + 5 * Math.sin(34 * s),
      118 + 5 * Math.sin(s * 26),
    );
    pose.book = {
      x: 0,
      y: 147 - up * 59,
      r: 161,
      width: 161,
      index: s < 1.65 ? 2 : 3,
      writing: s,
      rotation: 0,
    };
    pose.left = blend(blend(writingHand, point(-17, 143), press), point(-78, 120), up);
    pose.right = blend(point(83, 138), point(78, 120), up);
    pose.la = mix(1.55, 0.53, up);
    pose.ra = mix(-1.57, -0.53, up);
    pose.support = pose.grab = 1;
  } else {
    const rest = step(waveTime, 2.1, 2.8) * Math.sin(t * 1.4);
    left.x += rest * 6;
    left.y -= 2 * Math.cos(t * 2);
    right.x -= rest * 4;
  }
  return pose;
}

// Atlas rectangles and pivots are in source pixels. All rotations are
// rigid joint rotations. The cuffs overlap the wrists by a few pixels.
function paintPart(c, atlas, rect, pivot, x, y, scaleX, scaleY = scaleX, rotation = 0) {
  c.save();
  c.translate(x, y);
  c.rotate(rotation);
  c.scale(scaleX, scaleY);
  const [sx, sy, w, h] = rect;
  c.drawImage(atlas, sx, sy, w, h, sx - pivot[0], sy - pivot[1], w, h);
  c.restore();
}
function sleeve(c, parts, a, b, upper) {
  const rect = upper ? [594, 43, 332, 655] : [949, 39, 272, 714];
  const pivot = upper ? [760, 193] : [1084, 172];
  const distance = length(a, b);
  const width = upper ? 0.232 : 0.244;
  paintPart(
    c,
    parts,
    rect,
    pivot,
    a.x,
    a.y,
    width,
    distance / (upper ? 374 : 553),
    angle(a, b) - Math.PI / 2,
  );
}
function arm(p, sign) {
  const left = sign < 0;
  const root = point(sign * [70, 52, 17, 52, 68][p.body], 23);
  const hand = left ? p.left : p.right;
  const upper = 112,
    lower = 92;
  const fore = mix(68, lower, clamp((length(root, hand) - 124) / 74));
  let joint = elbow(root, hand, upper, fore, !left);
  if (left && p.bend) {
    const reverse = elbow(root, hand, upper, fore, true);
    const turning = Math.sin(Math.PI * p.bend);
    joint = blend(joint, reverse, p.bend);
    joint.y += turning * 39;
    joint.x -= turning * 32;
  }
  // Raise in an arc around a grounded elbow and turn the open palm out.
  if (left && p.wave) {
    const e = blend(joint, point(-119, 92), p.wave);
    const a = mix(angle(joint, hand), -1.71 + 0.095 * p.sway, p.wave);
    return {
      root,
      joint: e,
      hand: tip(e, mix(fore, 103, p.wave), a),
      rotation: mix(p.la, -0.22 + 0.39 * p.sway, p.wave),
      sign,
    };
  }
  return { root, joint, hand, rotation: left ? p.la : p.ra, sign };
}
function fingers(c, parts, p, arm) {
  const { hand, sign, rotation } = arm;
  const wave = sign < 0 && p.wave > 0.36;
  const grip = (sign < 0 ? p.grab : p.support) > 0.58;
  const [rect, pivot] = wave
    ? [
        [582, 761, 253, 409],
        [711, 1104],
      ]
    : grip
      ? [
          [1042, 801, 204, 369],
          [1101, 1102],
        ]
      : [
          [837, 759, 188, 412],
          [917, 1104],
        ];
  c.save();
  const seat = tip(hand, grip ? 6 : 4, angle(hand, arm.joint));
  c.translate(seat.x, seat.y);
  c.rotate(rotation);
  c.scale(-sign * 0.2, 0.2);
  if (wave) {
    c.beginPath();
    c.moveTo(-129, -345);
    c.lineTo(122, -345);
    c.lineTo(122, 78);
    c.lineTo(-77, 78);
    c.lineTo(-84, -134);
    c.closePath();
    c.clip();
  }
  paintPart(c, parts, rect, pivot, 0, 0, 1);
  c.restore();
}
function dress(c, art, p) {
  const bodies = [
    [art.parts, [10, 32, 580, 733], [313, 190], 0.245],
    [art.angle, [89, 564, 453, 683], [351, 673], 0.285],
    [art.turn, [95, 513, 427, 733], [353, 645], 0.266],
    [art.angle, [678, 557, 484, 689], [933, 670], 0.28],
    [art.turn, [706, 512, 449, 728], [927, 645], 0.331],
  ];
  const [image, rect, pivot, q] = bodies[p.body];
  // Tuck the skirt behind the counter on every view, including the
  // smaller silhouette at the back of the room.
  c.save();
  c.beginPath();
  c.rect(-134, -62, 268, 62 + (533 - p.y) / p.scale);
  c.clip();
  const half = [43, 41, 36, 38, 48][p.body];
  const shift = p.body === 2 ? -10 : 0;
  c.save();
  c.translate(shift, 0);
  c.beginPath();
  c.moveTo(-half, 109);
  c.lineTo(half, 109);
  c.lineTo(half + 25, 227);
  c.lineTo(-half - 25, 227);
  c.closePath();
  c.clip();
  c.drawImage(art.parts, 0, 1050, 617, 175, -half - 26, 108, half * 2 + 52, 125);
  c.restore();
  if (p.body !== 0) {
    c.fillStyle = '#edb491';
    c.fillRect(-14, -42, 28, 35);
  }

  paintPart(c, image, rect, pivot, 0, -4, q, p.body === 4 ? 0.29 : q);
  c.restore();
}
function face(c, art, p, blink) {
  const heads = [
    [art.host, [296, 0, 637, 564], [652, 513], 0.265],
    [art.angle, [62, 1, 560, 533], [365, 477], 0.282],
    [art.turn, [80, 2, 530, 491], [358, 449], 0.305],
    [art.angle, [685, 1, 507, 528], [911, 468], 0.274],
    [art.turn, [674, 2, 512, 485], [927, 433], 0.312],
  ];
  const [img, rect, pivot, q] = heads[p.head];
  c.save();
  c.translate(3 * p.lookX, -28 + 2 * p.lookY + 2 * Math.cos(p.t * 1.6));
  c.rotate(p.tilt);
  if (!p.head) c.scale(p.flip, 1);
  c.scale(q, q);
  c.translate(-pivot[0], -pivot[1]);
  c.drawImage(img, ...rect, ...rect);
  if (p.head === 0) {
    blink(c, p.t);
    // A small speaking cycle during the greeting and the hand-off.
    if (p.speech > 0) {
      const open = p.speech * (0.58 + 0.42 * Math.sin(p.t * 23));
      c.translate(651, 451);
      c.rotate(-0.127);
      c.fillStyle = '#833629';
      c.beginPath();
      c.moveTo(-41, -1);
      c.quadraticCurveTo(3, open * 43, 41, -3);
      c.quadraticCurveTo(1, 3, -41, -1);
      c.fill();
      c.fillStyle = '#fff0df';
      c.beginPath();
      c.moveTo(-31, 0);
      c.quadraticCurveTo(2, open * 12, 33, -1);
      c.quadraticCurveTo(1, 2, -31, 0);
      c.fill();
    }
  }
  c.restore();
}
function drawItem(c, gifts, b, flip, letter) {
  c.save();
  c.translate(b.x, b.y);
  c.rotate(b.rotation);
  c.scale(flip, 1);
  const [w, r] = [b.width, b.r];
  c.drawImage(gifts, (b.index % 2) * 627, Math.floor(b.index / 2) * 627, 627, 627, -w / 2, -r / 2, w, r);
  if (b.index < 2 && w > 100) {
    const label = b.topic === 'about' ? 'Profile' : b.topic;
    c.save();
    c.translate(0, r * 0.116);
    c.rotate(-0.023);
    c.fillStyle = b.index === 0 ? '#4b1516' : '#0c3332';
    c.strokeStyle = '#daac5a';
    c.lineWidth = r * 0.006;
    c.fillRect(-w * 0.226, -r * 0.052, w * 0.452, r * 0.104);
    c.strokeRect(-w * 0.226, -r * 0.052, w * 0.452, r * 0.104);
    c.fillStyle = '#ffe7ac';
    c.font = 'bold ' + r * 0.06 + 'px Georgia, serif';
    c.textAlign = 'center';
    c.fillText(label.toUpperCase(), 0, r * 0.019, w * 0.4);
    c.restore();
  }
  if (b.writing && b.index === 2) {
    c.fillStyle = '#5e3018';
    c.font = 'italic 7px Georgia,serif';
    letter.forEach((line, i) =>
      c.fillText(
        line.slice(0, Math.ceil(line.length * clamp((b.writing - 0.32) * 5 - i))),
        -46,
        -38 + i * 11,
        60,
      ),
    );
  }
  c.restore();
}

// Separate occlusion passes keep the hands in front of the cover, and the
// raised arm behind the torso as she reaches into the shelves.
export function drawActor(c, art, p, blink, letter) {
  c.save();
  c.translate(p.x, p.y);
  c.scale(p.scale * p.flip, p.scale);
  const arms = [arm(p, -1), arm(p, 1)];
  const rear = p.body >= 3;
  const side = p.body === 2;
  const upper = (a) => sleeve(c, art.parts, a.root, a.joint, true);
  const lower = (a) => sleeve(c, art.parts, a.joint, a.hand, false);
  const hand = (a) => fingers(c, art.parts, p, a);
  const item = () => {
    if (p.book) drawItem(c, art.gifts, p.book, p.flip, letter);
  };
  if (rear || side) {
    upper(arms[0]);
    lower(arms[0]);
    if (rear || !p.book) {
      item();
      hand(arms[0]);
    }
    if (rear) {
      upper(arms[1]);
      lower(arms[1]);
      hand(arms[1]);
    }
  } else arms.forEach(upper);
  dress(c, art, p);
  face(c, art, p, blink);
  if (p.body === 3) upper(arms[0]);
  if (side) {
    if (p.book) {
      lower(arms[0]);
      item();
      hand(arms[0]);
    }
    upper(arms[1]);
    lower(arms[1]);
    hand(arms[1]);
  }
  if (!side && !rear) {
    arms.forEach(lower);
    item();
    hand(arms[1]);
    hand(arms[0]);
  }
  c.restore();
}
