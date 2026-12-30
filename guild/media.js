// One collection for the classic site and the guild's reading desk.
// Files are relative to this module, even on the classic homepage.
const asset = (file) => new URL(file, import.meta.url).href;
const papers = {
  stops: {
    venue: 'HRI 2025',
    title: 'Don’t Just Stop Here! Human-Inspired Solutions for Sudden Robot Stops',
    href: 'https://doi.org/10.1109/HRI61500.2025.10973836',
    video: 'stops-alert',
    figure: 'fig-stops-motion',
  },
  avoidance: {
    venue: 'HRI 2024',
    title: 'Can’t You See I Am Bothered? Human-inspired Suggestive Avoidance for Robots',
    href: 'https://doi.org/10.1145/3610977.3634954',
    video: 'avoidance-turn',
    figure: 'fig-avoidance-lab',
  },
  depth: {
    venue: 'Sensors 2020',
    title: 'Recognition of Rare Low-Moral Actions Using Depth Data',
    href: 'https://www.mdpi.com/1424-8220/20/10/2758',
    figure: 'fig-depth',
  },
};

// Video sources are the silent extracts of Kanghui's doctoral defense, not publisher supplements.
const items = {
  'stops-alert': {
    paper: 'stops',
    slide: 50,
    duration: '0:07',
    title: 'With a stop signal',
    description:
      'The robot looks back and turns as it slows down. Watch how the people behind it keep walking past.',
  },
  'stops-direct': {
    paper: 'stops',
    slide: 49,
    duration: '0:05',
    title: 'Without a signal',
    description:
      'The robot stops without warning. A pedestrian following close behind has to interrupt their stride.',
  },
  'avoidance-turn': {
    paper: 'avoidance',
    slide: 21,
    duration: '0:08',
    title: 'Suggestive avoidance',
    description:
      'When someone steps into its path, the robot moves aside and turns to look at them before continuing.',
  },
  'avoidance-standard': {
    paper: 'avoidance',
    slide: 22,
    duration: '0:12',
    title: 'Standard navigation',
    description:
      'The robot steers around the person using its usual path planner. Compare the direction it faces as it passes.',
  },
  'fig-stops-motion': {
    width: 1201,
    height: 333,
    paper: 'stops',
    figure: 7,
    title: 'Signaling a stop',
    description:
      'The robot looks back, slows down and rotates its body, then holds that orientation as it stops.',
  },
  'fig-stops-followers': {
    width: 1201,
    height: 516,
    paper: 'stops',
    figure: 6,
    title: 'Who is following closely?',
    description:
      'In the observations of human walking, a close follower was within about a meter behind the person who stopped and half a meter to either side.',
  },
  'fig-stops-system': {
    width: 1201,
    height: 572,
    paper: 'stops',
    figure: 8,
    title: 'How the robot coordinates a stop',
    description:
      'People tracking informs the decision to signal. The robot coordinates its speed, head movement and body rotation.',
  },
  'fig-stops-chart': {
    width: 1201,
    height: 662,
    paper: 'stops',
    figure: 13,
    title: 'Field study results',
    description:
      'A stop disrupted a nearby follower in 7 of 57 cases with a signal (12.3%) and 36 of 58 cases without one (62.1%).',
  },
  'fig-avoidance-lab': {
    width: 1201,
    height: 449,
    paper: 'avoidance',
    figure: 6,
    title: 'A sidestep and a turn',
    description:
      'Three frames from the lab experiment. The curved arrow marks the turn toward the person who stepped in front of the robot.',
  },
  'fig-avoidance-base': {
    width: 1201,
    height: 444,
    paper: 'avoidance',
    figure: 7,
    title: 'The baseline route',
    description: 'The arrows trace the robot’s path around the person under standard navigation.',
  },
  'fig-avoidance-motion': {
    width: 851,
    height: 713,
    paper: 'avoidance',
    figure: 5,
    title: 'Planning the detour',
    description:
      'The diagram shows the robot’s changes of position and orientation as it moves around the pedestrian.',
  },
  'fig-avoidance-lab-chart': {
    width: 1201,
    height: 775,
    paper: 'avoidance',
    figure: 8,
    title: 'How people read the gesture',
    description:
      'Participants saw the robot as more bothered and more humanlike. The questionnaire showed no significant difference in their intention to obstruct it again.',
  },
  'fig-avoidance-result': {
    width: 1201,
    height: 651,
    paper: 'avoidance',
    figure: 12,
    title: 'Repeated obstructions',
    description:
      'In the mall, people returned to obstruct the robot in 47 of 102 baseline encounters and 27 of 98 encounters with suggestive avoidance.',
  },
  'fig-actions': {
    width: 851,
    height: 579,
    paper: 'depth',
    figure: 2,
    title: 'The 15 actions',
    description: 'The dataset groups actions into standing, walking and interacting with a robot.',
  },
  'fig-depth': {
    width: 1201,
    height: 471,
    paper: 'depth',
    figure: 3,
    title: 'Isolating the person',
    description:
      'The original depth map from a Kinect sensor appears on the left. The smaller map on the right retains only the person.',
  },
  'fig-skeleton': {
    width: 851,
    height: 690,
    paper: 'depth',
    figure: 6,
    title: 'Tracking 25 joints',
    description:
      'The joint positions measured by Kinect are overlaid on the depth image to show the person’s pose.',
  },
  'fig-matrices': {
    width: 1201,
    height: 453,
    paper: 'depth',
    figure: 7,
    title: 'Action recognition errors',
    description:
      'These matrices compare true and predicted labels for the depth model on the left and the skeleton model on the right. Darker squares indicate more frequent predictions.',
  },
};

