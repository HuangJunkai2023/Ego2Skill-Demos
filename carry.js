(()=>{
 'use strict';
 const $=id=>document.getElementById(id);
 const views={
  scene:{movie:'media/carry/scene.mp4?v=3be1545b37bc',cover:'media/carry/scene.jpg?v=c311a48db753'},
  wrist:{movie:'media/carry/wrist.mp4?v=1009ef1058f1',cover:'media/carry/wrist.jpg?v=c16f174d9bdb'}
 };
 const params=new URL(location.href).searchParams;
 let zh=params.get('lang')==='zh';
 if(!params.has('lang')){
  try{
   const from=new URL(document.referrer||location.href);
   const previous=from.origin===location.origin&&from.pathname!==location.pathname&&from.searchParams.get('lang');
   zh=(previous||localStorage.getItem('ego.lang'))==='zh';
  }catch{}
 }
 const t=(en,cn)=>zh?cn:en;
 const copy=[...document.querySelectorAll('[data-z]')].map(el=>[el,el.textContent]);
 const deck=$('player'),cursor=$('cursor'),play=$('playback'),rate=$('rate');
 const fps=20,last=Number(cursor.max),cue=109;
 const panels=[...document.querySelectorAll('[data-lane]')].map((button,i)=>{
  const canvas=button.querySelector('canvas');
  return {button,canvas,ctx:canvas.getContext('2d',{alpha:false}),i};
 });
 const camera=[...$('camera').querySelectorAll('button')];
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const lowData=()=>navigator.connection?.saveData||['2g','slow-2g'].includes(navigator.connection?.effectiveType);
 let view=['scene','wrist'].includes(params.get('view'))?params.get('view'):'close',solo=0,film=$('reel'),poster;
 const media=key=>key==='wrist'?views.wrist:views.scene;
 let frame=0,speed=1,wanted=false,busy=false,broken=false,manual=false,primed=false;
 let timer=0,paintId=0;
 const label=(el,text)=>el.setAttribute('aria-label',text);
 const glyph=(el,id)=>el.querySelector('use').setAttribute('href','#'+id);
 function appearance(){
  camera.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===view)));
  for(const {button,i} of panels){
   const large=solo===i+1;
   button.hidden=solo!==0&&!large;
   button.setAttribute('aria-pressed',String(large));
   const text=large?t('Show all three','三局同屏'):t('Enlarge run '+(i+1),'放大第 '+(i+1)+' 局');
   button.title=text;
   label(button,[text,button.querySelector('.outcome span').textContent,t('100 points','100 分')].join(' · '));
   glyph(button,large?'contract':'expand');
  }
  $('film').dataset.mode=solo||'all';
  $('restore').hidden=!solo;
  $('hint').hidden=!!solo;
  $('loading').hidden=!busy;
  $('fault').hidden=!broken;
  glyph(play,wanted?'pause':frame===last?'replay':'play');
  label(play,wanted?t('Pause','暂停'):frame===last?t('Play again','重播'):t('Play','播放'));
  rate.textContent=speed+'×';
  label(rate,t('Playback speed ','播放倍速 ')+rate.textContent);
  const full=!!document.fullscreenElement||deck.classList.contains('expanded');
  glyph($('wide'),full?'contract':'expand');
  label($('wide'),full?t('Exit fullscreen','退出全屏'):t('Fullscreen','全屏'));
 }
 function timecode(n){
  frame=Math.min(last,Math.max(0,n));
  cursor.value=frame;
  $('now').textContent=(frame/fps).toFixed(2)+' s';
  cursor.setAttribute('aria-valuetext',(frame/fps).toFixed(2)+t(' seconds',' 秒'));
 }
 function localize(){
  document.documentElement.lang=zh?'zh-CN':'en';
  for(const [el,en] of copy)el.textContent=zh?el.dataset.z:en;
  document.title=$('headline').textContent+' · Ego2Skill';
  label($('language'),t('切换中文','Switch to English'));
  label($('camera'),t('Camera','机位'));
  label($('lanes'),t('Enlarge a run','选择要放大的场次'));
  label(cursor,t('Clip time','片段时间'));
  for(const [id,path] of Object.entries({return:'index.html#carryLink',results:'index.html#pairResults',other:'descent.html',credits:'credits.html#carry'})){
   const [file,hash]=path.split('#');
   $(id).href=file+'?lang='+(zh?'zh':'en')+(hash?'#'+hash:'');
  }
  timecode(frame);appearance();
 }
 function remember(){
  if(location.protocol==='file:')return;
  const url=new URL(location.href);
  url.searchParams.set('lang',zh?'zh':'en');
  url.searchParams.set('view',view);
  history.replaceState(null,'',url);
 }
 function draw(source){
  const w=(source.videoWidth||source.naturalWidth)/3;
  const h=source.videoHeight||source.naturalHeight;
  if(!w||!h)return;
  for(const {i,ctx,canvas,button} of panels){
   if(button.hidden)continue;
   if(view==='close')ctx.drawImage(source,i*w+136,170,320,240,0,0,canvas.width,canvas.height);
   else ctx.drawImage(source,i*w,0,w,h,0,0,canvas.width,canvas.height);
  }
 }
 function repaint(){
  if(primed&&film.readyState>=2&&!film.seeking)draw(film);
  else if(poster?.complete&&poster.naturalWidth)draw(poster);
 }
 function clean(){
  clearTimeout(timer);timer=0;
  cancelAnimationFrame(paintId);paintId=0;
  busy=false;
 }
 function pause(){
  wanted=false;clean();
  film.pause();appearance();
 }
 function fault(){
  broken=true;pause();
 }
 function waiting(){
  if(busy||broken)return;
  busy=true;appearance();
  timer=setTimeout(fault,12000);
 }
 function render(){
  if(film.readyState<2||film.seeking||broken)return;
  timecode(Math.floor(film.currentTime*fps+.001));
  draw(film);
 }
 function tick(){
  if(film.paused||!wanted||broken)return;
  const n=Math.min(last,Math.floor(film.currentTime*fps+.001));
  if(n!==frame&&!film.seeking)render();
  paintId=requestAnimationFrame(tick);
 }
 function advance(v){
  if(v!==film||!primed||broken||v.seeking||v.readyState<2)return;
  render();
  if(wanted&&v.readyState<3&&!v.ended)return;
  clean();appearance();
  if(!wanted)return;
  if(!v.paused){tick();return}
  if(document.hidden){pause();return}
  v.play().catch(e=>{
   if(v!==film||e.name==='AbortError')return;
   if(e.name==='NotAllowedError')pause();
   else fault();
  });
 }
 function load(){
  const prior=film;
  const v=film=prior.cloneNode(false);
  v.removeAttribute('src');
  v.muted=true;
  prior.replaceWith(v);prior.pause();prior.removeAttribute('src');prior.load();
  primed=false;broken=false;
  waiting();
  v.onloadedmetadata=()=>{
   if(v!==film||broken)return;
   primed=true;
   v.playbackRate=speed;
   if(frame)v.currentTime=frame/fps;
   advance(v);
  };
  v.onloadeddata=v.oncanplay=v.onseeked=()=>advance(v);
  v.onplaying=()=>{
   if(v!==film)return;
   if(!wanted){v.pause();return}
   clean();appearance();render();tick();
  };
  v.onwaiting=()=>{if(v===film&&wanted)waiting()};
  v.onended=()=>{if(v===film){render();pause()}};
  v.onerror=()=>{if(v===film&&v.error)fault()};
  v.preload='auto';v.src=media(view).movie;
 }
 function seek(n,run){
  wanted=run;timecode(n);
  if(broken||!film.hasAttribute('src')){load();return}
  if(!primed){waiting();appearance();return}
  film.pause();waiting();
  film.currentTime=frame/fps;
  if(!film.seeking)advance(film);
  appearance();
 }
 function change(next,run){
  if(poster&&media(next)===media(view)){
   view=next;appearance();repaint();return;
  }
  const hadSource=film.hasAttribute('src');
  pause();view=next;broken=false;wanted=run;
  poster=new Image();
  poster.onload=()=>{if(!primed)draw(poster)};
  poster.src=media(view).cover;
  if(hadSource||run)load();
  appearance();
 }
 function enlarge(n){
  solo=n;
  appearance();repaint();
 }
 for(const {button,i} of panels)button.onclick=()=>enlarge(solo?0:i+1);
 $('restore').onclick=()=>{
  const origin=panels[solo-1]?.button;
  enlarge(0);origin?.focus({preventScroll:true});
 };
 camera.forEach(button=>button.onclick=()=>{
  if(view===button.dataset.view)return;
  change(button.dataset.view,wanted);remember();
 });
 play.onclick=()=>{
  manual=true;
  if(wanted)pause();
  else seek(frame===last?0:frame,true);
 };
 cursor.oninput=()=>{manual=true;seek(+cursor.value,wanted)};
 rate.onclick=()=>{
  speed=speed===1?.5:speed===.5?.25:1;
  film.playbackRate=speed;appearance();
 };
 $('slip').onclick=()=>{
  manual=true;enlarge(0);speed=.5;film.playbackRate=speed;
  seek(cue,true);
 };
 $('retry').onclick=()=>{manual=true;seek(frame,true);play.focus({preventScroll:true})};
 $('language').onclick=()=>{
  zh=!zh;
  try{localStorage.setItem('ego.lang',zh?'zh':'en')}catch{}
  localize();remember();
 };
 $('wide').onclick=async()=>{
  if(document.fullscreenElement)await document.exitFullscreen();
  else if(deck.classList.contains('expanded'))deck.classList.remove('expanded');
  else if(deck.requestFullscreen){
   try{await deck.requestFullscreen()}catch{deck.classList.add('expanded')}
  }else deck.classList.add('expanded');
  appearance();
 };
 document.addEventListener('fullscreenchange',appearance);
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&deck.classList.contains('expanded')){deck.classList.remove('expanded');appearance()}
 });
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
 addEventListener('pagehide',pause);
 const guard=()=>{if(!manual&&(motion.matches||lowData()))pause()};
 motion.addEventListener('change',guard);
 navigator.connection?.addEventListener?.('change',guard);
 new IntersectionObserver(([entry])=>{if(!entry.isIntersecting&&wanted&&!document.fullscreenElement)pause()}).observe($('film'));
 localize();
 change(view,!document.hidden&&!motion.matches&&!lowData());
})();
