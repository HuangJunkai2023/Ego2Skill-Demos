const $ = id => document.getElementById(id);
const preferred=new URLSearchParams(location.search).get('lang');
let zh=preferred==='zh';
if(!preferred){try{zh=localStorage.getItem('ego.lang')==='zh'}catch{}}
const tr = (en,cn) => zh ? cn : en;
const pad = n => String(n).padStart(2,'0');
const clock = s => Math.floor(s/60)+':'+pad(Math.floor(s%60));
const icon = stopped => '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="'+(stopped?'M6 3 21 12 6 21Z':'M5 4h5v16H5zM14 4h5v16h-5z')+'"/></svg>';
const film=$('film'), clip=$('clip'), peer=$('peer'), run=$('run');
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const narrow=matchMedia('(max-width:800px), (max-aspect-ratio: 1/1)');
const scene=$('scene'), visual=$('visual'),stage=$('stage');
function play(v){
 [film,clip,run].forEach(o=>{if(o!==v)o.pause()});
 v.play().catch(()=>playState(v));
}
function toggle(v){if(v.paused)play(v);else v.pause()}
function playState(v){
 const buttons=v===film?['play','toggle']:v===clip?['clipplay']:[];
 for(const id of buttons){
  $(id).innerHTML=icon(v.paused);
  $(id).setAttribute('aria-label',v.paused?tr('Play','播放'):tr('Pause','暂停'));
 }
}
function controls(v,btn,range,rate){
 $(btn).onclick=v.onclick=()=>toggle(v);
 $(range).oninput=e=>v.currentTime=+e.target.value;
 $(rate).onclick=()=>{
  v.playbackRate=({1:1.5,1.5:2,2:.5,.5:1})[v.playbackRate]||1;
  $(rate).textContent=v.playbackRate+'×';
 };
 v.addEventListener('play',()=>playState(v));
 v.addEventListener('pause',()=>playState(v));
}
controls(film,'play','seek','speed');
controls(clip,'clipplay','clipseek','rate');
$('toggle').onclick=()=>toggle(film);
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():visual.requestFullscreen?visual.requestFullscreen():film.webkitEnterFullscreen?.();
$('big').onclick=()=>document.fullscreenElement?document.exitFullscreen():$('cliparea').requestFullscreen?$('cliparea').requestFullscreen():clip.webkitEnterFullscreen?.();
film.onerror=()=>$('retry').hidden=false;
film.onloadedmetadata=()=>{$('retry').hidden=true;update(film)};
$('retry').onclick=()=>{film.load();play(film)};

