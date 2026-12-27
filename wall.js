'use strict';
function setupWall(){
 const wall=$('wall'),links=[...wall.querySelectorAll('.screen')];
 const screens=links.map(a=>a.querySelector('video'));
 const toggle=$('wallPlay'),modal=$('projection'),movie=$('projectFilm');
 const base=links.map((a,i)=>({
  label:[a.querySelector('b').textContent,a.querySelector('b').dataset.z],
  file:(screens[i].dataset.classic||screens[i].getAttribute('src')).slice(0,-4),target:a.dataset.classic||a.getAttribute('href'),
  score:i===0?100:0,fps:20,cuts:i===0?[[525,234],[884,203]]:[],posterFrame:i===0?80:0
 }));
 // English text is initialised from the original HTML, even for an initial Chinese visit.
 base[0].label=['Rules · Both delivered','规则组实录 · 两件送达'];
 base[1].label=['Sorting · replay','分拣 · 轨迹重绘'];
 base[2].label=['Two arms · 2×','双臂演示 · 2 倍速'];
 base[3].label=['Wrist camera','腕部视角'];
 base[4].label=['Regrasp · ~5×','圆柱重抓 · 约 5 倍速'];
 const clips=(typeof wallHighlights==='undefined'?[]:wallHighlights).map(c=>({
  ...c,file:'media/highlights/'+c.key,target:'media/highlights/'+c.key+'.mp4'
 }));
 const groups=new Map();
 for(const c of clips){
  if(!groups.has(c.group))groups.set(c.group,[]);
  groups.get(c.group).push(c);
 }
 const pages=[];
 for(const list of groups.values()){
  const lead=list.find(c=>c.slot==='primary');
  const sides=list.filter(c=>c!==lead);
  if(!lead||sides.length!==4)continue;
  const byLens=(eye)=>sides.splice(Math.max(0,sides.findIndex(c=>c.view===eye)),1)[0];
  const page=[lead,byLens('scene'),byLens('wrist'),byLens('wrist'),...sides];
  pages.push(page);
 }
 // One other setting on each of the first two walls keeps the views distinct.
 const last=[...base];
 if(pages[0])[last[1],pages[0][1]]=[pages[0][1],last[1]];
 const closeup=pages[1]?.findIndex(c=>c.key==='fingers');
 if(closeup>0)[pages[0][3],pages[1][closeup]]=[pages[1][closeup],pages[0][3]];
 if(pages[1])[last[4],pages[1][4]]=[pages[1][4],last[4]];
 const classicPage=Math.min(5,pages.length);
 pages.splice(classicPage,0,last);
 const featured=pages.flat().filter(clip=>clip.key);
 const names={A:['Rules','固定规则'],B:['Plan once','看图一次'],C:['Replanning allowed','可重规划']};
 const pad=n=>String(n).padStart(2,'0');
 const prefix=c=>(c.study==='benchmark'?(c.cohort==='pilot'?t(['Pilot','试跑']):c.cohort==='fresh'?t(['New','新布局']):t(['Known','已见'])):t(['Dev','开发']))+' '+pad(c.layout)+' · '+c.arm;
 const connection=navigator.connection;
 const lowData=()=>connection?.saveData||['slow-2g','2g'].includes(connection?.effectiveType);
 const budget=()=>!motion.matches&&!lowData()&&!document.hidden;
 const selected=url.searchParams.get('wall');
 // Each route selects a contiguous block of whole five-film pages.
 function partitions(pages){
  const bands=[];
  for(const [index,items] of pages.entries()){
   const name=items.every(c=>c.cohort==='fresh')?'fresh':items.every(c=>c.cohort==='matched')?'matched':'archive';
   if(bands.at(-1)?.name!==name)bands.push({name,first:index,last:index});
   else bands.at(-1).last=index;
  }
  return bands;
 }
 function landing(query,bands,opener,demo){
  const alias=query==='pilot'?'archive':query;
  const range=bands.find(s=>s.name===alias);
  if(range)return range.first;
  if(alias==='demos')return demo;
  if(alias===null||alias==='latest')return Math.max(0,opener);
  if(!/^\d+$/.test(alias))return 0;
  return Math.min(bands.at(-1).last,Math.max(0,Number(alias)-1));
 }
 const bands=partitions(pages);
 const opener=pages.findIndex(items=>items[0].key===wall.dataset.opener);
 let page=landing(selected,bands,opener,classicPage);
 const shelf=$('wallChapters');
 const chapterNames={archive:['Early demos','早期精选'],matched:['Known layouts','已见布局'],fresh:['New layouts','新布局']};
 const chapterNodes=bands.map(s=>{
  const link=document.createElement('a');
  const name=document.createElement('span'),range=document.createElement('small');
  link.dataset.batch=s.name;
  link.append(name,range);
  link.onclick=e=>{
   if(e.ctrlKey||e.shiftKey||e.metaKey||e.altKey)return;
   e.preventDefault();
   if(page!==s.first)turn(s.first-page,true);
   auto=false;clearTimeout(timer);timer=0;
   $('wallPage').setAttribute('aria-live','polite');
   if(location.protocol!=='file:')history.replaceState(null,'',link.href);
  };
  shelf.append(link);
  return {s,link,name,range};
 });
 shelf.onkeydown=e=>{
  if(e.altKey||e.metaKey||e.ctrlKey)return;
  const i=chapterNodes.findIndex(c=>c.link===e.target);
  if(i<0)return;
  const k={ArrowLeft:i-1,ArrowRight:i+1,Home:0,End:bands.length-1}[e.key];
  if(k===undefined)return;
  e.preventDefault();chapterNodes[(k+bands.length)%bands.length].link.focus();
 };
 function drawChapters(){
  shelf.hidden=bands.length<2;
  shelf.setAttribute('aria-label',t(['Browse simulation recordings','切换仿真录像批次']));
  for(const {s,link,name,range} of chapterNodes){
   const u=new URL(location.href);
   for(const k of ['recording','timing','layout','cohort'])u.searchParams.delete(k);
   u.searchParams.set('lang',lang());u.searchParams.set('wall',s.name);u.hash='demos';
   link.href=u.href;
   name.textContent=t(chapterNames[s.name]);
   range.textContent=pad(s.first+1)+'–'+pad(s.last+1);
   link.setAttribute('aria-label',name.textContent+t([', pages ','，第 '])+range.textContent+t([', ',' 屏，'])+
    ((s.last-s.first+1)*5)+t([' recordings',' 条录像']));
   if(s.first<=page&&page<=s.last)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');
  }
  const block=bands.find(s=>s.first<=page&&page<=s.last);
  if(block.name!=='archive'){
   $('wallSummary').textContent=(pages.length*5)+t([' simulation clips · Five 100/100 runs on screen',' 段仿真精选 · 本屏五局均为 100 分']);
  }
 }
 if((selected==='matched'||selected==='fresh')&&!bands.some(s=>s.name===selected))selectQuery('wall','archive');
 let onScreen=false,stopped=false,attempt=0,timer=0,auto=selected===null,current=null;
 let wallFrame=0,movieFrame=0;
 videos.push(...screens,movie);
 const playing=()=>screens.some(v=>!v.paused);
 function sourceTime(c,v){
  let frame=v.readyState>=2?Math.floor(v.currentTime*c.fps+.0001):c.posterFrame;
  for(const [origin,count] of c.cuts){
   if(frame<count)return origin+frame;
   frame-=count;
  }
  const [origin,count]=c.cuts.at(-1);
  return origin+count-1;
 }
 function timecode(c,v){
  const at=sourceTime(c,v)/c.fps;
  return pad(Math.floor(at/60))+':'+(at%60).toFixed(2).padStart(5,'0');
 }
 function face(){
  const label=timecode(pages[page][0],screens[0]);
  if($('sourceClock').textContent!==label)$('sourceClock').textContent=label;
 }
 function tick(){
  cancelAnimationFrame(wallFrame);face();
  if(!screens[0].paused)wallFrame=requestAnimationFrame(tick);
 }
 const failed=new Set(),retry=document.createElement('button');
 const summary=$('wallSummary');
 let summaryText='';
 retry.type='button';retry.className='link';
 retry.onclick=()=>{stopped=false;toggle.focus({preventScroll:true});startWall()};
 function failedStart(v){
  if(!onScreen||stopped||document.hidden||modal.open)return;
  failed.add(v);wallState();
 }
 function wallState(){
  if(failed.size){
   clearTimeout(timer);timer=0;
   retry.textContent=t([failed.size+' of 5 videos did not start · Retry','有 '+failed.size+' 路未播放 · 点击重试']);
   if(retry.parentElement!==summary)summary.replaceChildren(retry);
  }else if(retry.parentElement===summary)summary.textContent=summaryText;
  const active=playing();
  toggle.querySelector('use').setAttribute('href',active?'#pause':'#play');
  toggle.querySelector('span').textContent=t(active?['Pause','暂停']:['Play all','播放全部']);
  toggle.setAttribute('aria-label',t(active?['Pause all wall videos','暂停全部视频']:['Play all wall videos','播放全部视频']));
  if(!active){clearTimeout(timer);timer=0;}
 }
 function pauseWall(){
  clearTimeout(timer);timer=0;attempt++;failed.clear();
  for(const v of screens)v.pause();
  wallState();
 }
 function autoplay(){
  if(failed.size||timer||!auto||!onScreen||!playing()||pages.length===1||!budget()||modal.open||stopped)return;
  timer=setTimeout(()=>{
   timer=0;
   const focus=document.activeElement;
   if(wall.contains(focus)||shelf.contains(focus)||$('wallPager').contains(focus)||matchMedia('(hover:hover)').matches&&(wall.matches(':hover')||shelf.matches(':hover'))){
    autoplay();return;
   }
   if(playing()&&budget())turn(1,false);
  },17500);
 }
 function startWall(){
  if(modal.open||document.hidden||!onScreen)return;
  const run=++attempt;
  failed.clear();wallState();
  pauseOthers(...screens);
  for(const v of screens){
   v.muted=true;
   if(!v.paused&&!v.error&&v.readyState>=2)continue;
   if(v.error)v.load();
   v.play().then(()=>{
    if(document.hidden||!onScreen||stopped||modal.open){v.pause();return}
    if(run!==attempt)return;
    failed.delete(v);wallState();autoplay();
   }).catch(err=>{
    if(run===attempt&&err?.name!=='AbortError')failedStart(v);
   });
  }
 }
 function manage(){
  if(!onScreen||document.hidden||modal.open)pauseWall();
  else if(budget()&&!stopped&&!legacy)startWall();
  else wallState();
 }
 function draw(){
  const list=pages[page];
  $('wallPager').hidden=pages.length<2;
  $('wallPage').textContent=pad(page+1)+' / '+pad(pages.length);
  $('wallPage').setAttribute('aria-live',auto?'off':'polite');
  $('wallPrev').setAttribute('aria-label',t(['Previous five videos','上一组五段视频']));
  $('wallNext').setAttribute('aria-label',t(['Next five videos','下一组五段视频']));
  $('wallSummary').textContent=t([
   (pages.length*5)+' simulation clips · Choose one to replay',
   (pages.length*5)+' 段仿真精选 · 点选任一画面回放'
  ]);
  list.forEach((c,i)=>{
   const a=links[i],v=screens[i];
   a.querySelector('b').textContent=t(c.label);
   a.href=c.target;
   if(c.key){
    a.setAttribute('aria-haspopup','dialog');
    a.setAttribute('aria-label',prefix(c)+' · '+t(c.label)+' · '+c.score+'/100');
   }else{
    a.removeAttribute('aria-label');a.removeAttribute('aria-haspopup');
   }
   const tag=a.querySelector('.sceneTag');
   tag.hidden=!c.key;
   tag.textContent=c.key?prefix(c):'';
   if(!i)a.querySelector('em').textContent=t(['Run ','本局 '])+c.score+'/100';
   if(v.getAttribute('src')!==c.file+'.mp4'){
    v.poster=c.file+'.jpg';v.preload='none';v.src=c.file+'.mp4';
    v.classList.remove('hasError');
   }
  });
  drawChapters();summaryText=summary.textContent;face();wallState();
 }
 function turn(step,manual){
  const active=playing();
  pauseWall();
  page=(pages.length+page+step)%pages.length;
  if(manual){
   auto=false;
   selectQuery('wall',String(page+1));
  }
  draw();
  if(active&&onScreen&&!modal.open)startWall();
 }
 $('wallPrev').onclick=()=>turn(-1,true);
 $('wallNext').onclick=()=>turn(1,true);
 toggle.onclick=()=>{
  stopped=playing();
  if(stopped)pauseWall();else startWall();
 };
 function movieTime(){
  if(!current)return;
  const s=timecode(current,movie);
  if($('projectClock').textContent!==s)$('projectClock').textContent=s;
 }
 function advance(){
  cancelAnimationFrame(movieFrame);movieTime();
  if(!movie.paused&&!movie.ended)movieFrame=requestAnimationFrame(advance);
 }
 function modalCopy(){
  const c=current;
  if(!c)return;
  $('projectTitle').textContent=t(c.label)+' · '+t(['Run score ','本局得分 '])+c.score+'/100';
  $('projectSource').textContent=[
   c.study==='benchmark'?t(['Local RUABench','本地 RUABench'])+(c.cohort==='pilot'?t([' · Pilot',' · 早期试跑']):c.cohort==='fresh'?t([' · New layouts',' · 新随机布局']):t([' · Known layouts',' · 已见布局'])):t(['RUABench development example','RUABench 开发样例']),
   t(['Layout ','布局 '])+pad(c.layout),c.arm+' '+t(names[c.arm]),
   t(c.clock==='offline'?['Paused clock','暂停计时']:['Real time','实时计时']),
   t(c.view==='scene'?(c.crop?['Scene · crop','外部机位 · 裁切']:['Scene','外部机位']):['Wrist','腕部机位']),
   t(['1× simulation time','原速仿真时间'])
  ].join(' · ');
  $('projectClose').setAttribute('aria-label',t(['Close clip','关闭回放']));
  $('projectClock').setAttribute('aria-label',t(['Source time','原片时间']));
  $('projectDirect').href=c.target;
  document.dispatchEvent(new CustomEvent('wall-projection',{detail:c}));
  movie.setAttribute('aria-label',$('projectTitle').textContent);
 }
 function project(c){
  pauseWall();
  current=c;
  modalCopy();
  if(!modal.open)modal.showModal();
  movie.pause();
  movie.poster=c.file+'.jpg';
  if(movie.getAttribute('src')!==c.target||movie.error){movie.src=c.target;movie.load()}
  else if(movie.currentTime)movie.currentTime=0;
  movieTime();play(movie);
 }
 function moveProject(n){
  const at=featured.indexOf(current);
  project(featured[(featured.length+at+n)%featured.length]);
 }
 document.addEventListener('wall-inspect',e=>{
  const c=featured.find(movie=>movie.key===e.detail);
  if(c&&modal.showModal)project(c);
 });
 document.addEventListener('paired-autoplay',e=>{
  if(stopped||!budget()||modal.open)e.preventDefault();
 });
 $('projectNext').onclick=()=>moveProject(1);
 $('projectPrev').onclick=()=>moveProject(-1);
 $('projectClose').onclick=()=>modal.close();
 modal.addEventListener('close',()=>{
  if(modal.open)return;
  movie.pause();movie.removeAttribute('src');movie.load();current=null;
  manage();
 });
 modal.addEventListener('click',e=>{
  if(e.target!==modal)return;
  const b=modal.getBoundingClientRect();
  if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)modal.close();
 });
 modal.addEventListener('keydown',e=>{
  if(e.target===movie||e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
   e.preventDefault();moveProject(e.key==='ArrowRight'?1:-1);
  }
 });
 movie.addEventListener('playing',advance);
 movie.addEventListener('seeked',movieTime);
 movie.addEventListener('pause',()=>{cancelAnimationFrame(movieFrame);movieTime()});
 for(const [i,a] of links.entries()){
  const badge=document.createElement('small');
  badge.className='sceneTag';badge.hidden=true;badge.setAttribute('aria-hidden','true');
  a.append(badge);
  a.addEventListener('click',e=>{
   const c=pages[page][i];
   if(!c.key||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
   e.preventDefault();e.stopImmediatePropagation();
   if(modal.showModal)project(c);else location.href=c.target;
  },true);
  const v=screens[i];
  v.addEventListener('playing',()=>{failed.delete(v);wallState()});
  v.addEventListener('pause',wallState);
  v.addEventListener('error',()=>{
   if(!v.error)return;
   v.classList.add('hasError');failedStart(v);
  });
  v.addEventListener('canplay',()=>v.classList.remove('hasError'));
 }
 screens[0].addEventListener('playing',()=>{tick();autoplay()});
 screens[0].addEventListener('pause',()=>{cancelAnimationFrame(wallFrame);face()});
 screens[0].addEventListener('seeked',face);
 new IntersectionObserver(([entry])=>{
  onScreen=entry.isIntersecting&&entry.intersectionRatio>0;manage();
 },{rootMargin:'-50px 0px 0px 0px',threshold:[0,.001]}).observe(wall);
 window.addEventListener('pagehide',()=>{pauseWall();movie.pause()});
 window.addEventListener('pageshow',e=>{if(e.persisted)manage()});
 document.addEventListener('visibilitychange',manage);
 connection?.addEventListener?.('change',()=>{
  if(lowData())pauseWall();else manage();
 });
 document.addEventListener('showcase-language',()=>{draw();modalCopy()});
 motion.addEventListener('change',()=>{
  if(motion.matches)pauseWall();else manage();
 });
 draw();
 return {wall,wallState,pauseWall,allowMotion:()=>budget()&&!stopped&&!modal.open};
}

