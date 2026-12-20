(() => {
const featuredZH=[
 ['长时抓持','50 秒后，能放稳多少次？','6 种已知配置，每种 40 个新布局。新版有 44 次重抓，重抓后重新计满 50 秒。',0,[['完成搬运',189,229,240],['保持满 50 秒',196,234,240]]],
 ['新外形','换了尺寸和截面，还能搬吗？','32 种留出配置，每种 5 组扰动。下方两类合计 160 次。',2,[['全部配置',128,141,160],['新尺寸',53,56,70],['新截面',75,85,90]]],
 ['早期日用品测试','抬起来以后，能拿住多久？','早期独立测试，条件与本次复测不同。16 件缩放日用品，每件测试 4 次。新版首次全部抬起，最终放稳 15 次。',4,[['首次抬起',50,64,64],['保持 1 秒',47,58,64],['保持 50 秒',24,29,64],['最终放稳',13,15,64]]],
 ['位置变化','第二件移位后，还能找到吗？','第一件放下后，第二件被挪动 24 毫米。无干扰时两版均完成 20 次。',3,[['移位后完成',9,19,20],['无干扰完成',20,20,20]]],
 ['双臂办公','七步办公能连续做完吗？','DexArena 指定任务。三批新场景分开报告，最后两批两版持平。',9,[['首次复测',17,18,18],['第二批',18,18,18],['第三批',18,18,18]]]
];

const featuredEN=[
 ['Long holds','How many transfers succeed after 50 seconds?','Six known geometries with 40 new layouts each. The updated system regrasped 44 times. Each regrasp restarted the clock.',['Completed','Held 50 s']],
 ['New geometry','Does the grasp transfer to new shapes?','Five layouts for each of 32 held-out configurations, including new sizes and cross sections.',['All shapes','New sizes','New sections']],
 ['Earlier object test','What happens after lift-off?','This earlier test used different conditions. Four layouts for each of 16 scaled objects. The updated system lifted every object at first, then placed 15 out of 64.',['First lift','Held 1 s','Held 50 s','Placed']],
 ['Displacement','Can the hand find a moved object?','The second object shifted 24 mm after the first placement. Both versions completed all 20 undisturbed trials.',['After shift','Undisturbed']],
 ['Office','Can two hands finish all seven steps?','Three separate batches of new scenes in one DexArena task. Both versions tied in the last two batches.',['Retest 1','Retest 2','Retest 3']]
].map(([name,title,caption,labels],k)=>[name,title,caption,featuredZH[k][3],featuredZH[k][4].map((r,i)=>[labels[i],...r.slice(1)])]);
let tab=0,category=0,objectSet=0,stageIndex=3;
let placementSet=0,placementStage=2;

// Summaries and the object chart use the same rows as the score tables.
function renderPlacements(data, openRow) {
 const buttons = [...$('placement-sets').children];
 const versionNames = [tr('Baseline','初版'),tr('Updated','新版')];
 const phases = tr(['Lifted','Held 50 s','Placed'], ['首次抬起','保持 50 秒','最终放稳']);
 const indexOf = key => scores.findIndex(s=>s.id===key);
 const metricColumns = [1,3,5];
 const metrics = tr(['Lift success','50-second hold success','Placement success'],['抬升成功率','保持满 50 秒的比例','放稳成功率']);
 const percent = value => {
  const [n,total] = value.split('/').map(Number);
  return 100*n/total;
 };

 function cell(value) {
  const [n,total] = value.split('/').map(Number);
  const marks = Array.from({length:total}, (_,i)=>'<i'+(i<n?' class="filled"':'')+'></i>').join('');
  return '<td><span class="placement-marks" aria-hidden="true">'+marks+'</span>'+n+'</td>';
 }
 function drawItems(items, summary) {
  const i = placementStage;
  const start = 1 + i*2;
  const parts = [items.rows.slice(0,8), items.rows.slice(8)];
  const title = phases[i];
  const [a,b] = summary.rows.map(row=>percent(row[metricColumns[i]]));
  const before = a.toFixed(2)+'%', after = b.toFixed(2)+'%', diff = (b-a).toFixed(2);
  $('placement-note').textContent = metrics[i]+tr(
   ' rose from '+before+' to '+after+' (+'+diff+' percentage points). All four gains came from the cracker box.',
   '从 '+before+' 增至 '+after+'，提高了 '+diff+' 个百分点。新增的 4 次成功都来自饼干盒。'
  );
  $('placement-map').innerHTML='<div class="placement-key"><strong>'+title+'</strong><span>'+tr('Successes in four trials per item','每件 4 次测试中的成功次数')+'</span></div><div class="placement-columns">'+parts.map(rows=>
   '<table aria-label="'+items.title+' · '+title+'"><thead><tr><th scope="col">'+items.labels[0]+'</th>'+versionNames.map(v=>'<th scope="col">'+v+'</th>').join('')+'</tr></thead><tbody>'+
   rows.map(row=>'<tr'+(row[start]!==row[start+1]?' class="placement-changed"':'')+'><th scope="row">'+row[0]+'</th>'+cell(row[start])+cell(row[start+1])+'</tr>').join('')+'</tbody></table>'
  ).join('')+'</div>';
  [...$('placement-stages').querySelectorAll('button')].forEach((node,j)=>node.setAttribute('aria-pressed',String(i===j)));
 }
 function chooseSet(i) {
  placementSet=i;
  buttons.forEach((button,j)=>button.setAttribute('aria-pressed',String(i===j)));
  const slug = i===0?'repeat':'fresh';
  const key = indexOf('transfer-'+slug);
  const summary = data[key], items = data[indexOf('items-'+slug)];
  $('placement-context').textContent = i===0
   ? tr('The hand tried 16 scaled objects in four familiar layouts each, using the original starting grips.','16 件缩放日用品，每件沿用 4 个已测布局和原有起抓姿势。')
   : tr('The same 16 objects in four new layouts each. The hand used a standard starting grip.','同样的 16 件缩放日用品，每件换用 4 个新布局，采用统一的起抓姿势。');
  $('placement-stages').innerHTML='<div><span>'+tr('Select a stage','选择阶段')+'</span>'+versionNames.map(v=>'<span>'+v+'</span>').join('')+'</div>'+
    phases.map((label,j)=>{
     const counts = summary.rows.map(row=>row[metricColumns[j]]);
     const name = label+', '+versionNames.map((v,k)=>v+' '+counts[k]).join(', ');
     return '<button aria-controls="placement-map" aria-label="'+name+'"><span>'+label+'</span>'+counts.map(n=>'<b>'+n+'</b>').join('')+'</button>';
    }).join('');
  [...$('placement-stages').querySelectorAll('button')].forEach((button,j)=>button.onclick=()=>{placementStage=j;drawItems(items,summary)});
  $('placement-more').onclick=()=>openRow(key);
  drawItems(items,summary);
 }
 buttons.forEach((button,i)=>button.onclick=()=>chooseSet(i));
 $('placement-recovery').onclick=()=>openRow(indexOf('transfer-recovery'));
 chooseSet(placementSet);
}

function render(){
const previous=new Set(Array.from($('bench').querySelectorAll('details[open]'),d=>Number(d.dataset.score)));
$('chain')?.remove();
const data=tr(resultsEN,scores);
$('evaluation-count').textContent=tr('All '+data.length+' evaluations','全部 '+data.length+' 组评测');
const featured=tr(featuredEN,featuredZH);
const base=tr('Baseline','初版'),updated=tr('Updated','新版');
const expandLabel=()=>allOpen()?tr('Collapse all','收起全部'):tr('Expand all','展开全部');
$('highlights').innerHTML='<div class="tabs">'+featured.map(a=>'<button>'+a[0]+'</button>').join('')+'</div><div id="chart" aria-live="polite"></div>';
function showChart(i){
 tab=i;
 const [,title,caption,index,rows]=featured[i];
 [...document.querySelectorAll('.tabs button')].forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));
 $('chart').innerHTML='<div><h3>'+title+'</h3><p>'+caption+'</p><button id="openrow">'+tr('View details','查看该组明细')+'</button></div><div class="plot"><div class="legend"><span>'+base+'</span><span>'+updated+'</span></div>'+rows.map(([label,a,b,n])=>'<div class="group"><strong>'+label+'</strong><div>'+[a,b].map((x,k)=>'<div class="row"><div class="track"><i style="width:'+x/n*100+'%"></i></div><span>'+(k?updated:base)+' '+x+'/'+n+'</span><b>'+(x/n*100).toFixed(1)+'%</b></div>').join('')+'</div></div>').join('')+'</div>';
 $('openrow').onclick=()=>openRow(index);
}
document.querySelectorAll('.tabs button').forEach((b,i)=>b.onclick=()=>showChart(i));
$('bench').innerHTML=data.map(({title,summary,notes,labels,rows})=>'<details><summary><strong>'+title+'</strong><span>'+summary+'</span></summary><div class="table"><table aria-label="'+title+'"><thead><tr>'+labels.map(l=>'<th scope="col">'+l+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map((v,j)=>j?'<td>'+v+'</td>':'<th scope="row">'+v+'</th>').join('')+'</tr>').join('')+'</tbody></table></div><p>'+notes+'</p></details>').join('');
const sections=[...$('bench').children];
function openRow(index,filter=0) {
 filterBy(filter);
 const target=sections[index];
 sections.forEach(d=>d.open=d===target);
 target.scrollIntoView({block:'start'});
 target.querySelector('summary').focus({preventScroll:true});
}
const allOpen=()=>sections.filter(d=>!d.hidden).every(d=>d.open);
sections.forEach(d=>d.ontoggle=()=>{$('expand').textContent=expandLabel()});
$('expand').onclick=()=>{let flag=!allOpen();sections.filter(d=>!d.hidden).forEach(d=>d.open=flag)};
showChart(tab);

// Compact in-cell charts for every numeric result. Each column shares a scale.
const keysWith = prefix => scores.flatMap((s,i)=>s.id?.startsWith(prefix)?[i]:[]);
const transferRows = keysWith('transfer-'),itemRows = keysWith('items-');
// Show recent comparisons first and retain the score indices used by existing charts.
const recent = [...new Set([...keysWith('transfer-stress-'),...keysWith('items-stress-'),...transferRows,...itemRows])];
const order = [...recent,...scores.map((_,i)=>i).filter(i=>!recent.includes(i))];
sections.forEach((d,i)=>d.dataset.score=i);
$('bench').replaceChildren(...order.map(i=>sections[i]));
const categories=[
 ['全部',scores.map((_,i)=>i)],['Agent',[23,3,14]],['长时抓持',[0,1,2,10,16,18,...transferRows]],['日用品',[...transferRows,4,5,6,7,12,17]],['逐件表现',[...itemRows,19,20,21,22]],['双臂办公',[8,9]],['其他对照',[11,13,15]]
];
const groupNames=tr(['All','Agents','Long holds','Everyday objects','By object','Office','Other tests'],categories.map(c=>c[0]));
function filterBy(n){
 category=n;
 const subset=categories[n][1];
 [...$('filters').children].forEach((btn,i)=>btn.setAttribute('aria-pressed',String(n===i)));
 const first = order.find(i=>subset.includes(i));
 sections.forEach((d,i)=>{d.hidden=!subset.includes(i);d.open=n!==0&&i===first});
 $('expand').textContent=expandLabel();
}
$('filters').innerHTML=groupNames.map((label)=>'<button>'+label+'</button>').join('');
[...$('filters').children].forEach((btn,i)=>btn.onclick=()=>filterBy(i));
function chartNumbers(v) {
 const str=String(v).replace(/^＋/,'');
 const fractions=[...str.matchAll(/(\d+)\/(\d+)/g)];
 if(fractions.length)return fractions.map(x=>({n:+x[1],d:+x[2]}));
 if(/^\d+(\.\d+)?(%| 秒)?$/.test(str))return [{n:parseFloat(str),d:str.includes('%')?100:null}];
 return [];
}
sections.forEach((section,k)=>{
 const s=data[k];
 const maxima=s.labels.map((key,c)=>c===0?0:key.includes('AUROC')?1:Math.max(1,...scores[k].rows.flatMap(row=>chartNumbers(row[c]).map(p=>p.n))));
 const note=[];
 section.querySelectorAll('tbody tr').forEach((tr,i)=>{
   tr.querySelectorAll('td').forEach((td,j)=>{
     const vals=chartNumbers(scores[k].rows[i][j+1]);
     if(!vals.length)return;
     const column=scores[k].labels[j+1];
     const warning=/误报|漏报|超限|重抓|需重试|耗时|峰值接触力/.test(column);
     let graph=document.createElement('div');graph.className='spark';
     vals.forEach(({n,d},m)=>{
       const top=d||maxima[j+1];
       if(!d&&!column.includes('AUROC')&&!note.includes(s.labels[j+1]))note.push(s.labels[j+1]);
       const cells=d&&d<=12?' segmented':'';
       const ink=warning?'#f8b071':vals.length===2&&m===0?'#8da3bc':column.includes('初版')||column==='早期对照'||column==='起点版本'?'#91a8bd':'#82b4ff';
       graph.insertAdjacentHTML('beforeend','<span class="track'+cells+'" style="--steps:'+top+'"><i style="width:'+100*n/top+'%;background:'+ink+'"></i></span>');
     });
     td.append(graph);
   });
 });
 if(note.length)section.querySelector('p').append(tr(' Columns scaled to their own maximum include '+note.join(', ')+'.',' '+note.join('、')+'按本列最大值绘制。'));
 const table=section.querySelector('.table');
 if((k>=19&&k<=22)||itemRows.includes(k))table.classList.add('objects');
 if(k===9)section.querySelector('p').append(tr(' Paired bars show the baseline above the updated version.',' 成对的横条上方为初版，下方为新版。'));
 if(k===11){
   const figure=document.createElement('figure');
   figure.className='trends';
   const colors=['#79eacf','#b7a4fd','#ffba72','#57bfff'];
   figure.innerHTML=s.rows.map((r,i)=>{
     const values=r.slice(1).map(v=>Number(v.split('/')[0]));
     const points=values.map((n,j)=>[16+j*53,87-n*0.76]);
     return '<div style="color:'+colors[i]+'"><b>'+tr('Group ','组 ')+r[0]+'</b><svg viewBox="0 0 192 100" aria-hidden="true"><path stroke="#344856" d="M0 87H192M0 51H192M0 14H192" /><polyline fill="none" stroke="currentColor" stroke-width="2.4" points="'+points.map(p=>p.join(',')).join(' ')+'"/>'+points.map(([x,y],j)=>'<circle fill="currentColor" r="3.5" cx="'+x+'" cy="'+y+'"/><text fill="currentColor" x="'+x+'" y="'+(y-9)+'" text-anchor="middle" font-size="13">'+values[j]+'</text>').join('')+'</svg></div>';
   }).join('');
   table.before(figure);
 }
});
renderPlacements(data,openRow);
$('stress-open').onclick=()=>openRow(Number($('stress-open').dataset.score));
filterBy(category);
sections.forEach((d,i)=>d.open=previous.has(i));
$('expand').textContent=expandLabel();
const chain=document.createElement('div');
chain.id='chain';
$('highlights').after(chain);
const flows=tr(['16 scaled items','37 more scaled items','8 native-size items','12 tools and toys'],['16 件缩放','37 件额外缩放','8 件原尺寸','12 件工具与玩具']);
chain.innerHTML='<div class="chainhead"><div><h3>'+tr('Where did earlier transfers fail?','早期测试中，哪一步最难？')+'</h3><p>'+tr('Each tile represents one trial. Select a stage to compare the counts.','每格代表一次测试。选一列，查看通过该项的次数。')+'</p></div><select aria-label="'+tr('Select object set','选择物体组')+'">'+flows.map((v,i)=>'<option value="'+i+'">'+v+'</option>').join('')+'</select></div><div id="matrix"></div><div id="readout" aria-live="polite"></div>';
const picker=chain.querySelector('select');
picker.value=objectSet;
function matrix(){
 const k=Number(picker.value);
 const {labels,rows}=data[4+k];
 objectSet=k;
 const n=+rows[0][1].split('/')[1];
 const a=rows[0].slice(1).map(v=>parseInt(v)),b=rows.at(-1).slice(1).map(v=>parseInt(v));
 $('matrix').innerHTML=b.map((x,i)=>'<button><span>'+labels[i+1]+'</span><strong>'+x+'<small> / '+n+'</small></strong><span class="dots" style="--cols:'+Math.ceil(Math.sqrt(n))+'">'+Array.from({length:n},(_,j)=>'<i class="'+(j<x?'lit':'')+'"></i>').join('')+'</span></button>').join('');
 function describe(i){
   stageIndex=i;
   const pct=(b[i]/n*100).toFixed(1);
   const result=tr(' · Baseline '+a[i]+', updated '+b[i]+' ('+pct+'%).','，初版 '+a[i]+' 次，新版 '+b[i]+' 次，达成率 '+pct+'%。');
   $('readout').innerHTML='<span>'+labels[i+1]+result+'</span><button>'+tr('View by object','查看逐件表现')+'</button>';
   $('readout').querySelector('button').onclick=()=>openRow(19+k,4);
   [...$('matrix').children].forEach((el,j)=>el.setAttribute('aria-pressed',String(i===j)));
 }
 [...$('matrix').children].forEach((el,i)=>el.onclick=()=>describe(i));
 describe(stageIndex);
}
picker.onchange=()=>{stageIndex=3;matrix()};
matrix();

 const links=document.querySelectorAll('.download');
 links[0].href=tr('agents-en.csv','agents.csv');
 links[1].href=tr('results-en.csv','results.csv');
}
document.addEventListener('translate',render);
render();
})();
