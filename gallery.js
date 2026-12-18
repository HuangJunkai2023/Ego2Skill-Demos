const $=id=>document.getElementById(id);
const demos=[
 ['studio','双物分拣','先放方块，','再放圆柱。','从第一视角的人手示范到灵巧手分拣。拖动高度曲线，查看每个动作发生的瞬间。','先把橙色方块放到右边。再抓起蓝色圆柱，保持两秒，放到左边。','两件均放到指定位置，落点偏差分别为 0.94 和 3.12 毫米。','原速',[[0,'抓方块'],[5.4,'放右侧'],[9.3,'抓圆柱'],[11.5,'保持'],[14,'放左侧']]],
 ['retry','抓空重试','方块挪走了，','再抓一次。','第一次伸手时，方块已偏离原位 65 毫米。看灵巧手如何回到桌面找到它，再完成第二件。','方块保持两秒放右边，圆柱静等一秒放左边。','首次抓空，重试后两件均完成。','变速',[[0,'抓空'],[3,'返回'],[6.9,'重抓'],[9,'放方块'],[13,'搬圆柱']]],
 ['regrasp','主动重抓','快滑落时，','先放再抓。','圆柱在指间逐渐失稳。在同一场景里切换两个版本，观察这一次重新抓取如何改变结果。','把圆柱保持在空中 50 秒，再搬到指定位置。','重新抓起后计满 50 秒，搬运并放稳。','约 5×',[[0,'抓起'],[.8,'放回'],[1.55,'重抓'],[2.4,'保持'],[11.8,'放稳']],'初版在保持阶段滑落，未能放到指定位置。'],
 ['office','双臂办公','打开电脑，','输入并点击。','一只手掀起屏幕，另一只手在键盘上逐键输入。最后回到鼠标，完成七步操作。','打开笔记本电脑，输入 PAIR，按下回车，再点击鼠标左键。','七步均完成。两个视角来自同场景的分次回放。','2×',[[0,'开屏'],[5,'打字'],[16,'回车'],[18.1,'点击']],'俯视回放，同一任务的另一次执行。'],
 ['cup','马克杯','握住杯身，','稳稳放下。','缩放日用品测试中的一次成功搬运。切换前后两次回放，可以看到同一个杯子在保持阶段的不同结果。','拿起杯子，保持 50 秒，再移到目标位置。','本次完成长时保持、搬运和放置。','约 5×',[[0,'抓起'],[1,'保持'],[10.6,'搬运'],[11.25,'放置']],'初版保持途中杯子滑落。'],
 ['slip','布丁盒','刚刚抬起，','就滑落了。','一次短暂抬升也会被计入首次抬起。布丁盒在下一秒掉回了桌面，整项任务记为失败。','抓起扁盒，保持 50 秒，再搬运放下。','抬起后不足 1 秒即滑落，未完成。','约 5×',[[0,'抓取'],[.46,'抬升'],[.68,'滑落'],[11,'结束']],'初版没有达到抬升要求。'],
 ['box','饼干盒','拿得住，','没放好。','这个场景中，新版虽然完成了长时保持，最后的放置没有通过。初版反而完成了整项任务。','拿起饼干盒，保持 50 秒，在指定位置放稳并松手。','保持通过，最终放置未通过。','约 5×',[[0,'抓起'],[1,'保持'],[10.5,'搬运'],[11.3,'放置']],'初版顺利完成整项任务。']
];
const paths={play:'M7 4 L20 12 7 20Z',pause:'M7 5v14M17 5v14',full:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',back:'M14.5 5 7.5 12 14.5 19',next:'M9.5 5 16.5 12 9.5 19',replay:'M4 12a8 8 0 1 0 2.2-5.5L4 9m0-6v6h6'};
function icon(type){return '<svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="'+(type==='pause'?4:1.8)+'" fill="'+(type==='play'?'currentColor':'none')+'"><path d="'+paths[type]+'"/></svg>'}
const video=document.querySelector('video'),strip=$('filmstrip'),seek=$('seek'),player=$('player');
const time=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
let which=0,older=false,rate=1,steps=[],token=0;
for(const id of ['back','next','full'])$(id).innerHTML=icon(id);
strip.innerHTML=demos.map(([id,title],i)=>'<button data-n="'+i+'"><span><img alt="" src="media/'+id+'.jpg"><small>'+String(i+1).padStart(2,'0')+'</small></span>'+title+'</button>').join('');
function draw(){
 const t=video.currentTime, duration=video.duration||0;
 $('elapsed').textContent=time(t);$('dur').textContent=duration?time(duration):'–:––';
 seek.max=duration||1;seek.value=t;seek.style.setProperty('--at', (duration?t/duration*100:0)+'%');
 window.traceAt?.(t);
 const k=steps.filter(a=>a[0]<=t).length-1;
 $('liveStep').textContent=steps[k]?.[1]||'';
 [...$('steps').children].forEach((b,i)=>b.setAttribute('aria-current',i===k?'step':'false'));
}
function playstate(){
 let stopped=video.paused||video.ended;
 $('center').hidden=!stopped||$('error').hidden===false;
 for(let id of ['center','play']){
  $(id).innerHTML=icon(video.ended?'replay':stopped?'play':'pause');
  $(id).setAttribute('aria-label',video.ended?'重播':stopped?'播放':'暂停');
 }
}
function start(){ $('run').pause();video.play().catch(()=>playstate())}
function toggle(){if(video.paused)start();else video.pause()}
function select(next,other=false,autoplay=true,at=0,split=false){
 const current=++token;
 which=(next+demos.length)%demos.length;older=other;
 const [id,name,headline,accent,text,instruction,result,speed,segments,before]=demos[which];
 const office=id==='office';
 let file=other?(office?'overhead':id+'-before'):id;
 window.showTrace?.(id,split);
 $('demos').classList.toggle('intro',which===0);
 $('title').innerHTML=which===0?'先放<span>方块</span>，<br>再放<em>圆柱</em>。':headline+'<br><em>'+accent+'</em>';
 $('title').getAnimations().forEach(a=>a.cancel());
 if(!matchMedia('(prefers-reduced-motion:reduce)').matches)$('title').animate([{transform:'translateY(6px)',opacity:.6},{transform:'none',opacity:1}],{duration:340,easing:'ease-out'});
 $('brief').textContent=text;
 $('request').textContent=instruction;
 if(which===0)$('request').innerHTML='先把橙色方块放到右边。<br>再抓起蓝色圆柱，保持两秒，放到左边。';
 $('count').textContent='0'+(which+1)+' / 0'+demos.length;
 $('note').textContent='仿真回放  ·  '+speed;
 $('outcome').textContent=split?'左侧初版，右侧新版。拖动中线对比同一时刻。':other?before:result;
 const alt=office?['侧面','俯视']:['新版','初版','拖动对比'];
 $('compare').innerHTML=before?alt.map((label,i)=>'<button aria-pressed="'+(i===(split?2:+other))+'">'+label+'</button>').join(''):'';
 [...$('compare').children].forEach((b,i)=>b.onclick=()=>{if(b.getAttribute('aria-pressed')!=='true'){select(which,i===1,!video.paused,video.currentTime,i===2);$('compare').children[i].focus({preventScroll:true})}});
 steps=other&&!office?[[0,'开始'],[2,'前段'],[6,'中段'],[10,'末段']]:segments;
 $('steps').innerHTML=steps.map(([,label])=>'<button>'+label+'</button>').join('');
 [...$('steps').children].forEach((b,i)=>b.onclick=()=>{video.currentTime=steps[i][0];start()});
 [...strip.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===which)));
 const b=strip.children[which];strip.scrollLeft=b.offsetLeft-(strip.clientWidth-b.clientWidth)/2;
 video.pause();$('error').hidden=true;video.poster='media/'+file+'.jpg';
 video.setAttribute('aria-label',name+'。'+$('outcome').textContent);
 video.onloadedmetadata=()=>{if(current!==token)return;video.playbackRate=rate;if(at)video.currentTime=Math.min(at,video.duration-.05);draw()};
 video.src='media/'+file+'.mp4';video.load();draw();playstate();if(autoplay)start();
}
[...strip.children].forEach((b,i)=>b.onclick=()=>{select(i);if(innerWidth<=850)player.scrollIntoView({block:'center'})});
$('back').onclick=()=>select(which-1);$('next').onclick=()=>select(which+1);
$('play').onclick=$('center').onclick=video.onclick=toggle;
video.onplay=()=>{$('run').pause();playstate()};video.onpause=video.onended=playstate;
video.ontimeupdate=video.onseeked=draw;
video.onerror=()=>{$('error').hidden=false;playstate()};
$('again').onclick=()=>select(which,older);
seek.oninput=()=>{if(video.duration)video.currentTime=Number(seek.value);draw()};
$('speed').onclick=()=>{rate=({1:1.5,1.5:2,2:0.5,0.5:1})[rate];video.playbackRate=rate;$('speed').textContent=rate+'×'};
$('full').onclick=()=>{if(document.fullscreenElement)document.exitFullscreen();else if(player.requestFullscreen)player.requestFullscreen();else video.webkitEnterFullscreen?.()};
select(0,false,!matchMedia('(prefers-reduced-motion:reduce)').matches);
document.addEventListener('visibilitychange',()=>{if(document.hidden){video.pause();$('run').pause()}});
new IntersectionObserver(([entry])=>{if(!entry.isIntersecting)video.pause()}).observe(player);

