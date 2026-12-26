'use strict';
function selectQuery(name,value){
 if(location.protocol==='file:')return;
 const next=new URL(location.href);
 next.searchParams.set(name,value);
 history.replaceState(null,'',next);
}
(() => {
 const {wall,wallState,pauseWall,allowMotion}=setupWall();
 const firstComparison=$('gridFilm');
 const visibleComparison=new IntersectionObserver(([entry])=>{
  if(entry.intersectionRatio<.48||!allowMotion()||legacy)return;
  visibleComparison.disconnect();
  if(firstComparison.paused&&firstComparison.currentTime===0&&videos.every(v=>v.paused))play(firstComparison);
 },{threshold:.48});
 visibleComparison.observe(firstComparison);
 firstComparison.addEventListener('play',()=>visibleComparison.disconnect(),{once:true});
 const menu=$('menuToggle'),nav=$('siteNav');
 function menuState(open){
  nav.classList.toggle('open',open);
  menu.setAttribute('aria-expanded',String(open));
  menu.setAttribute('aria-label',t(open?['Close menu','收起菜单']:['Menu','菜单']));
  menu.querySelector('use').setAttribute('href',open?'#plus':'#menu');
 }
 menu.onclick=()=>menuState(!nav.classList.contains('open'));
 document.addEventListener('click',e=>{if(!menu.contains(e.target))menuState(false)});
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&nav.classList.contains('open')){
   menuState(false);menu.focus();
  }
 });
 document.addEventListener('focusin',e=>{
  if(!e.target.closest('body>header'))menuState(false);
 });
 matchMedia('(min-width:801px)').addEventListener('change',()=>menuState(false));
 function visit(id){
  const target=$(id);
  pauseWall();
  if(location.hash!=='#'+id){
   if(location.protocol==='file:')location.hash=id;
   else history.pushState(null,'','#'+id);
  }
  target.scrollIntoView({behavior:'instant',block:'start'});
 }
 for(const screen of wall.querySelectorAll('[data-film]')){
  screen.addEventListener('click',e=>{
   if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
   const i=films.findIndex(f=>f[0]===screen.dataset.film);
   if(i<0)return;
   e.preventDefault();
   visit('library');
   choose('strip',i);
   $('toggle').focus({preventScroll:true});
  });
 }
 const dual=$('dualMovie'),angles=[...$('pairLayout').querySelectorAll('button')];
 const seek=$('dualRange'),clock=$('dualClock');
 const runSet={
  delivery:{
   size:1087,phase:40.6,stem:'frame',source:['Development 42 · A, fixed rules · paused clock','开发样例 42 · A 组固定规则 · 暂停计时'],
   samples:[.8,6,15,20.9,26,30.7,36.9,40.6,44,47.3,50.6,54.15],
   intro:['Fixed rules. The hand releases the carton at 37.85 s and starts opening over the blue mat at 53.55 s. Both camera views follow the same uninterrupted run.','固定规则。机械手在第 37.85 秒开始松开纸箱，第 53.55 秒在蓝垫上方松开扁包。两个机位连续记录同一局。'],
   calls:[]
  },
  replan:{
   size:1159,phase:40.75,stem:'replan',source:['Development 42 · C, replanning allowed · paused clock','开发样例 42 · C 组可重规划 · 暂停计时'],
   samples:[.8,6,15,20.9,26,30.7,36.2,38.55,41,48.7,53.6,57.75],
   intro:['Two images, one decision confirmed. GPT-6.3 Astra chose both grips at the start. When the carton reached the ivory mat, the model checked the scene again and kept its plan for the mailer.','GPT-6.3 Astra 第一眼就选了两种闭合度。纸箱移到白垫上方后，模型再看一次，确认按原计划搬运扁包。'],
   calls:[
    [0,33.5289,['Carton · 65%, normal','纸箱 · 65% 常速'],['Power grip. Mailer planned at 80% and slow speed.','包握。扁包预选 80% 包握，慢速。']],
    [36.2,26.3158,['Mailer · 80%, slow','扁包 · 80% 慢速'],['Confirmed the power grip with the carton above its mat.','纸箱已在白垫上方，确认扁包仍用包握。']]
   ]
  },
  recover:{
   size:1437,phase:53.7,stem:'recover',source:['Development 46 · C, injected failure · paused clock','开发样例 46 · C 组故障注入复测 · 暂停计时'],
   samples:[.8,6,15,20.9,27.8,34.3,40.4,51.1,54,59.4,67,71.5],
   intro:['We held the fingers open for the first attempt to test recovery. After the hand withdrew empty, GPT-6.3 Astra saw a new image and requested a slower, tighter grasp. Select any decision to replay it.','为测试抓空后的恢复，我们在第一次抓取时强制手指保持张开。机械手空手撤回后，GPT-6.3 Astra 根据新画面改用更慢、更紧的抓法。点选下方任一决策即可回放。'],
   calls:[
    [0,28.7512,['Carton · 65%, normal','纸箱 · 65% 常速'],['Power grip requested. Closing was blocked at 27.75 s.','请求包握，27.75 秒时人为阻止闭合。']],
    [34.3,24.7309,['Retry · 75%, slow','重试 · 75% 慢速'],['The hand closes on the carton at 40.15 s.','继续包握，40.15 秒重新收紧纸箱。']],
    [43.2,29.4045,['Mailer · 80%, slow','扁包 · 80% 慢速'],['Power grip at 59 s, then release above the blue mat.','59 秒包握扁包，再移到蓝垫上方松手。']]
   ]
  }
 };
 const runCases=[...$('runCases').children];
 const callTrack=$('callTrack');
 const strip=$('deliveryTimeline');
 let current,frameTimes,stills,jumps,previewTime=0;
 const phases=[
  [0,['Shut off the tap','关阀']],
  [20.9,['Deliver the carton','交付纸箱']],
  [40.6,['Deliver the mailer','交付扁包']]
 ];
 const phaseIndex=s=>s<phases[1][0]?0:s<phases[2][0]?1:2;
 function buildStrip(){
  phases[2][0]=current.phase;
  frameTimes=current.samples;
  strip.replaceChildren();
  stills=[];
  for(const [i,start] of frameTimes.entries()){
   const b=document.createElement('button');
   b.type='button';
   b.innerHTML='<img alt="" loading="lazy" width="224" height="168" src="media/screening/'+current.stem+'-'+(i+1)+'.jpg"><time>'+stamp(start)+'</time>';
   b.onclick=()=>{move(start);play(dual)};
   stills.push(b);strip.append(b);
  }
  for(const [i,[s]] of phases.entries()){
   const b=document.createElement('button');
   b.type='button';b.className='jumpPhase';
   b.style.gridColumn=(i*4+1)+' / span 4';
   b.onclick=()=>{move(s);play(dual)};
   strip.append(b);
  }
  jumps=strip.querySelectorAll('.jumpPhase');
 }
 function labelRun(){
  $('runCases').setAttribute('aria-label',t(['Full simulation recording','完整仿真录像']));
  $('runMeta').textContent=t(current.source);
  $('caseIntro').textContent=t(current.intro);
  callTrack.replaceChildren();
  callTrack.hidden=!current.calls.length;
  $('clockNote').hidden=callTrack.hidden;
  callTrack.setAttribute('aria-label',t(['Model calls by request time','按请求发出时间查看模型决策']));
  for(const [s,wait,title,desc] of current.calls){
   const b=document.createElement('button');
   b.type='button';
   b.innerHTML='<span><time>'+s.toFixed(2)+' s</time> '+t(['Reply in ','回复用时 '])+wait.toFixed(1)+t([' s',' 秒'])+'</span><b>'+t(title)+'</b><span>'+t(desc)+'</span>';
   b.onclick=()=>{move(s);play(dual)};
   callTrack.append(b);
  }
 }
 function showRun(key){
  const next=runSet[key];
  if(!next||next===current)return;
  const wasPlaying=!dual.paused;
  current=next;
  previewTime={delivery:26.6,replan:36.2,recover:43.2}[key];
  runCases.forEach(b=>b.setAttribute('aria-pressed',String(key===b.dataset.run)));
  dual.pause();
  $('dualError').hidden=true;$('dualBusy').hidden=true;
  const file='media/screening/'+key;
  $('dualOpen').href=file+'.mp4';
  seek.max=current.size-1;
  if(dual.getAttribute('src')!==file+'.mp4'){
   dual.poster=file+'.jpg';
   dual.preload='none';
   dual.src=file+'.mp4';
   dual.playbackRate=1;$('dualSpeed').textContent='1×';
  }
  buildStrip();
  translate();
  if(wasPlaying)play(dual);
 }
 runCases.forEach(b=>b.onclick=()=>{
  showRun(b.dataset.run);
  selectQuery('run',b.dataset.run);
 });
 videos.push(dual);observer.observe(dual);
 let oldFrame=-1,stage=-1,raf=0;
 function dualState(){
  const paused=dual.paused||dual.ended;
  $('dualPlay').innerHTML=icon(paused?'play':'pause');
  $('dualPlay').setAttribute('aria-label',t(paused?['Play both cameras','播放双机位']:['Pause','暂停']));
  if(paused)cancelAnimationFrame(raf);
 }
 function update(){
  const frame=Math.min(+seek.max,Math.floor(20*(previewTime||dual.currentTime)+.0001));
  if(frame===oldFrame)return;
  oldFrame=frame;
  range(seek,frame);
  clock.textContent=stamp(frame/20)+' / '+stamp(+seek.max/20);
  const called=current.calls.findLastIndex(c=>c[0]<=frame/20);
  for(const [index,b] of Array.from(callTrack.children).entries()){
   if(b.classList.contains('isNow')!==(index===called))b.classList.toggle('isNow',index===called);
  }
  seek.setAttribute('aria-valuetext',(frame/20).toFixed(2)+t([' seconds',' 秒']));
  const i=phaseIndex(frame/20);
  if(stage!==i){
   stage=i;
   $('runNow').textContent=previewTime?t(['Preview','预览']):t(phases[i][1]);
   jumps.forEach((b,k)=>b.classList.toggle('isNow',k===i));
  }
  const still=Math.max(0,frameTimes.findLastIndex(s=>s<=frame/20));
  stills.forEach((button,k)=>button.setAttribute('aria-current',k===still?'true':'false'));
 }
 function tick(){
  cancelAnimationFrame(raf);
  update();if(!dual.paused&&!dual.ended)raf=requestAnimationFrame(tick);
 }
 function move(seconds){
  previewTime=0;stage=oldFrame=-1;
  dual.currentTime=seconds;
  if(dual.readyState===0)dual.preload='metadata';
  update();
 }
 function showAngle(angle){
  $('dualRun').dataset.lens=angle;
  angles.forEach(button=>button.setAttribute('aria-pressed',String(angle===button.dataset.angle)));
 }
 for(const b of angles)b.onclick=()=>showAngle(b.dataset.angle);
 const narrow=matchMedia('(max-width:680px)');
 showAngle(narrow.matches?'scene':'both');
 narrow.addEventListener('change',()=>showAngle(narrow.matches?'scene':'both'));
 function toggleDual(){
  if(dual.paused)play(dual);else dual.pause();
 }
 dual.controls=false;
 $('dualControl').hidden=false;
 $('dualPlay').onclick=dual.onclick=toggleDual;
 dual.onplay=()=>{previewTime=0;stage=oldFrame=-1;pauseOthers(dual);dualState();tick()};
 dual.onpause=dual.onended=()=>{dualState();update()};
 dual.ontimeupdate=dual.onloadedmetadata=update;
 dual.onwaiting=dual.onseeking=()=>{if(!dual.paused||dual.seeking)$('dualBusy').hidden=false};
 dual.onseeked=dual.oncanplay=dual.onplaying=()=>{$('dualBusy').hidden=true;update()};
 dual.onerror=()=>{$('dualBusy').hidden=true;$('dualError').hidden=false};
 $('dualError').querySelector('button').onclick=()=>{$('dualError').hidden=true;dual.load();play(dual)};
 $('dualSpeed').onclick=()=>{
  dual.playbackRate=dual.playbackRate===1?.5:dual.playbackRate===.5?2:1;
  $('dualSpeed').textContent=dual.playbackRate+'×';
 };
 $('dualWide').onclick=async()=>{
  const box=$('dualRun');
  try{
   if(document.fullscreenElement)await document.exitFullscreen();
   else if(box.requestFullscreen)await box.requestFullscreen();
   else if(dual.webkitEnterFullscreen)dual.webkitEnterFullscreen();
   else location.href=dual.src;
  }catch{location.href=dual.src}
 };
 seek.oninput=()=>move(+seek.value/20);
 for(const link of document.querySelectorAll('[data-start]')){
  link.addEventListener('click',e=>{
   if(e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return;
   e.preventDefault();visit('complete');
   const key=link.dataset.replay||'delivery';
   showRun(key);selectQuery('run',key);
   showAngle(link.id==='screenHand'?'wrist':narrow.matches?'scene':'both');
   move(+link.dataset.start);play(dual);
   $('dualPlay').focus({preventScroll:true});
  });
 }
 function translate(){
  labelRun();
  dual.setAttribute('aria-label',t(['Scene and wrist, both deliveries','双机位同步播放两件包裹的完整交付']));
  $('pairLayout').setAttribute('aria-label',t(['Camera','机位']));
  $('dualWide').setAttribute('aria-label',t(['Toggle fullscreen','切换全屏']));
  $('dualSpeed').title=t(['Playback speed','播放倍速']);
  seek.setAttribute('aria-label',t(['Frame','录像帧']));
  strip.setAttribute('aria-label',t(['Recorded moments','录像关键帧']));
  stills.forEach((b,k)=>{
   const s=frameTimes[k];
   b.setAttribute('aria-label',t(phases[phaseIndex(s)][1])+' · '+s+t([' seconds',' 秒']));
  });
  jumps.forEach((b,i)=>{b.textContent=t(phases[i][1])});
  stage=oldFrame=-1;wallState();menuState(false);dualState();update();
 }
 document.addEventListener('showcase-language',translate);
 const startRun=url.searchParams.get('run');
 showRun(Object.hasOwn(runSet,startRun)?startRun:'recover');
})();

