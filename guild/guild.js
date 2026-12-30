import { openMedia } from './media.js?v=2';
import { chapters } from './chapters.js?v=13';
import { deliver, notices } from './letter.js?v=9';
import './sound.js?v=9';
import { connectMia } from './mia.js?v=8';
const $ = (selector) => document.querySelector(selector);
const stage = $('#stage');
const hall = $('#hall');
const dialogue = $('#dialogue');
const reader = $('#reader');
const letter = $('#letter');
const form = $('#message');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const narrow = matchMedia('(max-width: 760px)');

const topics = {
  about: [
    'Profile',
    'I’ll get Kanghui’s card from the drawer.',
    'Tap his card for his research, education and experience.',
  ],
  publications: [
    'Publications',
    'I’ll get the red volume from the archive.',
    'Tap the cover to read the studies, or use Contents to jump to a paper.',
  ],
  projects: ['Projects', 'Let me unroll the project map.', 'Tap the map to explore Moonshot and CREST.'],
  teaching: [
    'Teaching',
    'Let’s wind up the clockwork owl.',
    'Tap the owl for the courses Kanghui helped teach.',
  ],
  news: ['News', 'Let me check the noticeboard.', 'Tap the notice for conferences and academic service.'],
  contact: [
    'Contact',
    'I’ll bring you a quill and parchment.',
    'Tap the parchment to send Kanghui a message.',
  ],
};
const mia = 'Mia · Kanghui’s guide';
const stations = {
  reception: [
    'Reception',
    'Hi! Welcome to Kanghui Du’s homepage. I’m Mia. Would you like to hear his story, explore his work, or send him a letter?',
  ],
  news: ['Noticeboard', 'Conferences, session chairing and academic service.'],
  publications: ['Archives', 'Three chapters, each with a published paper, original figures and a PDF link.'],
  teaching: ['Clockwork owl', 'Kanghui has assisted with five courses at Kyoto University.'],
  projects: ['Map table', 'Follow two research projects supported by JST in Japan.'],
};
let world;
let view = 'hall';
let station = 'reception';
let page = 0;
let pages = [];
let contents = [];
const chapter = $('#chapter');
let sequence = 0;
let returnFocus;
let sending = false;
const pause = (ms) => new Promise((resolve) => setTimeout(resolve, reduced.matches ? 0 : ms));
const waitFor = async (id, ms) => {
  await pause(ms);
  return id === sequence;
};
const chat = connectMia(
  (key, index) => retrieve(key, false, index),
  (phase, mood) => world?.react(phase, mood),
);

function setView(next, topic, replay = false) {
  view = next;
  stage.dataset.view = next;
  hall.inert = next !== 'hall';
  hall.setAttribute('aria-hidden', String(hall.inert));
  if ((next === 'hall' || next === 'talk') && location.hash) {
    history.replaceState(null, '', location.pathname + location.search);
  }
  $('#header').hidden = next !== 'hall';
  $('#foot').hidden = next !== 'hall';
  $('#back').hidden = next === 'hall';
  $('#back').textContent =
    next === 'hall' || next === 'talk' || next === 'zoom' ? 'Guild hall' : stations[station][0];
  dialogue.hidden = !['talk', 'fetch', 'offer', 'sealed', 'writing'].includes(next);
  chat.display(next === 'talk' && station === 'reception');
  reader.hidden = next !== 'book';
  letter.hidden = next !== 'letter';
  world?.set(next, station, topic, replay);
  if (next !== 'book') clearTurn();
}

function speak(who, text, choices = []) {
  $('#speaker').textContent = who;
  $('#speech').textContent = text;
  const options = $('#choices');
  options.replaceChildren();
  for (const [name, action] of choices) {
    const button = document.createElement('button');
    button.textContent = name;
    button.addEventListener('click', action);
    options.append(button);
  }
  options.hidden = !choices.length;
}

