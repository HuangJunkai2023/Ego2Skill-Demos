(() => {
  const panel = document.getElementById('layout-replay');
  if(!panel)return;
  const $ = s => panel.querySelector(s);
  const t = (en,zh) => document.documentElement.lang.startsWith('zh')?zh:en;
  let data;
  try {
    data=JSON.parse($('#layout-scores').textContent);
    for(const key of ['cup','book']){
      const items=data[key], ids=new Set(items.map(r=>r.seed));
      const cols=key==='cup'?[0,1,2,3]:[0,3];
      if(!ids.has(data.open[key]) || ids.size!==items.length || items.some(r=>!Number.isInteger(r.seed) ||
          cols.some(i=>!Number.isFinite(r.points[i])||r.points[i]<0||r.points[i]>100||typeof r.wins[i]!=='boolean'))){
        throw Error('Invalid scores');
      }
    }
  } catch {
    $('.lr-controls').hidden=true;
    $('.lr-grid').hidden=true;
    $('details').open=true;
    const warn=()=>{$('.lr-intro').textContent=t('Replay data could not load. Download the scores below.',
      '回放数据未能加载。可在下方下载逐局成绩。');};
    document.addEventListener('showcase-language',warn);
    warn();
    return;
  }

  // Keep the requested instant when a camera stalls. Resume once both have
  // enough data, holding the last frame if the shorter recording is over.
  const bar = $('.lr-time input');
  const clock = $('.lr-time span');
  const msg = $('.lr-films [role=status]');
  const play = $('.lr-transport button');
  const videos = [...panel.querySelectorAll('video')];
  let position=0, duration=0, mode='idle', version=0, timer, timeout;
  const stamp = n => Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0');
  const active = () => mode==='waiting' || mode==='playing';
  const required = () => videos.filter(v=>v.duration>position+.002);

  function showTime(){
    const text=stamp(position)+(duration?' / '+stamp(duration):'');
    clock.textContent=text;
    bar.value=String(position);
    bar.setAttribute('aria-valuetext',text);
    bar.style.setProperty('--played',(duration?100*position/duration:0)+'%');
  }
  function controls(){
    const caption=active()?t('Pause both','同步暂停'):
      mode==='error'?t('Retry both','重试播放'):
      mode==='ended'?t('Replay both','重新播放'):
      position>0?t('Resume both','继续播放'):t('Play both','同步播放');
    play.querySelector('use').setAttribute('href',active()?'#pause':'#play');
    play.querySelector('span').textContent=caption;
    bar.setAttribute('aria-label',t('Seek in both recordings','同时调整两段录像的进度'));
    for(const v of videos) v.title=caption;
    if(mode==='error') {
      msg.hidden=false;
      msg.textContent=t('The pair could not play. Retry or open either recording using its arrow.',
                        '同步播放失败。请重试，或点箭头单独打开录像。');
    } else if(mode==='waiting'){
      msg.textContent=t('Waiting for both recordings…','正在缓冲两段录像…');
    } else msg.hidden=true;
    showTime();
  }
  function stop(next='paused'){
    ++version;
    clearTimeout(timer);
    clearTimeout(timeout);
    mode=next;
    videos.forEach(v=>v.pause());
    controls();
  }
  function ready(){
    if(!videos.every(v=>Number.isFinite(v.duration)&&v.duration>0)) return;
    duration=Math.max(...videos.map(v=>v.duration));
    bar.max=String(duration);
    bar.disabled=false;
    position=Math.min(position,duration);
    showTime();
    if(mode!=='waiting') return;
    // A seek can itself cause a new 'waiting' event.
    for(const v of videos){
      const time=Math.min(position,v.duration);
      if(!v.seeking && Math.abs(v.currentTime-time)>.025) v.currentTime=time;
    }
    if(videos.some(v=>v.seeking))return;
    const targets=required();
    if(!targets.length){stop('ended');return;}
    if(targets.some(v=>v.readyState<3)) return;
    const at=version;
    mode='playing';
    clearTimeout(timer);
    clearTimeout(timeout);
    msg.hidden=true;
    Promise.all(targets.map(v=>v.play())).catch(()=>{
      if(at===version)stop('error');
    });
  }
  function loadPair(){
    const retry=mode==='error';
    stop('waiting');
    timeout=setTimeout(()=>{if(mode==='waiting')stop('error')},25000);
    timer=setTimeout(()=>{if(mode==='waiting')msg.hidden=false},550);
    for(const v of videos){
      v.preload='auto';
      if(v.error || (retry&&v.readyState<3) || (v.readyState===0 && v.networkState!==2))v.load();
    }
    ready();
  }
  function toggle(){
    if(active()) {updateTime();stop();return;}
    if(mode==='ended')position=0;
    const films=$('.lr-films');
    const box=films.getBoundingClientRect();
    if(box.top<66||box.bottom>innerHeight) films.scrollIntoView({block:'start',behavior:'instant'});
    loadPair();
  }
  function updateTime(){
    if(mode!=='playing')return;
    const relevant=videos.filter(v=>!v.ended&&v.duration>position+.002);
    if(!relevant.length){
      position=duration;
      stop('ended');
      return;
    }
    const times=relevant.map(v=>v.currentTime);
    position=Math.min(...times);
    showTime();
    if(Math.max(...times)-position>.18 || relevant.some(v=>v.readyState<3 && !v.ended)){
      loadPair();
    }
  }
  play.addEventListener('click',toggle);
  bar.addEventListener('input',()=>{
    const running=active();
    position=Number(bar.value);
    if(running)loadPair();
    else {
      stop(position>=duration?'ended':'paused');
      videos.forEach(v=>{v.currentTime=Math.min(v.duration,position);});
    }
  });
  for(const v of videos){
    // The arrow in each caption opens the original with native controls.
    v.controls=false;
    v.addEventListener('click',toggle);
    for(const event of ['loadedmetadata','canplay','seeked'])v.addEventListener(event,ready);
    for(const event of ['waiting','timeupdate','ended'])v.addEventListener(event,updateTime);
    v.addEventListener('error',()=>{if(v.error)stop('error');});
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&active())stop();});
  window.addEventListener('pagehide',()=>{if(active())stop();});
  if('IntersectionObserver' in window)new IntersectionObserver(([e])=>{
    if(!e.isIntersecting&&active()&&!document.fullscreenElement)stop();
  }).observe($('.lr-films'));

  const tabs = [...panel.querySelectorAll('[data-task]')];
  const steps = [...panel.querySelectorAll('[data-step]')];
  const rows = () => data[task];
  const label = m => m==='cup'?t('Cup search','找球入碗'):t('Book extraction','抽书扶正');
  const col = i => [t('Earlier','旧版'),t('Early grip','提前补握'),t('Earlier training','早期训练'),t('Updated','新版')][i];
  const mean = (list,i) => (list.reduce((n,v)=>n+v.points[i],0)/list.length).toFixed(1);
  const wins = (list,i) => list.filter(v=>v.wins[i]).length+'/'+list.length;
  let task='book', selected;

  function annotate(){
    $('.lr-picker b').textContent=t('Layout ','布局 ')+selected.seed;
    for(const el of steps) el.setAttribute('aria-label',el.dataset.step==='1'?
      t('Next layout','下一个布局'):t('Previous layout','上一个布局'));
    videos.forEach((v,i)=>{
      const figure=v.closest('figure');
      const index=i?3:0;
      const pts=selected.points[index];
      const name=label(task)+' · '+selected.seed+' · '+col(index);
      const link=figure.querySelector('a');
      const hint=t('Open recording in a new tab','在新标签页打开录像')+' · '+name;
      link.title=hint;
      link.setAttribute('aria-label',hint);
      figure.querySelector('strong').textContent=pts+' / 100';
      v.setAttribute('aria-label',name+' · '+pts+' / 100');
    });
    for(const button of panel.querySelectorAll('.lr-rows button')){
      const v=rows().find(d=>d.seed===Number(button.dataset.seed));
      button.setAttribute('aria-pressed',String(v.seed===selected.seed));
      button.setAttribute('aria-label',label(task)+' '+v.seed+', '+col(0)+' '+v.points[0]+', '+col(3)+' '+v.points[3]);
    }
    controls();
  }
  function choose(item,scroll=false){
    if(selected!==item){
      stop('idle');
      selected=item;
      position=0;
      duration=0;
      bar.disabled=true;
      bar.max='1';
      videos.forEach((v,i)=>{
        const file='media/layouts/'+task+'-'+item.seed+'-'+(i?'after':'before');
        v.preload='none';
        v.poster=file+'.jpg';
        v.src=file+'.mp4';
        v.closest('figure').querySelector('a').href=v.src;
      });
    }
    annotate();
    if(scroll&&matchMedia('(max-width:850px)').matches){
      $('.lr-films').scrollIntoView({block:'start',behavior:'instant'});
      play.focus({preventScroll:true});
    }
  }
  function results(){
    const list=rows();
    const a=wins(list,0), b=wins(list,3);
    $('.lr-summary').innerHTML=t('Completed','完整成功')+
      '<span>'+col(0)+' <b>'+a+'</b></span><span>'+col(3)+' <b>'+b+'</b></span>';
    const up=list.filter(v=>v.points[3]>v.points[0]).length;
    const down=list.filter(v=>v.points[3]<v.points[0]).length;
    const same=list.length-up-down;
    $('.lr-note').textContent=same===list.length?
      t('The scores matched on all '+same+' layouts.','两版在全部 '+same+' 个布局上得分相同。'):
      t('Updated scores were higher on '+up+' layouts, unchanged on '+same+' and lower on '+down+'.',
        '新版得分提高 '+up+' 局，持平 '+same+' 局，下降 '+down+' 局。');
    $('.lr-mean').setAttribute('aria-label',t('Mean score','平均分')+', '+col(0)+' '+mean(list,0)+', '+col(3)+' '+mean(list,3));
    $('.lr-mean strong:first-of-type').textContent=mean(list,0);
    $('.lr-mean strong:last-of-type').textContent=mean(list,3);
  }
  function render(){
    tabs.forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.task===task)));
    results();
    $('.lr-rows').replaceChildren(...rows().map(item=>{
      const el=document.createElement('button');
      el.type='button';
      el.dataset.seed=item.seed;
      el.setAttribute('aria-controls','layout-films');
      const a=item.points[0],b=item.points[3];
      el.innerHTML='<span>'+item.seed+'</span><span aria-hidden="true" class="lr-track'+(a===b?' equal':'')+'"><i></i></span><span>'+a+'</span><span>'+b+'</span>';
      for(const [key,val] of Object.entries({a,b,lo:Math.min(a,b),dist:Math.abs(a-b)}))el.style.setProperty('--'+key,val+'%');
      el.addEventListener('click',()=>choose(item,true));
      return el;
    }));
    choose(rows().find(v=>v.seed===data.open[task])||rows()[0]);
  }
  function tables(){
    const html=['cup','book'].map(key=>{
      const r=data[key],cols=key==='cup'?[0,1,2,3]:[0,3];
      const line=(name,fn)=>'<tr><th scope="row">'+name+'</th>'+cols.map(i=>'<td>'+fn(i)+'</td>').join('')+'</tr>';
      return '<table><caption>'+label(key)+'</caption><thead><tr><th scope="col">'+t('Layout','布局')+'</th>'+
        cols.map(i=>'<th scope="col">'+col(i)+'</th>').join('')+'</tr></thead><tbody>'+
        r.map(v=>line(v.seed,i=>v.points[i])).join('')+'</tbody><tfoot>'+
        line(t('Mean','均分'),i=>mean(r,i))+line(t('Done','成功'),i=>wins(r,i))+'</tfoot></table>';
    });
    $('.lr-tables').innerHTML=html.join('');
  }
  tabs.forEach(el=>el.addEventListener('click',()=>{
    if(task===el.dataset.task)return;
    task=el.dataset.task;
    render();
  }));
  steps.forEach(el=>el.addEventListener('click',()=>{
    const list=rows();
    choose(list[(list.indexOf(selected)+Number(el.dataset.step)+list.length)%list.length]);
  }));
  document.addEventListener('showcase-language',()=>{
    if(!selected)return;
    results();
    annotate();
    tables();
  });
  render();
  tables();

})();
