const journal = document.querySelector('#journal');
const journalContent = document.querySelector('#journal-content');
const sectionNames = {
  about: 'THE GUILD SCHOLAR',
  news: 'DISPATCHES FROM THE FIELD',
  publications: 'THE RESEARCH ARCHIVE',
  projects: 'RESEARCH EXPEDITIONS',
  workshop: 'THE AUTOMATON WORKSHOP',
  contact: 'THE MESSENGER’S DESK'
};

function showSection(section, updateHistory = true) {
  const template = document.getElementById(`content-${section}`);
  if (!template) return;
  journalContent.replaceChildren(template.content.cloneNode(true));
  if (section === 'about') {
    const portrait = document.createElement('img');
    portrait.src = '../personal photo.jpg';
    portrait.alt = 'Kanghui Du';
    portrait.className = 'portrait';
    journalContent.prepend(portrait);
  }
  document.querySelector('#journal-title').textContent = sectionNames[section];
  document.querySelectorAll('.journal-nav button').forEach(button => {
    if (button.dataset.open === section) button.setAttribute('aria-current', 'page');
    else button.removeAttribute('aria-current');
  });
  if (!journal.open) journal.showModal();
  journalContent.scrollTop = 0;
  if (updateHistory) history.pushState(null, '', `#${section}`);
}

document.addEventListener('click', event => {
  const button = event.target.closest('[data-open]');
  if (button) showSection(button.dataset.open);
});

document.querySelector('#close-journal').addEventListener('click', () => journal.close());
journal.addEventListener('click', event => {
  const bounds = journal.getBoundingClientRect();
  const outside = event.clientX < bounds.left || event.clientX > bounds.right ||
    event.clientY < bounds.top || event.clientY > bounds.bottom;
  if (event.target === journal && outside) journal.close();
});
journal.addEventListener('close', () => history.replaceState(null, '', location.pathname + location.search));

function followHash() {
  const section = location.hash.slice(1);
  if (sectionNames[section]) showSection(section, false);
  else if (journal.open) journal.close();
}
window.addEventListener('popstate', followHash);
followHash();

if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const motes = document.querySelector('.motes');
  for (let index = 0; index < 18; index++) {
    const mote = document.createElement('i');
    mote.style.setProperty('--x', `${Math.random() * 100}%`);
    mote.style.setProperty('--y', `${35 + Math.random() * 65}%`);
    mote.style.setProperty('--delay', `${-Math.random() * 11}s`);
    motes.append(mote);
  }
  if (matchMedia('(pointer: fine)').matches) {
    document.addEventListener('pointermove', event => {
      document.documentElement.style.setProperty('--mx', `${(event.clientX / innerWidth - .5) * -12}px`);
      document.documentElement.style.setProperty('--my', `${(event.clientY / innerHeight - .5) * -8}px`);
    });
  }
}
