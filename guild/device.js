// The recognizer can outlive one mic session. It owns no microphone or audio stream.
export function makeDevice(progress) {
  let pending, worker, idleTimer;
  let ready = false;
  function finish(error, result) {
    if (error) {
      worker?.terminate();
      worker = null;
      ready = false;
    }
    if (!pending) return;
    clearTimeout(pending.timer);
    const { resolve, reject } = pending;
    pending = null;
    if (error) reject(new Error('Voice unavailable'));
    else resolve(result);
  }
  function close() {
    clearTimeout(idleTimer);
    finish(true);
  }
  window.addEventListener('pagehide', close);
  function run(message, transfer, timeout) {
    return new Promise((resolve, reject) => {
      if (pending || !worker) return reject(new Error());
      pending = { resolve, reject, timer: setTimeout(() => finish(true), timeout) };
      worker.postMessage(message, transfer);
    });
  }
  return {
    async ready() {
      clearTimeout(idleTimer);
      if (ready) return;
      const instance = new Worker(new URL('./recognize.js?v=6', import.meta.url), { type: 'module' });
      worker = instance;
      instance.onmessage = ({ data }) => {
        if (worker !== instance) return;
        if (data.type === 'progress') progress(data);
        else if (data.type === 'ready' || data.type === 'text') {
          ready = true;
          finish(false, data);
        } else finish(true);
      };
      instance.onerror = instance.onmessageerror = () => {
        if (worker === instance) close();
      };
      await run({ type: 'start' }, [], 180000);
    },
    get warm() {
      return ready;
    },
    hear(audio, language) {
      return run({ type: 'hear', audio, language }, [audio.buffer], 45000);
    },
    release() {
      // Cancel incomplete downloads/transcriptions immediately. Keep an idle engine
      // warm for a short break, then release its memory without deleting the cache.
      if (pending || !ready) close();
      else idleTimer = setTimeout(close, 5 * 60 * 1000);
    },
  };
}
