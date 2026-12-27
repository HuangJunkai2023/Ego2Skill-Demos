(()=>{
'use strict';
const films={"table":"media/descent/room.mp4?v=973b5664b6ce","wrist":"media/descent/finger.mp4?v=6c23a5ace061"};
const $=id=>document.getElementById(id);
const v=$('pair'), stage=$('stage'), player=$('player'), column=$('column');
const ctx=column.getContext('2d',{alpha:false});
const url=new URL(location.href);
const q=url.searchParams;
let zh=q.get('lang')==='zh';
if(!q.has('lang')){
 try{
  const ref=new URL(document.referrer||location.href);
  const previous=ref.origin===location.origin&&ref.pathname!==location.pathname&&ref.searchParams.get('lang');
  zh=(previous||localStorage.getItem('ego.lang'))==='zh';
 }catch{}
}
const t=list=>list[zh?1:0];
const fixed=[...document.querySelectorAll('[data-z]')].map(el=>[el,el.textContent]);
const views=['table','wrist'];
let view=q.get('view')==='table'?'table':'wrist';
const results={"last":78,"peak":[63.671,0.455],"points":[[[0,0.0],[4,0.326],[8,0.423],[12,1.237],[16,3.66],[20,6.67],[24,24.048],[28,63.671],[32,62.461],[36,62.535],[40,62.575],[44,62.425],[48,62.211]],[[0,0.0],[4,0.056],[8,0.04],[12,0.039],[16,0.029],[20,0.066],[24,0.034],[28,0.095],[32,0.098],[36,0.116],[40,0.062],[44,0.028],[48,0.103],[52,0.087],[56,0.056],[60,0.324],[61,0.455]]],"scores":[100,100],"start":[1230,1314]};
const story={
 title:['Two perfect scores. One slip.','都得了满分，哪一局滑了？'],
 text:['Wrist or fixed view of two simulated deliveries. At normal speed the parcel slips out. On the slower run the hand sets it down before opening.','仿真中的两次交付，可切换腕部和固定机位。常速时扁包滑出，慢速时放稳后才开始松手。'],
 start:results.start, last:results.last, scores:results.scores,
 labels:[['Normal','常速'],['Slow','慢速']],
 sync:['Both clips start as the hand begins to lower the parcel. The clocks show simulation time, 61.50–65.40 s and 65.70–69.60 s. The slider tracks elapsed time. Playback changes both speeds together.',
       '两路从各自开始下放的时刻对齐，画面标注仿真时间。常速片段为 61.50–65.40 秒，慢速片段为 65.70–69.60 秒。进度条显示下放开始后经过的时间，倍速同时作用于两路。'],
 marks:[
  [0,['Lowering','开始下放'],['Watch the green fingertips. Each run eventually earns 100 points for the full task.','留意绿色指尖。两局的最终原生得分都是 100 分。']],
  [24,['Grip lost','失去夹持'],['The parcel slides away from the fingertips in the normal run. The slower hand still holds it.','常速下，扁包正在滑离绿色指尖。慢速下，手仍握着扁包。']],
  [28,['Peak shift','横移峰值'],['At 1.40 s, the normal run peaks at 63.671 mm. At that instant the slower run measures 0.095 mm.','下放到 1.40 秒，常速局的相对横移达到峰值 63.671 毫米。此时慢速局为 0.095 毫米。']],
  [64,['Release','主动松手'],['The slower hand starts to open after confirming support. The other parcel slipped onto the target without a deliberate release. Both earn full marks.','慢速局确认放稳后开始松手。常速局没有主动松手，扁包滑到了目标垫上。两个结果都获满分。']]
 ]
};
const data=()=>story;
const sampleAt=(series,n)=>series.reduce((best,item)=>item[0]<=n?item:best,series[0]);
const ticks=[...new Set(results.points.flatMap(s=>s.map(([n])=>n)))].sort((a,b)=>a-b);
const xmlns='http://www.w3.org/2000/svg';
function makeLine(id,points){
 const group=$(id),line=document.createElementNS(xmlns,'polyline');
 line.setAttribute('points',points.map(([x,y])=>(x*10)+','+(68-y)).join(' '));
 group.append(line);
 for(const [x,y] of points){
  const dot=document.createElementNS(xmlns,'circle');
  dot.setAttribute('cx',x*10);dot.setAttribute('cy',68-y);dot.setAttribute('r',2.7);dot.dataset.frame=x;
  group.append(dot);
 }
}
function readGraph(n){
 $('timeLine').setAttribute('transform','translate('+(n*10)+' 0)');
 const current=results.points.map(series=>sampleAt(series,n));
 for(const [side,[x,shift]] of current.entries()){
  const label=side?'slowPoint':'normalPoint', series=side?'slowLine':'regularLine';
  const value=fmt(x)+' s · '+shift.toFixed(3)+' mm';
  if($(label).value!==value){
   $(label).value=value;
   for(const dot of $(series).querySelectorAll('circle')){
    const active=Number(dot.dataset.frame)===x;
    dot.classList.toggle('sample',active);
    dot.setAttribute('r',active?4.8:2.7);
   }
  }
 }
 const readout=t(['Normal ','常速 '])+$('normalPoint').value+t([', slow ','，慢速 '])+$('slowPoint').value;
 $('cursor').setAttribute('aria-valuetext',fmt(n)+t([' s since lowering began. ',' 秒，下放开始后。'])+readout);
 $('samples').setAttribute('aria-valuenow',Math.max(...current.map(point=>point[0])));
 $('samples').setAttribute('aria-valuetext',readout);
}
function setupGraph(){
 makeLine('regularLine',results.points[0]);
 makeLine('slowLine',results.points[1]);
 $('normalPeak').textContent=results.peak[0].toFixed(3);$('slowPeak').textContent=results.peak[1].toFixed(3);
 $('samples').addEventListener('keydown',e=>{
  const step=+e.currentTarget.getAttribute('aria-valuenow');
  const current=ticks.indexOf(step);
  const actions={Home:0,End:ticks.length-1,ArrowLeft:current-1,ArrowDown:current-1,ArrowUp:current+1,ArrowRight:current+1};
  if(!(e.key in actions)||e.ctrlKey||e.altKey||e.metaKey)return;
  e.preventDefault();e.stopPropagation();
  seek(ticks[Math.max(0,Math.min(actions[e.key],ticks.length-1))],false);
 });
 $('trace').addEventListener('click',e=>{
  if(e.target.dataset.frame!==undefined){seek(+e.target.dataset.frame,true);return}
  const rect=$('trace').getBoundingClientRect();
  const x=(e.clientX-rect.left)*results.last/rect.width;
  const target=ticks.reduce((a,b)=>Math.abs(a-x)<=Math.abs(b-x)?a:b);
  seek(target,true);
 });
 const fitDots=()=>{
  const area=$('trace').getBoundingClientRect();
  if(!area.width||!area.height)return;
  const sx=(780/area.width)/(72/area.height);
  for(const el of $('trace').querySelectorAll('circle')){
   const cx=Number(el.getAttribute('cx'));
   el.setAttribute('transform','translate('+cx+' 0)scale('+sx+' 1)translate('+(-cx)+' 0)');
  }
 };
 fitDots();
 if('ResizeObserver' in window)new ResizeObserver(fitDots).observe($('trace'));
 else window.addEventListener('resize',fitDots);
}

const clip=n=>Math.min(data().last,Math.max(0,Math.round(Number(n)||0)));
const fmt=n=>(n/20).toFixed(2);
let index=clip(q.get('frame')), token=0, ready=false, waiting=false, running=false, speed=.5;
let loadingTimer=0, sample=null, lastMark=-1, shareTimer=0, visible=true, autoResume=false;
const narrow=matchMedia('(max-width:660px)');
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const frameAPI=typeof v.requestVideoFrameCallback==='function';
const elapsed=()=>clip(Math.floor(v.currentTime*20+.0001));
const text=(id,words)=>$(id).textContent=t(words);
const label=(id,words)=>$(id).setAttribute('aria-label',t(words));
const choose=(list,selection)=>list.forEach(id=>$(id).setAttribute('aria-pressed',String(id===selection)));
const glyph=(id,name)=>$(id).querySelector('use').setAttribute('href','#'+name);
function address(frame){
 const u=new URL(location.href);
 u.search='';u.hash='';
 u.searchParams.set('lang',zh?'zh':'en');
 u.searchParams.set('view',view);
 if(frame!==undefined)u.searchParams.set('frame',String(frame));
 return u;
}
function sync(){
 if(location.protocol!=='file:')history.replaceState(null,'',address(index));
 $('fallback').hidden=true;
}
function icon(){
 const atEnd=index===data().last;
 glyph('playback',running?'pause':atEnd?'again':'play');
 label('playback',running?['Pause','暂停']:atEnd?['Replay','重播']:['Play','播放']);
 $('before').disabled=index<=0;
 $('after').disabled=index>=data().last;
 $('rate').textContent=speed+'×';
 label('rate',['Change speed, now '+speed+'×','调整速度，当前 '+speed+' 倍速']);
}
function paint(n,announce=false){
 index=clip(n);
 const d=data();
 $('now').textContent=fmt(index)+' s';
 $('aClock').textContent=fmt(index+d.start[0])+' s';
 $('bClock').textContent=fmt(index+d.start[1])+' s';
 $('cursor').value=String(index);
 readGraph(index);
 let current=0;
 for(let i=1;i<d.marks.length;i++)if(index>=d.marks[i][0])current=i;
 if(current!==lastMark){
  lastMark=current;
  [...$('chapters').children].forEach((button,i)=>button.setAttribute('aria-current',String(current===i)));
  text('reading',d.marks[current][2]);
 }
 if(announce)$('spoken').textContent=$('reading').textContent;
 icon();
}
function columnMode(){
 stage.classList.toggle('stacked',!!ctx&&narrow.matches);
 draw();
}
function draw(){
 if(!ctx||!narrow.matches||v.readyState<2||!v.videoWidth)return;
 ctx.drawImage(v,0,0,420,280,0,0,420,280);
 ctx.drawImage(v,420,0,420,280,0,280,420,280);
}
function sampleFrame(revision){
 if(revision!==token||!running)return;
 const update=(now,meta)=>{
  if(revision!==token||!running)return;
  if(!v.seeking){
   draw();
   const next=frameAPI?Math.round(meta.mediaTime*20):elapsed();
   if(clip(next)!==index)paint(next);
  }
  sampleFrame(revision);
 };
 sample=frameAPI?v.requestVideoFrameCallback(update):requestAnimationFrame(update);
}
function stopFrame(){
 if(sample===null)return;
 if(frameAPI)v.cancelVideoFrameCallback(sample);
 else cancelAnimationFrame(sample);
 sample=null;
}
function localize(){
 const d=data();
 document.documentElement.lang=zh?'zh-CN':'en';
 document.title=t(d.title)+' · Ego2Skill';
 for(const [el,en] of fixed)el.textContent=zh?el.dataset.z:en;
 $('return').href='index.html?lang='+(zh?'zh':'en')+'#demos';
 $('results').href='index.html?lang='+(zh?'zh':'en')+'#pairResults';
 label('language',['切换中文','Switch to English']);
 label('camera',['Camera','机位']);
 label('cursor',['Time from start of descent','下放开始后经过的时间']);label('pair',d.text);
 label('before',['Previous frame','上一帧']);label('after',['Next frame','下一帧']);
 label('wide',['Toggle fullscreen','切换全屏']);label('chapters',['Jump to a frame','跳至关键帧']);
 label('fallback',['Link to this frame','此刻的链接']);
 text('title',d.title);text('left',d.labels[0]);text('right',d.labels[1]);
 $('leftScore').textContent=d.scores[0]+t([' pts',' 分']);$('rightScore').textContent=d.scores[1]+t([' pts',' 分']);
 text('sync',d.sync);
 choose(views,view);
 $('cursor').max=d.last;
 const buttons=d.marks.map(([at,title])=>{
  const button=document.createElement('button'),time=document.createElement('time'),name=document.createElement('span');
  button.type='button';time.textContent=fmt(at)+' s';name.textContent=t(title);
  button.append(time,name);
  button.onclick=()=>seek(at,true);
  return button;
 });
 $('chapters').replaceChildren(...buttons);
 lastMark=-1;paint(index);
}
function fail(){
 if($('error').hidden===false)return;
 clearTimeout(loadingTimer);
 waiting=ready=running=false;stopFrame();v.pause();
 $('pending').hidden=true;$('error').hidden=false;stage.dataset.state='error';icon();
}
function pause(){
 waiting=running=autoResume=false;v.pause();stopFrame();icon();
}
function play(){
 autoResume=false;
 if(!ready){waiting=true;return}
 if(index===data().last||stage.dataset.state==='blocked'){
  v.currentTime=0;paint(0);
 }
 if(document.hidden||!visible){autoResume=true;return}
 const revision=token;
 stage.dataset.state='normal';
 v.playbackRate=speed;
 v.play().catch(e=>{
  if(revision!==token||e.name==='AbortError')return;
  running=false;stopFrame();stage.dataset.state='blocked';icon();
 });
}
function seek(n,announce=false){
 pause();stage.dataset.state='normal';paint(n,announce);
 if(ready)v.currentTime=(index+.1)/20;
 sync();
}
function install(autoplay){
 pause();
 token++;
 const revision=token;
 ready=false;waiting=autoplay;
 $('error').hidden=true;
 $('pending').hidden=false;
 stage.dataset.state='normal';
 stage.dataset.view=view;
 clearTimeout(loadingTimer);
 loadingTimer=setTimeout(()=>{if(revision===token&&!ready)fail()},18000);
 v.src=films[view];
 v.preload='auto';
 v.onloadedmetadata=()=>{
  if(revision!==token)return;
  if(Math.abs(v.duration-(data().last+1)/20)>.005||v.videoWidth!==840||v.videoHeight!==280){fail();return}
  if(index)v.currentTime=(index+.1)/20;
 };
 v.oncanplay=()=>{
  if(ready||revision!==token||!$('error').hidden||v.seeking)return;
  if(index!==elapsed()){v.currentTime=(index+.1)/20;return}
  ready=true;
  clearTimeout(loadingTimer);
  draw();paint(index);
  $('pending').hidden=true;
  if(waiting){waiting=false;play()}
  else stage.dataset.state=index?'normal':'idle';
 };
 v.onerror=()=>{if(revision===token&&v.error)fail()};
 v.load();
}
v.onplaying=()=>{
 if(!ready||document.hidden||!visible){v.pause();return}
 running=true;stage.dataset.state='normal';stopFrame();sampleFrame(token);icon();
};
v.onpause=()=>{
 if(!v.paused)return;
 running=false;stopFrame();icon();
};
v.onseeked=()=>{if(ready&&!v.seeking){draw();paint(elapsed())}};
v.onended=()=>{if(!v.ended||!ready)return;pause();draw();paint(data().last);sync()};
function toggle(){
 if(!$('error').hidden)return;
 if(running||!v.paused)seek(index);else play();
}
$('tap').onclick=$('playback').onclick=toggle;
$('before').onclick=()=>seek(index-1,true);
$('after').onclick=()=>seek(index+1,true);
$('cursor').oninput=e=>seek(+e.target.value);
$('cursor').onchange=()=>paint(index,true);
$('rate').onclick=()=>{speed=speed===1 ? .5 : speed===.5 ? .25 : 1;v.playbackRate=speed;icon()};
$('retry').onclick=()=>install(true);
for(const id of views)$(id).onclick=()=>{
 if(view===id)return;
 const resume=running||waiting;
 view=id;choose(views,id);sync();install(resume);
};
$('language').onclick=()=>{
 zh=!zh;try{localStorage.setItem('ego.lang',zh?'zh':'en')}catch{}
 localize();sync();
};
$('share').onclick=async()=>{
 if(running)seek(index);
 sync();
 const here=address(index).href;
 clearTimeout(shareTimer);
 try{
  await navigator.clipboard.writeText(here);
  text('shareText',['Link copied','链接已复制']);
 }catch{
  const field=$('fallback');
  field.hidden=false;field.value=here;field.focus();field.select();
  text('shareText',['Copy link below','请复制下方链接']);
 }
 shareTimer=setTimeout(()=>text('shareText',['Share frame','分享此刻']),3500);
};
$('wide').onclick=async()=>{
 if(player.classList.contains('expanded')){player.classList.remove('expanded');return}
 try{
  if(document.fullscreenElement)await document.exitFullscreen();
  else await player.requestFullscreen();
 }catch{player.classList.add('expanded')}
};
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){player.classList.remove('expanded');return}
 if(e.target.closest('button,a,summary')||e.target.tagName==='INPUT'||e.target.tagName==='BUTTON'||e.ctrlKey||e.metaKey||e.altKey)return;
 if(e.key===' '&&e.target===document.body){e.preventDefault();toggle()}
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();seek(index+(e.key==='ArrowLeft'?-1:1),true)}
});
function visibility(){
 if(document.hidden||!visible){
  if(running||!v.paused){pause();autoResume=true}
 }else if(autoResume&&!motion.matches)play();
}
document.addEventListener('visibilitychange',visibility);
if('IntersectionObserver' in window){
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;visibility()}).observe(stage);
}
narrow.addEventListener('change',columnMode);
setupGraph();columnMode();localize();v.muted=true;install(!motion.matches&&!q.has('frame'));
})();