function imageTag(key, alt = '') {
  const { width = 704, height = 396 } = items[key];
  return `<img loading="lazy" width="${width}" height="${height}" src="${asset(key + '.webp')}" alt="${alt}">`;
}

export function paperFigure(key) {
  const { paper, figure, title, description } = items[key];
  return `<figure class="paper-figure">
    <button type="button" data-media="${key}" aria-label="Enlarge ${papers[paper].venue} figure ${figure}, ${title}">${imageTag(key, description)}</button>
    <figcaption>${papers[paper].venue} · Fig. ${figure} · ${title}</figcaption>
  </figure>`;
}

export function publicationMedia(id) {
  const paper = papers[id];
  if (!paper) return { illustration: '', watch: '' };
  return {
    illustration: paperFigure(paper.figure),
    watch: paper.video
      ? `<button type="button" class="watch-clips" data-media="${paper.video}">Compare clips</button>`
      : '',
  };
}

function thumbnail(key) {
  const { title, duration, paper, figure } = items[key];
  return `<button type="button" data-media="${key}" class="media-tile">
    <span class="media-still">${imageTag(key)}${duration ? `<span aria-hidden="true">▶</span>` : ''}</span>
    <span>${title}<small>${papers[paper].venue} · ${duration || 'Fig. ' + figure}</small></span>
  </button>`;
}

const keys = Object.keys(items);
const clips = keys.filter((key) => items[key].slide);
const venues = Object.keys(papers);
const figures = keys
  .filter((key) => items[key].figure)
  .sort((a, b) => {
    return (
      venues.indexOf(items[a].paper) - venues.indexOf(items[b].paper) || items[a].figure - items[b].figure
    );
  });
const classic = document.getElementById('media-list');
if (classic) {
  classic.innerHTML = clips.map(thumbnail).join('');
  for (const paper of document.querySelectorAll('.publication-item[data-paper]')) {
    const { illustration, watch } = publicationMedia(paper.dataset.paper);
    paper.insertAdjacentHTML('afterbegin', illustration);
    const chapter = document.createElement('a');
    chapter.href = './guild/#publications/' + paper.dataset.paper;
    chapter.textContent = 'Read chapter ↗';
    chapter.className = 'chapter-link';
    const links = paper.querySelector('p:has(a)') || paper.appendChild(document.createElement('p'));
    if (watch) links.insertAdjacentHTML('beforeend', watch);
    links.append(chapter);
  }
}

let dialog;
function createViewer() {
  const element = document.createElement('dialog');
  element.id = 'media-viewer';
  element.setAttribute('aria-labelledby', 'media-title');
  element.innerHTML = `
    <div class="media-head">
      <div><small>Kanghui Du</small><h2 id="media-title">Research media</h2></div>
      <div class="media-modes" role="group" aria-label="Media type">
        <button data-mode="videos" type="button">Videos · ${clips.length}</button>
        <button data-mode="figures" type="button">Figures · ${figures.length}</button>
      </div>
      <button type="button" class="media-close" autofocus aria-label="Close media">×</button>
    </div>
    <div class="media-layout">
      <div class="media-main">
        <div class="media-screen"></div>
        <div class="media-caption" aria-live="polite"></div>
      </div>
      <div class="media-shelf" role="group" aria-label="Choose a clip or figure"></div>
    </div>`;
  document.body.append(element);
  element.querySelector('.media-close').onclick = () => element.close();
  element.onclick = (e) => {
    if (e.target === element) {
      const r = element.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
        element.close();
    }
    const mode = e.target.closest('[data-mode]')?.dataset.mode;
    if (!mode || mode === element.dataset.mode) return;
    const currentPaper = items[element.dataset.key].paper;
    const choices = mode === 'figures' ? figures : clips;
    const next = choices.find((key) => items[key].paper === currentPaper);
    if (next || !element.dataset.paper) display(next || choices[0]);
  };
  element.addEventListener('close', () => {
    element.querySelector('video')?.pause();
    element.querySelector('.media-screen').replaceChildren();
    if (!classic && location.hash === '#media')
      history.replaceState(null, '', location.pathname + location.search);
  });
  const pause = () => element.querySelector('video')?.pause();
  window.addEventListener('pagehide', pause);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pause();
  });
  return element;
}

