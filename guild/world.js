import { performanceAt, drawActor, pickupSeconds, artwork, conversation } from './receptionist.js?v=13';
import { outside, visitors, atNoticeboard, atMap, mapTable } from './visitors.js?v=3';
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
  reception: [center, 610],
  news: [125, 413],
  publications: [338, 256],
  teaching: [1520, 243],
  projects: [1118, 590],
};
const closeups = {
  news: [160, 380, 2.05],
  publications: [319, 359, 2.1],
  teaching: [1493, 401, 2.45],
  projects: [1390, 660, 2.02],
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

// The feather belongs to the painted backdrop up to the instant of
// pickup. Continue the timber panel behind it while the quill is in use.
function emptyInkwell(c, salon) {
  c.save();
  c.clip(new Path2D('M1267 509 L1266 413 H1348 V492 L1280 507 L1280 509 Z'));
  c.drawImage(salon, 1264, 390, 86, 23, 1264, 412, 86, 98);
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

// Loose objects on the counter stay in the room until Mia takes them.
function roll(c) {
  c.save();
  c.translate(1130, 528);
  c.rotate(-0.07);
  glow(c, 0, 15, 95, 12, '#170804cc');
  const vellum = c.createLinearGradient(0, -13, 0, 13);
  for (const [stop, color] of [
    [0, '#9a6037'],
    [0.2, '#ffefcb'],
    [0.55, '#edcb98'],
    [1, '#8d4d31'],
  ])
    vellum.addColorStop(stop, color);
  c.fillStyle = vellum;
  c.fillRect(-63, -13, 126, 26);
  c.strokeStyle = '#713a22';
  c.strokeRect(-63, -13, 126, 26);
  for (const side of [-1, 1]) {
    const x = 63 * side;
    c.fillStyle = '#916239';
    c.fillRect(x - 4, -14, 8, 28);
    c.fillStyle = '#fbc361';
    c.fillRect(x - 1, -14, 2, 28);
    const brass = c.createRadialGradient(x + 3 * side, -5, 0, x + 4 * side, 0, 12);
    brass.addColorStop(0, '#fff2ba');
    brass.addColorStop(0.45, '#b8742a');
    brass.addColorStop(1, '#391507');
    c.fillStyle = brass;
    c.beginPath();
    c.ellipse(x + 7 * side, 0, 7, 11, 0, 0, Math.PI * 2);
    c.fill();
    c.stroke();
  }
  c.restore();
}
function notice(c) {
  c.save();
  c.translate(127, 334);
  c.rotate(0.04);
  c.shadowColor = '#18040399';
  c.shadowBlur = 6;
  c.shadowOffsetY = 4;
  const paper = c.createLinearGradient(-37, -28, 35, 55);
  paper.addColorStop(0, '#ffebba');
  paper.addColorStop(1, '#d4a66f');
  c.fillStyle = paper;
  c.fillRect(-38, -51, 76, 103);
  c.shadowColor = 'transparent';
  c.strokeStyle = '#a16732';
  c.strokeRect(-34, -47, 68, 95);
  c.fillStyle = '#7a1c18';
  c.font = 'bold 12px Georgia,serif';
  c.textAlign = 'center';
  c.fillText('NEWS', 0, -23);
  for (let i = 0; i < 7; i++) c.fillRect(-26, i * 6 - 14, 49 - 4 * Math.sin(i * 3.8) - i, 1);
  c.fillStyle = '#9f1924';
  c.beginPath();
  c.arc(19, 34, 10, 0, 2 * Math.PI);
  c.fill();
  c.stroke();
  c.beginPath();
  c.arc(0, -45, 4, 0, 2 * Math.PI);
  c.fill();
  c.restore();
}

export async function createWorld(stage, choose) {
  const canvas = stage.querySelector('canvas');
  const c = canvas.getContext('2d', { alpha: false });
  if (!c) throw new Error('Canvas is unavailable');

  const [salon, wave] = await Promise.all([paint('salon'), paint('mira-wave')]);
  const art = { wave };
  // Show reception immediately. Other sequences can finish decoding while
  // visitors look around. Never start the timing clock before the art is ready.
  const pending = {};
  function load(sheet) {
    if (!pending[sheet])
      pending[sheet] = paint('mira-' + sheet)
        .then((img) => {
          art[sheet] = img;
          return true;
        })
        .catch((error) => {
          console.warn(error);
          delete pending[sheet];
          return false;
        });
    return pending[sheet];
  }
  async function prepare(key) {
    const sheets = artwork(key);
    if (key === 'teaching') sheets.push('stand');
    return (await Promise.all(sheets.map(load))).every(Boolean);
  }
  const spots = [...stage.querySelectorAll('.spot')];
  const dialogue = stage.querySelector('#dialogue');
  const motes = Array.from({ length: 76 }, () => ({
    x: Math.random() * W,
    y: Math.random() * H,
    depth: 0.55 + Math.random(),
    phase: Math.random() * 6.28,
  }));
  let table, actor;
  let letter = [];
  let replay = false;
  const still = () => reduced.matches && !replay;
  const born = performance.now();
  let greeting = born + 180;
  let hallTime = 0;
  let reaction, presented, flyby;
  let nextFlyer = 0;
  function loadHall() {
    load('reader').then(refresh);
    load('cartographer').then(refresh);
    if (!reduced.matches) load('sky');
    refresh();
  }
  function react(phase, mood) {
    const now = performance.now();
    presented = null;
    if (mode !== 'talk' || station !== 'reception' || still()) {
      reaction = null;
      return;
    }
    if (phase === 'idle') {
      // Playback ending and listening restarting can both signal idle.
      if (reaction?.phase === 'settle') return;
      reaction = actor?.hand != null ? { phase: 'settle', mood: actor, at: now } : null;
      refresh();
      return;
    }
    const prior = reaction?.phase === 'lookup' ? reaction.at : now - 1200;
    finishGreeting();
    const cue = { phase, mood, prior, at: phase === 'answer' ? Math.max(prior + 1150, now) : now };
    reaction = cue;
    if (phase === 'answer' && artwork(mood).length) {
      prepare(mood).then((ok) => {
        if (ok) cue.fetchAt = Math.max(performance.now(), cue.at + 3750);
      });
    }
    refresh();
  }
  function speaking(now, t) {
    if (!reaction || still()) return;
    const { phase, prior, mood, at, fetchAt } = reaction;
    if (now >= fetchAt) {
      const pose = performanceAt('fetch', mood, (now - fetchAt) / 1000, t, 0, 3, false);
      if (pose.book) presented = mood;
      return pose;
    }
    // A frame can have a timestamp just before the audio callback. Only
    // an actual text lookup should ever show the book.
    if (phase === 'answer' && now < at)
      return art.ponder && conversation('lookup', Math.max(0, now - prior) / 1000, t);
    if (phase === 'greeting' && now - greeting < 1900) return;
    const elapsed = phase === 'greeting' ? mood.currentTime : Math.max(0, now - at) / 1000;
    const pose = conversation(phase, elapsed, t, mood, actor);
    if (!pose && phase === 'settle') reaction = null;
    if (pose && art[pose.sheet]) return pose;
  }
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
  const isOffer = () => ['fetch', 'offer', 'writing', 'sealing', 'sealed'].includes(mode);
  function target() {
    let scale = base,
      x = center,
      y = 470.5,
      cx = width / 2,
      cy = height / 2;
    let reading = 0;
    let horizon = height;
    if (mode === 'hall') {
      cx += panX - lookX * 11;
      // Keep the desk and the talk control above the profile on wide displays.
      cy += panY - lookY * 6 - Math.max(0, 140 * base - height * 0.19);
    } else if (isDesk()) {
      scale = base * 2.65;
      y = actor?.book?.y ?? desk;
      x = actor?.book?.x ?? center;
      reading = 1;
    } else if (closeups[station]) {
      let m;
      [x, y, m] = closeups[station];
      scale = Math.max(base * m ** 0.4, (height / H) * m);
      cy = height * 0.4;
    } else {
      // Reserve room for all dialogue rows, including translated/wrapped text.
      const giving = isOffer() || (mode === 'talk' && !!reaction);
      const room = height - (dialogHeight || height * 0.24);
      if (mode === 'talk') horizon = Math.min(height, room + 64);
      const top = height * (width < 640 ? 0.1 : 0.07);
      const span = Math.min(room - top, height * 0.685);
      scale = Math.max(base, Math.min(width * 0.94, span) / size);
      y = desk;
      cy = clamp((room + top + size * scale) / 2, height * 0.47, room + 9);
      if (giving && actor) {
        scale *= 1 - 0.095 * actor.away + 0.018 * (actor.present || 0);
        scale = Math.max(base, scale);
        x = actor.focus;
      }
    }
    return {
      s: scale,
      l: clamp(cx - x * scale, width - W * scale, 0),
      b: clamp(cy - y * scale, horizon - H * scale, 0),
      hall: mode === 'hall' ? 1 : 0,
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
      [1584, 661],
    ]) {
      if (camera.hall > 0.5 && x === 1291) continue;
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
    if (mode === 'hall' && !reduced.matches)
      hallTime += Math.max(0, now - Math.max(last, since, born)) / 1000;
    last = now;
    lookX = mix(lookX, still() ? 0 : mouseX, follow);
    lookY = mix(lookY, still() ? 0 : mouseY, follow);
    // Keep the held volume in her hands as the camera moves into it.
    const updateActor = !isDesk() || !actor;
    if (updateActor) {
      actor =
        speaking(now, t) || performanceAt(mode, topic, age, t, lookX, (now - greeting) / 1000, still());
      if (!art[actor.sheet]) actor = performanceAt('hall', null, 0, t, 0, 3, true);
    }
    camera = move(now);
    if (updateActor) {
      // Fit the character independently of the hall's cover crop on narrow screens.
      // The lower dialogue can leave less than one portrait's height in landscape.
      const available = mode === 'talk' && station === 'reception' ? height - dialogHeight - 12 : Infinity;
      const fit = Math.min(
        1 - 0.2 * camera.hall,
        width / (base * 380),
        Math.max(0.4, available / (base * 372)),
      );
      if (fit < 1) {
        const edge = ['wave', 'ponder', 'reply'].includes(actor.sheet) ? 551 : 533;
        actor.q *= fit;
        actor.y = edge + (actor.y - edge) * fit;
        if (actor.book) {
          actor.book.x = actor.x + (actor.book.x - actor.x) * fit;
          actor.book.y = edge + (actor.book.y - edge) * fit;
          actor.book.r *= fit;
          if (actor.book.height) actor.book.height *= fit;
        }
      }
    }
    const { s, l, b, reading } = camera;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.imageSmoothingQuality = 'medium';
    if (reading < 1 || !table) {
      if (b + H * s < height) {
        c.fillStyle = '#101917';
        c.fillRect(0, Math.floor(b + H * s) - 1, width, height);
      }
      c.save();
      c.translate(l, b);
      c.scale(s, s);
      c.drawImage(salon, 0, 0, W, H);
      const elapsed = (now - born) / 1000;
      if (!reduced.matches) {
        if (flyby && elapsed - flyby.at > 6.1) flyby = null;
        outside(c, art.sky, elapsed, flyby);
      }
      if ((actor.sheet === 'post' && actor.i >= 2) || (actor.sheet === 'seal' && actor.i < 4)) {
        emptyInkwell(c, salon);
      }

      if (actor.sheet === 'owl' && actor.taken && art.stand) {
        c.save();
        c.clip(new Path2D('M1440 275 H1527 L1536 319 L1588 411 L1597 495 H1439 Z'));
        c.drawImage(art.stand, 1420, 255, 200, 260);
        c.restore();
      }
      if (actor.sheet !== 'dispatch' || !actor.taken) notice(c);
      const { x, book, away } = actor;
      if (away < 0.3) {
        c.save();
        c.globalAlpha = 1 - smooth(away / 0.3);
        glow(c, x, desk - 3, 160, 12, '#271119b0');
        glow(c, x + 111, desk - 1, 71, 7, '#240e17ac');
        glow(c, x - 111, desk - 1, 71, 7, '#240e17ac');
        c.restore();
      }

      drawActor(c, art, actor, blink, letter);
      if (actor.sheet !== 'map' || !actor.taken) roll(c);
      if (book)
        offer = {
          x: l + book.x * s,
          y: b + book.y * s,
          r: book.r * s,
          height: (book.height || book.r) * s,
        };
      if (away > 0) {
        // Trace the foreground silhouettes, not a rectangle through her wrist.
        c.save();
        c.clip(
          new Path2D(
            'M239 551 L239 498 L257 498 L257 483 L351 483 L353 496 L365 496 L365 508 L375 508 L375 551 Z M370 552 L370 543 L375 538 Q376 518 401 514 L401 505 L409 505 L410 514 Q433 515 436 539 L443 551 Z M1251 551 L1255 524 L1261 523 L1261 509 L1281 509 L1281 523 L1287 524 L1291 551 Z',
          ),
        );
        c.drawImage(salon, 0, 0, W, H);
        c.restore();
      }
      mapTable(c, salon);
      // Fade nearby visitors out as the camera moves past them to a close-up.
      if (camera.hall > 0.5) {
        c.save();
        c.globalAlpha = smooth((camera.hall - 0.5) * 2);
        visitors(c, art, reduced.matches ? 0 : hallTime);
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
      (mode === 'offer' || (mode === 'talk' && presented && actor?.book)) &&
      offer &&
      Math.abs(e.clientX - offer.x) < offer.r * 0.48 &&
      Math.abs(e.clientY - offer.y) < offer.height * 0.55
    )
      return mode === 'talk' ? 'takeChat' : 'take';
    const x = (e.clientX - camera.l) / camera.s,
      y = (e.clientY - camera.b) / camera.s;
    if (mode === 'hall' && camera.hall > 0.75) {
      if (art.reader && atNoticeboard(x, y)) return 'news';
      if (art.cartographer && atMap(x, y)) return 'cartographer';
    }
    if (
      !reduced.matches &&
      !flyby &&
      art.sky &&
      (mode === 'hall' || (mode === 'talk' && station === 'reception' && !actor?.away)) &&
      x > 570 &&
      x < 1106 &&
      y > 65 &&
      y < 490 &&
      (y < 192 || Math.abs(x - center) > (y < 350 ? 98 : 176))
    )
      return x < center ? 'west' : 'east';
    let k;
    if (x < 222 && y > 194 && y < 572) k = 'news';
    if (
      (x >= 222 && x < 425 && y > 178 && y < 492) ||
      (x >= 226 && x < 368 && y >= 492 && y < 555) ||
      (x > 1300 && x < 1422 && y > 495 && y < 554)
    )
      k = 'publications';
    if (x > 1430 && x < 1590 && y > 268 && y < 500) k = 'teaching';
    if ((x > 1240 && y > 685) || (x > 1040 && x < 1215 && y > 493 && y < 552)) k = 'projects';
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
    if (station === 'reception' || k === station) return k;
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
        // Stop a little before the east wall so the pointing hand is visible
        // even on a narrow phone. The entire map is reachable in its close-up.
        const east = Math.min(mx, (1376 - center) * base);
        panX = clamp(drag.panX + dx, -east, mx);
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
    if (hover === 'cartographer') hover = 'projects';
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
    if (key === 'west' || key === 'east') {
      flyby = {
        kind: nextFlyer++ % 3,
        side: key === 'west' ? 1 : -1,
        at: (performance.now() - born) / 1000,
      };
      canvas.style.cursor = 'default';
    } else if (key === 'greet') {
      if (performance.now() - greeting > 1900) greeting = performance.now();
    } else if (key) choose(key);
  };
  function finishGreeting() {
    const now = performance.now();
    const elapsed = now - greeting;
    if (still() || elapsed <= 0 || elapsed >= 1900) return 0;
    if (elapsed < 380) greeting = now - (1900 - elapsed);
    else if (elapsed < 1370) greeting = now - 1370;
    return greeting + 1900 - now;
  }
  function set(next, where, key, playOnce = false) {
    reaction = presented = null;
    if (next === 'zoom' && where === 'reception' && !reduced.matches) load('reply');
    replay = next === 'fetch' && playOnce;
    if (
      (next === 'zoom' &&
        ['reception', 'contact'].includes(where) &&
        performance.now() - greeting > 1900) ||
      (next === 'talk' && mode !== 'zoom')
    )
      greeting = performance.now();
    const previous = mode;
    mode = next;
    if (next !== 'writing' && next !== 'sealing') letter = [];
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
      if (mode === 'talk' && camera && !duration) {
        from = camera;
        start = performance.now();
        duration = 360;
      }
      refresh();
    }
  });
  observer.observe(dialogue);
  window.addEventListener('resize', resize);
  reduced.addEventListener('change', loadHall);
  resize();
  render(performance.now());
  loadHall();
  stage.classList.add('ready');
  prepare(location.hash.slice(1) || 'about');
  function inscribe(subject, body) {
    letter = [subject, body].map((line) => Array.from(line.trim()).slice(0, 18));
  }
  function seal() {
    since = performance.now();
    mode = 'sealing';
    refresh();
  }
  return {
    set,
    prepare,
    pickupSeconds,
    finishGreeting,
    inscribe,
    seal,
    react,
    prepareChat: () => Promise.all([load('ponder'), load('reply')]),
    holding: (key) => presented === key && !!actor?.book,
  };
}
