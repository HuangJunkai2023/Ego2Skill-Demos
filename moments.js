'use strict';
(()=>{
 const marks=[["YYYNYYYNNNYYYNNNNUUYYNNYYNNNNNNNNYNNYYYYYUYYNUY","YYYNYYYNYYYYYUUNNUYYYYNYNYUNNNNNNYYYYYYYYUYYNYY","YYYYYYYYYYYYYNUNNYYYYYYYUNNNUNYYYYUYYYYYYUYYYYY"],["YYYNYYYNNNYYYNNNNYUYYNNYYNNNNNNNNYNNYYYYYYYYNUY","YYYNYYYNYYYYYUUNNYYYYYNYNYUNNNNNNYUYYYYYYYYYNUY","YYYYYYYYYYYYYNUNNYYYYYYYUNNNUNYYYYUYYYYYYYYYYUY"]];
 const labels=[['Initial selection','初次选片'],['Best of the shortlist','重排候选'],['Full video search','搜索整段录像']];
 const summary=[['clear','清楚'],['missed','未命中'],['unclear','无法确认']];
 const buttons=[...$('momentReview').querySelectorAll('button')];
 let batch=0;
 function redraw(){
  buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===batch)));
  $('momentReview').setAttribute('aria-label',t(['Which review to show','选择判读轮次']));
  const outcomes=marks[batch];
  $('momentPlot').innerHTML=outcomes.map((letters,k)=>{
   const n=[...'YNU'].map(c=>letters.split(c).length-1);
   const title=t(labels[k]);
   const desc=n.map((v,i)=>t([v+' '+t(summary[i]),t(summary[i])+' '+v+' 段'])).join(t([', ','，']));
   return '<div class="momentRow" role="img" aria-label="'+title+' · '+desc+'"><div>'+title+
    '<b>'+n[0]+'<small> / 47</small></b></div><span aria-hidden="true">'+
    [...letters].map(x=>'<i class="m'+x+'"></i>').join('')+'</span></div>';
  }).join('');
  let gain=0,loss=0;
  for(let i=0;i<outcomes[2].length;i++){
   const before=outcomes[1][i]==='Y',after=outcomes[2][i]==='Y';
   if(after&&!before)gain++;
   if(before&&!after)loss++;
  }
  $('momentPair').textContent=t(['Searching the full videos found '+gain+' openings the shortlist missed, but lost '+loss+' it had caught.',
   '与重排候选相比，搜索全片多找到 '+gain+' 段，也漏掉了原先命中的 '+loss+' 段。']);
 }
 buttons.forEach((b,i)=>b.onclick=()=>{batch=i;redraw()});
 document.addEventListener('showcase-language',redraw);
 redraw();
 $('moments').hidden=false;
})();
