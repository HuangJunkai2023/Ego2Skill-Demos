(()=>{
'use strict';
const films={"lift-table":{"movie":"media/closeup/lift-table.mp4?v=ad47356c793b","poster":"media/closeup/lift-table.jpg?v=45172892d608"},"lift-wrist":{"movie":"media/closeup/lift-wrist.mp4?v=509519f8d515","poster":"media/closeup/lift-wrist.jpg?v=153523c35a25"},"parcel-table":{"movie":"media/closeup/parcel-table.mp4?v=46ab15a96d37","poster":"media/closeup/parcel-table.jpg?v=4fb00b7a97fa"},"parcel-wrist":{"movie":"media/closeup/parcel-wrist.mp4?v=ffa96c51e9ba","poster":"media/closeup/parcel-wrist.jpg?v=0de3a5ea716d"},"place-table":{"movie":"media/closeup/place-table.mp4?v=ff8c383f5fa0","poster":"media/closeup/place-table.jpg?v=244b6cb39175"},"place-wrist":{"movie":"media/closeup/place-wrist.mp4?v=1aa86687c26f","poster":"media/closeup/place-wrist.jpg?v=c20c9cab6f81"}};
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
const study={
 place:{
  title:['Is it safe to let go?','纸箱到了，能松手吗？'],
  labels:[['Original','原方案'],['Extra check','补充复查']],
  scores:[20,100],last:169,hold:169,start:[606,606],
  sync:['Both clips start after the lift at 30.30 s. Commands matched through lowering, but the images differed. Scores cover the entire run.',
        '第 30.30 秒，两局都已抬起纸箱。放置前的动作指令一致，关键画面不同。分数为整局最终得分。'],
  scope:['Controlled completions on one familiar layout. Only the second paused pair scored differently. Both real-time pairs scored 100 on both sides. Their commands differed and neither pair repeated the two conflicts.',
         '同一个已知布局，4 对里只有暂停计时的第二对分数不同。两对实时试验全部满分，指令有差异，均未再现两次连续冲突。图中统计受控完成局数。'],
  counts:[3,4,4],
  text:['Both hands carry the carton to the ivory pad. One keeps holding it. The other opens and withdraws, leaving the carton on the pad.',
        '两只手都把纸箱送到白垫，一只仍夹着，另一只松手并撤开，纸箱留在垫上。'],
  marks:[
   [0,['Carry','运送'],['Both hands have lifted the carton. Now watch what happens when it reaches the ivory pad.',
                       '两只手都已成功抬起纸箱。接下来，留意纸箱到达白垫后手指的动作。']],
   [111,['Check 1','首次检查'],['At 35.85 s the views disagree. Neither run has confirmed the pad is supporting the carton.',
                            '第 35.85 秒，两路画面的判断不一致。两局都还不能确认白垫是否已托住纸箱。']],
   [115,['Check 2','再次检查'],['At 36.05 s the views still disagree. One hand stays closed. In the other run a closer look confirms support.',
                            '第 36.05 秒，判断仍有冲突。原方案继续夹住纸箱，另一局补充复查后确认已放稳。']],
   [130,['Release','松手'],['The second hand opens by 36.80 s and withdraws. The carton stays put. Later this run also delivers the flat parcel.',
                            '第 36.80 秒，复查组已执行完松手动作。手撤开后，纸箱留在原位。后续还交付了扁包。']]
  ]
 },
 lift:{
  title:['Why stop with the box in hand?','纸箱已抬起，为什么停了？'],
  labels:[['Original','原方案'],['Extra check','补充复查']],
  scores:[20,100], last:358, hold:358, start:[629,629],
  sync:['The clocks show simulation time. Both clips start at the grasp. Only the run with the extra check ends in a successful placement. Scores cover the entire run.',
        '角标为仿真时间，两段从抓稳后开始对齐，到复查组把纸箱放稳时结束。分数是整局最终得分。'],
  scope:['Controlled completions on one familiar layout. Each of two speeds ran twice. Only this pair scored differently. Both runs scored 100 on the slow repeat.',
         '同一个已知布局，常速和慢速各重复两次。图示受控完成局数。只有这一对分数不同，慢速再跑一次，两局都是 100 分。'],
  counts:[3,4,4],
  text:['Both hands lift the carton. One stays still. The other carries it to the ivory mat and opens its fingers.',
        '两只手都抬起纸箱，一只停在原处，另一只把它送到白垫上，再张开手指。'],
  marks:[
   [0,['Grasp','抓稳'],['Both hands follow the same lift commands, but their camera images differ. Watch the shadows under the cartons.',
                         '两局的抬升指令一致，关键画面不同。请留意固定机位中纸箱下方的影子。']],
   [48,['Recheck','复查'],['Two views disagreed at 33.70 and 33.85 s. The original run stopped moving. Only the second run checked both views again and confirmed the lift.',
                           '第 33.70 和 33.85 秒，两路画面的判断都不一致。原方案停止动作，另一局再核对两个视角，确认已抬起。']],
   [101,['Carry','搬运'],['One hand stays still. The other moves toward the ivory mat. The wrist view shows the box against the fingers.',
                           '原方案仍悬停抓着纸箱，另一只手正移向白垫。腕部机位可见纸箱贴着手指。']],
   [333,['Release','松手'],['The second hand opens over the mat and later delivers the flat parcel too. The original run earned only the 20 points for shutting the tap.',
                            '复查后的手在垫上松开，后续也交付了扁包。原方案只拿到关阀的 20 分。']]
  ]
 },
 parcel:{
  title:['Two perfect scores. One slip.','同得 100 分，一局却滑脱了'],
  labels:[['Normal speed','常速'],['Slow','慢速']],
  scores:[100,100],last:207,hold:189,start:[1084,1126],
  sync:['Clips align by time after each grasp. The clocks show the original simulation times. The slow run ends 0.90 s earlier and holds its last frame.',
        '两局按各自抓稳后经过的时间对齐，角标为仿真时间。慢速录像先结束，末帧定格 0.90 秒。'],
  scope:['Controlled completions in 9 pairs on 3 familiar layouts. The hands started carrying from different positions, so these trials cannot isolate the effect of speed.',
         '3 个已知布局，共 9 组配对。图示受控完成局数。进入搬运时两只手的姿态已有差别，无法单独判断速度的影响。'],
  counts:[7,8,9],
  text:['One hand releases a parcel on the mat. The other loses it during transport. Both parcels land in the target, earning the same final score.',
        '常速组主动松开扁包，慢速组运输中滑脱。两件扁包最终都落在目标内，两局同分。'],
  marks:[
   [0,['Grasp','抓稳'],['Both hands carry the flat parcel toward the blue mat. Watch the gap between the parcel and the green fingertips in the wrist view.',
                        '两只手都将扁包移向蓝垫。切到腕部机位，注意扁包和绿色指尖之间的空隙。']],
   [165,['Warning','预警'],['The slow run registers a warning at 64.55 s. Step forward in the wrist view to see the parcel separate.',
                          '慢速局在第 64.55 秒出现预警。用腕部机位逐帧向前看，能看到扁包与手指分开。']],
   [173,['Slip','滑脱'],['At 64.95 s the slow hand has lost its grip. The parcel drops 91.47 mm during transport. No release was commanded.',
                          '第 64.95 秒，慢速局已失去夹持。扁包在搬运中急降 91.47 毫米，未主动松手。']],
   [207,['Finish','终局'],['The normal hand deliberately releases the parcel. The slipped parcel also lands in the target. Both score 100, but only the normal run meets the controlled completion test.',
                           '常速局主动松手。慢速局滑脱的扁包也落在目标内，两局都得 100 分，只有常速局满足受控完成条件。']]
  ]
 }
};
const modes=['lift','parcel','place'], views=['table','wrist'];
let kind=modes.includes(q.get('case'))?q.get('case'):'lift';
let view=q.get('view')==='wrist'?'wrist':'table';
const data=()=>study[kind];
const clip=n=>Math.min(data().last,Math.max(0,Math.round(Number(n)||0)));
const fmt=n=>(n/20).toFixed(2);
let index=clip(q.get('frame')), token=0, ready=false, waiting=false, running=false, speed=1;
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
 u.searchParams.set('case',kind);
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
 $('bClock').textContent=fmt(Math.min(index,d.hold)+d.start[1])+' s';
 $('cursor').value=String(index);
 $('cursor').setAttribute('aria-valuetext',fmt(index)+t(kind==='place'?[' seconds after lift',' 秒，抬起后']:[' seconds after grasp',' 秒，抓稳后']));
 $('held').hidden=index<=d.hold;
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
 $('recheckNote').hidden=kind==='parcel';
 document.documentElement.lang=zh?'zh-CN':'en';
 document.title=t(d.title)+' · Ego2Skill';
 for(const [el,en] of fixed)el.textContent=zh?el.dataset.z:en;
 $('return').href='index.html?lang='+(zh?'zh':'en')+'#twoParcels';
 $('results').href='index.html?lang='+(zh?'zh':'en')+'#pairResults';
 label('language',['切换中文','Switch to English']);
 label('camera',['Camera','机位']);label('selection',['Choose a replay','选择回放']);
 label('cursor',kind==='place'?['Time after lift','抬起后经过时间']:['Time after grasp','抓稳后经过时间']);label('pair',d.text);
 label('before',['Previous frame','上一帧']);label('after',['Next frame','下一帧']);
 label('wide',['Toggle fullscreen','切换全屏']);label('chapters',['Jump to a frame','跳至关键帧']);
 label('fallback',['Link to this frame','此刻的链接']);
 text('title',d.title);text('left',d.labels[0]);text('right',d.labels[1]);
 $('leftScore').textContent=d.scores[0]+t([' pts',' 分']);$('rightScore').textContent=d.scores[1]+t([' pts',' 分']);
 text('sync',d.sync);text('scope',d.scope);
 choose(modes,kind);choose(views,view);
 $('cursor').max=d.last;
 const buttons=d.marks.map(([at,title])=>{
  const button=document.createElement('button'),time=document.createElement('time'),name=document.createElement('span');
  button.type='button';time.textContent=fmt(at)+' s';name.textContent=t(title);
  button.append(time,name);
  button.onclick=()=>seek(at,true);
  return button;
 });
 $('chapters').replaceChildren(...buttons);
 const tally=$('tally');
 tally.replaceChildren();
 d.labels.forEach((title,i)=>{
  const name=document.createElement('b'),dots=document.createElement('span'),count=document.createElement('strong');
  name.textContent=t(title);
  dots.setAttribute('aria-hidden','true');
  for(let n=0;n<d.counts[2];n++){
   const bit=document.createElement('i');
   if(n>=d.counts[i])bit.className='miss';
   dots.appendChild(bit);
  }
  count.textContent=d.counts[i]+'/'+d.counts[2];
  tally.append(name,dots,count);
 });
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
 if(index===data().last){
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
 const clipInfo=films[kind+'-'+view];
 clearTimeout(loadingTimer);
 loadingTimer=setTimeout(()=>{if(revision===token&&!ready)fail()},18000);
 v.poster=clipInfo.poster;v.src=clipInfo.movie;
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
 if(running||!v.paused)pause();else play();
}
$('tap').onclick=$('playback').onclick=toggle;
$('before').onclick=()=>seek(index-1,true);
$('after').onclick=()=>seek(index+1,true);
$('cursor').oninput=e=>seek(+e.target.value);
$('cursor').onchange=()=>paint(index,true);
$('rate').onclick=()=>{speed=speed===1 ? .5 : speed===.5 ? .25 : 1;v.playbackRate=speed;icon()};
$('retry').onclick=()=>install(true);
for(const id of modes)$(id).onclick=()=>{
 if(kind===id)return;
 kind=id;index=0;localize();sync();install(!motion.matches);
};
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
 if(running)pause();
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
 if(e.target.tagName==='INPUT'||e.target.tagName==='BUTTON'||e.ctrlKey||e.metaKey||e.altKey)return;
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
columnMode();localize();v.muted=true;install(!motion.matches&&!q.has('frame'));
})();
