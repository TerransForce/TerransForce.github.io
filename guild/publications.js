// Each study starts on a left page, so the same chapter opens on desktop and mobile.
// The page numbers in Mia's sources are paper indices, not physical page numbers.
import { paperFigure, publicationMedia } from './media.js?v=2';

const studies = {
  stops: {
    name: 'Sudden stops',
    cover: 'fig-stops-followers',
    venue: 'HRI 2025',
    introduction:
      'When you’re walking close behind a robot, a sudden stop can force you to swerve. Could a glance over its shoulder give you time to walk around it?',
    pages: [
      {
        label: 'Human observations',
        title: 'What gives a stop away?',
        figure: 'fig-stops-motion',
        body: `<p>We watched 35 hours of footage from a shopping mall. In 57 cases, someone stopped with another person close behind. Sometimes the follower walked past smoothly. Other times, they had to brake or swerve.</p>
        <p>The difference was often visible a step earlier. In 23 of the 27 smooth cases, the person in front slowed gradually. That happened in just 4 of the 30 disruptive cases. Head and shoulder turns were common, too. Figure 7 shows how we combined those cues for the robot.</p>`,
      },
      {
        label: 'Robot design',
        title: 'Turning before coming to rest',
        figure: 'fig-stops-system',
        body: `<p>We used Robovie 2, a robot that can turn its body while moving in a different direction. When it receives a stop command, it checks for a pedestrian just behind it.</p>
        <p>If someone is there, the robot turns its head first. It then slows down and turns its body, holding that orientation until it stops. The head movement takes about three quarters of a second.</p>
        <button class="watch-clips" data-media="stops-alert">Watch the turn</button>`,
      },
      {
        label: 'Field results',
        title: 'Could people keep walking?',
        figure: 'fig-stops-chart',
        body: `<p>Two observers reviewed 115 stops in the mall. They checked whether a follower had to slow sharply, stop or make a sudden detour.</p>
        <p>Without a signal, that happened in <strong>36 of 58 stops (62.1%)</strong>. With the signal, it happened in <strong>7 of 57 (12.3%)</strong>.</p>
        <p>We tested the whole sequence together. A separate experiment would be needed to tell how much each cue contributed.</p>
        <button class="watch-clips" data-media="stops-direct">Watch the baseline</button>`,
      },
    ],
  },
  avoidance: {
    name: 'Suggestive avoidance',
    cover: 'fig-avoidance-motion',
    venue: 'HRI 2024',
    introduction: 'If a robot sidesteps and looks at you as it passes, would you block its path again?',
    pages: [
      {
        label: 'Movement design',
        title: 'A sidestep with a message',
        figure: 'fig-avoidance-lab',
        body: `<p>We looked for moments when people seemed to show displeasure at being obstructed. Of 51 such reactions in a shopping mall, 40 involved a quick sidestep, a turn and a glance at the person in the way.</p>
        <p>To reproduce that movement, the robot reserves extra space around the person on its navigation map. It moves sideways while turning its head and body toward them.</p>
        <div class="paper-actions"><button class="watch-clips" data-media="avoidance-turn">Watch the sidestep</button><button class="figure-link" data-media="fig-avoidance-base">Fig. 7 · Baseline route</button></div>`,
      },
      {
        label: 'Lab experiment',
        title: 'What did the gesture mean?',
        figure: 'fig-avoidance-lab-chart',
        body: `<p>Each of 21 participants stepped in front of the robot three times under each condition. In the baseline, the robot simply steered around them. In the other condition, it added the sidestep and glance.</p>
        <p>With the gesture, participants saw the robot as more humanlike and more visibly bothered. Their stated willingness to block it again showed no statistically significant difference.</p>
        <button class="watch-clips" data-media="avoidance-standard">Watch standard navigation</button>`,
      },
      {
        label: 'Field results',
        title: 'Who came back to block it again?',
        figure: 'fig-avoidance-result',
        body: `<p>Over four Saturdays, we let the robot patrol a shopping mall. A repeat counted when someone let it move on, then came back to obstruct it again.</p>
        <p>Of 200 encounters with an initial obstruction, <strong>47 of 102 (46.1%)</strong> involved a repeat under standard navigation. With the sidestep and glance, that fell to <strong>27 of 98 (27.6%)</strong>.</p>
        <p>The field study captured a difference in what people did that the lab questionnaire had missed.</p>`,
      },
    ],
  },
  depth: {
    name: 'Depth sensing',
    cover: 'fig-actions',
    venue: 'Sensors 2020',
    introduction:
      'How can a robot learn to recognize an action it rarely sees? We collected examples in the lab and compared how well depth images and moving skeletons captured the same actions.',
    pages: [
      {
        label: 'Data collection',
        title: 'Fifteen actions, twenty people',
        figure: 'fig-depth',
        body: `<p>Twenty people acted out 15 actions. They looked at a phone while standing or walking, for example, or stepped into a robot’s path.</p>
        <p>Two depth cameras recorded each action from opposite corners. We gave everyone the same short instructions but let them choose how to move.</p>
        <a class="paper-link" href="https://www.robot.soc.i.kyoto-u.ac.jp/en/research/datasets/low-moral-action-dataset.html" target="_blank" rel="noreferrer">LMA dataset</a>`,
      },
      {
        label: 'Representation',
        title: 'Two views of one gesture',
        figure: 'fig-skeleton',
        body: `<p>A depth image records how far each point is from the camera. We removed the floor, walls and other fixed objects, then resized the person’s silhouette to 64 × 64 pixels.</p>
        <p>The second approach tracks 25 body joints. It captures how an arm reaches forward but loses detail about the shape of the hand. Both models saw five seconds of motion per prediction.</p>`,
      },
      {
        label: 'Evaluation',
        title: 'Recognizing someone new',
        figure: 'fig-matrices',
        body: `<p>We trained on 19 people and tested on the remaining person, repeating this for everyone. Each row above is an action someone performed. Marks off the diagonal show which actions the model confused.</p>
        <p>With pretraining, the best skeleton model identified <strong>56.58%</strong> of samples correctly on its first guess. The best depth model reached <strong>54.37%</strong>. Both often confused actions within the same group, such as different ways of standing.</p>`,
      },
    ],
  },
};

