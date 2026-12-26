'use strict';
(()=>{
 const host=$('reach'),screenBox=$('reachScreen'),v=$('reachMovie'),slider=$('reachSeek');
 const playButton=$('reachPlay'),jump=$('reachJump'),speed=$('reachSpeed'),screenButton=$('reachFull');
 const cases=['09','07'],views=['room','wrist','run'];
 let which=0,view=1,rate=.5,head=30,awaiting=null,generation=0,raf=0;
 const end=()=>view===2?800:(which?33:34);
 const at=i=>(.05*i).toFixed(2);
 const stem=()=> 'media/reach/'+(view===2?'run-':'start-')+cases[which];
 const playing=()=>!v.paused||!!(awaiting&&awaiting.play);
 videos.push(v);observer.observe(v);
 function frame(i){
  head=Math.max(0,Math.min(end(),i));
  slider.max=end();slider.value=head;
  slider.setAttribute('aria-valuetext',at(head)+' s');
  progress(slider,100*head/end());
  $('reachTime').textContent=at(head)+' / '+at(end())+' s';
 }
 function buttons(){
  playButton.innerHTML=icon(playing()?'pause':'play');
  playButton.setAttribute('aria-label',t(playing()?['Pause video','暂停视频']:['Play video','播放视频']));
  speed.textContent=rate+'×';
  speed.setAttribute('aria-label',t(['Speed '+rate+'×. Change speed','当前 '+rate+' 倍速，切换速度']));
 }
 function copy(){
  const scene=cases[which],run=view===2;
  const main=which?['The revised run closed the tap. It stopped with the carton still in hand because support was unconfirmed. Score rose from 0 to 20.',
   '改过路线后，手关上了水龙头，但没能确认纸箱已放稳，停在松手前。这局从 0 分变为 20 分。']:
   ['The hand closed the tap, lifted the carton and released it on the dry mat. The score rose from 0 to 50.',
    '这次机械手关上了水龙头，提起纸箱，放到干燥的垫子上再松手。这局从 0 分变为 50 分。'];
  $('reachRead').textContent=t(main);
  const labels=run?[['Room view','外部视角'],['Wrist view','腕部视角']]:[['Original','原始路线'],['Camera-guided','按画面调整']];
  [...$('reachTitles').children].forEach((s,i)=>s.textContent=t(labels[i]));
  $('reachCases').setAttribute('aria-label',t(['Example layout','示例布局']));
  $('reachMode').setAttribute('aria-label',t(['Choose a view','切换视角']));
  slider.setAttribute('aria-label',t(['Synchronized video position','同步视频进度']));
  screenButton.setAttribute('aria-label',t(['Fullscreen','全屏']));
  v.setAttribute('aria-label',t(['Layout '+scene+' · '+t(main),'布局 '+scene+' · '+t(main)]));
  const last=at(end());
  $('reachDesc').textContent=run?t([
   'First 40 seconds of the revised run. Both cameras start at time zero. The flat parcel stays in place. Scores refer to the final verdict.',
   '改过路线后这局的前 40 秒。两台相机都从零时刻开始。浅色扁包留在原处，得分取自本局的最终判定。']):t([
   'Both runs stop together at '+last+' s, the last frame of the original run. Switch cameras at the same instant or play the revised attempt.',
   '两段录像都播到原始回合的最后一帧，时间为 '+last+' 秒。切换视角会保留当前时刻。']);
  jump.textContent=run?t(['Jump to the lift','跳到抬箱阶段']):t(['Play the revised attempt','播放改进后这一局']);
  mark('reachCases',which);mark('reachMode',view);
  buttons();
 }
 function stop(){
  if(awaiting)awaiting.play=false;
  cancelAnimationFrame(raf);v.pause();buttons();
 }
 function update(){
  if(!v.seeking&&!awaiting)frame(Math.floor(v.currentTime*20+.0001));
  if(!v.paused)raf=requestAnimationFrame(update);
 }
 function playNow(){
  v.playbackRate=rate;
  pauseOthers(v);
  const active=generation;
  v.play().catch(e=>{
   if(active===generation&&e.name!=='AbortError'){
    $('reachWait').hidden=true;
    if(v.error)$('reachRetry').hidden=false;
    buttons();
   }
  });
  buttons();
 }
 function load(){
  if(!awaiting||v.readyState<1)return;
  const request=awaiting;
  awaiting=null;
  v.currentTime=(request.tick+.05)/20;
  if(request.play)playNow();
 }
 function move(i,resume){
  stop();
  frame(i);
  awaiting={tick:head,play:resume};
  if(v.readyState<1){
   v.preload='metadata';
   $('reachWait').hidden=false;
   if(v.networkState===v.NETWORK_EMPTY)v.load();
  }
  load();buttons();
 }
 function changeExample(index,n,autoplay){
  if(index===which&&n!==2&&view!==2){
   view=n;screenBox.dataset.view=views[view];copy();
   return;
  }
  if(view===n&&which===index)return;
  stop();generation++;awaiting=null;
  which=index;view=n;rate=view===2?1:.5;
  const source=stem();
  screenBox.dataset.view=views[view];
  $('reachRetry').hidden=true;$('reachWait').hidden=!autoplay;
  v.poster=source+'.jpg';v.src=source+'.mp4';
  $('reachOpen').href=source+'.mp4';
  v.defaultPlaybackRate=rate;
  v.preload='none';v.load();
  frame(view===2?0:30);
  copy();
  if(autoplay)move(0,true);
 }
 function startOrPause(){
  if(playing())stop();
  else if(v.ended||head===end()||!v.readyState)move(0,true);
  else playNow();
 }
 v.onloadedmetadata=()=>{v.playbackRate=rate;load()};
 v.onloadeddata=v.oncanplay=()=>{$('reachWait').hidden=true};
 v.onwaiting=()=>{if(!v.paused)$('reachWait').hidden=false};
 v.onplaying=()=>{$('reachWait').hidden=true;cancelAnimationFrame(raf);buttons();update()};
 v.onseeked=()=>{if(!v.seeking&&!awaiting)frame(Math.floor(v.currentTime*20+.0001))};
 v.onended=()=>{stop();frame(end())};
 v.onpause=()=>{cancelAnimationFrame(raf);buttons()};
 v.onerror=()=>{stop();awaiting=null;$('reachWait').hidden=true;$('reachRetry').hidden=false};
 v.onclick=playButton.onclick=startOrPause;
 $('reachRetry').querySelector('button').onclick=()=>{$('reachRetry').hidden=true;v.load();move(0,true)};
 slider.oninput=()=>move(+slider.value,false);
 speed.onclick=()=>{rate=rate===1 ? .5 : rate===.5 ? .25 : 1;v.playbackRate=rate;buttons()};
 jump.onclick=()=>{if(view===2)move(513,true);else changeExample(which,2,true)};
 [...$('reachCases').children].forEach((b,i)=>b.onclick=()=>changeExample(i,view,view===2));
 [...$('reachMode').children].forEach((b,n)=>b.onclick=()=>changeExample(which,n,n===2));
 if(!screenBox.requestFullscreen)screenButton.hidden=true;
 screenButton.onclick=()=>{
  const action=document.fullscreenElement?document.exitFullscreen():screenBox.requestFullscreen();
  action.catch(()=>{screenButton.hidden=true});
 };
 document.addEventListener('showcase-language',copy);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
 copy();frame(head);host.hidden=false;
})();
