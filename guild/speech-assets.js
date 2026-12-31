// Only public, immutable recognition assets belong in this cache. Bump the name
// when the bundled Whisper model or the ONNX runtime changes.
const root = new URL('./vendor/listen/', import.meta.url);
const cacheName = 'mia-whisper-base-q8-ort-v1';
const wasm = new URL('ort-wasm-simd-threaded.wasm', root).href;
const assets = new Set([
  wasm,
  ...['config.json', 'generation_config.json', 'preprocessor_config.json', 'tokenizer.json',
    'tokenizer_config.json', 'onnx/encoder_model_quantized.onnx', 'onnx/decoder_model_merged_quantized.onnx']
    .map(file => new URL('base/' + file, root).href),
]);

async function openCache() {
  try {
    return await caches.open(cacheName);
  } catch {
    // Storage can be disabled or full. Recognition still works in memory.
    return null;
  }
}

export async function hasSpeechFiles() {
  try {
    const cache = await openCache();
    if (!cache) return false;
    const urls = new Set((await cache.keys()).map(request => request.url));
    return [...assets].every(url => urls.has(url));
  } catch {
    return false;
  }
}

export async function loadSpeechFiles(env) {
  const cache = await openCache();
  const storage = {
    async match(url) {
      if (!cache || !assets.has(url)) return;
      try {
        const response = await cache.match(url);
        if (response?.status === 200) return response;
      } catch {
        // Fall through to the bundled same-origin file.
      }
    },
    async put(url, response) {
      if (!cache || !assets.has(url) || response.status !== 200) return;
      try {
        await cache.put(url, response);
      } catch {
        // A quota failure must not disable the microphone.
      }
    },
  };
  // Transformers.js caches the model, but ONNX Runtime loads its own WASM separately.
  env.useCustomCache = true;
  env.customCache = storage;
  const hit = await storage.match(wasm);
  const response = hit || await fetch(wasm, { mode: 'same-origin', credentials: 'omit' });
  if (response.status !== 200) throw new Error('Voice runtime unavailable');
  const bytes = await response.arrayBuffer();
  if (!hit) await storage.put(wasm, new Response(bytes, { headers: { 'Content-Type': 'application/wasm' } }));
  env.backends.onnx.wasm.wasmBinary = new Uint8Array(bytes);
}
