import { performanceAt, drawActor, pickupSeconds } from './receptionist.js?v=6';
const W = 1672,
  H = 941,
  center = 836,
  desk = 550,
  size = 346;
const clamp = (n, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n));
const mix = (a, b, t) => a + (b - a) * t;
const smooth = (n) => {
  const t = clamp(n);
  return t * t * (3 - 2 * t);
};
const ease = (n) => (n < 0.5 ? 4 * n * n * n : 1 - 4 * (1 - n) ** 3);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const locations = {
  reception: [center, 612],
  news: [113, 414],
  publications: [315, 369],
  workshop: [1510, 454],
  projects: [1430, 746],
};
const closeups = {
  news: [160, 380, 2.05],
  publications: [319, 359, 2.1],
  workshop: [1493, 401, 2.45],
  projects: [1440, 791, 2.02],
};
async function paint(name) {
  const img = new Image();
  img.src = new URL(name + '.webp', import.meta.url);
  await img.decode();
  return img;
}

function glow(c, x, y, w, h, color) {
  c.save();
  c.translate(x, y);
  c.scale(w, h);
  const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
  g.addColorStop(0, color);
  g.addColorStop(1, 'transparent');
  c.fillStyle = g;
  c.fillRect(-1, -1, 2, 2);
  c.restore();
}

// Painted eyelids follow the tilt of each lash line. Nothing on the
// underlying portrait is stretched or swapped during the blink.
function blink(c, t) {
  const p = t % 9.8;
  const elapsed = p < 5 ? p - 3.1 : p - 7.36;
  if (elapsed < 0 || elapsed > 0.235) return;
  const u = smooth(elapsed / 0.09) * (1 - smooth((elapsed - 0.11) / 0.125));
  for (const [x, y, angle, flip] of [
    [549, 342, -0.095, 1],
    [716, 316, -0.195, -1],
  ]) {
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    c.scale(flip, 1);
    const skin = c.createLinearGradient(0, -35, 0, 21);
    skin.addColorStop(0, '#e9aa85');
    skin.addColorStop(0.42, '#f0b699');
    skin.addColorStop(1, '#ffd0ae');
    const end = mix(-4, 4, u),
      control = mix(-33, 30, u);
    c.beginPath();
    c.moveTo(-53, end);
    c.quadraticCurveTo(-35, -55, 44, -12);
    c.lineTo(44, 4);
    c.quadraticCurveTo(0, control, -53, end);
    c.fillStyle = skin;
    c.fill();
    c.beginPath();
    c.moveTo(-54, end - 5);
    c.quadraticCurveTo(-4, control - 8, 44, 4);
    c.quadraticCurveTo(0, control + 5, -45, end + 3);
    c.lineTo(-60, end - 2);
    c.lineTo(-48, end - 1);
    c.closePath();
    c.fillStyle = '#451a15';
    c.fill();
    c.restore();
  }
}

