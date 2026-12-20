(() => {
 // The downloadable results use this same order and vocabulary.
 const labels = {
  "objects": [
   ["Bowl","碗"],["Banana","香蕉"],["Glass cleaner","玻璃清洁剂瓶"],["Sponge","海绵"],["Power drill","电钻"],["Medium clamp","中号夹"],
   ["Cracker box","饼干盒"],["Pudding box","布丁盒"],["Orange","橙子"],["Mug","马克杯"],["Plane A","飞机A"],["Block E","积木E"],
   ["Mustard bottle","芥末酱瓶"],["Gelatin box","果冻盒"],["Lemon","柠檬"],["Softball","垒球"],["Foam brick","泡沫块"],["Pan lid","锅盖"],["Marker","记号笔"],["Nine-hole board","九孔板"]
  ],
  "grips": [
   ["Basic","基础"],["Firmer","加力"],["No feedback","无反馈"],["Feedback","有反馈"],["Feedback blocked","屏蔽反馈"],["Adjusted + firmer","调整抓姿加力"]
  ],
  "views": [
   ["1 s screening","1 秒初筛"],["50 s retest","50 秒复测"],["Five-finger feedback","五指反馈"],["Follow an instruction","按指令搬运"],["Firmer starts","加力起抓复测"]
  ],
  "sets": [["All 20","全部 20 件"],["6 difficult","难抓 6 件"],["6 familiar","熟悉 6 件"],["8 additional","新增 8 件"]],
  "stages": [["Lifted","抬起"],["Held 50 s","保持 50 秒"],["Carried","搬运"],["Placed","放稳"]]
 };
 const {screen,trials,tasks} = window.arcData ?? {};
 const views = [screen,trials,trials,tasks,window.arcData.warm].flatMap((rows,i)=>rows?.length?[i]:[]);
 if (!views.length) return;
 const panel = $('arc-panel');
 const text = pair => tr(...pair);
 const escapeText = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
 const ranges = [[0,20],[0,6],[6,12],[12,20]];
 const showcase=tasks?.length && new URLSearchParams(location.search).get('view')==='tasks';
 const state = {view:showcase?3:trials?.length?2:views[0], group:0, stage:3, batch:screen?.[0].length-1};
 const allowed = ['DMRP','MRP','RP','P'];
 const sum = a => a.reduce((n,x)=>n+x,0);
 const indices = (a,b) => Array.from({length:b-a},(_,i)=>a+i);
 const score = (grip,items) => [...items.map(i=>trials[grip][i]).join('')].map(c=>allowed[state.stage].includes(c));
 const fraction = (n,total) => n+'/'+total;
 const percent = (n,total) => 100*n/total;
 const outcome = ok => ok?tr('Placed','放稳'):tr('Incomplete','未完成');

 function control(key,i,label) {
  return '<button data-'+key+'="'+i+'" aria-controls="arc-panel" aria-pressed="'+(i===state[key])+'">'+label+'</button>';
 }
 function options(key,name,choices) {
  return '<div class="arc-options" role="group" aria-label="'+name+'">'+choices.map((x,i)=>control(key,i,x)).join('')+'</div>';
 }
 function figures(entries) {
  return '<div class="arc-figures">'+entries.map(([label,n,total])=>
   '<div><span>'+label+'</span><strong>'+n+'<small> / '+total+'</small></strong></div>'
  ).join('')+'</div>';
 }
 function bars(label,rows,total) {
  return '<div class="arc-graph"><div class="arc-caption"><strong>'+label+'</strong><span>'+tr('Passed / tried','通过次数 / 测试次数')+'</span></div>'+
   rows.map(([name,count,focus])=>'<div class="arc-row'+(focus?' arc-focus':'')+'"><span>'+name+'</span><i aria-hidden="true"><i style="width:'+percent(count,total)+'%"></i></i><b>'+fraction(count,total)+'</b><span>'+percent(count,total).toFixed(1)+'%</span></div>').join('')+'</div>';
 }
 function layout(left,right,below='') {
  return '<div class="arc-grid"><div class="arc-copy">'+left+'</div><div>'+right+'</div></div>'+below;
 }
 function singleSecond() {
  const n = 48*(state.batch+1);
  const passes = screen.map(row=>sum(row.slice(0,state.batch+1)));
  const summary = figures([
   [tr('Objects with a pass','有抓姿通过的物体'),passes.filter(Boolean).length,passes.length],
   [tr('Passing grips','通过的抓姿'),sum(passes),n*passes.length]
  ]);
  const choose = screen[0].length>1 ? options('batch',tr('Grips per object','每件尝试的抓姿数'),[tr('First 48','前 48 种'),tr('All 96','全部 96 种')]) : '';
  return layout(
   '<h4>'+tr('Which objects stayed up for one second?','哪些物体能拿稳 1 秒？')+'</h4>'+summary+
   '<p>'+tr('One layout per object. A grip passed if it lifted the object 50 mm and kept it there for one second within the table-contact limit.','每件物体只用一个布局。物体须抬高至少 50 毫米并保持 1 秒，同时符合手与桌面的接触限制。')+'</p>'+choose+
   '<p class="arc-note">'+tr('This test ends before transport and release.','这一步只测试短时抓持，尚未搬运或放下。')+'</p>',
   bars(tr('Passing grips by object','逐件通过的抓姿数'),passes.map((count,i)=>[text(labels.objects[i]),count,true]),n)
  );
 }
 function marks(values) {
  return '<span class="arc-marks" aria-hidden="true">'+values.map(ok=>'<i'+(ok?' class="arc-hit"':'')+'></i>').join('')+'</span>'+fraction(sum(values),values.length);
 }
 function objectTable(items,grips) {
  const title = text(labels.stages[state.stage]);
  const header = '<tr><th scope="col">'+tr('Object','物体')+'</th>'+grips.map(g=>'<th scope="col">'+text(labels.grips[g])+'</th>').join('')+'</tr>';
  const rows = items.map(i=>'<tr><th scope="row">'+text(labels.objects[i])+'</th>'+
   grips.map(g=>'<td>'+marks(score(g,[i]))+'</td>').join('')+'</tr>').join('');
  return '<div class="arc-table" tabindex="0" role="region" aria-label="'+title+'"><table><thead>'+header+'</thead><tbody>'+rows+'</tbody></table></div>'+
   '<p class="arc-note">'+tr('The three marks follow the same layouts left to right. Blue means the object passed this stage.','每格按相同顺序列出三个布局，蓝色表示在该布局通过所选阶段。')+'</p>';
 }
 function compare(retest) {
  const set = retest ? 1 : state.group;
  const items = indices(...ranges[set]);
  const [a,b] = retest ? [1,5] : [2,3];
  const before = score(a,items), after = score(b,items);
  const won = after.filter((pass,i)=>pass&&!before[i]).length;
  const lost = before.filter((pass,i)=>pass&&!after[i]).length;
  const phase = text(labels.stages[state.stage]);
  const n = before.length;
  const title = retest ? tr('Did a different starting grip help?','换个抓姿能改善结果吗？') : tr('Did finger feedback help?','五指反馈有帮助吗？');
  const stages = options('stage',tr('Select a stage','选择阶段'),labels.stages.map(text));
  const summary = figures([a,b].map(g=>[text(labels.grips[g]),sum(score(g,items)),n]));
  const pairing = !won && !lost ? tr('Both grips produced the same outcome in all '+n+' trials.','两种抓法在 '+n+' 次测试中的结果逐次相同。') : tr(
   'Of '+n+' matched trials, '+won+' changed from fail to pass and '+lost+' from pass to fail.',
   '对照 '+n+' 次相同场景，'+won+' 次由失败转为通过，'+lost+' 次由通过转为失败。'
  );
  const description = retest
   ? tr('These 18 trials per grip come from the feedback comparison. Six difficult objects each faced three new layouts, a 50-second hold and two pushes before release at the target.','每种抓法的 18 次复测均取自五指反馈对照。6 件难抓物体各换 3 个新布局，须连续保持 50 秒，经受两次推力，再搬运到目标位置松手。')
   : tr('Each item had three layouts. Mass varied within 45–110 g. Friction and two pushes varied across scenes. Each grip had one attempt to hold for 50 seconds, carry and place.','每件物体各测 3 个布局，质量在 45 至 110 克间变化，摩擦随场景改变。保持 50 秒期间有两次随机推力。每种抓法在每个场景只试一次。');
  const lead = '<h4>'+title+'</h4>'+stages+summary+'<p class="arc-insight" aria-live="polite">'+phase+' · '+pairing+'</p><p>'+description+'</p>';
  const note = '<p class="arc-note">'+tr('Only the six difficult objects were eligible for a change of starting grip.','调整抓姿的对照组只允许 6 件难抓物体更换起抓姿势。')+'</p>';
  if (retest) return layout(lead,objectTable(items,[a,b]));
  const all = indices(0,6);
  const chart = bars(phase,all.map(g=>[text(labels.grips[g]),sum(score(g,items)),g===b]),n);
  return layout(lead,options('group',tr('Object group','物体分组'),labels.sets.map(text))+chart+note,
   '<details id="arc-details"><summary>'+tr('Compare each object','逐件比较')+'<span>'+text(labels.sets[set])+' · '+phase+'</span></summary>'+objectTable(items,all)+'</details>');
 }
 function freshLayouts(){
  const rows=window.arcData.warm;
  const selected=indices(...ranges[state.group]);
  const total=selected.length*3;
  const values=rows.map(row=>selected.map(i=>row[i]).join('').split('').filter(s=>allowed[state.stage].includes(s)).length);
  const grips=[1,5,2,3,4];
  const left='<h4>'+tr('What if every grip starts firmer?','都从加力抓取开始，会怎样？')+'</h4>'+
    options('stage',tr('Select a stage','选择阶段'),labels.stages.map(text))+
    figures([0,1].map(i=>[text(labels.grips[grips[i]]),values[i],total]))+
    '<p>'+tr('Three fresh layouts per object. Each attempt includes a 50-second hold and two pushes. Compare grips within this set only.','每件物体换三个新布局，每次需要保持 50 秒，期间受到两次推力。请在本组内比较不同抓法。')+'</p>'+
    '<p class="arc-insight">'+tr('Across all 60 trials per grip, changing the starting pose added three placements. All three were the bowl. The three feedback settings each completed 32 trials.','看每组全部 60 次，调整抓姿后多放稳 3 次，全部来自碗。三种反馈条件均放稳 32 次。')+'</p>';
  const controls=options('group',tr('Object group','物体分组'),labels.sets.map(text));
  return layout(left,controls+bars(text(labels.stages[state.stage]),grips.map((g,i)=>[text(labels.grips[g]),values[i],g===5]),total)+
    '<p class="arc-note">'+tr('Before this test, six difficult objects were each screened with 36 lower starting poses in two layouts. Only the bowl and glass cleaner passed at least one 1-second hold.','本次复测前，6 件难抓物体各试了 36 种更低的抓姿和 2 个布局。仅碗与玻璃清洁剂瓶有抓姿能保持 1 秒。')+'</p>');
 }
 function pictures(i,count){
  const scenes=tr(['Start','First result','Retry'],['起始','首次执行后','重试后']);
  const images=scenes.slice(0,count+1).map((label,j)=>
    '<figure><div role="img" aria-label="'+label+' · '+'ABCDEF'[i]+'" style="background-image:url(media/board-'+j+'.png);background-position:'+(i%3*50)+'% '+(Math.floor(i/3)*100)+'%"></div><figcaption>'+label+'</figcaption></figure>').join('');
  return '<div class="arc-pictures">'+images+'</div>';
 }
 function instructionResults() {
  const first = tasks.filter(t=>t.attempts[0].placed).length;
  const final = tasks.filter(t=>t.attempts.at(-1).placed).length;
  const repeats = tasks.filter(t=>t.attempts.length>1).length;
  const checked = tasks.flatMap(t=>t.attempts).filter(a=>typeof a.verdict==='boolean');
  const matches = checked.filter(a=>a.placed===a.verdict).length;
  const metrics = [[tr('First attempt','首次放稳'),first,tasks.length]];
  if (repeats) metrics.push([tr('Final result','最终放稳'),final,tasks.length]);
  const intro = '<h4>'+tr('Did the object reach its destination?','物体放到了指定位置吗？')+'</h4>'+figures(metrics)+
   '<p>'+tr('Each request refers to one object. The score comes from its final state in simulation after a 50-second hold, transfer and release.','每条指令只涉及一件物体。执行保持 50 秒、搬运和松手后，按仿真中的物体终态判定是否完成。')+'</p>'+
   (checked.length?'<p class="arc-insight">'+tr('Visual checks agreed with the observed outcome on '+matches+' of '+checked.length+' attempts.','在 '+checked.length+' 次视觉判断中，'+matches+' 次与仿真结果一致。')+'</p>':'')+
   (repeats?'<p>'+tr('Requests with a retry','实际再次执行的指令数')+' · '+repeats+'</p>':'');
  const trial = (a,i) => {
   const metrics=[a.enabled===false?tr('No run','未执行'):outcome(a.placed)];
   if (typeof a.verdict==='boolean') metrics.push(tr('Visual check','视觉判断')+' · '+outcome(a.verdict));
   if (Number.isFinite(a.error)) metrics.push(tr('Target error','目标偏差')+' '+a.error.toFixed(1)+' mm');
   return '<div class="arc-attempt"><strong>'+tr('Attempt ','第 ')+(i+1)+tr('',' 次')+'</strong>'+metrics.map(m=>'<span>'+m+'</span>').join('')+'</div>';
  };
  const list = tasks.map((t,i)=>{
   const ok = t.attempts.at(-1).placed;
   return '<details data-request="'+i+'"><summary><b>'+String(i+1).padStart(2,'0')+'</b><span>'+escapeText(text(t.text))+'</span><strong class="'+(ok?'arc-pass':'arc-miss')+'">'+outcome(ok)+'</strong></summary>'+t.attempts.map(trial).join('')+pictures(i,t.attempts.length)+'</details>';
  }).join('');
  return layout(intro,'<div class="arc-requests">'+list+'<p class="arc-note">'+tr('Open a request to compare reconstructed overhead views. Each retry kept the object’s final pose, with the arm back at its starting position.','展开指令可对照仿真俯视重建图。重试沿用物体终态位姿，机械臂回到起始位置。')+'</p></div>');
 }

 function update() {
  const old = [...panel.querySelectorAll('details')].map(d=>d.open);
  const offset = panel.querySelector('.arc-table')?.scrollLeft;
  $('arc-views').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.view===state.view)));
  panel.innerHTML = [singleSecond,()=>compare(true),()=>compare(false),instructionResults,freshLayouts][state.view]();
  panel.querySelectorAll('details').forEach((d,i)=>d.open=old[i]||false);
  if (offset && panel.querySelector('.arc-table')) panel.querySelector('.arc-table').scrollLeft=offset;
 }
 function renderArc() {
  $('arc-views').innerHTML=views.map(i=>control('view',i,text(labels.views[i]))).join('');
  $('arc-download').href=tr('arc-en.csv','arc.csv');
  $('arc').hidden=false;
  $('evaluation-count').textContent=tr('Earlier evaluations ('+scores.length+')','以往评测（'+scores.length+' 组）');
  const link=document.querySelector('.resulthead .download');
  link.textContent=tr('Earlier results ↓','以往成绩 ↓');
  update();
 }
 $('arc').addEventListener('click',event=>{
  const button=event.target.closest('button');
  if (!button) return;
  const key=Object.keys(state).find(k=>k in button.dataset);
  if (!key || state[key]===+button.dataset[key]) return;
  state[key]=+button.dataset[key];
  if (key==='view') panel.replaceChildren();
  update();
  if (key!=='view') panel.querySelector('[data-'+key+'="'+state[key]+'"]').focus({preventScroll:true});
 });
 document.addEventListener('translate',renderArc);
 renderArc();
 if(showcase) panel.querySelector('[data-request="4"]').open=true;
})();
