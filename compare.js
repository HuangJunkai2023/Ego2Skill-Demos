// Both languages use the same archived outcomes, durations and replay files.
(() => {
 const keys=['astra','qwen'], groups=['all','fresh','repeat'];
 const status=n=>tr(['No run','First pass','After retry'],['未执行','首次完成','重答后完成'])[n];
 const groupName=r=>r.group==='fresh'?tr('New','新布局'):tr('Retest','复测');
 const trial=i=>tr('Trial '+pad(i+1),'第 '+pad(i+1)+' 场');
 let current=3, batch=0, final=false;
 const findings=[
  [['Astra completed 11 more trials on the first response. Qwen’s median response was 6.04 seconds faster.','Astra 首次多完成 11 场。千问回答耗时中位数短 6.04 秒。'],
   ['Qwen recovered ten trials on the second response. Only trial 04 remained incomplete.','千问重答后追回 10 场。最终仅差 1 场，差异来自第 04 场。']],
  [['Astra passed all 16 new layouts on its first response. Qwen needed another response in eight.','16 个新布局里，Astra 全部一次通过，千问有 8 场需要重答。'],
   ['Qwen recovered eight trials. Both agents completed all 16 new layouts.','千问追回 8 场。两边最终都完成了全部 16 个新布局。']],
  [['On the four repeated layouts, Astra passed all four on the first response. Qwen passed one.','4 场旧布局复测中，Astra 全部一次通过，千问一次通过 1 场。'],
   ['Qwen recovered two trials. Both answers failed the pre-execution check on trial 04.','千问追回 2 场。第 04 场两次回答都没通过执行前检查。']]
 ];
 function select(i,load,autoplay){
  current=i;
  const r=rounds[i],only=i===3;
  document.querySelectorAll('.pair,.bars').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.i===i)));
  $('counter').textContent=groupName(r)+' · '+trial(i);
  $('example').textContent=tr(instructionsEN[i],r.task);
  $('verdict').innerHTML=keys.map((key,n)=>'<div><b>'+(n?tr('Qwen','千问'):'Astra')+'</b><span data-ok="'+r[key][0]+'">'+status(r[key][0])+'</span><time>'+r[key][1].toFixed(2)+' s</time></div>').join('');
  $('context').textContent=only?tr('Both Qwen responses failed the duration check. Only Astra executed this trial.','千问两次都没通过时长检查，未进入执行。画面仅为 Astra 的结果。'):tr('Both agents produced identical motions. One replay represents both runs.','两位智能体的最终执行轨迹相同，共用一段回放。');
  $('replaykind').textContent=pad(i+1)+'  /  '+(only?tr('Astra · 1×','Astra · 原速'):tr('Shared replay · 2×','共同结果 · 2×'));
  run.setAttribute('aria-label',trial(i)+' · '+$('example').textContent);
  if(load){
   run.pause();run.poster=only?'media/studio.jpg':'';
   run.preload=autoplay?'auto':'metadata';
   run.src=only?'media/studio.mp4':'media/task-'+pad(i+1)+'.mp4';
  }
  if(autoplay){
   if(innerWidth<850)run.closest('.detail').scrollIntoView({block:'center'});
   play(run);
  }
 }
 function render(){
  const list=rounds.map((r,i)=>({...r,i})).filter(r=>!batch||r.group===groups[batch]);
  for(const [id,active] of [['batch',batch],['attempt',+final]])
   Array.from($(id).children).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===active)));
  $('scoreline').innerHTML=keys.map((key,j)=>{
   const n=list.length,ok=list.filter(r=>final?r[key][0]>0:r[key][0]===1).length;
   const ms=list.map(r=>Math.round(r[key][1]*1000)).sort((a,b)=>a-b);
   const mid=Math.round((ms[n/2-1]+ms[n/2])/20)/100;
   return '<div class="side"><h3>'+(j?'Qwen2.5-VL 7B':'GPT-6.3 Astra <small>High</small>')+'</h3><div class="ratio"><b>'+ok+'</b><span> / '+n+'</span><strong>'+(100*ok/n).toFixed(0)+'%</strong></div><div class="measure"><i style="width:'+(ok/n*100)+'%"></i></div><div class="delay">'+tr('Median response','回答中位耗时')+' <b>'+mid.toFixed(2)+' s</b></div></div>';
  }).join('');
  $('finding').textContent=tr(...findings[batch][+final]);
  const halves=list.length===4?[list]:[list.slice(0,list.length/2),list.slice(list.length/2)];
  $('arena').innerHTML=halves.map(part=>'<div class="half"><div class="tags"><span>Astra</span><span>'+tr('Qwen','千问')+'</span></div>'+part.map(r=>{
   const label=trial(r.i)+' · Astra '+status(r.astra[0])+' · '+tr('Qwen','千问')+' '+status(r.qwen[0]);
   return '<button class="pair" aria-label="'+label+'" data-i="'+r.i+'" title="'+label+'"><span>'+pad(r.i+1)+'</span>'+keys.map(k=>'<i data-ok="'+r[k][0]+'">'+['×','','2'][r[k][0]]+'</i>').join('')+'</button>';
  }).join('')+'</div>').join('');
  $('arena').dataset.final=final;
  const seconds=Math.max(...rounds.flatMap(r=>keys.map(k=>r[k][1])));
  $('latency').innerHTML=list.map(r=>{
   const label=trial(r.i)+' · Astra '+r.astra[1].toFixed(2)+' s · '+tr('Qwen','千问')+' '+r.qwen[1].toFixed(2)+' s';
   return '<button class="bars" aria-label="'+label+'" title="'+label+'" data-i="'+r.i+'">'+keys.map(k=>'<i style="height:'+100*r[k][1]/seconds+'%"></i>').join('')+'<span>'+pad(r.i+1)+'</span></button>';
  }).join('');
  document.querySelectorAll('.pair,.bars').forEach(b=>b.onclick=()=>select(+b.dataset.i,current!==+b.dataset.i,true));
  const next=list.some(r=>r.i===current)?current:list[0].i;
  select(next,!run.hasAttribute('src')||next!==current,false);
 }
 run.onplay=()=>film.pause();
 new IntersectionObserver(([e])=>{if(!e.isIntersecting)run.pause()}).observe(run);
 Array.from($('batch').children).forEach((b,i)=>b.onclick=()=>{batch=i;render()});
 Array.from($('attempt').children).forEach((b,i)=>b.onclick=()=>{final=!!i;render()});
 render();
 document.addEventListener('translate',render);
})();
