import { browse } from './archive.js?v=8';

// The welcome button works without starting the speech recognizer.
const greetings = {
  en: {
    text: 'Hi! Welcome to Kanghui Du’s homepage. I’m Mia. Would you like to hear his story, explore his work, or send him a letter?',
    file: 'mia-welcome.mp3',
    buttons: ['Play greeting', 'Stop greeting', 'Replay greeting', 'Retry greeting'],
  },
  zh: {
    text: browse('你好', [], 'zh').answer,
    file: 'mia-welcome-zh.mp3',
    buttons: ['播放问候', '停止播放', '再听一次', '重新播放'],
  },
  ja: {
    text: browse('こんにちは', [], 'ja').answer,
    file: 'mia-welcome-ja.mp3',
    buttons: ['挨拶を聞く', '停止', 'もう一度聞く', '再試行'],
  },
};

export function connectGreeting(track, react, stopChat) {
  const button = document.getElementById('voice-greeting');
  const speech = document.getElementById('speech');
  const menu = document.getElementById('voice-language');
  let lang = 'en';
  let voice;
  function show() {
    speech.lang = button.lang = lang;
    speech.textContent = greetings[lang].text;
    button.textContent = greetings[lang].buttons[0];
  }
  function stop() {
    if (!voice) return;
    voice.sound.pause();
    track.volume = voice.volume;
    voice = null;
    button.setAttribute('aria-pressed', 'false');
    button.textContent = greetings[lang].buttons[2];
    react('idle');
  }
  menu.addEventListener('change', () => {
    stop();
    lang = menu.querySelector('input:checked').value;
    show();
  });
  button.onclick = () => {
    if (voice) return stop();
    stopChat();
    const sound = new Audio(greetings[lang].file);
    voice = { sound, volume: track.volume };
    track.volume *= 0.18;
    button.setAttribute('aria-pressed', 'true');
    button.textContent = greetings[lang].buttons[1];
    sound.onplaying = () => {
      if (voice?.sound === sound) react('greeting', sound);
    };
    sound.onended = () => {
      if (voice?.sound === sound) stop();
    };
    sound.play().catch(() => {
      if (voice?.sound !== sound) return;
      stop();
      button.textContent = greetings[lang].buttons[3];
    });
  };
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
  });
  window.addEventListener('pagehide', stop);
  document.addEventListener('mediaopen', stop);
  return { show, stop };
}
