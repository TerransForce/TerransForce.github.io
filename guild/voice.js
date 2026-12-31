import { speech } from './visitor.js?v=2';
import { makeDevice } from './device.js?v=9';
import { hasSpeechFiles } from './speech-assets.js?v=1';
const rate = 16000;
const sampleCount = 512;
function rms(samples) {
  let sum = 0;
  for (const n of samples) sum += n * n;
  return Math.sqrt(sum / samples.length);
}

// Keep the start of soft consonants. Require multiple voiced frames to ignore clicks.
export function utterance() {
  const blocks = [];
  let lead = 0,
    floor = 0.004,
    voiced = 0,
    quiet = 0,
    started = false;
  return {
    add(block) {
      const level = rms(block);
      blocks.push(block);
      const loud = level > Math.max(0.009, Math.min(0.045, floor * 2.6));
      if (!started) {
        if (blocks.length > 10) blocks.shift();
        if (!loud) floor = 0.93 * floor + 0.07 * level;
        voiced = loud ? voiced + 1 : Math.max(0, voiced - 1);
        if (voiced >= 3) {
          started = true;
          // Normalize the short lead-in for the speech recognizer.
          lead = Math.max(0, 8 - blocks.length);
          while (blocks.length > 8) blocks.shift();
        }
      } else {
        quiet = loud ? 0 : quiet + 1;
      }
      return { started, ready: started && (quiet >= 31 || blocks.length * sampleCount >= 20 * rate) };
    },
    pcm() {
      if (!started) return;
      const data = new Int16Array(sampleCount * (blocks.length + lead));
      let i = lead * sampleCount;
      for (const block of blocks)
        for (const f of block) data[i++] = Math.round(32767 * Math.min(1, Math.max(-1, f)));
      return data;
    },
  };
}

async function playReply(response, ctx, playback, begin, ended) {
  if (
    response.headers.get('X-Mia-Voice') !== '2' ||
    response.headers.get('X-Mia-Audio') !== 'pcm16-24000-mono'
  ) {
    throw new Error('Local voice unavailable');
  }
  const reader = response.body.getReader();
  const pending = new Set();
  const sampleRate = 24000;
  let carry,
    started = false,
    complete = false,
    next = 0;
  const check = () => {
    if (complete && !pending.size && !playback.stopped) ended();
  };
  playback.stop = () => {
    playback.stopped = true;
    reader.cancel().catch(() => {});
    for (const part of pending) {
      part.onended = null;
      part.stop();
    }
    pending.clear();
  };
  const cue = {
    level() {
      const now = ctx.currentTime;
      for (const part of pending) {
        const pos = now - part.when;
        if (pos < 0) break;
        const samples = part.buffer.getChannelData(0);
        const i = Math.floor(pos * 12) * (sampleRate / 12);
        if (i < samples.length) return rms(samples.subarray(i, i + sampleRate / 12));
      }
      return 0;
    },
  };
  while (!playback.stopped) {
    const { value, done } = await reader.read();
    if (playback.stopped) return;
    if (done) break;
    let bytes = value;
    if (carry !== undefined) {
      bytes = new Uint8Array(value.length + 1);
      bytes[0] = carry;
      bytes.set(value, 1);
      carry = undefined;
    }
    if (bytes.length % 2) carry = bytes.at(-1);
    const frames = Math.floor(bytes.length / 2);
    if (!frames) continue;
    const block = ctx.createBuffer(1, frames, sampleRate);
    const samples = block.getChannelData(0);
    const data = new DataView(bytes.buffer, bytes.byteOffset);
    for (let i = 0; i < frames; i++) samples[i] = data.getInt16(i * 2, true) / 32768;
    const part = ctx.createBufferSource();
    part.buffer = block;
    part.connect(ctx.destination);
    part.when = Math.max(next, ctx.currentTime + (started ? 0.015 : 0.18));
    part.onended = () => {
      pending.delete(part);
      check();
    };
    pending.add(part);
    part.start(part.when);
    next = part.when + frames / sampleRate;
    if (!started) {
      started = true;
      begin(cue);
    }
  }
  if (playback.stopped) return;
  if (!started || carry !== undefined) throw new Error('Incomplete audio');
  complete = true;
  check();
}

