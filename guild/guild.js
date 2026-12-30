const $ = selector => document.querySelector(selector);
const stage = $('#stage');
const camera = $('#camera');
const hall = $('#hall');
const closeup = $('#closeup');
const dialogue = $('#dialogue');
const reader = $('#reader');
const letter = $('#letter');
const form = $('#message');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const narrow = matchMedia('(max-width: 760px)');
const materials = name => document.getElementById('content-' + name).content;
const email = materials('contact').querySelector('a').href;
const titles = {
  about: 'Profile', experience: 'Experience', workshop: 'Workshop',
  publications: 'Publications', projects: 'Projects', news: 'News', contact: 'Write a letter'
};
const stations = {
  reception: [52.6, 40, 2.85, 'Reception'],
  news: [14, 35, 2.05, 'Noticeboard'],
  publications: [29, 35, 2.3, 'Archives'],
  workshop: [87, 42, 2.35, 'Workshop'],
  projects: [81, 73, 2.1, 'Map table'],
  contact: [60, 46, 3.15, 'Write a letter']
};
const greetings = {
  reception: ['Mira · Guild receptionist', 'Welcome to Kanghui’s guild. What can I find for you?'],
  news: ['Noticeboard', 'The latest dispatches from conferences, fieldwork and the guild.'],
  publications: ['Archives', 'Four manuscripts are shelved here. Three include links to the published papers.'],
  workshop: ['Clockwork owl', 'Curious how robots share a crowded space with people? Take a look at Kanghui’s field notes.'],
  projects: ['Expedition table', 'Two routes are marked on the map. Choose a project to trace its story.']
};
const source = {
  about: 'I keep his profile in the drawer on my left.',
  experience: 'His teaching and field records are in this register.',
  news: 'Let me fetch the latest dispatches.',
  workshop: 'His workshop notes are here on the shelf.',
  projects: 'I’ll find the expedition log for you.',
  publications: 'Here are his research papers.'
};

let view = 'hall';
let station = 'reception';
let page = 0;
let pages = [];
let sequence = 0;
let returnFocus;
const pause = ms => new Promise(resolve => setTimeout(resolve, reduced.matches ? 0 : ms));
const waitFor = async (id, ms) => {
  await pause(ms);
  return id === sequence;
};

function setView(next) {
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
  $('#back').textContent = next === 'hall' || next === 'talk' || next === 'zoom'
    ? 'Guild hall' : station === 'reception' || station === 'contact' ? 'Reception' : stations[station][3];
  dialogue.hidden = !['talk', 'fetch', 'offer', 'sealed', 'writing'].includes(next);
  reader.hidden = next !== 'book';
  letter.hidden = next !== 'letter';
  $('#surface').classList.toggle('visible', !reader.hidden || !letter.hidden);
  if (next !== 'book') $('#leaf').hidden = true;
}

function positionCamera() {
  const width = stage.clientWidth;
  const height = stage.clientHeight;
  const w = Math.max(width, height * 1.57);
  const h = Math.max(height, width * 0.53);
  hall.style.width = w + 'px';
  hall.style.height = h + 'px';
  hall.style.top = (height - h) / 2 + 'px';
  if (view === 'hall') {
    camera.style.transform = 'none';
    return;
  }
  const [x,y,z] = stations[station];
  const zoom = Math.max(1.24, Math.min(z, width / w * 3.8));
  const dx = width / 2 - (w * x / 100 - camera.parentElement.scrollLeft) * zoom;
  const dy = height * .41 - ((height - h) / 2 + h * y / 100) * zoom;
  const offset = camera.parentElement.scrollLeft;
  const left = Math.max(width - (w - offset) * zoom, Math.min(offset * zoom, dx));
  const top = Math.max(height - (height + h) * zoom / 2, Math.min((h - height) * zoom / 2, dy));
  camera.style.transform = 'translate(' + (left + offset * (1 - zoom)) + 'px,' + top + 'px) scale(' + zoom + ')';
}

