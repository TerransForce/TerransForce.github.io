// Run Whisper inside a dedicated worker. Only the transcript can leave this device.
import { pipeline, env } from './vendor/listen/transformers.mjs';
import { chineseTranscript } from './chinese.js?v=1';
import { japaneseTranscript } from './japanese.js?v=1';
import { hasSpeechFiles, loadSpeechFiles } from './speech-assets.js?v=1';

const root = new URL('./vendor/listen/', import.meta.url);
env.allowLocalModels = true;
env.allowRemoteModels = false;
env.localModelPath = root.href;
env.useBrowserCache = false;
env.backends.onnx.wasm.wasmPaths = root.href;
env.backends.onnx.wasm.numThreads = 1;
env.backends.onnx.wasm.proxy = false;
let model;
const languages = ['zh', 'ja', 'en'];

// Pronunciation hints are scoped to the visitor's selected language.
const hints = {
  zh: '杜康晖在哪所大学毕业？他毕业于哪所大学？研究、论文、项目。',
  ja: 'こんにちは。ミアさん、きょうはなにをしていますか？日本語でおはなししましょう。',
};

async function decode(features, language, hint) {
  const config = model.model.generation_config;
  const prompt = hint
    ? model.tokenizer.encode('<|startofprev|> ' + hint, { add_special_tokens: false })
    : [];
  const prefix = [
    ...prompt,
    config.decoder_start_token_id,
    config.lang_to_id['<|' + language + '|>'],
    config.task_to_id.transcribe,
    config.no_timestamps_token_id,
  ];
  const result = await model.model.generate({
    inputs: features,
    decoder_input_ids: prefix,
    max_new_tokens: 100,
    return_timestamps: false,
  });
  // Only decode new tokens. The prompt must never appear in a visitor's turn.
  return model.tokenizer.decode(result[0].tolist().slice(prefix.length), { skip_special_tokens: true }).trim();
}

async function transcribe(samples, language) {
  if (!languages.includes(language)) throw new Error('Select a supported language');
  const { input_features } = await model.processor(samples);
  const first = await decode(input_features, language, hints[language]);
  if (language === 'zh') return { text: chineseTranscript(first), language };
  // Retry suspicious results once without the conversation prompt. Both
  // passes use the same recording and the same explicit Japanese token.
  const text = language === 'ja'
    ? await japaneseTranscript(first, () => decode(input_features, language))
    : first;
  return { text, language };
}

self.onmessage = async ({ data }) => {
  try {
    if (data.type === 'start') {
      const load = async () => {
        const cached = await hasSpeechFiles();
        if (cached) self.postMessage({ type: 'progress', cached: true });
        await loadSpeechFiles(env);
        const loaded = new Map();
        model = await pipeline('automatic-speech-recognition', 'base', {
          device: 'wasm',
          dtype: 'q8',
          progress_callback(e) {
            if (!cached && e.status === 'progress' && e.loaded) {
              loaded.set(e.file, e.loaded);
              const bytes = [...loaded.values()].reduce((sum, n) => sum + n, 0);
              self.postMessage({ type: 'progress', mb: Math.floor(bytes / 1000000) });
            }
          },
        });
        env.backends.onnx.wasm.wasmBinary = undefined;
      };
      // Two new tabs should not race to fetch the same model.
      if (navigator.locks?.request) await navigator.locks.request('mia-whisper-load', load);
      else await load();
      self.postMessage({ type: 'ready' });
      return;
    }
    if (!model || data.type !== 'hear' || !(data.audio instanceof Int16Array) || data.audio.length > 336000)
      throw new Error();
    const samples = Float32Array.from(data.audio, (v) => v / 32768);
    const { text, language } = await transcribe(samples, data.language);
    self.postMessage({ type: 'text', text: text.trim().slice(0, 320), language });
  } catch {
    self.postMessage({ type: 'error' });
  }
};