// The scroll position sets only the framing. Playback and the graph share the video clock.
const clamp=n=>Math.min(1,Math.max(0,n));
let frame;
function measure(){
 const mobile=narrow.matches,w=stage.clientWidth,h=stage.clientHeight;
 const a=stage.getBoundingClientRect(),b=$('slot').getBoundingClientRect();
 const sw=mobile?Math.min(w*1.15,h*.89):Math.max(w*.73,Math.min(h*1.27,w*.88));
 const sh=mobile?Math.min(sw*.84,h*.54):Math.min(h,sw*.84);
 frame={from:[mobile?(w-sw)/2:w*.704-sw/2,mobile?Math.min(h*.08,57):h-sh,sw,sh],
 to:[b.left-a.left,b.top-a.top,b.width,b.height],length:scene.offsetHeight-h};
 layout();
}
let queued=false;
function layout(){
 queued=false;
 const pos=clamp(-scene.getBoundingClientRect().top/frame.length);
 const p=motion.matches?+(pos>.45):pos*pos*(3-2*pos);
 const [x,y,w,h]=frame.from.map((n,i)=>n+(frame.to[i]-n)*p);
 visual.style.transform='translate3d('+x+'px,'+y+'px,0)';
 visual.style.width=w+'px';visual.style.height=h+'px';visual.style.borderRadius=p*16+'px';
 scene.style.setProperty('--p',p);
 scene.style.setProperty('--intro',clamp(1-2.8*p));
 scene.style.setProperty('--out',clamp((p-.48)*2));
 for(const part of [document.querySelector('.hero'),document.querySelector('.foot')])part.style.visibility=p>.36?'hidden':'visible';
 for(const part of [$('story'),$('controls')])part.style.visibility=p<.48?'hidden':'visible';
 const anchors=['scope','results','agents','gallery','demos'];
 const active=anchors.find(k=>$(k).getBoundingClientRect().top<innerHeight*.42)||'demos';
 for(const link of $('nav').children){
  if(link.hash==='#'+active)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');
 }
}
addEventListener('scroll',()=>{if(!queued){queued=true;requestAnimationFrame(layout)}},{passive:true});
new ResizeObserver(measure).observe(stage);
addEventListener('resize',measure);
motion.onchange=()=>{if(motion.matches)film.pause();layout()};
function menu(open){
 $('nav').classList.toggle('open',open);
 $('menu').setAttribute('aria-expanded',String(open));
}
$('menu').onclick=()=>menu(!$('nav').classList.contains('open'));
document.addEventListener('click',e=>{if(!e.target.closest('#menu'))menu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});
document.querySelector('.mainbtn').onclick=()=>{film.currentTime=0;play(film)};
let auto=false;
new IntersectionObserver(([e])=>{
 if(!e.isIntersecting){auto=!film.paused;film.pause()}
 else if(auto&&!motion.matches&&!$('detail').open&&run.paused)play(film);
}).observe(stage);
document.onvisibilitychange=()=>{if(document.hidden)[film,clip,run].forEach(v=>v.pause())};

