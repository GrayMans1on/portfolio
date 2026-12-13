(() => {
  const cover = document.querySelector('.yesterday-art');
  const overlay = cover.querySelector('.character-roulette');
  const track = overlay.querySelector('.character-track');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const characters = JSON.parse(overlay.dataset.characters);
  let timer;
  let spin;
  let hovered = false;

  function stop() {
    clearTimeout(timer);
    spin?.cancel();
    spin = undefined;
    delete overlay.dataset.phase;
  }

  function runCycle() {
    if (!hovered || document.hidden || reducedMotion.matches) {
      return;
    }
    const pick = () => Math.floor(Math.random() * characters.length);
    const winner = pick();
    const landing = 17;
    const entries = Array.from({length: landing + 2}, pick);
    entries[landing] = winner;
    track.replaceChildren(...entries.map((character, index) => {
      const tile = document.createElement('span');
      const portrait = new Image();
      portrait.alt = '';
      portrait.src = characters[character];
      if (index === landing) {
        tile.className = 'roulette-winner';
      }
      tile.append(portrait);
      return tile;
    }));
    overlay.dataset.phase = 'spinning';
    spin = track.animate([
      {transform: 'translateX(0)'},
      {transform: `translateX(${(1 - landing) * 100 / 3}%)`}
    ], {duration: 2600, easing: 'cubic-bezier(.12,.67,.22,1)', fill: 'forwards'});
    timer = setTimeout(() => {
      overlay.dataset.phase = 'selected';
      timer = setTimeout(() => {
        overlay.dataset.phase = 'fading';
        timer = setTimeout(() => {
          stop();
          runCycle();
        }, 330);
      }, 1350);
    }, 2600);
  }

  const ready = Promise.all(characters.map((src) => {
    const portrait = new Image();
    portrait.src = src;
    return portrait.decode().catch(() => undefined);
  }));

  async function start() {
    await ready;
    if (!spin) {
      runCycle();
    }
  }

  cover.addEventListener('pointerenter', (event) => {
    if (event.pointerType === 'touch') {
      return;
    }
    hovered = true;
    start();
  });
  cover.addEventListener('pointerleave', () => {
    hovered = false;
    stop();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      stop();
    } else {
      start();
    }
  });
  reducedMotion.addEventListener('change', () => {
    stop();
    start();
  });
})();
