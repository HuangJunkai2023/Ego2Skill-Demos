'use strict';
(()=>{
 if(typeof followupCounts==='undefined'||typeof retestMatrix==='undefined'||typeof cartonStudy==='undefined')return;
 const second=typeof viewCounts!=='undefined';
 const sets=second?[followupCounts,viewCounts]:[followupCounts];
 const keys=['valve','delivered','released','full'];
 const metrics=[['Tap closed','关阀成功'],['Dry delivery','干燥交付'],['Released on mat','放稳松手'],['Full task','完整任务']];
 const labels=[['Original','原始'],['Wrist change','手腕调整'],['Camera-guided','视觉调整']];
 const clocks=['offline','realtime'],names=[['Paused clock','暂停计时'],['Real time','实时计时']];
 const rounds=sets.length+1;
 const blocks=clocks.map((_,i)=>retestMatrix.slice(i*15,i*15+15));
 const sum=(rows,fn)=>rows.reduce((s,r)=>s+Number(fn(r)),0);
 function valid(){
  if(retestMatrix.length!==30)return false;
  if(second){
   for(const key of keys){
    const groups=[viewCounts.altered?.[key],viewCounts.unchanged?.[key]];
    if(groups.some(x=>!x||!Number.isInteger(x.n)||x.n<1))return false;
    for(const k of ['n','before','after','rescued','lost']){
     if(groups.some(x=>!Number.isInteger(x[k])||x[k]<0||x[k]>x.n))return false;
     if(sum(groups,x=>x[k])!==sum(clocks,c=>viewCounts[c][key][k]))return false;
    }
    if(groups.some(r=>r.after-r.before!==r.rescued-r.lost||r.rescued>r.n-r.before||r.lost>r.before))return false;
   }
  }
  for(const [c,key] of clocks.entries()){
   const before=cartonStudy.filter(r=>r.arm==='A'&&r.clock===key).sort((x,y)=>x.layout-y.layout);
   if(before.length!==15)return false;
   const block=blocks[c];
   for(const [ix,p] of block.entries()){
    const row=before[ix];
    if(row.layout!==ix+1||p.length!==rounds||row.score!==p[0][0])return false;
    if(p.some(v=>v.length!==5||!Number.isInteger(v[0])||v[0]<0||v[0]>100||v.slice(1).some(z=>z!==0&&z!==1)))return false;
    if(keys.some((k,n)=>p[0][n+1]!==Number(row[k])))return false;
   }
   for(const [a,batch] of sets.entries()){
     const outcome=batch[key];
     for(const [j,m] of keys.entries()){
       const k=j+1,stat=outcome[m];
       const gain=sum(block,p=>!p[0][k]&&p[a+1][k]),loss=sum(block,p=>p[0][k]&&!p[a+1][k]);
       if(stat.n!==15||sum(block,p=>p[0][k])!==stat.before||sum(block,p=>p[a+1][k])!==stat.after||
         stat.rescued!==gain||stat.lost!==loss)return false;
     }
     if(Math.abs(outcome.before-sum(block,p=>p[0][0])/15)>.051||
       Math.abs(outcome.after-sum(block,p=>p[a+1][0])/15)>.051)return false;
   }
  }
  return true;
 }
 if(!valid())return;
 let field=1,selected=second?6:14,old;
 const num=n=>String(n+1).padStart(2,'0');
 const plot=$('changePlot'),slider=$('rtPick');
 function file(){
  const csv=[[t(['Layout','布局']),t(['Clock','时钟']),t(['Rule version','规则组版本']),t(['Score','得分']),...metrics.map(t)]];
  blocks.forEach((b,c)=>b.forEach((p,i)=>p.forEach((r,j)=>csv.push([i+1,t(names[c]),t(labels[j]),...r]))));
  if(old)URL.revokeObjectURL(old);
  const link=$('retestFile');
  old=URL.createObjectURL(new Blob(['\uFEFF',csv.map(row=>row.join(',')).join('\r\n')+'\r\n'],{type:'text/csv;charset=utf-8'}));
  link.href=old;
  link.download='Ego2Skill-retest-'+lang()+'.csv';
 }
 function select(index){
  if(index<0||index>14||!Number.isInteger(index))return;
  selected=index;
  slider.value=selected+1;
  slider.style.setProperty('--pct',(selected*100/14)+'%');
  $('rtNumber').textContent=num(index);
  plot.querySelectorAll('i[data-col]').forEach(cell=>cell.classList.toggle('chosen',Number(cell.dataset.col)===index));
  $('rtScores').innerHTML=blocks.map((b,i)=>{
    const scores=b[index].map(x=>x[0]).join(' → ');
    return '<span>'+t(names[i])+t([' score','得分'])+'<b>'+scores+'</b></span>';
  }).join('');
  slider.setAttribute('aria-valuetext',t(['Layout ','布局 '])+num(index)+', '+blocks.map((b,i)=>t(names[i])+' '+b[index].map((x,j)=>
    t(labels[j])+' '+(x[field+1]?t(['pass','通过']):t(['miss','未通过']))+' '+x[0]).join(', ')).join('. '));
 }
 function row(block,i){
  const cells=block.map((col,j)=>{
    const a=col[0][field+1],b=col[i][field+1];
    const cls=a===b?(b?'rtPass':'rtFail'):(b?'rtGain':'rtLoss');
    const tip=t(['Layout ','布局 '])+num(j)+' · '+t(labels[i])+' · '+(b?t(['Pass','通过']):t(['Miss','未通过']));
    return '<i class="'+cls+'" data-col="'+j+'" title="'+tip+'">'+(a===b?'':b?'+':'−')+'</i>';
  }).join('');
  return '<div class="rtLine"><span>'+t(labels[i])+'</span><div class="rtCells" aria-hidden="true">'+cells+'</div><b>'+
    sum(block,p=>p[i][field+1])+'/15</b></div>';
 }
 function render(){
  const choices=$('changeSelect');
  choices.setAttribute('aria-label',t(['Follow-up outcome','复测指标']));
  const back=choices.contains(document.activeElement);
  choices.innerHTML=[1,0,2,3].map(j=>'<button type="button" data-index="'+j+'" aria-pressed="'+(j===field)+'">'+t(metrics[j])+'</button>').join('');
  if(back)choices.querySelector('[aria-pressed=true]').focus({preventScroll:true});
  choices.onclick=e=>{if(e.target.dataset.index!==undefined){field=Number(e.target.dataset.index);render()}};
  if(second){
   const counts=[0,1,2].map(j=>sum(retestMatrix,r=>r[j][2]));
   $('retestIntro').textContent=t([
    'Across 30 matched runs, the original rule-based approach delivered '+counts[0]+' cartons. A wrist adjustment delivered '+counts[1]+', and a camera-guided approach delivered '+counts[2]+'. Each change was tested separately.',
    '同样的 30 个条件下，原始规则组完成 '+counts[0]+' 次首件交付。单独调整手腕后为 '+counts[1]+' 次，单独按画面调整路线后为 '+counts[2]+' 次。两项改动各自与原始组对照。']);
   $('pathQuestion').textContent=t(metrics[field])+t([' · Original → Camera-guided',' · 原始 → 视觉调整']);
   $('pathSplit').innerHTML=['altered','unchanged'].map((g,i)=>{
    const r=viewCounts[g][keys[field]];
    const txt=i?t(['Kept route','沿用原路线']):t(['Changed route','调整路线']);
    return '<div><span>'+txt+'</span><b>'+r.before+'/'+r.n+' → '+r.after+'/'+r.n+'</b></div>';
   }).join('');
   $('pathEffect').hidden=false;
  }else $('retestIntro').textContent=t([
   'Giving the wrist more room raised dry deliveries from 17 to 19 in 30 rule-based runs. The hand still stopped before closing the tap in the same 10 cases.',
   '给手腕多留活动余量后，规则组的纸箱交付从 17/30 增至 19/30。原本没关上水龙头的 10 局，复测仍然提前停止。']);
  plot.innerHTML=blocks.map((block,c)=>{
   const changes=sets.map((batch,j)=>{
    const v=batch[clocks[c]][keys[field]];
    return '<p>'+(second?t(labels[j+1])+' · ':'')+t([
     v.rescued+' gained · '+v.lost+' lost · '+(15-v.rescued-v.lost)+' unchanged',
     '新增 '+v.rescued+' 局 · 退步 '+v.lost+' 局 · 不变 '+(15-v.rescued-v.lost)+' 局'])+'</p>';
   }).join('');
   return '<div class="rtBlock"><h3>'+t(names[c])+'</h3>'+Array.from({length:rounds},(_,j)=>row(block,j)).join('')+changes+'</div>';
  }).join('');
  const means=i=>[sets[0][clocks[i]].before,...sets.map(s=>s[clocks[i]].after)].map(n=>n.toFixed(1)).join(' → ');
  $('changeSummary').textContent=t(['Mean score out of 100. Paused clock '+means(0)+'. Real time '+means(1)+'.',
    '满分 100 分。暂停计时组均分 '+means(0)+'，实时计时组 '+means(1)+'。']);
  select(selected);
 }
 slider.oninput=()=>select(+slider.value-1);
 plot.onclick=e=>{if(e.target.dataset.col!==undefined)select(+e.target.dataset.col)};
 function languageUpdate(){render();file()}
 document.addEventListener('showcase-language',languageUpdate);
 languageUpdate();
 $('retest').hidden=false;
 $('rtLink').hidden=false;
})();
