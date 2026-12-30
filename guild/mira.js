import {
  T,
  v,
  pi,
  sin,
  cos,
  group,
  box,
  ball,
  cyl,
  stroke,
  ring,
  link,
  batch,
  star,
  flat,
  gold,
  brass,
  ink,
  jade,
  wine,
  paper,
} from './atelier.js';
const skin = 0xffbe91,
  hair = 0x592628,
  lock = 0x702f27,
  cream = 0xffefd1,
  blush = 0xf48a76;
const white = flat(0xfff9ef);
function face(parent) {
  const head = group(parent, 0, 0.38, 0.035);
  const solid = group(head);
  ball(solid, hair, 0, 0.026, -0.102, 0.428, 0.43, 0.372);
  ball(solid, skin, 0, 0, 0, 0.373, 0.357, 0.333);
  ball(solid, skin, 0, -0.071, 0.332, 0.022, 0.017, 0.014);
  const eyes = [];
  for (const s of [-1, 1]) {
    ball(solid, skin, s * 0.351, -0.055, -0.007, 0.065, 0.087, 0.047);
    ball(solid, gold, s * 0.367, -0.132, 0.025, 0.027);
    ball(solid, jade, s * 0.366, -0.175, 0.027, 0.026, 0.04, 0.025);
    const cheek = ball(solid, blush, s * 0.209, -0.117, 0.257, 0.055, 0.021, 0.008);
    cheek.rotation.y = s * 0.58;
    cheek.rotation.x = 0.34;
    const eye = group(head, s * 0.138, -0.026, 0.303);
    eye.rotation.y = s * 0.36;
    ball(eye, cream, 0, 0, 0, 0.071, 0.086, 0.021);
    ball(eye, ink, 0, 0, 0.011, 0.061, 0.084, 0.023);
    ball(eye, 0x176261, 0, -0.007, 0.018, 0.054, 0.072, 0.023);
    ball(eye, 0x251323, 0, 0.007, 0.029, 0.042, 0.059, 0.021);
    ball(eye, white, -0.019, 0.038, 0.049, 0.018);
    ball(eye, white, 0.024, -0.033, 0.046, 0.009);
    stroke(
      eye,
      hair,
      0.01,
      [-0.064 * s, 0.024, 0.01],
      [0, 0.081, 0.012],
      [0.063 * s, 0.053, 0.01],
      [0.09 * s, 0.067, 0],
    );
    eyes.push(batch(eye));
    stroke(
      solid,
      lock,
      0.012,
      [s * 0.08, 0.102, 0.31],
      [s * 0.143, 0.122, 0.288],
      [s * 0.204, 0.106, 0.26],
    );
    ball(solid, hair, s * 0.343, 0.014, 0.068, 0.087, 0.307, 0.154).rotation.z = s * 0.136;
    ball(solid, lock, s * 0.312, 0.126, 0.17, 0.078, 0.246, 0.109).rotation.z = s * 0.37;
    ball(solid, hair, s * 0.32, 0.215, -0.16, 0.174, 0.175, 0.173);
    ring(solid, brass, s * 0.325, 0.22, -0.061, 0.153, 0.016);
    for (let i = 0; i < 6; i++) {
      const x = s * (0.336 + 0.024 * sin(i * 2)),
        y = -0.139 - 0.077 * i;
      ball(
        solid,
        i % 2 ? hair : lock,
        x,
        y,
        0.005 + i * 0.028,
        0.077 - i * 0.004,
        0.106,
        0.078,
      ).rotation.z = s * (i % 2 ? 0.39 : -0.39);
    }
    ball(solid, wine, s * 0.335, -0.565, 0.156, 0.064, 0.039, 0.074);
    ball(solid, lock, s * 0.335, -0.632, 0.156, 0.052, 0.089, 0.059);
  }
  // Swept fringe and a brass clasp with a scarlet plume.
  for (const [x, y, r, angle] of [
    [-0.194, 0.227, 0.218, -0.79],
    [-0.044, 0.299, 0.193, -1.04],
    [0.182, 0.248, 0.192, 0.78],
  ]) {
    ball(solid, lock, x, y, 0.2, 0.106, r, 0.096).rotation.z = angle;
  }
  const ornament = group(solid, 0.317, 0.211, 0.172);
  for (let i = 0; i < 3; i++) {
    const plume = group(ornament);
    plume.rotation.z = -0.33 - i * 0.37;
    ball(plume, i === 1 ? 0xd23443 : wine, 0, 0.145, 0, 0.046, 0.177, 0.027);
    cyl(plume, gold, 0, 0.129, 0.026, 0.002, 0.006, 0.275, 7);
  }
  star(ornament, 0, 0, 0.042, 0.097);
  const mouth = group(head, 0, -0.151, 0.3);
  mouth.rotation.x = 0.39;
  stroke(mouth, 0x922f37, 0.009, [-0.058, 0.012, 0], [0, -0.007, 0.006], [0.058, 0.012, 0]);
  ball(mouth, 0xa8363b, 0, -0.002, 0.004, 0.047, 0.012, 0.007);
  batch(solid);
  return { head, eyes, mouth };
}
function arm(parent, s) {
  const g = group(parent);
  const sleeve = cyl(g, cream, 0, 0, 0, 0.095, 0.116, 1);
  const puff = ball(g, cream, 0, 0, 0, 0.133, 0.155, 0.14);
  const wrist = cyl(g, jade, 0, 0, 0, 0.075, 0.1, 1);
  const joint = ball(g, cream, 0, 0, 0, 0.098);
  const cuff = cyl(g, gold, 0, 0, 0, 0.082, 0.084, 1);
  const band = cyl(g, brass, 0, 0, 0, 0.102, 0.103, 1);
  const hand = group(g);
  ball(hand, skin, 0, 0, 0, 0.071, 0.056, 0.088);
  for (let i = -1; i <= 2; i++)
    ball(hand, skin, (i - 0.5) * 0.028, 0, 0.059, 0.019, 0.032, 0.054 - Math.abs(i - 0.5) * 0.007);
  ball(hand, skin, -s * 0.048, 0.032, 0.034, 0.028, 0.028, 0.058).rotation.y = -s * 0.63;
  batch(hand);
  return (shoulder, target, grip) => {
    // Solve the elbow on a bend plane, keeping the wrist attached to the moving prop.
    const delta = target.clone().sub(shoulder),
      length = delta.length();
    delta.normalize();
    const bend = v(s * 0.78, -1, -0.45);
    bend.addScaledVector(delta, -delta.dot(bend)).normalize();
    const elbow = shoulder
      .clone()
      .lerp(target, 0.48)
      .addScaledVector(bend, Math.sqrt(Math.max(0.002, 0.41 ** 2 - (length / 2) ** 2)));
    elbow.y = Math.max(elbow.y, 1.132);
    joint.position.copy(elbow);
    puff.position.lerpVectors(shoulder, elbow, 0.23);
    link(sleeve, shoulder, elbow);
    link(wrist, elbow, target);
    link(band, elbow, elbow.clone().lerp(target, 0.105));
    link(cuff, elbow.clone().lerp(target, 0.81), elbow.clone().lerp(target, 0.95));
    hand.position.copy(target);
    hand.rotation.set(0.15 - grip * 0.32, -s * (0.49 + grip * 0.7), -s * grip * 0.84);
  };
}
export function receptionist(scene) {
  const body = group(scene);
  const clothes = group(body);
  cyl(clothes, jade, 0, -0.28, 0, 0.27, 0.197, 0.55);
  cyl(clothes, 0x153841, 0, -0.55, 0, 0.206, 0.35, 0.43);
  cyl(clothes, skin, 0, 0.02, 0, 0.15, 0.119, 0.19);
  cyl(clothes, cream, 0, -0.012, 0, 0.21, 0.258, 0.119);
  for (const s of [-1, 1]) {
    stroke(
      clothes,
      gold,
      0.012,
      [s * 0.206, -0.071, 0.149],
      [s * 0.122, -0.236, 0.205],
      [s * 0.107, -0.46, 0.184],
    );
    ball(clothes, wine, s * 0.072, -0.089, 0.237, 0.086, 0.054, 0.031).rotation.z = 0.34 * s;
    box(clothes, wine, s * 0.043, -0.191, 0.23, 0.05, 0.16, 0.016).rotation.z = 0.31 * s;
    for (let i = 0; i < 3; i++) ball(clothes, gold, s * 0.068, -0.282 - i * 0.069, 0.228 - 0.01 * i, 0.015);
  }
  star(clothes, 0, -0.092, 0.269, 0.058);
  batch(clothes);
  const { head, eyes, mouth } = face(body);
  const arms = [arm(scene, -1), arm(scene, 1)];
  return function animate(t, look, reach, hands, grip, talking, smile) {
    const breath = 0.012 * sin(t * 2.62);
    body.position.set(reach.x, 1.508 + breath - reach.y, -0.487 + reach.z);
    body.rotation.set(reach.z * 0.66, look.x * 0.56, 0.018 * sin(t * 1.84) - reach.x * 0.26);
    head.rotation.set(
      0.03 + look.y + 0.022 * sin(t * 2.28),
      look.x * 0.61,
      0.043 * sin(t * 1.55) + 0.12 * smile,
    );
    const blink = Math.max(0, 1 - Math.abs(((t + 0.72) % 3.7) - 1.88) * 9);
    for (const eye of eyes) eye.scale.y = 1 - 0.96 * blink;
    mouth.scale.y = 1 + smile * 0.49 + talking * (0.94 + sin(t * 22) * 0.87);
    mouth.scale.x = 1 + 0.15 * smile;
    body.updateMatrixWorld();
    for (let i = 0; i < 2; i++) {
      const s = i ? 1 : -1;
      arms[i](body.localToWorld(v(0.256 * s, -0.063, 0)), hands[i], grip[i]);
    }
  };
}
