// Matched layouts. A skipped grasp remains an attempt in every rate.
(() => {
 const data=window.RETENTION;
 if (!data) return;
 const tabs=[...$('retention-tabs').children];
 const groups=new Map();
 const choices={transfer:'new',diagnosis:'old',vision:'check'};
 const name=o=>tr(o.en,o.zh);
 const label=push=>push?tr('With push','有推力'):tr('No push','无推力');
 const text=(tag,value,cls)=>{
  const e=document.createElement(tag);
  if (cls) e.className=cls;
  e.textContent=value;
  return e;
 };
 const named=o=>[o?.en,o?.zh].every(x=>typeof x==='string'&&x.trim());
 const count=(seq,chars)=>[...seq].filter(c=>chars.includes(c)).length;

 // Hide an incomplete comparison rather than count missing layouts as failures.
 function paired(rows,vision) {
  if (!Array.isArray(rows)||!rows.length) return;
  const objects=rows[0]?.items;
  if (!Array.isArray(objects)||!objects.length||!objects.every(named)) return;
  const layouts=objects[0].seq?.length;
  const n=objects.length*layouts;
  const byId=new Map();
  const order=vision?[false]:[true,false];
  for (const r of rows) {
   if (!named(r)||!r.id||!order.includes(r.push)||!Array.isArray(r.items)||
       r.items.length!==objects.length||!r.items.every((o,i)=>
        o?.en===objects[i].en&&o?.zh===objects[i].zh&&typeof o.seq==='string'&&
        o.seq.length===layouts&&/^[LDMRPX!]+$/.test(o.seq))) return;
   const seq=r.items.map(o=>o.seq).join('');
   const placed=count(seq,'P'), skipped=count(seq,'X'), unsafe=count(seq,'!');
   const lifted=count(seq,'DMRP'), held=count(seq,'MRP');
   const lift=r.lift??lifted, hold=r.hold??held;
   if (![lift,hold].every(Number.isInteger)||lift<hold||lift<lifted||hold<held||
       lift>lifted+unsafe||hold>held+unsafe||lift-lifted<hold-held||
       (unsafe&&(r.lift==null||r.hold==null))) return;
   const pair=byId.get(r.id)||new Map();
   if (pair.has(r.push)) return;
   pair.set(r.push,{...r,lift,hold,placed,skipped});
   byId.set(r.id,pair);
  }
  const variants=new Map();
  for (const [id,pair] of byId) {
   const runs=order.map(p=>pair.get(p));
   if (!runs.every(r=>r&&r.en===runs[0].en&&r.zh===runs[0].zh)) return;
   variants.set(id,runs);
  }
  const {start,mm}=data.visionOffset||{};
  const shift=vision&&Number.isInteger(start)&&start>1&&start<=layouts&&Number.isFinite(mm)&&mm>0
   ? {start,mm}:null;
  return {objects,layouts,n,variants,order,shift};
 }

 for (const tab of tabs) {
  const key=tab.dataset.study;
  const parsed=paired(data[key],key==='vision');
  tab.hidden=!parsed;
  if (!parsed) continue;
  groups.set(key,parsed);
  if (!parsed.variants.has(choices[key])) choices[key]=parsed.variants.keys().next().value;
  tab.onclick=()=>{study=key; render()};
 }
 if (!groups.size) return;
 let study=groups.keys().next().value;
 const condition=r=>r.push?'rt-push':'rt-quiet';

 function chart({variants,n,order,shift,layouts}) {
  const grid=$('retention-chart');
  const columns=shift
   ? [[tr('All','全部'),'rt-all'],['1–'+(shift.start-1),'rt-quiet'],[shift.start+'–'+layouts,'rt-push']]
   : order.map(push=>[label(push),condition({push})]);
  grid.style.setProperty('--conditions',columns.length);
  const header=text('div','','rt-chart-row');
  header.append(text('span',study==='vision'?tr('Approach','起抓方式'):tr('Grip','抓法')));
  columns.forEach(([title,cls])=>header.append(text('span',title,cls)));
  grid.replaceChildren(header);
  for (const [id,runs] of variants) {
   const btn=text('button','','rt-chart-row');
   btn.type='button';
   btn.dataset.choice=id;
   btn.setAttribute('aria-controls','retention-breakdown');
   const title=name(runs[0]);
   const labels=[title];
   btn.append(text('span',title));
   const rates=runs.map(r=>100*r.placed/n);
   if (shift) {
    for (const [a,b] of [[0,shift.start-1],[shift.start-1,layouts]]) {
     const seq=runs[0].items.map(o=>o.seq.slice(a,b)).join('');
     rates.push(100*count(seq,'P')/seq.length);
    }
   }
   columns.forEach(([title,cls],i)=>{
    const pct=rates[i];
    const value=pct.toFixed(1)+'%';
    const cell=text('span',value,cls);
    const track=document.createElement('i');
    const fill=document.createElement('i');
    fill.style.width=pct+'%';
    track.append(fill);
    cell.append(track);
    btn.append(cell);
    labels.push(title+' '+value);
   });
   btn.setAttribute('aria-label',labels.join(' · '));
   btn.onclick=()=>{choices[study]=id; show()};
   grid.append(btn);
  }
 }

 function counts(rows,n) {
  const table=$('retention-counts');
  const skip=study==='vision'||rows.some(r=>r.skipped>0);
  table.replaceChildren();
  const head=table.createTHead().insertRow();
  const columns=tr(['Condition','Lifted','Held 50 s','Placed'],['条件','抬起','保持 50 秒','放稳']);
  if (skip) columns.push(tr('Skipped','拒抓'));
  for (const key of columns) {
   const th=text('th',key);
   th.scope='col';
   head.append(th);
  }
  const body=table.createTBody();
  for (const r of rows) {
   const row=body.insertRow();
   const th=text('th',label(r.push),condition(r));
   th.scope='row';
   row.append(th);
   for (const v of [r.lift,r.hold,r.placed]) row.insertCell().textContent=v+'/'+n;
   if (skip) row.insertCell().textContent=r.skipped;
  }
 }

 function matrix(runs,{objects,layouts,shift}) {
  const states=tr(
   {P:['✓','Placed'],L:['L','No lift'],D:['H','Lost hold'],M:['M','Lost in transit'],R:['R','Placement failed'],X:['X','Skipped'], '!':['!','Safety check failed']},
   {P:['✓','放稳'],L:['抬','未抬起'],D:['滑','保持失稳'],M:['运','搬运失稳'],R:['放','放置失败'],X:['拒','拒抓'], '!':['!','安全检查未通过']}
  );
  const mark=c=>text('span',states[c][0],'rt-mark rt-'+(c==='!'?'unsafe':c));
  const used=new Set();
  const list=$('retention-trials');
  list.classList.toggle('rt-single',runs.length===1);
  const header=text('div','','rt-head');
  header.append(text('span',tr('Layout','布局')));
  for (let i=1;i<=layouts;i++) header.append(text('span',i,shift&&i>=shift.start?'rt-push':''));
  list.replaceChildren(header);
  list.style.setProperty('--layouts',layouts);
  for (let j=0;j<objects.length;j++) {
   const object=name(objects[j]);
   const group=text('div','','rt-object');
   group.append(text('strong',object));
   for (const run of runs) {
    const line=text('div','','rt-line');
    if (runs.length>1) line.append(text('span',label(run.push),condition(run)));
    [...run.items[j].seq].forEach((c,i)=>{
     used.add(c);
     const cell=mark(c);
     const description=[object,label(run.push),tr('Layout ','布局 ')+(i+1),states[c][1]].join(' · ');
     cell.setAttribute('role','img');
     cell.setAttribute('aria-label',description);
     cell.title=description;
     line.append(cell);
    });
    group.append(line);
   }
   list.append(group);
  }
  const legend=$('retention-legend');
  legend.replaceChildren();
  for (const code of Object.keys(states)) if (used.has(code)) {
   const entry=text('li',states[code][1]);
   entry.prepend(mark(code));
   legend.append(entry);
  }
 }

 function show() {
  const group=groups.get(study);
  const id=choices[study];
  const rows=group.variants.get(id);
  for (const button of $('retention-chart').querySelectorAll('button'))
   button.setAttribute('aria-pressed',String(button.dataset.choice===id));
  const title=name(rows[0]);
  $('retention-picked').textContent=title+tr('\u00a0· Outcomes',' · 各阶段次数');
  counts(rows,group.n);
  matrix(rows,group);
 }
 function render() {
  for (const tab of tabs) tab.setAttribute('aria-pressed',String(tab.dataset.study===study));
  const group=groups.get(study);
  const k=group.objects.length, m=group.layouts, s=group.shift;
  const description={
   transfer:tr('The hand tries new layouts with the same thin objects.','用同一批薄件测试新布局。'),
   diagnosis:tr('The thin objects return to their earlier layouts.','把薄件放回上次测试的布局。'),
   vision:tr('Compare the original and updated pickup points. A final check can also stop the grasp.',
             '比较按原位抓取和重新定位后抓取的表现。额外复核可让机械手放弃抓取。')
  };
  $('retention-context').textContent=description[study]+tr(
   ' Each condition tests '+k+' objects across '+m+' simulated layouts.',
   '每种条件下测试 '+k+' 件物体，每件 '+m+' 个仿真布局。'
  );
  const split=s?tr(
   'Layouts 1–'+(s.start-1)+' use the usual starting positions. In layouts '+s.start+'–'+m+', objects start an extra '+s.mm+' mm off target. ',
   '布局 1–'+(s.start-1)+' 使用常规起始位置，布局 '+s.start+'–'+m+' 额外偏移 '+s.mm+' 毫米。'
  ):'';
  $('retention-note').textContent=study==='vision'
   ? split+tr('All attempts count toward the placement rate, including skipped grasps. There were no pushes.',
        '拒抓也计入放稳率的分母。这组测试不施加推力。')
   : tr('Layouts match across conditions. Some grasps failed before the push. The two force controls kept closure unchanged throughout these holds. Repeat runs show how much results can vary.',
        '有推和无推使用相同布局。部分抓取在施力前就已失败。两种力度调节都未改变保持期的闭合量，复跑可看出同一抓法的结果波动。');
  chart(group);
  show();
 }
 document.addEventListener('translate',render);
 render();
 $('retention').hidden=false;
})();
