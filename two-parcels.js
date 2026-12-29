'use strict';
(() => {
 if(typeof parcelPairData==='undefined')return;
 const arms=['A','B','C'],modes=['offline','realtime'];
 const layouts=Array.from({length:15},(_,n)=>n+1);
 const completeGrid=data=>data?.complete===true&&data.rows?.length===90&&
  data.rows.every(r=>typeof r.controlled==='boolean'&&(!r.controlled||r.full)&&r.full===(r.score===100))&&modes.every(m=>layouts.every(n=>
  arms.every(a=>data.rows.some(r=>r.layout===n&&r.clock===m&&r.arm===a))));
 const {published,clips,matched,fresh}=parcelPairData;
 if(parcelPairData.cohort!=='pilot'||parcelPairData.complete!==false)return;
 const studiesByName={pilot:parcelPairData};
 if(published&&matched?.cohort==='matched'&&completeGrid(matched))studiesByName.matched=matched;
 if(studiesByName.matched&&fresh?.cohort==='fresh'&&completeGrid(fresh))studiesByName.fresh=fresh;
 const studyNames=Object.keys(studiesByName),multi=studyNames.length>1;
 function studyFrom(u){
  const set=u.searchParams.get('cohort');
  if(set)return studyNames.includes(set)?set:'pilot';
  if(u.searchParams.has('recording'))return 'pilot';
  return studiesByName.fresh&&u.hash!=='#pairResults'?'fresh':studiesByName.matched?'matched':'pilot';
 }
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
 const nativeOnly=r=>r.full&&r.controlled===false;
 const overview=r=>nativeOnly(r)?fmt('Native pass only','仅原生达标'):t(outcomes[r.terminal]||outcomes.incomplete);
 const freshNotices=[...document.querySelectorAll('#twoParcels .freshOutcome')];
 function freshNotice(r){
  if(cohort!=='fresh'||!r?.full||r.score!==100)return;
  return freshNotices.find(({dataset:n})=>n.clock===r.clock&&+n.layout===r.layout&&n.arm===r.arm&&
   (['ended','exit'].includes(n.fact)?r.controlled===true:r.controlled===false));
 }
 function updateNotices(list){
  const visible=list.map(freshNotice);
  for(const notice of freshNotices){
   notice.hidden=!visible.includes(notice);
   if(notice.hidden)notice.open=false;
  }
 }
 const controlledOutcome=r=>{
  if(r.controlled)return fmt('Yes','是');
  if(!r.full)return fmt('No','否');
  if(cohort==='fresh'){
   const issue=freshNotice(r)?.dataset.fact;
   if(issue==='slip')return fmt('Mailer slipped','扁包滑落');
   if(issue==='grip-loss')return fmt('Grip force lost','夹持力丢失');
   if(issue==='support')return fmt('Support unconfirmed','未确认放稳');
   return fmt('Not confirmed','未确认');
  }
  const both=field=>['carton','mailer'].every(item=>r.plan.some(p=>p.item===item&&p[field]));
  if(!both('lift'))return fmt('Lift unverified','抬升未确认');
  if(!both('support'))return fmt('Support unverified','放稳未确认');
  return fmt('Release unverified','松手未确认');
 };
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
  if(!slim&&cohort!=='pilot')html+=line(fmt('Control','受控完成'),r=>'<span class="releaseResult" data-outcome="'+(r.controlled?'yes':nativeOnly(r)?'unknown':'no')+'">'+controlledOutcome(r)+'</span>');
  html+=line(fmt('Carton','纸箱'),r=>decision(r,'carton'))+
        line(fmt('Mailer','扁包'),r=>decision(r,'mailer'))+
        line(fmt('Response','总响应'),total)+'</tbody></table>';
  return html+followupCopy(list[2]);
 }
 const queryClock=url.searchParams.get('timing');
 let timing=modes.includes(queryClock)&&rows.some(r=>r.clock===queryClock)?queryClock:'offline';
 // Synchronized comparisons remain separate from the opening film selection.
 const knownFilms=[{"key":"known-02-a","layout":2,"arm":"A","clock":"realtime","frames":304,"startFrame":1040,"posterFrame":260,"endS":67.1,"endsRun":true},{"key":"known-02-b","layout":2,"arm":"B","clock":"realtime","frames":533,"startFrame":1040,"posterFrame":260,"endS":78.55,"endsRun":true},{"key":"known-02-c","layout":2,"arm":"C","clock":"realtime","frames":378,"startFrame":1040,"posterFrame":260,"endS":70.8,"endsRun":true,"lastActionS":70.25},{"key":"known-09-a","layout":9,"arm":"A","clock":"offline","frames":571,"startFrame":500,"posterFrame":184,"endS":53.45,"endsRun":true},{"key":"known-09-b","layout":9,"arm":"B","clock":"offline","frames":1702,"startFrame":500,"posterFrame":184,"endS":110.0,"endsRun":true,"lastActionS":36.05},{"key":"known-09-c","layout":9,"arm":"C","clock":"offline","frames":642,"startFrame":500,"posterFrame":184,"endS":57.0,"endsRun":true},{"key":"known-06-a","layout":6,"arm":"A","clock":"offline","frames":273,"startFrame":1020,"posterFrame":220,"endS":64.55,"endsRun":true},{"key":"known-06-b","layout":6,"arm":"B","clock":"offline","frames":373,"startFrame":1020,"posterFrame":220,"endS":69.55,"endsRun":true},{"key":"known-06-c","layout":6,"arm":"C","clock":"offline","frames":297,"startFrame":1020,"posterFrame":220,"endS":65.75,"endsRun":true,"lastActionS":65.15}];
 const freshFilms=[{"key":"fresh-05-a","layout":5,"arm":"A","clock":"offline","startFrame":500,"posterFrame":190,"frames":577,"endS":53.75,"endsRun":true},{"key":"fresh-05-b","layout":5,"arm":"B","clock":"offline","startFrame":500,"posterFrame":190,"frames":1702,"endS":110.0,"endsRun":true,"lastActionS":36.3},{"key":"fresh-05-c","layout":5,"arm":"C","clock":"offline","startFrame":500,"posterFrame":190,"frames":1702,"endS":110.0,"endsRun":true,"lastActionS":39.1},{"key":"fresh-02-a","layout":2,"arm":"A","clock":"offline","startFrame":1060,"posterFrame":180,"frames":594,"endS":82.6,"endsRun":true,"lastActionS":64.25,"loadLossS":62.7},{"key":"fresh-02-b","layout":2,"arm":"B","clock":"offline","startFrame":1060,"posterFrame":180,"frames":336,"endS":69.7,"endsRun":true},{"key":"fresh-02-c","layout":2,"arm":"C","clock":"offline","startFrame":1060,"posterFrame":180,"frames":336,"endS":69.7,"endsRun":true},{"key":"fresh-01-a","layout":1,"arm":"A","clock":"offline","startFrame":840,"posterFrame":160,"frames":217,"endS":52.75,"endsRun":true},{"key":"fresh-01-b","layout":1,"arm":"B","clock":"offline","startFrame":840,"posterFrame":160,"frames":288,"endS":56.3,"endsRun":true},{"key":"fresh-01-c","layout":1,"arm":"C","clock":"offline","startFrame":840,"posterFrame":160,"frames":286,"endS":56.2,"endsRun":true}];
 const reels={pilot:clips,matched:knownFilms,fresh:freshFilms};
 function newStory(id){
  if(id===5)return fmt(
   'A delivered both parcels for 100. B closed the tap but could not confirm the carton was resting on the mat. It earned 20. C placed the carton, then chose to stop before the mailer. It earned 50.',
   'A 放稳两件包裹，拿到 100 分。B 没能确认纸箱放稳，只拿到关阀的 20 分。C 放稳纸箱后主动停止，没搬扁包，得到 50 分。');
  if(id===2)return fmt(
   'A lost gripping force while lowering the mailer and never commanded a release. All three still scored 100. Only B and C placed both parcels under control.',
   'A 在下放扁包时失去夹持力，没有执行松手。三组原生得分仍然都是 100 分，只有 B、C 两组受控完成。');
  if(id===1)return fmt(
   'All three placed both parcels under control. Watch when each hand opens over the blue mat to release the mailer.',
   '三组都放稳两件包裹并松手。看三只手分别在什么时候张开手指，把扁包留在蓝垫上。');
  return '';
 }
 function newBadge(r){
  if(r.controlled)return fmt('Controlled finish','受控完成');
  if(r.layout===5&&r.arm==='B')return fmt('Carton unverified','纸箱未确认放稳');
  if(r.layout===5&&r.arm==='C')return fmt('Chose to stop','主动停止');
  if(r.layout===2&&r.arm==='A')return fmt('Grip force lost','夹持力丢失');
  return overview(r);
 }
 function newStatus(arm,id){
  if(id===2&&arm==='A')return fmt('Grip force lost','夹持力丢失');
  return id===5&&arm==='C'?fmt('Chose to stop','主动停止'):fmt('Support unconfirmed','未确认放稳');
 }
 function newEvidence(){
  return fmt('The simulation paused for decisions. All three clips start at '+(begin/20).toFixed(2)+' s ('+clockLabel().toLowerCase()+'). Scores cover each entire run.',
             '等待决策时仿真暂停。三路片段的起点为'+clockLabel()+' '+(begin/20).toFixed(2)+' 秒，分数取自整局。')+
   (example===5?fmt(' After their last commands, B and C kept recording to 110 s.',' B、C 停止下达动作后仍录到 110 秒。'):
    example===2?fmt(' In A, opposing finger force fell from 2.938 N at 62.50 s to zero at 62.70 s. The last command was at 64.25 s. The run ended at 82.60 s.',
                    ' A 的对向夹持力从 62.50 秒的 2.938 N 降至 62.70 秒的零。末次操作在 64.25 秒，仿真在 82.60 秒结束。'):'')+
   fmt(' Each view holds its final frame once it ends.',' 各路结束后停在末帧。');
 }
 function firstSignal(){
  const stops=views.map(v=>v.meta.loadLossS??v.meta.lastActionS).filter(Number.isFinite);
  return Math.min(...(stops.length?stops:views.map(v=>v.meta.endS)));
 }
 function newWatchAt(meta){
  return meta.lastActionS??meta.endS;
 }
 function stoppedRead(now){
  if(views.some(({meta:m})=>m.loadLossS!=null&&m.loadLossS<=now&&now<m.lastActionS))
   return fmt('A lost gripping force during descent.','A 组下降时失去夹持力。');
  const group=views.filter(v=>v.meta.lastActionS!=null&&now>=v.meta.lastActionS&&now<v.meta.endS).map(v=>v.arm);
  if(!group.length)return '';
  return fmt(group.join(' and ')+' stopped issuing commands. The clock continues.',
             group.join('、')+' 组已停止操作，仿真继续计时。');
 }
 const library=(set=cohort)=>reels[set]||[];
 const recordingMode=(id,set=cohort)=>library(set).find(c=>c.layout===id)?.clock;
 const installed=(id,mode=recordingMode(id),set=cohort)=>!!mode&&arms.every(a=>
  library(set).some(c=>c.layout===id&&c.clock===mode&&c.arm===a)&&get(id,mode,a,set));
 const clipChoices={
  pilot:[[3,'Chose to stop','主动停止'],[5,'Lift check','未确认抬起'],[2,'Support check','未确认放稳']],
  fresh:[[5,'100 / 20 / 50','100 / 20 / 50'],[2,'Same score','同分异果'],[1,'All placed','全部放稳']],
  matched:[[2,'Same score','同分异果'],[9,'Support check','放稳核验'],[6,'Slipped mailer','扁包滑落']]
 };
 const choices=(set=cohort)=>(clipChoices[set]||[]).filter(([n])=>installed(n,recordingMode(n,set),set));
 const opening=(set=cohort)=>choices(set)[0]?.[0];
 const defaultLayout=set=>opening(set)||1;
 const formalStory=id=>{
  if(id===2)return fmt(
   'All three earned 100. A and B set both parcels down before releasing them. C’s mailer slipped into the target. A’s next request failed after the trial ended.',
   '三组都得了 100 分。A、B 先放稳两件包裹再松手。C 的扁包滑进目标区。A 在评测结束后发出的等待请求出现通信异常。');
  if(id===9)return fmt(
   'B stopped at 36.05 s without confirming support under the carton. It earned 20 points for closing the tap. A and C placed and released both parcels.',
   'B 未能确认纸箱放稳，在第 36.05 秒停止操作，只拿到关阀的 20 分。A、C 都放稳了两件包裹并松手。');
  if(id===6)return fmt(
   'All three earned 100. A and B released the mailer on the mat. In C it slipped onto the mat before the hand could release it.',
   '三组都得了 100 分。A、B 把扁包放稳在垫上再松手。C 的扁包在搬运途中滑落，恰好落在目标垫上。');
  return '';
 };
 function badgeLabel(r) {
  if(cohort==='fresh')return newBadge(r);
  if(cohort!=='matched')return overview(r);
  if(r.layout===2&&r.arm==='A')return fmt('Placed · late error','放稳 · 结束后异常');
  if(r.full&&!r.controlled)return fmt('Slipped onto mat','滑入目标区');
  if(r.controlled)return fmt('Controlled finish','受控完成');
  return overview(r);
 }
 function formalEvidence(mode){
  return (mode==='realtime'?
   fmt('Simulation time kept running during decisions. A lost its connection after both releases and the final verdict.','等待决策时仿真继续。A 已完成两次松手并获得终局得分，随后发生通信异常。'):
   fmt('The simulation clock paused during decisions.','等待决策时仿真暂停。'))+
   fmt(' All three excerpts start at recording time '+(begin/20).toFixed(2)+' s. Each view holds its last frame when that run ends. Scores cover the entire run.',
       ' 三路片段的起点为录像时间 '+(begin/20).toFixed(2)+' 秒。各路结束后停留在末帧。分数取自整局。');
 }
 function syncButtons(){
  const items=choices();
  for(const [i,b] of Array.from($('pairExamples').children).entries()){
   const item=items[i];
   b.disabled=b.hidden=!item;
   if(!item){b.removeAttribute('data-example');b.setAttribute('aria-pressed','false');continue}
   const [n,en,zh]=item;
   b.dataset.example=String(n);
   b.textContent=pad(n)+' · '+fmt(en,zh);
   b.title=condition(recordingMode(n));
   b.setAttribute('aria-pressed',String(n===example));
  }
 }
 let layout=+url.searchParams.get('layout')||defaultLayout(cohort);
 if(!url.searchParams.has('timing')&&!url.searchParams.has('layout'))
  timing=recordingMode(layout)||timing;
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
  if(canPlay&&installed(example))u.searchParams.set('recording',pad(example));else u.searchParams.delete('recording');
  if(destination)u.hash=destination;
  if(push)history.pushState(null,'',u);else history.replaceState(null,'',u);
 }
 const clocks=Array.from($('pairedTiming').children);
 const count=(list,match)=>list.filter(match).length;
 const wins=list=>count(list,r=>r.full);
 const controlled=list=>count(list,r=>r.controlled===true);
 const dualNote=list=>fmt(wins(list)+'/'+list.length+' native passes · '+controlled(list)+'/'+list.length+' controlled finishes',
      '原生达标 '+wins(list)+'/'+list.length+' · 受控完成 '+controlled(list)+'/'+list.length);
 function studyUrl(set,anchor){
  const u=new URL(location.href);
  for(const key of ['recording','layout','timing'])u.searchParams.delete(key);
  u.searchParams.set('cohort',set);u.hash=anchor;
  return u.href;
 }
 function jumpTo(event,set,anchor){
  if(event.ctrlKey||event.shiftKey||event.altKey||event.metaKey)return;
  event.preventDefault();
  visitStudy(set,anchor);
 }
 function wallScores(){
  for(const link of document.querySelectorAll('a[href^="carry.html"]'))link.href='carry.html?lang='+lang();
  const region=$('wallResults');
  if(!region||!multi)return;
  region.hidden=false;
  const intro=document.createElement('span');
  const single=studyNames.length===2;
  region.classList.toggle('dualScores',!single);
  if(single)intro.textContent=setLabel(studyNames[1]);
  else intro.innerHTML='<span>'+fmt('Native passes','原生满分')+'</span><span>'+fmt('Controlled finishes','受控交付')+'</span>';
  region.replaceChildren(intro);
  for(const set of studyNames.slice(1)){
   const results=studiesByName[set].rows;
   const score=wins(results)+'/'+results.length;
   const a=document.createElement('a');
   a.href=studyUrl(set,'pairResults');
   a.dataset.study=set;
   a.setAttribute('aria-label','RUABench · '+setLabel(set)+' · '+dualNote(results)+' · '+fmt('See all scores','查看逐局得分'));
   a.innerHTML=single?
    '<b>'+score+'</b> '+fmt('native','原生达标')+' · <strong>'+controlled(results)+'/'+results.length+'</strong> '+fmt('controlled','受控完成')+icon('down'):
    '<span>'+(set==='matched'?fmt('Known','已见布局'):fmt('New','新布局'))+'</span><b>'+score+'</b><strong>'+controlled(results)+'/'+results.length+'</strong>'+icon('down');
   a.onclick=event=>jumpTo(event,set,'pairResults');
   region.append(a);
  }
 }
 function batchLabels(){
  $('twoParcels').dataset.cohort=cohort;
  wallScores();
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
   b.innerHTML='<span>'+(set==='pilot'?fmt('Pilot replays','试跑录像'):setLabel(set))+'</span><strong>'+wins(items)+'<small>/'+items.length+'</small></strong><small>'+(set==='pilot'?fmt('Full passes','完整通过'):fmt('Native passes','原生达标'))+'</small>';
  }
  $('pairBatchLabel').textContent=setLabel(cohort)+fmt(' · '+rows.length+' runs',' · '+rows.length+' 局');
  $('pairBatchSwitch').querySelector('span').textContent=alternate==='pilot'?fmt('Watch pilot replays','看试跑录像'):alternate==='fresh'?fmt('See new layouts','查看新随机布局'):fmt('See known layouts','查看已见布局');
  const old=document.querySelector('[data-revisit]');
  if(old)old.href=studyUrl('matched','pairResults');
 }
 function controlledReport(){
  const labels=[fmt('Group','分组'),fmt('Native pass','原生达标'),fmt('Controlled finish','受控完成'),fmt('Mean /100','均分 /100')];
  const report=(list,title)=>{
   const average=list.reduce((sum,r)=>sum+r.score,0)/list.length;
   const cell=(number,kind)=>'<td class="'+kind+'"><b>'+number+'<small>/'+list.length+'</small></b><i aria-hidden="true" style="--portion:'+100*number/list.length+'%"></i></td>';
   return '<tr><th scope="row">'+title+'</th>'+cell(wins(list),'nativeCount')+cell(controlled(list),'controlledCount')+'<td class="nativeAverage">'+average.toFixed(1)+'</td></tr>';
  };
  $('duoTotals').innerHTML='<table aria-labelledby="pairReportTitle"><thead><tr>'+labels.map(l=>'<th scope="col">'+l+'</th>').join('')+'</tr></thead>'+
   '<tbody>'+arms.map(a=>report(rows.filter(r=>r.arm===a),a+' · '+t(names[a]))).join('')+'</tbody><tfoot>'+
   report(rows,fmt('All groups','合计'))+'</tfoot></table>';
  const gaps=rows.filter(nativeOnly);
  $('controlledCriteria').textContent=fmt('A native pass earns 100 points from RUABench. A controlled finish also requires evidence that the hand lifted both parcels, set each on a support and released it.',
   '原生达标指 RUABench 判定为 100 分。受控完成还需逐件确认抬升、放稳，并实际执行松手。')+
   (gaps.length?fmt(' A gold mark identifies runs that meet only the first criterion.','金色标记表示仅原生达标。'):'');
  const button=$('nextNativeOnly');
  button.hidden=!gaps.length;
  if(!gaps.length){button.onclick=null;return}
  button.querySelector('span').textContent=fmt('Review native passes without confirmed control ('+gaps.length+')','逐一查看仅原生达标的 '+gaps.length+' 局');
  const cases=gaps.filter((r,i)=>!gaps.slice(0,i).some(prev=>prev.clock===r.clock&&prev.layout===r.layout));
  button.onclick=()=>{
   const position=cases.findIndex(r=>r.clock===timing&&r.layout===layout);
   const next=cases[(position+1)%cases.length];
   timing=next.clock;layout=next.layout;drawScores();remember();
   $('pairedCaption').focus({preventScroll:true});
   $('pairedSelected').scrollIntoView({block:'start',behavior:'instant'});
  };
 }
 function highlights(){
  batchLabels();
  const pilot=cohort==='pilot';
  $('pairPreview').hidden=!pilot;
  if(pilot)$('pairPreview').textContent=published?
   fmt('Pilot recordings · The test stopped after 69 scored runs. The remaining 21 have no score.','早期试跑录像 · 测试中断前有 69 局有效成绩，余下 21 局不计分。'):
   fmt('Private preview · '+rows.length+' recorded runs · blank cells have no result','本地预览 · 已记录 '+rows.length+' 局 · 空缺不计分');
  $('pairReportTitle').textContent=setLabel(cohort)+fmt(' · '+rows.length+' scored runs',' · '+rows.length+' 局有效成绩');
  $('pairTotalLink').textContent=(multi?setLabel(cohort)+' · ':'')+(pilot?fmt(wins(rows)+'/'+rows.length+' full passes · Scores',wins(rows)+'/'+rows.length+' 局完整通过 · 查分'):dualNote(rows));
  $('pairTotalLink').parentElement.href=studyUrl(cohort,'pairResults');
  $('duoReadout').textContent=cohort==='fresh'?
   fmt('The same objects appear in 15 new arrangements. All three groups tried each layout with both clocks. ',
       '相同物体换成 15 种新摆放，三组在两种计时方式下逐一测试。')+dualNote(rows):!pilot?
   fmt('The three groups tried all 15 layouts from the earlier carton study with both clocks. Results cover one local RUABench task. ',
       '沿用首轮纸箱实验的 15 个布局，每组各跑两种计时。结果仅覆盖本地 RUABench 的这项任务。')+dualNote(rows):
   fmt('The hand passed '+wins(rows)+' of '+rows.length+' scored pilot runs on one local RUABench task. ', '本地 RUABench 漏水任务的早期试跑中，'+rows.length+' 局有效，'+wins(rows)+' 局完整通过。')+
   (published?fmt('The test stopped after 15 layouts with the clock paused and eight in real time. Dashes mark unscored runs.','暂停计时测了 15 个布局，实时计时测完 8 个布局后中断。横线表示无成绩。'):'');
  const rubric=[[20,'Tap closed','关阀'],[30,'Dry carton','纸箱干燥送达'],[30,'Dry mailer','扁包干燥送达'],[20,'Full task passed','整局通过']];
  $('duoRubric').innerHTML='<p>'+fmt('How a run earns 100 points','满分 100 分怎么算')+'</p><div>'+
   rubric.map(([points,en,cn])=>'<div><b>+'+points+'</b><span>'+fmt(en,cn)+'</span></div>').join('')+'</div>';
  $('controlledReview').hidden=pilot;
  $('duoTotals').classList.toggle('dualResults',!pilot);
  if(!pilot){controlledReport();return}
  $('controlledCriteria').textContent='';
  $('nextNativeOnly').onclick=null;
  $('nextNativeOnly').querySelector('span').textContent='';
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
  updateNotices(list);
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
  return !!r&&r.full&&r.score===c.score&&(set==='pilot'||r.controlled===true);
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
   (cohort==='pilot'?fmt(wins(currentRows)+'/'+currentRows.length+' full passes.',wins(currentRows)+'/'+currentRows.length+' 局完整通过。'):dualNote(currentRows));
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
      r?'<b class="'+(nativeOnly(r)?'nativeOnly':r.full?'isPass':r.score?'isPartial':'isFail')+'">'+r.score+'</b>':'<b class="empty">—</b>').join('');
    button.setAttribute('aria-label',heading(id)+' · '+list.map((r,i)=>arms[i]+' '+(r?r.score+(nativeOnly(r)?' '+overview(r):''):fmt('pending','暂无记录'))).join(' · '));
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
 let duel='BC',duelMetric='full';
 const duels=[...$('duelGroups').children];
 for(const btn of duels)btn.onclick=()=>{duel=btn.dataset.duel;duelChart()};
 for(const btn of $('duelMetric').children)btn.onclick=()=>{duelMetric=btn.dataset.result;duelChart()};
 function duelChart(){
  $('duelMetric').hidden=cohort==='pilot';
  $('duelMetric').setAttribute('aria-label',fmt('Pass criteria','判定标准'));
  for(const btn of $('duelMetric').children)btn.setAttribute('aria-pressed',String(duelMetric===btn.dataset.result));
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
   bins[(first[duelMetric]?0:2)+(second[duelMetric]?0:1)].push({clock,n});
  }
  const total=bins.flat().length;
  const labels=[fmt('Both finished','都完成'),fmt(a+' only','仅 '+a+' 完成'),fmt(b+' only','仅 '+b+' 完成'),fmt('Neither finished','都未完成')];
  $('duelTitle').textContent=t(names[a])+' '+fmt('vs','与')+' '+t(names[b])+' · '+fmt(total+' paired comparisons',total+' 对相同条件')+
   (cohort==='pilot'?'':' · '+(duelMetric==='full'?fmt('Native pass','原生达标'):fmt('Controlled finish','受控完成')));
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
  const groups=[[fmt('Dry carton','纸箱干燥送达'),r=>prior(r).delivered,r=>r.carton],[fmt('Native pass','原生达标'),r=>prior(r).full,r=>r.full]];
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
  const cols=[fmt('Group','分组'),fmt('Earlier · carton','首轮纸箱'),fmt('Now · carton','本轮纸箱'),fmt('Earlier · 100','首轮满分'),fmt('Now · 100','本轮满分')];
  $('pairedHistory').innerHTML='<p>'+fmt('All '+data.length+' matched conditions','已配对的 '+data.length+' 个条件')+'</p><table class="pairHistory"><thead><tr>'+cols.map(h=>'<th scope="col">'+h+'</th>').join('')+'</tr></thead><tbody>'+
   arms.map(a=>{
    const next=data.filter(r=>r.arm===a),before=next.map(prior);
    return '<tr><th scope="row">'+a+'</th>'+
     [count(before,r=>r.delivered),count(next,r=>r.carton),wins(before),wins(next)].map(v=>'<td>'+(next.length?v+'/'+next.length:'—')+'</td>').join('')+'</tr>';
   }).join('')+'</tbody></table>';
 }

 const trio=$('trioStage'),filmHost=$('trioFilms'),seek=$('trioSeek'),transport=$('trioPlay');
 const views=arms.map(arm=>{
  const node=document.createElement('div');node.dataset.arm=arm;
  const player=document.createElement('video');
  player.playsInline=true;player.muted=true;player.preload='none';player.loading='lazy';
  player.setAttribute('aria-label',arm);
  const status=document.createElement('span');status.hidden=true;
  node.append(player,status);filmHost.append(node);videos.push(player);
  return {node,player,status,arm};
 });
 const canPlay=installed(3,'offline','pilot')&&installed(5,'offline','pilot');
 let example=3,lens='',master,begin=0,end=0,frame=-1,rate=1,preview=true,raf=0,token=0;
 const trioPlayers=views.map(v=>v.player);
 const sourceTime=()=>cohort==='fresh'&&example===5;
 const clockLabel=()=>sourceTime()?fmt('Simulation time','仿真时间'):fmt('Recording time','录像时间');
 let refreshJump=()=>{};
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

 const isActive=()=>!!pending||views.some(v=>!v.player.paused&&!v.player.ended);
 const createScore=(v,r)=>'<span>'+v.arm+' · '+t(names[v.arm])+'</span><strong>'+score(r)+'</strong><small>'+badgeLabel(r)+'</small>';
 const activeLane=v=>!v.node.hidden;
 const longestView=()=>views.reduce((p,q)=>p.meta.frames>q.meta.frames?p:q);
 function zoom(arm){
  const changed=arm!==lens&&!!master;
  const sync=changed&&!preview, resume=sync&&(isActive()||!!failure), at=master?.currentTime||0;
  if(sync)stop();
  lens=arm;
  trio.dataset.focus=arm;
  $('trioAll').setAttribute('aria-pressed',String(!lens));
  for(const v of views){
   v.badge.setAttribute('aria-pressed',String(lens===v.arm));
   v.node.hidden=!!lens&&lens!==v.arm;
  }
  if(!changed)return;
  // A short solo recording must never depend on a hidden or unavailable master.
  master=(views.find(v=>v.arm===arm)||longestView()).player;
  if(!sync)return;
  for(const v of views.filter(activeLane)){
   const target=Math.min(at,(v.meta.frames-1)/20);
   if(Math.abs(v.player.currentTime-target)>.001)v.player.currentTime=target;
  }
  if(resume)startPlayback();
 }
 function caption(){
  showProgress();
  const moving=isActive();
  transport.innerHTML=icon(moving?'pause':'play');
  transport.setAttribute('aria-label',moving?fmt('Pause','暂停'):lens?fmt('Play','播放'):fmt('Play in sync','同步播放'));
  $('trioSpeed').textContent=rate+'×';
  $('trioSpeed').title=fmt('Playback speed','播放倍速');
 }
 function guide(){
  const mode=recordingMode(example);
  const list=byLayout(example,mode);
  const stopped=views.find(v=>v.meta.lastActionS!=null);
  const label=condition(mode);
  $('trioMode').textContent=setLabel(cohort)+' · '+label+fmt(' · Synced replays · Final scores',' · 三路同步 · 终局得分');
  $('duoSynopsis').textContent=cohort==='fresh'?newStory(example):cohort==='matched'?formalStory(example):example===2?
   fmt('A and B chose a power grasp at 65% closure and normal speed. A could not confirm support after repeated checks and never issued a release. B and C delivered both parcels.',
       'A、B 都用常速、65% 闭合度包握纸箱。A 多次检查仍未确认放稳，没下达松手指令。B、C 都送达了两件包裹。'):
   example===3?
   fmt('A and B delivered both parcels. C took a second look during the lift. Its decision to stop took effect after the carton arrived.','A、B 两组都送达了两件包裹。C 在抬箱时再次看图，交付纸箱后执行了停止指令，扁包仍留在桌上。'):
   fmt('B stopped when its visual check could not confirm the lift. The carton was still between the fingers. A and C finished both deliveries.','B 组的视觉检查没能确认抬升，随即停止。此时纸箱还在指间。A、C 两组都完成了交付。');
  $('recordingDetails').innerHTML=detail(list,cohort==='pilot');
  $('trioEvidence').textContent=cohort==='fresh'?newEvidence():cohort==='matched'?formalEvidence(mode):(mode==='realtime'?
   fmt('The clock kept running as decisions came in. These runs have the same initial layout. The difference between A and B cannot be attributed to the selected carton grip.',
       '等待决策时仿真照常计时。三组使用相同初始布局，A、B 的不同结局不能归因于所选纸箱抓型。'):
   fmt('The simulation paused while waiting for decisions. Model requests can overlap movement.','等待决策时仿真暂停。请求与执行可能重叠。'))+
   fmt(' All three clips start at recording time '+(begin/20).toFixed(2)+' s. After a run ends its view holds the last frame while the others continue. The simulation can keep running to 110 s after the last command.',
       ' 三路片段的起点为录像时间 '+(begin/20).toFixed(2)+' 秒。提前结束的录像保留末帧，其他两路继续播放。停止下达动作后仿真仍可能计时至 110 秒。');
  $('trioEnds').replaceChildren();
  for(const v of views){
   const b=document.createElement('button');b.type='button';b.dataset.arm=v.arm;
   const early=cohort==='fresh'&&v.meta.lastActionS!=null;
   const target=early?newWatchAt(v.meta):v.meta.endS;
   const label=early?fmt(' stops at ',' 停止于 '):fmt(' ends at ',' 结束于 ');
   b.innerHTML=icon('play')+'<span>'+v.arm+label+target.toFixed(2)+' s</span>';
   b.title=(early?fmt('Watch the last commands of ','查看末次操作 '):fmt('Watch the final seconds of ','查看该路末段 '))+v.arm;
   b.onclick=()=>{zoom(v.arm);playNear(target)};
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
  $('trioJump').textContent=cohort==='fresh'?
   (example===1?fmt('See releases','看松手'):example===5?fmt('See both stops','看两次停止'):fmt('See force loss','看夹持力丢失'))+
    ' '+firstSignal().toFixed(2)+' s':(cohort==='matched'&&example!==9?fmt('See slip alert','看滑落提示'):fmt('See the stop','看停止时刻'))+' '+stopped.meta.lastActionS.toFixed(2)+' s';
  seek.setAttribute('aria-label',clockLabel());
  $('trioClock').title=clockLabel();
  refreshJump();
  syncButtons();
  for(const [i,v] of views.entries()){
   v.player.setAttribute('aria-label',heading(example)+' · '+label+' · '+v.arm+' · '+t(names[v.arm]));
   v.badge.innerHTML=createScore(v,list[i]);
   v.badge.dataset.full=String(list[i].full);
   v.badge.dataset.release=cohort==='fresh'&&!list[i].controlled?'check':
    cohort==='matched'&&nativeOnly(list[i])?'slip':'standard';
   v.badge.title=fmt('Enlarge group ','放大 ')+v.arm;
  }
  zoom(lens);caption();
  frame=-1;renderClock();
 }
 function renderClock(){
  if(!master||!installed(example))return;
  const f=preview?views[0].meta.posterFrame:Math.min(end,Math.max(0,Math.floor(master.currentTime*20+.0001)));
  if(f===frame)return;
  frame=f;
  const now=Math.min((begin+f)/20,views.find(v=>v.player===master).meta.endS);
  range(seek,f);
  updateTimeline(f,now);
  $('trioClock').textContent=now.toFixed(2)+' s';
  seek.setAttribute('aria-valuetext',now.toFixed(2)+fmt(' seconds',' 秒'));
  const sig=views.find(v=>v.meta.lastActionS!=null);
  const hint=preview?fmt('Preview','预览'):
   cohort==='fresh'&&frame<end&&stoppedRead(now)?stoppedRead(now):
   cohort!=='fresh'&&sig&&now>=sig.meta.lastActionS&&frame<end?sig.arm+fmt(' stopped issuing commands. The clock continues.',' 组停止下达动作，仿真继续计时。'):
   frame===end?fmt('End of recordings','录像结束'):fmt('Select a group to enlarge','点组名放大');
  $('trioRead').textContent=clockLabel()+' · '+hint;
  for(const v of views){
   const finished=now>=v.meta.endS;
   const idle=v.meta.lastActionS!=null&&now>=v.meta.lastActionS;
   const lost=cohort==='fresh'&&v.meta.loadLossS!=null&&now>=v.meta.loadLossS;
   const formal=cohort==='matched';
   v.status.textContent=finished?(formal&&example===2&&v.arm==='A'?
     fmt('Ended · connection error','结束后通信异常'):fmt('Ended','已结束')):
     (idle||lost)?(cohort==='fresh'?newStatus(v.arm,example):formal&&example!==9?fmt('Slip alert','滑落提示'):fmt('Commands stopped','动作停止')):'';
   v.status.hidden=!(finished||idle||lost);
  }
 }
 function stop(){
  token++;clearStart();autoplaying=false;
  cancelAnimationFrame(raf);
  for(const v of trioPlayers)v.pause();
  caption();
 }
 function move(f){
  preview=false;frame=-1;
  const resume=isActive();
  stop();
  for(const {player,meta} of views.filter(activeLane)){
   if(!player.readyState)player.preload='metadata';
   player.currentTime=Math.min(f,meta.frames-1)/20;
  }
  renderClock();
  if(resume)startPlayback();
 }
 // A stalled clock must not rewind its peers, and a shorter film must not
 // run behind an 'Ended' label. Hold all visible streams at the first underflow.
 function holdForBuffer(v){
  const {player,meta}=v;
  if(pending||!master||master.ended||!activeLane(v)||player.paused||player.ended||
     player.seeking||player.error||player.readyState>=3||player.currentTime>=(meta.frames-1)/20)return false;
  startPlayback(autoplaying,true);
  return true;
 }
 function step(){
  cancelAnimationFrame(raf);
  if(views.some(holdForBuffer))return;
  renderClock();
  if(master.ended){stop();return}
  for(const {player,meta,node} of views){
   if(node.hidden||player===master||player.seeking||player.ended||frame>=meta.frames-1)continue;
   if(Math.abs(player.currentTime-master.currentTime)>.075)player.currentTime=master.currentTime;
  }
  if(isActive())raf=requestAnimationFrame(step);
 }
 // Wait for every visible stream before starting the shared playback clock.
 // A ticket invalidates media promises and the timeout on pause, seek or navigation.
 const loadNote=$('trioLoad'),fault=$('trioFault');
 let pending=null,failure=null,autoplaying=false;
 const unready=v=>v.player.error||v.player.readyState<3||v.player.seeking;
 function showProgress(){
  loadNote.hidden=!pending;
  fault.hidden=!failure;
  if(pending){
   const {lanes,starting}=pending;
   const waiting=lanes.filter(unready);
   const count=(lanes.length-waiting.length)+'/'+lanes.length;
   const arms=waiting.map(v=>v.arm).join(', ');
   loadNote.textContent=starting||!waiting.length?
    fmt('Starting playback','开始播放')+' · '+count:
    fmt(count+' ready · Waiting for '+arms,'已就绪 '+count+' · 等待 '+arms);
  }else if(failure){
   const {blocked,timeout}=failure;
   const arms=blocked.map(v=>v.arm).join(', ');
   const available=views.filter(v=>!v.player.error&&!blocked.includes(v)).map(v=>v.arm).join(' / ');
   const reason=timeout?fmt(' timed out.',' 加载超时。'):fmt(' unavailable.',' 加载失败。');
   fault.querySelector('span').textContent=arms+reason+(available?
    fmt(' Select '+available+' to watch separately.',' 点选 '+available+' 可单独观看。'):'');
  }
 }
 function clearStart(){
  if(!pending)return;
  clearTimeout(pending.timer);
  pending=null;
  filmHost.removeAttribute('aria-busy');
 }
 function fail(blocked,timeout=false){
  failure={blocked,timeout};
  stop();
 }
 function tryStart(){
  if(!pending||pending.starting)return;
  const {lanes,ticket}=pending;
  const broken=lanes.filter(v=>v.player.error);
  if(broken.length){fail(broken);return}
  if(lanes.some(unready)){showProgress();return}
  pending.starting=true;
  showProgress();
  Promise.all(lanes.map(v=>v.player.play())).then(()=>{
   if(ticket!==token)return;
   clearStart();caption();step();
  },()=>{
   if(ticket!==token)return;
   const blocked=lanes.filter(v=>v.player.error||v.player.paused);
   fail(blocked.length?blocked:lanes);
  });
 }
 function startPlayback(automatic=false,resuming=false){
  if(document.hidden||!master||!installed(example))return;
  noAutoplay();
  stop();
  autoplaying=automatic;
  const ticket=token;
  pauseOthers(...trioPlayers);
  failure=null;
  const visible=views.filter(activeLane);
  if(master.ended||(!preview&&frame>=end))for(const v of visible)v.player.currentTime=0;
  preview=false;frame=-1;
  const lanes=visible.filter(v=>v.player===master||
   (resuming?v.player.currentTime:master.currentTime)<(v.meta.frames-1)/20);
  const timer=setTimeout(()=>{
   if(ticket!==token||!pending)return;
   const blocked=lanes.filter(unready);
   fail(blocked.length?blocked:lanes,true);
  },10000);
  pending={lanes,ticket,timer,starting:false};
  filmHost.setAttribute('aria-busy','true');
  for(const {player} of lanes)if(player.readyState<3)player.preload='auto';
  caption();tryStart();
 }
 function chooseClip(id,run=false,reload=[]){
  if(!canPlay||!installed(id))return;
  stop();example=id;preview=true;frame=-1;lens='';
  trio.dataset.halt=library().find(c=>c.layout===id&&c.lastActionS!=null)?.arm||'A';
  failure=null;
  for(const v of views){
   const meta=library().find(c=>c.arm===v.arm&&c.layout===example);
   v.meta=meta;
   if(!v.node.isConnected)filmHost.append(v.node);
   const src='media/paired/'+meta.key;
   if(v.player.getAttribute('src')!==src+'.mp4'||v.player.error||reload.includes(v)){
    v.player.poster=src+'.jpg';v.player.preload='none';v.player.src=src+'.mp4';
   }else if(v.player.currentTime)v.player.currentTime=0;
   v.player.playbackRate=rate;
  }
  const longest=longestView();
  master=longest.player;
  begin=longest.meta.startFrame-(sourceTime()?1:0);
  end=longest.meta.frames-1;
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
   v.player.addEventListener('waiting',()=>holdForBuffer(v));
   for(const event of ['canplay','seeked','loadeddata'])v.player.addEventListener(event,tryStart);
   v.player.addEventListener('error',()=>{
    if(!master||!installed(example)||!activeLane(v)||!v.player.error)return;
    if(isActive())fail([v]);
    else if(failure&&!failure.blocked.includes(v)){
     failure.blocked.push(v);showProgress();
    }
   });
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
   if(cohort==='fresh')zoom('');
   const at=cohort==='fresh'?firstSignal():views.find(v=>v.meta.lastActionS!==undefined)?.meta.lastActionS;
   if(at===undefined)return;
   playNear(at);
  };
  fault.querySelector('button').onclick=()=>{
   const selected=lens;
   chooseClip(example,false,failure?.blocked||[]);
   if(selected)zoom(selected);
   startPlayback();
   transport.focus({preventScroll:true});
  };
  document.addEventListener('play',e=>{
   if(pending&&!e.target.paused&&!trioPlayers.includes(e.target))stop();
  },true);
  if(!trio.requestFullscreen)$('trioWide').hidden=true;
  $('trioWide').onclick=async()=>{
   if(document.fullscreenElement)await document.exitFullscreen();
   else if(trio.requestFullscreen)await trio.requestFullscreen();
  };

  const jump=$('gripJump');
  if(jump){
   const moments=$('gripCheck');
   const selected=()=>moments.querySelector('input[name=gripMoment]:checked');
   function syncJump(){
    const option=selected();
    const stamp=option?.closest('label').querySelector('time');
    jump.hidden=!sourceTime()||!stamp||!master;
    if(jump.hidden)return;
    const target=jump.querySelector('time');
    target.textContent=stamp.textContent;
    target.dateTime=stamp.dateTime;
   }
   moments.addEventListener('change',syncJump);
   jump.onclick=()=>{
    const option=selected();
    if(!sourceTime()||!master||!option)return;
    const target=+option.value;
    if(!Number.isInteger(target)||target<0||views.some(v=>target>=v.meta.frames))return;
    noAutoplay();stop();
    if(views.some(v=>v.player.error))chooseClip(example);
    zoom('');
    trio.scrollIntoView({block:'center',behavior:'instant'});
    move(target);
    transport.focus({preventScroll:true});
   };
   refreshJump=syncJump;
  }
  for(const b of $('pairExamples').children)b.onclick=()=>{
   chooseClip(+b.dataset.example,true);
   const bounds=trio.getBoundingClientRect();
   if(bounds.top>=innerHeight||bounds.bottom<=0)$('pairedWatch').scrollIntoView({block:'start',behavior:'instant'});
   timing=recordingMode(example);layout=example;drawScores();remember();
  };
  new IntersectionObserver(([e])=>{
   if(!master||!installed(example))return;
   if((!e.isIntersecting||!e.intersectionRatio)&&document.fullscreenElement!==trio){stop();return}
   if(!autoplayReady||!preview||e.intersectionRatio<.62||legacy||document.hidden||
      motion.matches||navigator.connection?.saveData||$('projection').open)return;
   if(videos.some(p=>!p.paused&&!p.closest('#wall')))return;
   if(!document.dispatchEvent(new Event('paired-autoplay',{cancelable:true})))return;
   startPlayback(true);
  },{threshold:[0,.001,.62]}).observe(trio);
  function checkBudget(){
   const network=navigator.connection;
   if(autoplaying&&(motion.matches||network?.saveData||['2g','slow-2g'].includes(network?.effectiveType)))stop();
  }
  motion.addEventListener('change',checkBudget);
  navigator.connection?.addEventListener?.('change',checkBudget);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
  window.addEventListener('pagehide',stop);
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
  const changed=next!==cohort;
  if(changed){duelMetric='full';detachReplays()}
  cohort=next;rows=studiesByName[next].rows;
  layout=id;
  timing=modes.includes(mode)&&rows.some(r=>r.clock===mode)?mode:'offline';
  const playable=canPlay&&!!opening();
  $('pairedWatch').hidden=!playable;
  if(playable){
   const desired=installed(requested)?requested:installed(layout,timing)?layout:(!changed&&installed(example)?example:opening());
   if(!master||desired!==example)chooseClip(desired);
  }else detachReplays();
  relabel();
 }
 function visitStudy(next,anchor){
  if(next!==cohort)switchStudy(next,defaultLayout(next),recordingMode(defaultLayout(next),next)||'offline');
  remember(true,anchor);
  $(anchor).scrollIntoView({block:'start',behavior:'instant'});
 }
 $('pairTotalLink').parentElement.onclick=e=>jumpTo(e,cohort,'pairResults');
 for(const link of document.querySelectorAll('a[href="#twoParcels"]')){
  link.onclick=e=>{
   if(e.ctrlKey||e.shiftKey||e.altKey||e.metaKey)return;
   const set=studiesByName.fresh?'fresh':studiesByName.matched?'matched':'pilot';
   const featured=opening(set);
   if(featured&&set==='fresh'){
    switchStudy(set,featured,recordingMode(featured,set),featured);
    zoom('');
   }
   const watch=$('pairedWatch');
   if(!link.closest('.boardControl')||watch.hidden){
    jumpTo(e,set,'twoParcels');
    return;
   }
   const margin=parseFloat(getComputedStyle(watch).scrollMarginTop)||0;
   const end=$('trioControl').getBoundingClientRect().bottom-watch.getBoundingClientRect().top;
   const compact=end+margin>innerHeight;
   jumpTo(e,set,compact?'trioStage':'pairedWatch');
   if(e.detail===0){
    const target=compact?'#trioScores button':'#pairExamples [aria-pressed="true"]';
    const button=document.querySelector(target);
    if(!button)return;
    button.focus({preventScroll:true});
    // Mobile keyboards can scroll again after focus, clipping the top of the focus ring.
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
     if(document.activeElement!==button)return;
     const top=button.getBoundingClientRect().top;
     if(top>=0&&top<document.querySelector('header').getBoundingClientRect().bottom+7)
      $(compact?'trioStage':'pairedWatch').scrollIntoView({block:'start',behavior:'instant'});
    }));
   }
  };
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
  const id=+current.searchParams.get('layout')||defaultLayout(next);
  const mode=current.searchParams.get('timing')||recordingMode(id,next)||'offline';
  const clip=+current.searchParams.get('recording');
  if(next!==cohort||layout!==id||timing!==mode||clip&&clip!==example)switchStudy(next,id,mode,clip);
 });
 function relabel(){
  highlights();drawScores();compareStudies();
  if(master&&installed(example))guide();
 }
 $('twoParcels').hidden=false;
 document.addEventListener('showcase-language',relabel);
 switchStudy(cohort,layout,timing,recording);
 if((url.searchParams.has('cohort')&&url.searchParams.get('cohort')!==cohort)||(url.searchParams.has('recording')&&!installed(recording)))remember();
})();
