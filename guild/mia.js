import { askVisitor, describeConnection, resetConversation, showFailure } from './visitor.js?v=2';
import { makeVoice } from './voice.js?v=12';
import { connectGreeting } from './welcome.js?v=7';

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
  'www.i.kyoto-u.ac.jp',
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
  describeConnection(document.querySelector('#mia-info span'));
  field.placeholder = 'Ask about Kanghui or say hello…';
  const track = document.getElementById('score');
  let item;
  const { show: greet, stop: stopVoice } = connectGreeting(track, react, () => voiceChat?.stop());
  let topics = [];
  const queue = [];
  let current;
  let voicePose = false;
  let deferredPose;
  const waiting = /^zh/i.test(navigator.language) ? '等待上一条回答…'
    : /^ja/i.test(navigator.language) ? '前の回答を待っています…' : 'Waiting for the previous reply…';
  const visible = () => !box.hidden;
  // Keep lip sync in control of the scene while a typed reply arrives.
  function textReaction(phase, mood) {
    if (voicePose) deferredPose = [phase, mood];
    else react(phase, mood);
  }
  function voiceReaction(phase, mood) {
    if (phase !== 'idle') {
      voicePose = true;
      react(phase, mood);
      return;
    }
    if (!voicePose) return;
    voicePose = false;
    const pose = deferredPose;
    deferredPose = null;
    if (pose) react(...pose);
    else react('idle');
  }
  const voiceChat = makeVoice({
    ask: submit,
    react: voiceReaction,
    track,
    stopGreeting: stopVoice,
  });
  function updateControls() {
    // Allow a typed follow-up during ASR, inference or playback. Keep unsent drafts on overflow.
    send.disabled = queue.length >= 3;
    greeting.disabled = Boolean(current);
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
    const outstanding = queue.splice(0);
    if (current) outstanding.unshift(current);
    current = null;
    for (const job of outstanding) {
      job.controller.abort();
      job.turn.remove();
      job.resolve();
    }
    deferredPose = null;
    updateControls();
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
    resetConversation();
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
  function showReply(turn, data, spoken) {
    row(turn, 'Mia', data.answer);
    const topic = data.context
      ? [data.sources[0]?.id || 'chat', data.context]
      : data.story
        ? [data.story]
        : data.media?.topic
          ? [data.media.topic]
          : data.sources.map((s) => s.id);
    if (data.citation) {
      const line = document.createElement('div');
      const title = document.createElement('small');
      title.textContent = data.citation;
      line.append(title);
      turn.append(line);
    }
    if (data.next) {
      const suggestions = document.createElement('div');
      const follow = document.createElement('button');
      follow.type = 'button';
      const lang = { zh: 1, ja: 2, en: 0 }[data.language] ?? (/[ぁ-ヿ]/.test(data.answer) ? 2 : /[一-鿿]/.test(data.answer) ? 1 : 0);
      const label = ['Tell me more', '好啊，接着讲', '続きを聞く'][lang];
      follow.textContent = label + ' →';
      follow.onclick = () => {
        if (send.disabled || field.value.trim()) return;
        submit(['Tell me more', '接着讲', '続けて'][lang], false, null, topic);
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
    topics = topic;
    item = data.sources.find((s) => names.has(s.section) && s.id !== 'greeting');
    if (!spoken) textReaction('answer', item?.section || (data.media || topics.length ? 'greeting' : 'uncertain'));
  }
  form.onsubmit = (event) => {
    event.preventDefault();
    submit(field.value.trim(), false);
  };
  function submit(question, spoken, getAudio, followTopic) {
    if (!question || !visible() || (!spoken && send.disabled)) return;
    if (!spoken) field.value = '';
    stopVoice();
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
    const wait = row(turn, 'Mia', current ? waiting : '…');
    wait.className = 'checking';
    log.append(turn);
    if (log.childElementCount > 8) log.firstElementChild.remove();
    layout();
    return new Promise((resolve, reject) => {
      queue.push({ question, spoken, getAudio, followTopic, turn, wait, resolve, reject, controller: new AbortController() });
      nextTurn();
    });
  }
  async function nextTurn() {
    if (current || !queue.length) {
      updateControls();
      return;
    }
    const job = (current = queue.shift());
    const { question, spoken, getAudio, followTopic, turn, wait, controller } = job;
    wait.lastChild.textContent = '…';
    updateControls();
    item = null;
    if (!spoken) textReaction('lookup');
    try {
      if (!spoken && !matchMedia('(prefers-reduced-motion: reduce)').matches)
        await new Promise((resolve) => setTimeout(resolve, 580));
      if (job !== current) return;
      // Read the previous turn's context only when this turn actually starts.
      const data = await askVisitor(question, followTopic || topics, spoken, controller.signal);
      if (job !== current) return;
      wait.remove();
      showReply(turn, data, spoken);
      layout();
      if (spoken) {
        // Claim this turn's single-use audio before another chat replaces the server cursor.
        // The stream itself plays independently, so typing never interrupts it.
        try {
          job.resolve(await getAudio(data.context));
        } catch (error) {
          job.reject(error);
        }
      } else job.resolve(data.answer);
    } catch (error) {
      if (job !== current || controller.signal.aborted) return;
      wait.remove();
      showFailure(turn, field, question, spoken, error);
      if (!spoken) textReaction('idle');
      job.resolve();
    } finally {
      if (job === current) {
        current = null;
        layout();
        nextTurn();
      }
    }
  }
  window.addEventListener('pagehide', () => {
    cancelPending();
    log.replaceChildren();
    field.value = '';
    topics = [];
    resetConversation();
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
    greet,
    visible,
    take: () => {
      if (item) open(item.section, item.page);
    },
  };
}
