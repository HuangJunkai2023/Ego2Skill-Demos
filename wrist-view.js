(() => {
  const root = document.getElementById('wrist-view');
  if (!root) return;
  const find = selector => root.querySelector(selector);
  const scene = find('#wv-scene');
  const pairs = [...scene.querySelectorAll('.wv-pair')];
  const copy = [...scene.querySelectorAll('.wv-outcome > div')];
  const imgs = [...scene.querySelectorAll('img')].map(el => [el, el.alt]);
  const choices = [...root.querySelectorAll('.wv-picker button')];
  const video = find('video');
  const watch = find('.wv-watch');
  const zoom = find('.wv-zoom');
  const stills = find('.wv-stills');
  const failure = find('.wv-failure');
  let selected = 0;
  let request = 0;
  let message = '';

  function language() {
    const zh = document.documentElement.lang.startsWith('zh');
    const time = pairs[selected].dataset.start;
    const close = scene.classList.contains('wv-magnify');
    watch.querySelector('span').textContent = zh ? '从 ' + time + ' 秒播放' : 'Play from ' + time + ' s';
    zoom.querySelector('span').textContent = close ? (zh ? '查看全图' : 'Zoom out') : (zh ? '局部放大' : 'Zoom in');
    for (const [image, en] of imgs) image.alt = zh ? image.dataset.altZh : en;
    failure.hidden = !message;
    if (message === 'video') {
      failure.textContent = zh ? '录像未能播放。请再点一次播放，或返回画面对比。' :
        'Playback failed. Try playing again or return to the still frames.';
    } else if (message === 'image') {
      failure.textContent = zh ? '一张图片未能加载。请刷新页面，或播放对应的录像。' :
        'An image failed to load. Refresh the page or play the recording.';
    }
  }

  function frames(index) {
    request++;
    video.pause();
    video.hidden = true;
    stills.hidden = true;
    zoom.hidden = false;
    selected = index;
    const pair = pairs[index];
    for (let i = 0; i < choices.length; i++) {
      choices[i].setAttribute('aria-pressed', String(i === index));
      pairs[i].hidden = copy[i].hidden = i !== index;
    }
    message = [...pair.querySelectorAll('img')].some(img => img.complete && !img.naturalWidth) ? 'image' : '';
    language();
  }

  function play(time) {
    const pair = pairs[selected];
    const id = ++request;
    const src = 'media/' + pair.dataset.clip;
    message = '';
    pair.hidden = true;
    zoom.hidden = true;
    stills.hidden = false;
    video.hidden = false;
    if (video.getAttribute('src') !== src + '.mp4' || video.error) {
      video.poster = src + '.jpg';
      video.src = src + '.mp4';
    }
    video.setAttribute('aria-labelledby', copy[selected].querySelector('h3').id);
    video.currentTime = time;
    language();
    video.play().catch(err => {
      if (id !== request || err.name === 'AbortError') return;
      message = 'video';
      language();
    });
  }

  choices.forEach((button, index) => button.addEventListener('click', () => frames(index)));
  zoom.addEventListener('click', () => {
    zoom.setAttribute('aria-pressed', String(scene.classList.toggle('wv-magnify')));
    language();
  });
  watch.addEventListener('click', () => play(Number(pairs[selected].dataset.start)));
  find('.wv-full').addEventListener('click', () => play(0));
  stills.addEventListener('click', () => {
    frames(selected);
    zoom.focus({preventScroll: true});
  });
  video.addEventListener('error', () => {
    if (!video.hidden) {
      message = 'video';
      language();
    }
  });
  for (const [img] of imgs) img.addEventListener('error', () => {
    if (!pairs[selected].hidden && pairs[selected].contains(img)) {
      message = 'image';
      language();
    }
  });
  document.addEventListener('showcase-language', language);
  frames(0);
  find('.wv-picker').hidden = find('.wv-actions').hidden = false;
})();
