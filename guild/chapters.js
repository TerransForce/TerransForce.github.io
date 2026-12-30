// The desk shows a pair of leaves on a wide screen. Each leaf also stands
// alone on a phone. All citation, event and contact links come from the HTML.
const materials = (topic) => document.getElementById('content-' + topic).content;

const plates = {
  kyoto: [0, 'Kyoto campus in autumn'],
  teaching: [1, 'A robotics class'],
  public: [2, 'Sharing a street with a robot'],
  avatar: [3, 'A person controlling a robotic avatar'],
  conference: [4, 'A human–robot interaction session'],
  depth: [5, 'Sensing a person in depth'],
  stop: [6, 'A robot stops at a station'],
  path: [7, 'A robot signals a change of direction'],
  campus: [8, 'A robot crossing a university courtyard'],
  notes: [9, 'Sketches of a mobile robot'],
  vision: [10, 'Connecting visual information and language'],
  social: [11, 'A robot in a shopping arcade'],
};

function illustration(name) {
  const [index, caption] = plates[name];
  const x = (index % 2) * 100;
  const y = Math.floor((index % 6) / 2) * 50;
  const sheet = index < 6 ? 'folio' : 'field';
  return `<figure class="study">
    <div role="img" aria-label="Illustration · ${caption}"
      style="background-image:url('${sheet}.webp');background-position:${x}% ${y}%"></div>
  </figure>`;
}

function section(label, title, plate, body) {
  return `<span class="folio-label">${label}</span>
    ${plate ? illustration(plate) : ''}
    <h2>${title}</h2>${body}`;
}

function profile() {
  const contacts = materials('contact').querySelector('.contact-grid');
  return [
    `<span class="folio-label">Researcher profile</span>
    <div class="author">
      <img class="portrait" src="../personal%20photo.jpg" alt="Portrait of Kanghui Du">
      <div>
        <h2>Kanghui Du</h2>
        <em>Postdoctoral Researcher</em>
        <p>Kyoto University<br>Kyoto, Japan</p>
      </div>
    </div>
    <p>I study how people and robots share public spaces. How can a robot show that it needs room to pass? What should it do when it has to stop suddenly?</p>
    <p>I’m seeking academic positions and welcome collaborations in human–robot interaction and embodied AI.</p>
    ${contacts.outerHTML}
    <button data-open="contact">Write a letter</button>`,
    section(
      'Research interests',
      'How robots communicate intent',
      'public',
      `<p>I design robot interaction systems that use vision-language models (VLMs) and large language models (LLMs) to help robots behave naturally around people.</p>
      <p>My work on social navigation explores how robots can use movement to encourage people to make room, prevent repeated obstruction and respond to sudden stops.</p>
      <p>I test these ideas in public settings through field experiments and deployments. My wider interests include human-centered AI, social robotics and interaction design for embodied systems.</p>`,
    ),
    section(
      'Academic background',
      'Education',
      'kyoto',
      `<dl class="record">
        <dt>Ph.D. in Human–Robot Interaction</dt>
        <dd>Kyoto University · September 2025</dd>
        <dt>M.A. in Social Informatics</dt>
        <dd>Kyoto University</dd>
        <dt>B.Sc. in Computer Science</dt>
        <dd>China University of Geosciences, Beijing</dd>
      </dl>
      <h3>Research experience</h3>
      <dl class="record">
        <dt>Research Assistant · April 2024</dt>
        <dd>HRI Lab, Kyoto University</dd>
        <dt>Assisting International Researcher · August 2023</dt>
        <dd>Began collaborating with Advanced Telecommunications Research Institute International (ATR).</dd>
      </dl>`,
    ),
    section(
      'Academic distinctions',
      'Fellowship, funding &amp; awards',
      'vision',
      `<dl class="record">
        <dt>JSPS DC1</dt>
        <dd>Research Fellow</dd>
        <dt>JSPS research grant</dt>
        <dd>¥220,000 · Principal investigator</dd>
        <dt>ACM-ICPC Asia Beijing Regional</dt>
        <dd>Bronze medal</dd>
      </dl>
      <h3>Language qualification</h3>
      <p>I passed the Japanese-Language Proficiency Test at level N1 in December 2022.</p>`,
    ),
  ];
}

function teaching() {
  return [
    section(
      'Kyoto University',
      'Teaching assistant',
      'teaching',
      `<p>At Kyoto University, I worked as a teaching assistant for five courses, from introductory artificial intelligence to human–robot interaction.</p>
      <p>Working with students from different backgrounds helped me find clearer ways to explain the ideas and technical systems behind my research.</p>`,
    ),
    section(
      'Kyoto University',
      'Courses I assisted with',
      'notes',
      `<ol class="courses">
        <li>Introduction to Artificial Intelligence</li>
        <li>Human-Robot Interaction</li>
        <li>Practice of Information Systems</li>
        <li>Design Principles for Information and Communication Technology</li>
        <li>ILAS Seminar</li>
      </ol>`,
    ),
  ];
}

