'use strict';
(() => {
 const samples=[
  {
   id:'retry',
   title:['Second attempt','抓空重试'],
   heading:['After the first grasp misses','第一抓落空之后'],
   intro:['The test keeps the fingers open on the first attempt. The hand backs away, checks the scene again and tries a different grip. Both attempts happen in a single run.','测试让手指在第一次抓取时保持张开。机械手退开、重新观察，换一种手势再试。两次尝试都发生在同一个回合。'],
   marks:[
    [0,['Approach','接近纸箱'],['The tap is off. The brown carton sits beside the water.','水龙头已经关闭。棕色纸箱紧靠着积水。']],
    [9.55,['Miss','抓空'],['The fingers stay open. The carton remains on the table.','手指没有合拢，纸箱仍在桌面，高度曲线没有上升。']],
    [18.6,['Look again','重新观察'],['The hand is clear. The agent gets a new view and a report of the miss.','机械手已撤开。智能体收到一张新图和上次抓空的反馈。']],
    [27.1,['Try again','重新抓取'],['The hand closes around the short sides. This time the carton rises about 10 cm.','机械手从短边夹住纸箱，这一次把它抬高了约 10 厘米。']],
    [36.7,['Set down','放上白垫'],['The hand lowers the carton and lets go. The carton stays dry.','机械手把纸箱放到白垫上再松手，纸箱保持干燥。']]
   ]
  },{
   id:'delivery',
   title:['First try','一次抓起'],
   heading:['From the tap to the mat','从关阀到放稳'],
   intro:['In this layout the carton is on the right. The hand closes the tap, reaches across the table and delivers the carton on its first attempt.','这一局纸箱在右侧。机械手先关阀，再越过桌面，一次就把纸箱抓起并送到白垫。'],
   marks:[
    [0,['Shut off','关阀'],['The robot follows the same shutoff sequence in every comparison.','各组都用相同动作关闭水龙头。']],
    [20.9,['Locate','寻找目标'],['The hand moves toward the brown carton, leaving the pale parcel alone.','机械手朝棕色纸箱移动，避开浅色扁包。']],
    [29.7,['Grasp','抓取'],['The wrist view shows the fingers closing on the carton.','从腕部视角可以看到手指沿纸箱两侧收紧。']],
    [32.75,['Carry','搬运'],['The carton moves across the table while its height stays nearly level.','纸箱平移，抬升高度基本不变。']],
    [38.1,['Release','放下'],['The hand waits for the carton to rest on the ivory mat before opening.','机械手等纸箱落在象牙白垫上再张开。']]
   ]
  },{
   id:'wait',
   title:['Real-time wait','实时等待'],
   heading:['What a 41-second wait looks like','等待 41 秒，场景还在继续'],
   intro:['The simulation clock runs while the agent decides. This recording includes the full wait. A fresh view confirms the carton is still in reach.','智能体思考时仿真时钟继续走。这段录像保留了完整等待过程，收到回复后再看一眼，确认纸箱仍然可抓。'],
   marks:[
    [0,['Shut off','关阀'],['The shutoff comes first. The task clock continues to run.','先关掉水龙头，任务计时持续进行。']],
    [21.6,['Wait','开始等待'],['The hand stays clear for about 41 seconds. This part of the video is not frozen.','机械手在原处等待约 41 秒。此时物理仿真仍在运行。']],
    [62.4,['New view','更新画面'],['The robot checks a new image and submits the first move 0.20 s after capture.','重新观察场景后，机器人在这张图采集 0.20 秒后提交了第一段动作。']],
    [72.25,['Grip and lift','抓起'],['The fingers close and the carton rises about 10 cm.','手指收拢，纸箱升高约 10 厘米。']],
    [81.95,['Destination','到达白垫'],['The robot places the carton on the ivory mat and withdraws.','机械手把纸箱放上象牙白垫后撤回。']]
   ]
  },{
   id:'held',
   title:['Held too long','没有松手'],
   heading:['A lift without a delivery','抬起来了，为什么没送达？'],
   intro:['The fingers hide part of the carton at the destination. The hand cannot confirm support and keeps holding it. The run earns 20 of 100 points for the shutoff alone.','到达白垫时，手指遮住了部分纸箱。机械手无法确认底部已放稳，始终没有松手。这一局只得到关阀的 20 分，满分 100 分。'],
   marks:[
    [0,['Approach','接近'],['A controlled comparison starts just after the tap closes.','这组对照从关阀后开始。']],
    [6.9,['Grasp','抓取'],['The carton sits between the thumb and the opposite fingers.','拇指和对侧手指夹住纸箱。']],
    [9.45,['Carry','搬运'],['The hand lifts and moves the carton to the mat.','纸箱被抬高，向白垫移动。']],
    [15.6,['Obstruction','手指遮挡'],['The fingers obscure the bottom of the carton.','手指遮住了部分箱底。']],
    [17.35,['No release','没有松手'],['The hand stays closed. The task gives no points for a carton still in the hand.','机械手保持闭合。纸箱还在手里，未获得交付分。']]
   ]
  },{
   id:'released',
   title:['Same scene, released','同场景放稳'],
   heading:['A delivery in the same scene','同一场景，这次放稳了'],
   intro:['The carton and mat start in the same positions as the previous example. This time the hand releases the carton, earning 30 more points and bringing the score to 50 out of 100.','纸箱和白垫的位置与前一段相同。这次机械手确认纸箱落稳后松开，多得到 30 分，原生总分为 50/100。'],
   marks:[
    [0,['Approach','接近'],['The starting positions match the run in which the hand stayed closed.','初始位置与没有松手的那一局一致。']],
    [6.9,['Grasp','抓取'],['The hand encloses the carton in the same way.','用相同的手势夹住纸箱。']],
    [9.45,['Carry','搬运'],['The simulated hand holds the carton above the table.','纸箱在桌面上方保持稳定。']],
    [15.6,['Lower','落位'],['The hand lowers the carton until it rests on the mat.','机械手缓慢下放，直到纸箱贴住垫面。']],
    [17.35,['Open hand','松手'],['The carton stays on the mat when the fingers open. Only one package has been delivered.','手指张开后纸箱留在白垫上。这次只送达了一件包裹。']]
   ]
  },{
   id:'slip',
   title:['Unplanned drop','意外滑落'],
   heading:['The score can hide a drop','得了分，为什么还算失误？'],
   intro:['The carton slips from the fingers and lands dry on the intended mat. The task awards the same 50 points as a deliberate placement. Watch the wrist view just before 21 seconds.','纸箱从手中滑脱，碰巧干燥地落在目标垫上，原生判分仍是 50 分。看第 21 秒前后的腕部视角，就能看出这次没有主动松手。'],
   marks:[
    [0,['Start','开始'],['Both parcels are still on the table. The tap is closed.','两个包裹还在桌上，水龙头已经关闭。']],
    [10.35,['Grip','抓取'],['The hand closes on the carton. Nothing interrupts this grasp.','机械手夹住纸箱。这次没有人为干预抓取。']],
    [12.65,['Move','搬运'],['The carton is over the tabletop on its way to the mat.','纸箱离开了桌面，机械手带着它向目标垫移动。']],
    [19.4,['Slip','下滑'],['The carton shifts relative to the fingers above the mat.','注意纸箱与指尖的相对位置，纸箱正在滑动。']],
    [21.05,['Landing','意外落垫'],['The hand stops with empty fingers. The carton landed dry, but the planned release never happened.','机械手停下，指间已经没有物体。纸箱落在白垫并保持干燥，预定的松手动作没有发生。']]
   ]
  }
 ];
 const clip=$('parcelFilm'),scrub=$('heightSeek'), tabs=$('parcelTabs'),chapters=$('chapters');
 const lens=document.querySelector('.mobileLens'),error=document.querySelector('.filmError');
 let current=0,target=0,focus=0,active=-1,version=0;
 const frames=()=>cartonHeight[samples[current].id];
 const focusCamera=i=>{
  focus=i;
  $('views').classList.toggle('showWrist',i===1);
  [...lens.children].forEach((e,k)=>e.setAttribute('aria-pressed',k===i));
 };
 const putTime=()=>{
  const now=clip.currentTime, data=frames();
  const i=Math.min(data.length-1,Math.floor(20*now+1e-6));
  const h=data[i];
  const pos=100*i/(data.length-1);
  const reading=h===null?'—':h+t([' mm',' 毫米']);
  scrub.value=i;
  scrub.setAttribute('aria-valuetext',stamp(now)+', '+reading);
  $('heightNow').textContent=reading;
  $('parcelTime').textContent=stamp(now)+' / '+stamp(data.length/20);
  $('heightCursor').style.left=pos+'%';
  const marks=samples[current].marks;
  const index=marks.filter(m=>m[0]<=now+.001).length-1;
  if(active!==index){
   active=index;
   [...chapters.children].forEach((b,j)=>b.setAttribute('aria-current',index===j?'step':'false'));
   $('parcelEvent').textContent=t(marks[index][2]);
  }
 };
 function seek(sec,autoplay){
  const generation=++version;
  target=sec;
  function align(){
   if(generation!==version)return;
   clip.currentTime=target;
   putTime();
  }
  if(clip.readyState>=1)align();
  else{
   clip.addEventListener('loadedmetadata',align,{once:true});
   clip.preload='metadata';
  }
  if(autoplay)play(clip);
 }
 function plot(){
  const data=frames();
  let path='',fill='',start=null,x=0;
  const close=()=>{if(start!==null)fill+='L'+x+',93H'+start+'Z';start=null};
  data.forEach((v,i)=>{
   if(v===null){close();return}
   x=(1000*i/(data.length-1)).toFixed(2);
   const y=(93-.8*v).toFixed(1);
   const cmd=(start===null?'M':'L')+x+','+y;
   path+=cmd;fill+=cmd;
   if(start===null)start=x;
  });
  close();
  $('hLine').setAttribute('d',path);$('hFill').setAttribute('d',fill);
  scrub.max=data.length-1;
 }
 function localize(){
  const s=samples[current];
  document.querySelector('#parcel h2').textContent=t(s.heading);
  $('parcelIntro').textContent=t(s.intro);
  $('parcelOpen').href='media/parcel/'+s.id+'.mp4';
  clip.setAttribute('aria-label',t(s.heading));
  scrub.setAttribute('aria-label',t(['Seek by carton height and time','按纸箱抬升曲线定位回放']));
  lens.setAttribute('aria-label',t(['Camera','相机视角']));
  tabs.setAttribute('aria-label',t(['Choose a recording','选择录像']));
  [...tabs.children].forEach((btn,i)=>{
   btn.textContent=t(samples[i].title);
   btn.setAttribute('aria-pressed',current===i);
  });
  chapters.replaceChildren();
  for(const [at,label] of s.marks){
   const b=document.createElement('button'),n=document.createElement('time');
   n.textContent=stamp(at);
   b.append(n,t(label));b.onclick=()=>seek(at,true);
   chapters.append(b);
  }
  active=-1;putTime();
 }
 function switchTo(i,autoplay=true){
  current=i;version++;
  error.hidden=true;
  change(clip,'parcel/'+samples[i].id,autoplay);
  plot();localize();
 }
 samples.forEach((s,i)=>{
  const b=document.createElement('button');
  b.onclick=()=>switchTo(i);
  tabs.append(b);
 });
 [...lens.children].forEach((b,i)=>b.onclick=()=>focusCamera(i));
 clip.onerror=()=>{error.hidden=false};
 error.querySelector('button').onclick=()=>switchTo(current);
 videos.push(clip);
 observer.observe(clip);
 let scheduled=false;
 // Tie the cursor to decoded frames, falling back to native time events when paused.
 function refresh(){
  scheduled=false;
  if(!clip.paused&&!clip.ended){
   putTime();
   if(clip.requestVideoFrameCallback){
    scheduled=true;clip.requestVideoFrameCallback(refresh);
   }
  }
 }
 clip.onplay=()=>{pauseOthers(clip);if(!scheduled)refresh()};
 clip.ontimeupdate=clip.onloadedmetadata=clip.onseeked=clip.onpause=putTime;
 scrub.oninput=()=>seek(+scrub.value/20,false);
 document.querySelector('.actions a').onclick=()=>{
  if(current!==0||error.hidden===false)switchTo(0);
  else seek(0,true);
 };
 document.addEventListener('showcase-language',localize);
 focusCamera(focus);plot();localize();
})();

(() => {
 const compare=$('compareCarton'),film=$('compareFilm'),lens=$('compareLens');
 videos.push(film);
 function name(){
  lens.setAttribute('aria-label',t(['Compare runs','对照回合']));
  film.setAttribute('aria-label',t(['Before and after, one simulated scene','同一仿真场景的改进前后对照']));
 }
 document.addEventListener('showcase-language',name);
 name();
 [...lens.children].forEach((b,i)=>b.onclick=()=>{
  compare.classList.toggle('later',i===1);
  [...lens.children].forEach((v,j)=>v.setAttribute('aria-pressed',i===j));
 });
 film.onplay=()=>pauseOthers(film);
 compare.ontoggle=()=>{if(!compare.open)film.pause()};
 observer.observe(film);
 $('compareMoment').onclick=()=>{
  if(film.readyState)film.currentTime=8.5;
  else film.addEventListener('loadedmetadata',()=>{film.currentTime=8.5},{once:true});
  play(film);
  if(film.getBoundingClientRect().top<0)film.scrollIntoView({block:'center'});
 };
})();