const featured=[
 ['长时抓持','50 秒后，能放稳多少次？','6 种已知配置，每种 40 个新布局。新版有 44 次重抓，重抓后重新计满 50 秒。',0,[['完成搬运',189,229,240],['保持满 50 秒',196,234,240]]],
 ['新外形','换了尺寸和截面，还能搬吗？','32 种留出配置，每种 5 组扰动。下方两类合计 160 次。',2,[['全部配置',128,141,160],['新尺寸',53,56,70],['新截面',75,85,90]]],
 ['日用品','抬起来以后，能拿住多久？','16 件缩放扫描物体，每件测试 4 次。新版首次全部抬起，最终放稳 15 次。',4,[['首次抬起',50,64,64],['保持 1 秒',47,58,64],['保持 50 秒',24,29,64],['最终放稳',13,15,64]]],
 ['位置变化','第二件移位后，还能找到吗？','第一件放下后，第二件被挪动 24 毫米。无干扰时两版均完成 20 次。',3,[['移位后完成',9,19,20],['无干扰完成',20,20,20]]],
 ['双臂办公','七步办公能连续做完吗？','DexArena 指定任务。三批新场景分开报告，最后两批两版持平。',9,[['首次复测',17,18,18],['第二批',18,18,18],['第三批',18,18,18]]]
];
$('highlights').innerHTML='<div class="tabs">'+featured.map(a=>'<button>'+a[0]+'</button>').join('')+'</div><div id="chart" aria-live="polite"></div>';
function showChart(i){
 const [,title,caption,index,rows]=featured[i];
 [...document.querySelectorAll('.tabs button')].forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));
 $('chart').innerHTML='<div><h3>'+title+'</h3><p>'+caption+'</p><button id="openrow">查看该组明细</button></div><div class="plot"><div class="legend"><span>初版</span><span>新版</span></div>'+rows.map(([label,a,b,n])=>'<div class="group"><strong>'+label+'</strong><div>'+[a,b].map((x,k)=>'<div class="row"><div class="track"><i style="width:'+x/n*100+'%"></i></div><span>'+(k?'新版':'初版')+' '+x+'/'+n+'</span><b>'+(x/n*100).toFixed(1)+'%</b></div>').join('')+'</div></div>').join('')+'</div>';
 $('openrow').onclick=()=>{filterBy(0);const d=$('bench').children[index];d.open=true;d.scrollIntoView({block:'start'});d.querySelector('summary').focus({preventScroll:true})};
}
document.querySelectorAll('.tabs button').forEach((b,i)=>b.onclick=()=>showChart(i));
$('bench').innerHTML=scores.map(({title,summary,notes,labels,rows})=>'<details><summary><strong>'+title+'</strong><span>'+summary+'</span></summary><div class="table"><table aria-label="'+title+'"><thead><tr>'+labels.map(l=>'<th scope="col">'+l+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map((v,j)=>j?'<td>'+v+'</td>':'<th scope="row">'+v+'</th>').join('')+'</tr>').join('')+'</tbody></table></div><p>'+notes+'</p></details>').join('');
const sections=[...$('bench').children];
const allOpen=()=>sections.filter(d=>!d.hidden).every(d=>d.open);
sections.forEach(d=>d.ontoggle=()=>{$('expand').textContent=allOpen()?'收起全部':'展开全部'});
$('expand').onclick=()=>{let flag=!allOpen();sections.filter(d=>!d.hidden).forEach(d=>d.open=flag)};
showChart(0);
