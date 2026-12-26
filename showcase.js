'use strict';
const $ = id => document.getElementById(id);
const url = new URL(location.href);
const oldIds = ['arc','balance','training-results','stress','placements','chain','drift','retention','grips','agents','highlights','bench'];
const legacy = oldIds.some(id => location.hash === '#'+id || location.hash.startsWith('#'+id+'-'));
if (legacy) location.replace('experiments.html'+location.search+location.hash);
let zh = url.searchParams.get('lang')==='zh';
if (!url.searchParams.has('lang')) try {zh=localStorage.getItem('ego.lang')==='zh'} catch {}
const t = pair => pair[zh?1:0];
const lang = () => zh?'zh':'en';
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const icon = id => '<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
const stamp = n => Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0');
const archive = target => 'experiments.html?lang='+lang()+'#'+target;
const translatable=[...document.querySelectorAll('[data-z]')].map(el=>[el,el.textContent]);
const films=[
 ['parcel/transfer',17,['Carton delivery','纸箱投递'],['Simulation · 1×','仿真原速'],['The hand lifts the brown carton clear of the table and releases it on the ivory mat. The light parcel stays put.','机械手把棕色纸箱提离桌面，放在象牙白垫上。浅色扁包留在原处。']],
 ['parcel/another',36,['Second attempt','再抓一次'],['Induced miss · 1×','受控抓空 · 原速'],['The first grasp is deliberately held open. The hand withdraws, looks again and delivers the carton in the same run.','测试让手指第一次保持张开。机械手撤回，重新观察，在同一回合内把纸箱放上白垫。']],
 ['parcel/valve',21,['Tap shutoff','关水龙头'],['Fixed motion · 1×','固定动作 · 原速'],['The robot closes the tap before reaching for the parcels. The shutoff follows a fixed sequence.','机器人先按固定顺序关水龙头，再接手搬运。']],
 ['reel',22,['Highlights','精彩集锦'],['Edited highlights','精选剪辑'],['Five moments from simulation. Includes accelerated playback and a reconstruction of recorded motion.','五个仿真片段，含加速回放和根据轨迹重绘的分拣动作。']],
 ['studio',19,['Two-object sort','双物体分拣'],['Motion replay','轨迹重绘'],['“Place the cube on the right, then hold the cylinder and move it to the left.”','“把方块放到右边，再握住圆柱，把它放到左边。”']],
 ['retry',20,['Miss and retry','抓空重试'],['Variable speed','变速回放'],['A 65 mm shift leaves the hand empty. It returns for the cube and finishes both placements.','目标偏移 65 毫米，第一次抓空。机械手返回重抓，两件都放稳。']],
 ['regrasp',14,['Cylinder regrasp','圆柱重抓'],['About 5× speed','约 5 倍速'],['The hand lowers the cylinder for a fresh grasp, then holds it for 50 seconds before transfer.','放回圆柱，重新抓稳，保持 50 秒后再搬运。']],
 ['cup',13,['Mug transfer','马克杯搬运'],['About 5× speed','约 5 倍速'],['A scaled mug stays in the fingers for a 50-second hold, transfer and release.','抓住缩放后的马克杯，保持 50 秒，再搬运、放稳并松手。']],
 ['office',22,['Two-arm desk','双臂办公'],['2× speed · fixed sequence','2 倍速 · 固定顺序'],['Two arms open a laptop, type PAIR and click. This run uses known positions and a fixed sequence.','双臂打开笔记本，输入 PAIR 并点击。该演示使用已知位置和固定顺序。']]
];
const runs=[
 ['move',['Moved target','目标移位'],13.45,['Find the cube again','重新找到方块'],['After the cylinder lands on the left, the cube shifts 22 mm. The hand picks it up at its new position and places it 5.2 mm from the right target center.','圆柱放在左框后，方块被挪动 22 毫米。机械手从新位置抓起方块，最终与右框中心相差 5.2 毫米。']],
 ['miss',['Missed grasp','抓空重试'],21.45,['A second attempt','第二次抓取'],['The test disables finger closure once. The hand withdraws, tries again and places both objects without restarting the task.','测试中故意让手指一次无法闭合。机械手撤回后重新抓取，两件物体都放稳，全程没有重启。']],
 ['block',['Blocked goal','落点被占'],13.45,['A safe stop','停在安全位置'],['A gray obstacle occupies the second destination. The hand stops before approaching. The second placement remains unfinished.','灰色障碍物占用了第二个落点，机械手在接近前停下。第二件物体没有完成放置。']],
 ['ask',['Reversed order','调换顺序'],12.45,['Cube first, cylinder second','先方块，后圆柱'],['The cube goes left first. The cylinder moves before pickup. The hand finds it again, holds it for two seconds and places it on the right.','方块先放在左框，随后圆柱被挪动。机械手重新找到圆柱，保持两秒后放进右框。']],
 ['fixed',['Fixed sequence','固定流程对照'],13.45,['What happens without recovery?','关闭恢复后会怎样？'],['The cylinder is already in place. The cube moves and the original sequence stops, leaving the second task incomplete.','圆柱已经放好。方块移动后，固定流程停止，第二件任务未完成。']]
];
const pairs=[
 ['cup',['Mug','马克杯'],['Slipped during the hold','保持时滑落'],['Placed on target','成功放稳']],
 ['regrasp',['Cylinder','圆柱'],['Slipped during the hold','保持时滑落'],['Regrasped and placed','重抓后放稳']],
 ['box',['Cracker box','饼干盒'],['Placed on target','成功放稳'],['Held but missed placement','保持成功，放置失败']],
 ['slip',['Pudding box','布丁盒'],['Insufficient lift','未达到抬升高度'],['Slipped in under a second','抬起不足一秒即滑落']]
];
const studies=[
 ['Carton',['Delivery','纸箱交付'],['Shutoff only','只关阀'],['Shutoff and carry','关阀并搬运'],['From 20 to 50 points out of 100','原生均分从 20 分升至 50 分'],['The robot closed the tap in all 15 layouts. Adding a pickup and release earned 30 more points each time. The second parcel stayed on the table.','15 个场景都能关阀。加入纸箱抓取和投递后，每局多得 30 分。第二件扁包仍留在桌面。'],['15 development layouts, matched by scene. The delivery run used fixed rules.','同一批 15 个开发场景逐一对照，搬运使用固定规则。'],['Local RUABench simulations on D-LEAK-02-DEX. Both versions used the same cameras and shutoff sequence. This measures an added capability. These 15 layouts helped develop the motion and are excluded from the separate 90-trial comparison.','本地 RUABench 漏水场景仿真。两版使用相同的相机和关阀动作，这项比较衡量新增的搬运能力。这 15 个布局用于开发，与 90 局对照的布局分开。']],
 ['Placement',['Stable placement','稳定放置'],['Original','初版'],['Revised','改进版'],['54 more stable placements in 96 attempts','同样 96 次尝试，多放稳 54 次'],['After a 50-second hold under two pushes, the hand had to carry the object, release it and leave it stable within 15 mm of the target. Success rose from 27.1% to 83.3%.','在两次外力扰动下保持 50 秒，再把物体搬到目标处，放稳并松手，落点误差不超过 15 毫米。成功率从 27.1% 升至 83.3%。'],['Three familiar objects, each in 32 new layouts.','三件已知物体，每件测试 32 个新布局。'],['The revised system changed several parts of the grasp together. These results measure the combined change on familiar objects. The four stages count the same attempts.','改进版同时调整了多个环节。对比反映整套方案在已知物体上的表现。四个阶段记录的是同一批尝试。']],
 ['Placed by object',['By object','分物体'],['Original','初版'],['Revised','改进版'],['The lid and marker made the difference','锅盖和记号笔贡献了主要提升'],['The hand placed a marker successfully in 23 layouts where the original had none. The lid went from one stable placement to 26.','初版一次也没放稳的记号笔，新版放稳了 23 次。锅盖从 1 次提升到 26 次。'],['Stable placements in the same 96 attempts.','与稳定放置图共用同一批 96 次尝试。'],['Each object has 32 trials per version. The results reflect performance on previously tested shapes in new positions, not unseen objects.','每件物体每个版本测试 32 次。这里验证的是熟悉物体在新位置上的表现，未见物体需要另测。']],
 ['Recovery',['Recovery','移位恢复'],['Fixed sequence','固定流程'],['With recovery','开启恢复'],['40 out of 40 moved objects recovered','40 次移位后均完成分拣'],['Move the second object 18–26 mm after the first placement. With recovery, the hand finished both placements in all 40 tests. It also stopped correctly in all 20 blocked scenes.','第一件放好后，把第二件移动 18–26 毫米。开启恢复后，40 次移位测试全部完成分拣。另有 20 次落点被占，机械手均正确停下。'],['Two task orders with 40 paired layouts each.','两种操作顺序，每种 40 个配对布局。'],['Orders were specified in advance. Movement was along one line. A separate safety check vetoed unsafe requests in the fixed condition. A correct stop counts separately from task completion.','顺序预先指定，目标沿同一条直线移动。固定流程发出的不安全请求被独立检查拦截。正确停止与完成任务分开计数。']],
 ['Agent',['Agent comparison','智能体对比'],['Qwen2.5-VL 7B','Qwen2.5-VL 7B'],['GPT-6.3 Astra (High)','GPT-6.3 Astra (High)'],['11 more tasks on the first response','首次回答多完成 11 场'],['Both agents received the same 20 sorting requests. Astra completed all 20 on its first response. Qwen reached 19 after a second response was allowed.','两组使用相同的 20 个分拣请求。Astra 首次回答全部完成，千问在允许重答一次后完成 19 场。'],['16 new layouts and four repeats.','16 个新布局和 4 个复测布局。'],['A response retry happens before execution. It is separate from a physical regrasp. Qwen’s median response time was 6.04 seconds shorter.','重答发生在动作执行前，与抓空后重抓分开统计。千问回答耗时中位数短 6.04 秒。']],
 ['Load',['Grip force','抓持载荷'],['Before','调整前'],['After','调整后'],['Six fewer overloads','过载减少 6 次'],['Peak force exceeded 34 N in eight trials before the change and two afterward. The 95th percentile fell from 66.06 N to 28.00 N. Stable placements stayed at 16.','峰值超过 34 N 的次数从 8 次降至 2 次，峰值的第 95 百分位从 66.06 N 降至 28.00 N。放稳次数仍为 16。'],['Six objects in eight new layouts each.','六件物体，每件测试八个新布局。'],['Lower is better for overloads. All overloads came from a single toy block. These are development comparisons. The threshold is a diagnostic for this simulation.','过载次数越少越好。所有过载来自同一款积木。这组物体已用于开发，阈值只用于仿真诊断。']],
 ['Disturbance',['Under pushes','扰动测试'],['Previous best','原方案'],['Feedback variant','反馈方案'],['The earlier grip held up better','原方案更能抵抗扰动'],['Both versions lifted 66 objects. With external pushes, the earlier version held six more through the full 50 seconds. It remains the default.','两版都成功抬起 66 次。在外力扰动下，原方案多保持成功 6 次，因此保留原方案。'],['Three objects, 24 matched layouts each.','三件物体，每件 24 个配对布局。'],['All seven hold failures in the earlier version occurred 50–150 ms after a push began. A separate fast-response test held 55 and placed 54 of 72.','原方案的 7 次保持失败均发生在扰动开始后 50–150 毫秒内。另测快速反馈，在 72 次中保持 55 次、放稳 54 次。']],
 ['RUABench',['Valve','关阀'],['Previous','上一版'],['Revised','改进版'],['The valve closed in all 15 trials','15 次关阀全部成功'],['The previous version closed the valve twice. The revised version closed it on all six earlier seeds and nine new ones. Neither version delivered both parcels dry.','上一版关阀成功 2 次。改进版在原有 6 组和新增 9 组场景中都关上了阀门。两版均未完成两件包裹的干燥投递。'],['15 paired trials on D-LEAK-02-DEX. The nine new seeds are part of the 15.','D-LEAK-02-DEX 共 15 组配对，包含 9 组新种子。'],['Local offline simulation without cameras. The revised version used 20.9 seconds of active motion, up from 10.9 seconds. Each valve closure earned 20 points. These are development runs outside the official leaderboard.','本地离线仿真，未使用相机。改进版主动操作时长从 10.9 秒增加到 20.9 秒。每次关阀得 20 分。结果仅用于开发评测，不计入官方榜单。']]
];

