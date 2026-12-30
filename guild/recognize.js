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
const languages = ['zh', 'ja', 'en'];

// Pronunciation hints are scoped to the visitor's selected language.
const hints = {
  zh: '他在哪所大学毕业？他毕业于哪所大学？研究、论文、项目。',
  ja: 'こんにちは。おはようございます。日本語で話せますか？どこの大学を卒業しましたか？研究、論文、プロジェクト。',
};

async function transcribe(samples, language) {
  if (!languages.includes(language)) throw new Error('Select a supported language');
  const { input_features } = await model.processor(samples);
  const config = model.model.generation_config;
  const prompt = hints[language]
    ? model.tokenizer.encode('<|startofprev|> ' + hints[language], { add_special_tokens: false })
    : [];
  const prefix = [
    ...prompt,
    config.decoder_start_token_id,
    config.lang_to_id['<|' + language + '|>'],
    config.task_to_id.transcribe,
    config.no_timestamps_token_id,
  ];
  const result = await model.model.generate({
    inputs: input_features,
    decoder_input_ids: prefix,
    max_new_tokens: 100,
    return_timestamps: false,
  });
  // Only decode new tokens. The prompt must never appear in a visitor's turn.
  const text = model.tokenizer.decode(result[0].tolist().slice(prefix.length), { skip_special_tokens: true });
  return { text, language };
}

self.onmessage = async ({ data }) => {
  try {
    if (data.type === 'start') {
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
    const { text, language } = await transcribe(samples, data.language);
    self.postMessage({ type: 'text', text: text.trim().slice(0, 320), language });
  } catch {
    self.postMessage({ type: 'error' });
  }
};
