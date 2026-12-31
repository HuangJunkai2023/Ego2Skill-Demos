(() => {
  const film = document.getElementById('cup-film');
  const steps = [...document.querySelectorAll('.cup-steps button')];
  function sync() {
    const active = steps.filter(b => +b.dataset.second <= film.currentTime + 0.001).pop();
    for (const b of steps) {
      if (b === active) b.setAttribute('aria-current','step');
      else b.removeAttribute('aria-current');
    }
  }
  for (const b of steps) b.addEventListener('click', () => {
    film.currentTime = Number(b.dataset.second);
    film.play().catch(() => film.focus());
    sync();
  });
  film.addEventListener('timeupdate',sync);
  sync();
})();
