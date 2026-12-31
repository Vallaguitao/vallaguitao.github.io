// Site recordings: they play only while on screen, and one button pauses them.
(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData;
  const icon = '<svg class="pause" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 2h3.6v12H3zM9.4 2H13v12H9.4z"/></svg><svg class="play" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 1.8v12.4L14 8z"/></svg>';
  const narrow = matchMedia('(max-width: 700px)');

  const watch = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      target.shown = isIntersecting;
      update(target);
    }
  }, { threshold: 0.2 });

  function update(clip) {
    const video = clip.querySelector('video');
    const play = clip.shown && clip.wanted;
    if (play) video.play().catch(() => { /* the browser refused: the still picture stays */ });
    else video.pause();
    clip.classList.toggle('paused', !clip.wanted);
    clip.querySelector('button').setAttribute('aria-label', (clip.wanted ? 'Pause: ' : 'Play: ') + video.getAttribute('aria-label'));
  }

  for (const clip of document.querySelectorAll('.clip')) {
    const video = clip.querySelector('video');
    video.removeAttribute('controls');
    video.muted = true;
    // A phone gets the phone recording, so it needs the matching still.
    if (video.dataset.tall && narrow.matches) video.poster = video.dataset.tall;
    const button = document.createElement('button');
    button.type = 'button';
    button.innerHTML = icon;
    button.addEventListener('click', () => { clip.wanted = !clip.wanted; update(clip); });
    clip.append(button);
    clip.wanted = !calm;
    update(clip);
    watch.observe(clip);
  }
})();