const hero=$('hero'),run=$('run'),before=$('before'),after=$('after');
const videos=[hero,run,before,after];
let film=0, sample=0, pair=0, study=Math.max(0,studies.findIndex(s=>s[0]===url.searchParams.get('study')));
const buttons=(id,list)=>list.forEach((v,i)=>{
 const b=document.createElement('button');
 b.type='button';
 b.onclick=()=>choose(id,i);
 $(id).append(b);
});
function mark(id,i) {
 [...$(id).children].forEach((b,k)=>b.setAttribute('aria-pressed',i===k));
}
function pauseOthers(...keep){videos.forEach(v=>{if(!keep.includes(v)) v.pause()})}
function play(v){
 pauseOthers(v);
 v.play().catch(err=>{
  if(err.name!=='AbortError'&&v.error) v.controls=true;
 });
}
function change(v,src,autoplay){
 v.pause();v.poster='media/'+src+'.jpg';v.src='media/'+src+'.mp4';
 v.load();if(autoplay)play(v);
}
function progress(el,pct){el.style.setProperty('--pct',pct+'%')}
function range(el,x){el.value=x;progress(el,100*x/el.max)}
const cuts=[
 [0,['Two-object sort · replay','双物体分拣 · 轨迹重绘']],
 [6.2,['Regrasp · ~5×','主动重抓 · 约 5 倍速']],
 [9.1,['Second attempt · 1×','第二次抓取 · 原速']],
 [14.7,['Two arms · fixed sequence · 2×','双臂办公 · 固定顺序 · 2 倍速']],
 [19,['Mug placement · ~5×','放稳马克杯 · 约 5 倍速']]
];
function showCut(){
 const title=films[film][0]==='reel'?t(cuts.filter(c=>c[0]<=hero.currentTime).at(-1)[1]):t(films[film][2]);
 if($('filmName').textContent!==title)$('filmName').textContent=title;
}
function update(){
 showCut();
 $('time').textContent=stamp(hero.currentTime);
 $('seek').max=hero.duration||films[film][1];
 $('end').textContent=stamp(Math.round(+$('seek').max));
 range($('seek'),hero.currentTime);
}
function state(){
 $('toggle').innerHTML=icon(hero.paused?'play':'pause');
 $('toggle').setAttribute('aria-label',hero.paused?t(['Play','播放']):t(['Pause','暂停']));
}
function filmCopy(){
 const [,,name,note,description]=films[film];
 showCut();
 hero.setAttribute('aria-label',t(name));
 $('filmNote').textContent=t(note);
 $('filmDetail').textContent=t(description);
 $('source').href='media/'+films[film][0]+'.mp4';
 mark('strip',film);
}
function runCopy(){
 const [,,point,title,body]=runs[sample];
 $('runTitle').textContent=t(title);
 run.setAttribute('aria-label',t(title));
 $('description').textContent=t(body);
 $('prompt').textContent=sample===3
 ?t(['“Put the orange cube on the left. Hold the blue cylinder for two seconds and place it on the right.”','“先把橙色方块放到左框，再将蓝色圆柱提起保持两秒，放入右框。”'])
 :t(['“Hold the blue cylinder for one second and place it on the left. Then put the orange cube on the right.”','“先把蓝色圆柱提起，保持一秒，放进左框。再把橙色方块放到右框。”']);
 $('event').lastElementChild.textContent=t(['Jump to ','跳至 '])+stamp(point);
 mark('runTabs',sample);
}
function pairCopy(){
 const [,,l,r]=pairs[pair];
 [before,after].forEach((v,i)=>{
  const label=i?t(['Updated','新版']):t(['Original','初版']);
  v.nextElementSibling.innerHTML='<b>'+label+'</b><span>'+t(i?r:l)+'</span>';
  v.setAttribute('aria-label',t(pairs[pair][1])+' · '+label);
 });
 mark('pairs',pair);syncState();
}
function draw(){
 const [key,,a,b,title,body,setup,detail]=studies[study];
 mark('studyTabs',study);
 $('testTitle').textContent=t(title);
 $('testText').textContent=t(body);
 $('scopeText').textContent=t(setup);
 $('caveat').textContent=t(detail);
 $('legend').innerHTML=[a,b].map(label=>'<span>'+t(label)+'</span>').join('');
 const rows=trials.filter(r=>r[0]===key);
 $('bars').innerHTML=rows.map(r=>{
  const label=r[zh?6:1],n=r[4];
  return '<div class="bucket"><strong>'+label+'</strong>'+[2,3].map(i=>{
   const count=r[i]+'/'+n;
   return '<div class="row" role="img" aria-label="'+[label,t(i===2?a:b),count].join(' · ')+'"><div class="track"><i style="--val:'+100*r[i]/n+'%"></i></div><span class="count">'+count+'</span></div>';
  }).join('')+'</div>';
 }).join('');
 const csv=[[t(['Measure','指标']),t(a),t(b),t(['Attempts per group','每组次数'])],...rows.map(r=>[r[zh?6:1],r[2],r[3],r[4]])];
 const link=$('data');
 if(link.href.startsWith('blob:'))URL.revokeObjectURL(link.href);
 link.href=URL.createObjectURL(new Blob(['\uFEFF'+csv.map(line=>line.join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));
 link.download='Ego2Skill-'+key.replaceAll(' ','-')+'-'+lang()+'.csv';
 link.firstElementChild.textContent=t(['Download chart data','下载图表数据']);
}
function choose(id,i){
 if(id==='strip'){
  film=i;filmCopy();
  document.querySelector('.error').hidden=true;
  change(hero,films[i][0],true);
  if(hero.getBoundingClientRect().top<document.querySelector('body>header').offsetHeight||hero.getBoundingClientRect().bottom>innerHeight)$('cinema').scrollIntoView({block:'center'});
 }else if(id==='studyTabs'){
  study=i;draw();
  const u=new URL(location.href);
  u.searchParams.set('study',studies[i][0]);
  if(u.protocol!=='file:')history.replaceState(null,'',u);
 }else if(id==='runTabs'){
  sample=i;runCopy();change(run,'runs/'+runs[i][0],true);
 }else{
  pair=i;
  before.onloadedmetadata=after.onloadedmetadata=null;
  pausePair();change(before,pairs[i][0]+'-before');change(after,pairs[i][0]);
  pairCopy();pairProgress();startPair();
 }
}
function language(){
 document.documentElement.lang=zh?'zh-CN':'en';
 document.title=t(['Ego2Skill — Dexterous manipulation from human demonstrations','Ego2Skill · 从人手示范到灵巧操作']);
 translatable.forEach(([el,en])=>{el.textContent=zh?el.dataset.z:en});
 $('lang').setAttribute('aria-label',t(['切换到中文','Switch to English']));
 $('fullscreen').setAttribute('aria-label',t(['Full screen','全屏']));
 $('seek').setAttribute('aria-label',t(['Seek','视频进度']));
 $('pairSeek').setAttribute('aria-label',t(['Seek both videos','双视频进度']));
 document.querySelectorAll('[data-archive]').forEach(el=>el.href=archive(el.hash.slice(1)));
 [...$('strip').children].forEach((b,i)=>{
  const [file,length,name]=films[i];
  b.className='thumb';
  b.innerHTML='<span class="frame"><img alt="" src="media/'+(file==='studio'?'second':file)+'.jpg">'+icon('play')+'<span class="dur">'+stamp(length)+'</span></span><span>'+t(name)+'</span>';
 });
 for(const [id,list] of Object.entries({studyTabs:studies,runTabs:runs,pairs}))
  [...$(id).children].forEach((el,i)=>el.textContent=t(list[i][1]));
 $('creditLink').href='credits.html?lang='+lang();
 state();filmCopy();draw();runCopy();pairCopy();
 document.dispatchEvent(new Event('showcase-language'));
}
// English and Chinese copy can move a comparison by several screenfuls.
function readingPosition(){
 const top=document.querySelector('body>header').getBoundingClientRect().bottom;
 if(scrollY<=top||document.fullscreenElement)return;
 let mark;
 for(const el of document.querySelectorAll('main :is(section,h2,h3,h4,summary,figure,video,[role="region"],[id])')){
  if(!(el instanceof HTMLElement))continue;
  const box=el.getBoundingClientRect();
  if(!box.width||!box.height||box.bottom<=top||box.top>=innerHeight)continue;
  const distance=Math.abs(box.top-top-16);
  if(!mark||distance<mark.distance)mark={el,y:box.top,distance};
 }
 return mark;
}
$('lang').onclick=()=>{
 const point=readingPosition();
 zh=!zh;
 try{localStorage.setItem('ego.lang',lang())}catch{}
 const u=new URL(location.href);u.searchParams.set('lang',lang());
 if(u.protocol!=='file:')history.replaceState(null,'',u);
 language();
 if(point?.el.isConnected){
  const rect=point.el.getBoundingClientRect();
  if(rect.height)window.scrollBy({top:rect.top-point.y,behavior:'instant'});
 }
};
hero.controls=false;
$('controls').hidden=false;
hero.loop=true;
hero.muted=true;
hero.onclick=$('toggle').onclick=()=>hero.paused?play(hero):hero.pause();
hero.onplay=hero.onpause=state;
hero.ontimeupdate=hero.onloadedmetadata=update;
hero.onseeking=showCut;
hero.onratechange=()=>$('rate').textContent=hero.playbackRate+'×';
hero.onerror=()=>document.querySelector('.error').hidden=false;
document.querySelector('.error button').onclick=()=>choose('strip',film);
$('rate').onclick=()=>hero.playbackRate=hero.playbackRate===1 ? 0.5 : hero.playbackRate===0.5 ? 2 : 1;
$('seek').oninput=e=>{hero.currentTime=Number(e.target.value);update()};
$('fullscreen').onclick=()=>{
 if(document.fullscreenElement)document.exitFullscreen();
 else if($('cinema').requestFullscreen)$('cinema').requestFullscreen().catch(()=>hero.webkitEnterFullscreen?.());
 else hero.webkitEnterFullscreen?.();
};
run.onplay=()=>pauseOthers(run);
$('event').onclick=()=>{
 const target=runs[sample][2];
 const jump=()=>{run.currentTime=target};
 if(run.readyState)jump();else run.addEventListener('loadedmetadata',jump,{once:true});
 play(run);
 if(run.getBoundingClientRect().top<document.querySelector('body>header').offsetHeight)run.scrollIntoView({block:'center'});
};
let generation=0;
function syncState(){
 $('sync').innerHTML=icon(before.paused?'play':'pause')+'<span>'+t(before.paused?['Play together','同步播放']:['Pause both','同步暂停'])+'</span>';
}
function pausePair(){generation++;before.pause();after.pause();syncState()}
function startPair(){
 const attempt=++generation;
 pauseOthers(before,after);
 if(before.ended||after.ended)before.currentTime=after.currentTime=0;
 Promise.all([before.play(),after.play()]).catch(()=>{
  if(attempt!==generation)return;
  pausePair();
  if(before.error||after.error)before.controls=after.controls=true;
 });
}
function pairProgress(){
 const f=before.currentTime/(before.duration||1);
 range($('pairSeek'),f*1000);
 $('pairClock').textContent=stamp(before.currentTime);
 if(!before.paused&&after.readyState>=2&&Math.abs(before.currentTime-after.currentTime)>.09)after.currentTime=before.currentTime;
}
before.ontimeupdate=pairProgress;
before.onplay=before.onpause=syncState;
before.onended=after.onended=pausePair;
$('sync').onclick=before.onclick=after.onclick=()=>before.paused?startPair():pausePair();
$('pairSeek').oninput=e=>{
 const f=Number(e.target.value)/1000;
 for(const v of [before,after]){
  if(v.readyState)v.currentTime=v.duration*f;
  else {v.onloadedmetadata=()=>{v.currentTime=v.duration*f;v.onloadedmetadata=null};v.preload='metadata'}
 }
 progress(e.target,f*100);
};
for(const [id,list] of Object.entries({strip:films,studyTabs:studies,runTabs:runs,pairs}))buttons(id,list);
language();
const observer=new IntersectionObserver(entries=>{
 for(const entry of entries)if(!entry.isIntersecting&&!document.fullscreenElement){
  if(entry.target===before)pausePair();else entry.target.pause();
 }
});
[hero,run,before].forEach(v=>observer.observe(v));
document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseOthers()});
if(!motion.matches&&!document.hidden&&!legacy&&(!location.hash||location.hash==='#top'||location.hash==='#demos'))play(hero);