export async function createWorld(stage, choose) {
  const canvas = stage.querySelector('canvas');
  const c = canvas.getContext('2d', { alpha: false });
  if (!c) throw new Error('Canvas is unavailable');
  const [salon, host, parts, turn, angle, gifts] = await Promise.all(
    ['salon', 'host', 'mira-parts', 'mira-turn', 'mira-angle', 'gifts'].map(paint),
  );
  const art = { host, parts, turn, angle, gifts };
  const spots = [...stage.querySelectorAll('.spot')];
  const dialogue = stage.querySelector('#dialogue');
  const motes = Array.from({ length: 76 }, () => ({
    x: Math.random() * W,
    y: Math.random() * H,
    depth: 0.55 + Math.random(),
    phase: Math.random() * 6.28,
  }));
  let table, actor;
  let replay = false;
  const still = () => reduced.matches && !replay;
  let greeting = performance.now() + 180;
  paint('desk')
    .then((img) => {
      table = img;
      refresh();
    })
    .catch(console.warn);
  let width,
    height,
    dpr,
    base,
    dialogHeight = 0;
  let mode = 'hall',
    station = 'reception',
    topic,
    letter = [],
    since = 0;
  let camera,
    from,
    start = 0,
    duration = 0,
    drag,
    hover,
    offer;
  let panX = 0,
    panY = 0,
    mouseX = 0,
    mouseY = 0,
    lookX = 0,
    lookY = 0;
  let frame,
    last = 0;
  const isDesk = () => mode === 'book' || mode === 'letter';
  const isOffer = () => ['fetch', 'offer', 'writing', 'sealed'].includes(mode);
  function target() {
    let scale = base,
      x = center,
      y = 470.5,
      cx = width / 2,
      cy = height / 2;
    let reading = 0;
    if (mode === 'hall') {
      cx += panX - lookX * 11;
      cy += panY - lookY * 6;
    } else if (isDesk()) {
      scale = base * 2.65;
      y = actor?.book ? actor.y + actor.book.y : desk;
      reading = 1;
    } else if (closeups[station]) {
      let m;
      [x, y, m] = closeups[station];
      scale = Math.max(base * m ** 0.4, (height / H) * m);
      cy = height * 0.4;
    } else {
      // Reserve room for all dialogue rows, including translated/wrapped text.
      const giving = isOffer();
      const room = height - (dialogHeight || height * 0.24);
      const top = height * (width < 640 ? 0.126 : 0.07);
      const span = Math.min(room - top, height * 0.685);
      scale = Math.max(base, Math.min(width * 0.94, span) / size);
      y = desk;
      cy = clamp((room + top + size * scale) / 2, height * 0.47, room + 9);
      if (giving && actor) {
        scale *= 1 - 0.13 * actor.away;
        scale = Math.max(base, scale);
        x = actor.x - actor.flip * actor.away * 74;
      }
    }
    return {
      s: scale,
      l: clamp(cx - x * scale, width - W * scale, 0),
      b: clamp(cy - y * scale, height - H * scale, 0),
      reading,
    };
  }
  function move(now) {
    const end = target();
    const p = duration && !still() ? ease(clamp((now - start) / duration)) : 1;
    if (p === 1) {
      duration = 0;
      return end;
    }
    const pose = {};
    for (const k in end) pose[k] = mix(from[k], end[k], p);
    return pose;
  }

  function lighting(t, l, b, s) {
    c.save();
    c.globalCompositeOperation = 'screen';
    c.globalAlpha = 0.33 + 0.04 * Math.sin(3 * t) + 0.02 * Math.sin(12 * t);
    for (const x of [499, 1172]) {
      glow(c, x, 182, 115, 115, '#ff971a');
      glow(c, x, 181, 42, 52, '#ffd772');
    }
    glow(c, 1616, 455, 50, 70, '#ffb033');
    glow(c, 303, 458, 42, 40, '#cb6aff');
    for (const [x, y] of [
      [405, 511],
      [1486, 310],
      [1538, 127],
      [1291, 488],
      [835, 691],
      [1598, 789],
    ]) {
      c.globalAlpha = 0.63 * Math.max(0, Math.cos(1.6 * t + x)) ** 12;
      glow(c, x, y, 19, 19, '#ffbb34');
      glow(c, x, y, 2, 11, '#fffccc');
      glow(c, x, y, 8, 2, '#fffccc');
    }
    for (const m of motes) {
      const x =
        m.x +
        Math.sin(t * 0.47 + m.phase) * 13 +
        ((m.depth - 1) * (l + (W * s) / 2 - width / 2) * 0.21) / s;
      const y = H - ((m.y + t * m.depth * 8) % H);
      if (l + s * x < -10 || l + s * x > width + 10 || b + s * y < -10 || b + s * y > height + 10) continue;
      c.globalAlpha = (0.28 + 0.23 * Math.sin(t * 1.67 + m.phase)) * clamp(y / 120) * clamp((H - y) / 120);
      glow(c, x, y, m.depth * 4, m.depth * 4, '#ffb746');
      c.fillStyle = '#fff1ac';
      c.beginPath();
      c.arc(x, y, m.depth, 0, Math.PI * 2);
      c.fill();
    }
    c.restore();
  }

  function render(now) {
    frame = null;
    if (!width || !height) return;
    const t = still() ? 0 : now / 1000;
    const age = still() ? 5 : (now - since) / 1000;
    const follow = still() ? 1 : 1 - Math.exp(-Math.min(100, now - last) / 145);
    last = now;
    lookX = mix(lookX, still() ? 0 : mouseX, follow);
    lookY = mix(lookY, still() ? 0 : mouseY, follow);
    // Keep the held volume in her hands as the camera moves into it.
    if (!isDesk() || !actor)
      actor = performanceAt(mode, topic, age, t, lookX, lookY, ((now - greeting) / 1000) % 11, still());
    actor.speech =
      !still() && station === 'reception' && (mode === 'talk' || mode === 'offer' || mode === 'sealed')
        ? smooth((1.9 - age) * 2) * smooth(age * 4)
        : 0;
    camera = move(now);
    const { s, l, b, reading } = camera;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.imageSmoothingQuality = 'medium';
    if (reading < 1 || !table) {
      c.save();
      c.translate(l, b);
      c.scale(s, s);
      c.drawImage(salon, 0, 0, W, H);

      if (actor.shine) {
        const { x, y, p } = actor.shine;
        c.save();
        c.globalAlpha = p;
        c.globalCompositeOperation = 'screen';
        glow(c, x, y, 49, 69, '#ffc163');
        glow(c, x, y, 8, 46, '#ffecac');
        c.restore();
      }
      const { x, y, scale, book, flip, away } = actor;
      if (away < 0.3) {
        c.save();
        c.globalAlpha = 1 - smooth(away / 0.3);
        glow(c, x, desk - 3, 160, 12, '#271119b0');
        glow(c, x + 111, desk - 1, 71, 7, '#240e17ac');
        glow(c, x - 111, desk - 1, 71, 7, '#240e17ac');
        c.restore();
      }
      c.save();
      c.beginPath();
      c.rect(0, 0, W, desk + 11 - 28 * smooth(away * 4));
      c.clip();
      drawActor(c, art, actor, blink, letter);
      c.restore();
      if (book)
        offer = {
          x: l + (x + flip * book.x * scale) * s,
          y: b + (y + book.y * scale) * s,
          r: book.r * s * scale,
        };
      // Counter props are in front of the receptionist, even at the stacks.
      if (away > 0) {
        c.save();
        c.globalAlpha = smooth(away * 3);
        c.drawImage(salon, 226, 497, 221, 64, 226, 497, 221, 64);
        c.drawImage(salon, 1249, 509, 188, 49, 1249, 509, 188, 49);
        c.restore();
      }
      lighting(t, l, b, s);
      c.restore();
      if (mode === 'hall') {
        for (const spot of spots) {
          const [px, py] = locations[spot.dataset.open];
          const margin = spot.dataset.open === 'reception' ? 0 : 61;
          const labelX = clamp(l + s * px, margin, width - margin);
          const labelY = b + s * py;
          spot.hidden = Math.abs(l + s * px - labelX) > 48;
          spot.style.left = labelX + 'px';
          spot.style.top = labelY + 'px';
          spot.classList.toggle('lit', spot.dataset.open === hover);
        }
      }
    }
    if (reading > 0 && table) {
      const zoom = Math.max(width / table.width, height / table.height) * (1.14 - 0.14 * reading);
      c.globalAlpha = smooth(reading);
      c.drawImage(
        table,
        (width - table.width * zoom) / 2,
        (height - table.height * zoom) / 2,
        table.width * zoom,
        table.height * zoom,
      );
      c.globalAlpha = 1;
    }
    if (!still() && (!isDesk() || duration)) refresh();
  }
  function refresh() {
    if (!frame) frame = requestAnimationFrame(render);
  }
  function resize() {
    width = stage.clientWidth;
    height = stage.clientHeight;
    dpr = Math.min(devicePixelRatio, 2, 3000 / Math.max(width, height));
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    base = Math.max(width / W, height / H) * 1.034;
    panX = panY = duration = 0;
    dialogHeight = dialogue.offsetHeight;
    refresh();
  }
  function pick(e) {
    if (!camera) return;
    if (
      mode === 'offer' &&
      offer &&
      Math.abs(e.clientX - offer.x) < offer.r * 0.48 &&
      Math.abs(e.clientY - offer.y) < offer.r * 0.53
    )
      return 'take';
    const x = (e.clientX - camera.l) / camera.s,
      y = (e.clientY - camera.b) / camera.s;
    let k;
    if (x < 222 && y > 194 && y < 572) k = 'news';
    if (
      (x >= 222 && x < 425 && y > 178 && y < 492) ||
      (x >= 226 && x < 368 && y >= 492 && y < 555) ||
      (x > 1300 && x < 1422 && y > 495 && y < 554)
    )
      k = 'publications';
    if (x > 1430 && x < 1590 && y > 268 && y < 500) k = 'workshop';
    if (x > 1240 && y > 685) k = 'projects';
    if (x > 1240 && x < 1346 && y > 402 && y < 552 && !k) k = 'contact';
    if (
      (x > 366 && x < 450 && y > 490 && y < 561) ||
      (Math.abs(x - center) < (y < 361 ? 93 : 187) && y > 192 && y < 565)
    )
      k = 'reception';
    if (mode === 'hall') return k;
    if (mode === 'talk' && station === 'reception' && k === 'reception') {
      return 'greet';
    }
    if (mode !== 'talk') return;
    if (station === 'reception')
      return {
        reception: 'Profile',
        contact: 'Write a letter',
        publications: 'Publications',
        news: 'News',
        workshop: 'Workshop',
        projects: 'Projects',
      }[k];
    if (k === station)
      return {
        news: 'Read dispatches',
        publications: 'Browse papers',
        workshop: 'Open field notes',
        projects: x > 1490 ? 'CREST' : 'Moonshot',
      }[k];
  }
  canvas.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    canvas.setPointerCapture(e.pointerId);
    drag = { x: e.clientX, y: e.clientY, panX, panY, moved: false };
  };
  canvas.onpointermove = (e) => {
    if (!e.isPrimary) return;
    if (drag) {
      const dx = e.clientX - drag.x,
        dy = e.clientY - drag.y;
      if (Math.hypot(dx, dy) > 6) drag.moved = true;
      if (mode === 'hall' && drag.moved) {
        const mx = (W * base - width) / 2,
          my = (H * base - height) / 2;
        panX = clamp(drag.panX + dx, -mx, mx);
        panY = clamp(drag.panY + dy, -my, my);
        canvas.style.cursor = 'grabbing';
        refresh();
        return;
      }
    }
    mouseX = (e.clientX / width) * 2 - 1;
    mouseY = (e.clientY / height) * 2 - 1;
    const previousHover = hover;
    hover = pick(e);
    if (
      mode === 'hall' &&
      hover === 'reception' &&
      previousHover !== hover &&
      performance.now() - greeting > 2600
    )
      greeting = performance.now();
    canvas.style.cursor = hover ? 'pointer' : mode === 'hall' ? 'grab' : 'default';
  };
  stage.onpointerleave = () => {
    mouseX = mouseY = 0;
    hover = null;
  };
  canvas.onpointercancel = () => (drag = null);
  canvas.onpointerup = (e) => {
    if (!e.isPrimary) return;
    const key = drag && !drag.moved && pick(e);
    drag = null;
    if (key === 'greet') greeting = performance.now();
    else if (key) choose(key);
  };
  function set(next, where, key, playOnce = false) {
    replay = next === 'fetch' && playOnce;
    if (
      (next === 'zoom' && ['reception', 'contact'].includes(where)) ||
      (next === 'talk' && mode !== 'zoom')
    )
      greeting = performance.now();
    const previous = mode;
    mode = next;
    station = where === 'contact' ? 'reception' : where;
    if (key) topic = key;
    if (next === 'hall') panX = panY = mouseX = mouseY = 0;
    if (next !== 'offer') offer = null;
    drag = hover = null;
    canvas.style.cursor = mode === 'hall' ? 'grab' : 'default';
    from = camera;
    since = start = performance.now();
    duration = !from
      ? 0
      : next === 'zoom' || isDesk()
        ? 850
        : next === 'hall'
          ? 740
          : previous === 'zoom'
            ? 290
            : 540;
    refresh();
  }
  const observer = new ResizeObserver(() => {
    const h = dialogue.offsetHeight;
    if (h !== dialogHeight) {
      dialogHeight = h;
      refresh();
    }
  });
  observer.observe(dialogue);
  window.addEventListener('resize', resize);
  reduced.addEventListener('change', refresh);
  resize();
  render(performance.now());
  stage.classList.add('ready');
  return {
    pickupSeconds,
    set,
    inscribe(subject, body) {
      letter = [subject.slice(0, 18), ...(body.match(/[^\n]{1,18}/gu) || []).slice(0, 5)];
    },
  };
}
