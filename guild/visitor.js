import { browse } from './archive.js?v=12';

// The only endpoint comes from the site's CSP-protected HTML, never the URL or chat.
function configuredEndpoint() {
  const url = document.querySelector('meta[name="mia-endpoint"]')?.content;
  if (!url) return '';
  if (location.origin === 'http://127.0.0.1:8788' &&
      ['http://127.0.0.1:8787/api/mia/chat', 'http://127.0.0.1:8789/api/mia/chat'].includes(url)) return url;
  if (!['https://terransforce.github.io', 'http://127.0.0.1:8788'].includes(location.origin)) return '';
  return /^https:\/\/mia-academic-desk\.[a-z0-9-]+\.workers\.dev\/api\/mia\/chat$/.test(url) ? url : '';
}

const endpoint = configuredEndpoint();
const cursor = /^[A-Za-z0-9_-]{24}$/;
const notice = {
  en: ['Mia sends questions and transcripts to the server. Mic audio stays here.',
       'Basic answers only.'],
  zh: ['向服务器发送提问文字，麦克风录音留在本机。', '暂时仅提供基础问答。'],
  ja: ['質問と文字起こしを送信します。録音は端末内で処理します。', '基本的な質問にのみ対応中です。'],
};
let info;
export function describeConnection(element) {
  if (!endpoint || !element) return;
  info = element;
  info.dataset.online = '';
  info.lang = /^zh/i.test(navigator.language) ? 'zh' : /^ja/i.test(navigator.language) ? 'ja' : 'en';
  info.textContent = disclosure();
}

function disclosure() {
  if (!endpoint.startsWith('https://')) return notice[info.lang][0];
  return {
    en: 'Questions and transcripts pass through Cloudflare. Mic audio stays on your device.',
    zh: '提问文字经 Cloudflare 中转，麦克风录音留在本机。',
    ja: '質問と文字起こしは Cloudflare 経由で送信します。録音は端末内で処理します。',
  }[info.lang];
}

function valid(data, language, voice) {
  return data && typeof data.answer === 'string' && data.answer.length > 0 && data.answer.length <= 700 &&
    data.language === language && typeof data.context === 'string' && cursor.test(data.context) &&
    Array.isArray(data.sources) && data.sources.length >= 1 && data.sources.length <= 2 &&
    data.sources.every((s) => s && typeof s.id === 'string' && typeof s.title === 'string') &&
    (!voice || (typeof data.audio === 'string' && data.audio.length < 680000 && /^SUQz[A-Za-z0-9+/]+=*$/.test(data.audio)));
}

export async function askVisitor(question, topics, spoken, signal) {
  const language = spoken || (/[ぁ-ヿ]/.test(question) ? 'ja' : /[一-鿿]/.test(question) ? 'zh' : 'en');
  const local = browse(question, topics, language);
  const prior = cursor.test(topics[1]) ? topics[1] : '';
  if (!endpoint || signal.aborted || local.blocked || local.navigation || local.media ||
      (local.story && !prior) || local.sources[0]?.id === 'greeting' ||
      /@|https?:\/\/|(?:[\d +-]){10,}/i.test(question)) return local;
  const controller = new AbortController();
  const abort = () => controller.abort();
  const timer = setTimeout(abort, 24000);
  signal.addEventListener('abort', abort, { once: true });
  try {
    const response = await fetch(endpoint, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question, language, voice: Boolean(spoken), context: prior || topics[0] || '' }),
      credentials: 'omit', cache: 'no-store', referrerPolicy: 'no-referrer',
      redirect: 'error', signal: controller.signal,
    });
    if (!response.ok) throw new Error('Unavailable');
    const data = await response.json();
    if (info && !signal.aborted) info.textContent = disclosure();
    return valid(data, language, spoken) ? data : local;
  } catch {
    if (info && !signal.aborted) info.textContent = notice[info.lang][1] + ' ' + disclosure();
    return local;
  } finally {
    clearTimeout(timer);
    signal.removeEventListener('abort', abort);
  }
}
