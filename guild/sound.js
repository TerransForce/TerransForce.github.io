const track = document.getElementById('score');
const button = document.querySelector('.music');
const status = document.getElementById('music-status');
track.volume = 0.4;
let hiddenPause = false;
function indicate(playing) {
  button.setAttribute('aria-pressed', String(playing));
  button.title = (playing ? 'Pause' : 'Play') + ' · Twilight at the Guild';
}
function play() {
  status.textContent = '';
  track.play().catch((error) => {
    if (error.name === 'AbortError') return;
    indicate(false);
    status.textContent = 'Music unavailable. Tap to retry.';
  });
}
button.addEventListener('click', () => {
  hiddenPause = false;
  if (track.paused) play();
  else track.pause();
});
track.addEventListener('playing', () => indicate(true));
track.addEventListener('pause', () => indicate(false));
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    hiddenPause = !track.paused;
    track.pause();
  } else if (hiddenPause) {
    hiddenPause = false;
    play();
  }
});