export function publicationBook(papers) {
  const pages = [];
  const contents = [];
  let manuscript;
  for (const paper of papers) {
    if (paper.dataset.titleOnly !== undefined) {
      manuscript = paper.querySelector('h2').textContent;
      continue;
    }
    const id = paper.dataset.paper;
    const study = studies[id];
    if (!study) continue;
    const index = contents.length + 1;
    const { watch } = publicationMedia(id);
    const pdf = paper.querySelector('a')?.cloneNode(true);
    if (pdf) {
      pdf.className = 'paper-link';
      pdf.setAttribute('aria-label', study.venue + ' · ' + pdf.textContent);
      pdf.textContent = 'Read PDF';
    }
    const venue = study.venue;
    const first = pages.length;
    const length = 1 + study.pages.length;
    const label = (part) => `<div class="chapter-heading">
        <span class="folio-label">Chapter ${index} · ${venue}</span>
        <div><strong>${study.name}</strong><span>${pages.length - first + 1} / ${length}</span></div>
      </div><span class="paper-step">${part}</span>`;
    const title = paper.querySelector('h2').textContent;
    pages.push(`${label('Research question')}${paperFigure(study.cover)}<h2>${title}</h2>
      ${pdf ? `<div class="paper-actions">${pdf.outerHTML}${watch}</div>` : ''}
      <p>${study.introduction}</p>
      ${paper.querySelector('.citation').outerHTML}`);
    for (const part of study.pages) {
      pages.push(`${label(part.label)}
        ${part.figure ? paperFigure(part.figure) : ''}
        <h2>${part.title}</h2>${part.body}`);
    }
    if (pages.length % 2) pages.push('<div class="endmark">✧</div>');
    contents.push({ id, name: study.name, venue, first, end: pages.length });
  }
  // Keep the title on its own final leaf, outside the numbered studies and their media.
  if (manuscript) {
    const first = pages.length;
    pages.push(`<span class="folio-label">Manuscript</span><h2>${manuscript}</h2>`);
    contents.push({ id: 'manuscript', venue: 'Manuscript', first, end: pages.length, titleOnly: true });
  }
  return { pages, contents };
}
