import { voiceLines } from './archive.js?v=6';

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
export function makeDevice(language, progress) {
  if (!['zh', 'ja', 'en'].includes(language)) throw new Error();
  const worker = new Worker(new URL('./recognize.js?v=1', import.meta.url), { type: 'module' });
  const download = new AbortController();
  let pending,
    decode,
    closed = false;
  function finish(error, text) {
    if (!pending) return;
    clearTimeout(pending.timer);
    const { resolve, reject } = pending;
    pending = null;
    if (error) reject(new Error('Voice unavailable'));
    else resolve(text);
  }
  worker.onmessage = ({ data }) => {
    if (closed) return;
    if (data.type === 'progress') progress(data.mb);
    else if (data.type === 'ready' || data.type === 'text') finish(false, data.text);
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
  return {
    async ready() {
      const [pack] = await Promise.all([
        fetch(new URL('./replies/' + language + '.bin?v=1', import.meta.url), {
          credentials: 'omit',
          mode: 'same-origin',
          signal: download.signal,
        }).then((r) => {
          if (!r.ok) throw new Error();
          return r.arrayBuffer();
        }),
        run({ type: 'start', language }, [], 180000),
      ]);
      decode = unpack(pack, language);
    },
    hear(audio) {
      return run({ type: 'hear', audio }, [audio.buffer], 45000);
    },
    speak(text, ctx) {
      return decode(text, ctx);
    },
    close() {
      closed = true;
      finish(true);
      download.abort();
      worker.terminate();
      decode = null;
    },
  };
}
