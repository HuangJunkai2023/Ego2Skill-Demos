'use strict';
(()=>{
 if(typeof lidMeasures==='undefined'||lidMeasures.length!==4||!lidMeasures.every(x=>x.length===800))return;
 const clips=[
  [['The probe opened the lid 74.6°. When it lifted, the lid fell shut. Now turn the link off.',
    '橙色探头按住踏板，桶盖打开了 74.6°，抬起探头后盖子回落。切到「断开联动」，看看同一次按压有什么不同。'],
   ['The probe touched the pedal at 1.095 s. By 1.235 s the lid had turned more than 20°. The median pedal movement during the hold was 13.4°.',
    '1.095 秒时探头接触踏板，1.235 秒时桶盖转过 20°。保持期间踏板转角变化的中位数为 13.4°。']],
  [['With the link off, the pedal still moved 13.4°. The lid stayed shut.',
    '断开踏板和桶盖的联动后，踏板仍然转动了 13.4°，桶盖却一直没打开。'],
   ['The probe followed the same path. A moving pedal alone does not confirm that the bin opened.',
    '探头沿同一路线按压。只看踏板动了，还不能判断盖子已经打开。']],
  [['The probe moved down beside the bin. It missed the pedal, and the lid stayed shut.',
    '探头在垃圾桶一旁下压，没碰到踏板，桶盖保持关闭。'],
   ['The contact point shifted 29 cm to one side. The close-up widens to keep the probe in view.',
    '按压位置横移了 29 厘米。特写视角稍微拉远，方便同时看见探头和踏板。']],
  [['The probe stayed above the pedal for four seconds. The lid stayed shut.',
    '探头在踏板上方停留了 4 秒。没有按压，桶盖保持关闭。'],
   ['The slight movement at the start occurs as the bin settles. There was no contact with the probe.',
    '开头的轻微运动来自桶身落稳。探头始终没有接触踏板。']]
 ];
 const copy=[
  [['Deep press','固定深压'],5,2],[['Shallow press','固定浅压'],6,2],[['First contact test','初次触压'],5,0],
  [['7 mm · steady','7 毫米 · 匀速'],6,0],[['7 mm · slowing','7 毫米 · 减速'],6,0],
  [['9 mm · steady','9 毫米 · 匀速'],6,6],[['9 mm · slowing','9 毫米 · 减速'],6,6]
 ];
 const film=$('lidMovie'),seek=$('lidSeek'),toggle=$('lidPlay'),still=$('lidStill'),zoom=$('lidDetail');
 videos.push(film);
 const ctx=zoom.getContext('2d'),steps=[...$('lidCases').querySelectorAll('button')];
 const win=159, initial=70, fps=40;
 let id=0,frame=initial,mark,rate=1,ticket=null,serial=0,ready=false,auto=false;
 const videoFor=i=>'media/lid/press-'+(i+1);
 const x=i=>49+438*i/800;
 const stampL=i=>((5*i+1)/200).toFixed(3)+' s';
 const bounded=i=>Math.max(0,Math.min(win,i));
 const mediaAt=i=>(i+.09)/fps;
 function score(){
  const heading=t(['Press','按压方式']);
  const cells=(n,held)=>'<span class="lidNumber'+(held?' lidHeld':'')+'">'+
    Array.from({length:6},(_,i)=>'<i aria-hidden="true" class="'+(i<n?'hit':'')+'"></i>').join('')+'<b>'+n+'/6</b></span>';
  $('lidRows').innerHTML='<div class="lidScore"><span class="lidName">'+heading+'</span><span class="lidNumber">'+
   t(['Opened','开盖'])+'</span><span class="lidNumber">'+t(['All checks','全部通过'])+'</span></div>'+
   copy.map(([label,a,b])=>'<div class="lidScore"><span class="lidName">'+t(label)+'</span>'+cells(a,false)+cells(b,true)+'</div>').join('');
 }
 function graph(){
  let s='';
  const grid=(a,b,c,d)=>'<path stroke="#ced2ca" stroke-width=".85" d="M'+a+' '+b+' L'+c+' '+d+'"/>';
  const label=(u,v,word,anchor='end')=>'<text text-anchor="'+anchor+'" x="'+u+'" y="'+v+'">'+word+'</text>';
  for(const [j,w] of [[12,'80°'],[54,'40°'],[96,'0°'],[113,'5 N'],[156,'0']]){
   s+=grid(49,j,487,j)+label(41,j+4,w);
  }
  for(let i=0;i<=4;i++){
   const e=x(i*200);
   s+=grid(e,11,e,156)+label(e,176,i+' s','middle');
  }
  ['--lid','--pedal','--press'].forEach((style,k)=>{
   const line=lidMeasures[id].map((r,i)=>{
    const y=k===2?156-r[k]*8.6:96-r[k]*1.05;
    return x(i+1).toFixed(2)+','+y.toFixed(2);
   }).join(' ');
   s+='<polyline points="'+line+'" fill="none" stroke="var('+style+')" stroke-width="'+(k===2?1.45:2.5)+'"/>';
  });
  $('lidChart').innerHTML=s+'<path id="lidMark" stroke="#1d2221" stroke-width="1.5" d="M0 6v155"/>';
  mark=$('lidMark');
 }
 function paint(i,visible){
  frame=bounded(i);
  const sample=5*frame,[a,b,f]=lidMeasures[id][sample];
  if(visible&&film.readyState>=2&&!film.seeking){
   ctx.drawImage(film,0,760,820,400,0,0,820,400);
   zoom.hidden=false;
   still.hidden=true;
  }
  const angle=z=>Math.abs(z)<.05?'0.0°':z.toFixed(1)+'°';
  $('lidA').textContent=angle(a);
  $('lidB').textContent=angle(b);
  $('lidF').textContent=f.toFixed(2)+' N';
  seek.value=frame;
  seek.style.setProperty('--pct',(100*frame/win)+'%');
  $('lidTime').textContent=stampL(frame);
  seek.setAttribute('aria-valuetext',stampL(frame));
  mark.setAttribute('transform','translate('+x(sample+1)+' 0)');
 }
 function buttons(){
  const playing=!film.paused||auto;
  toggle.innerHTML=icon(playing?'pause':'play');
  toggle.setAttribute('aria-label',t(playing?['Pause replay','暂停回放']:['Play replay','播放回放']));
  $('lidRate').textContent=rate+'×';
  $('lidRate').setAttribute('aria-label',t(['Speed '+rate+'×. Change speed','当前 '+rate+' 倍速，切换速度']));
 }
 function labelAll(){
  $('lidCases').setAttribute('aria-label',t(['Test condition','对照条件']));
  seek.setAttribute('aria-label',t(['Scrub both views','同步查看两个视角']));
  $('lidCredit').href='credits.html?lang='+lang()+'#bin';
  $('lidFinding').textContent=t(clips[id][0]);
  $('lidExplain').textContent=t(clips[id][1]);
  $('lidChart').setAttribute('aria-label',t(['Lid and pedal angles and contact force during four seconds','四秒内的桶盖角度、踏板角度和接触力']));
  film.setAttribute('aria-label',t(clips[id][0]));
  zoom.setAttribute('aria-label',t(['Pedal close-up','踏板特写']));
  steps.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===id)));
  buttons();score();
 }
 function cancelFrame(){
  if(ticket!==null){
   if(film.cancelVideoFrameCallback)film.cancelVideoFrameCallback(ticket);
   else cancelAnimationFrame(ticket);
   ticket=null;
  }
 }
 function next(){
  if(film.paused||film.ended||ticket!==null)return;
  const current=serial;
  const refresh=(_,meta)=>{
   ticket=null;
   if(current!==serial||film.paused)return;
   if(!film.seeking)paint(Math.floor((meta?meta.mediaTime:film.currentTime)*fps+.0001),true);
   next();
  };
  ticket=film.requestVideoFrameCallback?film.requestVideoFrameCallback(refresh):requestAnimationFrame(refresh);
 }
 function pause(){
  cancelFrame();auto=false;
  film.pause();buttons();
 }
 function start(){
  auto=false;
  film.playbackRate=rate;
  pauseOthers(film);
  const current=serial;
  film.play().catch(()=>{if(current===serial)buttons()});
  buttons();
 }
 function position(i,play=false){
  pause();
  paint(i,false);
  if(!film.getAttribute('src')){
   auto=play;
   film.src=videoFor(id)+'-web.mp4';
   film.load();
  }else if(!ready)auto=play;
  else{
   film.currentTime=mediaAt(frame);
   if(play)start();
  }
  buttons();
 }
 function select(i,reset=false){
  if(id===i&&!reset)return;
  const at=frame;
  serial++;pause();ready=false;
  id=i;
  film.removeAttribute('src');film.load();
  film.poster=still.src=videoFor(i)+'.jpg';
  zoom.hidden=true;still.hidden=false;
  $('lidOriginal').href=videoFor(i)+'.mp4';
  $('lidIssue').hidden=true;
  graph();labelAll();
  if(at===initial&&!reset)paint(at,false);
  else position(at);
 }
 film.onloadedmetadata=()=>{
  if(!film.getAttribute('src'))return;
  ready=true;
  film.currentTime=mediaAt(frame);
  film.playbackRate=rate;
  if(auto)start();
 };
 film.onseeked=()=>{
  if(film.paused&&ready&&!film.seeking)paint(Math.floor(film.currentTime*fps+.0001),true);
 };
 film.onplaying=()=>{buttons();next()};
 film.onpause=()=>{buttons();cancelFrame()};
 film.onended=()=>{pause();paint(win,true)};
 film.onerror=()=>{if(film.getAttribute('src')){pause();$('lidIssue').hidden=false}};
 $('lidReload').onclick=()=>select(id,true);
 seek.oninput=()=>position(+seek.value);
 $('lidChart').onclick=e=>{
  const b=e.currentTarget.getBoundingClientRect();
  position(Math.round(((e.clientX-b.left)*502/b.width-49)/438*160));
 };
 steps.forEach((button,i)=>button.onclick=()=>select(i));
 toggle.onclick=film.onclick=()=>{
  if(!film.paused||auto)pause();
  else if(!ready||frame>=win)position(0,true);
  else start();
 };
 $('lidRate').onclick=()=>{rate=rate===1 ? .5 : 1;film.playbackRate=rate;buttons()};
 document.addEventListener('showcase-language',labelAll);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
 if('IntersectionObserver' in window)new IntersectionObserver(entries=>{
   if(!entries[0].isIntersecting&&!film.paused)pause();
 }).observe($('mechanism'));
 graph();labelAll();paint(initial,false);
 $('mechanism').hidden=false;
 function openContact(){
  if(location.hash!=='#contact')return;
  $('lidResults').open=true;
  requestAnimationFrame(()=>$('contact').scrollIntoView({block:'start',behavior:'instant'}));
 }
 openContact();
 window.addEventListener('hashchange',openContact);
})();
