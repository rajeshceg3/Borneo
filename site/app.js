(()=>{'use strict';
const D=window.BORNEO_DATA,S=D.species,$=s=>document.querySelector(s);
const ICON=window.BORNEO_ART;
const sheet=$('#sheet'),body=document.body;
let i=-1,map=null,markers={};
const h=x=>String(x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const SHORT={orangutan:'Orangutan',elephant:'Elephant',proboscis:'Proboscis monkey',leopard:'Clouded leopard',hornbill:'Hornbill'};
const rm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
function rail(){return '<div class="rail" role="group" aria-label="Five animals">'+S.map((s,k)=>'<button type="button" class="dot" data-i="'+k+'" aria-label="'+h(s.name)+'" aria-pressed="'+(k===i)+'">'+ICON[s.id]+'</button>').join('')+'</div>'}
function render(){
 const t=body.dataset.time;let x;
 if(i<0){
  x='<p class="step">Borneo</p><p class="q">Five animals, one island of forest.</p><p class="felt">'+h(D.open[t])+'</p>'+rail()+'<div class="row"><button class="btn primary" data-act="next" type="button">Meet them</button></div>';
 }else{
  const s=S[i],last=i===S.length-1,f=D.felt[s.id];
  x='<div class="cardhead"><span class="art">'+ICON[s.id]+'</span><div><h2>'+h(s.name)+'</h2><p class="sci">'+h(s.sci)+'</p></div></div>'+
  '<p class="felt">'+h(f[t])+'</p>'+
  '<p class="small"><span class="badge '+s.status+'">'+s.status+'</span> '+h(D.status[s.status])+'. Lives in '+h(s.habitat.toLowerCase())+'.</p>'+rail()+
  '<div class="row"><button class="btn" data-act="prev" type="button">Back</button><button class="btn primary" data-act="'+(last?'home':'next')+'" type="button">'+(last?'The whole island':'Next: '+h(SHORT[S[i+1].id]))+'</button></div>'+
  '<p class="small srcs"><a class="src" href="'+s.src+'" target="_blank" rel="noopener noreferrer">'+h(s.srcName)+' &#8599;</a><a class="src" href="'+f.src+'" target="_blank" rel="noopener noreferrer">'+h(f.srcName)+' &#8599;</a></p>';
 }
 sheet.innerHTML=x;updateMarkers();cue();
 $('#status').textContent=i<0?'The island':S[i].name;
}
function cue(){sheet.classList.toggle('more',sheet.scrollHeight>sheet.clientHeight+2)}
function updateMarkers(){for(const id in markers){const m=markers[id].getElement();const on=i>=0&&S[i].id===id;m.classList.toggle('sel',on);m.classList.toggle('dim',i>=0&&!on)}}
function pad(){const r=sheet.getBoundingClientRect();const l=matchMedia('(orientation:landscape) and (max-height:520px)').matches;let P;
 if(!l&&innerWidth>=900)P={left:Math.round(r.right)+40,top:90,bottom:80,right:40};
 else P=l?{left:Math.round(r.right)+30,top:88,bottom:68,right:30}:{top:84,bottom:Math.round(innerHeight-r.top)+34,left:30,right:30};
 P.bottom=Math.max(40,Math.min(P.bottom,innerHeight-P.top-130));P.left=Math.min(P.left,innerWidth-P.right-130);return P}
function view(){if(!map)return;const d=rm()?0:1200;
 if(i<0)map.fitBounds([[108.9,-4.0],[119.4,7.3]],{padding:pad(),duration:d});
 else map.fitBounds([S[i].at,S[i].at],{maxZoom:6.4,duration:d,padding:pad()})}
function goTo(n){n=Math.max(-1,Math.min(S.length-1,n));if(n===i)return;i=n;render();view();sheet.scrollTop=0}
sheet.addEventListener('click',e=>{
 const d=e.target.closest('[data-i]');if(d){goTo(+d.dataset.i);return}
 const a=e.target.closest('[data-act]');if(!a)return;const k=a.dataset.act;
 if(k==='next')goTo(i+1);else if(k==='prev')goTo(i-1);else if(k==='home')goTo(-1);
});
sheet.addEventListener('scroll',cue);
addEventListener('keydown',e=>{
 if(e.repeat||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||e.defaultPrevented)return;
 const t=e.target;if(t&&/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))return;
 if(e.key==='ArrowRight'){e.preventDefault();goTo(i+1)}
 else if(e.key==='ArrowLeft'){e.preventDefault();goTo(i-1)}
});
// time of day
const PAL={
 day:{background:'#a9bf8f',landcover_wood:'#6f9a62',landcover_grass:'#9bb882',park:'#8fb27a',water:'#bcd8d6',ink:'#1f3a2a',halo:'#f4f0dc',wn:'#3d6b72',bd:'#5c7a52',ne:.5},
 dawn:{background:'#d8bf9f',landcover_wood:'#98a06f',landcover_grass:'#c3b88b',park:'#b4b27f',water:'#e6c8c0',ink:'#4a2c30',halo:'#fbeee2',wn:'#8a5a62',bd:'#9a6a5a',ne:.45},
 dusk:{background:'#566c66',landcover_wood:'#3b5851',landcover_grass:'#4c645c',park:'#456059',water:'#2b4256',ink:'#f1e6d2',halo:'#16242c',wn:'#9db8cc',bd:'#cdb98a',ne:.3}
};
function setTime(t){
 body.dataset.time=t;render();
 document.querySelectorAll('.seg button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.t===t)));
 const p=PAL[t];if(!map||!map.isStyleLoaded())return;
 try{
 ['background'].forEach(i=>map.setPaintProperty(i,'background-color',p.background));
 ['landcover_wood','landcover_grass','park'].forEach(i=>map.setPaintProperty(i,'fill-color',p[i]));
 map.setPaintProperty('landcover_wood','fill-opacity',.85);map.setPaintProperty('landcover_grass','fill-opacity',.7);map.setPaintProperty('park','fill-opacity',.5);
 map.setPaintProperty('water','fill-color',p.water);
 map.setPaintProperty('boundary_2','line-color',p.bd);
 map.setPaintProperty('natural_earth','raster-opacity',p.ne);
 ['label_town','label_state','label_city','label_city_capital','label_country_1','label_country_2'].forEach(i=>{map.setPaintProperty(i,'text-color',p.ink);map.setPaintProperty(i,'text-halo-color',p.halo);map.setPaintProperty(i,'text-halo-width',1.6)});
 map.setPaintProperty('water_name_point_label','text-color',p.wn);map.setPaintProperty('water_name_point_label','text-halo-color',p.halo);
 }catch(e){}
}
document.querySelector('.seg').addEventListener('click',e=>{const b=e.target.closest('button');if(b)setTime(b.dataset.t)});
// map
function initMap(){
 if(!window.maplibregl||!maplibregl.supported&&false){return fail()}
 fetch('style.json').then(r=>r.json()).then(style=>{
  try{
   map=new maplibregl.Map({container:'map',style,center:[114.1,1.6],zoom:4.6,minZoom:3,maxZoom:11,maxBounds:[[80,-35],[150,40]],attributionControl:false,dragRotate:false,pitchWithRotate:false,touchPitch:false,cooperativeGestures:false});
  }catch(err){return fail()}
  map.touchZoomRotate.disableRotation();
  map.on('error',e=>{if(e&&e.error&&/Failed to fetch|Load failed|NetworkError/i.test(String(e.error.message)))$('#maperr').hidden=false});
  map.on('load',()=>{
   S.forEach(sp=>{const el=document.createElement('button');el.type='button';el.className='mk';el.setAttribute('aria-label',sp.name+', '+D.status[sp.status]);el.innerHTML=ICON[sp.id];el.addEventListener('click',ev=>{ev.stopPropagation();goTo(S.indexOf(sp))});markers[sp.id]=new maplibregl.Marker({element:el}).setLngLat(sp.at).addTo(map)});
   view();setTime(body.dataset.time);updateMarkers();
  });
 }).catch(fail);
}
function fail(){$('#maperr').hidden=false}
// idle chrome
let it;function wake(){body.classList.remove('idle');clearTimeout(it);it=setTimeout(()=>body.classList.add('idle'),6000)}
['pointerdown','keydown','touchstart'].forEach(ev=>addEventListener(ev,wake,{passive:true}));wake();
setTimeout(()=>$('#mark').classList.add('faded'),4500);
addEventListener('resize',()=>{render();if(map)view()});
render();initMap();
window.__borneo={get map(){return map}};
})();
