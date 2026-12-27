'use strict';
(() => {
 if(typeof parcelPairData==='undefined')return;
 const arms=['A','B','C'],modes=['offline','realtime'];
 const layouts=Array.from({length:15},(_,n)=>n+1);
 const completeGrid=data=>data?.complete===true&&data.rows?.length===90&&modes.every(m=>layouts.every(n=>
  arms.every(a=>data.rows.some(r=>r.layout===n&&r.clock===m&&r.arm===a))));
 const {published,clips,matched,fresh}=parcelPairData;
 if(parcelPairData.cohort!=='pilot'||parcelPairData.complete!==false)return;
 const studiesByName={pilot:parcelPairData};
 if(published&&matched?.cohort==='matched'&&completeGrid(matched))studiesByName.matched=matched;
 if(studiesByName.matched&&fresh?.cohort==='fresh'&&completeGrid(fresh))studiesByName.fresh=fresh;
 const studyNames=Object.keys(studiesByName),multi=studyNames.length>1;
 const studyFrom=u=>studyNames.includes(u.searchParams.get('cohort'))?u.searchParams.get('cohort'):'pilot';
 let cohort=studyFrom(url);
 let rows=studiesByName[cohort].rows;
 const get=(id,mode,arm,set=cohort)=>studiesByName[set]?.rows?.find(r=>r.layout===id&&r.clock===mode&&r.arm===arm);
 const byLayout=(id,mode)=>arms.map(a=>get(id,mode,a));
 const movieSet=c=>c.cohort;
 const pad=i=>String(i).padStart(2,'0');
 const fmt=(eng,cn)=>t([eng,cn]);
 const names={A:['Rules','固定规则'],B:['Plan once','看图一次'],C:['Can replan','可重规划']};
 const seconds=n=>n.toFixed(1)+fmt(' s',' 秒');
 const condition=m=>m==='offline'?fmt('Paused clock','暂停计时'):fmt('Real time','实时计时');
 const pct=s=>Math.round(100*s)+'%';
 const score=r=>r.score+'<small>/100</small>';
 const extra=r=>r.calls.find(c=>c.stage==='remaining');
 const outcomes={
  complete:['Both delivered','两件送达'],
  planner_stop:['Chose to stop','主动停止'],
  planner_timeout:['Decision timed out','决策超时'],
  plan_rejected:['Plan rejected','计划未通过'],
  valve_interrupted:['Shutoff interrupted','关阀中断'],
  late:['Too little time','剩余时间不足'],
  lift_unverified:['Lift unconfirmed','未确认抬起'],
  support_unverified:['Support unconfirmed','未确认放稳'],
  contact_missing:['No contact detected','未检测到接触'],
  slip_signal:['Slip signal','出现滑移信号'],
  controller_refusal:['Action blocked','动作被拦截'],
  wet:['Parcel got wet','包裹沾水'],
  incomplete:['Incomplete','未完成']
 };
 const overview=r=>t(outcomes[r.terminal]||outcomes.incomplete);
 const grip=p=>p.grip==='power'?fmt('Power','包握'):fmt('Pinch','捏取');
 const how=p=>grip(p)+' '+pct(p.closure)+' · '+(p.speed==='slow'?fmt('slow','慢速'):fmt('normal','常速'));
 const followup=r=>extra(r)?.decision==='stop'?'stop':r.refresh;
 const tags={
  stop:['Chose to stop','主动停止'],
  changed:['Plan changed','更改计划'],
  reconfirmed:['Plan confirmed','确认原计划'],
  retained_timeout:['Timed out, original plan kept','超时沿用原计划'],
  not_renewed:['No replacement plan','未更新计划']
 };
 const label=k=>t(tags[k]||['Other outcome','其他结果']);
 const setLabel=set=>set==='pilot'?fmt('Pilot','早期试跑'):set==='fresh'?fmt('New layouts','新随机布局'):fmt('Known layouts','已见布局');
 const nextStudy=()=>studyNames[(studyNames.indexOf(cohort)+1)%studyNames.length];
 const heading=n=>fmt('Layout ','布局 ')+pad(n);
 function followupCopy(r){
  if(!r||r.arm!=='C'||!r.initial)return '';
  const k=followup(r);
  const initial=fmt('C · First plan for the mailer','C 组 · 初始扁包计划')+' · '+how(r.initial);
  const second=r.plan.find(p=>p.item==='mailer'&&!p.phase.startsWith('retry'));
  let result=label(k);
  if(k!=='stop'&&second)result+=' · '+how(second);
  return '<p class="secondLook"><span>'+initial+'</span>'+icon('arrow')+'<b>'+result+'</b></p>';
 }
 function decision(r,item){
  const actions=r.plan.filter(p=>p.item===item);
  if(!actions.length)return '<span class="noOrder">'+(item==='mailer'&&r.terminal==='planner_stop'?fmt('Stopped','停止'):fmt('No command','未发指令'))+'</span>';
  return actions.map((action,i)=>(i?'<br>'+fmt('Retry · ','重试 · '):'')+
   '<b>'+grip(action)+' '+pct(action.closure)+'</b> <span>'+(action.speed==='normal'?fmt('normal','常速'):fmt('slow','慢速'))+'</span>').join('');
 }
 function detail(list,slim=false){
  const line=(title,fn)=>'<tr><th scope="row">'+title+'</th>'+list.map(r=>'<td>'+(r?fn(r):'—')+'</td>').join('')+'</tr>';
  const head='<thead><tr><th></th>'+arms.map(a=>'<th scope="col">'+a+' <span>'+t(names[a])+'</span></th>').join('')+'</tr></thead>';
  const requests=r=>r.calls.length?r.calls.length+fmt(' calls',' 次请求'):'';
  const total=r=>!r.calls.length?fmt('No model call','无模型请求'):'<b>'+(r.wait===null?fmt('Unavailable','计时不完整'):seconds(r.wait))+'</b> <span>'+(
    r.calls.length===1?fmt('1 call','1 次请求'):requests(r))+'</span>';
  let html='<table class="pairTable">'+head+'<tbody>';
  if(!slim)html+=line(fmt('Score','原生分'),r=>'<b>'+r.score+'</b> <span>'+overview(r)+'</span>');
  html+=line(fmt('Carton','纸箱'),r=>decision(r,'carton'))+
        line(fmt('Mailer','扁包'),r=>decision(r,'mailer'))+
        line(fmt('Response','总响应'),total)+'</tbody></table>';
  return html+followupCopy(list[2]);
 }
 const queryClock=url.searchParams.get('timing');
 let timing=modes.includes(queryClock)&&rows.some(r=>r.clock===queryClock)?queryClock:'offline';
 let layout=+url.searchParams.get('layout')||(cohort==='pilot'?3:1);
 const recordingMode=id=>clips.find(c=>c.layout===id)?.clock;
 const installed=(id,mode=recordingMode(id),set=cohort)=>set==='pilot'&&!!mode&&arms.every(a=>
  clips.some(c=>c.layout===id&&c.clock===mode&&c.arm===a)&&get(id,mode,a,set));
 const recording=+url.searchParams.get('recording');
 if(!url.searchParams.has('layout')&&installed(recording)){
  layout=recording;
  timing=recordingMode(recording);
 }
 function remember(push=false,destination=''){
  if(location.protocol==='file:')return;
  const u=new URL(location.href);
  u.searchParams.set('layout',pad(layout));
  u.searchParams.set('timing',timing);
  u.searchParams.set('cohort',cohort);
  if(canPlay&&cohort==='pilot')u.searchParams.set('recording',pad(example));else u.searchParams.delete('recording');
  if(destination)u.hash=destination;
  if(push)history.pushState(null,'',u);else history.replaceState(null,'',u);
 }
 const clocks=Array.from($('pairedTiming').children);
 const count=(list,match)=>list.filter(match).length;
 const wins=list=>count(list,r=>r.full);
 function batchLabels(){
  $('twoParcels').dataset.cohort=cohort;
  $('pairStudies').hidden=$('pairBatchRow').hidden=!multi;
  $('pairCsv').href=cohort==='matched'?'two-parcels.csv':'two-parcels-'+cohort+'.csv';
  $('pairCsv').setAttribute('aria-label',setLabel(cohort)+' · '+fmt('Download trial records','下载逐局记录'));
  $('twoRounds').hidden=cohort!=='matched'||typeof cartonStudy==='undefined';
  if(!multi)return;
  const alternate=nextStudy();
  $('pairBatches').dataset.count=String(studyNames.length);
  $('pairBatches').setAttribute('aria-label',fmt('Trial sets','试验批次'));
  $('pairStudyNote').textContent=fmt('The pilot stopped early. The formal comparison starts over on the same layouts. Scores and clips stay with their original run.',
     '试跑提前中断，正式测试从头重跑相同布局。各批次分别计分，录像只对应原场次。')+
     (studiesByName.fresh?fmt(' The new set changes all 15 arrangements.','新随机布局另换了 15 种摆放。'):'');
  for(const b of $('pairBatches').children){
   const set=b.dataset.cohort;
   b.hidden=!studyNames.includes(set);
   if(b.hidden)continue;
   const items=studiesByName[set].rows;
   b.setAttribute('aria-pressed',String(set===cohort));
   b.innerHTML='<span>'+setLabel(set)+'</span><strong>'+wins(items)+'<small>/'+items.length+'</small></strong><small>'+fmt('Full passes','完整通过')+'</small>';
  }
  $('pairBatchLabel').textContent=setLabel(cohort)+fmt(' · '+rows.length+' runs',' · '+rows.length+' 局');
  $('pairBatchSwitch').querySelector('span').textContent=alternate==='pilot'?fmt('Watch pilot replays','看试跑录像'):alternate==='fresh'?fmt('See new layouts','查看新随机布局'):fmt('See known layouts','查看已见布局');
  const old=document.querySelector('[data-revisit]');
  if(old){
   const u=new URL(location.href);
   u.searchParams.set('cohort','matched');u.searchParams.delete('recording');u.searchParams.delete('layout');u.searchParams.delete('timing');u.hash='pairResults';
   old.href=u.href;
  }
 }
 function highlights(){
  batchLabels();
  const pilot=cohort==='pilot';
  $('pairPreview').hidden=!pilot;
  if(pilot)$('pairPreview').textContent=published?
   fmt('Pilot recordings · The test stopped after 69 scored runs. The remaining 21 have no score.','早期试跑录像 · 测试中断前有 69 局有效成绩，余下 21 局不计分。'):
   fmt('Private preview · '+rows.length+' recorded runs · blank cells have no result','本地预览 · 已记录 '+rows.length+' 局 · 空缺不计分');
  $('pairReportTitle').textContent=setLabel(cohort)+fmt(' · '+rows.length+' scored runs',' · '+rows.length+' 局有效成绩');
  $('pairTotalLink').textContent=fmt(wins(rows)+'/'+rows.length+' full passes · Scores',wins(rows)+'/'+rows.length+' 局完整通过 · 查分');
  $('duoReadout').textContent=cohort==='fresh'?
   fmt('The hand finished '+wins(rows)+' of 90 trials across 15 new arrangements of the same objects. All three groups tried every layout with both clocks.',
       '换用 15 个随机种子重新摆放相同物体。三组采用两种计时方式逐一测试，共 90 局，完整通过 '+wins(rows)+' 局。'):!pilot?
   fmt('The hand completed '+wins(rows)+' of 90 trials on the same 15 layouts as the earlier carton study. Each group ran each layout twice, once per clock setting. Results cover one local RUABench task.',
       '沿用首轮纸箱实验的 15 个布局，每组各跑两种计时。共 90 局，完整通过 '+wins(rows)+' 局。结果仅覆盖本地 RUABench 的这项任务。'):
   fmt('The hand passed '+wins(rows)+' of '+rows.length+' scored pilot runs on one local RUABench task. ', '本地 RUABench 漏水任务的早期试跑中，'+rows.length+' 局有效，'+wins(rows)+' 局完整通过。')+
   (published?fmt('The test stopped after 15 layouts with the clock paused and eight in real time. Dashes mark unscored runs.','暂停计时测了 15 个布局，实时计时测完 8 个布局后中断。横线表示无成绩。'):'');
  const rubric=[[20,'Tap closed','关阀'],[30,'Dry carton','纸箱干燥送达'],[30,'Dry mailer','扁包干燥送达'],[20,'Full task passed','整局判定通过']];
  $('duoRubric').innerHTML='<p>'+fmt('How a run earns 100 points','满分 100 分怎么算')+'</p><div>'+
   rubric.map(([points,en,cn])=>'<div><b>+'+points+'</b><span>'+fmt(en,cn)+'</span></div>').join('')+'</div>';
  $('duoTotals').innerHTML=arms.map(a=>{
   const list=rows.filter(r=>r.arm===a);
   const avg=list.reduce((sum,r)=>sum+r.score,0)/(list.length||1);
   return '<div><p>'+a+' · '+t(names[a])+'</p><strong>'+(list.length?wins(list)+'<small>/'+list.length+'</small>':'—')+'</strong>'+
   '<span class="completeBar"><i style="width:'+(list.length?100*wins(list)/list.length+'%':0)+'"></i></span>'+
   '<p>'+fmt('Mean score','原生均分')+' <b>'+(list.length?avg.toFixed(1):'—')+'</b></p></div>';
  }).join('');
 }
 function callPlot(list){
  const labels={pair:['Plan both','两件计划'],remaining:['Review mailer','复看扁包'],retry_carton:['Carton retry','重试纸箱'],retry_mailer:['Mailer retry','重试扁包']};
  const entries=list.filter(Boolean).flatMap(r=>r.calls.map(c=>({...c,arm:r.arm})));
  const top=Math.max(0,...entries.map(c=>c.seconds||0));
  if(!entries.length){$('pairMessages').replaceChildren();return}
  const bars=entries.map(c=>{
   const status=c.decision==='stop'?fmt('Stopped','停止'):c.decision==='unavailable'?fmt('No reply','无回执'):c.used?fmt('Used','已执行'):fmt('Unused','未执行');
   const width=top&&c.seconds?100*c.seconds/top:0;
   return '<div><span>'+c.arm+' · '+t(labels[c.stage])+'</span><i><b style="width:'+width+'%" class="'+(c.used?'accepted':'unused')+'"></b></i>'+
    '<span>'+status+'</span><b>'+(c.seconds==null?'—':seconds(c.seconds))+'</b></div>';
  }).join('');
  $('pairMessages').innerHTML='<p>'+fmt('Response time by request','每次请求的响应耗时')+'</p>'+bars;
 }
 function select(id,focus=false){
  layout=id;
  const list=byLayout(layout,timing);
  $('pairedCaption').textContent=setLabel(cohort)+' · '+heading(layout)+' · '+condition(timing);
  $('pairedDetails').innerHTML=detail(list);
  callPlot(list);
  matchingFilms();
  selectedStudy(list);
  const replay=installed(layout,timing);
  $('pairedView').hidden=!replay;
  $('pairedView').onclick=()=>{if(replay){chooseClip(layout,true);remember()}};
  for(const button of $('pairedMap').querySelectorAll('button')){
   const selected=+button.dataset.layout===layout;
   button.setAttribute('aria-pressed',String(selected));
   button.tabIndex=selected?0:-1;
   if(selected&&focus)button.focus();
  }
 }
 const narrowScores=matchMedia('(max-width:730px)');
 function measured(c){
  if(c.study!=='benchmark')return false;
  const set=movieSet(c);
  if(!studyNames.includes(set))return false;
  const r=get(c.layout,c.clock,c.arm,set);
  return !!r&&r.full&&r.score===c.score;
 }
 function matchingFilms(){
  const shelf=$('scoreClips');
  shelf.replaceChildren();
  const clips=typeof wallHighlights==='undefined'?[]:wallHighlights.filter(c=>
   movieSet(c)===cohort&&measured(c)&&c.layout===layout&&c.clock===timing);
  shelf.hidden=!clips.length;
  if(!clips.length)return;
  const title=document.createElement('p');
  title.textContent=fmt('Clips from this layout','本布局的精选片段');
  shelf.append(title);
  for(const c of clips){
   const a=document.createElement('a');
   a.href='media/highlights/'+c.key+'.mp4';
   a.innerHTML='<img alt="" loading="lazy" width="140" height="105" src="media/highlights/'+c.key+'.jpg"><span>'+icon('play')+c.arm+' · '+t(c.label)+'</span>';
   a.onclick=e=>{
    if(!$('projection').showModal||e.ctrlKey||e.shiftKey||e.metaKey||e.altKey)return;
    e.preventDefault();
    document.dispatchEvent(new CustomEvent('wall-inspect',{detail:c.key}));
   };
   shelf.append(a);
  }
 }
 document.addEventListener('wall-projection',e=>{
  const c=e.detail;
  if(!measured(c))return;
  const a=document.createElement('a');
  const u=new URL(location.href);
  u.searchParams.set('layout',pad(c.layout));
  u.searchParams.set('timing',c.clock);
  const target=movieSet(c);
  u.searchParams.set('cohort',target);
  if(installed(c.layout,c.clock,target))u.searchParams.set('recording',pad(c.layout));
  else u.searchParams.delete('recording');
  u.hash='pairedSelected';
  a.href=u.href;
  a.id='projectResults';
  a.innerHTML=setLabel(target)+' · '+fmt('Compare three scores','对比同布局三组得分')+icon('arrow');
  a.onclick=e=>{
   if(e.ctrlKey||e.shiftKey||e.metaKey||e.altKey)return;
   e.preventDefault();
   $('projection').close();
   switchStudy(target,c.layout,c.clock);
   if(location.protocol!=='file:')history.pushState(null,'',u);
   const title=$('pairedCaption');
   title.focus({preventScroll:true});
   $('pairedSelected').scrollIntoView({block:'start',behavior:'instant'});
  };
  $('projectSource').append(a);
 });
 function drawScores(){
  $('pairedTiming').setAttribute('aria-label',fmt('Clock condition','计时条件'));
  clocks.forEach(b=>{
   b.setAttribute('aria-pressed',String(b.dataset.timing===timing));
   b.disabled=!rows.some(r=>r.clock===b.dataset.timing);
  });
  const currentRows=rows.filter(r=>r.clock===timing);
  const split=layouts.filter(n=>{
   const set=byLayout(n,timing);
   return set.every(Boolean)&&new Set(set.map(r=>r.score)).size>1;
  });
  $('pairTimingNote').textContent=(timing==='offline'?
   fmt('Simulation pauses while waiting. ','等待决策时，仿真暂停。'):fmt('Simulation continues while waiting. ','等待决策时，仿真继续。'))+
   fmt(wins(currentRows)+'/'+currentRows.length+' full passes.',wins(currentRows)+'/'+currentRows.length+' 局完整通过。');
  $('pairNext').hidden=!split.length;
  $('pairNext').onclick=()=>{
   const id=split.find(id=>id>layout)??split[0];
   select(id);remember();
  };
  const values=narrowScores.matches?[layouts.slice(0,8),layouts.slice(8)]:[layouts];
  const available=layouts.filter(n=>byLayout(n,timing).some(Boolean));
  if(!available.includes(layout))layout=available[0];
  $('pairedMap').replaceChildren();
  for(const ids of values){
   const box=document.createElement('div');
   box.className='mapLine';
   box.style.setProperty('--slots',narrowScores.matches?8:15);
   box.innerHTML='<div><span>'+fmt('Layout','布局')+'</span><b>A</b><b>B</b><b>C</b></div>';
   for(const id of ids){
    const list=byLayout(id,timing);
    const button=document.createElement('button');
    button.type='button';button.dataset.layout=id;
    button.disabled=!available.includes(id);
    button.innerHTML='<span>'+pad(id)+'</span>'+list.map(r=>
      r?'<b class="'+(r.full?'isPass':r.score?'isPartial':'isFail')+'">'+r.score+'</b>':'<b class="empty">—</b>').join('');
    button.setAttribute('aria-label',heading(id)+' · '+list.map((r,i)=>arms[i]+' '+(r?r.score:fmt('pending','暂无记录'))).join(' · '));
    button.onclick=()=>{select(id);remember()};
    box.append(button);
   }
   $('pairedMap').append(box);
  }
  select(layout);
 }
 $('pairedMap').onkeydown=e=>{
  const available=[...$('pairedMap').querySelectorAll('button:enabled')].map(b=>+b.dataset.layout);
  const i=available.indexOf(layout);
  const move={ArrowLeft:i-1,ArrowRight:i+1,Home:0,End:available.length-1}[e.key];
  if(move===undefined)return;
  e.preventDefault();
  select(available[(move+available.length)%available.length],true);remember();
 };
 clocks.forEach(b=>b.onclick=()=>{timing=b.dataset.timing;drawScores();remember()});
 narrowScores.addEventListener('change',drawScores);
 function selectedStudy(list){
  $('pairBeforeNow').replaceChildren();
  if(cohort!=='matched'||typeof cartonStudy==='undefined')return;
  const labels=[fmt('Group','分组'),fmt('Earlier score','首轮得分'),fmt('New score','本轮得分'),fmt('Earlier carton','首轮纸箱'),fmt('New carton','本轮纸箱')];
  const success=value=>value?fmt('Dry','送达'):fmt('Miss','未达');
  $('pairBeforeNow').innerHTML='<p>'+heading(layout)+' · '+condition(timing)+'</p><table class="pairHistory"><thead><tr>'+
   labels.map(l=>'<th scope="col">'+l+'</th>').join('')+'</tr></thead><tbody>'+list.map((r,i)=>{
    const old=cartonStudy.find(p=>p.layout===layout&&p.arm===arms[i]&&p.clock===timing);
    return '<tr><th scope="row">'+arms[i]+'</th>'+
     [old?.score,r?.score,old?success(old.delivered):null,r?success(r.carton):null].map(x=>'<td>'+(x??'—')+'</td>').join('')+'</tr>';
   }).join('')+'</tbody></table>';
 }
 let duel='BC';
 const duels=[...$('duelGroups').children];
 for(const btn of duels)btn.onclick=()=>{duel=btn.dataset.duel;duelChart()};
 function duelChart(){
  $('duelGroups').setAttribute('aria-label',fmt('Decision groups','对照组别'));
  for(const btn of duels){
   const [a,b]=btn.dataset.duel;
   btn.setAttribute('aria-pressed',String(btn.dataset.duel===duel));
   btn.setAttribute('aria-label',a+' '+t(names[a])+' / '+b+' '+t(names[b]));
  }
  const [a,b]=duel;
  const bins=[[],[],[],[]];
  for(const clock of modes)for(const n of layouts){
   const first=get(n,clock,a),second=get(n,clock,b);
   if(!first||!second)continue;
   bins[(first.full?0:2)+(second.full?0:1)].push({clock,n});
  }
  const total=bins.flat().length;
  const labels=[fmt('Both finished','都完成'),fmt(a+' only','仅 '+a+' 完成'),fmt(b+' only','仅 '+b+' 完成'),fmt('Neither finished','都未完成')];
  $('duelTitle').textContent=t(names[a])+' '+fmt('vs','与')+' '+t(names[b])+' · '+fmt(total+' paired comparisons',total+' 对相同条件');
  const chart=$('duelPairs');
  chart.replaceChildren();
  for(const [i,bin] of bins.entries()){
   const entry=document.createElement('div');
   entry.className='duelCase';
   entry.innerHTML='<span>'+labels[i]+'</span><i><b style="width:'+(total?100*bin.length/total:0)+'%"></b></i><strong>'+bin.length+'</strong>';
   if(bin.length&&(i===1||i===2)){
    const links=document.createElement('div');
    for(const {n,clock} of bin){
     const btn=document.createElement('button');btn.type='button';
     btn.textContent=condition(clock)+' '+pad(n);
     btn.setAttribute('aria-label',labels[i]+' · '+condition(clock)+' · '+heading(n));
     btn.onclick=()=>{
      timing=clock;layout=n;drawScores();remember();
      $('pairedCaption').focus({preventScroll:true});
      $('pairedSelected').scrollIntoView({block:'start',behavior:'instant'});
     };
     links.append(btn);
    }
    entry.append(links);
   }
   chart.append(entry);
  }
 }
 function roundChart(data,prior){
  const chart=$('roundHistory');
  chart.replaceChildren();
  const groups=[[fmt('Dry carton','纸箱干燥送达'),r=>prior(r).delivered,r=>r.carton],[fmt('Full task','完整任务'),r=>prior(r).full,r=>r.full]];
  if(!data.length)return;
  for(const [title,before,after] of groups){
   const entry=document.createElement('div');
   const line=(label,v)=>'<div><span>'+label+'</span><i><b style="width:'+(100*v/data.length)+'%"></b></i><b>'+v+'/'+data.length+'</b></div>';
   entry.innerHTML='<strong>'+title+'</strong>'+line(fmt('First','首轮'),count(data,before))+line(fmt('Now','本轮'),count(data,after));
   chart.append(entry);
  }
 }
 function compareStudies(){
  duelChart();
  const recorded=rows.filter(r=>r.arm==='C');
  const again=recorded.filter(extra);
  const description=fmt(
   'Group C requested a second look at the mailer in '+again.length+' of '+recorded.length+' runs. Each mark represents one request, including any left unanswered. Retries appear in the individual results.',
   'C 组在 '+recorded.length+' 局中有 '+again.length+' 局再次请求决策。每格代表一次扁包复看请求，含无回执的请求。重试单独记录在各局中。');
  const bands=['changed','reconfirmed','stop','retained_timeout','not_renewed'];
  const entries=bands.map(k=>{
   const n=count(again,r=>followup(r)===k);
   if(!n)return '';
   return '<div><span>'+label(k)+'</span><div>'+'<i></i>'.repeat(n)+'</div><strong>'+n+'</strong></div>';
  }).join('');
  $('pairedRefresh').innerHTML='<p class="note">'+description+'</p><div class="followLines">'+entries+'</div>';
  $('roundHistory').replaceChildren();$('pairedHistory').replaceChildren();
  if(cohort!=='matched'||typeof cartonStudy==='undefined')return;
  const prior=r=>cartonStudy.find(p=>p.layout===r.layout&&p.arm===r.arm&&p.clock===r.clock);
  const data=rows.filter(prior);
  roundChart(data,prior);
  const cols=[fmt('Group','分组'),fmt('Earlier · carton','首轮纸箱'),fmt('Now · carton','本轮纸箱'),fmt('Earlier · both','首轮完整'),fmt('Now · both','本轮完整')];
  $('pairedHistory').innerHTML='<p>'+fmt('All '+data.length+' matched conditions','已配对的 '+data.length+' 个条件')+'</p><table class="pairHistory"><thead><tr>'+cols.map(h=>'<th scope="col">'+h+'</th>').join('')+'</tr></thead><tbody>'+
   arms.map(a=>{
    const next=data.filter(r=>r.arm===a),before=next.map(prior);
    return '<tr><th scope="row">'+a+'</th>'+
     [count(before,r=>r.delivered),count(next,r=>r.carton),wins(before),wins(next)].map(v=>'<td>'+(next.length?v+'/'+next.length:'—')+'</td>').join('')+'</tr>';
   }).join('')+'</tbody></table>';
 }
 // All three unmodified recordings use one simulation clock. Images stop at their own last frames.
 const trio=$('trioStage'),filmHost=$('trioFilms'),seek=$('trioSeek'),transport=$('trioPlay');
 const views=arms.map(arm=>{
  const node=document.createElement('div');node.dataset.arm=arm;
  const player=document.createElement('video');
  player.playsInline=true;player.muted=true;player.preload='none';
  player.setAttribute('aria-label',arm);
  const status=document.createElement('span');status.hidden=true;
  node.append(player,status);filmHost.append(node);videos.push(player);
  return {node,player,status,arm};
 });
 const canPlay=installed(3,'offline','pilot')&&installed(5,'offline','pilot');
 let example=3,lens='',master,begin=0,end=0,frame=-1,rate=1,preview=true,raf=0,token=0;
 const trioPlayers=views.map(v=>v.player);
 let autoplayReady=true;
 const noAutoplay=()=>{autoplayReady=false};
 $('pairedWatch').addEventListener('pointerdown',noAutoplay,{capture:true,once:true});
 $('pairedWatch').addEventListener('keydown',noAutoplay,{capture:true,once:true});
 const track=$('trioTrack');
 let markers=[];
 function nameOf(item){return item==='mailer'?fmt('Mailer','扁包'):fmt('Carton','纸箱')}
 function timeline(list){
  const offset=n=>Math.max(0,Math.min(100,(n*20-begin)/end*100));
  markers=[];
  track.replaceChildren();
  const stack=document.createElement('div');
  stack.className='trioLines';
  const marker=document.createElement('i');
  marker.className='trioCursor';marker.ariaHidden='true';
  stack.append(marker);
  for(const [i,row] of list.entries()){
   const group=document.createElement('div');
   group.className='trioLine';
   const status=document.createElement('span');
   const lane=document.createElement('div');
   const name=document.createElement('b');
   name.textContent=row.arm;
   const caption=document.createElement('span');caption.textContent=t(names[row.arm]);name.append(caption);
   const laneMarkers=[];
   for(const p of row.plan){
    const start=offset(p.start),finish=offset(p.end);
    if(finish<=start)continue;
    const tag=document.createElement('button');
    tag.type='button';tag.dataset.item=p.item;
    tag.style.left=start+'%';tag.style.width=(finish-start)+'%';
    const at=Math.max(begin/20,p.start);
    const label=nameOf(p.item);
    tag.title=row.arm+' · '+label+' · '+how(p)+' · '+at.toFixed(2)+' s';
    tag.setAttribute('aria-label',fmt('Play from ','从该时刻播放 ')+tag.title);
    tag.innerHTML='<span>'+label+'</span> <b>'+pct(p.closure)+'</b>';
    tag.onclick=()=>{
     if(lens&&lens!==row.arm)zoom(row.arm);
     stop();move(Math.round(at*20)-begin);startPlayback();
    };
    laneMarkers.push({tag,p});lane.append(tag);
   }
   group.append(name,lane,status);
   stack.append(group);markers.push({laneMarkers,status,view:views[i]});
  }
  const key=document.createElement('div');
  key.className='trackKey';
  key.innerHTML='<p>'+fmt('Finger closure · Select to replay','手指闭合度 · 点选动作回放')+'</p><span>'+fmt('Carton','纸箱')+'</span><span>'+fmt('Mailer','扁包')+'</span><span>'+fmt('No command','无指令')+'</span>';
  track.append(key,stack);
 }
 function updateTimeline(f,now){
  track.style.setProperty('--at',String(f/end));
  for(const {laneMarkers,status,view} of markers){
   let stage='';
   for(const {tag,p} of laneMarkers){
    const active=now>=p.start&&now<=p.end;
    if(active)stage=nameOf(p.item)+' · '+pct(p.closure);
    if(tag.classList.contains('atHand')!==active)tag.classList.toggle('atHand',active);
   }
   const label=stage||(now>=view.meta.endS?fmt('Ended','已结束'):
    view.meta.lastActionS!=null&&now>=view.meta.lastActionS?fmt('Stopped','已停止'):
    laneMarkers[0]?.p.start>now?fmt('Waiting','等待动作'):fmt('Between steps','动作间隙'));
   if(status.textContent!==label)status.textContent=label;
  }
 }

 const isActive=()=>views.some(v=>!v.player.paused&&!v.player.ended);
 const createScore=(v,r)=>'<span>'+v.arm+' · '+t(names[v.arm])+'</span><strong>'+score(r)+'</strong><small>'+overview(r)+'</small>';
 function zoom(arm){
  lens=arm;
  trio.dataset.focus=arm;
  $('trioAll').setAttribute('aria-pressed',String(!lens));
  for(const v of views){
   v.badge.setAttribute('aria-pressed',String(lens===v.arm));
   v.node.hidden=!!lens&&lens!==v.arm;
  }
 }
 function caption(){
  const moving=isActive();
  transport.innerHTML=icon(moving?'pause':'play');
  transport.setAttribute('aria-label',moving?fmt('Pause','暂停'):fmt('Play in sync','同步播放'));
  $('trioSpeed').textContent=rate+'×';
  $('trioSpeed').title=fmt('Playback speed','播放倍速');
 }
 function guide(){
  const mode=recordingMode(example);
  const list=byLayout(example,mode);
  const stopped=views.find(v=>v.meta.lastActionS!=null);
  const label=condition(mode);
  $('trioMode').textContent=label+fmt(' · Synced replays · Final scores',' · 三路同步 · 终局得分');
  $('duoSynopsis').textContent=example===2?
   fmt('A and B chose a power grasp at 65% closure and normal speed. A could not confirm support after repeated checks and never issued a release. B and C delivered both parcels.',
       'A、B 都用常速、65% 闭合度包握纸箱。A 多次检查仍未确认放稳，没下达松手指令。B、C 都送达了两件包裹。'):
   example===3?
   fmt('A and B delivered both parcels. C took a second look during the lift. Its decision to stop took effect after the carton arrived.','A、B 两组都送达了两件包裹。C 在抬箱时再次看图，交付纸箱后执行了停止指令，扁包仍留在桌上。'):
   fmt('B stopped when its visual check could not confirm the lift. The carton was still between the fingers. A and C finished both deliveries.','B 组的视觉检查没能确认抬升，随即停止。此时纸箱还在指间。A、C 两组都完成了交付。');
  $('recordingDetails').innerHTML=detail(list,true);
  $('trioEvidence').textContent=(mode==='realtime'?
   fmt('The clock kept running as decisions came in. These runs have the same initial layout. The difference between A and B cannot be attributed to the selected carton grip.',
       '等待决策时仿真照常计时。三组使用相同初始布局，A、B 的不同结局不能归因于所选纸箱抓型。'):
   fmt('The simulation paused while waiting for decisions. Model requests can overlap movement.','等待决策时仿真暂停。请求与执行可能重叠。'))+
   fmt(' Excerpts start at '+(begin/20).toFixed(2)+' s. After a run ends its view holds the last frame while the others continue. The simulation can keep running to 110 s after the last command.',
       ' 三路片段均从仿真第 '+(begin/20).toFixed(2)+' 秒开始。提前结束的录像保留末帧，其他两路继续播放。停止下达动作后仿真仍可能计时至 110 秒。');
  $('trioEnds').replaceChildren();
  for(const v of views){
   const b=document.createElement('button');b.type='button';b.dataset.arm=v.arm;
   const time=v.meta.endS.toFixed(2)+' s';
   b.innerHTML=icon('play')+'<span>'+v.arm+fmt(' ends at ',' 结束于 ')+time+'</span>';
   b.title=fmt('Watch the final seconds of ','查看该路末段 ')+v.arm;
   b.onclick=()=>{zoom(v.arm);playNear(v.meta.endS)};
   const film=document.createElement('a');
   film.href=v.player.getAttribute('src');
   film.className='link';
   film.innerHTML=fmt('Open clip','打开片段')+icon('north');
   film.setAttribute('aria-label',v.arm+' · '+heading(example)+' · '+label+' · '+fmt('Open clip','打开片段'));
   const pair=document.createElement('div');
   pair.append(b,film);
   $('trioEnds').append(pair);
  }
  timeline(list);
  $('pairExamples').setAttribute('aria-label',fmt('Recorded layout','录像布局'));
  $('trioScores').setAttribute('aria-label',fmt('Enlarge one group','放大一组'));
  $('trioWide').setAttribute('aria-label',fmt('Toggle fullscreen','切换全屏'));
  $('trioJump').textContent=fmt('See the stop','看停止时刻')+' '+stopped.meta.lastActionS.toFixed(2)+' s';
  seek.setAttribute('aria-label',fmt('Simulation time','仿真时间'));
  for(const button of $('pairExamples').children){
   button.disabled=button.hidden=!installed(+button.dataset.example);
   if(!button.hidden)button.title=condition(recordingMode(+button.dataset.example));
   button.setAttribute('aria-pressed',String(+button.dataset.example===example));
  }
  for(const [i,v] of views.entries()){
   v.player.setAttribute('aria-label',heading(example)+' · '+label+' · '+v.arm+' · '+t(names[v.arm]));
   v.badge.innerHTML=createScore(v,list[i]);
   v.badge.dataset.full=String(list[i].full);
   v.badge.title=fmt('Enlarge group ','放大 ')+v.arm;
  }
  zoom(lens);caption();
  frame=-1;renderClock();
 }
 function renderClock(){
  if(!master||cohort!=='pilot')return;
  const f=preview?views[0].meta.posterFrame:Math.min(end,Math.max(0,Math.floor(master.currentTime*20+.0001)));
  if(f===frame)return;
  frame=f;
  const now=Math.min((begin+f)/20,views.find(v=>v.player===master).meta.endS);
  range(seek,f);
  updateTimeline(f,now);
  $('trioClock').textContent=now.toFixed(2)+' s';
  seek.setAttribute('aria-valuetext',now.toFixed(2)+fmt(' seconds',' 秒'));
  const sig=views.find(v=>v.meta.lastActionS!=null);
  $('trioRead').textContent=preview?fmt('Preview · simulation time','预览 · 仿真时间'):
   sig&&now>=sig.meta.lastActionS&&frame<end?sig.arm+fmt(' stopped issuing commands. The clock continues.',' 组停止下达动作，仿真继续计时。'):
   frame===end?fmt('End of recordings','录像结束'):fmt('Select a group to enlarge','点组名放大');
  for(const v of views){
   const finished=now>=v.meta.endS;
   const idle=v.meta.lastActionS!=null&&now>=v.meta.lastActionS;
   v.status.textContent=finished?fmt('Ended','已结束'):idle?fmt('Commands stopped','动作停止'):'';
   v.status.hidden=!(finished||idle);
  }
 }
 function stop(){
  token++;
  cancelAnimationFrame(raf);
  for(const v of trioPlayers)v.pause();
  caption();
 }
 function move(f){
  preview=false;frame=-1;
  const resume=isActive();
  stop();
  for(const {player,meta} of views){
   if(!player.readyState)player.preload='metadata';
   player.currentTime=Math.min(f,meta.frames-1)/20;
  }
  renderClock();
  if(resume)startPlayback();
 }
 function step(){
  cancelAnimationFrame(raf);renderClock();
  if(master.ended){stop();return}
  for(const {player,meta} of views){
   if(player===master||player.seeking||player.ended||frame>=meta.frames-1)continue;
   if(Math.abs(player.currentTime-master.currentTime)>.095)player.currentTime=master.currentTime;
  }
  if(isActive())raf=requestAnimationFrame(step);
 }
 async function startPlayback(){
  if(!master||cohort!=='pilot')return;
  noAutoplay();
  const ticket=++token;
  pauseOthers(...trioPlayers);
  $('trioFault').hidden=true;
  if(master.ended||(!preview&&frame>=end))for(const p of trioPlayers)p.currentTime=0;
  preview=false;frame=-1;
  const ready=views.filter(v=>master.currentTime<(v.meta.frames-1)/20);
  try{
   await Promise.all(ready.map(({player})=>player.play()));
   if(ticket!==token)return;
   caption();step();
  }catch(err){
   if(ticket===token){stop();if(err.name!=='AbortError')$('trioFault').hidden=false}
  }
 }
 function chooseClip(id,run=false){
  if(!canPlay||!installed(id))return;
  stop();example=id;preview=true;frame=-1;lens='';
  trio.dataset.halt=clips.find(c=>c.layout===id&&c.lastActionS!=null).arm;
  $('trioFault').hidden=true;
  for(const v of views){
   const meta=clips.find(c=>c.arm===v.arm&&c.layout===example);
   v.meta=meta;
   if(!v.node.isConnected)filmHost.append(v.node);
   const src='media/paired/'+meta.key;
   v.player.poster=src+'.jpg';v.player.preload='none';v.player.src=src+'.mp4';
   v.player.playbackRate=rate;
  }
  const longest=views.reduce((p,q)=>p.meta.frames>q.meta.frames?p:q);
  master=longest.player;begin=longest.meta.startFrame;end=longest.meta.frames-1;
  seek.max=end;guide();
  if(run)startPlayback();
 }
 function playNear(at){
  stop();move(Math.max(0,Math.round((at-2.5)*20)-begin));startPlayback();
  trio.scrollIntoView({block:'center',behavior:'instant'});
 }
 if(canPlay){
  for(const v of views){
   const btn=document.createElement('button');
   btn.type='button';btn.onclick=()=>zoom(lens===v.arm?'':v.arm);
   v.badge=btn;
   $('trioScores').append(btn);
   v.player.addEventListener('loadedmetadata',()=>{v.player.playbackRate=rate});
   v.player.addEventListener('pause',caption);
   v.player.addEventListener('playing',caption);
   v.player.addEventListener('error',()=>{if(!master||cohort!=='pilot')return;stop();$('trioFault').hidden=false});
   v.player.addEventListener('seeked',()=>{if(v.player===master)renderClock()});
  }
  transport.onclick=filmHost.onclick=()=>isActive()?stop():startPlayback();
  seek.oninput=()=>move(+seek.value);
  $('trioSpeed').onclick=()=>{
   rate=rate===1?.5:rate===.5?2:1;
   for(const v of trioPlayers)v.playbackRate=rate;
   caption();
  };
  $('trioAll').onclick=()=>zoom('');
  $('trioJump').onclick=()=>{
   const at=views.find(v=>v.meta.lastActionS!==undefined)?.meta.lastActionS;
   if(at===undefined)return;
   playNear(at);
  };
  $('trioFault').querySelector('button').onclick=()=>chooseClip(example,true);
  if(!trio.requestFullscreen)$('trioWide').hidden=true;
  $('trioWide').onclick=async()=>{
   if(document.fullscreenElement)await document.exitFullscreen();
   else if(trio.requestFullscreen)await trio.requestFullscreen();
  };
  for(const b of $('pairExamples').children)b.onclick=()=>{
   chooseClip(+b.dataset.example,true);
   timing=recordingMode(example);layout=example;drawScores();remember();
  };
  new IntersectionObserver(([e])=>{
   if(!master||cohort!=='pilot')return;
   if(!e.isIntersecting&&document.fullscreenElement!==trio){stop();return}
   if(!autoplayReady||!preview||e.intersectionRatio<.62||legacy||document.hidden||
      motion.matches||navigator.connection?.saveData||$('projection').open)return;
   if(videos.some(p=>!p.paused&&!p.closest('#wall')))return;
   if(!document.dispatchEvent(new Event('paired-autoplay',{cancelable:true})))return;
   startPlayback();
  },{threshold:[0,.62]}).observe(trio);
 }
 function detachReplays(){
  stop();master=null;
  for(const v of views){
   if(v.player.hasAttribute('src')){
    v.player.removeAttribute('src');v.player.removeAttribute('poster');v.player.load();
   }
   v.node.remove();v.meta=null;v.status.hidden=true;v.status.textContent='';
   v.badge?.replaceChildren();
  }
  for(const id of ['trioEnds','recordingDetails','duoSynopsis','trioTrack','trioEvidence','trioClock','trioRead'])$(id).replaceChildren();
  $('recordingPlan').open=false;
 }
 function switchStudy(next,id,mode,requested){
  if(!studyNames.includes(next))return;
  cohort=next;rows=studiesByName[next].rows;
  layout=id;
  timing=modes.includes(mode)&&rows.some(r=>r.clock===mode)?mode:'offline';
  const playable=cohort==='pilot'&&canPlay;
  $('pairedWatch').hidden=!playable;
  if(playable){
   const desired=installed(requested)?requested:installed(layout,timing)?layout:(installed(example)?example:3);
   if(!master||desired!==example)chooseClip(desired);
  }else detachReplays();
  relabel();
 }
 function visitStudy(next,anchor){
  if(next===cohort)return;
  switchStudy(next,next==='pilot'?3:1,timing);
  remember(true,anchor);
  $(anchor).scrollIntoView({block:'start',behavior:'instant'});
 }
 for(const b of $('pairBatches').children)b.onclick=()=>visitStudy(b.dataset.cohort,'pairStudies');
 $('pairBatchSwitch').onclick=()=>visitStudy(nextStudy(),nextStudy()==='pilot'?'pairStudies':'pairResults');
 const revisit=document.querySelector('[data-revisit]');
 if(revisit)revisit.addEventListener('click',event=>{
  if(!multi||cohort==='matched'||event.ctrlKey||event.shiftKey||event.altKey||event.metaKey)return;
  event.preventDefault();visitStudy('matched','pairResults');
 });
 window.addEventListener('popstate',()=>{
  const current=new URL(location.href);
  const next=studyFrom(current);
  const id=+current.searchParams.get('layout')||(next==='pilot'?3:1);
  const mode=current.searchParams.get('timing')||'offline';
  const clip=+current.searchParams.get('recording');
  if(next!==cohort||layout!==id||timing!==mode||next==='pilot'&&clip&&clip!==example)switchStudy(next,id,mode,clip);
 });
 function relabel(){
  highlights();drawScores();compareStudies();
  if(master&&cohort==='pilot')guide();
 }
 $('twoParcels').hidden=false;
 document.addEventListener('showcase-language',relabel);
 switchStudy(cohort,layout,timing,recording);
 if((url.searchParams.has('cohort')&&url.searchParams.get('cohort')!==cohort)||(cohort!=='pilot'&&url.searchParams.has('recording')))remember();
})();