(() => {
 if(typeof cartonStudy==='undefined'||typeof cartonDecisions==='undefined')return;
 const arms=['A','B','C'];
 const names={A:['Rules','固定规则'],B:['Plan once','看图一次'],C:['Can replan','可重规划']};
 const formatGrip=g=>t(g==='power'?['Power grip','包握']:['Pinch','捏取']);
 const speed=s=>t(s==='normal'?['Normal','常速']:['Slow','慢速']);
 const kind=m=>t(m==='offline'?['Paused','暂停计时']:['Real time','实时计时']);
 const percentage=x=>Math.round(100*x)+'%';
 const trials=cartonDecisions.map(d=>{
  const row=cartonStudy.find(r=>r.layout===d.layout&&r.arm===d.arm&&r.clock===d.clock);
  return row&&{...d,score:row.score,won:row.delivered,seconds:row.requests[0]?.seconds};
 });
 if(trials.length!==59||trials.some(r=>!r||![20,50].includes(r.score)||!Number.isFinite(r.closure)))return;
 const label=r=>r.arm+' · '+kind(r.clock)+' · '+t(['Layout ','场景 '])+String(r.layout).padStart(2,'0');
 const wait=r=>r.arm==='A'?t(['No model call','未调用模型']):r.seconds.toFixed(1)+t([' s wait',' 秒等待']);
 const describe=r=>[formatGrip(r.grip),t(['Closure ','闭合度 '])+percentage(r.closure),speed(r.speed),wait(r)].join(' · ');
 function match(){
  const selected=+$('gridClips').dataset.current;
  const rows=arms.map(a=>trials.find(r=>r.layout===selected&&r.arm===a&&r.clock==='offline'));
  if(!rows.every(Boolean))return;
  $('gridIntents').innerHTML=rows.map(r=>
   '<div><p><b>'+formatGrip(r.grip)+'</b><span>'+speed(r.speed)+'</span></p>'+
   '<p><span>'+t(['Closure','闭合度'])+'</span><strong>'+percentage(r.closure)+'</strong></p>'+
   '<div class="clasp"><i style="width:'+percentage(r.closure)+'"></i></div><small>'+wait(r)+'</small></div>'
  ).join('');
 }
 const pane=$('choicePane'),read=$('choiceRead');
 const filters=[...$('choiceTabs').querySelectorAll('button')];
 let chosen=trials.find(r=>r.arm==='B'&&r.layout===2&&r.clock==='offline');
 let clock='all';
 function pick(r,focus=false){
  chosen=r;
  for(const button of pane.querySelectorAll('button')){
   const active=button.trial===r;
   button.setAttribute('aria-pressed',String(active));
   button.tabIndex=active?0:-1;
   if(active&&focus)button.focus({preventScroll:true});
  }
  read.innerHTML='<b>'+label(r)+'</b><span>'+describe(r)+'</span><strong>'+r.score+'/100</strong>';
 }
 function draw(){
  $('choiceTabs').setAttribute('aria-label',t(['Timing condition','计时条件']));
  filters.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.clock===clock)));
  const sample=trials.filter(r=>clock==='all'||r.clock===clock);
  if(!sample.includes(chosen))chosen=sample.find(r=>r.arm===chosen.arm&&r.layout===chosen.layout)||sample[0];
  pane.replaceChildren();
  for(const arm of arms){
   const rows=sample.filter(r=>r.arm===arm);
   const head=document.createElement('p');
   head.innerHTML='<b>'+arm+'</b> '+t(names[arm])+'<small>'+t(['Dry deliveries','干燥交付'])+' · '+rows.filter(r=>r.won).length+'/'+rows.length+'</small>';
   const chart=document.createElement('div');
   chart.className='pickPlot';
   chart.setAttribute('role','group');
   chart.setAttribute('aria-label',arm+' · '+t(names[arm]));
   chart.innerHTML='<div class="pickAxis"><span>65%</span><span>55%</span><span>45%</span></div>';
   for(let i=1;i<=15;i++){
    const column=document.createElement('div');
    column.className='oneSetup';
    column.innerHTML='<span>'+String(i).padStart(2,'0')+'</span>';
    for(const r of rows.filter(r=>r.layout===i).sort((a,b)=>a.clock.localeCompare(b.clock))){
     const b=document.createElement('button');
     b.trial=r;
     b.type='button';
     b.innerHTML='<i class="choiceMark '+r.grip+(r.won?' win':'')+'"></i>';
     b.style.setProperty('--clamp',((65-Math.round(r.closure*100))*5)+'%');
     b.setAttribute('aria-label',label(r)+' · '+describe(r)+' · '+r.score+'/100');
     b.onclick=()=>pick(r);
     b.onfocus=()=>pick(r);
     column.append(b);
    }
    chart.append(column);
   }
   pane.append(head,chart);
  }
  pick(chosen);
 }
 pane.addEventListener('keydown',e=>{
  const buttons=[...pane.querySelectorAll('button')];
  const n=buttons.indexOf(e.target);
  if(n<0)return;
  const way={ArrowLeft:-1,ArrowRight:1,ArrowUp:-1,ArrowDown:1,Home:-n,End:buttons.length-n-1}[e.key];
  if(way===undefined)return;
  e.preventDefault();
  pick(buttons[(n+way+buttons.length)%buttons.length].trial,true);
 });
 [...$('choiceMove').children].forEach((button,i)=>{
  button.onclick=()=>{
   const list=[...pane.querySelectorAll('button')].map(b=>b.trial);
   pick(list[(list.indexOf(chosen)+(i?1:-1)+list.length)%list.length]);
  };
 });
 filters.forEach(b=>b.onclick=()=>{clock=b.dataset.clock;draw()});
 document.addEventListener('carton-layout',match);
 document.addEventListener('showcase-language',()=>{draw();match()});
 match();draw();
 $('decisionChart').hidden=false;
})();

(() => {
 const destinations=Array.from($('siteNav').querySelectorAll('a[href^="#"]'));
 function activeLink(){
  const point=innerHeight*.32;
  const current=destinations.filter(link=>{
   const target=$(link.hash.slice(1));
   return target?.getClientRects().length&&target.getBoundingClientRect().top<point;
  }).at(-1);
  for(const link of destinations){
   if(link===current)link.setAttribute('aria-current','location');
   else link.removeAttribute('aria-current');
  }
 }
 let ticked=false;
 function updateLocation(){
  if(ticked)return;
  ticked=true;
  requestAnimationFrame(()=>{activeLink();ticked=false});
 }
 document.addEventListener('scroll',updateLocation,{passive:true});
 document.addEventListener('DOMContentLoaded',updateLocation);
 document.addEventListener('showcase-language',updateLocation);
 window.addEventListener('resize',updateLocation);
 activeLink();
})();