function centerHall() {
  const viewport = $('#pan');
  viewport.scrollLeft = hall.clientWidth * .526 - viewport.clientWidth / 2;
}
function pose(frame) {
  closeup.dataset.frame = frame || '';
  closeup.classList.toggle('visible', Boolean(frame));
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
  if (station === 'contact') {
    station = 'reception';
    positionCamera();
  }
  setView('talk');
  pose(station === 'reception' ? 'welcome' : '');
  const ask = key => [titles[key], () => fetchVolume(key)];
  const options = {
    reception: ['about','experience','workshop','publications','projects','news','contact'].map(ask),
    news: [['Read dispatches', () => openBook('news')]],
    publications: [['Browse papers', () => openBook('publications')]],
    projects: [['Moonshot', () => openBook('projects')], ['CREST', () => openBook('projects', 2)]],
    workshop: [['Open field notes', () => openBook('workshop')], ['Ask the receptionist', () => visit('reception')]]
  };
  speak(...greetings[station], options[station]);
  $('#choices button').focus({preventScroll:true});
}

async function visit(key, request) {
  const id = ++sequence;
  if (view === 'hall') returnFocus = document.activeElement;
  station = key;
  pose('');
  setView('zoom');
  positionCamera();
  $('#back').focus({preventScroll:true});
  if (!await waitFor(id, 720)) return;
  if (key === 'contact' || request === 'contact') return fetchVolume('contact');
  if (request) return fetchVolume(request);
  talk();
}

async function fetchVolume(key) {
  const id = ++sequence;
  const stationery = key === 'contact';
  const left = ['about','experience','news'].includes(key);
  if (!stationery) {
    setView('fetch');
    pose(left ? 'drawer' : 'shelf');
    speak(greetings.reception[0], source[key]);
    $('#back').focus({preventScroll:true});
    if (!await waitFor(id, 1100)) return;
  }
  setView('offer');
  pose(stationery ? 'paper' : 'offer');
  const action = stationery ? ['Take the quill', compose] : ['Open ' + titles[key], () => openBook(key)];
  speak(greetings.reception[0], stationery ? 'Here’s a sheet of parchment and my best quill.' : 'Here you are. Shall we open it?', [action]);
  $('#choices button').focus({preventScroll:true});
}
closeup.addEventListener('click', () => {
  if (view === 'offer') $('#choices button').click();
});

function returnToHall() {
  sequence++;
  pose('');
  setView('hall');
  positionCamera();
  if (returnFocus?.isConnected) returnFocus.focus({preventScroll:true});
}
function goBack() {
  if (view === 'hall') return;
  if (view === 'talk' || view === 'zoom') returnToHall();
  else talk();
}
function pageMarkup(heading, text) {
  return '<h2>' + heading + '</h2>' + text;
}

function chapters(key) {
  const profile = materials('about').querySelectorAll('p');
  const teaching = materials('workshop').querySelector('.two-column');
  const projects = materials('projects').querySelectorAll('article');
  const funding = profile[3].querySelectorAll('a');
  switch (key) {
    case 'about':
      return [
        pageMarkup('Kanghui Du', '<img class="portrait" src="../personal photo.jpg" alt="Kanghui Du">' + profile[0].outerHTML),
        pageMarkup('Background', profile[1].outerHTML + profile[2].outerHTML),
        pageMarkup('Research projects', profile[3].outerHTML),
        pageMarkup('Contact', materials('contact').querySelector('.section-body').innerHTML + '<button data-open="contact">Write a letter</button>')
      ];
    case 'experience':
      return [
        pageMarkup('Kyoto University', '<p>Postdoctoral researcher in human–robot interaction.</p>' + profile[1].outerHTML),
        pageMarkup('In the field', profile[2].outerHTML),
        pageMarkup('Teaching', teaching.children[0].innerHTML),
        teaching.children[1].innerHTML
      ];
    case 'projects':
      return Array.from(projects).flatMap((project, i) => [
        project.innerHTML,
        pageMarkup(i ? 'CREST' : 'Moonshot Goal 1', '<p>' + funding[i].outerHTML + '</p><p>' + funding[i+2].outerHTML + '</p>')
      ]);
    case 'workshop':
      return Array.from(materials('workshop').querySelectorAll('article')).slice(0,2)
        .map(section => section.innerHTML).concat(chapters('publications').slice(0,2));
    case 'publications':
      return Array.from(materials(key).querySelectorAll('li')).map(paper => paper.innerHTML);
    case 'news': {
      const items = [...materials(key).querySelectorAll('article')];
      const groups = [[0,2],[2,3],[3,5],[5,7],[7,9]];
      return groups.map(([start,end]) => pageMarkup('Dispatches', items.slice(start,end).map(item => item.outerHTML).join('')));
    }
  }
}

