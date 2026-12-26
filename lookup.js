'use strict';
(() => {
 const retake=$('retakeFilm');
 videos.push(retake);
 observer.observe(retake);
 retake.onplay=()=>pauseOthers(retake);
 const repeats={
  mailer:{
   start:7.5,
   intro:['Both runs placed the carton. In the first, the hand stopped 9.5 seconds into the clip because it could not confirm the lift. On the repeat it carried the mailer to the blue mat.','两次都把纸箱放到了白垫上。第一次，机械手没能确认扁包已经抬起，在片中第 9.5 秒停住。复测时，它继续搬运，把扁包交到蓝垫。'],
   before:['First run · stopped','初次 · 抬起后停止'],
   after:['Repeat · delivered both','复测 · 两件均送达'],
   note:['Fixed rules, same development layout, two paused-clock runs. The shared 18.3 s starts at simulation second 46, shown at 1×.','两次开发复测在同一布局下进行，固定规则，暂停计时。这里从仿真第 46 秒开始，原速展示共有的 18.3 秒。']
  },
  closure:{
   start:6,
   intro:['The first attempt pinched the mailer. It slipped into the water. A power grip delivered it on the repeat. Both used slow speed for the mailer. The hand also changed grasp type, so the pair cannot isolate the effect of closure.','两次都以慢速搬扁包。第一次用捏取，扁包滑落碰水。复测换用包握，扁包到达蓝垫。抓型和闭合度同时变化，仅凭这两局无法单独判断收紧手指的效果。'],
   before:['Pinch · 30% closure','捏取 · 闭合 30%'],
   after:['Power grip · 80% closure','包握 · 闭合 80%'],
   note:['Two visual plans on the same development layout, paused clock. Both views are cropped from simulation second 44 at 1×. The left run ends 9.85 s into the clip and holds its final frame. Percentages describe the requested closure.','相同开发布局，视觉决策，暂停计时。从仿真第 44 秒起同步裁切放大，按原速播放。左侧回合在片中第 9.85 秒结束，之后保留最后一帧。百分比为请求闭合度。']
  }
 };
 const choices=[...$('retakeCases').children];
 let active;
 function repeatText(){
  $('retakeCases').setAttribute('aria-label',t(['Mailer comparison','扁包复测']));
  $('retakeIntro').textContent=t(active.intro);
  $('retakeBefore').textContent=t(active.before);
  $('retakeAfter').textContent=t(active.after);
  $('retakeNote').textContent=t(active.note);
  retake.setAttribute('aria-label',t(['Matching views of the two mailer runs','相同布局下的两次扁包交付实录']));
 }
 function chooseRepeat(k){
  if(active===repeats[k])return;
  active=repeats[k];
  choices.forEach(b=>b.setAttribute('aria-pressed',String(k===b.dataset.repeat)));
  $('retake').dataset.example=k;
  $('retakeFreeze').hidden=true;
  $('retakeOpen').href='media/screening/'+k+'.mp4';
  if(!retake.paused)change(retake,'screening/'+k,true);
  else{
   retake.preload='none';
   retake.poster='media/screening/'+k+'.jpg';
   retake.src=$('retakeOpen').href;
  }
  repeatText();
 }
 choices.forEach(b=>b.onclick=()=>{
  chooseRepeat(b.dataset.repeat);selectQuery('repeat',b.dataset.repeat);
 });
 chooseRepeat(url.searchParams.get('repeat')==='mailer'?'mailer':'closure');
 document.addEventListener('showcase-language',repeatText);
 function indicateStop(){
  $('retakeFreeze').hidden=active!==repeats.closure||retake.currentTime<9.85;
 }
 retake.ontimeupdate=retake.onseeked=indicateStop;
 $('retakeStart').onclick=()=>{
  retake.currentTime=active.start;
  retake.scrollIntoView({block:'center',behavior:'instant'});
  play(retake);
 };
 if(typeof binLearning==='undefined')return;
 const {fps,clips}=binLearning;
 const buttons=[...$('learnCases').querySelectorAll('button')];
 const ids=buttons.map(b=>b.dataset.record);
 if(fps!==30||ids.some(k=>{
  const item=clips[k];
  return !item||[item.angleDeg,item.forceN].some(values=>
   !Array.isArray(values)||values.length!==Math.round(item.durationS*fps)||values.some(v=>!Number.isFinite(v)));
 }))return;
 const title=id=>buttons.find(b=>b.dataset.record===id).textContent;
 const film=$('learnFilm'),seek=$('learnSeek'),control=$('learnPlay'),box=$('learnStage');
 const rate=$('learnSlow');
 const notes={
  live:['The online manual pointed to the pedal. While the probe held it down, the lid opened by 63.7°. It returned when the load came off.',
   '在线手册指向踏板。按住踏板时，桶盖打开 63.7°，探头移开后盖子回落。'],
  top:['Without looking anything up, the probe repeated the lid press. It made contact a second time. The lid stayed shut.',
   '不查询资料，再次压盖。探头第二次接触了桶盖，依然没有打开。'],
  off:['The stored evidence suggested the pedal. With the linkage disabled the second attempt still registered 1.76 N, but the lid did not open.',
   '按保存的资料改压踏板。断开联动后，探头载荷仍达到 1.76 N，盖子没有打开。'],
  second:['The same stored evidence led to a pedal press on a second bin. The lid opened by 60.2° during the hold and returned on release.',
   '换一款桶，依据已保存的资料按压踏板。持续按压时盖子打开 60.2°，卸载后回落。']
 };
 let key='live',slow=false,last=-1,phase='',raf=0,lines=[],showPoster=true;
 function step(at){
  const e=clips[key].events;
  if(at<e.touchS)return ['approach',['First attempt','第一次尝试'],['The probe approaches the lid.','探头靠近盖子。']];
  if(at<e.unloadS)return ['touch',['Press the lid','按压桶盖'],['Contact detected.','检测到了接触。']];
  if(at<e.lookupS)return ['still',['Still closed','盖子没开'],['The probe lifts away.','探头撤离。']];
  if(at<e.retryS){
   if(key==='live')return ['source',['Read the manual','查阅说明书'],['12.246 s online. Simulation paused.','在线检索 12.246 秒，期间仿真暂停。']];
   if(key==='top')return ['repeat',['Try again','再次尝试'],['No external evidence.','没有查阅外部资料。']];
   return ['cache',['Review saved evidence','查看已存资料'],['Use the pedal.','尝试按压踏板。']];
  }
  if(at<e.contactS)return key==='top'?['again',['Same action','重复动作'],['Press the lid again.','再次按压桶盖。']]:
   ['target',['Change target','更换目标'],['Move to the pedal.','移动到踏板上方。']];
  if(e.openS==null)return ['failed',['No opening','未开盖'],key==='off'?
   ['The pedal and lid are disconnected.','踏板与桶盖的联动已断开。']:
   ['Another push on the lid did not work.','再压一次桶盖也没有打开。']];
  if(at<e.openS)return ['load',['Press the pedal','按压踏板'],['Check whether the lid moves.','观察盖子是否抬起。']];
  if(at<e.releaseS)return ['up',['Lid open','盖子打开'],['The probe holds the pedal down.','探头持续压住踏板。']];
  if(at<e.closedS)return ['release',['Release','松开踏板'],['The lid is falling.','桶盖正在回落。']];
  return ['down',['Closed again','盖子回落'],['Opening lasted only while pressed.','松开踏板后，盖子合上。']];
 }
 function bars(){
  $('lookupBars').innerHTML=ids.map(k=>{
   const c=clips[k];
   return '<button type="button" data-key="'+k+'" aria-pressed="'+(k===key)+'"><strong>'+title(k)+'</strong>'+
    '<span><i style="width:'+(Math.max(0,c.heldDeg)/70*100)+'%"></i></span><b>'+Math.abs(c.heldDeg).toFixed(1)+'°</b>'+
    '<small>'+c.peakN.toFixed(2)+' N</small></button>';
  }).join('');
 }
 function setLabels(){
  buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.record===key)));
  film.setAttribute('aria-label',title(key));
  $('learnExplanation').textContent=t(notes[key]);
  $('learnOpen').href='media/lookup/'+key+'.mp4';
  bars();
 }
 function caption(){
  const stopped=film.paused||film.ended;
  control.innerHTML=icon(stopped?'play':'pause');
  control.setAttribute('aria-label',t(stopped?['Play','播放']:['Pause','暂停']));
  rate.setAttribute('aria-pressed',String(slow));
  $('learnWide').setAttribute('aria-label',t(['Toggle fullscreen','切换全屏']));
 }
 function draw(){
  const clip=clips[key];
  const path=(id,values,limit)=>{
   const svg=$(id);
   const points=values.map((value,n)=>(n?'L':'M')+(270*n/(values.length-1)).toFixed(2)+' '+(51-value*46/limit).toFixed(2)).join('');
   const name=id+'Clip';
   svg.innerHTML='<defs><clipPath id="'+name+'"><rect width="0" height="56"/></clipPath></defs>'+
     '<path class="all" d="'+points+'"/><path class="played" d="'+points+'" clip-path="url(#'+name+')"/><line y1="0" y2="56"/>';
   return [svg.querySelector('rect'),svg.querySelector('line')];
  };
  lines=[path('learnDegTrace',clip.angleDeg,70),path('learnForceTrace',clip.forceN,2)];
  seek.max=clip.angleDeg.length-1;
 }
 function update(){
  const clip=clips[key];
  const n=Math.min(+seek.max,Math.max(0,Math.floor((showPoster?8.4:film.currentTime)*fps+.0001)));
  if(last===n)return;
  last=n;range(seek,n);
  $('learnClock').textContent=stamp(n/fps)+' / '+stamp(Math.round(clip.durationS));
  seek.setAttribute('aria-valuetext',(n/fps).toFixed(2)+t([' seconds',' 秒']));
  const [state,heading,body]=step(n/fps);
  if(phase!==state){
   phase=state;
   $('learnEventName').textContent=(showPoster?t(['Preview · ','预览 · ']):'')+t(heading);
   $('learnEventText').textContent=t(body);
  }
  $('learnDeg').textContent=clip.angleDeg[n].toFixed(1).replace('-0.0','0.0')+'°';
  $('learnForce').textContent=clip.forceN[n].toFixed(2)+' N';
  const x=270*n/+seek.max;
  for(const [clip,cursor] of lines){
   clip.setAttribute('width',x);cursor.setAttribute('x1',x);cursor.setAttribute('x2',x);
  }
 }
 function tick(){
  cancelAnimationFrame(raf);update();
  if(!film.paused&&!film.ended)raf=requestAnimationFrame(tick);
 }
 function select(k,run=true){
  if(!ids.includes(k))return;
  film.pause();showPoster=false;key=k;last=-1;phase='';
  $('learnError').hidden=true;
  const src='media/lookup/'+k;
  film.poster=src+'.jpg';film.src=src+'.mp4';film.load();
  film.playbackRate=slow?.5:1;
  setLabels();draw();caption();update();
  if(run)play(film);
 }
 buttons.forEach(b=>b.onclick=()=>select(b.dataset.record));
 $('lookupBars').onclick=e=>{
  const b=e.target.closest('button');
  if(!b)return;
  const k=b.dataset.key;
  select(k);
  box.scrollIntoView({block:'center',behavior:'instant'});
  control.focus({preventScroll:true});
 };
 $('learnError').querySelector('button').onclick=()=>select(key);
 $('learnJump').onclick=()=>{
  film.currentTime=clips[key].events.retryS;
  box.scrollIntoView({block:'center',behavior:'instant'});
  play(film);
 };
 videos.push(film);observer.observe(film);
 film.controls=false;
 $('learnControl').hidden=false;
 film.onclick=control.onclick=()=>film.paused?play(film):film.pause();
 film.onplay=()=>{showPoster=false;phase='';last=-1;pauseOthers(film);caption();tick()};
 film.onpause=film.onended=()=>{cancelAnimationFrame(raf);caption();update()};
 film.ontimeupdate=film.onloadedmetadata=film.onseeked=update;
 film.onerror=()=>{$('learnError').hidden=false};
 seek.oninput=()=>{
  showPoster=false;phase='';last=-1;
  film.currentTime=+seek.value/fps;
  if(!film.readyState)film.preload='metadata';
  update();
 };
 rate.onclick=()=>{slow=!slow;film.playbackRate=slow?.5:1;caption()};
 $('learnWide').onclick=async()=>{
  try{
   if(document.fullscreenElement)await document.exitFullscreen();
   else if(box.requestFullscreen)await box.requestFullscreen();
   else if(film.webkitEnterFullscreen)film.webkitEnterFullscreen();
   else $('learnOpen').click();
  }catch{$('learnOpen').click()}
 };
 function language(){
  $('learnCases').setAttribute('aria-label',t(['Second attempt','第二次尝试']));
  $('learnCredits').href='credits.html?lang='+lang()+'#bin';
  seek.setAttribute('aria-label',t(['Recording position','录像进度']));
  last=-1;phase='';setLabels();caption();update();
 }
 document.addEventListener('showcase-language',language);
 draw();language();
 $('lookup').hidden=false;
})();
