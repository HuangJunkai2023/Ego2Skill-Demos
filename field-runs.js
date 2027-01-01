(() => {
  const box = document.getElementById('field-runs');
  if (!box) return;
  const get = s => box.querySelector(s);
  const strip = get('.fr-strip');
  const cards = [...strip.children];
  const filters = [...box.querySelectorAll('button[data-filter]')];
  const viewer = get('#fr-view');
  const clip = get('#fr-player');
  const lang = (en, zh) => document.documentElement.lang.startsWith('zh') ? zh : en;
  let list = cards;
  let active = null;
  let returnTo = null;

  function update() {
    const start = strip.getBoundingClientRect().left;
    const end = start + strip.clientWidth;
    const visible = list.filter(c => {
      const r = c.getBoundingClientRect();
      return Math.min(end,r.right)-Math.max(start,r.left)>r.width*.52;
    });
    if (!visible.length) return;
    get('output').textContent = (list.indexOf(visible[0])+1)+'–'+(list.indexOf(visible.at(-1))+1)+' / '+list.length;
    get('#fr-back').disabled = strip.scrollLeft <= 2;
    get('#fr-forward').disabled = strip.scrollLeft + strip.clientWidth >= strip.scrollWidth-2;
  }
  function move(dir) {
    const stride = list[1].getBoundingClientRect().left-list[0].getBoundingClientRect().left;
    const count = Math.max(1,Math.round(strip.clientWidth/stride));
    strip.scrollBy({left:dir*stride*count,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  }
  strip.addEventListener('scroll',update,{passive:true});
  new ResizeObserver(update).observe(strip);
  get('#fr-back').onclick = () => move(-1);
  get('#fr-forward').onclick = () => move(1);
  filters.forEach(b => b.onclick = () => {
    for (const btn of filters) btn.setAttribute('aria-pressed',btn===b?'true':'false');
    for (const c of cards) c.hidden = b.dataset.filter!=='all' && b.dataset.filter!==c.dataset.task;
    list = cards.filter(c => !c.hidden);
    strip.scrollLeft=0;
    requestAnimationFrame(update);
  });

  function label() {
    get('#fr-close').ariaLabel=lang('Close player','关闭播放器');
    get('#fr-forward').ariaLabel=lang('Next clips','下一组录像');
    get('#fr-back').ariaLabel=lang('Previous clips','上一组录像');
    if (!active) return;
    const title = [active.querySelector('b'),...active.querySelectorAll('.fr-label > *')].map(e=>e.textContent);
    get('#fr-name').textContent = title.join('  ·  ');
    clip.ariaLabel=title[0];
    get('#fr-seek time').textContent = Number(active.dataset.spot).toFixed(2)+' s';
    get('#fr-note').textContent = active.querySelector('.fr-miss') ?
      lang('The yellow book reaches the table, but a neighbour tips over.','黄书放到了桌面上，但旁边的书倒了。') :
      active.dataset.task==='book' ?
        lang('The task was scored while the hand was still beside the books.','任务判分时手仍在书旁，未验证撤手后的稳定性。') :
        lang('A real-time replay of a recorded simulation on a familiar layout.','已知布局的仿真实录，按原速回放。');
  }
  function open(item) {
    active = item;
    label();
    if (!viewer.open) {
      returnTo = item;
      viewer.showModal();
      document.querySelectorAll('video').forEach(v=>{ if (!v.paused && !v.closest('.board')) v.pause(); });
    }
    clip.src=item.href;
    clip.play().catch(()=>{});
  }
  function step(dir) {
    open(list[(list.indexOf(active)+dir+list.length)%list.length]);
  }
  for (const item of cards) item.addEventListener('click',event=>{
    if (event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||!viewer.showModal) return;
    event.preventDefault();
    open(item);
  });
  get('#fr-close').onclick=()=>viewer.close();
  get('#fr-prev').onclick=()=>step(-1);
  get('#fr-next').onclick=()=>step(1);
  get('#fr-seek').onclick=()=>{
    clip.currentTime=Number(active.dataset.spot);
    clip.pause();
  };
  viewer.addEventListener('close',()=>{
    clip.pause();
    clip.removeAttribute('src');
    clip.load();
    active=null;
    returnTo?.focus({preventScroll:true});
  });
  viewer.addEventListener('click',e=>{
    if (e.target!==viewer) return;
    const r=viewer.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) viewer.close();
  });
  document.addEventListener('showcase-language',()=>{ label(); update(); });
  label();
  update();
})();
