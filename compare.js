(() => {
 const lines=$('lines'),panel=$('trace'),curtain=$('curtain'),second=$('peer');
 let before=-1,plots=[],pair=false,desk=false,raf,sharing=false;
 const inks=['#ffac54','#51ceff','#73efce','#ff9977'];
 let ceiling=125;
 function pos(h){return 60-h*53/ceiling}
 function curves(id){
   before=-1;
   plots=id==='studio'?heights:measures[id];desk=id==='office';
   pair=!desk&&id!=='studio'&&id!=='retry';
   panel.hidden=false;panel.classList.toggle('twin',pair);
   $('axisName').textContent=desk?'已完成步骤':pair?'中心高度 · 毫米':'物体中心高度';
   $('cyan').hidden=desk;
   $('frame').max=plots[0].length-1;
   ceiling=desk?7:Math.max(120,Math.max(...plots.flat())+5);
   const colors=desk?[inks[2]]:pair?[inks[3],inks[2]]:inks.slice(0,2);
   const shapes=plots.map((samples,i)=>{
     const curve='M'+samples.map((h,k)=>(k*370/(samples.length-1)).toFixed(2)+','+pos(h).toFixed(1)).join(' ');
     return '<g style="color:'+colors[i]+'"><path d="'+curve+'" stroke="currentColor" stroke-width="1.8" fill="none"/><path d="'+curve+'V64H0Z" fill="url(#wash'+i+')"/></g>';
   }).join('');
   lines.innerHTML='<defs>'+colors.map((color,i)=>'<linearGradient id="wash'+i+'" x1="0" x2="0" y1="0" y2="1"><stop stop-color="'+color+'" stop-opacity=".46"/><stop offset="1" stop-color="'+color+'" stop-opacity="0"/></linearGradient>').join('')+
   '<clipPath id="trail"><rect id="shown" width="0" height="64"/></clipPath><g id="plots">'+shapes+'</g></defs><path d="M0 8H370M0 31H370M0 54H370" stroke="#b8edf22b" stroke-dasharray="2 4"/><use href="#plots" opacity=".48"/><use href="#plots" clip-path="url(#trail)"/><g id="needle"><path stroke="#eaffffbe" d="M0 0V64"/>'+colors.map(c=>'<circle r="3.7" fill="'+c+'"/>').join('')+'</g>';
   drawAt(0);
 }
 function drawAt(t){
   const i=Math.min(plots[0].length-1,Math.max(0,Math.floor(t*20)));
   if(i===before)return;
   before=i;
   const x=i*370/(plots[0].length-1);
   $('frame').value=i;
   $('shown').setAttribute('width',x+1);
   $('needle').setAttribute('transform','translate('+x+' 0)');
   plots.forEach((values,n)=>{
     const h=values[i],o=$(n?'cyan':'cube');
     o.textContent=desk?h+' / 7':(pair?(n?'新版 ':'初版 '):(n?'圆柱 ':'方块 '))+h.toFixed(1)+(pair?'':' mm');
     o.style.color=desk?inks[2]:pair?inks[3-n]:inks[n];
     $('needle').children[n+1].setAttribute('cy',pos(h));
   });
   $('frame').setAttribute('aria-valuetext',(i/20).toFixed(2)+' 秒，'+$('cube').textContent+(desk?'':'，'+$('cyan').textContent));
 }
 function lock(force=false){
   if(sharing&&second.readyState>=1&&(force||Math.abs(second.currentTime-video.currentTime)>.08))second.currentTime=video.currentTime;
 }
 function sync(){
   if(!sharing)return;
   second.playbackRate=video.playbackRate;
   lock(true);
   if(!video.paused)second.play().catch(()=>{});
 }
 window.showTrace=(id,split)=>{
   curves(id);
   sharing=split;
   second.pause();second.hidden=curtain.hidden=!split;
   player.classList.toggle('split',split);
   if(split){
     second.src='media/'+id+'-before.mp4';second.onloadedmetadata=sync;second.load();
     $('divider').value=50;player.style.setProperty('--cut','50%');
   }
 }
 $('divider').oninput=e=>player.style.setProperty('--cut',e.target.value+'%');
 const follow=()=>{drawAt(video.currentTime);lock();if(!video.paused&&!video.ended)raf=requestAnimationFrame(follow)};
 video.addEventListener('play',()=>{cancelAnimationFrame(raf);follow();sync()});
 video.addEventListener('waiting',()=>second.pause());
 video.addEventListener('playing',sync);
 video.addEventListener('seeked',()=>{lock(true);drawAt(video.currentTime)});
 video.addEventListener('ratechange',sync);
 video.addEventListener('pause',()=>{second.pause();lock(true);drawAt(video.currentTime)});
 $('frame').oninput=e=>{const t=e.target.value/20;video.currentTime=t;drawAt(t)};
 window.showTrace('studio',false);
 window.traceAt=drawAt;
 follow();
 const agents=['astra','qwen'];
 const names=['GPT-6.3 Astra','Qwen2.5-VL 7B'];
 const batchNames=['all','fresh','repeat'];
 const digit=n=>String(n).padStart(2,'0');
 const status=['未执行','首次完成','重试后完成'];
 const run=$('run');
 let current=3,batch=0,final=false;
 function switcher(id,active){[...$(id).children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===active)))}
 function snapshot(){
   const list=rounds.map((r,i)=>({...r,i})).filter(r=>!batch||r.group===batchNames[batch]);
   switcher('batch',batch);
   switcher('attempt',+final);
   $('scoreline').innerHTML=agents.map((key,j)=>{
     const first=list.filter(r=>r[key][0]===1).length;
     const n=list.length;
     const ok=final?list.filter(r=>r[key][0]>0).length:first;
     const ms=list.map(r=>Math.round(r[key][1]*1000)).sort((a,b)=>a-b);
     const mid=Math.round((ms[n/2-1]+ms[n/2])/20)/100;
     return '<div class="side"><h3>'+names[j]+(j?'':' <small>High</small>')+'</h3><div class="ratio"><b>'+ok+'</b><span> / '+n+'</span><strong>'+(100*ok/n).toFixed(0)+'%</strong></div><div class="measure"><i style="width:'+(ok/n*100)+'%"></i></div><div class="delay">回答中位耗时 <b>'+mid.toFixed(2)+' s</b></div></div>';
   }).join('');
   const facts=[
    ['Astra 首次多完成 11 场。千问有 11 场需要再答一次，中位耗时短 6.04 秒。','千问重试后追回 10 场。最终仅差 1 场，差异来自第 04 场。'],
    ['16 个新布局里，Astra 全部一次通过，千问有 8 场需要重试。','千问重试后追回 8 场。两边最终都完成了全部 16 个新布局。'],
    ['这 4 场是旧布局复测。Astra 全部一次通过，千问一次通过 1 场。','千问追回 2 场。第 04 场两次回答都没通过执行前检查。']
   ];
   $('finding').textContent=facts[batch][+final];
   const groups=list.length===20?[list.slice(0,10),list.slice(10)]:list.length===16?[list.slice(0,8),list.slice(8)]:[list];
   $('arena').innerHTML=groups.map(part=>'<div class="half"><div class="tags"><span>Astra</span><span>千问</span></div>'+part.map(r=>{
     const label='第 '+digit(r.i+1)+' 场，Astra 首次完成，千问'+status[r.qwen[0]];
     return '<button class="pair" aria-label="'+label+'" data-i="'+r.i+'" title="'+label+'"><span>'+digit(r.i+1)+'</span>'+agents.map(k=>'<i data-ok="'+r[k][0]+'">'+(r[k][0]===1?'':r[k][0]===2?'2':'×')+'</i>').join('')+'</button>';
   }).join('')+'</div>').join('');
   $('arena').dataset.final=final;
   const seconds=Math.max(...rounds.flatMap(r=>agents.map(k=>r[k][1])));
   $('latency').innerHTML=list.map(r=>{
     const label='第 '+digit(r.i+1)+' 场，Astra '+r.astra[1].toFixed(2)+' 秒，千问 '+r.qwen[1].toFixed(2)+' 秒';
     return '<button class="bars" aria-label="'+label+'" title="'+label+'" data-i="'+r.i+'">'+agents.map(k=>'<i style="height:'+100*r[k][1]/seconds+'%"></i>').join('')+'<span>'+digit(r.i+1)+'</span></button>';
   }).join('');
   document.querySelectorAll('.bars').forEach(b=>b.onclick=()=>show(+b.dataset.i,true));
   document.querySelectorAll('.pair').forEach(b=>b.onclick=()=>show(+b.dataset.i,true));
   if(!list.some(r=>r.i===current))show(list[0].i,false);
   else highlight();
 }
 function highlight(){
   document.querySelectorAll('.pair,.bars').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.i===current)));
   $('counter').textContent=(rounds[current].group==='fresh'?'新布局':'复测')+' · 第 '+digit(current+1)+' 场';
 }
 function show(i,autoplay){
   current=i;
   const r=rounds[i];
   highlight();
   $('example').textContent=r.task;
   $('verdict').innerHTML=agents.map((name,n)=>'<div><b>'+(n?'千问':'Astra')+'</b><span data-ok="'+r[name][0]+'">'+status[r[name][0]]+'</span><time>'+r[name][1].toFixed(2)+' s</time></div>').join('');
   const only=i===3;
   $('context').textContent=only?'千问两次都没通过时长检查，未进入执行。画面仅为 Astra 的结果。':'两个 Agent 最终完成的动作轨迹相同，展示同一段回放。';
   $('replaykind').textContent=digit(i+1)+(only?'  /  Astra · 原速':'  /  共同结果 · 2×');
   run.pause();
   run.poster=only?'media/studio.jpg':'';
   run.preload=autoplay?'auto':'metadata';
   run.src=only?'media/studio.mp4':'media/task-'+digit(i+1)+'.mp4';
   if(autoplay){
     video.pause();
     if(innerWidth<850 ) {
       const bounds=run.getBoundingClientRect();
       if(bounds.bottom>innerHeight||bounds.top<0)run.closest('.detail').scrollIntoView({block:'center'});
     }
     run.play().catch(()=>{});
   }
 }
 run.onplay=()=>video.pause();
 new IntersectionObserver(([entry])=>{if(!entry.isIntersecting)run.pause()}).observe(run);
 [...$('batch').children].forEach((b,i)=>b.onclick=()=>{batch=i;snapshot()});
 [...$('attempt').children].forEach((b,i)=>b.onclick=()=>{final=!!i;snapshot()});
 snapshot();
 show(current,false);
})();
