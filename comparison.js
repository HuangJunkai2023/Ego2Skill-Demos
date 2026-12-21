(() => {
 const data=window.HOLD_COMPARISON?.groups, limit=window.HOLD_COMPARISON?.limitN;
 const counts=(a,n,max)=>Array.isArray(a)&&a.length===n&&a.every(v=>Number.isInteger(v)&&v>=0&&v<=max);
 const valid=row=>row&&counts(row.stages,4,96)&&counts(row.progress,7,96)&&counts(row.runs,3,32)
  &&Number.isFinite(row.peakN)&&row.peakN>=0&&Number.isInteger(row.mismatches)&&row.mismatches>=0&&row.mismatches<=96
  &&row.stages.every((n,i)=>!i||n<=row.stages[i-1])
  &&row.stages[3]===row.progress[6]&&row.stages[3]===row.runs.reduce((a,b)=>a+b,0);
 if(!Number.isFinite(limit)||limit<=0||!Array.isArray(data)||data.length!==5||!data.every(valid)||data[0].mismatches!==0)return;
 for(const row of data){
  const a=data[0].stages[0], b=row.stages[0], both=(a+b-row.mismatches)/2;
  if(!Number.isInteger(both)||both<0||both>Math.min(a,b)||both+row.mismatches>96)return;
 }

 const names=()=>tr(['Task only','Key poses','Continuous demo','Adjustable grip','Five-finger feedback'],
                    ['任务','关键点','连续示范','可调握紧程度','五指反馈']);
 const buttons=[...$('training-stages').children];
 let stage=3;
 const node=(tag,content)=>{
  const element=document.createElement(tag);
  if(content!==undefined)element.textContent=content;
  return element;
 };
 function bars(){
  const labels=names();
  const panel=$('training-bars');
  buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===stage)));
  panel.replaceChildren();
  data.forEach((row,i)=>{
   const n=row.stages[stage];
   const line=node('div'),track=node('i'),fill=node('i');
   line.append(node('span',labels[i]),node('strong',n+'/96'),node('span',(100*n/96).toFixed(1)+'%'));
   fill.style.width=(100*n/96)+'%';
   track.append(fill);
   line.append(track);
   panel.append(line);
  });
 }
 function table(id,key,columns){
  const element=$(id);
  const head=node('thead'),body=node('tbody'),title=node('tr');
  for(const text of [tr('Approach','训练方式'),...columns]){
   const label=node('th',text);
   label.scope='col';
   title.append(label);
  }
  head.append(title);
  names().forEach((name,i)=>{
   const row=node('tr'),label=node('th',name);
   label.scope='row';
   row.append(label);
   for(const n of data[i][key]){
    const cell=node('td',n);
    if(key==='progress')cell.style.backgroundColor='rgba(63,116,189,'+(.09+.8*n/96)+')';
    row.append(cell);
   }
   body.append(row);
  });
  element.replaceChildren(head,body);
 }
 function loads(){
  const labels=names(), list=$('training-load-list'), n=data.filter(row=>row.peakN>limit).length;
  const title=$('training-load-title');
  title.textContent=tr((n===5?'All five groups':n+' of five groups')+' exceeded the '+limit+' N target for peak load (P95)',
                       (n===5?'五组':'五组中有 '+n+' 组')+(n===5?'的载荷峰值（P95）均超过':'的载荷峰值（P95）超过')+'项目目标 '+limit+' N');
  title.classList.toggle('above-target',n>0);
  list.replaceChildren();
  data.forEach((row,i)=>{
   const item=node('li',labels[i]);
   const value=node('strong',row.peakN.toFixed(2)+' N');
   value.classList.toggle('above-target',row.peakN>limit);
   item.append(value);
   list.append(item);
  });
  const k=data[4].mismatches;
  $('training-mismatch').textContent=tr('The task-only and five-finger feedback groups had different initial lift outcomes in '+k+' of 96 matched pairs. The final comparison includes those pairs.',
   '任务组和五指反馈组的 96 对尝试中，有 '+k+' 对的初始抬起结果不同。最终对比保留了这些尝试。');
 }
 function render(){
  bars();
  loads();
  table('training-rounds','progress',[0,1,2,3,4,5,6]);
  table('training-runs','runs',tr(['Seed A','Seed B','Seed C'],['种子 A','种子 B','种子 C']));
 }
 buttons.forEach((b,i)=>b.onclick=()=>{stage=i;bars();});
 document.addEventListener('translate',render);
 render();
 $('training-results').hidden=false;
})();
