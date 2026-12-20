(() => {
 const data = window.BALANCE;
 if (!data?.groups) return;
 const grips = {
  firm: ['Fixed','固定用力'],
  repeat: ['Fixed repeat','固定复跑'],
  upper: ['Fixed high','固定高档'],
  neutral: ['Fixed lighter','固定减力'],
  blind: ['No touch','无触觉'],
  history: ['Five-finger touch','五指触觉'],
  masked: ['Touch blocked','屏蔽触觉']
 };
 const ids = Object.keys(grips);
 const name = id => tr(...grips[id]);
 const controls = [...$('balance-conditions').children];
 const against = $('balance-against');
 const count = value => Number.isInteger(value) && value>=0;
 const groups = {};
 for (const button of controls) {
  const key = button.dataset.condition;
  const source = Array.isArray(data.groups[key]) ? data.groups[key] : [];
  const rows = ids.map(id=>source.find(r=>r?.id===id));
  const valid = rows.every(r=>r && r.n>0 && r.n===rows[0].n &&
    [r.n,r.lift,r.hold,r.success].every(count) && r.n>=r.lift && r.lift>=r.hold && r.hold>=r.success &&
    r.perSeed?.length===data.seeds && r.perSeed.every(count) &&
    r.perSeed.reduce((a,b)=>a+b,0)===r.success);
  if (valid) groups[key]=rows;
  button.hidden=!valid;
 }
 let condition = Object.keys(groups)[0];
 if (!condition) return;
 let reference = 'firm';
 const rate = r => 100*r.success/r.n;
 const pct = value => value.toFixed(1)+'%';
 const ratio = (n,total) => n+'/'+total;
 const number = (value,digits=2,unit='') => Number.isFinite(value)?value.toFixed(digits)+unit:'—';
 const header = labels => '<thead><tr>'+labels.map(x=>'<th scope="col">'+x+'</th>').join('')+'</tr></thead>';
 const highlight = id => id==='history'?' class="balance-on"':id===reference?' class="balance-other"':'';
 const runTitle = n => tr('Run '+n,'第 '+n+' 轮');

 function result(r) {
  return '<div><span>'+name(r.id)+'</span><strong>'+pct(rate(r))+'</strong><small>'+ratio(r.success,r.n)+tr(' placed',' 次放稳')+'</small></div>';
 }

 function showPair(active,base) {
  const delta = active.success-base.success;
  let description = delta===0
   ? tr('The placement rates were equal.','两组放稳率相同。')
   : tr('With touch, the hand placed '+Math.abs(delta)+(delta>0?' more':' fewer')+' out of '+active.n+'.',
        active.n+' 次对照中，五指触觉组'+(delta>0?'多':'少')+'放稳 '+Math.abs(delta)+' 次。');
  let html = '<div class="balance-scores">'+result(active)+result(base)+'</div>';
  const {gains,losses} = base;
  const together = active.success-gains;
  const failed = active.n-active.success-losses;
  if ([gains,losses,together,failed].every(count) && gains-losses===delta) {
   const entries = [
    [together,tr('Both placed','均放稳')],[failed,tr('Both failed','均失败')],
    [gains,tr('Touch only','仅五指触觉组放稳')],[losses,tr('Other grip only','仅对照组放稳')]
   ];
   if (together+failed===active.n) description=tr('Placement outcomes matched on every attempt.','两组每次放稳与否的结果都相同。');
   if (Number.isFinite(active.load) && Number.isFinite(base.load)) {
    const diff = active.load-base.load;
    const amount = Math.abs(diff).toFixed(2)+' N';
    if (Math.abs(diff)>=0.01) {
     description+=tr(' Mean load with touch was '+amount+(diff<0?' lower.':' higher.'),'五指触觉组的平均载荷'+(diff<0?'低 ':'高 ')+amount+'。');
    } else if (diff!==0) description+=tr(' Mean loads differed by less than 0.01 N.','平均载荷相差不足 0.01 N。');
    else description+=tr(' Mean loads were equal.','平均载荷相同。');
   }
   html += '<p class="balance-finding">'+description+'</p>';
   html += '<div class="balance-strip" aria-hidden="true">'+
    entries.map(([n],i)=>'<i class="balance-part-'+i+'" style="flex:'+n+'"></i>').join('')+'</div>';
   html += '<ul class="balance-key">'+entries.map(([n,label],i)=>'<li><i class="balance-part-'+i+'"></i>'+label+'<b>'+n+'</b></li>').join('')+'</ul>';
  } else html += '<p class="balance-finding">'+description+'</p>';
  $('balance-pair').innerHTML=html;
 }

 function meter(value,max,display) {
  if (!Number.isFinite(value)) return '—';
  return display+'<i aria-hidden="true"><i style="width:'+(max?100*value/max:0)+'%"></i></i>';
 }
 function showRows(rows) {
  const maxLoad = Math.max(0,...rows.map(r=>r.load).filter(Number.isFinite));
  $('balance-table').innerHTML=header(tr(
   ['Grip','Placed','Mean load','High or above'],
   ['抓法','放稳率','平均载荷','高档及以上']
  ))+'<tbody>'+rows.map(r=>
   '<tr'+highlight(r.id)+'><th scope="row">'+name(r.id)+'</th><td>'+
   meter(rate(r),100,pct(rate(r)))+'</td><td>'+meter(r.load,maxLoad,number(r.load,2,' N'))+'</td>'+
   '<td>'+number(r.top,1,'%')+'</td></tr>'
  ).join('')+'</tbody>';
  const {common,n}=rows[0];
  const scope = count(common)?ratio(common,n):'';
  $('balance-scope').textContent=common===0
   ? tr('No trial met the hold requirement for all seven grips. There is no common set for comparing loads.','没有一次测试能让七组全部保持满时长，无法在相同样本上比较载荷。')
   : tr('Load and grip settings cover only trials where all seven grips held for '+data.seconds+' s'+(scope?' ('+scope+')':'')+'. Load is the average total force across five fingers. The last column shows the share of time at or above the high grip setting.',
        '载荷与档位只统计七组都保持满 '+data.seconds+' 秒的场景'+(scope?'（'+scope+' 次）':'')+'。平均载荷取五指总接触力的均值，末列是达到或超过高档的时间占比。');
 }

 function showRuns(rows) {
  const labels = [tr('Grip','抓法'),...rows[0].perSeed.map((_,i)=>runTitle(i+1)),
   ...tr(['Total placed','Missed lift','Lost hold','After hold','Peak P95','At limit'],['放稳合计','抬起失败','保持失败','保持后失败','峰值 P95','达到上限'])];
  $('balance-runs').innerHTML=header(labels)+'<tbody>'+rows.map(r=>{
   const values = [
    ...r.perSeed.map(n=>ratio(n,r.n/data.seeds)),ratio(r.success,r.n),r.n-r.lift,r.lift-r.hold,r.hold-r.success,
    number(r.peak95,2,' N'),number(r.saturation,1,'%')
   ];
   return '<tr'+highlight(r.id)+'><th scope="row">'+name(r.id)+'</th>'+values.map(x=>'<td>'+x+'</td>').join('')+'</tr>';
  }).join('')+'</tbody>';
  $('balance-rules').textContent=tr(
   'Each run repeats the same scenes. The three failure columns count the first missed stage. Failures after a full hold include transport and release. P95 is the 95th percentile of peak finger load during the hold. The final column shows time at the closure limit. Both use the common set of holds.',
   '每轮复用相同场景。三列失败次数按首个未通过的阶段统计，保持后失败包括搬运和放置。P95 取各次保持期间五指总载荷峰值的第 95 百分位，末列为达到闭合上限的时间占比。两项都只看七组均保持成功的场景。'
  );
 }

 const retest=$('balance-retest');
 retest.onclick=()=>{
  $('balance-details').open=true;
  $('balance-follow-title').tabIndex=-1;
  $('balance-follow-title').focus({preventScroll:true});
  $('balance-follow').scrollIntoView({block:'center',behavior:'instant'});
 };
 function showFollow() {
  retest.hidden=true;
  const box=$('balance-follow');
  box.hidden=true;
  const source=data.follow?.[condition];
  if (!Array.isArray(source)) return;
  const rows=['firm','original','limited','load'].map(id=>source.find(r=>r?.id===id));
  const pushed=condition==='push';
  const n=data.objects*data.seeds*(pushed?2:1);
  if (!rows.every(r=>r && r.n===n && [r.lift,r.hold,r.success,r.common].every(count) &&
    n>=r.lift && r.lift>=r.hold && r.hold>=r.success && r.hold>=r.common &&
    r.common===rows[0].common && (!r.common || Number.isFinite(r.load)))) return;
  const names=tr(['Fixed','Original touch','Limited force reduction','Load adjustment'],['固定用力','原触觉','限制减力','按载荷调节']);
  const cols=tr(['Grip','Lifted','Held 50 s','Placed','Mean load (N)','Peak P95 (N)'],['抓法','抬起','保持 50 秒','放稳','平均载荷 (N)','峰值 P95 (N)']);
  const {common}=rows[0];
  $('balance-follow-title').textContent=pushed
   ? tr('Separate retest · Two new layouts with pushes','独立复测 · 两个新布局，有推力')
   : tr('Separate retest · First new layout without pushes','独立复测 · 第一个新布局，无推力');
  $('balance-follow-scope').textContent=tr(
   'Each grip faced the same layouts across '+data.objects+' objects and '+data.seeds+' runs. Compare these four rows separately from the earlier test.',
   data.objects+' 件物体，重复 '+data.seeds+' 轮。四组独立运行，只按相同布局对照，与上表分开计分。'
  );
  $('balance-follow-table').innerHTML=header(cols)+'<tbody>'+rows.map((r,i)=>
   '<tr><th scope="row">'+names[i]+'</th>'+[r.lift,r.hold,r.success].map(x=>
    '<td>'+meter(x,n,ratio(x,n))+'</td>').join('')+
   '<td>'+number(common?r.load:null)+'</td><td>'+number(common?r.peak95:null)+'</td></tr>'
  ).join('')+'</tbody>';
  $('balance-follow-note').textContent=common
   ? tr('Mean load and the 95th percentile of peak load cover the '+ratio(common,n)+' attempts where all four grips held for 50 seconds.',
       '平均载荷和峰值载荷的第 95 百分位只统计四组都保持满 50 秒的场景（'+ratio(common,n)+' 次）。')
   : tr('No layout had a full hold across all four grips, so loads cannot be compared.','没有四组均保持满 50 秒的场景，无法对照载荷。');
  const [fixed,original,revised,rule]=rows;
  const tied=fixed.success===revised.success && rule.success===revised.success;
  retest.innerHTML='<strong>'+tr('New layouts','新布局复测')+'</strong>'+
   '<span>'+tr('Stable placements with touch','触觉组放稳次数')+' <b>'+original.success+' → '+revised.success+' / '+n+'</b>'+
   tr(' after limiting grip relaxation.','（限制减力后）。')+
   (tied?tr(' Both fixed grip and load adjustment matched this score.','固定用力和按载荷调节也达到相同成绩。'):'')+
   '</span><span>'+tr('See retest ↓','查看复测 ↓')+'</span>';
  retest.hidden=false;
  box.hidden=false;
 }

 // Each horizontal step covers exactly one half-second interval.
 function holdChart() {
  const records=window.HOLDS;
  if (!records) return ()=>{};
  const valid=(xs,lower)=>Array.isArray(xs) && xs.length===100 && xs.every(v=>Number.isFinite(v)&&v>=lower);
  const sets={};
  for (const key of Object.keys(groups)) {
   const rows=records[key];
   if (!Array.isArray(rows)) continue;
   sets[key]=rows.filter(r=>r?.en && r.zh && Array.isArray(r.pulses) &&
    r.pulses.every(t=>Number.isFinite(t)&&t>=0&&t<50) &&
    ids.every(id=>{
     const g=r.grips?.[id];
     return g && typeof g.placed==='boolean' && valid(g.z,-Infinity) && valid(g.load,0);
    }));
  }
  const picker=$('hold-object'), slider=$('hold-range'), charts=$('hold-charts');
  let selected, series;
  function plot(key,caption,unit) {
   const [a,b]=series.map(s=>s[key]);
   const peak=Math.max(0,...a,...b);
   const step=key==='z'?10:2;
   const top=step*Math.max(1,Math.ceil(peak/step));
   const y=v=>(150*(1-Math.max(0,v)/top)).toFixed(3);
   const curve=(values,index)=>{
    const path=values.map((v,j)=>(j?'V':'M0 ')+y(v)+'H'+(j+1)*5).join('');
    return '<path d="'+path+'" class="hold-line-'+index+'" vector-effect="non-scaling-stroke"/>';
   };
   const same=a.every((v,i)=>v===b[i]);
   const overlap=a.every((v,i)=>Math.max(0,v)===Math.max(0,b[i]));
   const message = same ? tr('All 100 readings match.','100 个区间的读数完全一致。')
    : overlap ? tr('The curves overlap after clipping. Raw readings differ.','截断后曲线重合，原始读数有差异。') : '';
   const pushes=selected.pulses.map(t=>'<path d="M'+(t*10)+' 0v150" class="hold-mark" vector-effect="non-scaling-stroke"/>').join('');
   return '<figure><figcaption><strong>'+caption+' ('+unit+')</strong><span id="hold-'+key+'-values"></span></figcaption>'+
    '<div class="hold-frame"><div class="hold-y"><span>'+top+'</span><span>'+top/2+'</span><span>0</span></div>'+
    '<svg viewBox="0 0 500 150" preserveAspectRatio="none" aria-hidden="true" fill="none">'+
    '<path stroke="#384357" d="M0 0H500 M0 75H500 M0 150H500"/>'+pushes+curve(a,0)+curve(b,1)+
    '<rect class="hold-pointer" width="5" height="150" fill="#ffffff26" stroke="#ced9eb" stroke-width=".8" vector-effect="non-scaling-stroke"/></svg>'+
    '<div class="hold-x"><span>0</span><span>10</span><span>20</span><span>30</span><span>40</span><span>'+tr('50 s','50 秒')+'</span></div></div>'+
    (message?'<p class="hold-overlap" data-matching="'+same+'">'+message+'</p>':'')+'</figure>';
  }
  function read() {
   const i=Number(slider.value);
   const time=(i/2).toFixed(1)+'–'+((i+1)/2).toFixed(1)+tr(' s',' 秒');
   $('hold-now').textContent=time;
   charts.querySelectorAll('.hold-pointer').forEach(p=>p.setAttribute('x',i*5));
   const readings=series.map(s=>[s.z[i]+' mm',s.load[i].toFixed(1)+' N']);
   ['z','load'].forEach((key,j)=>{
    $('hold-'+key+'-values').innerHTML=readings.map((pair,k)=>'<b title="'+name(k?reference:'history')+'">'+pair[j]+'</b>').join('');
   });
   slider.setAttribute('aria-valuetext',time+', '+readings.map((pair,k)=>name(k?reference:'history')+' '+pair.join(', ')).join(', '));
  }
  function jump(i) {
   slider.value=Math.max(0,Math.min(99,i));
   read();
  }
  function draw() {
   series=[selected.grips.history,selected.grips[reference]];
   $('hold-legend').innerHTML=series.map((group,i)=>'<span>'+name(i?reference:'history')+' · '+
    (group.placed?tr('Placed','已放稳'):tr('Not placed','未放稳'))+'</span>').join('');
   charts.innerHTML=plot('z',tr('Minimum relative height','最低相对高度'),'mm')+
    plot('load',tr('Mean total load','五指总载荷均值'),'N');
   const pushes=selected.pulses;
   $('hold-pushes').replaceChildren(...pushes.map(t=>{
    const b=document.createElement('button');
    b.textContent=tr('Push at '+t+' s',t+' 秒受推');
    b.onclick=()=>jump(Math.floor(t*2));
    return b;
   }));
   if (!pushes.length) $('hold-pushes').textContent=tr('No pushes','无推力');
   $('hold-note').textContent=tr(
    'Each grip shows one trial from run 1, layout 1. Drag across either plot to see the minimum height and mean total force across five fingers in each 0.5 s interval.',
    '固定展示第 1 轮第 1 个布局，每种抓法各 1 次。拖动任一曲线，可查看每半秒内的最低相对高度和五指总载荷均值。'
   )+(pushes.length?tr(' Vertical dashed lines mark pushes.','竖向虚线标出施力时刻。'):'')+
    (series.some(s=>s.z.some(v=>v<0))?tr(' Negative heights plot at zero. Readouts keep the signed values.','负高度在图中按零绘制，读数保留原值。'):'');
   read();
  }
  function update() {
   const rows=sets[condition];
   $('balance-holds').hidden=!rows?.length;
   if (!rows?.length) return;
   const previous=picker.value;
   picker.replaceChildren(...rows.map(r=>new Option(tr(r.en,r.zh),r.en)));
   selected=rows.find(r=>r.en===previous)??rows[0];
   picker.value=selected.en;
   draw();
  }
  picker.onchange=update;
  slider.oninput=read;
  charts.addEventListener('pointerdown',e=>{
   const svg=e.target.closest('svg');
   if (!svg || e.button!==0) return;
   svg.setPointerCapture(e.pointerId);
   const move=event=>{
    const box=svg.getBoundingClientRect();
    jump(Math.floor(100*(event.clientX-box.left)/box.width));
   };
   move(e);
   svg.onpointermove=move;
   svg.onlostpointercapture=()=>{svg.onpointermove=null};
  });
  return update;
 }
 const updateHolds=holdChart();

 function render() {
  const rows=groups[condition];
  const {n}=rows[0];
  const layouts = n/data.objects/data.seeds;
  const scene = condition==='push'?tr('with pushes','有推力'):tr('without pushes','无推力');
  $('balance-context').textContent=tr(
   data.objects+' objects, '+layouts+(layouts===1?' layout':' layouts')+' each '+scene+', repeated across '+data.seeds+' runs. Each grip gets '+n+' attempts to hold for '+data.seconds+' seconds, move and release at the target.',
   data.objects+' 件物体，每件 '+layouts+' 个'+scene+'布局，重复 '+data.seeds+' 轮。每种抓法共 '+n+' 次，须连续保持 '+data.seconds+' 秒，搬到目标位置并松手放稳。'
  );
  controls.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.condition===condition)));
  showPair(rows.find(r=>r.id==='history'),rows.find(r=>r.id===reference));
  showRows(rows);
  showRuns(rows);
  showFollow();
  updateHolds();
 }
 function localize() {
  against.replaceChildren(...ids.filter(id=>id!=='history').map(id=>new Option(name(id),id)));
  against.value=reference;
  render();
 }
 controls.forEach(b=>b.onclick=()=>{condition=b.dataset.condition;render()});
 against.onchange=()=>{reference=against.value;render()};
 document.addEventListener('translate',localize);
 localize();
 $('balance-main').hidden=false;
 $('balance').hidden=false;
})();

