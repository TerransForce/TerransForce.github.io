import { browse } from './archive.js?v=7';
import { makeVoice } from './voice.js?v=4';

const names = new Map([
  ['about', 'Profile'],
  ['projects', 'Projects'],
  ['publications', 'Publications'],
  ['news', 'News'],
  ['contact', 'Write a letter'],
  ['teaching', 'Teaching'],
]);
const hosts = new Set([
  'www.jst.go.jp',
  'ieeexplore.ieee.org',
  'dl.acm.org',
  'www.mdpi.com',
  'fairplus.cn',
  'www.mleil.com',
  'www.elspublishing.com',
  'www.robot.soc.i.kyoto-u.ac.jp',
  'www.soc.i.kyoto-u.ac.jp',
  'terransforce.github.io',
  'scholar.google.com',
]);

export function connectMia(open, react) {
  const box = document.getElementById('mia');
  const form = document.getElementById('mia-question');
  const field = document.getElementById('ask');
  const log = document.getElementById('mia-log');
  const send = form.querySelector('button');
  const clear = document.getElementById('mia-clear');
  const greeting = document.getElementById('voice-greeting');
  field.placeholder = 'Ask about Kanghui or say hello…';
  const track = document.getElementById('score');
  let voice, item;
  let topics = [];
  let pending;
  const visible = () => !box.hidden;
  const voiceChat = makeVoice({
    ask: (question, language) => submit(question, language),
    cancel: cancelPending,
    react,
    track,
    stopGreeting: stopVoice,
  });
  function stopVoice() {
    if (!voice) return;
    voice.sound.pause();
    track.volume = voice.volume;
    voice = null;
    greeting.setAttribute('aria-pressed', 'false');
    greeting.textContent = 'Replay greeting';
    react('idle');
  }
  greeting.onclick = () => {
    if (pending) return;
    if (voice) return stopVoice();
    voiceChat?.stop();
    const sound = new Audio('mia-welcome.mp3');
    voice = { sound, volume: track.volume };
    track.volume *= 0.18;
    greeting.setAttribute('aria-pressed', 'true');
    greeting.textContent = 'Stop greeting';
    sound.onplaying = () => {
      if (voice?.sound === sound) react('greeting', sound);
    };
    sound.onended = () => {
      if (voice?.sound === sound) stopVoice();
    };
    sound.play().catch(() => {
      if (voice?.sound !== sound) return;
      stopVoice();
      greeting.textContent = 'Retry greeting';
    });
  };
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopVoice();
  });
  window.addEventListener('pagehide', stopVoice);
  document.addEventListener('mediaopen', stopVoice);
  function setBusy(value) {
    send.disabled = greeting.disabled = value;
    voiceChat?.busy(value);
  }
  // Reflow can move the latest answer when the screen rotates or a keyboard opens.
  function showLatest() {
    if (!visible() || !log.lastElementChild) return;
    log.scrollTop = log.lastElementChild.offsetTop - log.firstElementChild.offsetTop;
  }
  new ResizeObserver(showLatest).observe(log);
  function layout() {
    const empty = !log.childElementCount;
    log.hidden = clear.hidden = empty;
    greeting.hidden = !visible() || !empty;
    document.getElementById('speech').hidden = visible() && !empty;
    if (!empty) showLatest();
  }
  function cancelPending() {
    if (!pending) return;
    pending = null;
    setBusy(false);
    log.lastElementChild?.remove();
    layout();
  }
  function reset() {
    voiceChat?.stop();
    cancelPending();
    stopVoice();
    react('idle');
    item = null;
    log.replaceChildren();
    field.value = '';
    topics = [];
    layout();
    field.focus({ preventScroll: true });
  }
  function row(turn, speaker, line) {
    const p = document.createElement('p');
    const label = document.createElement('b');
    label.textContent = speaker;
    p.append(label, line);
    turn.append(p);
    return p;
  }
  function references(turn, sources) {
    const actions = document.createElement('div');
    const seen = new Set();
    for (const { id, title, url, section, page } of sources) {
      if (url && title && !seen.has(url)) {
        seen.add(url);
        let target;
        try {
          target = new URL(url);
        } catch {
          continue;
        }
        if (
          target.protocol === 'https:' &&
          hosts.has(target.hostname) &&
          !target.username &&
          !target.password &&
          !target.port
        ) {
          const a = document.createElement('a');
          a.href = target.href;
          a.rel = 'noreferrer';
          a.target = '_blank';
          a.textContent = title + ' ↗';
          actions.append(a);
        }
      }
      const chapter = section === 'publications' && !['papers', 'scholar'].includes(id);
      const destination = chapter ? section + page : section;
      if (!names.has(section) || seen.has(destination) || !Number.isInteger(page) || page < 0) continue;
      seen.add(destination);
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = (chapter ? 'Chapter ' + (page + 1) : names.get(section)) + ' →';
      b.onclick = () => open(section, page);
      actions.append(b);
    }
    if (actions.childElementCount) turn.append(actions);
  }
  clear.onclick = reset;
  function showReply(turn, data) {
    row(turn, 'Mia', data.answer);
    if (data.next) {
      const suggestions = document.createElement('div');
      const follow = document.createElement('button');
      follow.type = 'button';
      const lang = /[ぁ-ヿ]/.test(data.answer) ? 2 : /[一-鿿]/.test(data.answer) ? 1 : 0;
      const label = ['Tell me more', '好啊，接着讲', '続きを聞く'][lang];
      follow.textContent = label + ' →';
      const prior = data.story;
      follow.onclick = () => {
        if (pending || field.value.trim()) return;
        topics = [prior];
        submit(['Tell me more', '接着讲', '続けて'][lang], false);
      };
      suggestions.append(follow);
      turn.append(suggestions);
    }
    if (data.media) {
      const actions = document.createElement('div');
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.media = data.media.key;
      if (data.media.paperOnly) button.dataset.paperOnly = '';
      button.textContent = data.media.label;
      actions.append(button);
      turn.append(actions);
    }
    references(turn, data.sources);
    topics = data.story
      ? [data.story]
      : data.media?.topic
        ? [data.media.topic]
        : data.sources.map((s) => s.id);
    item = data.sources.find((s) => names.has(s.section) && s.id !== 'greeting');
    react('answer', item?.section || (data.media || topics.length ? 'greeting' : 'uncertain'));
  }
  form.onsubmit = (event) => {
    event.preventDefault();
    submit(field.value.trim(), false);
  };
  async function submit(question, spoken) {
    if (!question || !visible() || pending) return;
    if (!spoken) {
      voiceChat?.stop();
      field.value = '';
    }
    const request = {};
    pending = request;
    setBusy(true);
    stopVoice();
    item = null;
    react('lookup');
    const turn = document.createElement('article');
    if (spoken) {
      const line = document.createElement('span');
      line.lang = spoken;
      const tag = document.createElement('span');
      tag.className = 'spoken-language';
      tag.textContent = { zh: '中文', ja: '日本語', en: 'English' }[spoken];
      line.append(tag, question);
      row(turn, 'You', line);
    } else row(turn, 'You', question);
    const wait = row(turn, 'Mia', '…');
    wait.className = 'checking';
    log.append(turn);
    if (log.childElementCount > 8) log.firstElementChild.remove();
    layout();
    try {
      if (!spoken && !matchMedia('(prefers-reduced-motion: reduce)').matches)
        await new Promise((resolve) => setTimeout(resolve, 580));
      if (request !== pending) return;
      const data = browse(question, topics, spoken || undefined);
      wait.remove();
      showReply(turn, data);
      return data.answer;
    } finally {
      if (request === pending) {
        pending = null;
        setBusy(false);
        layout();
      }
    }
  }
  window.addEventListener('pagehide', () => {
    cancelPending();
    log.replaceChildren();
    field.value = '';
    topics = [];
    item = null;
    layout();
  });
  function display(on) {
    box.hidden = !on;
    if (!visible()) {
      voiceChat?.stop();
      stopVoice();
      cancelPending();
    }
    box.parentElement.classList.toggle('chat', visible());
    layout();
  }
  return {
    display,
    visible,
    take: () => {
      if (item) open(item.section, item.page);
    },
  };
}