const spread = () => narrow.matches ? 1 : 2;
function renderPages() {
  const last = page + spread() >= pages.length;
  $('#left').innerHTML = pages[page];
  $('#right').innerHTML = pages[page+1] || '<div class="endmark">✧</div>';
  $('#left').scrollTop = $('#right').scrollTop = 0;
  $('#previous').disabled = page === 0;
  $('#next').textContent = last ? 'Return book' : 'Next page';
  $('#folio').textContent = (page + 1) + (spread() === 2 && pages[page+1] ? '–' + (page + 2) : '') + ' / ' + pages.length;
}
function openBook(key, start = 0) {
  sequence++;
  pages = chapters(key);
  page = start;
  $('#volume').textContent = titles[key];
  $('#cover-title').textContent = titles[key];
  $('#book').dataset.binding = ['experience','about','news'].includes(key) ? 'red' : 'green';
  setView('book');
  renderPages();
  $('#left').focus({preventScroll:true});
  history.replaceState(null, '', '#' + key);
}
function turn(direction) {
  const next = page + direction * spread();
  if (next < 0) return;
  if (next >= pages.length) return goBack();
  const leaf = $('#leaf');
  leaf.hidden = false;
  leaf.getAnimations().forEach(animation => animation.cancel());
  const front = direction > 0 && !narrow.matches ? $('#right') : $('#left');
  leaf.innerHTML = front.innerHTML;
  leaf.className = 'page';
  leaf.scrollTop = front.scrollTop;
  leaf.style.transformOrigin = direction > 0 ? 'left' : 'right';
  leaf.style.left = direction > 0 && !narrow.matches ? '50%' : '0';
  const flip = leaf.animate([{transform:'rotateY(0)'},{transform:'rotateY('+(-direction * 180)+'deg)'}],
    {duration: reduced.matches ? 0 : 470,easing:'ease-in-out'});
  flip.onfinish = () => { leaf.hidden = true; leaf.replaceChildren(); };
  page = next;
  renderPages();
}
function compose() {
  sequence++;
  setView('letter');
  $('#subject').focus({preventScroll:true});
  history.replaceState(null, '', '#contact');
}
form.addEventListener('submit', async event => {
  event.preventDefault();
  const subject = $('#subject').value.trim();
  const body = $('#body').value.trim();
  if (!subject || !body) {
    $('#form-error').textContent = 'Please fill in both the subject and the message.';
    return;
  }
  $('#form-error').textContent = '';
  const id = ++sequence;
  setView('writing');
  pose('write');
  speak('Mira · Guild receptionist', 'Let me put that down…');
  $('#back').focus({preventScroll:true});
  if (!await waitFor(id, 1200)) return;
  pose('seal');
  speak('Mira · Guild receptionist', 'And a touch of sealing wax…');
  if (!await waitFor(id, 1050)) return;
  pose('received');
  setView('sealed');
  speak('Mira · Guild receptionist', 'Got it! Your letter is sealed. Open your email app to send it to Kanghui.', [
    ['Edit letter', compose], ['Back to the desk', talk]
  ]);
  const mail = document.createElement('a');
  mail.href = email + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
  mail.textContent = 'Open email app';
  $('#choices').prepend(mail);
  mail.focus({preventScroll:true});
});

$('#previous').onclick = () => turn(-1);
$('#next').onclick = () => turn(1);
let touch;
$('#book').addEventListener('touchstart', event => {
  touch = event.touches.length === 1 ? event.touches[0] : null;
}, {passive:true});
$('#book').addEventListener('touchend', event => {
  if (!touch || !narrow.matches) return;
  const dx = event.changedTouches[0].clientX - touch.clientX;
  const dy = event.changedTouches[0].clientY - touch.clientY;
  touch = null;
  if (dx < 0 && page === pages.length - 1) return;
  if (Math.abs(dx) > Math.max(50, Math.abs(dy) * 1.6)) turn(dx < 0 ? 1 : -1);
}, {passive:true});
$('#back').onclick = goBack;
$('#home').onclick = returnToHall;
document.addEventListener('click', event => {
  const button = event.target.closest('[data-open]');
  if (!button) return;
  const key = button.dataset.open;
  if (view === 'book') {
    if (key === 'contact') visit('reception', 'contact');
    else openBook(key);
  } else visit(key);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') goBack();
  if (view === 'book' && event.key === 'ArrowRight') turn(1);
  if (view === 'book' && event.key === 'ArrowLeft') turn(-1);
});
window.addEventListener('resize', () => {
  positionCamera();
  if (view === 'hall') centerHall();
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
positionCamera();
centerHall();
route();