// Short holds and three-layout transfers have separate denominators.
(() => {
 const source=window.BALANCE?.local;
 if (!Array.isArray(source)) return;
 const objects={
  banana:['Banana','香蕉'], drill:['Power drill','电钻'], sponge:['Sponge','海绵'],
  clamp:['Clamp','夹具'], bottle:['Spray bottle','喷雾瓶']
 };
 const variants=['firm','prior','local'];
 const rows=Object.keys(objects).map(id=>source.find(r=>r?.id===id));
 if (!rows.every(r=>r && Number.isInteger(r.screen) && r.screen>=0 && r.screen<=64 &&
    variants.every(v=>typeof r[v]==='string' && /^[LDMRPS]{3}$/.test(r[v])))) return;

 // A separate set of six layouts, shared only within this comparison.
 let selectedGrip='aligned';
 function sixLayouts(marks,states) {
  const source=window.BALANCE.flat;
  if (!Array.isArray(source)) return;
  const keys=['previous','repeat','wrist','aligned'];
  const names=tr(['Previous grip','Previous retest','Wrist only','Wrist + fingers'],['上次抓法','上次复测','只调手腕','同时调手指']);
  const items=['banana','drill','sponge','clamp'].map(id=>source.find(r=>r?.id===id));
  if (!items.every(r=>r && Number.isInteger(r.screen) && r.screen>=0 && r.screen<=32 &&
   typeof r.fallback==='boolean' && keys.every(k=>typeof r[k]==='string' && /^[LDMRPS]{6}$/.test(r[k])))) return;
  const placed=code=>[...code].filter(c=>c==='P').length;
  const buttons=$('flat-switch');
  function renderItems() {
   [...buttons.children].forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.grip===selectedGrip)));
   const heading=tr(['Object','Screen','Placed'],['物体','初筛通过','放稳']);
   const cells=(values)=>'<div class="flat-key">'+values.map(value=>'<span>'+value+'</span>').join('')+'</div>';
   const labels=tr('Layout ','布局 ');
   const tests=(code,i)=>{
    const info=labels+(i+1)+' · '+states[code];
    return '<span class="flat-case balance-case-'+code+'" role="img" aria-label="'+info+'" title="'+info+'"><small>'+(i+1)+'</small>'+marks[code]+'</span>';
   };
   const title=names[keys.indexOf(selectedGrip)];
   const headingRow='<div class="flat-head">'+cells(heading)+'<span>'+title+' · '+tr('Layouts 1–6','布局 1–6')+'</span></div>';
   $('flat-results').innerHTML=headingRow+items.map(r=>{
    const item=tr(...objects[r.id])+(r.fallback?' <em>'+tr('Reused','沿用')+'</em>':'');
    const results=r[selectedGrip];
    return '<div class="flat-row">'+cells([item,r.screen+'/32',placed(results)+'/6'])+
     '<div class="flat-cases">'+[...results].map(tests).join('')+'</div></div>';
   }).join('');
  }
  buttons.replaceChildren(...keys.map((key,i)=>{
   const n=items.reduce((total,r)=>total+placed(r[key]),0);
   const button=document.createElement('button');
   button.dataset.grip=key;
   button.setAttribute('aria-controls','flat-results');
   button.innerHTML=names[i]+' <b>'+n+'/24</b>';
   button.onclick=()=>{selectedGrip=key;renderItems()};
   return button;
  }));
  renderItems();
  $('flat-fallback').hidden=!items.some(r=>r.fallback);
  $('balance-flat').hidden=false;
 }
 function draw() {
  const names=tr(['Fixed','Earlier grip','New grip'],['固定用力','先前抓姿','本次抓姿']);
  const marks=tr(
   {L:'× Lift',D:'× Hold',M:'× Move',R:'× Place',P:'✓ Placed',S:'! Safety'},
   {L:'× 抬起',D:'× 保持',M:'× 搬运',R:'× 放置',P:'✓ 放稳',S:'! 安全'}
  );
  const states=tr(
   {L:'No lift',D:'Unstable hold',M:'Carry failed',R:'Placement failed',P:'Stable placement',S:'Failed safety check'},
   {L:'未抬起',D:'保持失稳',M:'搬运失败',R:'放置未通过',P:'成功放稳',S:'安全检查未通过'}
  );
  const totals=variants.map(v=>rows.reduce((sum,r)=>sum+[...r[v]].filter(c=>c==='P').length,0));
  const title=tr('Stable placements','最终放稳');
  const tally=names.map((name,i)=>name+' <b>'+totals[i]+'/15</b>');
  const screen=tr('1 s passes','初筛通过');
  function cell(code,i) {
   const label=tr('Layout '+(i+1),'布局 '+(i+1))+' · '+states[code];
   return '<span class="balance-case balance-case-'+code+'" role="img" aria-label="'+label+'" title="'+label+'">'+marks[code]+'</span>';
  }
  function row(r) {
   const label=tr(...objects[r.id]);
   const short='<td class="balance-short"><span>'+screen+'</span>'+r.screen+'/64<i aria-hidden="true"><i style="width:'+100*r.screen/64+'%"></i></i></td>';
   const long=variants.map((v,i)=>'<td><div class="balance-layouts"><b>'+names[i]+'</b>'+[...r[v]].map(cell).join('')+'</div></td>').join('');
   return '<tr><th scope="row">'+label+'</th>'+short+long+'</tr>';
  }
  $('balance-local-scores').innerHTML=
   '<div class="balance-tally"><strong>'+title+'</strong>'+tally.map(t=>'<span>'+t+'</span>').join('')+'</div>'+
   '<table aria-label="'+title+'"><thead><tr><th scope="col">'+tr('Object','物体')+'</th><th scope="col">'+screen+'</th>'+
   tally.map(t=>'<th scope="col">'+t+'</th>').join('')+
   '</tr></thead><tbody>'+rows.map(row).join('')+'</tbody></table>';
  sixLayouts(marks,states);
 }
 draw();
 document.addEventListener('translate',draw);
 $('balance-local').hidden=false;
 if ($('balance-main').hidden) $('balance').setAttribute('aria-labelledby','balance-local-title');
 $('balance').hidden=false;
})();
