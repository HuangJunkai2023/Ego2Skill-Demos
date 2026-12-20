// Matched layouts. A skipped grasp remains an attempt in every rate.
(() => {
 const data=window.RETENTION;
 if (!data) return;
 const tabs=[...$('retention-tabs').children];
 const groups=new Map();
 const choices={carry:'limit',joint:'both',confirm:'both',hard:'low',transfer:'new',diagnosis:'old',vision:'check'};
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
 function paired(rows,key) {
  if (!Array.isArray(rows)||!rows.length) return;
  const vision=key==='vision';
  const carry=key==='carry';
  const load=carry||key==='joint'||key==='confirm';
  const objects=rows[0]?.items;
  if (!Array.isArray(objects)||!objects.length||!objects.every(named)) return;
  const layouts=objects[0].seq?.length;
  const n=objects.length*layouts;
  const byId=new Map();
  const order=vision?[false]:[true,false];
  for (const r of rows) {
   if (load&&(!Number.isFinite(r?.peak)||r.peak<0)) return;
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
   if (carry) {
    // Safety failures can mask which stage the hand reached.
    const moved=count(seq,'RP');
    if (!Number.isInteger(r.move)||r.move<moved||r.move-moved>hold-held) return;
   }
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
  const shift=(vision||load)&&Number.isInteger(start)&&start>1&&start<=layouts&&Number.isFinite(mm)&&mm>0
   ? {start,mm}:null;
  return {objects,layouts,n,variants,order,shift,load,carry,peakMax:load?Math.max(...rows.map(r=>r.peak)):0};
 }

 const batches=[paired(data.carry,'carry'),paired(data.carryRepeat,'carry')];
 let batch=batches.findIndex(Boolean);
 for (const tab of tabs) {
  const key=tab.dataset.study;
  const parsed=key==='carry'?batches[batch]:paired(data[key],key);
  tab.hidden=!parsed;
  if (!parsed) continue;
  groups.set(key,parsed);
  if (!parsed.variants.has(choices[key])) choices[key]=parsed.variants.keys().next().value;
  tab.onclick=()=>{study=key; render()};
 }
 if (!groups.size) return;
 // Only share a load scale between comparisons with the same sampling window.
 const scale=peak=>Math.ceil(Math.max(1,peak)/10)*10;
 const gripScale=scale(Math.max(...Array.from(groups.values(),g=>g.carry?0:g.peakMax)));
 const carryScale=scale(Math.max(...batches.map(g=>g?.peakMax??0)));
 let study=groups.keys().next().value;
 const current=()=>study==='carry'?batches[batch]:groups.get(study);
 const batchButtons=[...document.querySelectorAll('#retention-batches button')];
 batchButtons.forEach((button,i)=>{
  button.onclick=()=>{
   if (!batches[i]) return;
   batch=i;
   if (!current().variants.has(choices.carry)) choices.carry=current().variants.keys().next().value;
   render();
  };
 });
 const condition=r=>r.push?'rt-push':'rt-quiet';

 function bar(percent) {
  const track=document.createElement('i');
  const fill=document.createElement('i');
  fill.style.width=percent+'%';
  track.append(fill);
  return track;
 }

 function splitCounts(row,shift,layouts) {
  return [[0,shift.start-1],[shift.start-1,layouts]].map(([a,b])=>{
   const seq=row.items.map(o=>o.seq.slice(a,b)).join('');
   return {placed:count(seq,'P'),n:seq.length};
  });
 }

 function chart({variants,n,order,shift,layouts,load,carry}) {
  const grid=$('retention-chart');
  const peakScale=carry?carryScale:gripScale;
  const split=shift&&!load;
  const columns=split
   ? [[tr('All','全部'),'rt-all'],['1–'+(shift.start-1),'rt-quiet'],[shift.start+'–'+layouts,'rt-push']]
   : order.map(push=>[label(push),condition({push})]);
  $('retention-rate').textContent=tr('Stable placements','放稳率');
  if (load) {
   $('retention-rate').textContent=tr('Placement rate','放稳率');
   const metric=carry?tr(' and peak carry load (P95)','与搬运峰值载荷（P95）')
                     :tr(' and peak load (P95)','与峰值载荷（P95）');
   $('retention-rate').append(text('span',metric,'rt-load-key'));
   const scaleNote=tr('Orange bars span 0–'+peakScale+' N. ','橙色条的量程为 0–'+peakScale+' N。');
   $('retention-peak').textContent=scaleNote+(carry?tr(
    'P95 is the 95th percentile of peak five-finger loads during the carry window. Every attempt counts, even if the object fell before the hand moved.',
    'P95 取搬运期间五指总载荷峰值的第 95 百分位数。所有试次都计入，包括搬运前物体已掉落的试次。'
   ):tr(
    'P95 is the 95th percentile of peak loads across all attempts. Five-finger totals sampled at 20 Hz during closing, lifting and holding can include table contact.',
    'P95 取所有试次载荷峰值的第 95 百分位数。闭合、抬起和保持期间，每秒采样 20 次五指总载荷，可能包含桌面接触力。'
   ));
  }
  $('retention-peak').hidden=!load;
  grid.classList.toggle('rt-load',load);
  grid.style.setProperty('--conditions',columns.length);
  const header=text('div','','rt-chart-row');
  header.append(text('span',carry?tr('Carry','搬运方式'):study==='vision'?tr('Approach','起抓方式'):tr('Grip','抓法')));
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
   if (split) for (const r of splitCounts(runs[0],shift,layouts)) rates.push(100*r.placed/r.n);
   columns.forEach(([title,cls],i)=>{
    const pct=rates[i];
    const value=pct.toFixed(1)+'%';
    const cell=text('span',value,cls);
    cell.append(bar(pct));
    let description=title+' '+value;
    if (load) {
     const peak=runs[i].peak;
     const reading=peak.toFixed(2)+' N';
     const meter=text('small',reading,'rt-load-key');
     meter.append(bar(100*peak/peakScale));
     cell.append(meter);
     description+=(carry?tr(' placed, P95 peak carry load ',' 放稳，搬运峰值载荷 P95 ')
                        :tr(' placed, P95 peak load ',' 放稳，峰值载荷 P95 '))+reading;
    }
    btn.append(cell);
    labels.push(description);
   });
   btn.setAttribute('aria-label',labels.join(' · '));
   btn.onclick=()=>{choices[study]=id; show()};
   grid.append(btn);
  }
 }

 function placements(rows,{load,shift,layouts}) {
  const table=$('retention-split');
  table.replaceChildren();
  table.hidden=!(load&&shift);
  if (table.hidden) return;
  const head=table.createTHead().insertRow();
  const left='1–'+(shift.start-1), right=shift.start+'–'+layouts;
  const titles=tr(['Placed','Usual · '+left,'+'+shift.mm+' mm · '+right],
                  ['放稳次数','常规 · '+left,'偏移 '+shift.mm+' 毫米 · '+right]);
  for (const title of titles) {
   const th=text('th',title);
   th.scope='col';
   head.append(th);
  }
  const body=table.createTBody();
  for (const r of rows) {
   const row=body.insertRow();
   const th=text('th',label(r.push),condition(r));
   th.scope='row';
   row.append(th);
   for (const part of splitCounts(r,shift,layouts)) row.insertCell().textContent=part.placed+'/'+part.n;
  }
 }

 function counts(rows,{n,carry}) {
  const table=$('retention-counts');
  const skip=study==='vision'||rows.some(r=>r.skipped>0);
  table.replaceChildren();
  const head=table.createTHead().insertRow();
  const columns=tr([carry?'Test':'Condition','Lifted','Held 50\u00a0s'],['条件','抬起','保持 50\u00a0秒']);
  if (carry) columns.push(tr('Carried','搬运'));
  columns.push(tr('Placed','放稳'));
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
   for (const v of carry?[r.lift,r.hold,r.move]:[r.lift,r.hold]) row.insertCell().textContent=v+'/'+n;
   const placed=row.insertCell();
   placed.className='rt-placed';
   placed.textContent=r.placed+'/'+n;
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
  const group=current();
  const id=choices[study];
  const rows=group.variants.get(id);
  for (const button of $('retention-chart').querySelectorAll('button'))
   button.setAttribute('aria-pressed',String(button.dataset.choice===id));
  const title=name(rows[0]);
  $('retention-picked').textContent=title+tr('\u00a0· Outcomes',' · 各阶段次数');
  counts(rows,group);
  matrix(rows,group);
  placements(rows,group);
 }
 function render() {
  for (const tab of tabs) tab.setAttribute('aria-pressed',String(tab.dataset.study===study));
  const group=current();
  const bothBatches=batches.every(Boolean);
  if (batchButtons.length) $('retention-batches').hidden=!group.carry||!bothBatches;
  batchButtons.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===batch)));
  const k=group.objects.length, m=group.layouts, s=group.shift;
  const description={
   carry:tr('After a 50-second hold, the hand has 1.6 seconds to carry the object. Faster runs wait at the destination before lowering it.',
            '各组保持 50 秒后开始搬运，1.6 秒后统一下放。快速组提前到达，在目标上方等待。'),
   joint:tr('The combined grasp uses a reselected grip and an updated pickup point.',
            '组合测试同时重选抓姿并更新起抓位置。'),
   confirm:tr('Compare how often the hand places an object and how much force it uses in a separate retest.',
              '在独立复测中，对比各组的放稳率和五指载荷。'),
   hard:tr('Compare the original and new grips on a skillet lid, a marker and a nine-hole board.',
           '对比原抓法和新抓法抓取锅盖、记号笔和九孔板的表现。'),
   transfer:tr('The hand tries new layouts with the same thin objects.','用同一批薄件测试新布局。'),
   diagnosis:tr('The thin objects return to their earlier layouts.','把薄件放回上次测试的布局。'),
   vision:tr('Compare the original and updated pickup points. A final check can also stop the grasp.',
             '比较按原位抓取和重新定位后抓取的表现。额外复核可让机械手放弃抓取。')
  };
  const prefix=group.carry&&!bothBatches?tr('Layout set '+(batch+1)+' · ','第 '+(batch+1)+' 批布局 · '):'';
  $('retention-context').textContent=prefix+description[study]+tr(
   ' Each condition tests '+k+' objects across '+m+' simulated layouts.',
   '每种条件下测试 '+k+' 件物体，每件 '+m+' 个仿真布局。'
  );
  const split=s?tr(
   'Layouts 1–'+(s.start-1)+' use the usual starting positions. In layouts '+s.start+'–'+m+', objects start an extra '+s.mm+' mm off target. ',
   '布局 1–'+(s.start-1)+' 使用常规起始位置，布局 '+s.start+'–'+m+' 额外偏移 '+s.mm+' 毫米。'
  ):'';
  $('retention-note').textContent=group.load
   ? split+tr('The two conditions use matching layouts. A grasp can fail before the scheduled push.',
        '有推和无推使用相同布局。抓取可能在预定施力前就已失败。')
   : study==='hard'
   ? tr('Each object has a new grip. The repeat uses the same grip on the same eight layouts.',
        '三件物体各选出一种新抓法。复跑沿用相同抓法和同一批常规布局。')
   : study==='vision'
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
