'use strict';
(() => {
 if(typeof rounds==='undefined'||typeof trialsInEnglish==='undefined')return;
 if(rounds.length!==20||trialsInEnglish.length!==20)return;
 const movie=$('cuePlayer'),list=$('cueButtons'),keys=['astra','qwen'];
 const names=['GPT-6.3 Astra · High','Qwen2.5-VL 7B'];
 const number=n=>String(n+1).padStart(2,'0');
 const outcome=result=>t([
  ['No execution','未执行'],['First answer','首次完成'],['After retry','重答后完成']
 ][result]);
 const trial=i=>t(['Trial ','第 '])+number(i)+t(['',' 场']);
 const message=i=>t([trialsInEnglish[i],rounds[i].task]);
 const poster=i=>'media/commands/'+number(i)+'.jpg';
 function renderChart(){
  const count=key=>[1,2,0].map(result=>rounds.filter(r=>r[key][0]===result).length);
  const legend=[1,2,0].map((result,j)=>'<span><i class="band'+j+'"></i>'+outcome(result)+'</span>').join('');
  $('cueChart').innerHTML='<div class="cueLegend">'+legend+'</div>'+keys.map((key,i)=>{
   const n=count(key);
   const detail=n.map((amount,j)=>outcome([1,2,0][j])+' '+amount).join(' · ');
   return '<p>'+names[i]+'</p><div role="img" aria-label="'+detail+'">'+
    n.map((amount,j)=>amount?'<span class="band'+j+'" style="width:'+amount*5+'%">'+amount+'</span>':'').join('')+
    '</div>';
  }).join('');
 }
 let choice=6;
 videos.push(movie);observer.observe(movie);
 movie.onplay=()=>pauseOthers(movie);
 function show(){
  const sample=rounds[choice];
  $('cueText').textContent='“'+message(choice)+'”';
  $('cueTime').textContent=trial(choice)+' · '+(choice===3?t(['Astra · 1×','Astra · 原速']):t(['Shared · 2×','共同结果 · 2 倍速']));
  movie.setAttribute('aria-label',trial(choice)+' · '+message(choice));
  $('cueScores').innerHTML=keys.map((k,i)=>{
   const [state,seconds]=sample[k];
   return '<div><b>'+names[i]+'</b><span>'+outcome(state)+'</span><time>'+seconds.toFixed(2)+t([' s',' 秒'])+'</time></div>';
  }).join('');
  $('cueNote').textContent=(choice===3?t([
    'Only Astra executed this recording. Qwen did not give a valid duration on either attempt.',
    '本场仅 Astra 执行。千问两次回答都未给出合格的保持时长。'
   ]):t([
    'Both agents executed the same motion. One reconstructed replay represents both results.',
    '两位智能体最终执行的动作相同，共用一段轨迹重绘回放。'
   ]))+t([
    ' Response times include communication and retries, excluding robot motion. The agents ran in different environments.',
    ' 回答时间含通信和重答，不含机械臂运动。两位智能体的运行环境不同。'
   ]);
  Array.from(list.children,(b,i)=>{
   b.setAttribute('aria-pressed',String(i===choice));b.tabIndex=i===choice?0:-1;
  });
 }
 function select(i){
  choice=(i+rounds.length)%rounds.length;
  movie.pause();movie.poster=poster(choice);
  movie.src=choice===3?'media/studio.mp4':'media/task-'+number(choice)+'.mp4';
  show();play(movie);
  const b=movie.getBoundingClientRect();
  if(b.top<0||b.bottom>innerHeight)movie.scrollIntoView({block:'center',behavior:'instant'});
 }
 for(let n=0;n<rounds.length;n++){
  const button=document.createElement('button');button.type='button';
  button.innerHTML='<img src="'+poster(n)+'" alt="" loading="lazy" width="240" height="165"><b>'+number(n)+'</b>';
  button.onclick=()=>select(n);list.append(button);
 }
 $('cuePrev').onclick=()=>select(choice-1);
 $('cueNext').onclick=()=>select(choice+1);
 list.addEventListener('keydown',e=>{
  const col=getComputedStyle(list).gridTemplateColumns.split(' ').length;
  const i=Array.from(list.children).indexOf(e.target);
  const step={ArrowLeft:-1,ArrowRight:1,ArrowUp:-col,ArrowDown:col,Home:-i,End:rounds.length-i-1}[e.key];
  if(step===undefined||i<0)return;
  e.preventDefault();
  const next=(i+step+rounds.length)%rounds.length;
  list.children[next].focus();
 });
 function translate(){
  Array.from(list.children,(b,i)=>{
   b.setAttribute('aria-label',trial(i)+' · '+message(i));b.title=message(i);
  });
  $('cuePrev').setAttribute('aria-label',t(['Previous recording','上一段回放']));
  $('cueNext').setAttribute('aria-label',t(['Next recording','下一段回放']));
  list.setAttribute('aria-label',t(['Choose a sorting request','选择分拣指令']));
  renderChart();show();
 }
 document.addEventListener('showcase-language',translate);
 translate();$('commands').hidden=false;
})();
