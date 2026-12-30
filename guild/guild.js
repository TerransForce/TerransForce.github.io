const $ = (selector) => document.querySelector(selector);
const stage = $('#stage');
const hall = $('#hall');
const dialogue = $('#dialogue');
const reader = $('#reader');
const letter = $('#letter');
const form = $('#message');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const narrow = matchMedia('(max-width: 760px)');
const materials = (name) => document.getElementById('content-' + name).content;
const email = materials('contact').querySelector('a').href;
const titles = {
  about: 'Profile',
  experience: 'Experience',
  workshop: 'Workshop',
  publications: 'Publications',
  projects: 'Projects',
  news: 'News',
  contact: 'Write a letter',
};
let world;
const stations = {
  reception: 'Reception',
  news: 'Noticeboard',
  publications: 'Archives',
  workshop: 'Workshop',
  projects: 'Map table',
};
const greetings = {
  reception: ['Mira · Guild receptionist', 'Welcome to Kanghui’s guild. What can I find for you?'],
  news: ['Noticeboard', 'The latest dispatches from conferences, fieldwork and the guild.'],
  publications: [
    'Archives',
    'Four manuscripts are shelved here. Three include links to the published papers.',
  ],
  workshop: [
    'Clockwork owl',
    'Curious how robots share a crowded space with people? Take a look at Kanghui’s field notes.',
  ],
  projects: ['Expedition table', 'Two routes are marked on the map. Choose a project to trace its story.'],
};
const source = {
  about: 'His profile is in the red book.',
  experience: 'His teaching and field records are in this register.',
  news: 'Let me fetch the latest dispatches.',
  workshop: 'Let me find his workshop notes.',
  projects: 'I’ll find the expedition log for you.',
  publications: 'I’ll look for his research papers on the upper shelf.',
};

let view = 'hall';
let station = 'reception';
let page = 0;
let pages = [];
let sequence = 0;
let returnFocus;
const pause = (ms) => new Promise((resolve) => setTimeout(resolve, reduced.matches ? 0 : ms));
const waitFor = async (id, ms) => {
  await pause(ms);
  return id === sequence;
};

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
    next === 'hall' || next === 'talk' || next === 'zoom'
      ? 'Guild hall'
      : station === 'reception' || station === 'contact'
        ? 'Reception'
        : stations[station];
  dialogue.hidden = !['talk', 'fetch', 'offer', 'sealed', 'writing'].includes(next);
  reader.hidden = next !== 'book';
  letter.hidden = next !== 'letter';
  world?.set(next, station, topic, replay);
  if (next !== 'book') $('#leaf').hidden = true;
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
  if (station === 'contact') station = 'reception';
  setView('talk');

  const ask = (key) => [titles[key], () => fetchVolume(key)];
  const options = {
    reception: ['about', 'experience', 'workshop', 'publications', 'projects', 'news', 'contact'].map(ask),
    news: [['Read dispatches', () => openBook('news')]],
    publications: [['Browse papers', () => openBook('publications')]],
    projects: [
      ['Moonshot', () => openBook('projects')],
      ['CREST', () => openBook('projects', narrow.matches ? 1 : 0)],
    ],
    workshop: [
      ['Open field notes', () => openBook('workshop')],
      ['Ask the receptionist', () => visit('reception')],
    ],
  };
  speak(...greetings[station], options[station]);
  $('#choices button').focus({ preventScroll: true });
}

async function visit(key, request) {
  const id = ++sequence;
  if (view === 'hall') returnFocus = document.activeElement;
  station = key;
  world?.prepare(request || key);

  setView('zoom');

  $('#back').focus({ preventScroll: true });
  if (!(await waitFor(id, 860))) return;
  if (key === 'contact' || request === 'contact') return fetchVolume('contact');
  if (request) return fetchVolume(request);
  talk();
}

async function fetchVolume(key, replay = false) {
  const id = ++sequence;
  const stationery = key === 'contact';
  if (world) {
    // Lower the waving hand before the first turn, even on a deep link.
    const [ready] = await Promise.all([world.prepare(key), pause(world.finishGreeting())]);
    if (id !== sequence) return;
    if (!ready) return stationery ? compose() : openBook(key);
  }
  setView('fetch', key, replay);
  speak(greetings.reception[0], stationery ? 'Let me get the quill and parchment.' : source[key], [
    [
      'Skip animation',
      () => {
        sequence++;
        offerVolume(key);
      },
    ],
  ]);
  $('#back').focus({ preventScroll: true });
  if (world && (replay || !reduced.matches)) {
    await new Promise((resolve) => setTimeout(resolve, world.pickupSeconds(key) * 1000));
  }
  if (id === sequence) offerVolume(key);
}
function offerVolume(key) {
  const stationery = key === 'contact';
  setView('offer', key);

  const action = stationery ? ['Take the quill', compose] : ['Open ' + titles[key], () => openBook(key)];
  speak(
    greetings.reception[0],
    stationery
      ? 'Here’s a sheet of parchment and my best quill.'
      : 'Here you are. Tap the cover to open it.',
    world
      ? [action, [reduced.matches ? 'Play animation' : 'Replay', () => fetchVolume(key, true)]]
      : [action],
  );
  $('#choices button').focus({ preventScroll: true });
}

