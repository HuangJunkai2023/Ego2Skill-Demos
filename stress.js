// Read the chart directly from the same localized rows as the full results.
(() => {
 const conditions = [
  ['all','All','全部','Four conditions per layout. Each push lasts 0.1 seconds.','每个布局测试四种条件。每次推力持续 0.1 秒。'],
  ['still','Still','无干扰','55 g object, no external pushes.','物体质量 55 克，不施加外力。'],
  ['pulse','Pushed','受推','55 g object, pushed at 10 and 30 seconds.','物体质量 55 克，在第 10 和 30 秒受推。'],
  ['heavy','Heavier','加重','95 g object, with the same two pushes.','物体加重至 95 克，受到同样两次推力。'],
  ['slick','Slippery','低摩擦','55 g object with lower friction and the same two pushes.','55 克物体表面摩擦减小，受到同样两次推力。']
 ];
 let selected = 0;
 function compare() {
  const [id,,,en,cn] = conditions[selected];
  const index = scores.findIndex(s => s.id==='transfer-stress-'+id);
  $('stress-open').dataset.score=index;
  $('stress-context').textContent=tr(en,cn);
  [...$('stress-switch').children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===selected)));
  const rows=tr(resultsEN,scores)[index].rows;
  $('stress-bars').innerHTML='<div class="stress-key"><span>'+tr('Grip','抓法')+'</span><span>'+tr('Placed','最终放稳')+'</span><span>'+tr('Force P95','力 P95')+'</span></div>'+
   rows.map(r=>{
    const [n,total]=r[5].split('/').map(Number), pc=100*n/total;
    return '<div class="stress-bar"><b>'+r[0]+'</b><div><span>'+r[5]+'</span><strong>'+pc.toFixed(1)+'%</strong><i><em style="width:'+pc+'%"></em></i></div><span>'+Number(r[6]).toFixed(1)+' N</span></div>';
   }).join('');
 }
 const range=$('stress-time');
 const y=mm=>180-1.8*mm;
 const line=(v,i)=>'<polyline fill="none" stroke="'+(i?'#8ec6ff':'#ffc383')+'" stroke-width="3" points="'+v.map((h,t)=>t+','+y(h)).join(' ')+'"/>';
 $('stress-curves').innerHTML='<path d="M0 180H500 M0 0H500" fill="none" stroke="#343e50"/>'+
  '<path d="M0 90H500" stroke="#8596af" stroke-dasharray="5 5"/>'+
  '<path d="M100 0V200M300 0V200" stroke="#b7c7e5" stroke-width="2" opacity=".6"/>'+
  line(holdMotion[1],1)+line(holdMotion[0],0)+
  '<g id="stress-pointer"><path d="M0 0V200" stroke="#fff" stroke-width="1.4"/>'+
  '<circle r="6" fill="#8ec6ff" stroke="#060d1d"/><circle r="5" fill="#ffc383" stroke="#060d1d"/></g>';
 function scrub() {
  const i=Number(range.value), a=holdMotion[0][i], b=holdMotion[1][i];
  const seconds=(i/10).toFixed(1)+tr(' s',' 秒');
  $('stress-pointer').setAttribute('transform','translate('+i+' 0)');
  [...$('stress-pointer').querySelectorAll('circle')].forEach((point,j)=>point.setAttribute('cy',y(j?a:b)));
  $('stress-now').textContent=seconds;
  $('height-a').textContent=a+' mm';
  $('height-b').textContent=b+' mm';
  range.setAttribute('aria-valuetext',tr(seconds+', updated '+a+' mm, firmer '+b+' mm',seconds+'，更新版 '+a+' 毫米，加力版 '+b+' 毫米'));
  $('stress-event').textContent=i<100 ?
   tr('Both grips lifted the airplane. The first push comes at 10 s.','两版都已抬起飞机，第一次推力将在第 10 秒到来。') : i<300 ?
   tr('Both grips keep the airplane above the threshold after the first push.','第一次受推后，两版的高度都保持在门槛以上。') :
   tr('After the second push, the updated grip drops below 50 mm by 30.2 s. The firmer grip holds for 50 s and completes the placement.','第二次受推后，更新版在第 30.2 秒已跌破 50 毫米。加力版保持满 50 秒，随后放稳。');
 }
 range.oninput=scrub;
 for (const [id,t] of [['stress-first',102],['stress-last',302]]) {
  $(id).onclick=()=>{range.value=t;scrub()};
 }
 function localizeStress(){
  $('stress-switch').replaceChildren(...conditions.map(([,en,cn],i)=>{
   const b=document.createElement('button');
   b.textContent=tr(en,cn);
   b.onclick=()=>{selected=i;compare()};
   return b;
  }));
  compare();
  scrub();
 }
 document.addEventListener('translate',localizeStress);
 localizeStress();
})();
