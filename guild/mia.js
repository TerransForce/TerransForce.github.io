import { browse, mediaReply } from './archive.js?v=3';
// Public visitors can search the portfolio offline until there is a verified HTTPS relay.
const publicChat = '';
const local = ['127.0.0.1', 'localhost'].includes(location.hostname) && location.port === '8786';
const endpoint = local ? '/api/mia/chat' : publicChat;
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
  const info = document.querySelector('#mia-info span');
  if (!endpoint) info.textContent = 'Quick answers from the portfolio · Your questions stay in this tab.';
  if (local) {
    info.textContent = 'Local preview · Conversation notes and public profile';
    field.placeholder = '他是个怎样的人？';
  }
  const track = document.getElementById('score');
  let voice, item;
  let topics = [];
  let memoryTopic;
  let pending;
  const visible = () => !box.hidden;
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
  function reset() {
    pending?.abort();
    pending = null;
    setBusy(false);
    stopVoice();
    react('idle');
    item = null;
    log.replaceChildren();
    field.value = '';
    topics = [];
    memoryTopic = undefined;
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
    for (const { title, url, section, page } of sources) {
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
      if (!names.has(section) || seen.has(section) || !Number.isInteger(page) || page < 0) continue;
      seen.add(section);
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = names.get(section) + ' →';
      b.onclick = () => open(section, page);
      actions.append(b);
    }
    if (actions.childElementCount) turn.append(actions);
  }
  clear.onclick = reset;
  function showReply(turn, data) {
    row(turn, 'Mia', data.answer);
    const note = local && data.memory;
    memoryTopic = note ? note.topic : undefined;
    if (note) {
      const meta = document.createElement('div');
      const origin = document.createElement('small');
      origin.textContent = note.label;
      meta.append(origin);
      if (note.suggestion) {
        const follow = document.createElement('button');
        follow.type = 'button';
        follow.textContent = note.suggestion;
        follow.onclick = () => {
          if (pending) return;
          if (field.value.trim()) {
            field.focus();
            return;
          }
          field.value = note.suggestion;
          form.requestSubmit();
        };
        meta.append(follow);
      }
      turn.append(meta);
    }
    if (data.media) {
      const actions = document.createElement('div');
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.media = data.media.key;
      button.textContent = data.media.label;
      actions.append(button);
      turn.append(actions);
    }
    references(turn, data.sources);
    topics = data.media?.topic ? [data.media.topic] : data.sources.map((s) => s.id);
    item = data.sources.find((s) => names.has(s.section) && s.id !== 'greeting');
    react(
      'answer',
      item?.section || (data.media || topics.length || (note && !note.unknown) ? 'greeting' : 'uncertain'),
    );
  }
  async function answer(question, request) {
    const gallery = mediaReply(question, topics);
    if (!endpoint || gallery) {
      await new Promise((resolve) =>
        setTimeout(resolve, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1160),
      );
      return gallery || browse(question, topics);
    }
    const response = await fetch(endpoint, {
      method: 'POST',
      credentials: 'omit',
      referrerPolicy: 'origin',
      cache: 'no-store',
      signal: request.signal,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question, topics, memoryTopic }),
    });
    if (!response.ok) throw new Error(String(response.status));
    return response.json();
  }
  form.onsubmit = async (event) => {
    event.preventDefault();
    const question = field.value.trim();
    if (!question || !visible() || pending) return;
    const request = new AbortController();
    pending = request;
    setBusy(true);
    stopVoice();
    item = null;
    react('lookup');
    field.value = '';
    const turn = document.createElement('article');
    row(turn, 'You', question);
    const wait = row(turn, 'Mia', 'Let me check the archive…');
    wait.className = 'checking';
    log.append(turn);
    if (log.childElementCount > 8) log.firstElementChild.remove();
    layout();
    const timer = setTimeout(() => request.abort(), 70000);
    const loading = setTimeout(() => {
      if (pending === request)
        wait.lastChild.textContent = 'The archive is waking up. This can take a moment…';
    }, 9000);
    try {
      const data = await answer(question, request);
      if (request !== pending) return;
      if (!data.answer || !Array.isArray(data.sources)) throw new Error('No reply');
      wait.remove();
      showReply(turn, data);
    } catch (error) {
      if (request !== pending) return;
      wait.remove();
      const fallback = browse(question, topics);
      row(
        turn,
        'Mia',
        error.message === '429' ? 'AI busy · Portfolio lookup' : 'AI offline · Portfolio lookup',
      );
      showReply(turn, fallback);
      if (!field.value && !item) field.value = question;
    } finally {
      clearTimeout(timer);
      clearTimeout(loading);
      if (request === pending) {
        pending = null;
        setBusy(false);
        layout();
      }
    }
  };
  function display(on) {
    box.hidden = !on;
    if (!visible()) stopVoice();
    box.parentElement.classList.toggle('chat', visible());
    if (!visible() && pending) {
      pending.abort();
      pending = null;
      setBusy(false);
      log.lastElementChild?.remove();
    }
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
