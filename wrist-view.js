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

// Side-by-side excerpts from the same simulated layouts.
(() => {
  const root = document.getElementById('wrist-view');
  if (!root || !getComputedStyle(root).getPropertyValue('--wv-retakes')) return;
  const legacy = root.querySelector('#wv-scene');
  const toolbar = root.querySelector('.wv-toolbar');
  const title = root.querySelector('#wrist-title');
  const intro = root.querySelector('.wv-heading p');
  const originalTitle = ["Can you spot the yellow ball?", title.dataset.z];
  const originalIntro = ["Three selected retests on familiar layouts in simulation. These runs are separate from the new-layout results.", intro.dataset.z];
  const zh = () => document.documentElement.lang.startsWith('zh');
  const tx = words => words[zh() ? 1 : 0];
  const label = (node, words) => { node.textContent = tx(words); };
  const scores = [[[1501,100,100],[1642,30,100],[1644,60,100],[1646,100,100],[1704,20,30],[1708,100,100]],[[1591,60,100],[1643,35,60],[1645,60,100],[1646,100,100],[1701,100,100],[1702,60,35],[1703,60,35],[1704,60,100]]];
  const cuts = {"ball1704":[{"file":"ball-1704-retest","poster":26.3,"points":30,"start":19.5,"end":26.3},{"file":"ball-1704-followup","poster":29.95,"points":100,"start":19.5,"end":37.35}],"ball1644":[{"file":"ball-1644-earlier","poster":18.8,"points":60,"start":13.8,"end":19.15},{"file":"ball-1644-retest","poster":18.8,"points":100,"start":13.8,"end":25.2}],"ball1642":[{"file":"ball-1642-earlier","poster":13.3,"points":30,"start":11.25,"end":16.1},{"file":"ball-1642-retest","poster":45.45,"points":100,"start":40.3,"end":53.7}],"books1645":[{"file":"books-1645-earlier","poster":31.6,"points":60,"start":25.35,"end":35.35},{"file":"books-1645-retest","poster":31.6,"points":100,"start":25.35,"end":32.4}],"books1704":[{"file":"books-1704-earlier","poster":30.0,"points":60,"start":24.8,"end":35.15},{"file":"books-1704-retest","poster":30.0,"points":100,"start":24.8,"end":30.35}],"books1643":[{"file":"books-1643-earlier","poster":29.95,"points":35,"start":27.1,"end":29.95},{"file":"books-1643-retest","poster":30.4,"points":60,"start":27.1,"end":36.6}]};
  const titles = [
    ['Ball into bowl', '找球入碗'],
    ['Books upright', '抽书扶正'],
    ['Wrist close-ups', '腕部特写']
  ];
  const captions = [
    ['Earlier', '原版'], ['Retest', '复测']
  ];
  const rounds = [
    ['Retest', '复测'], ['Follow-up', '再测']
  ];
  const angles = [['Detail', '局部'], ['Table', '桌面'], ['Wrist', '腕部']];
  const stories = [
    [
      {
        id: 1644, name: ['The lift', '抬升'],
        head: ['The first grip slips. The second holds.', '原版抬球时脱手，复测时抓稳了。'],
        note: ['Look between the fingertips as the hand lifts. In the retest, the yellow ball stays in place all the way to the bowl.',
          '抬升时，留意指尖之间的黄球。复测中，小球一直留在指间，最后落进碗里。']
      },
      {
        id: 1642, name: ['A second look', '再看一眼'],
        head: ['A longer wait gives the hand room to reach.', '多等一会儿，黄球转到了够得着的位置。'],
        note: ['The hand stops early in the first run. In the retest, it looks again and picks up the ball. The highlights start at different times to show both decisions.',
          '原版停在转盘上方。复测时，机械手等了一会儿，换个角度看，再取球入碗。两个片段从不同时间开始，方便对比两次选择。']
      },
      {
        id: 1704, name: ['Follow-up', '单独再测'], separate: true,
        head: ['Two cups moved. Can the hand reach the ball?', '移开第二只杯子后，还能抓到黄球吗？'],
        note: ['The wrist view shows the ball next to a pink tube. The first retest stopped here. In a later run, the hand reached around the tube and delivered the ball. This extra run is excluded from the 14 comparisons.',
          '腕部视角里，黄球紧挨着粉色软管。左侧复测在这里停下，右侧再测绕过软管，把球送进了碗里。右侧这局单独展示，不计入 14 组统计。']
      }
    ],
    [
      {
        id: 1645, name: ['Right side', '右侧邻书'],
        head: ['The books stay upright until scoring.', '判分时，右侧两本书仍然站着。']
      },
      {
        id: 1704, name: ['Left side', '左侧邻书'],
        head: ['The same test, with the books leaning from the left.', '这一回，倾斜的厚书在左侧。']
      },
      {
        id: 1643, name: ['Thin book', '薄书'],
        head: ['The thin book falls in both runs.', '两次都送到了目标书，薄书却倒向不同方向。'],
        note: ['The target book reaches the table both times. The thin neighbor tips outward in the first run and falls back into the gap in the retest. Both miss full credit.',
          '原版把邻书推过了头。复测时，手指一松，薄书倒回空槽。虽然分数提高了，两次都没有完成整项任务。']
      }
    ]
  ];
  const caution = [
    'Both runs delivered the target book. The retest scored 100 just 0.55 s after the hand stopped, before it fully withdrew. Long-term stability without support is untested.',
    '两次都送到了目标书。复测在停手 0.55 秒后拿到满分，手还没有完全撤离。邻书能否长时间独立站稳仍待验证。'
  ];

  const make = (parent, tag, cls) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    parent.append(node);
    return node;
  };
  const control = (parent, cls, click) => {
    const el = make(parent, 'button', cls);
    el.type = 'button';
    el.addEventListener('click', click);
    return el;
  };
  const press = (buttons, idx) => buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(idx === i)));
  const menu = document.createElement('div');
  menu.className = 'wv-groups';
  menu.setAttribute('role', 'group');
  menu.setAttribute('aria-labelledby', 'wrist-title');
  const options = titles.map((text, i) => {
    const button = control(menu, '', () => { if (section !== i) switchGroup(i); });
    button.setAttribute('aria-controls', i === 2 ? 'wv-scene' : 'wv-compare');
    make(button, 'b');
    const counts = make(button, 'span');
    if (i < 2) {
      const totals = [1, 2].map(j => scores[i].filter(r => r[j] === 100).length);
      const n = scores[i].length;
      counts.textContent = totals[0] + '/' + n + ' → ' + totals[1] + '/' + n;
    }
    return button;
  });
  const board = document.createElement('div');
  board.id = 'wv-compare';
  toolbar.before(menu, board);
  board.innerHTML = `
    <div class="wv-row">
      <div class="wv-cases" role="group"></div>
      <div class="wv-lens" role="group"></div>
    </div>
    <div class="wv-sides"></div>
    <div class="wv-playback">
      <button type="button" class="wv-go">
        <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 3L21 12L5 21Z"/></svg>
        <span></span>
      </button>
      <input class="wv-range" type="range" min="0" step="0.05" value="0">
      <span class="wv-position" aria-hidden="true"></span>
      <button class="wv-jump" type="button"></button>
    </div>
    <p class="wv-alert" role="status" hidden></p>
    <div class="wv-story" aria-live="polite" aria-atomic="true"><h3></h3><p></p></div>
    <details class="wv-breakdown">
      <summary></summary>
      <p></p>
      <div class="wv-tables"></div>
    </details>`;
  const $ = selector => board.querySelector(selector);
  const cases = $('.wv-cases');
  const lens = $('.wv-lens');
  let manualCamera = false;
  const cameras = angles.map((text, i) => control(lens, '', () => {
    manualCamera = true;
    setLens(i);
  }));
  const pair = $('.wv-sides');
  const play = $('.wv-go');
  const toggle = $('.wv-jump');
  const slider = $('.wv-range');
  const warning = $('.wv-alert');
  const scoresPanel = $('.wv-tables');
  const scenario = [0, 0];
  let section = 0;
  let angle = 0;
  let panes = [];
  let highlights = true;
  let time = 0;
  let length = 0;
  let sequence = 0;
  let playing = false;
  let waiting = false;
  let frameRequest = 0;
  let clips;
  let error = '';
  const current = () => stories[section][scenario[section]];
  const sides = () => current().separate ? rounds : captions;
  const stamp = t => t.toFixed(2) + (zh() ? ' 秒' : ' s');
  const start = i => highlights ? clips[i].start : 0;
  const at = (i, elapsed) => Math.min(clips[i].end, start(i) + elapsed);
  const shown = () => section !== 2;
  function setLens(index) {
    angle = index;
    press(cameras, angle);
    pair.dataset.camera = ['detail', 'table', 'wrist'][angle];
    if (panes.length) paint();
  }
  function mode(short) {
    highlights = short;
    time = 0;
    length = Number(Math.max(...clips.map((clip, i) => clip.end - start(i))).toFixed(2));
    slider.max = length.toFixed(2);
  }
  function paint() {
    if (!shown()) return;
    const caption = waiting ? ['Loading…','加载中…'] : playing ? ['Pause both','同步暂停'] :
      time >= length ? ['Replay both','同步重播'] : time > 0 ? ['Resume','继续播放'] :
      highlights ? ['Play highlights','播放片段'] : ['Play both','同步播放'];
    label(play.querySelector('span'), caption);
    play.querySelector('path').setAttribute('d', playing ? 'M5 4H10V20H5ZM14 4H19V20H14Z' : 'M5 3L21 12L5 21Z');
    play.disabled = waiting;
    label(toggle, highlights ? ['From start','从头播放'] : ['Key moment','关键片段']);
    panes.forEach(({button},i) => button.setAttribute('aria-label',
      [tx(sides()[i]), current().id, tx(angles[angle]), tx(caption)].join(' · ')));
    warning.hidden = !error;
    if (error) {
      label(warning, error === 'poster'
        ? ['The still is unavailable. Play the recordings to compare the runs.', '封面未加载，可播放录像对比。']
        : ['Could not play both recordings. Press play to retry.', '录像未能同步播放。请再点一次播放重试。']);
    }
  }
  function clocks() {
    if (!shown()) return;
    slider.value = time.toFixed(2);
    slider.style.setProperty('--fraction', (time / length * 100).toFixed(1) + '%');
    slider.setAttribute('aria-valuetext', stamp(time) + ' / ' + stamp(length));
    $('.wv-position').textContent = time.toFixed(1) + ' / ' + length.toFixed(1) + (zh() ? ' 秒' : ' s');
    panes.forEach(({clock,video},i) => {
      const t = video.hidden ? clips[i].poster : at(i, time);
      const done = !video.hidden && t >= clips[i].end - .001;
      clock.textContent = (done ? tx(['Last frame · ', '末帧 · ']) : '') + stamp(t);
    });
  }
  function pause(snap = true) {
    const align = snap && playing && !error && shown();
    sequence++;
    cancelAnimationFrame(frameRequest);
    playing = waiting = false;
    panes.forEach(({video}, i) => {
      video.pause();
      // Static comparisons should use both frames at the displayed timeline position.
      if (align && video.readyState >= 1 && !video.error) video.currentTime = at(i,time);
    });
    paint();
  }
  function reset() {
    pause(false);
    panes.forEach(({video}) => {
      video.removeAttribute('src');
      video.load();
    });
    panes = [];
    pair.replaceChildren();
    error = '';
  }
  function fail() {
    error = 'video';
    pause();
    panes.forEach(p => {
      p.video.hidden = true;
      p.img.hidden = false;
    });
    time = 0;
    clocks();
  }
  function track() {
    if (!playing) return;
    const leader = clips[0].end - start(0) >= clips[1].end - start(1) ? 0 : 1;
    const master = panes[leader].video;
    if (!master.seeking) {
      time = Math.min(length, Math.max(0, master.currentTime - start(leader)));
      const i = 1-leader;
      const other = panes[i].video;
      const target = at(i,time);
      if (target >= clips[i].end) {
        if (!other.paused) other.pause();
        if (!other.seeking && Math.abs(other.currentTime - target) > .018) other.currentTime = target;
      } else if (Math.abs(other.currentTime - target) > .10) {
        // Stop both during a stall. A moving target can outrun a slow decoder.
        seek(time,true);
        return;
      }
    }
    clocks();
    if (time >= length - .004 || master.ended) {
      time = length;
      pause();
      clocks();
      return;
    }
    frameRequest = requestAnimationFrame(track);
  }
  async function seek(value, run) {
    pause(false);
    const job = sequence;
    time = Math.min(length, Math.max(value,0));
    error = '';
    waiting = run;
    paint();
    clocks();
    const currentPanes = panes;
    try {
      const active = currentPanes.map(({video,img,src},i) => {
        const target = at(i,time);
        if (!video.getAttribute('src') || video.error) {
          video.preload = 'auto';
          video.src = src + '.mp4';
          video.load();
        }
        if (!video.readyState || Math.abs(video.currentTime - target) > .005) video.currentTime = target;
        video.hidden = false;
        img.hidden = true;
        return {video,target,play:target < clips[i].end-.001};
      });
      if (run) {
        // Load only on demand, then start both views on the same animation frame.
        const deadline = performance.now()+30000;
        while (active.some(({video,target}) => video.readyState < 2 || video.seeking ||
                  Math.abs(video.currentTime-target) > .04)) {
          if (performance.now() > deadline) throw new Error('Video load timeout');
          await new Promise(resolve => requestAnimationFrame(resolve));
          if (job !== sequence) return;
        }
        await Promise.all(active.filter(x=>x.play).map(x=>x.video.play()));
      }
      if (job !== sequence) return;
      waiting = false;
      playing = run;
      paint();
      clocks();
      if (playing) track();
    } catch {
      if (job === sequence) fail();
    }
  }
  function switchPlay() {
    if (playing || waiting) pause();
    else seek(time >= length ? 0 : time, true);
  }
  play.addEventListener('click', switchPlay);
  toggle.addEventListener('click', () => { mode(!highlights); seek(0, true); });
  slider.addEventListener('input', () => seek(Number(slider.value), false));
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => {
      if (!entries[0].isIntersecting && (playing || waiting)) pause();
    }).observe(pair);
  }
  function select(idx) {
    reset();
    scenario[section] = idx;
    const id = current().id;
    clips = cuts[(section ? 'books' : 'ball') + id];
    if (!manualCamera) setLens(current().separate ? 2 : 0);
    mode(true);
    press([...cases.children], idx);
    pair.dataset.topic = section ? 'books' : 'ball';
    panes = clips.map((clip,i) => {
      const src = 'media/retakes/' + clip.file;
      const box = make(pair, 'figure');
      const cap = make(box, 'figcaption');
      const name = make(cap, 'b');
      const score = make(cap, 'strong');
      score.textContent = clip.points + ' / 100';
      const clock = make(cap, 'span');
      const button = control(box, 'wv-photo', switchPlay);
      const picture = make(button, 'span', 'wv-picture');
      const img = make(picture, 'img');
      img.loading = 'lazy';
      img.alt = '';
      img.addEventListener('error',() => {
        if (img.isConnected && !img.hidden) { error = 'poster'; paint(); }
      });
      img.src = src + '.jpg';
      const video = make(picture, 'video');
      video.muted = true;
      video.playsInline = true;
      video.preload = 'none';
      video.hidden = true;
      video.poster = img.src;
      video.setAttribute('aria-hidden','true');
      video.addEventListener('error',() => {
        if (video.isConnected && !video.hidden && video.error) fail();
      });
      const icon = make(button,'span','wv-icon');
      icon.setAttribute('aria-hidden','true');
      icon.append(play.querySelector('svg').cloneNode(true));
      return {video,img,button,name,clock,src};
    });
    localize();
  }
  function switchGroup(i) {
    if (panes.length) reset();
    legacy.querySelector('video').pause();
    section = i;
    press(options, i);
    board.hidden = !shown();
    toolbar.hidden = legacy.hidden = shown();
    cases.replaceChildren();
    if (shown()) {
      stories[i].forEach((story,idx) => {
        const b = control(cases, '', () => { if (scenario[section] !== idx) select(idx); });
        make(b, 'b').textContent = story.id;
        make(b, 'span');
      });
      select(scenario[i]);
    } else localize();
  }
  function charts() {
    scoresPanel.replaceChildren();
    scores.forEach((lines,i) => {
      const table = make(scoresPanel, 'table');
      const caption = make(table, 'caption');
      label(caption,titles[i]);
      const means = [1,2].map(j => (lines.reduce((s,line) => s + line[j], 0) / lines.length).toFixed(1));
      caption.append(' · ' + tx(['Mean ', '均分 ']) + means.join(' → '));
      const row = make(make(table, 'thead'), 'tr');
      for (const heading of [['Layout', '布局'], ...captions, ['Change', '变化']]) {
        const th = make(row, 'th');
        th.scope = 'col';
        label(th, heading);
      }
      const body = make(table, 'tbody');
      for (const [id,a,b] of lines) {
        const line = make(body, 'tr');
        const key = make(line, 'th');
        key.scope = 'row';
        key.textContent = id;
        for (const pts of [a,b]) {
          const td = make(line, 'td');
          const bar = make(td,'span');
          bar.style.setProperty('--score', pts + '%');
          bar.textContent = pts;
        }
        const delta = make(line,'td');
        delta.textContent = b > a ? '+' + (b - a) : b < a ? '−' + (a - b) : '0';
        if (b !== a) delta.className = b > a ? 'wv-gain' : 'wv-loss';
      }
    });
  }
  function localize() {
    label(title, shown() ? ['Find the ball. Keep the books upright.', '找出黄球，扶住邻书。'] : originalTitle);
    label(intro, shown() ?
      ['Completed tasks on 14 familiar layouts, tested offline without a live agent. Scores on new layouts are reported separately.',
        '两版在 14 个已知布局上离线复测，比较完整成功次数。复测不含实时智能体决策，不计入新布局成绩。'] : originalIntro);
    options.forEach((button,i) => label(button.querySelector('b'), titles[i]));
    label(options[2].querySelector('span'), ['3 views', '3 组画面']);
    if (!shown()) return;
    for (const [i, button] of [...cases.children].entries()) label(button.querySelector('span'), stories[section][i].name);
    cameras.forEach((button,i) => label(button,angles[i]));
    cases.setAttribute('aria-label',tx(['Choose a layout','选择布局']));
    lens.setAttribute('aria-label',tx(['Camera view', '选择机位']));
    slider.setAttribute('aria-label',tx(['Seek both recordings', '调整两段录像的播放进度']));
    panes.forEach(({name},i) => label(name,sides()[i]));
    label($('.wv-story h3'), current().head);
    label($('.wv-story p'), current().note || caution);
    if (current().id === 1645) {
      $('.wv-story p').append(tx([
        ' A later run on this layout scored 35/100, outside this comparison.',
        '同布局再测为 35 分，不计入两版对照。'
      ]));
    }
    label($('.wv-breakdown summary'), ['See all 14 paired scores', '查看全部 14 组同布局得分']);
    label($('.wv-breakdown p'), [
      'Both versions delivered the book in all eight layouts. Full successes rose from two to five, but scores fell by 25 points each on 1702 and 1703. The extra ball run on 1704 is excluded.',
      '两版都在 8 个布局中交付了目标书。完整成功从 2 局增至 5 局，布局 1702 和 1703 的得分各下降 25 分。找球布局 1704 的额外再测单独展示。'
    ]);
    paint();
    clocks();
    charts();
  }
  document.addEventListener('showcase-language',localize);
  setLens(0);
  const link = () => {
    const i = [...legacy.querySelectorAll('h3')].findIndex(el => '#' + el.id === location.hash);
    if (i >= 0) {
      switchGroup(2);
      toolbar.querySelectorAll('.wv-picker button')[i].click();
      root.scrollIntoView({block:'start'});
      return true;
    }
    return false;
  };
  if (!link()) switchGroup(0);
  window.addEventListener('hashchange',link);
})();
