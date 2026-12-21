// The chart compares the same 32 starting conditions in both rows.
(() => {
 const data=window.GRIP_RESULTS;
 const has=(a,n)=>Array.isArray(a)&&a.length===n;
 const count=(a,code)=>[...a].filter(v=>v===code).length;
 const complete=rows=>has(rows,2)&&rows.every(set=>has(set,7)&&set.every(values=>
  has(values,4)&&values.every((n,i)=>Number.isInteger(n)&&n>=0&&n<=(i?values[i-1]:32))));
 if(!data||!complete(data.first)||!complete(data.retest)||!has(data.pairs,2)||
    !has(data.changed,4)||!data.changed.every(x=>typeof x==='boolean')) return;
 const objects=()=>tr(['Banana','Sponge','Power drill','Clamp'],['香蕉','海绵','电钻','夹具']);
 for (const [i,seq] of data.pairs.entries()) {
  if(!has(seq,4)||!seq.every(s=>typeof s==='string'&&/^[0123]{8}$/.test(s))) return;
  const codes=seq.join('');
  if(data.retest[i][0][3]!==count(codes,'2')+count(codes,'3')||
     data.retest[i][6][3]!==count(codes,'1')+count(codes,'3'))return;
 }

 const node=(tag,value)=>{
  const el=document.createElement(tag);
  el.textContent=value;
  return el;
 };
 const conditions=[...$('grips-conditions').children];
 let condition=0;
 function rates(original,chosen) {
  const panel=$('grips-rates');
  panel.replaceChildren();
  [original,chosen].forEach((n,i)=>{
   const bar=node('div','');
   const title=node('div',i?tr('Selected per object','按物品选择'):tr('Original grip','原抓法'));
   title.append(node('strong',n+'/32'),node('span',Number((n*100/32).toFixed(1))+'%'));
   const track=node('i','');
   const fill=node('i','');
   fill.style.width=n*100/32+'%';
   track.append(fill);
   bar.append(title,track);
   panel.append(bar);
  });
  const changed=objects().filter((_,i)=>data.changed[i]);
  $('grips-changes').textContent=!changed.length?tr('All four objects kept the original grip. This is a repeat test.',
   '四件物品均沿用原抓法，两组为同一抓法的重复测试。'):changed.length===4?
   tr('All four objects changed grips.','四件物品均更换了抓法。'):
   tr('New grip for the '+new Intl.ListFormat('en').format(changed.map(s=>s.toLowerCase()))+
      '. Differences on the other objects reflect repeat runs with the same grip.',
      '仅'+changed.join('、')+'更换了抓法。其余物品沿用原抓法，成绩差异反映复测波动。');
 }

 function pairs(rows) {
  const names=objects();
  const labels=tr(['Neither','Selected only','Original only','Both placed'],
                  ['均未放稳','仅选定抓法放稳','仅原抓法放稳','均放稳']);
  const mark=i=>{
   const cell=node('span',['×','+','−','✓'][i]);
   cell.className='grip-mark gm-'+i;
   return cell;
  };
  const chart=$('grips-pairs');
  const top=node('div','');
  top.append(node('span',tr('Layout','布局')));
  for(let n=1;n<=8;n++)top.append(node('span',n));
  chart.replaceChildren(top);
  rows.forEach((seq,k)=>{
   const row=node('div','');
   row.append(node('span',names[k]));
   [...seq].forEach((v,i)=>{
    const cell=mark(v);
    const title=[names[k],tr('Layout ','布局 ')+(i+1),labels[v]].join(' · ');
    cell.title=title;
    cell.setAttribute('role','img');
    cell.setAttribute('aria-label',title);
    row.append(cell);
   });
   chart.append(row);
  });
  const legend=$('grips-legend');
  legend.replaceChildren();
  for (const code of ['3','1','2','0']) {
   const key=node('li',labels[code]+' · '+count(rows.join(''),code));
   key.prepend(mark(code));
   legend.append(key);
  }
 }

 function table(rows,retest) {
  const names=tr(['Original','Grip A','Grip B','Firm','Medium','Light',retest?'Selected per object':'Original repeat'],
                 ['原抓法','抓法 A','抓法 B','紧握','适中','轻握',retest?'按物品选择':'原抓法复测']);
  const title=retest?tr('New layouts','新布局复测'):tr('First layouts','首批筛选');
  const tbl=document.createElement('table');
  tbl.createCaption().textContent=title+' · '+conditions[condition].textContent;
  const head=tbl.createTHead().insertRow();
  for(const name of tr(['Grip','Lifted','Held','Carried','Placed'],['抓法','抬起','保持','搬运','放稳'])) {
   const col=node('th',name);
   col.scope='col';head.append(col);
  }
  const body=tbl.createTBody();
  rows.forEach((values,i)=>{
   const row=body.insertRow();
   const name=node('th',names[i]);
   name.scope='row';row.append(name);
   for (const n of values) row.insertCell().textContent=n;
  });
  return tbl;
 }

 function render() {
  conditions.forEach((b,i)=>b.setAttribute('aria-pressed',String(condition===i)));
  const rows=data.retest[condition];
  rates(rows[0][3],rows[6][3]);
  pairs(data.pairs[condition]);
  $('grips-tables').replaceChildren(table(data.first[condition],false),table(rows,true));
 }
 conditions.forEach((b,i)=>b.onclick=()=>{condition=i;render()});
 document.addEventListener('translate',render);
 render();
 $('grips').hidden=false;
})();