function talk() {
  sequence++;
  setView('talk');
  const atDesk = station === 'reception';
  const options = atDesk
    ? Object.keys(topics).map((key) => [topics[key][0], () => retrieve(key)])
    : [
        ['Open ' + topics[station][0], () => openBook(station)],
        ['Ask Mia', () => visit('reception', station)],
      ];
  if (atDesk || station === 'publications') options.splice(atDesk ? 2 : 1, 0, ['Media', () => openMedia()]);
  speak(atDesk ? mia : stations[station][0], stations[station][1], options);
  if (atDesk && !reduced.matches) {
    if (chat.visible()) world?.prepareChat();
    if (!$('#speech').hidden) world?.react('welcome');
  }
  (chat.visible() ? dialogue : $('#choices button')).focus({ preventScroll: true });
}

async function visit(key, request, startPage = 0, direct = false) {
  if (sending) return;
  const id = ++sequence;
  if (view === 'hall') returnFocus = document.activeElement;
  station = key;
  if (request) world?.prepare(request);
  setView('zoom');
  $('#back').focus({ preventScroll: true });
  if (world && !(await waitFor(id, 850))) return;
  if (direct) return read(request || key, startPage);
  if (request) return retrieve(request, false, startPage);
  talk();
}

function read(key, startPage) {
  if (key === 'contact') compose();
  else openBook(key, startPage);
}
async function retrieve(key, replay = false, startPage = 0) {
  const id = ++sequence;
  if (!world || (!replay && world.holding(key))) return read(key, startPage);
  if (chat.visible()) chat.display(false);
  const loading = setTimeout(() => {
    if (id !== sequence) return;
    dialogue.hidden = false;
    speak(mia, topics[key][1], [['Skip animation', () => read(key, startPage)]]);
  }, 500);
  const [ready] = await Promise.all([world.prepare(key), pause(world.finishGreeting())]);
  clearTimeout(loading);
  if (id !== sequence) return;
  if (!ready) return read(key, startPage);
  setView('fetch', key, replay);
  speak(mia, topics[key][1], [['Skip animation', () => read(key, startPage)]]);
  $('#back').focus({ preventScroll: true });
  if (replay || !reduced.matches) {
    await new Promise((resolve) => setTimeout(resolve, world.pickupSeconds(key) * 1000));
  }
  if (id !== sequence) return;
  setView('offer', key);
  speak(mia, topics[key][2], [
    [key === 'contact' ? 'Write a letter' : 'Open ' + topics[key][0], () => read(key, startPage)],
    [reduced.matches ? 'Play animation' : 'Replay', () => retrieve(key, true, startPage)],
  ]);
  $('#choices button').focus({ preventScroll: true });
}
function returnToHall() {
  if (sending) return;
  sequence++;
  setView('hall');
  if (returnFocus?.isConnected) returnFocus.focus({ preventScroll: true });
}
function goBack() {
  if (sending || view === 'hall') return;
  if (view === 'talk' || view === 'zoom') returnToHall();
  else talk();
}
const spread = () => (narrow.matches ? 1 : 2);
const chapterAt = (index) => contents.find((entry) => entry.first <= index && index < entry.end);
function clearTurn() {
  const leaf = $('#leaf');
  leaf.getAnimations({ subtree: true }).forEach((animation) => animation.cancel());
  leaf.hidden = true;
  leaf.replaceChildren();
}
function renderPages() {
  const last = page + spread() >= pages.length;
  $('#left').innerHTML = pages[page];
  $('#right').innerHTML = narrow.matches ? '' : pages[page + 1] || '<div class="endmark">✧</div>';
  $('#left').scrollTop = $('#right').scrollTop = 0;
  if (contents.length) {
    const active = chapterAt(page);
    chapter.value = active.id;
    $('#volume').textContent = active.venue;
    history.replaceState(null, '', '#publications/' + active.id);
  }
  $('#previous').disabled = page === 0;
  const nextEntry = chapterAt(page + spread());
  let nextLabel = last ? 'Close' : 'Next page';
  if (nextEntry && nextEntry !== chapterAt(page)) {
    nextLabel = nextEntry.titleOnly ? nextEntry.venue : 'Next chapter';
  }
  $('#next').textContent = nextLabel;
  $('#folio').textContent =
    page + 1 + (spread() === 2 && pages[page + 1] ? '–' + (page + 2) : '') + ' / ' + pages.length;
}
function openBook(key, start = 0) {
  sequence++;
  ({ pages, contents } = chapters(key));
  $('#contents').hidden = !contents.length;
  chapter.replaceChildren(
    ...contents.map(({ venue, name, id, first, end, titleOnly }, i) => {
      if (titleOnly) return new Option(`${venue}  (${first + 1})`, id);
      return new Option(`${i + 1}. ${venue} · ${name}  (${first + 1}–${end})`, id);
    }),
  );
  if (contents.length) {
    // Links identify a paper by name. Mia returns its index in the publication list.
    const paper = typeof start === 'string' ? contents.find((entry) => entry.id === start) : contents[start];
    start = paper?.first ?? 0;
  }
  page = start - (start % spread());
  $('#volume').textContent = topics[key][0];

  $('#book').dataset.topic = key;
  setView('book', key);
  renderPages();
  $('#left').focus({ preventScroll: true });
  if (!contents.length) history.replaceState(null, '', '#' + key);
}
chapter.onchange = () => {
  const entry = contents.find((item) => item.id === chapter.value);
  if (entry) {
    moveTo(entry.first);
    $('#left').focus({ preventScroll: true });
  }
};
function turn(direction) {
  moveTo(page + direction * spread());
}
function moveTo(next) {
  if (next === page) return;
  const direction = Math.sign(next - page);
  if (next < 0) return;
  if (next >= pages.length) return goBack();
  clearTurn();
  // A turning leaf overlays a new spread. At a chapter boundary change both
  // leaves together, so the old paper never overlaps the next one.
  if (reduced.matches || chapterAt(next) !== chapterAt(page)) {
    page = next;
    renderPages();
    if (!reduced.matches)
      $('#book').animate(
        [
          { opacity: 0.32, transform: 'translateY(5px)' },
          { opacity: 1, transform: 'translateY(0)' },
        ],
        { duration: 250, easing: 'ease-out' },
      );
    return;
  }
  const leaf = $('#leaf');
  const double = !narrow.matches;
  // For 1–2 → 3–4, page 1 stays still, page 2 turns and page 3 is its reverse.
  // The live DOM already contains the new spread for fast clicks and screen readers.
  function copyPage(right) {
    const source = right ? $('#right') : $('#left');
    const face = document.createElement('div');
    face.className = 'page' + (right ? ' turn-right' : '');
    face.innerHTML = source.innerHTML;
    leaf.append(face);
    face.scrollTop = source.scrollTop;
    return face;
  }
  leaf.hidden = false;
  if (double) copyPage(direction < 0);
  const front = copyPage(double && direction > 0);
  page = next;
  renderPages();
  const timing = { duration: 480, easing: 'ease-in-out', fill: 'both' };
  const flat = { transform: 'rotateY(0)' };
  const flip = front.animate(
    [flat, { transform: 'rotateY(' + -direction * (double ? 180 : 90) + 'deg)' }],
    timing,
  );
  if (double) {
    const reverse = copyPage(direction < 0);
    reverse.animate([{ transform: 'rotateY(' + direction * 180 + 'deg)' }, flat], timing);
  } else {
    front.style.transformOrigin = direction > 0 ? 'left' : 'right';
  }
  flip.onfinish = () => {
    if (leaf.contains(front)) clearTurn();
  };
}
function compose(error = '') {
  sequence++;
  setView('letter', 'contact');
  $('#form-error').textContent = error;
  if (error) {
    $('#form-error').focus();
  } else {
    form.scrollTop = 0;
    $('#sender-name').focus({ preventScroll: true });
  }
  history.replaceState(null, '', '#contact');
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (sending || view !== 'letter') return;
  const fields = Object.fromEntries(new FormData(form));
  for (const key of Object.keys(fields)) fields[key] = fields[key].trim();
  if (fields._honey) return;
  for (const key of ['name', 'email', 'message']) {
    if (fields[key]) continue;
    $('#form-error').textContent = 'Please enter your name, email and message.';
    form.elements.namedItem(key).focus();
    return;
  }

  sending = true;
  $('#send').disabled = true;
  $('#crumbs').inert = true;
  $('#form-error').textContent = '';
  sequence++;
  world?.inscribe(fields.subject || fields.name, fields.message);
  setView('writing');
  dialogue.focus({ preventScroll: true });
  speak(mia, 'I’m sending your letter…');
  const [result] = await Promise.all([deliver(form.action, fields), pause(1250)]);
  if (result === 'accepted') {
    form.reset();
    // Start the sealing gesture only after a positive response.
    world?.seal();
    speak(mia, 'A touch of sealing wax…');
    await pause(1850);
    setView('sealed');
    speak(mia, 'Your letter was accepted for delivery to Kanghui. Thank you!', [
      ['Write another', () => compose()],
      ['Back to reception', talk],
    ]);
    $('#choices button').focus({ preventScroll: true });
  } else {
    compose(notices[result]);
  }
  sending = false;
  $('#send').disabled = false;
  $('#crumbs').inert = false;
});
$('#previous').onclick = () => turn(-1);
$('#next').onclick = () => turn(1);
let touch;
$('#book').addEventListener(
  'touchstart',
  (event) => {
    touch = event.touches.length === 1 ? event.touches[0] : null;
  },
  { passive: true },
);
$('#book').addEventListener(
  'touchend',
  (event) => {
    if (!touch || !narrow.matches) return;
    const dx = event.changedTouches[0].clientX - touch.clientX;
    const dy = event.changedTouches[0].clientY - touch.clientY;
    touch = null;
    if (dx < 0 && page === pages.length - 1) return;
    if (Math.abs(dx) > Math.max(50, Math.abs(dy) * 1.6)) turn(dx < 0 ? 1 : -1);
  },
  { passive: true },
);
$('#back').onclick = goBack;
$('#home').onclick = returnToHall;
document.addEventListener('click', (event) => {
  const button = event.target.closest('[data-open]');
  if (!button) return;
  const key = button.dataset.open;
  if (button.classList.contains('spot')) visit(key, null, 0, key === 'projects');
  else visit('reception', key);
});
document.addEventListener('keydown', (event) => {
  if (document.querySelector('dialog[open]') || event.target === chapter) return;
  if (event.key === 'Escape') goBack();
  if (view === 'book' && event.key === 'ArrowRight') turn(1);
  if (view === 'book' && event.key === 'ArrowLeft') turn(-1);
});
narrow.addEventListener('change', () => {
  if (view === 'book') {
    clearTurn();
    page -= page % spread();
    renderPages();
  }
});
function route() {
  if (sending) return;
  const key = location.hash.slice(1);
  if (key === 'media') return openMedia();
  document.querySelector('#media-viewer[open]')?.close();
  if (key.startsWith('publications/')) {
    const target = key.split('/')[1];
    const listed = $('#content-publications').content;
    const valid =
      target === 'manuscript'
        ? listed.querySelector('[data-title-only]')
        : [...listed.querySelectorAll('[data-paper]')].some((paper) => paper.dataset.paper === target);
    if (!valid) return returnToHall();
    return visit('reception', 'publications', target, true);
  }
  if (key === 'talk') visit('reception');
  else if (key === 'experience') visit('reception', 'about', 2);
  else if (key === 'workshop') visit('reception', 'teaching');
  else if (Object.hasOwn(topics, key)) visit('reception', key);
  else returnToHall();
}
window.addEventListener('hashchange', route);

try {
  const { createWorld } = await import('./world.js?v=14');
  world = await createWorld(stage, (key) => {
    if (key === 'cartographer') return visit('projects', null, 0, true);
    if (key === 'take') $('#choices button')?.click();
    else if (key === 'takeChat') chat.take();
    else if (view === 'talk') {
      if (station === 'reception') retrieve(key);
      else openBook(key);
    } else if (key === 'contact') visit('reception', key);
    else visit(key);
  });
} catch (error) {
  console.error(error);
  stage.classList.add('flat');
  $('#fallback').hidden = false;
}
if (view === 'hall') route();
