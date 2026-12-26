'use strict';
(() => {
 if(typeof cartonStudy==='undefined')return;
 const clocks=['offline','realtime'],arms=['A','B','C'];
 const known=r=>r.valid||r.earlyStop;
 const actual=cartonStudy.filter(known);
 const early=cartonStudy.filter(r=>r.earlyStop).length;
 const cells=clocks.flatMap(clock=>arms.map(arm=>{
  const all=cartonStudy.filter(c=>c.clock===clock&&c.arm===arm).sort((a,b)=>a.layout-b.layout);
  const rows=all.filter(known);
  return {clock,arm,all,rows,delivered:rows.filter(r=>r.delivered).length};
 }));
 if(cells.some(c=>c.all.length!==15||c.all.some((r,i)=>r.layout!==i+1)))return;
 const pct=x=>(x*100).toFixed(1)+'%';
 const count=(rows,key)=>rows.filter(r=>r[key]===true).length;
 const measure=(rows,key)=>rows.length?count(rows,key)+'/'+rows.length:'—';
 const words={
  offline:['Paused clock','暂停计时'],realtime:['Real time','实时计时'],
  A:['Rules','固定规则'],B:['Plan once','看图一次'],C:['Can replan','可重规划']
 };
 const choose=k=>t(words[k]);
 const fmt=n=>Number.isFinite(n)?n.toFixed(1):'—';
 const sec=n=>n==null?'—':fmt(n)+t([' s',' 秒']);
 const average=rows=>{
  const values=rows.map(r=>r.score).filter(Number.isFinite);
  return values.length?fmt(values.reduce((a,b)=>a+b,0)/values.length):'—';
 };
 const requestLabel=status=>t({ok:['Reply','已回复'],timeout:['Timed out','超时'],error:['Error','出错'],rejected:['Rejected','拒绝']}[status]);
 function quantile(values,p){
  if(!values.length)return null;
  const a=values.slice().sort((x,y)=>x-y),x=(a.length-1)*p;
  return a[Math.floor(x)]+(a[Math.ceil(x)]-a[Math.floor(x)])*(x%1);
 }
 function interval(k,n){
  if(!n)return '—';
  const z=1.95996398454,p=k/n,d=1+z*z/n;
  const mid=(p+z*z/(2*n))/d;
  const half=z*Math.sqrt((p*(1-p)+z*z/(4*n))/n)/d;
  return pct(Math.max(0,mid-half))+' – '+pct(Math.min(1,mid+half));
 }
 let endpoint='delivered';
 const outcomes={
  delivered:{name:['Dry delivery','干燥交付'],note:[
   'The tap is off and the carton ends up dry on the designated mat. A dropped carton can still earn this score.',
   '水龙头关闭，纸箱最终落在指定垫上并保持干燥。即使中途脱手，落点合格也能得分。']},
  released:{name:['Placed and released','放置并松手'],note:[
   'The same delivery also has a confirmed placement, release and withdrawal. This extra check is separate from the benchmark score.',
   '在干燥交付之外，还要求确认完成放置、张手与撤手。这是独立复核项，不改变原生判分。']},
  carry:{name:['Lift and carry','抬起并搬运'],note:[
   'The carton rose at least 3 cm for a continuous 0.25 s or longer and moved 5 cm or more horizontally in that interval.',
   '纸箱连续至少 0.25 秒高出初始位置 3 厘米以上，且在这段时间内水平移动至少 5 厘米。']},
  full:{name:['Full task','完整任务'],note:[
   'The full task requires closing the tap and delivering both parcels. This study only attempted the carton after shutoff.',
   '完整任务要求关闭水龙头，交付纸箱和扁包。本轮在关阀后只尝试交付纸箱。']}
 };
 const counts=()=>actual.filter(r=>r[endpoint]===true).length;
 function status(r){
  if(r.earlyStop)return 'stopped';
  if(!r.valid||r[endpoint]==null)return 'unknown';
  return r[endpoint]?'pass':'miss';
 }
 const lab=k=>t({pass:['Met','达成'],miss:['Missed','未达成'],stopped:['Stopped before transport','搬运前终止'],unknown:['Unverified','未核实']}[k]);
 const name=c=>choose(c.clock)+' · '+c.arm+' '+choose(c.arm);
 const index=n=>('0'+n).slice(-2);
 const mark=k=>'<i class="parcelResult '+k+'" aria-hidden="true"></i>';
 let picked=0;
 function pick(n){
  picked=n;
  for(const item of document.querySelectorAll('#layoutChart [data-layout]')){
   item.classList.toggle('picked',+item.dataset.layout===n);
  }
  const label=t(['Layout ','场景 '])+index(n+1);
  const link=$('toRecording');
  if(link){
   link.hidden=![2,15].includes(n+1)||!$('matched')||$('matched').hidden;
   link.dataset.viewMatch=n+1;
   link.textContent=t(['Watch the three paused-clock runs','同步回放暂停计时组的三局'])+' →';
  }
  const d=$('sceneNumber');
  d.textContent=label;
  $('sceneSeek').value=n;
  $('sceneSeek').setAttribute('aria-valuetext',label);
  $('sceneCells').innerHTML=cells.map(({all,arm})=>{
   const r=all[n],times=(r.requests||[]).map(c=>requestLabel(c.status)+' '+sec(c.seconds)).join(' + ');
   return '<span><b>'+arm+' · '+lab(status(r))+'</b><small>'+(known(r)?(r.score??'—')+'/100':'—')+(times?' · '+times:'')+'</small></span>';
  }).join('');
 }
 function matrix(){
  const title=t(['Runs met','达成局数']),mean=t(['Mean score','原生均分']);
  let html='';
  for(const clock of clocks){
   html+='<div class="band" role="group" aria-label="'+choose(clock)+'">';
   html+='<div class="benchLine labels"><strong>'+choose(clock)+'</strong><div class="marks" aria-hidden="true">'+
   Array.from({length:15},(_,i)=>'<span data-layout="'+i+'">'+index(i+1)+'</span>').join('')+
   '</div><span>'+title+'</span><span>'+mean+'</span></div>';
   for(const c of cells.filter(c=>c.clock===clock)){
    const caption=choose(c.arm),result=measure(c.rows,endpoint),points=average(c.rows);
    const cellsHTML=c.all.map((r,i)=>'<span data-layout="'+i+'">'+mark(status(r))+'</span>').join('');
    html+='<div class="benchLine"><span class="armName"><b>'+c.arm+'</b>'+caption+'</span>'+
     '<div class="marks" role="img" aria-label="'+caption+' · '+c.all.map(r=>index(r.layout)+' '+lab(status(r))).join(', ')+'">'+cellsHTML+'</div>'+
     '<strong>'+result+'</strong><span class="pts">'+points+'<small>/100</small></span></div>';
   }
   html+='</div>';
  }
  html+='<details class="oneLayout"><summary><span>'+t(['Explore one layout at a time','逐场景查看得分与等待时长'])+'</span>'+icon('plus')+'</summary>'+
    '<div class="layoutPick"><label id="sceneNumber" for="sceneSeek"></label><input type="range" id="sceneSeek" min="0" max="14" step="1"></div>'+
    '<div class="layoutInfo"><strong>'+choose('offline')+'</strong><strong>'+choose('realtime')+'</strong></div><div id="sceneCells"></div><a class="link" id="toRecording" href="#matched" hidden></a>'+
    '<p class="note">'+t(['Wait times include communication. Any second request is listed separately.','每次等待都计入通信耗时。若触发二次请求，单独列出。'])+'</p></details>';
  const reveal=$('layoutChart').querySelector('details')?.open;
  $('layoutChart').innerHTML=html;
  const details=$('layoutChart').querySelector('details');
  details.open=!!reveal;
  $('sceneSeek').oninput=e=>pick(+e.target.value);
  details.ontoggle=()=>$('layoutChart').classList.toggle('isOpen',details.open);
  $('layoutChart').onclick=e=>{
   const target=e.target.closest('[data-layout]');
   if(target){details.open=true;pick(+target.dataset.layout)}
  };
  pick(picked);
 }
 function latency(){
  const calls=actual.flatMap(r=>r.requests),times=calls.map(c=>c.seconds).filter(Number.isFinite);
  const max=Math.max(10,Math.ceil(Math.max(0,...times)/10)*10);
  const delay=sec(quantile(times,.5));
  const slow=sec(quantile(times,.95));
  const late=calls.filter(r=>r.status==='timeout').length,bad=calls.filter(r=>!['ok','timeout'].includes(r.status)).length;
  const message=t([
   'The median wait was '+delay+' across '+times.length+' timed requests. The 95th percentile was '+slow+'. '+late+' timed out and '+bad+' were rejected or returned an error.',
   '有计时的 '+times.length+' 次请求中，等待时间中位数为 '+delay+'，第 95 百分位为 '+slow+'。超时 '+late+' 次，拒绝或报错 '+bad+' 次。'
  ]);
  $('timingSummary').textContent=message;
  const caption=t(['Each mark is one request. Open squares show timeouts or errors. The line marks the median.','每个标记代表一次请求。空心方块表示超时、拒绝或出错。竖线为等待时长中位数。']);
  let html='<p>'+caption+'</p>';
  for(const clock of clocks){
   const requests=actual.filter(r=>r.clock===clock).flatMap(r=>r.requests.map(q=>({...q,arm:r.arm,layout:r.layout})))
    .filter(q=>Number.isFinite(q.seconds)).sort((a,b)=>a.seconds-b.seconds);
   const series=requests.map(r=>r.seconds);
   const m=quantile(series,.5);
   const lanes=[];
   const points=requests.map(r=>{
    const v=r.seconds;
    const hint=r.arm+' · '+t(['Layout ','场景 '])+index(r.layout)+' · '+requestLabel(r.status)+' · '+sec(v);
    const x=100*v/max;
    let row=lanes.findIndex(last=>x-last>3.8);
    if(row<0)row=lanes.length;
    lanes[row]=x;
    return '<i class="'+(r.status==='ok'?'answered':'notAnswered')+'" title="'+hint+'" style="left:'+x+'%;bottom:'+(6+10*row)+'px"></i>';
   }).join('');
   html+='<div class="waitHead"><strong>'+choose(clock)+'</strong><span>'+series.length+t([' requests',' 次请求'])+
   '</span><b>'+sec(m)+'</b></div><div class="waitScale" style="height:'+Math.max(37,lanes.length*10+9)+'px" role="img" aria-label="'+choose(clock)+' · '+
   t(['Median ','中位数 '])+sec(m)+' · P95 '+sec(quantile(series,.95))+'">'+points+
   (m===null?'':'<em style="left:'+100*m/max+'%"></em>')+'</div>';
  }
  $('timePlot').innerHTML=html+'<div class="waitTicks">'+[0,.25,.5,.75,1].map(x=>'<span>'+sec(x*max)+'</span>').join('')+'</div>';
 }
 function tables(){
  function table(caption,cols,rows){
   return '<div class="benchTable" role="region" aria-label="'+caption+'" tabindex="0"><table><caption>'+caption+
   '</caption><thead><tr>'+cols.map(s=>'<th scope="col">'+s+'</th>').join('')+'</tr></thead><tbody>'+
   rows.map(r=>'<tr><th scope="row">'+r[0]+'</th>'+r.slice(1).map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
  }
  const stages=t([['Condition','Valve','First lift','Carry','Dry carton','95% interval','Dry with release','Both parcels'],
   ['条件','关阀','首抓试抬','抬升并搬运','纸箱交付','95% 区间','交付且主动松手','完整任务']]);
  $('stageChart').innerHTML=table(t(['From shutoff to delivery','从关阀到投递']),stages,
   cells.map(c=>[name(c),...['valve','first_lift','carry','delivered'].map(k=>measure(c.rows,k)),interval(c.delivered,c.rows.length),measure(c.rows,'released'),measure(c.rows,'full')]));
  function contrast(label,l,r){
   let win=0,loss=0,both=0,neither=0;
   l.all.forEach((a,i)=>{
    const b=r.all[i];
    if(!known(a)||!known(b)||a.delivered==null||b.delivered==null)return;
    if(a.delivered&&b.delivered)both++;
    else if(a.delivered)win++;
    else if(b.delivered)loss++;
    else neither++;
   });
   const n=win+loss+both+neither;
   return [label,n,win,loss,both,neither,n?((win-loss)/n*100).toFixed(1)+t([' pp',' 个百分点']):'—'];
  }
  const pairs=[];
  for(const [i,key] of [[0,'offline'],[3,'realtime']]){
   pairs.push(contrast(choose(key)+' · B − A',cells[i+1],cells[i]));
   pairs.push(contrast(choose(key)+' · C − B',cells[i+2],cells[i+1]));
  }
  arms.forEach((label,i)=>pairs.push(contrast(label+' · '+t(['Real time − paused','实时 − 暂停']),cells[i+3],cells[i])));
  $('paired').innerHTML=table(t(['Paired dry deliveries','相同布局下的交付对照']),
   t([['Left − right','Pairs','Left only','Right only','Both','Neither','Difference'],
   ['左组 − 右组','配对数','仅左组','仅右组','都交付','都未交付','交付率差']]),pairs);
  const missing=cells.reduce((n,c)=>n+c.rows.filter(r=>!r.earlyStop&&['valve','first_lift','carry','delivered','released','full'].some(k=>r[k]==null)).length,0);
  if(early)$('stageChart').innerHTML+=table(t(['How early stops affect the result','提前终止对交付率的影响']),
   t([['Condition','Early stops','All scores','After initial sequence','Mean after initial sequence'],
      ['条件','提前终止','全部计分局的交付','完整走完起始动作后的交付','完整走完起始动作后的均分']]),
   cells.map(c=>{const complete=c.rows.filter(r=>r.valid);
    return [name(c),c.rows.length-complete.length,measure(c.rows,'delivered'),measure(complete,'delivered'),average(complete)];}));
  $('measurement').textContent=t(['Each group has 15 planned runs. The main chart includes early stops as zeroes. A separate table shows delivery among runs with a verified control sequence. The interval is a 95% Wilson interval for dry carton delivery. Pairs use matching layouts. The additional release column requires the hand to complete placement, opening and withdrawal. A dropped carton can still score if it lands dry on the mat. A difference of zero in a small test does not establish that two approaches are equivalent.',
   '每组计划 15 局，主图将确认提前终止的回合计为零分。另表列出通过完整动作记录核验的子集。区间为纸箱干燥交付率的 95% Wilson 区间。配对只比较相同布局。额外的松手一列要求完成放置、张手和撤手。若纸箱恰好掉在垫上并保持干燥，原生判分也可能算作交付。小样本下的零差值不能证明两种决策等效。']);
  if(missing)$('measurement').textContent+=t([' In '+missing+' runs some stages are unknown. They remain in the denominator and are left blank in the CSV.','另有 '+missing+' 局缺少部分阶段证据，仍计入分母，下载表中对应项留空。']);
 }
 function outcomeView(){
  const host=$('endpoints');
  host.setAttribute('aria-label',t(['Compare outcomes','选择对照指标']));
  const focus=host.contains(document.activeElement);
  host.innerHTML=Object.entries(outcomes).map(([key,v])=>
    '<button type="button" data-end="'+key+'" aria-pressed="'+(key===endpoint)+'">'+t(v.name)+'</button>'
   ).join('');
  host.onclick=e=>{
   const key=e.target.dataset.end;
   if(!Object.hasOwn(outcomes,key)||key===endpoint)return;
   endpoint=key;
   outcomeView();
  };
  if(focus)host.querySelector('[aria-pressed="true"]').focus({preventScroll:true});
  $('endpointNote').textContent=t(outcomes[endpoint].note);
  const keys=['pass','miss','stopped','unknown'].filter(k=>cartonStudy.some(r=>status(r)===k));
  $('resultKey').innerHTML=keys.map(k=>'<span>'+mark(k)+lab(k)+'</span>').join('')+
   '<b>'+counts()+'/'+actual.length+' '+t(['met the criterion','局达成'])+'</b>';
  matrix();
 }
 function refresh(){
  const complete=count(actual,'full'),qualified=count(actual,'delivered');
  const choices=actual.filter(r=>r.arm==='C');
  const retries=choices.filter(r=>r.retried);
  const rethought=choices.filter(r=>r.requests.length>1);
  const counts=arms.map(arm=>measure(actual.filter(r=>r.arm===arm),'delivered'));
  const intro=t([
   'Across both rounds, dry deliveries totaled '+counts[0]+' with rules, '+counts[1]+' with one visual decision and '+counts[2]+' when the agent could replan.',
   '合并两种计时条件，固定规则干燥交付纸箱 '+counts[0]+'，看图一次 '+counts[1]+'，允许重规划 '+counts[2]+'。']);
  const scope=t([
   'We tested the same 15 new layouts with the simulation paused during decisions, then again with time running. Select a column to compare all six runs. Of '+actual.length+' scored runs, '+early+' stopped during shutoff and earned zero.',
   '15 个新布局各跑六局。第一轮等待决策时暂停仿真，第二轮保持实时运行。点选一列可对比同一布局。共 '+actual.length+' 局计分，关阀时提前终止的 '+early+' 局均计零分。']);
  const lead=document.createElement('strong');
  lead.textContent=intro;
  $('benchIntro').replaceChildren(lead,document.createTextNode(' '+scope));
  outcomeView();latency();tables();
  const main=t(['The carton arrived dry after shutoff in '+qualified+' of '+actual.length+' scored runs. In '+count(actual,'released')+' runs the hand also completed the release and withdrawal. The full task succeeded in '+complete+'. ',
    '计分的 '+actual.length+' 局中，'+qualified+' 局关阀并干燥交付纸箱，其中 '+count(actual,'released')+' 局完成松手和撤离，完整任务成功 '+complete+' 局。']);
  const retryText=rethought.length?
   t(['Group C requested a second decision '+rethought.length+' times. It delivered the carton after a second attempt in '+count(retries,'delivered')+' of '+retries.length+' retries.',
     'C 组有 '+rethought.length+' 次重新决策。实际重试 '+retries.length+' 次，其中 '+count(retries,'delivered')+' 次交付纸箱。']):
   t(['Group C made no second decision in this comparison. These results cannot show whether asking again helps. The recovery replay below uses a deliberately missed grasp.',
     'C 组在这次对照中没有触发第二次决策，因此无法据此判断重规划能否提高成功率。下方的恢复实录单独设置了一次抓空。']);
  $('takeaway').textContent=main+retryText;
 }
 document.addEventListener('showcase-language',refresh);
 refresh();$('benchmark').hidden=false;
})();