// Independent sets. Equal layout numbers on different sets refer to different arrangements.
document.addEventListener('DOMContentLoaded',()=>{
 const compare=$('crossLayouts');
 if(!compare||typeof parcelPairData==='undefined'||!parcelPairData.published)return;
 const {matched,fresh}=parcelPairData;
 const valid=(study,name)=>study?.cohort===name&&study.complete===true&&study.rows?.length===90&&
  study.rows.every(r=>typeof r.controlled==='boolean'&&(!r.controlled||r.full)&&r.full===(r.score===100))&&
  !$('pairBatches').querySelector('[data-cohort="'+name+'"]').hidden;
 if(!valid(matched,'matched')||!valid(fresh,'fresh'))return;
 const scope=compare.querySelector('summary strong');
 const headline=compare.querySelector('summary span');
 const table=compare.querySelector('table');
 const lead=compare.querySelector('p');
 const total=(study,arm,field)=>{
  const subset=study.rows.filter(row=>!arm||row.arm===arm);
  return [subset.filter(r=>r[field]).length,subset.length];
 };
 function render(){
  const known=total(matched,null,'controlled').join('/');
  const novel=total(fresh,null,'controlled').join('/');
  scope.textContent=t(['Known vs new layouts · 180 trials','已见与新布局对照 · 180 局']);
  headline.textContent=t(['Controlled finishes · Known '+known+' · New '+novel,'受控完成 · 已见 '+known+' · 新布局 '+novel]);
  lead.textContent=t([
   'Each set uses the same objects in 15 arrangements, with 30 trials per decision group. Layout numbers start over, so the same number refers to a different scene in each set.',
   '两批使用相同物体，各有 15 种摆放，每组各跑 30 局。两批独立编号，同号布局对应不同摆放。'
  ]);
  const group=t(['Group','组别']),old=t(['Known','已见']),recent=t(['New','新布局']);
  const columns=[t(['Native pass','原生达标']),t(['Controlled finish','受控完成'])];
  const labels={A:t(['Rules','固定规则']),B:t(['Plan once','看图一次']),C:t(['Can replan','可重规划'])};
  const heading='<thead><tr><th scope="col" rowspan="2">'+group+'</th>'+
    columns.map(name=>'<th scope="colgroup" colspan="2">'+name+'</th>').join('')+'</tr><tr>'+
    [old,recent,old,recent].map(s=>'<th scope="col">'+s+'</th>').join('')+'</tr></thead>';
  function result(arm){
   const title=arm?arm+' <span>'+labels[arm]+'</span>':t(['All groups','合计']);
   let row='<tr><th scope="row">'+title+'</th>';
   for(const field of ['full','controlled']){
    for(const study of [matched,fresh]){
     const [n,d]=total(study,arm,field);
     row+='<td><b>'+n+'<small>/'+d+'</small></b><i aria-hidden="true" style="--portion:'+100*n/d+'%"></i></td>';
    }
   }
   return row+'</tr>';
  }
  table.innerHTML=heading+'<tbody>'+['A','B','C'].map(result).join('')+'</tbody><tfoot>'+result(null)+'</tfoot>';
 }
 render();compare.hidden=false;
 document.addEventListener('showcase-language',render);
});
