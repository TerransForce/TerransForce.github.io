// Stage coordinates are in the 1672 × 941 illustration. Keep the entire
// receptionist on one plane, anchored at the contact line of the counter.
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

function drawMira(c, host, x, y, t) {
  c.save();
  c.translate(x, y);
  glow(c, 0, -3, 235, 19, '#2e1122e6');
  glow(c, 0, 0, 193, 6, '#180910');
  glow(c, -111, 0, 76, 4, '#220c10');
  glow(c, 112, 0, 76, 4, '#220c10');
  // The reflection ends at the brass lip of the desk.
  c.save();
  c.beginPath();
  c.rect(-180, 0, 360, 13);
  c.clip();
  c.globalAlpha = 0.2;
  c.scale(1, -0.4);
  c.drawImage(host, -size / 2, -size * 0.987, size, size);
  c.restore();
  c.scale(size / 1254, size / 1254);
  c.rotate(0.002 * Math.sin(t * 1.36));
  c.translate(-627, -1239);
  c.drawImage(host, 0, 0, 1254, 1254);
  blink(c, t);
  c.globalCompositeOperation = 'screen';
  c.globalAlpha = 0.26 + 0.13 * Math.cos(t * 2.25);
  glow(c, 660, 646, 29, 29, '#7effff');
  glow(c, 781, 195, 19, 19, '#fffbb5');
  c.restore();
}

export async function createWorld(stage, choose) {
  const canvas = stage.querySelector('canvas');
  const c = canvas.getContext('2d', { alpha: false });
  if (!c) throw new Error('Canvas is unavailable');
  const [salon, host] = await Promise.all([paint('salon'), paint('host')]);
  // Pre-filter small portraits once. Sampling the full-size fine hair and
  // brocade directly each frame makes the highlights flicker in wide shots.
  const portraits = [384, 720].map((width) => {
    const layer = document.createElement('canvas');
    layer.width = layer.height = width;
    const ctx = layer.getContext('2d');
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(host, 0, 0, width, width);
    return layer;
  });
  portraits.push(host);
  const spots = [...stage.querySelectorAll('.spot')];
  const dialogue = stage.querySelector('#dialogue');
  const motes = Array.from({ length: 76 }, () => ({
    x: Math.random() * W,
    y: Math.random() * H,
    depth: 0.55 + Math.random(),
    phase: Math.random() * 6.28,
  }));
  let gifts, table;
  paint('gifts')
    .then((img) => {
      gifts = img;
      refresh();
    })
    .catch(console.warn);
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
      y = desk;
      reading = 1;
    } else if (closeups[station]) {
      let m;
      [x, y, m] = closeups[station];
      scale = Math.max(base * m ** 0.4, (height / H) * m);
      cy = height * 0.4;
    } else {
      // Reserve room for all dialogue rows, including translated/wrapped text.
      const giving = isOffer();
      const side = giving && width / height >= 1.35 && mode !== 'sealed';
      const room = height - (side ? height * 0.03 : dialogHeight || height * 0.24);
      const top = height * (width < 640 ? 0.126 : 0.07);
      const span = giving ? Math.min(room * 0.64, height * 0.545) : Math.min(room - top, height * 0.685);
      scale = Math.max(base, Math.min(width * 0.94, span) / size);
      y = desk;
      cy = clamp((room + top + size * scale) / 2 - (giving ? room * 0.16 : 0), height * 0.47, room + 9);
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
    const p = duration && !reduced.matches ? ease(clamp((now - start) / duration)) : 1;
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

  function drawOffer(t, age) {
    const writing = mode === 'writing',
      sealed = mode === 'sealed';
    const mail = topic === 'contact' || writing || sealed;
    const red = ['about', 'news', 'experience'].includes(topic);
    const arrive = mode === 'fetch' ? smooth(age / 1.43) : 1;
    const wax = sealed ? 1 : writing ? smooth((age - 1.55) / 0.7) : 0;
    const side = width / height >= 1.35 && !sealed;
    const room = height - (side ? 0 : dialogHeight);
    const hands = camera.b + camera.s * desk;
    const r = Math.min(width * 0.56, height * 0.32, Math.max(room * 0.21, room - hands - 18));
    const x = width / 2 + (red ? -1 : 1) * (1 - arrive) * (width / 2 + r / 2);
    const y = room - r * 0.51 - Math.sin(Math.PI * arrive) * height * 0.1 + Math.sin(t * 2.35) * 3;
    offer = { x, y, r };
    c.save();
    c.translate(x, y);
    c.rotate((red ? -1 : 1) * (1 - arrive) * 0.59);
    glow(c, 0, 0, r * 0.83, r * 0.8, '#ffc057a8');
    glow(c, 0, r * 0.16, r * 0.64, r * 0.51, '#1f0b07b0');
    if (gifts) {
      const draw = (index, alpha) => {
        if (alpha <= 0) return;
        c.globalAlpha = alpha;
        c.drawImage(gifts, (index % 2) * 627, Math.floor(index / 2) * 627, 627, 627, -r / 2, -r / 2, r, r);
      };
      draw(mail ? 2 : red ? 0 : 1, 1 - wax);
      if (writing && wax < 1) {
        c.save();
        c.rotate(0.022);
        c.fillStyle = '#5e3018';
        c.font = 'italic ' + r * 0.047 + 'px Georgia,serif';
        letter.forEach((line, i) => {
          c.fillText(
            line.slice(0, Math.ceil(line.length * clamp(age * 5 - i))),
            -r * 0.3,
            r * (-0.26 + i * 0.097),
            r * 0.46,
          );
        });
        c.restore();
      }
      draw(3, wax);
    }
    c.restore();
  }
  function render(now) {
    frame = null;
    if (!width || !height) return;
    const t = reduced.matches ? 0 : now / 1000;
    const age = reduced.matches ? 5 : (now - since) / 1000;
    const follow = reduced.matches ? 1 : 1 - Math.exp(-Math.min(100, now - last) / 145);
    last = now;
    lookX = mix(lookX, reduced.matches ? 0 : mouseX, follow);
    lookY = mix(lookY, reduced.matches ? 0 : mouseY, follow);
    camera = move(now);
    const { s, l, b, reading } = camera;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.imageSmoothingQuality = 'medium';
    if (reading < 1 || !table) {
      c.save();
      c.translate(l, b);
      c.scale(s, s);
      c.drawImage(salon, 0, 0, W, H);
      const offset =
        clamp(((l + center * s - width / 2) / s) * 0.055, -24, 24) - lookX * 3 + Math.sin(t * 0.48) * 0.55;
      const portrait = portraits.find((img) => img.width >= size * s * dpr * 0.92) || host;
      drawMira(c, portrait, center + offset, desk - lookY * 0.65, t);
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
      if (isOffer()) drawOffer(t, age);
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
    if (!reduced.matches && (!isDesk() || duration)) refresh();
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
    hover = pick(e);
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
    if (key) choose(key);
  };
  function set(next, where, key) {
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
    set,
    inscribe(subject, body) {
      letter = [subject.slice(0, 18), ...(body.match(/[^\n]{1,18}/gu) || []).slice(0, 5)];
    },
  };
}
