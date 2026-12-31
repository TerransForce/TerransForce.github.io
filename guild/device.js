export function makeDevice(progress) {
  const worker = new Worker(new URL('./recognize.js?v=5', import.meta.url), { type: 'module' });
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
  return {
    async ready() {
      await run({ type: 'start' }, [], 180000);
    },
    hear(audio, language) {
      return run({ type: 'hear', audio, language }, [audio.buffer], 45000);
    },
    close() {
      closed = true;
      finish(true);
      worker.terminate();
    },
  };
}
