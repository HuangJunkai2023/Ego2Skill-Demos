
// Compact in-cell charts for every numeric result. Each column shares a scale.
const categories=[
 ['全部',scores.map((_,i)=>i)],['Agent',[23,3,14]],['长时抓持',[0,1,2,10,16,18]],['日用品',[4,5,6,7,12,17]],['逐件表现',[19,20,21,22]],['双臂办公',[8,9]],['其他对照',[11,13,15]]
];
function filterBy(n){
 const subset=categories[n][1];
 [...$('filters').children].forEach((btn,i)=>btn.setAttribute('aria-pressed',String(n===i)));
 sections.forEach((d,i)=>{d.hidden=!subset.includes(i);d.open=n!==0&&i===subset[0]});
 $('expand').textContent=allOpen()?'收起全部':'展开全部';
}
$('filters').innerHTML=categories.map(([label])=>'<button>'+label+'</button>').join('');
[...$('filters').children].forEach((btn,i)=>btn.onclick=()=>filterBy(i));
function chartNumbers(v) {
 const str=String(v).replace(/^＋/,'');
 const fractions=[...str.matchAll(/(\d+)\/(\d+)/g)];
 if(fractions.length)return fractions.map(x=>({n:+x[1],d:+x[2]}));
 if(/^\d+(\.\d+)?(%| 秒)?$/.test(str))return [{n:parseFloat(str),d:str.includes('%')?100:null}];
 return [];
}
sections.forEach((section,k)=>{
 const s=scores[k];
 const maxima=s.labels.map((key,c)=>c===0?0:key.includes('AUROC')?1:Math.max(1,...s.rows.flatMap(row=>chartNumbers(row[c]).map(p=>p.n))));
 const note=[];
 section.querySelectorAll('tbody tr').forEach((tr,i)=>{
   tr.querySelectorAll('td').forEach((td,j)=>{
     const vals=chartNumbers(s.rows[i][j+1]);
     if(!vals.length)return;
     const column=s.labels[j+1];
     const warning=/误报|漏报|超限|重抓|需重试|耗时/.test(column);
     let graph=document.createElement('div');graph.className='spark';
     vals.forEach(({n,d},m)=>{
       const top=d||maxima[j+1];
       if(!d&&!column.includes('AUROC')&&!note.includes(column))note.push(column);
       const cells=d&&d<=12?' segmented':'';
       const ink=warning?'#f8b071':vals.length===2&&m===0?'#8da3bc':column.includes('初版')||column==='早期对照'||column==='起点版本'?'#91a8bd':'#65dfc4';
       graph.insertAdjacentHTML('beforeend','<span class="track'+cells+'" style="--steps:'+top+'"><i style="width:'+100*n/top+'%;background:'+ink+'"></i></span>');
     });
     td.append(graph);
   });
 });
 if(note.length)section.querySelector('p').append(' '+note.join('、')+'按本列最大值绘制。');
 const table=section.querySelector('.table');
 if(k>=19&&k<=22)table.classList.add('objects');
 if(k===9)section.querySelector('p').append(' 成对的横条上方为初版，下方为新版。');
 if(k===11){
   const figure=document.createElement('figure');
   figure.className='trends';
   const colors=['#79eacf','#b7a4fd','#ffba72','#57bfff'];
   figure.innerHTML=s.rows.map((r,i)=>{
     const values=r.slice(1).map(v=>Number(v.split('/')[0]));
     const points=values.map((n,j)=>[16+j*53,87-n*0.76]);
     return '<div style="color:'+colors[i]+'"><b>组 '+r[0]+'</b><svg viewBox="0 0 192 100" aria-hidden="true"><path stroke="#344856" d="M0 87H192M0 51H192M0 14H192" /><polyline fill="none" stroke="currentColor" stroke-width="2.4" points="'+points.map(p=>p.join(',')).join(' ')+'"/>'+points.map(([x,y],j)=>'<circle fill="currentColor" r="3.5" cx="'+x+'" cy="'+y+'"/><text fill="currentColor" x="'+x+'" y="'+(y-9)+'" text-anchor="middle" font-size="13">'+values[j]+'</text>').join('')+'</svg></div>';
   }).join('');
   table.before(figure);
 }
});
filterBy(0);
const chain=document.createElement('div');
chain.id='chain';
$('highlights').after(chain);
const flows=['16 件缩放','37 件额外缩放','8 件原尺寸','12 件工具与玩具'];
chain.innerHTML='<div class="chainhead"><div><h3>抬起之后，哪一步最难？</h3><p>每格代表一次测试。选一列，查看通过该项的次数。</p></div><select aria-label="选择物体组">'+flows.map((v,i)=>'<option value="'+i+'">'+v+'</option>').join('')+'</select></div><div id="matrix"></div><div id="readout" aria-live="polite"></div>';
const picker=chain.querySelector('select');
function matrix(){
 const k=Number(picker.value);
 const {labels,rows}=scores[4+k];
 const n=+rows[0][1].split('/')[1];
 const a=rows[0].slice(1).map(v=>parseInt(v)),b=rows.at(-1).slice(1).map(v=>parseInt(v));
 $('matrix').innerHTML=b.map((x,i)=>'<button><span>'+labels[i+1]+'</span><strong>'+x+'<small> / '+n+'</small></strong><span class="dots" style="--cols:'+Math.ceil(Math.sqrt(n))+'">'+Array.from({length:n},(_,j)=>'<i class="'+(j<x?'lit':'')+'"></i>').join('')+'</span></button>').join('');
 function describe(i){
   const pct=(b[i]/n*100).toFixed(1);
   $('readout').innerHTML='<span>'+labels[i+1]+'，初版 '+a[i]+' 次，新版 '+b[i]+' 次，达成率 '+pct+'%。</span><button>查看逐件表现</button>';
   $('readout').querySelector('button').onclick=()=>{filterBy(4);const target=sections[19+k];sections[19].open=false;target.open=true;target.scrollIntoView({block:"start"})};
   [...$('matrix').children].forEach((el,j)=>el.setAttribute('aria-pressed',String(i===j)));
 }
 [...$('matrix').children].forEach((el,i)=>el.onclick=()=>describe(i));
 describe(3);
}
picker.onchange=matrix;
matrix();