export function makeVoice({ ask, react, track, stopGreeting }) {
  const panel = document.getElementById('voice-panel');
  const toggle = document.getElementById('voice-toggle');
  const language = document.getElementById('voice-language');
  const action = document.getElementById('voice-action');
  const state = document.getElementById('voice-state');
  const label = toggle.querySelector('span');
  if (!window.AudioContext) return;
  const canTalk = Boolean(navigator.mediaDevices?.getUserMedia && window.AudioWorkletNode);
  if (!canTalk || !window.Worker || !window.WebAssembly) return;
  panel.hidden = false;
  let session, selected;
  const ui = /^zh/i.test(navigator.language) ? 'zh' : /^ja/i.test(navigator.language) ? 'ja' : 'en';
  const choose = {
    zh: '请先选择语音对话的语言',
    ja: '音声で使う言語を選んでください',
    en: 'Choose a language for voice chat',
  };
  const words = {
    zh: [
      '语音对话',
      '结束对话',
      '本机识别 · 首次约 92 MB',
      '加载语音…',
      '请允许使用麦克风',
      '请用中文说话，说完稍停',
      '正在听…',
      '说完了',
      '正在识别…',
      '没听清，请用中文再说一次',
      '米娅正在说话',
      '打断',
      '准备听下一句…',
      '长时间未说话，麦克风已关闭',
      '麦克风已断开',
      '没有麦克风权限，仍可打字',
      '无法开启语音，仍可打字',
      '语音暂时无法使用，仍可打字',
    ],
    en: [
      'Voice chat',
      'End chat',
      'Speech recognition · 92 MB on first use',
      'Loading voice…',
      'Please allow microphone access',
      'Speak in English, then pause',
      'Listening…',
      'Done',
      'Recognizing…',
      'Please say that again in English',
      'Mia is speaking',
      'Interrupt',
      'Your turn…',
      'Mic off due to inactivity',
      'Microphone disconnected',
      'Microphone blocked. You can type.',
      'Voice unavailable. You can type.',
      'Voice interrupted. You can type.',
    ],
    ja: [
      '音声で話す',
      '終了',
      '端末内で音声認識 · 初回約92 MB',
      '音声を準備中…',
      'マイクを許可してください',
      '日本語で話しかけてください',
      '聞いています…',
      '完了',
      '認識中…',
      '聞き取れませんでした。もう一度お願いします',
      'ミアがお話ししています',
      '中断',
      '次のお話をどうぞ',
      '無音のためマイクを停止しました',
      'マイクの接続が切れました',
      'マイクが許可されていません。文字でどうぞ',
      '音声は利用できません。文字でどうぞ',
      '音声が途切れました。文字でどうぞ',
    ],
  };
  // Only an explicit choice can enable the mic. The browser locale is for
  // the initial instructions and never selects a language for recognition.
  for (const option of language.elements) option.checked = false;
  let labels;
  let cached = false;
  const stored = {
    zh: ['语音识别已就绪', '正在从本机加载语音识别…', '识别文件已缓存'],
    en: ['Speech recognition ready', 'Loading saved voice files…', 'Voice files cached'],
    ja: ['音声認識の準備完了', '保存した音声ファイルを読み込み中…', '音声ファイル保存済み'],
  };
  const device = makeDevice(({ mb, cached: local }) => {
    if (session && !session.ready) update(local ? stored[selected][1] : labels[3] + ' ' + mb + ' MB');
  });
  function idleLabel() {
    if (!selected) return choose[ui];
    if (device.warm) return stored[selected][0];
    return cached ? stored[selected][2] : labels[2];
  }
  function setLanguage() {
    selected = language.querySelector('input:checked')?.value;
    const locale = selected || ui;
    labels = words[locale];
    panel.lang = locale;
    label.textContent = labels[session ? 1 : 0];
    toggle.disabled = !selected;
    language.setAttribute(
      'aria-label',
      { en: 'Voice language', zh: '对话语言', ja: '音声言語' }[locale],
    );
    if (!session) update(idleLabel());
    else if (session.clip) {
      session.clip = utterance();
      update(labels[5]);
    }
  }
  language.onchange = setLanguage;
  setLanguage();
  hasSpeechFiles().then((saved) => {
    cached = saved;
    if (!session && selected && state.textContent === labels[2]) update(idleLabel());
  });
  function update(message, button = '') {
    state.textContent = message;
    action.hidden = !button;
    action.textContent = button;
  }
  function stop(message) {
    const s = session;
    if (!s) return;
    session = null;
    clearTimeout(s.timer);
    s.request?.abort();
    device.release();
    s.mic?.getTracks().forEach((t) => t.stop());
    s.input?.disconnect();
    if (s.capture) {
      s.capture.port.onmessage = null;
      s.capture.disconnect();
    }
    s.sound?.stop?.();
    s.ctx?.close().catch(() => {});
    track.volume = s.volume;
    // Stopping the microphone must not abort a submitted question or discard typed turns.
    react('idle');
    language.disabled = toggle.disabled = false;
    toggle.setAttribute('aria-pressed', 'false');
    label.textContent = labels[0];
    update(message || idleLabel());
  }
  function listen(s, message = labels[5]) {
    if (session !== s) return;
    react('idle');
    s.clip = utterance();
    s.started = false;
    language.disabled = false;
    s.mic.getAudioTracks()[0].enabled = true;
    update(message);
    s.timer = setTimeout(() => stop(labels[13]), 60000);
  }
  function finish(s) {
    if (session !== s || !s.sound) return;
    s.sound = null;
    react('idle');
    update(labels[12]);
    s.timer = setTimeout(() => listen(s), 320);
  }
  async function send(s) {
    const pcm = s.clip?.pcm();
    if (!pcm) return;
    clearTimeout(s.timer);
    s.clip = null;
    s.mic.getAudioTracks()[0].enabled = false;
    update(labels[8]);
    react('thinking');
    try {
      const spoken = s.spoken;
      const { text } = await device.hear(pcm, spoken);
      if (session !== s) return;
      if (!text) return listen(s, labels[9]);
      update({ zh: '米娅正在想…', en: 'Mia is thinking…', ja: 'ミアが考えています…' }[spoken]);
      const request = (s.request = new AbortController());
      const response = await ask(text, spoken, (context) => {
        if (session !== s) return;
        return speech(context, request.signal);
      });
      if (session !== s) return;
      if (!response) return stop();
      const playback = (s.sound = { stop() {} });
      await playReply(
        response,
        s.ctx,
        playback,
        (cue) => {
          react('voice', cue);
          update(labels[10], labels[11]);
        },
        () => finish(s),
      );
    } catch {
      if (session === s) stop(labels[17]);
    }
  }
  async function start() {
    if (!selected) return;
    stopGreeting();
    const s = (session = { volume: track.volume });
    track.volume *= 0.08;
    toggle.setAttribute('aria-pressed', 'true');
    label.textContent = labels[1];
    language.disabled = true;
    update(device.warm ? stored[selected][0] : cached ? stored[selected][1] : labels[3]);
    try {
      const ctx = (s.ctx = new AudioContext({ sampleRate: rate }));
      await ctx.resume();
      await ctx.audioWorklet.addModule(new URL('./voice-input.js?v=1', import.meta.url));
      if (session !== s) return;
      const timeout = setTimeout(() => {
        if (session === s && !s.ready) stop(labels[16]);
      }, 180000);
      try {
        await device.ready();
      } finally {
        clearTimeout(timeout);
      }
      if (session !== s) return;
      s.ready = true;
      hasSpeechFiles().then(saved => { cached = saved; });
      update(labels[4]);
      const mic = await navigator.mediaDevices.getUserMedia({
        audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true },
      });
      if (session !== s) {
        mic.getTracks().forEach((t) => t.stop());
        return;
      }
      s.mic = mic;
      mic.getAudioTracks()[0].onended = () => {
        if (session === s) stop(labels[14]);
      };
      s.input = ctx.createMediaStreamSource(mic);
      s.capture = new AudioWorkletNode(ctx, 'mia-input');
      s.capture.port.onmessage = ({ data }) => {
        if (session !== s || !s.clip) return;
        const { started, ready } = s.clip.add(data);
        if (started && !s.started) {
          clearTimeout(s.timer);
          s.started = true;
          s.spoken = selected;
          language.disabled = true;
          update(labels[6], labels[7]);
        }
        if (ready) send(s);
      };
      s.input.connect(s.capture);
      s.capture.connect(ctx.destination);
      listen(s);
    } catch (error) {
      if (session === s) stop(error.name === 'NotAllowedError' ? labels[15] : labels[16]);
    }
  }
  action.onclick = () => {
    const s = session;
    if (s?.sound) {
      s.sound.stop();
      finish(s);
    } else if (s?.clip) send(s);
  };
  toggle.onclick = () => (session ? stop() : start());
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
  });
  window.addEventListener('pagehide', () => stop());
  document.addEventListener('mediaopen', () => stop());
  return { stop };
}
