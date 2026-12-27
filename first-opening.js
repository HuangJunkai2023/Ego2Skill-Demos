'use strict';
(()=>{
 const videos={"opening":[[950,[364,440,828],828,828],[1324,[344,628,976,1262],982,978],[470,[412],null,null],[544,[498],null,null],[444,[364],null,364],[630,[542],null,null],[406,[346],null,344],[412,[364],366,364],[558,[478],478,478],[416,[320],316,316],[488,[410],null,408],[734,[656],656,656],[436,[382],378,378],[592,[520],518,518],[424,[362],360,360],[472,[364],362,362],[778,[356,702],702,396],[468,[410],null,null],[738,[306,664],312,308],[588,[522],520,520],[458,[396],null,null],[1028,[682,978],976,976],[460,[368],368,368],[400,[352],348,348],[570,[436],null,null],[490,[410],null,408],[500,[402],null,402],[502,[398],400,398],[862,[404,824],822,822],[434,[374],374,374],[802,[372,648,718],null,650],[408,[354],null,null],[636,[584],null,584],[934,[368,708],720,372],[898,[690],688,688],[752,[394,704],394,394],[512,[428],428,428],[418,[368],384,384],[810,[368,722],368,368],[878,[386,438,830],832,830],[434,[344],null,null],[878,[782],null,null],[880,[830],null,null],[416,[360],358,358],[828,[456,780],456,456],[676,[404],null,402],[398,[346],342,342],[450,[400],null,null],[882,[824],826,824],[768,[348,718],348,348],[774,[712],708,708],[458,[408],408,408],[1056,[404],null,null],[464,[418],null,null],[586,[536],null,null],[808,[412,734],null,734],[504,[390,452],388,388],[432,[384],null,382],[458,[410],null,426],[928,[538,882],538,882],[720,[412,498],410,410],[442,[394],null,null],[724,[670],670,670],[466,[410],408,408],[780,[368,734],368,730],[634,[568],null,null],[868,[396,822],396,396],[720,[302,668],668,668],[466,[404],400,400],[426,[368],366,366],[396,[338],336,336],[642,[584],584,584],[482,[428],null,428],[504,[394],392,392],[488,[432],430,430],[420,[368],null,364],[648,[306,602],304,304],[860,[468,814],468,468],[1044,[396,990],990,990],[414,[362],null,null],[400,[350],348,348],[702,[318,636],320,320],[542,[454],454,454],[486,[438],null,438],[474,[416],null,null],[820,[760],null,758],[468,[390],388,388],[476,[430],null,null]],"other":[[660,[],null,null],[412,[],null,null],[1032,[],null,null],[426,[],null,null],[646,[],null,null],[466,[],null,null],[618,[],null,null],[510,[],null,null],[680,[],null,null],[390,[],null,null],[804,[],null,null],[414,[],null,null],[518,[],null,null],[448,[],null,null],[680,[],null,null],[848,[],null,null],[406,[],null,null],[644,[],null,null],[524,[],null,null],[480,[],null,null],[908,[],null,null],[386,[],null,null],[410,[],null,null],[738,[],null,null],[398,[],null,null],[668,[],null,null],[1242,[],null,null],[570,[],null,null],[574,[],null,null],[550,[],null,null],[584,[],null,null],[466,[],null,null],[388,[],null,null],[508,[],null,null],[820,[],null,null],[570,[],null,null],[470,[],null,null],[854,[],null,null],[442,[],null,null],[798,[],null,null],[704,[],null,null],[562,[],null,null],[506,[],null,null],[504,[],null,null],[498,[],null,null],[480,[],null,null],[670,[],null,null],[464,[],null,null],[416,[],null,null],[678,[],null,null],[1406,[],null,null],[420,[],null,null],[722,[],null,null],[488,[],null,null],[590,[],null,null],[1146,[],null,null],[1080,[],null,null],[882,[],null,null],[510,[],null,null],[1098,[],null,null],[792,[],null,null],[380,[],null,null],[518,[],null,null],[1038,[],null,null],[760,[],null,null],[656,[],null,null],[472,[],null,null],[790,[],null,null],[904,[],null,null],[716,[],null,null],[416,[],null,null],[424,[],null,null],[404,[],null,null],[414,[],null,null],[456,[],null,null],[344,[],null,null],[464,[],null,null],[818,[],null,null],[456,[],null,null],[840,[],null,null],[516,[],null,null],[420,[],null,null],[528,[],null,null],[566,[],null,null],[446,[],null,null],[1670,[],null,null],[552,[],null,null],[552,[],null,null]]};
 if(!videos||!$('firstOpening'))return;
 const say=(english,chinese)=>t([english,chinese]);
 const videoNo=n=>String(n+1).padStart(2,'0');
 const seconds=n=>(n/100).toFixed(2)+say(' s',' 秒');
 const within=(first,pick)=>pick!==null&&Math.abs(pick-first)<=20;
 const classify=([,events,before,after])=>{
  if(!events.length)return 'quiet';
  const a=within(events[0],before),b=within(events[0],after);
  return a?(b?'both':'lost'):(b?'gained':'miss');
 };
 const labels={
  both:['Both hit','两版都对'],gained:['Gained','新增命中'],lost:['Lost','改进后漏判'],miss:['Both missed','都未命中'],quiet:['No trigger','无触发']
 };
 const counts=videos.opening.map(classify);
 const hits=[2,3].map(k=>videos.opening.filter(r=>within(r[1][0],r[k])).length);
 const total=videos.opening.length;
 const change=100*(hits[1]-hits[0])/total;
 const extras=videos.other.filter(r=>r[2]!==null||r[3]!==null).length;
 const versions=[['Earlier','改进前'],['Updated','改进后']];
 const grid=$('openingGrid'),tabs=$('openingTabs'),legend=$('openingLegend');
 const current={opening:33,other:0};
 let set='opening';
 function headline(){
  $('openingScores').innerHTML=hits.map((n,i)=>
   '<div><span>'+t(versions[i])+'</span><strong>'+n+'<small>/'+total+'</small></strong><span>'+(100*n/total).toFixed(1)+'%</span></div>'
  ).join(icon('arrow'));
  $('openingGain').innerHTML='<b>+'+change.toFixed(1)+'</b> '+say('percentage points','个百分点');
  const ratio='<b>'+extras+'/'+videos.other.length+'</b>';
  $('openingControls').innerHTML=say('Both versions recorded '+ratio+' false triggers on other actions.',
    '在另外 88 段其他动作视频上，两版误触发均为 '+ratio+'。');
  tabs.setAttribute('aria-label',say('Video group','视频组别'));
  $('openingPrev').setAttribute('aria-label',say('Previous video','上一段'));
  $('openingNext').setAttribute('aria-label',say('Next video','下一段'));
 }
 function tick(time,length,cls){
  return '<i class="'+cls+'" style="left:'+time*100/length+'%"></i>';
 }
 function timeline([length,events,before,after]){
  const first=events[0],positive=!!events.length;
  const marks=positive?'<i class="openingWindow" style="left:'+Math.max(0,first-20)*100/length+'%;right:'+Math.max(0,length-first-20)*100/length+'%"></i>'+tick(first,length,'openingExact'):'';
  const scale='<div class="openingScale"><span>0</span><span>'+seconds(length)+'</span></div>';
  function row(label,points,stamp,verdict,kind){
   return '<div class="openingLane" data-verdict="'+kind+'"><span>'+label+'</span><div aria-hidden="true">'+marks+points+'</div><b>'+stamp+'</b><small>'+verdict+'</small></div>';
  }
  const actual=positive?row(say('First opening','首次开盖'),events.map((at,i)=>tick(at,length,i?'laterMark':'firstMark')).join(''),seconds(first),say('Reference','参考时刻'),'reference'):'';
  const choice=(time,i)=>{
   const label=t(versions[i]);
   if(time===null)return row(label,'','—',positive?say('No pick','未选时刻'):say('No trigger','无触发'),'empty');
   const ok=within(first,time);
   return row(label,tick(time,length,'pickMark'),seconds(time),ok?say('Hit','命中'):say('Miss','未命中'),ok?'hit':'off');
  };
  $('openingTime').innerHTML=actual+choice(before,0)+choice(after,1)+scale;
 }
 function read(){
  const i=current[set];
  const film=videos[set][i];
  const [duration,events,before,after]=film;
  const result=t(labels[classify(film)]);
  $('openingNumber').textContent=say('Video ','视频 ')+videoNo(i);
  const message=$('openingReading');
  if(!events.length){
   message.textContent=say('Other action. Neither version flagged an opening in this '+seconds(duration)+' video.',
    '其他动作。这段视频时长 '+seconds(duration)+'，改进前后都没有触发。');
  }else{
   const times=events.map(seconds).join(say(', ','、'));
   message.textContent=say(result+'. '+(events.length>1?'Openings at ':'The lid opened at ')+times+'.',
    result+'。'+(events.length>1?'各次开盖时刻为 ':'开盖时刻为 ')+times+'。');
  }
  timeline(film);
  for(const b of grid.children){
   const active=+b.dataset.index===i;
   b.setAttribute('aria-pressed',String(active));
   b.tabIndex=active?0:-1;
  }
 }
 function choose(i,focus=false){
  const n=videos[set].length;
  current[set]=(i+n)%n;
  read();
  if(focus)grid.children[current[set]].focus({preventScroll:true});
 }
 function paint(){
  headline();
  for(const button of tabs.children)button.setAttribute('aria-pressed',String(button.dataset.set===set));
  grid.setAttribute('aria-label',say('Choose a video to inspect its timing','选择视频查看开盖时刻'));
  grid.replaceChildren();
  videos[set].forEach((film,i)=>{
   const b=document.createElement('button'),key=classify(film);
   b.type='button';b.dataset.index=String(i);b.dataset.kind=key;
   b.textContent=videoNo(i);
   b.title=say('Video ','视频 ')+videoNo(i)+' · '+t(labels[key]);
   b.setAttribute('aria-label',b.title);
   b.onclick=()=>choose(i);
   grid.append(b);
  });
  legend.replaceChildren();legend.dataset.set=set;
  if(set==='opening'){
   for(const key of ['both','gained','lost','miss']){
    const b=document.createElement('button');
    b.type='button';b.dataset.kind=key;
    b.innerHTML='<i aria-hidden="true"></i>'+t(labels[key])+' <b>'+counts.filter(x=>x===key).length+'</b>';
    b.title=say('Next example','下一个示例')+' · '+t(labels[key]);
    b.onclick=()=>{
     const at=counts.indexOf(key,current[set]+1);
     choose(at>=0?at:counts.indexOf(key));
    };
    legend.append(b);
   }
  }else{
   legend.textContent=say('Four other activities, 22 videos each. No triggers in either version.','4 种其他动作，各 22 段。两个版本均未触发。');
  }
  read();
 }
 for(const b of tabs.children)b.onclick=()=>{set=b.dataset.set;paint()};
 $('openingPrev').onclick=()=>choose(current[set]-1);
 $('openingNext').onclick=()=>choose(current[set]+1);
 grid.addEventListener('keydown',e=>{
  const i=current[set],n=videos[set].length;
  const step=getComputedStyle(grid).gridTemplateColumns.split(' ').length;
  const dest={ArrowLeft:i-1,ArrowRight:i+1,ArrowUp:i-step,ArrowDown:i+step,Home:0,End:n-1}[e.key];
  if(dest===undefined)return;
  e.preventDefault();choose(dest,true);
 });
 document.addEventListener('showcase-language',paint);
 paint();
 $('firstOpening').hidden=false;
})();
