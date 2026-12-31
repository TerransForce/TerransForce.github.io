// Only the endpoint from the homepage is allowed. No identity, question or context in URLs.
function getBase() {
  const url = document.querySelector('meta[name="mia-endpoint"]')?.content;
  if (!url) return '';
  const preview = location.origin === 'http://127.0.0.1:8788';
  if (preview && url === 'http://127.0.0.1:8789/api/mia/chat') return url.slice(0, -4);
  if (!preview && location.origin !== 'https://terransforce.github.io') return '';
  return /^https:\/\/mia-academic-desk\.[a-z0-9-]+\.workers\.dev\/api\/mia\/chat$/.test(url)
    ? url.slice(0, -4) : '';
}
const base = getBase();
const cursor = /^[A-Za-z0-9_-]{24}$/;
const ui = /^zh/i.test(navigator.language) ? 'zh' : /^ja/i.test(navigator.language) ? 'ja' : 'en';
const notice = {
  zh: '消息与听写文字经 Cloudflare 中转，录音留在本机。闲置 10 分钟后会话失效。',
  en: 'Messages and transcripts pass through Cloudflare. Mic audio stays here. Sessions expire after 10 min idle.',
  ja: '質問と文字起こしは Cloudflare 経由で送信。録音は端末内に残り、会話は10分でタイムアウトします。',
};
const expired = {
  zh: '上段对话已结束，已开始新对话。',
  en: 'The previous conversation expired. A new one has started.',
  ja: '前の会話が終了し、新しい会話を開始しました。',
};
const failure = {
  zh: '暂时无法生成回答，请稍后重试。',
  en: 'Mia couldn’t generate a reply. Please try again in a moment.',
  ja: '今は回答できません。少し待ってからもう一度お試しください。',
};
const busy = {
  zh: '当前对话较多，请稍等片刻再试。',
  en: 'Mia is busy. Please wait a moment and try again.',
  ja: 'ただいま混み合っています。少し待ってからお試しください。',
};
let info, room;

export function describeConnection(element) {
  info = element;
  info.lang = ui;
  info.dataset.online = '';
  info.textContent = notice[ui];
}

function options(session, payload, signal) {
  return {
    method: 'POST', mode: 'cors', cache: 'no-store', credentials: 'omit',
    redirect: 'error', referrerPolicy: 'no-referrer', signal,
    headers: {
      'Content-Type': 'application/json', 'X-Mia-Tab': session.proof,
      ...(session.id && { 'X-Mia-Conversation': session.id }),
    },
    body: JSON.stringify(payload),
  };
}

export function resetConversation() {
  const previous = room;
  room = null;
  if (info) info.textContent = notice[ui];
  if (previous) {
    fetch(base + 'clear', { ...options(previous, {}), keepalive: true }).catch(() => {});
  }
}

async function connect(signal) {
  if (!base) throw new Error();
  const tab = { proof: crypto.randomUUID().replaceAll('-', '') };
  const response = await fetch(base + 'session', options(tab, {}, signal));
  if (!response.ok) throw new Error(String(response.status));
  const { id } = await response.json();
  if (typeof id !== 'string' || !cursor.test(id)) throw new Error();
  signal.throwIfAborted();
  room = { ...tab, id };
}

export function showFailure(turn, field, question, spoken, error) {
  const lang = spoken || ui;
  const p = document.createElement('p');
  p.lang = lang;
  p.setAttribute('role', 'status');
  p.textContent = (error?.message === '429' ? busy : failure)[lang];
  turn.append(p);
  if (!spoken && !field.value) field.value = question;
}

export async function askVisitor(question, topics, spoken, signal) {
  const lang = /[ぁ-ヿ]/.test(question) ? 'ja' : /[一-鿿]/.test(question) ? 'zh' : /[a-z]/i.test(question) ? 'en' : ui;
  const language = spoken || lang;
  const limit = AbortSignal.any([signal, AbortSignal.timeout(55000)]);
  const input = { question, language, voice: !!spoken, context: cursor.test(topics[1]) ? topics[1] : '' };
  if (!room) await connect(limit);
  let response = await fetch(base + 'chat', options(room, input, limit));
  if (response.status === 410) {
    // Old contexts cannot be attached to a new conversation.
    limit.throwIfAborted();
    resetConversation();
    await connect(limit);
    input.context = '';
    response = await fetch(base + 'chat', options(room, input, limit));
    info.textContent = expired[ui] + ' ' + notice[ui];
  } else info.textContent = notice[ui];
  if (!response.ok) throw new Error(String(response.status));
  const data = await response.json();
  if (typeof data.context !== 'string' || !cursor.test(data.context) || data.language !== language ||
      !Array.isArray(data.sources) || data.sources.length > 8 ||
      data.sources.some(s => !s || typeof s.id !== 'string' || typeof s.title !== 'string') ||
      typeof data.answer !== 'string' || !data.answer.trim() || data.answer.length > 650) throw new Error();
  return data;
}

export async function speech(context, signal) {
  if (!room || !cursor.test(context)) throw new Error();
  const timeout = AbortSignal.any([signal, AbortSignal.timeout(75000)]);
  const response = await fetch(base + 'speak', options(room, { context }, timeout));
  if (!response.ok) throw new Error();
  return response;
}
