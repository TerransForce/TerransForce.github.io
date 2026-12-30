import { T, pi, v, sin, cos, rand } from './atelier.js';
import { room } from './room.js?v=4';
import { receptionist } from './mira.js?v=4';
import { props } from './props.js?v=4';

const clamp = (x) => Math.max(0, Math.min(1, x));
const ease = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x));
const phase = (t, a, b) => ease((t - a) / (b - a));
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
export async function createWorld(stage, select) {
  const canvas = stage.querySelector('canvas');
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
  });
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(44, 1, 0.03, 38);
  scene.background = new T.Color(0x29161d);
  scene.fog = new T.FogExp2(0x321629, 0.053);
  const fill = new T.HemisphereLight(0xffebdf, 0xffad94, 1.54);
  scene.add(fill);
  const sun = new T.DirectionalLight(0xffe4b0, 1.65);
  sun.position.set(-3, 5, 4);
  scene.add(sun);
  renderer.shadowMap.enabled = true;
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 4, bottom: -4, near: 0.2, far: 14 });
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.normalBias = 0.009;
  sun.shadow.bias = -0.00025;
  sun.shadow.radius = 2;
  const rim = new T.DirectionalLight(0x80bbff, 2.45);
  rim.position.set(1, 4, -4);
  scene.add(rim);
  for (const s of [-1, 1]) {
    const lamp = new T.PointLight(0xff9b44, 3.1, 3.8, 1.64);
    lamp.position.set(s * 1.4, 1.56, 0.33);
    scene.add(lamp);
  }
  const hall = room(scene);
  const mira = await receptionist(scene);
  const { books, sheet, nib, seal, inscribe, reveal, wax, fold } = props(scene);
  const binding = (topic) => (['experience', 'news', 'about'].includes(topic) ? 0 : 1);
  scene.traverse((m) => {
    if (!m.isMesh || m.material.transparent || m.material.isMeshBasicMaterial) return;
    m.receiveShadow = true;
    m.castShadow = true;
  });
  const motes = new T.BufferGeometry(),
    coords = [];
  for (let i = 0; i < 140; i++) coords.push(rand() * 10 - 5, rand() * 4, rand() * 6 - 2);
  motes.setAttribute('position', new T.Float32BufferAttribute(coords, 3));
  const dust = new T.Points(
    motes,
    new T.PointsMaterial({ size: 0.013, color: 0xffdb87, transparent: true, opacity: 0.68 }),
  );
  scene.add(dust);
  const navigation = Array.from(stage.querySelectorAll('.spot'));
  const ray = new T.Raycaster();
  let pointerX = 0,
    pointerY = 0,
    pan = 0,
    pitch = 0,
    drag,
    hover;
  let mode = 'hall',
    station = 'reception',
    key = '',
    start = 0,
    elapsed = 0,
    last = 0;
  let carry = 0,
    open = 0,
    write = 0,
    angle = 0,
    scroll = 0,
    wave = false;
  const cameraTarget = v(0, 1.51, 0);
  camera.position.set(0, 2.86, 8.6);
  function resize() {
    const w = stage.clientWidth,
      h = stage.clientHeight;
    camera.aspect = w / h;
    renderer.setPixelRatio(Math.min(1.65, devicePixelRatio, Math.sqrt(2100000 / (w * h))));
    renderer.setSize(w, h, false);
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener('resize', resize);
  function pick() {
    ray.setFromCamera({ x: pointerX, y: pointerY }, camera);
    if (mode === 'talk') {
      if (station === 'projects') {
        const hit = ray.intersectObject(hall.routeMap)[0];
        if (hit) return hit.uv.x < 0.5 ? 'Moonshot' : 'CREST';
        return;
      }
      if (station === 'reception') {
        if (ray.intersectObject(nib).length || ray.intersectObject(seal).length) return 'Write a letter';
        if (ray.intersectObject(books[0].root).length) return 'Profile';
        if (ray.intersectObject(books[1].root).length) return 'Workshop';
        return;
      }
      return { news: 'Read dispatches', publications: 'Browse papers', workshop: 'Open field notes' }[
        station
      ];
    }
    let best = Infinity,
      choice;
    for (const [key, { m }] of Object.entries(hall.targets)) {
      const hit = ray.intersectObject(m, false)[0];
      if (hit && hit.distance < best) {
        best = hit.distance;
        choice = key;
      }
    }
    return choice;
  }
  function point(e) {
    pointerX = (e.clientX / stage.clientWidth) * 2 - 1;
    pointerY = 1 - (e.clientY / stage.clientHeight) * 2;
  }
  canvas.onpointerdown = (e) => {
    point(e);
    drag = { x: e.clientX, y: e.clientY, pan, pitch, moved: false };
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove = (e) => {
    point(e);
    if (mode === 'talk') {
      canvas.style.cursor = pick() ? 'pointer' : 'default';
      return;
    }
    if (mode !== 'hall') return;
    if (drag) {
      const dx = e.clientX - drag.x,
        dy = e.clientY - drag.y;
      if (Math.hypot(dx, dy) > 5) drag.moved = true;
      pan = T.MathUtils.clamp(drag.pan - (dx / stage.clientWidth) * 4.7, -3.65, 3.65);
      pitch = T.MathUtils.clamp(drag.pitch + (dy / stage.clientHeight) * 1.9, -0.7, 1.1);
    }
    hover = pick();
    canvas.style.cursor = drag ? 'grabbing' : hover ? 'pointer' : 'grab';
  };
  canvas.onpointercancel = () => (drag = null);
  canvas.onpointerup = (e) => {
    point(e);
    const tap = drag && !drag.moved;
    drag = null;
    if (!tap) return;
    if (mode === 'offer') select('take');
    else if (mode === 'hall' || mode === 'talk') {
      const key = pick();
      if (key) select(key);
    }
  };
  function set(next, where, topic, title) {
    wave = next === 'talk' && mode === 'zoom';
    mode = next;
    station = where === 'contact' ? 'reception' : where;
    if (topic) key = topic;
    if (next === 'hall' || next === 'talk') {
      books[0].label('Profile');
      books[1].label('Workshop');
    }
    if (title && key !== 'contact') books[binding(key)].label(title);
    start = performance.now();
    canvas.style.cursor = mode === 'hall' ? 'grab' : mode === 'offer' ? 'pointer' : 'default';
    if (mode === 'hall') {
      hover = null;
      pointerX = pointerY = 0;
    }
    if (mode === 'fetch') carry = 0;
  }
  function animate(now) {
    if (document.hidden) return;
    if (now - start > 2400 && (mode === 'book' || mode === 'letter') && now - last < 100) return;
    const dt = Math.min(0.08, (now - last) / 1000);
    last = now;
    const instant = reduced.matches;
    const a = (rate) => (instant ? 1 : 1 - Math.exp(-rate * dt));
    const t = instant ? 0 : now * 0.001;
    elapsed = instant ? 10 : Math.max(0, (now - start) * 0.001);
    const reading = mode === 'book' || mode === 'letter';
    const writing = mode === 'writing' || mode === 'sealed';
    const fetching = mode === 'fetch' || mode === 'offer';
    const atDesk = station === 'reception';
    const active = reading || (atDesk && (fetching || writing));
    const stationery = key === 'contact';
    const index = binding(key);
    const side = index ? 1 : -1;
    const mobile = camera.aspect < 1;
    const damp = (from, to, rate) => from + (to - from) * a(rate);
    // A single reversible timeline drives the hands and their cargo.
    const travel = mode === 'fetch' ? phase(elapsed, 0, 1.68) : active ? 1 : 0;
    carry = damp(carry, travel, active ? 18 : 5.6);
    const reach = phase(carry, 0, 0.29) * (1 - phase(carry, 0.33, 0.84));
    const grip = phase(carry, 0.19, 0.31);
    const lift = phase(carry, 0.29, 0.56);
    const deliver = phase(carry, 0.43, 1);
    open = damp(open, reading ? phase(elapsed, 0, 0.8) : 0, 11);
    write = writing ? (mode === 'sealed' ? 3.8 : elapsed) : 0;
    const folded = phase(write, 1.18, 1.76);
    const stamp = phase(write, 1.52, 2.03) * (1 - phase(write, 2.28, 2.71));
    const show = phase(write, 2.4, 3.15);
    const pen = phase(write, 0, 0.4) * (1 - phase(write, 1.1, 1.59));
    const hands = [v(-0.19, 1.104, -0.023), v(0.19, 1.104, -0.023)],
      grips = [0, 0];
    const lean = v(),
      look = v(pointerX * 0.27, pointerY * -0.144);
    const gesture = atDesk && wave ? sin(pi * clamp(elapsed / 1.48)) : 0;
    hands[1].lerp(v(0.397 + 0.067 * sin(elapsed * 14), 1.804, -0.159), gesture);
    grips[1] = gesture;
    for (let i = 0; i < 2; i++) {
      const { root, cover, shade } = books[i],
        s = i ? 1 : -1;
      const moving = i === index && !stationery;
      root.position.set(s * 0.76, 1.028, -0.215);
      root.rotation.set(0, -s * 0.09, 0);
      cover.rotation.z = 0;
      if (moving) {
        root.position.x = s * 0.76 * (1 - deliver) + 0.209 * open;
        root.position.y += lift * (0.227 + 0.128 * sin(pi * deliver)) * (1 - open);
        root.position.z += 0.55 * deliver - 0.12 * open;
        root.rotation.set(
          0.66 * deliver * (1 - open),
          -s * 0.09 * (1 - deliver),
          s * 0.12 * sin(pi * deliver),
        );
        cover.rotation.z = pi * phase(open, 0.26, 0.99);
        for (let j = 0; j < 2; j++) {
          const hand = hands[j],
            strength = (i === j ? grip : phase(deliver, 0.32, 0.88)) * (1 - phase(open, 0, 0.7));
          const handle = v((j ? 1 : -1) * 0.248, 0.088, 0.066)
            .applyEuler(root.rotation)
            .add(root.position);
          hand.lerp(handle, strength);
          grips[j] = strength;
        }
        lean.set(
          s * 0.34 * reach,
          0.085 * reach + 0.097 * open,
          0.064 * reach + 0.241 * deliver * (1 - open),
        );
        look.lerp(v(0.85 * s * reach, 0.36 * reach + 0.22 * open), phase(carry, 0, 0.18));
      }
      shade.position.x = root.position.x;
      shade.position.z = root.position.z;
      shade.scale.set(0.84, 0.87, 1);
    }
    sheet.visible = stationery && carry > 0.008;
    nib.position.set(0.58, 1.103, 0.267);
    nib.rotation.set(-0.14, -0.27, -0.39);
    seal.position.set(-0.506, 1.023, 0.268);
    if (stationery) {
      const presentation =
        deliver * (1 - open) * (1 - phase(write, 0, 0.49)) * (mode === 'talk' || mode === 'hall' ? 0 : 1);
      sheet.position.set(
        -0.754 * (1 - deliver),
        1.03 + 0.052 * (1 - deliver) + 0.273 * presentation + 0.32 * show,
        0.232 - 0.13 * deliver + 0.102 * show,
      );
      sheet.scale.set(0.73 + 0.27 * deliver, 1, (0.36 + 0.64 * deliver) * (1 - 0.52 * folded));
      sheet.rotation.x = 0.96 * presentation + 1.19 * show;
      fold.visible = folded > 0;
      fold.rotation.x = pi * folded;
      wax.visible = write > 2.04;
      reveal(write);
      nib.position.lerp(v(0.332, 1.245, 0.23), presentation);
      const line = Math.min(3.999, Math.max(0, write - 0.36) / 0.195);
      nib.position.lerp(
        v(
          -0.198 + 0.396 * (line % 1),
          1.04 + 0.008 * Math.abs(sin(98 * t)),
          -0.032 + Math.floor(line) * 0.09,
        ),
        pen,
      );
      nib.rotation.z = -0.39 - 0.26 * pen;
      const taking = grip * (1 - open) * (1 - phase(write, 0, 0.36));
      hands[0].lerp(v(-0.234, 0, 0.055).applyEuler(sheet.rotation).add(sheet.position), taking + show);
      hands[1].lerp(v(0, 0.142, 0).applyEuler(nib.rotation).add(nib.position), Math.max(presentation, pen));
      hands[1].lerp(v(0.24, 0, 0).applyEuler(sheet.rotation).add(sheet.position), show);
      seal.position.lerp(v(0, 1.059, 0.102), stamp);
      seal.position.y += 0.185 * sin(stamp * pi);
      hands[0].lerp(
        seal.position.clone().add(v(0, 0.12, 0)),
        phase(write, 1.21, 1.49) * (1 - phase(write, 2.57, 2.83)),
      );
      grips[0] = taking + stamp + show;
      grips[1] = presentation + pen + show;
      lean.set(
        -0.21 * reach,
        0.065 * reach + 0.064 * pen,
        0.15 * presentation + 0.21 * pen + 0.16 * stamp + 0.168 * show,
      );
      look.lerp(v(-0.57 * reach, 0.35 * (reach + pen + stamp)), grip);
    }
    const speech = ['talk', 'fetch', 'offer', 'writing', 'sealed'].includes(mode)
      ? 1 - phase(elapsed, 0.56, 1.64)
      : 0;
    mira(t, look, lean, hands, grips, speech, show, gesture);
    hall.tick(t);
    dust.position.y = 0.14 * sin(t * 0.54);
    dust.position.x = 0.15 * cos(t * 0.38);
    angle = damp(angle, mode === 'hall' ? pan : 0, 7);
    scroll = damp(scroll, mode === 'hall' ? pitch : 0, 7);
    const parallax = instant ? 0 : 1;
    const x = parallax * pointerX,
      y = parallax * pointerY;
    const shots = {
      hall: [
        angle * 0.67 + x * 0.36,
        2.29 + y * 0.2,
        6.58 - Math.abs(angle) * 0.27,
        angle,
        1.38 + scroll,
        0,
        mobile ? 54 : 44,
      ],
      reception: [x * 0.076, 1.764 + y * 0.033, 2.241, 0, 1.437, -0.17, mobile ? 52 : 38],
      news: [-2.25, 1.75, 2.86, -3.39, 1.46, 0.58, mobile ? 81 : 51],
      publications: [-2.02, 1.86, 1.12, -2.635, 1.55, -1.48, mobile ? 71 : 49],
      workshop: [2.5, 1.95, 1.98, 3.21, 1.58, 0, mobile ? 63 : 44],
      projects: [2.87, 2.68, 2.85, 2.8, 0.8, 1.935, mobile ? 81 : 45],
      reading: [0, 2.01, 0.231, 0, 1, 0.205, mobile ? 63 : 44],
      writing: [0.49, 2.26, 1.61, 0, 1.302, 0.07, mobile ? 61 : 47],
    };
    const shot =
      shots[
        mode === 'hall' ? 'hall' : reading ? 'reading' : writing && show < 0.01 ? 'writing' : station
      ] || shots.reception;
    if (fetching && atDesk) {
      shot[0] += 0.29 * side * reach;
      shot[3] += 0.37 * side * reach;
      shot[4] -= 0.066 * reach;
      shot[6] += mobile ? 12 : 3;
    }
    const smoothing = a(reading ? 4.6 : 4.9);
    camera.position.lerp(v(...shot.slice(0, 3)), smoothing);
    cameraTarget.lerp(v(...shot.slice(3, 6)), smoothing);
    camera.fov = damp(camera.fov, shot[6], 5);
    camera.updateProjectionMatrix();
    camera.lookAt(cameraTarget);
    camera.updateMatrixWorld();
    if (mode === 'hall') {
      for (const button of navigation) {
        const k = button.dataset.open;
        const pos = hall.targets[k].point.clone().project(camera);
        button.hidden = pos.z > 1 || Math.abs(pos.x) > 0.95 || Math.abs(pos.y) > 0.84;
        button.style.left = (pos.x + 1) * 50 + '%';
        button.style.top = (1 - pos.y) * 50 + '%';
        button.classList.toggle('lit', hover === k);
      }
    }
    renderer.render(scene, camera);
  }
  renderer.setAnimationLoop(animate);
  return { set, inscribe };
}