function publications() {
  const papers = materials('publications').querySelectorAll('.publication-item');
  return Array.from(papers, (paper, i) => {
    const pdf = paper.querySelector('a')?.cloneNode(true);
    if (pdf) pdf.className = 'paper-link';
    const citation = paper.querySelector('.citation');
    const submitted = paper.dataset.status === 'submitted';
    const label = submitted
      ? 'Submitted manuscript · 2025'
      : ['HRI 2025', 'HRI 2024', 'Sensors · 2020'][i] || 'Publication';
    return section(
      label,
      paper.querySelector('h2').textContent,
      ['stop', 'path', 'depth', 'campus'][i],
      (pdf?.outerHTML || '') + paper.querySelector('.abstract').outerHTML + citation.outerHTML,
    );
  });
}

function news() {
  // Education, employment and language milestones live in Profile.
  const items = materials('news').querySelectorAll('.news-item');
  const service = [];
  const conferences = [];
  for (const item of items) {
    if (item.dataset.section === 'profile') continue;
    const list = item.dataset.section === 'service' ? service : conferences;
    list.push(item.outerHTML);
  }
  return [
    section('Academic news', 'Academic service', 'notes', service.join('')),
    section('Academic news', 'Conference activities', 'conference', conferences.join('')),
  ];
}

// An engraved strip runs across the fold. Both pages have their own
// illustration so the map also reads one destination at a time on mobile.
function projectMap(second) {
  return `<div class="atlas ${second ? 'east' : 'west'}">
    <svg viewBox="0 0 480 160" aria-hidden="true" fill="none" stroke-linejoin="round">
      <path class="land" d="M-5 24 43 17 65 35 96 29 112 40 158 35 198 41 230 20 229 42 204 61 216 80 195 99 220 110 236 103 256 124 277 119 339 138 408 99 498 116V170H-5Z"/>
      <path class="bank" d="M176 47 221 30 201 47 193 63 206 79 187 98 220 119 235 111 257 133 277 128 338 149 408 109 477 122M203 12 214 10 187 29 164 22Z"/>
      <path class="bank" d="M251 113 274 86 287 98 304 95 329 109 345 86 356 93 374 69 393 92 421 77 439 101"/>
      <path class="route" d="M479 81C432 80 447 136 377 141S268 105 292 63 257 22 223 51 187 103 133 93"/>
      <g class="rose" transform="translate(407 53)">
        <circle r="28"/><circle r="19"/>
        <path d="M-23-23 0-7 23-23 7 0 23 23 0 7-23 23-7 0Z"/>
        <path fill="#fff1c9" d="M0-43 7-7 39 0 7 7 0 39-7 7-39 0-7-7Z"/>
        <path fill="currentColor" d="M0-43 7-7 0 0 39 0 7 7 0 0 0 39-7 7 0 0-39 0-7-7 0 0Z"/>
        <circle r="4" fill="#f7d894"/>
      </g>
      <circle class="waypoint" cx="250" cy="35" r="5"/>
      <circle class="waypoint" cx="363" cy="141" r="5"/>
    </svg>
    ${illustration(second ? 'social' : 'avatar')}
  </div>`;
}

function projects() {
  const sources = materials('about');
  const reports = sources.querySelectorAll('a[href*=".pdf"]');
  const projects = materials('projects').querySelectorAll('article');
  return Array.from(projects, (project, i) => {
    const overview = project.querySelector('a').cloneNode(true);
    const report = reports[i].cloneNode(true);
    const fullTitle = sources.querySelector(`a[href="${overview.getAttribute('href')}"]`)?.textContent;
    if (fullTitle) overview.title = fullTitle;
    overview.textContent = 'Project overview';
    report.textContent = 'JST funding report';
    // Distinguish two sets of links when navigating by keyboard or screen reader.
    const program = i ? 'CREST' : 'Moonshot';
    for (const link of [overview, report]) {
      link.setAttribute('aria-label', `${link.textContent} for ${program}`);
    }
    const amount = i ? '¥289 million' : '¥9.08 billion';
    const scope = i
      ? 'Total research funding for the project'
      : 'Total commissioned research funding for the project’s first five years';
    return `<span class="folio-label">${project.querySelector('.tag').textContent}</span>
      ${projectMap(i)}
      <h2>${project.querySelector('h3').textContent}</h2>
      ${project.querySelector('p').outerHTML}
      <div class="funding"><strong>${amount}</strong><small>${scope}</small></div>
      <div class="sources">${overview.outerHTML}${report.outerHTML}</div>`;
  });
}

const readers = { about: profile, publications, projects, news, teaching };
export function chapters(key) {
  return readers[key]();
}