const videos=[
 ['retry',['Grasp recovery','抓空重试'],['A 65 mm shift leaves the hand empty.','目标偏移 65 毫米，第一次抓空。'],
 ['Hold the cube for two seconds and place it on the right. Hold the cylinder for one second and place it on the left.','方块保持两秒放右边，圆柱静等一秒放左边。'],
 ['After the first miss, the hand returns and places both objects.','首次抓空后重新抓取，两件均放稳。'],
 [0,3,6.9,9,13],['Miss|Return|Retry|Place cube|Cylinder','抓空|返回|重抓|放方块|搬圆柱'],['Variable speed','变速']],
 ['regrasp',['Regrasp before a slip','主动重抓'],['Release and retry during a 50-second hold.','在 50 秒保持过程中先放再抓。'],
 ['Hold the cylinder for 50 seconds, then move it to the target.','把圆柱保持在空中 50 秒，再搬到指定位置。'],
 ['The hand regrasped the cylinder, held for another 50 seconds and placed it.','重新抓起后计满 50 秒，搬运并放稳。'],
 [0,.8,1.55,2.4,11.8],['Lift|Lower|Regrasp|Hold|Place','抓起|放回|重抓|保持|放稳'],['About 5×','约 5×'],
 ['The cylinder slipped during the baseline hold.','初版在保持阶段滑落。']],
 ['office',['Bimanual desk task','双臂办公'],['Open a laptop, type PAIR and click.','打开电脑，输入 PAIR 并点击。'],
 ['Open the laptop, type PAIR, press Enter, then left-click.','打开笔记本电脑，输入 PAIR，按下回车，再点击鼠标左键。'],
 ['All seven steps passed in this fixed sequence. The two views show separate runs.','固定顺序的七步均完成。两个视角来自分次回放。'],
 [0,5,16,18.1],['Open|Type|Enter|Click','开屏|打字|回车|点击'],['2× speed','2×'],['Overhead view of another run.','俯视回放，同一任务的另一次执行。']],
 ['cup',['A stable mug transfer','马克杯搬运'],['A successful hold on a scaled object.','缩放日用品的一次成功搬运。'],
 ['Lift the mug, hold for 50 seconds, then place it on target.','拿起杯子，保持 50 秒，再移到目标位置。'],
 ['The updated hand held the mug through transport and release.','新版完成长时保持、搬运和放置。'],
 [0,1,10.6,11.25],['Lift|Hold|Move|Place','抓起|保持|搬运|放置'],['About 5×','约 5×'],
 ['The mug slipped during the baseline hold.','初版保持途中杯子滑落。']],
 ['slip',['A lift that lasts less than a second','抬起后滑落'],['The pudding box slips just after lift-off.','布丁盒刚刚离桌就滑落。'],
 ['Hold the flat box for 50 seconds and place it on target.','抓起扁盒，保持 50 秒，再搬运放下。'],
 ['A first lift counts, but the box drops in under one second. The trial fails.','首次抬起后不足 1 秒即滑落，整项任务失败。'],
 [0,.46,.68,11],['Grasp|Lift|Slip|End','抓取|抬升|滑落|结束'],['About 5×','约 5×'],
 ['The baseline did not reach the lift threshold.','初版没有达到抬升要求。']],
 ['box',['A missed placement','放置失败'],['A full hold ends in a failed placement.','饼干盒保持成功，放置未通过。'],
 ['Hold the cracker box for 50 seconds and release it at the target.','拿起饼干盒，保持 50 秒，在指定位置放稳并松手。'],
 ['The updated version held for the full duration but failed the placement check.','新版保持通过，最终放置未通过。'],
 [0,1,10.5,11.3],['Lift|Hold|Move|Place','抓起|保持|搬运|放置'],['About 5×','约 5×'],
 ['The baseline completed this transfer.','初版顺利完成整项任务。']]
];
const graph=new Map(), timelines=new Map();
function trace(v,id){
 const home=v===film, office=id==='office', paired=!office&&!home&&id!=='retry';
 const series=home?heights:measures[id],last=series[0].length-1;
 const panel=$(home?'trace':'clipTrace');
 const title=office?tr('Steps','已完成步骤'):tr('Height','中心高度');
 const keys=paired?[tr('Baseline','初版'),tr('Updated','新版')]:[tr('Cube','方块'),tr('Cylinder','圆柱')];
 const colors=office?['#80afff']:paired?['#ffad99','#86c4ff']:['#ffb05b','#60d7ff'];
 const scale=office?7:Math.max(120,...series.flat())+5;
 const y=h=>(65-58*h/scale).toFixed(2);
 panel.innerHTML='<div class="tracehead"><span>'+title+'</span>'+colors.map(c=>'<span style="color:'+c+'"></span>').join('')+'</div><div class="tracegraph"><svg viewBox="0 0 400 72" aria-hidden="true"><path d="M0 7H400M0 36H400M0 65H400" stroke="#ffffff32" stroke-dasharray="3 4"/>'+
 series.map((s,j)=>'<polyline fill="none" stroke-width="2" stroke="'+colors[j]+'" points="'+s.map((h,i)=>(400*i/last).toFixed(2)+','+y(h)).join(' ')+'"/>').join('')+
 '<g><path d="M0 0V72" stroke="white"/>'+colors.map(c=>'<circle r="4" fill="'+c+'"/>').join('')+'</g></svg><input type="range" aria-label="'+tr('Scrub replay','拖动查看动作')+'" min="0" max="'+last+'" value="0"></div>';
 const cursor=panel.querySelector('g'), control=panel.querySelector('input'), labels=panel.querySelector('.tracehead').children;
 control.oninput=()=>{v.currentTime=control.value/20;update(v)};
 let prev=-1;
 graph.set(v,t=>{
  const i=Math.min(last,Math.floor(t*20));if(i===prev)return;prev=i;
  cursor.setAttribute('transform','translate('+400*i/last+' 0)');control.value=i;
  series.forEach((s,j)=>{
   cursor.children[j+1].setAttribute('cy',y(s[i]));
   labels[j+1].textContent=office?s[i]+' / 7':keys[j]+' '+s[i].toFixed(1)+' mm';
  });
  control.setAttribute('aria-valuetext',clock(t)+' '+Array.from(labels,n=>n.textContent).join(', '));
 });
}
function timeline(v,times,labels){
 const panel=$(v===film?'steps':'phases');
 panel.innerHTML=labels.map(s=>'<button>'+s+'</button>').join('');
 Array.from(panel.children).forEach((btn,i)=>btn.onclick=()=>{v.currentTime=times[i];play(v)});
 timelines.set(v,{panel,times,labels,active:-1});
}
function update(v){
 const t=v.currentTime, duration=v.duration||18.5, main=v===film;
 const bar=$(main?'seek':'clipseek');
 bar.max=duration;bar.value=t;
 $(main?'time':'cliptime').textContent=clock(t);
 if(main){$('duration').textContent=clock(duration);$('timer').textContent=clock(t)+' / '+clock(duration)}
 graph.get(v)?.(t);
 const state=timelines.get(v);if(!state)return;
 const {times,labels,panel}=state;
 const k=times.findLastIndex(s=>s<=t);
 if(k!==state.active){
  Array.from(panel.children).forEach((b,i)=>{if(i===k)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current')});
  if(main)$('phase').textContent=pad(k+1)+'　'+labels[k];
  state.active=k;
 }
 if(main)Array.from($('segments').children).forEach((el,i)=>el.style.setProperty('--fill',100*clamp((t-times[i])/((times[i+1]||duration)-times[i]))+'%'));
}
for(const v of [film,clip]){
 let raf;
 const tick=()=>{update(v);if(v===clip)align();if(!v.paused)raf=requestAnimationFrame(tick)};
 v.addEventListener('play',()=>{cancelAnimationFrame(raf);tick()});
 v.addEventListener('seeked',()=>update(v));
 v.addEventListener('timeupdate',()=>{if(v.paused)update(v)});
}

let selected=0,version=0;
function align(){
 if(version===2&&peer.readyState>=1&&Math.abs(clip.currentTime-peer.currentTime)>.075)peer.currentTime=clip.currentTime;
}
function mirror(){
 if(version!==2)return;
 peer.playbackRate=clip.playbackRate;align();
 if(!clip.paused)peer.play().catch(()=>{});
}
clip.onplaying=clip.onratechange=peer.onloadedmetadata=mirror;
clip.onpause=clip.onwaiting=()=>peer.pause();
clip.addEventListener('seeked',align);
$('divider').oninput=e=>$('player').style.setProperty('--cut',e.target.value+'%');
function modalText(){
 const [id,name,,task,result,times,labels,note,baseline]=videos[selected];
 const office=id==='office',other=version===1;
 $('name').textContent=tr(...name);
 $('task').textContent=tr(...task);
 $('verdictText').textContent=version===2?tr('Drag the divider. Baseline on the left, updated on the right.','拖动中线。左侧初版，右侧新版。'):tr(...(other?baseline:result));
 $('clipnote').textContent=(id==='regrasp'?tr('Original recording','早期仿真录像'):tr('Simulation','仿真回放'))+' · '+tr(...note);
 const opts=office?tr(['Side','Overhead'],['侧面','俯视']):tr(['Updated','Baseline','Compare'],['新版','初版','拖动对比']);
 $('variants').innerHTML=baseline?opts.map((s,i)=>'<button aria-pressed="'+(i===version)+'">'+s+'</button>').join(''):'';
 Array.from($('variants').children).forEach((b,i)=>b.onclick=()=>{
  if(version===i)return;
  loadClip(i,clip.currentTime,!clip.paused);
  $('variants').children[i].focus({preventScroll:true});
 });
 if(other&&!office)timeline(clip,[0,2,6,10],tr(['Start','Early','Middle','End'],['开始','前段','中段','末段']));
 else timeline(clip,times,tr(...labels).split('|'));
 trace(clip,id);update(clip);playState(clip);
}
function loadClip(i,t=0,start=true){
 version=i;
 const id=videos[selected][0],file=i===1?(id==='office'?'overhead':id+'-before'):id;
 const rate=clip.playbackRate;
 clip.pause();peer.pause();peer.hidden=$('curtain').hidden=i!==2;
 clip.poster='media/'+file+'.jpg';
 clip.onloadedmetadata=()=>{clip.playbackRate=rate;clip.currentTime=Math.min(t,clip.duration-.02);update(clip)};
 clip.src='media/'+file+'.mp4';
 if(i===2){
  $('divider').value=50;$('player').style.setProperty('--cut','50%');
  peer.src='media/'+id+'-before.mp4';
 }
 modalText();if(start)play(clip);
}
$('detail').onclose=()=>{clip.pause();peer.pause()};
$('close').onclick=()=>$('detail').close();
$('detail').onclick=e=>{if(e.target!==$('detail'))return;const r=$('detail').getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)$('detail').close()};
videos.forEach(([id],i)=>{
 const b=document.createElement('button');
 b.className='tile';
 b.innerHTML='<span class="thumbnail"><video playsinline muted loop preload="none" poster="media/'+id+'.jpg" aria-hidden="true"></video>'+icon(true)+'</span><strong></strong><small></small>';
 const teaser=b.querySelector('video');
 b.onpointerenter=e=>{
  if(motion.matches||e.pointerType==='touch'||$('detail').open)return;
  if(!teaser.src)teaser.src='media/'+id+'.mp4';
  teaser.play().catch(()=>{});
 };
 b.onpointerleave=()=>teaser.pause();
 b.onclick=()=>{teaser.pause();selected=i;$('detail').showModal();loadClip(0)};
 $('grid').append(b);
});
function localize(){
 document.querySelectorAll('a.brand').forEach(a=>a.href='./?lang='+(zh?'zh':'en'));
 document.documentElement.lang=tr('en','zh-CN');
 document.title='Ego2Skill · '+tr('Experiment archive','实验档案');
 for(const node of document.querySelectorAll('[data-zh]')){
  node.dataset.en??=node.innerHTML;
  node.innerHTML=tr(node.dataset.en,node.dataset.zh);
 }
 for(const node of document.querySelectorAll('[data-label]')){
  node.dataset.original??=node.getAttribute('aria-label');
  node.setAttribute('aria-label',tr(node.dataset.original,node.dataset.label));
 }
 videos.forEach((entry,i)=>{
  const b=$('grid').children[i];
  b.querySelector('strong').textContent=tr(...entry[1]);
  b.querySelector('small').textContent=tr(...entry[2]);
 });
 $('segments').innerHTML='<i></i>'.repeat(5);
 timeline(film,[0,5.4,9.3,11.5,14],tr(['Grasp cube','Place right','Grasp cylinder','Hold','Place left'],['抓方块','放右侧','抓圆柱','保持','放左侧']));
 trace(film,'studio');update(film);playState(film);
 if($('detail').open)modalText();
 document.dispatchEvent(new Event('translate'));
 measure();
}
$('language').onclick=()=>{
 const anchor=Array.from(document.querySelectorAll('.block, #bench details:not([hidden]), #chain, #highlights, #placements, #balance:not([hidden]), #balance-main:not([hidden]) #balance-details, #balance-holds:not([hidden]), #balance-local:not([hidden]), #training-results:not([hidden]), #training-results:not([hidden]) #training-details, #drift, #grips:not([hidden]), #grips:not([hidden]) #grips-details, #retention:not([hidden]), #retention:not([hidden]) #retention-breakdown, #arc:not([hidden]), #arc-details, #stress, #stress-motion, .match')).filter(n=>
  n.getBoundingClientRect().top<=innerHeight*.35 &&
  (n.id!=='retention-breakdown'||$('retention').getBoundingClientRect().top<0)
 ).at(-1);
 const y=anchor?.getBoundingClientRect().top;
 const index=Array.from($('bench').children).indexOf(anchor);
 zh=!zh;
 try{localStorage.setItem('ego.lang',zh?'zh':'en')}catch{}
 const url=new URL(location.href);url.searchParams.set('lang',zh?'zh':'en');if(location.protocol!=='file:')history.replaceState(null,'',url);
 localize();
 const target=index>=0?$('bench').children[index]:anchor?.id==='chain'?$('chain'):anchor?.id==='arc-details'?$('arc-details'):anchor;
 if(target)scrollBy({top:target.getBoundingClientRect().top-y,behavior:'instant'});
};
localize();
if(!motion.matches&&!document.hidden&&scrollY<stage.clientHeight)play(film);