function returnToHall() {
  sequence++;

  setView('hall');

  if (returnFocus?.isConnected) returnFocus.focus({ preventScroll: true });
}
function goBack() {
  if (view === 'hall') return;
  if (view === 'talk' || view === 'zoom') returnToHall();
  else talk();
}
const plates = {
  kyoto: [0, 'Kyoto campus in autumn'],
  teaching: [1, 'Learning how robots move'],
  public: [2, 'Sharing a street with a robot'],
  avatar: [3, 'Remote interaction through an avatar'],
  conference: [4, 'A human–robot interaction session'],
  depth: [5, 'Sensing a person in depth'],
  stop: [6, 'An unexpected stop'],
  path: [7, 'Signalling a change of direction'],
  campus: [8, 'Navigation on a university campus'],
  notes: [9, 'Sketches from the workshop'],
  vision: [10, 'Connecting language and vision'],
  social: [11, 'Meeting a robot in a shopping arcade'],
};
function illustration(name) {
  const [id, caption] = plates[name];
  const pos = (id % 2) * 100 + '% ' + Math.floor((id % 6) / 2) * 50 + '%';
  return `<figure class="study"><div role="img" aria-label="${caption}" style="background-image:url('${id < 6 ? 'folio' : 'field'}.webp');background-position:${pos}"></div><figcaption>Illustration · ${caption}</figcaption></figure>`;
}
function section(title, plate, body) {
  return illustration(plate) + '<h2>' + title + '</h2>' + body;
}
function chapters(key) {
  const profile = materials('about').querySelectorAll('p');
  const teaching = materials('workshop').querySelector('.two-column');
  const projects = materials('projects').querySelectorAll('article');
  const funding = profile[3].querySelectorAll('a');
  switch (key) {
    case 'about':
      return [
        '<div class="author"><img class="portrait" src="../personal photo.jpg" alt="Kanghui Du"><div><span class="tag">Kyoto University</span><h2>Kanghui Du</h2><em>Human–Robot Interaction</em></div></div>' +
          profile[0].outerHTML +
          '<button data-open="experience">Education & experience</button>',
        section(
          'In the field',
          'public',
          '<p>I study how robots communicate with people through motion. What should a robot do when someone blocks its path? How can it make a sudden stop easier to understand?</p><p>My work combines field experiments with studies of human behavior.</p><button data-open="publications">Read the papers</button>',
        ),
        section(
          'Research projects',
          'avatar',
          '<p>At Kyoto University’s HRI Lab, I have contributed to two JST projects. Moonshot explores participation through cybernetic avatars. CREST focuses on how people and robots share urban spaces.</p><button data-open="projects">Projects & funding</button>',
        ),
        section(
          'Contact',
          'notes',
          materials('contact').querySelector('.section-body').innerHTML +
            '<button data-open="contact">Write a letter</button>',
        ),
      ];
    case 'experience':
      return [
        section('Education', 'kyoto', profile[1].outerHTML),
        section(
          'Research experience',
          'vision',
          '<p>I am a postdoctoral researcher at Kyoto University.</p>' + profile[2].outerHTML,
        ),
        section('Teaching', 'teaching', teaching.children[0].innerHTML),
        illustration('notes') + teaching.children[1].innerHTML,
      ];
    case 'projects':
      return Array.from(projects, (project, i) => {
        const copy = project.cloneNode(true);
        copy.querySelector('a').textContent = 'Project overview';
        const source = funding[i + 2].cloneNode(true);
        source.textContent = 'JST funding report ↗';
        const amount = i ? '¥289 million' : '¥9.08 billion';
        const period = i
          ? 'Total project funding'
          : 'Total commissioned research funding · First five years';
        return (
          illustration(i ? 'social' : 'avatar') +
          copy.innerHTML +
          `<div class="funding"><strong>${amount}</strong><small>${period}</small>${source.outerHTML}</div>`
        );
      });
    case 'workshop':
      return Array.from(materials('workshop').querySelectorAll('article'))
        .slice(0, 2)
        .map((entry, i) => illustration(i ? 'path' : 'vision') + entry.innerHTML);
    case 'publications':
      return Array.from(materials(key).querySelectorAll('li'), (paper, i) => {
        const item = paper.cloneNode(true);
        const abstract = item.querySelector('.abstract');
        const link = item.querySelector('a');
        if (link) {
          const wrapper = link.parentElement;
          link.className = 'paper-link';
          item.querySelector('h2').after(link);
          if (!wrapper.textContent.trim()) wrapper.remove();
        }
        item.querySelector('.citation').before(abstract);
        return illustration(['stop', 'path', 'depth', 'campus'][i]) + item.innerHTML;
      });
    case 'news': {
      const items = [...materials(key).querySelectorAll('article')];
      return [
        [0, 2, 'notes', 'Academic service'],
        [2, 3, 'conference', 'FAIR plus 2026'],
        [3, 5, 'stop', 'HRI 2025 & graduation'],
        [5, 6, 'avatar', 'Moonshot 2025'],
        [6, 8, 'vision', 'Research appointments'],
        [8, 9, 'kyoto', 'Japanese proficiency'],
      ].map(([start, end, plate, title]) =>
        section(
          title,
          plate,
          items
            .slice(start, end)
            .map((item) => item.outerHTML)
            .join(''),
        ),
      );
    }
  }
}