function display(key, play = false) {
  dialog.scrollTop = 0;
  const item = items[key];
  const paper = papers[item.paper];
  const mode = item.slide ? 'videos' : 'figures';
  const shelf = dialog.querySelector('.media-shelf');
  if (mode !== dialog.dataset.mode) {
    dialog.dataset.mode = mode;
    for (const b of dialog.querySelectorAll('[data-mode]'))
      b.setAttribute('aria-pressed', String(b.dataset.mode === mode));
    const scope = dialog.dataset.paper;
    const matches = (list) => (scope ? list.filter((k) => items[k].paper === scope) : list);
    const videos = matches(clips);
    const images = matches(figures);
    const videoTab = dialog.querySelector('[data-mode="videos"]');
    videoTab.hidden = !videos.length;
    videoTab.textContent = 'Videos · ' + videos.length;
    dialog.querySelector('[data-mode="figures"]').textContent = 'Figures · ' + images.length;
    dialog.querySelector('#media-title').textContent = scope ? papers[scope].venue : 'Research media';
    shelf.innerHTML = (item.slide ? videos : images).map(thumbnail).join('');
    shelf.scrollTop = 0;
  }
  dialog.dataset.key = key;
  for (const tile of shelf.children) tile.setAttribute('aria-current', String(tile.dataset.media === key));
  const source = item.slide
    ? `Doctoral defense · Slide ${item.slide} · Silent video`
    : `${paper.venue} · Figure ${item.figure}`;
  const attribution = {
    stops: 'Du, Brščić & Kanda',
    avoidance: 'Du, Brščić, Liu & Kanda',
    depth: 'Du, Kaczmarek, Brščić & Kanda',
  }[item.paper];
  const citation = `<a href="${paper.href}" target="_blank" rel="noreferrer">${paper.title} ↗</a>`;
  const credit =
    item.paper === 'depth'
      ? ' · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">CC BY 4.0</a>'
      : '';
  dialog.querySelector('.media-caption').innerHTML = `<small>${source}</small><h3>${item.title}</h3>
    <p id="media-description">${item.description}</p>
    <div class="media-source">${item.slide ? paper.venue + ' · ' : attribution ? attribution + ' · ' : ''}${citation}${credit}</div>`;
  const screen = dialog.querySelector('.media-screen');
  const current = screen.querySelector('video');
  const selected = shelf.querySelector('[aria-current="true"]');
  if (shelf.scrollHeight > shelf.clientHeight) {
    const top = selected.offsetTop - shelf.offsetTop;
    if (top < shelf.scrollTop || top + selected.offsetHeight > shelf.scrollTop + shelf.clientHeight)
      shelf.scrollTop = top - (shelf.clientHeight - selected.offsetHeight) / 2;
  }
  if (current && current.dataset.clip === key) {
    if (play) current.play().catch(() => {});
    return;
  }
  current?.pause();
  if (item.figure) {
    screen.innerHTML = `<a href="${asset(key + '.webp')}" target="_blank" rel="noreferrer" title="Open full-size figure">${imageTag(key, item.title)}</a>`;
  } else {
    const video = document.createElement('video');
    video.controls = video.playsInline = video.muted = true;
    video.preload = 'metadata';
    video.dataset.clip = key;
    video.poster = asset(key + '.webp');
    video.setAttribute('aria-label', item.title);
    video.setAttribute('aria-describedby', 'media-description');
    video.src = asset(key + '.mp4');
    video.onerror = () => {
      if (video.isConnected) screen.innerHTML = `<a href="${video.src}">Open video file ↗</a>`;
    };
    screen.replaceChildren(video);
    // Playback is tied to an explicit selection. The Media link only opens the collection.
    if (play) video.play().catch(() => {});
  }
}

export function openMedia(key, play = false, paperOnly = false) {
  const selected = Object.hasOwn(items, key) ? key : clips[0];
  if (!dialog) dialog = createViewer();
  if (!dialog.open) {
    dialog.dataset.paper = paperOnly ? items[selected].paper : '';
    delete dialog.dataset.mode;
    document.dispatchEvent(new Event('mediaopen'));
    dialog.showModal();
  }
  display(selected, play);
}

document.addEventListener('click', (e) => {
  const trigger = e.target.closest('[data-media]');
  if (!trigger || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  if (!classic && trigger.closest('#header')) history.replaceState(null, '', '#media');
  openMedia(
    trigger.dataset.media,
    Boolean(trigger.dataset.media),
    Boolean(trigger.closest('#book, .publication-item, [data-paper-only]')),
  );
});
