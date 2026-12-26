'use strict';
(()=>{
 if(typeof replayHeights==='undefined'||typeof cartonStudy==='undefined')return;
 const arms=['A','B','C'];
 const scenes={
  2:{sec:33,scores:[50,20,50],start:17,
   observation:['In layout 02, group B lifts the carton but loses it on the way to the mat. Groups A and C deliver it.',
   '场景 02 中，B 组抬起了纸箱，却在移向垫子时脱手。A 和 C 都完成了交付。'],
   button:['Watch the slip','看滑落']},
  15:{sec:24,scores:[20,50,50],start:12,
   observation:['In layout 15, group A carries the carton to the mat but stops without releasing it. In B and C, the fingers open and the hand withdraws.',
   '场景 15 中，A 组把纸箱搬到了垫子上方，但在松手前停下了。B 和 C 都张开手指并撤离。'],
   button:['Compare the releases','对比松手时刻']}
 };
 for(const [key,sc] of Object.entries(scenes)){
  const z=replayHeights[key];
  if(!z||!arms.every((a,i)=>{
   const series=z[a],run=cartonStudy.find(r=>r.layout===Number(key)&&r.arm===a&&r.clock==='offline');
   return run&&run.valid&&!run.retried&&run.score===sc.scores[i]&&run.requests.length===(i?1:0)&&
     series?.length===sc.sec*20&&series.every(v=>Number.isFinite(v)&&v>-80&&v<120);
  }))return;
 }
 const video=$('gridFilm'),box=$('triptych'),seek=$('gridScrub'),toggle=$('gridToggle');
 const armButtons=[...$('gridScores').querySelectorAll('button')];
 const caseButtons=[...$('gridClips').querySelectorAll('button')];
 const narrow=matchMedia('(max-width:620px)');
 const quality=$('gridQuality'),waiting=$('gridWaiting');
 let hd=false;
 let selected=2,zoom='',rate=1,raf=0,track=[],last=-1;
 videos.push(video);
 observer.observe(video);
 video.controls=false;
 function highlight(which){
  zoom=which;
  if(which)box.dataset.zoom=which;else delete box.dataset.zoom;
  $('gridAll').setAttribute('aria-pressed',String(which===''));
  armButtons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.arm===which)));
 }
 function iconState(){
  const stopped=video.paused||video.ended;
  toggle.innerHTML=icon(stopped?'play':'pause');
  toggle.setAttribute('aria-label',stopped?t(['Play','播放']):t(['Pause','暂停']));
  quality.setAttribute('aria-pressed',String(hd));
  quality.setAttribute('aria-label',t(['High definition','高清']));
  quality.title=hd?t(['Use a smaller video','切换到省流播放']):t(['Switch to HD','切换到高清']);
  $('gridSlow').setAttribute('aria-pressed',String(rate===.5));
 }
 function update(){
  const n=scenes[selected].sec*20;
  const idx=Math.max(0,Math.min(n-1,Math.floor(video.currentTime*20+0.0001)));
  if(idx===last)return;
  last=idx;
  range(seek,idx);
  $('gridTime').textContent=stamp(video.currentTime)+' / '+stamp(n/20);
  seek.setAttribute('aria-valuetext',(idx/20).toFixed(2)+t([' seconds',' 秒']));
  for(const {series,number,elapsed,mark} of track){
   number.textContent=Math.round(series[idx])+t([' mm',' 毫米']);
   const x=idx/(n-1)*360;
   mark.setAttribute('x1',x);
   mark.setAttribute('x2',x);
   elapsed.setAttribute('width',x);
  }
 }
 function lines(){
  const z=replayHeights[selected];
  $('gridLifts').innerHTML=arms.map(a=>{
    const series=z[a],size=series.length;
    const points=series.map((h,i)=>(i?'L':'M')+(360*i/(size-1)).toFixed(2)+' '+(67-.52*h).toFixed(2)).join(' ');
    return '<div><p>'+a+' <span></span></p><svg viewBox="0 0 360 76" preserveAspectRatio="none" aria-hidden="true">'+
     '<defs><clipPath id="sofar'+a+'"><rect width="0" height="76"/></clipPath></defs>'+
     '<line class="zero" x1="0" y1="67" x2="360" y2="67"/><path class="later" d="'+points+'"/>'+
     '<path class="progress" d="'+points+'" clip-path="url(#sofar'+a+')"/>'+
     '<line class="cursor" y1="4" y2="71"/></svg></div>';
  }).join('');
  track=Array.from($('gridLifts').children,(d,i)=>({
    series:z[arms[i]],number:d.querySelector('span'),elapsed:d.querySelector('rect'),mark:d.querySelector('.cursor')
  }));
  last=-1;update();
 }
 function animate(){
  cancelAnimationFrame(raf);update();
  if(!video.paused&&!video.ended)raf=requestAnimationFrame(animate);
 }
 function translate(){
  const s=scenes[selected];
  $('gridClips').dataset.current=String(selected);
  document.dispatchEvent(new CustomEvent('carton-layout',{detail:selected}));
  $('gridStory').textContent=t(s.observation);
  $('gridMoment').textContent=t(s.button)+' · '+stamp(s.start)+' →';
  $('gridClips').setAttribute('aria-label',t(['Layout','场景']));
  $('gridScores').setAttribute('aria-label',t(['Focus on one run','放大查看单组']));
  $('gridFilm').setAttribute('aria-label',t(['Three synchronized runs','三组同步实录']));
  $('gridExpand').setAttribute('aria-label',t(['Toggle fullscreen','切换全屏']));
  seek.setAttribute('aria-label',t(['Seconds since shutoff','关阀结束后的秒数']));
  for(const b of caseButtons)b.setAttribute('aria-pressed',String(+b.dataset.case===selected));
  armButtons.forEach((b,i)=>{
   b.querySelector('strong').textContent=s.scores[i]+'/100';
   b.title=t(['Enlarge '+arms[i],'放大 '+arms[i]]);
  });
  last=-1;update();iconState();
 }
 function source(path){
  return path+(hd?'':'-web')+'.mp4';
 }
 function loadScene(path,second=0){
  waiting.hidden=true;
  $('gridError').hidden=true;
  video.src=source(path);
  video.load();
  video.playbackRate=rate;
  if(second)video.currentTime=second;
 }
 function openScene(id){
  if(!Object.hasOwn(scenes,id))return;
  const playOn=!video.paused;
  video.pause();
  selected=id;
  const path='media/parcel/scene'+String(id).padStart(2,'0');
  $('gridOpen').href=path+'.mp4';
  $('gridError').hidden=true;
  if(!video.src.endsWith(source(path))){
   video.poster=path+'.jpg';
   loadScene(path);
  }
  seek.max=String(scenes[id].sec*20-1);
  if(video.currentTime!==0)video.currentTime=0;
  highlight(narrow.matches?(id===2?'B':'A'):'');
  video.playbackRate=rate;
  lines();translate();
  if(playOn)play(video);
 }
 function go(idx){
  video.currentTime=idx/20;
  if(!video.readyState&&video.networkState===0)video.load();
  last=-1;update();
 }
 video.onloadedmetadata=()=>{video.playbackRate=rate;update()};
 video.onplay=()=>{pauseOthers(video);iconState();animate()};
 video.onwaiting=video.onseeking=()=>{if(!video.paused||video.seeking)waiting.hidden=false};
 video.oncanplay=()=>{waiting.hidden=true};
 video.onplaying=()=>{waiting.hidden=true;animate()};
 video.onpause=video.onended=()=>{last=-1;iconState();animate()};
 video.ontimeupdate=update;
 video.onseeked=()=>{waiting.hidden=true;update()};
 quality.onclick=()=>{
  const oldTime=video.currentTime,shouldPlay=!video.paused&&!video.ended;
  hd=!hd;
  video.pause();
  loadScene('media/parcel/scene'+String(selected).padStart(2,'0'),oldTime);
  if(!shouldPlay&&!oldTime)video.preload='metadata';
  last=-1;iconState();update();
  if(shouldPlay)play(video);
 };
 video.onerror=()=>{waiting.hidden=true;$('gridError').hidden=false};
 $('gridError').querySelector('button').onclick=()=>{$('gridError').hidden=true;video.load();play(video)};
 video.onclick=toggle.onclick=()=>video.paused?play(video):video.pause();
 seek.oninput=()=>go(Number(seek.value));
 $('gridSlow').onclick=()=>{rate=rate===1 ? .5 : 1;video.playbackRate=rate;iconState()};
 $('gridMoment').onclick=()=>{
  const crop=$('gridCrop'),pos=crop.getBoundingClientRect();
  if(pos.top<0||pos.bottom>innerHeight)crop.scrollIntoView({block:'center',behavior:'instant'});
  go(scenes[selected].start*20);play(video);
 };
 $('gridExpand').onclick=async()=>{
  try{
   if(document.fullscreenElement)await document.exitFullscreen();
   else if(box.requestFullscreen)await box.requestFullscreen();
   else if(video.webkitEnterFullscreen)video.webkitEnterFullscreen();
   else $('gridOpen').click();
  }catch{$('gridOpen').click()}
 };
 $('gridAll').onclick=()=>highlight('');
 for(const b of armButtons)b.onclick=()=>highlight(zoom===b.dataset.arm?'':b.dataset.arm);
 for(const b of caseButtons)b.onclick=()=>{if(selected!==+b.dataset.case)openScene(+b.dataset.case)};
 $('gridRow').onclick=()=>{const target=$('layoutChart').querySelector('[data-layout="'+(selected-1)+'"]');if(target)target.click()};
 document.addEventListener('showcase-language',translate);
 document.addEventListener('click',e=>{
  const k=e.target.closest('[data-view-match]');
  if(k&&Object.hasOwn(scenes,k.dataset.viewMatch))openScene(+k.dataset.viewMatch);
 });
 openScene(selected);
 $('matched').hidden=false;
})();