const spread = () => (narrow.matches ? 1 : 2);
function renderPages() {
  const last = page + spread() >= pages.length;
  $('#left').innerHTML = pages[page];
  $('#right').innerHTML = pages[page + 1] || '<div class="endmark">✧</div>';
  $('#left').scrollTop = $('#right').scrollTop = 0;
  $('#previous').disabled = page === 0;
  $('#next').textContent = last ? 'Return book' : 'Next page';
  $('#folio').textContent =
    page + 1 + (spread() === 2 && pages[page + 1] ? '–' + (page + 2) : '') + ' / ' + pages.length;
}
function openBook(key, start = 0) {
  sequence++;
  pages = chapters(key);
  page = start;
  $('#volume').textContent = titles[key];

  $('#book').dataset.binding =
    station === 'reception' || ['experience', 'about', 'news'].includes(key) ? 'red' : 'green';
  setView('book', key);
  renderPages();
  $('#left').focus({ preventScroll: true });
  history.replaceState(null, '', '#' + key);
}
function turn(direction) {
  const next = page + direction * spread();
  if (next < 0) return;
  if (next >= pages.length) return goBack();
  const leaf = $('#leaf');
  leaf.hidden = false;
  leaf.getAnimations().forEach((animation) => animation.cancel());
  const front = direction > 0 && !narrow.matches ? $('#right') : $('#left');
  leaf.innerHTML = front.innerHTML;
  leaf.className = 'page';
  leaf.scrollTop = front.scrollTop;
  leaf.style.transformOrigin = direction > 0 ? 'left' : 'right';
  leaf.style.left = direction > 0 && !narrow.matches ? '50%' : '0';
  const flip = leaf.animate(
    [{ transform: 'rotateY(0)' }, { transform: 'rotateY(' + -direction * 180 + 'deg)' }],
    { duration: reduced.matches ? 0 : 470, easing: 'ease-in-out' },
  );
  flip.onfinish = () => {
    leaf.hidden = true;
    leaf.replaceChildren();
  };
  page = next;
  renderPages();
}
function compose() {
  sequence++;
  setView('letter', 'contact');
  $('#subject').focus({ preventScroll: true });
  history.replaceState(null, '', '#contact');
}
form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const subject = $('#subject').value.trim();
  const body = $('#body').value.trim();
  if (!subject || !body) {
    $('#form-error').textContent = 'Please fill in both the subject and the message.';
    return;
  }
  $('#form-error').textContent = '';
  const id = ++sequence;
  world?.inscribe(subject, body);
  setView('writing');

  speak('Mira · Guild receptionist', 'Let me put that down…');
  $('#back').focus({ preventScroll: true });
  if (!(await waitFor(id, 1200))) return;

  speak('Mira · Guild receptionist', 'And a touch of sealing wax…');
  if (!(await waitFor(id, 1960))) return;

  setView('sealed');
  speak(
    'Mira · Guild receptionist',
    'Got it! Your letter is sealed. Open your email app to send it to Kanghui.',
    [
      ['Edit letter', compose],
      ['Back to the desk', talk],
    ],
  );
  const mail = document.createElement('a');
  mail.href = email + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
  mail.textContent = 'Open email app';
  $('#choices').prepend(mail);
  mail.focus({ preventScroll: true });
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
  if (view === 'book') {
    if (key === 'contact') visit('reception', 'contact');
    else openBook(key);
  } else visit(key);
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') goBack();
  if (view === 'book' && event.key === 'ArrowRight') turn(1);
  if (view === 'book' && event.key === 'ArrowLeft') turn(-1);
});
window.addEventListener('resize', () => {
  if (view === 'book') {
    page -= page % spread();
    renderPages();
  }
});
function route() {
  const key = location.hash.slice(1);
  if (Object.hasOwn(titles, key)) visit('reception', key);
  else returnToHall();
}
window.addEventListener('hashchange', route);

try {
  const { createWorld } = await import('./world.js?v=8');
  world = await createWorld(stage, (key) => {
    if (key === 'take') $('#choices button')?.click();
    else if (view === 'talk') {
      const action = [...$('#choices').children].find((button) => button.textContent === key);
      action?.click();
    } else visit(key);
  });
} catch (error) {
  console.error(error);
  stage.classList.add('flat');
  $('#fallback').hidden = false;
}
route();
