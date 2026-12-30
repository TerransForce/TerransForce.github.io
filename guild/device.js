import { voiceLines } from './archive.js?v=7';

const languages = ['zh', 'ja', 'en'];

// A single file per language prevents the host from seeing the topic of a reply.
export function unpack(bytes, lang) {
  const lines = voiceLines(lang);
  const view = new DataView(bytes);
  if (view.getUint32(0, true) !== lines.length) throw new Error('Audio version mismatch');
  let start = (lines.length + 1) * 4;
  const entries = new Map();
  for (const [i, text] of lines.entries()) {
    const end = start + view.getUint32(4 + i * 4, true);
    if (end <= start || end > bytes.byteLength) throw new Error('Invalid audio');
    entries.set(text, [start, end]);
    start = end;
  }
  if (start !== bytes.byteLength) throw new Error('Unexpected data');
  return async (text, ctx) => {
    const entry = entries.get(text);
    if (!entry) throw new Error('Unknown line');
    return ctx.decodeAudioData(bytes.slice(...entry));
  };
}
export function makeDevice(progress) {
  const worker = new Worker(new URL('./recognize.js?v=2', import.meta.url), { type: 'module' });
  const download = new AbortController();
  const voices = new Map();
  let pending, closed = false;
  function finish(error, result) {
    if (!pending) return;
    clearTimeout(pending.timer);
    const { resolve, reject } = pending;
    pending = null;
    if (error) reject(new Error('Voice unavailable'));
    else resolve(result);
  }
  worker.onmessage = ({ data }) => {
    if (closed) return;
    if (data.type === 'progress') progress(data.mb);
    else if (data.type === 'ready' || data.type === 'text') finish(false, data);
    else finish(true);
  };
  worker.onerror = worker.onmessageerror = () => finish(true);
  function run(message, transfer, timeout) {
    return new Promise((resolve, reject) => {
      if (pending || closed) return reject(new Error());
      pending = { resolve, reject, timer: setTimeout(() => finish(true), timeout) };
      worker.postMessage(message, transfer);
    });
  }
  async function loadVoice(language) {
    const response = await fetch(new URL('./replies/' + language + '.bin?v=2', import.meta.url), {
      credentials: 'omit',
      mode: 'same-origin',
      signal: download.signal,
    });
    if (!response.ok) throw new Error();
    const decode = unpack(await response.arrayBuffer(), language);
    if (!closed) voices.set(language, decode);
  }
  return {
    async ready() {
      // Finish every download before microphone access. Changing languages
      // mid-conversation never triggers a request or a new model load.
      await Promise.all([run({ type: 'start' }, [], 180000), ...languages.map(loadVoice)]);
    },
    hear(audio, language) {
      return run({ type: 'hear', audio, language }, [audio.buffer], 45000);
    },
    speak(text, ctx, language) {
      return voices.get(language)(text, ctx);
    },
    close() {
      closed = true;
      finish(true);
      download.abort();
      worker.terminate();
      voices.clear();
    },
  };
}
