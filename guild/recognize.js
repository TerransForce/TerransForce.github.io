// Run Whisper inside a dedicated worker. All downloads finish before the mic opens.
import { pipeline, env } from './vendor/listen/transformers.mjs';

const root = new URL('./vendor/listen/', import.meta.url);
env.allowLocalModels = true;
env.allowRemoteModels = false;
env.localModelPath = root.href;
env.useBrowserCache = false;
env.backends.onnx.wasm.wasmPaths = root.href;
env.backends.onnx.wasm.numThreads = 1;
env.backends.onnx.wasm.proxy = false;
let model;
let language;
const languages = { zh: 'chinese', en: 'english', ja: 'japanese' };

self.onmessage = async ({ data }) => {
  try {
    if (data.type === 'start' && Object.hasOwn(languages, data.language)) {
      language = languages[data.language];
      const loaded = new Map();
      model = await pipeline('automatic-speech-recognition', 'tiny', {
        device: 'wasm',
        dtype: 'q8',
        progress_callback(e) {
          if (e.status === 'progress' && e.loaded) {
            loaded.set(e.file, e.loaded);
            const bytes = [...loaded.values()].reduce((sum, n) => sum + n, 0);
            self.postMessage({ type: 'progress', mb: Math.floor(bytes / 1000000) });
          }
        },
      });
      self.postMessage({ type: 'ready' });
      return;
    }
    if (!model || data.type !== 'hear' || !(data.audio instanceof Int16Array) || data.audio.length > 336000)
      throw new Error();
    const samples = Float32Array.from(data.audio, (v) => v / 32768);
    const result = await model(samples, {
      language,
      task: 'transcribe',
      max_new_tokens: 100,
      return_timestamps: false,
    });
    const text = result.text.trim().slice(0, 320);
    self.postMessage({ type: 'text', text });
  } catch {
    self.postMessage({ type: 'error' });
  }
};
