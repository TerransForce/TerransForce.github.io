import { browse } from './archive.js?v=12';

// Loudness of the three fixed greetings in 1/15 s bins, one hex digit
// per bin. Keeps mouth timing local to each recording, with no mic,
// AudioContext or second download just to play the welcome.
const greetings = {
  en: {
    text: 'Hi! Welcome to Kanghui Du’s homepage. I’m Mia. Would you like to hear his story, explore his work, or send him a letter?',
    file: 'mia-welcome.mp3',
    levels: '007ffffffdcd30000003ff1c63d2cf52aeea5ffd35fff7deca712000009ff789aafed710000096467fe23419c68541bfdc9850000172309ec37216fd300001b85eb475e9ffeed9200000',
    buttons: ['Play greeting', 'Stop greeting', 'Replay greeting', 'Retry greeting'],
  },
  zh: {
    text: browse('你好', [], 'zh').answer,
    file: 'mia-welcome-zh.mp3',
    levels: '000007fbacfd9dff64829c4d6c4fd983658f800001a547997dfd6000000000575ca9dfcdee4158c9bdd9b36734aca10000296aa8976e847239961000ac5a53663616655a51',
    buttons: ['播放问候', '停止播放', '再听一次', '重新播放'],
  },
  ja: {
    text: browse('こんにちは', [], 'ja').answer,
    file: 'mia-welcome-ja.mp3',
    levels: '08ca627ff80598af8afa738fa16ce9fb1f76f92005fff5bf8d686747ce5a72210001cfef15afff90595188dbff9dfddb4e1eb615af5210006f9fb6656ad3caf88b83445a528cfdb2',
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
      if (voice?.sound !== sound) return;
      const { levels } = greetings[lang];
      react('greeting', {
        get currentTime() { return sound.currentTime; },
        duration: sound.duration,
        level: () => parseInt(levels[Math.floor(sound.currentTime * 15)] || '0', 16) / 85,
      });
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
