// Ten measured samples of vertical displacement. The lines connect samples only.
(() => {
 const times=[0,5,10,15,20,25,30,35,40,45.95];
 const drops=[
  [0,1.161,2.651,4.142,5.649,7.135,8.743,10.569,12.624,14.982],
  [0,-.255,-.184,-.115,-.032,.045,.123,.205,.293,.398]
 ];
 const graph=$('drift-chart'), slider=$('drift-tick');
 const x=t=>34+388*t/times.at(-1), y=d=>17+8.6*d;
 const draw=(tag,attrs,parent=graph)=>{
  const e=document.createElementNS('http://www.w3.org/2000/svg',tag);
  for(const [field,value] of Object.entries(attrs))e.setAttribute(field,value);
  parent.append(e);
  return e;
 };
 for(const v of [0,5,10,15]){
  draw('path',{d:'M34 '+y(v)+' H422',class:'drift-line'});
  draw('text',{x:23,y:y(v)+5,'text-anchor':'end'}).textContent=v;
 }
 for(const t of [0,15,30,45.95]){
  draw('text',{x:x(t),y:172,'text-anchor':t===0?'start':t>45?'end':'middle'}).textContent=t+' s';
 }
 const cursor=draw('path',{class:'drift-marker'});
 const lines=drops.map((samples,i)=>{
  const g=draw('g',{class:'drift-series-'+i});
  const points=samples.map((v,k)=>[x(times[k]),y(v)]);
  draw('polyline',{points:points.join(' '),fill:'none',stroke:'currentColor','stroke-width':2.4},g);
  return points.map(([cx,cy])=>draw('circle',{cx,cy,r:3.3,fill:'currentColor'},g));
 });
 let prev=9;
 function render(){
  const k=Number(slider.value), t=times[k], unit=tr(' mm',' 毫米'), label=t+tr(' s',' 秒');
  for(const [i,id] of ['drift-a','drift-b'].entries()){
   lines[i][prev].setAttribute('r',3.3);
   lines[i][k].setAttribute('r',5.5);
   $(id).textContent=drops[i][k].toFixed(3)+unit;
  }
  cursor.setAttribute('d','M'+x(t)+' 4 V153');
  $('drift-time').textContent=label;
  $('drift-max').textContent='0.210'+unit;
  slider.setAttribute('aria-valuetext',label+tr(', original ', '，原条件 ')+$('drift-a').textContent+
    tr(', comparison ', '，对照条件 ')+$('drift-b').textContent);
  prev=k;
 }
 slider.addEventListener('input',render);
 document.addEventListener('translate',render);
 $('drift-film').onclick=()=>{
  selected=videos.findIndex(([id])=>id==='regrasp');
  $('detail').showModal();
  loadClip(0);
 };
 render();
})();
