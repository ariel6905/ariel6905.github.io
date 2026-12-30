'use strict';
const $ = (selector, base = document) => base.querySelector(selector);
const $$ = (selector, base = document) => Array.from(base.querySelectorAll(selector));
const clamp = (x, min, max) => Math.max(min, Math.min(max, x));

const viewer=$('#viewer'), area=$('#zoom-area'), large=$('#large'), canvas=$('#zoom-canvas');
let zoom=1, pan=null;
function zoomTo(next, x=.5, y=.5) {
  const cx=area.clientWidth*x, cy=area.clientHeight*y;
  const u=(area.scrollLeft+cx)/Math.max(1,area.scrollWidth);
  const v=(area.scrollTop+cy)/Math.max(1,area.scrollHeight);
  zoom=clamp(next,1,4);
  canvas.style.width=(zoom*100)+'%';
  area.toggleAttribute('data-large',zoom>1);
  $('#reset-scale').textContent=Math.round(100*zoom)+'%';
  $('#minus-scale').disabled=zoom===1;
  $('#plus-scale').disabled=zoom===4;
  area.scrollLeft=u*area.scrollWidth-cx;
  area.scrollTop=v*area.scrollHeight-cy;
}
$$('.zoomable').forEach(button=>button.addEventListener('click',()=>{
  const img=$('img',button);
  large.src=img.src;large.alt=img.alt;
  large.width=img.naturalWidth||img.width;large.height=img.naturalHeight||img.height;
  // Fit the whole figure on first open, retaining manual zoom for details.
  const cap = button.closest('.example-cell') ? Math.round(large.width*1.35+40) : 1570;
  const ratio = large.width/large.height;
  viewer.style.maxWidth='min('+cap+'px, max(300px, calc('+(ratio*93).toFixed(3)+'dvh - '+Math.round(ratio*132-16)+'px)))';
  $('#viewer-title').textContent=button.dataset.figure;
  viewer.showModal(); zoomTo(1);
}));
$('#minus-scale').addEventListener('click',()=>zoomTo(zoom-.5));
$('#plus-scale').addEventListener('click',()=>zoomTo(zoom+.5));
$('#reset-scale').addEventListener('click',()=>zoomTo(1));
$('#close-viewer').addEventListener('click',()=>viewer.close());
viewer.addEventListener('click',e=>{if(e.target===viewer)viewer.close();});
viewer.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey)return;
  if(['+','=','-','0'].includes(e.key)){
    e.preventDefault();
    zoomTo(e.key==='0'?1:zoom+(e.key==='-'?-.5:.5));
  }
});
area.addEventListener('pointerdown',e=>{
  if(e.pointerType!=='mouse'||e.button!==0)return;
  pan={x:e.clientX,y:e.clientY,left:area.scrollLeft,top:area.scrollTop,moved:false};
  area.setPointerCapture(e.pointerId);
});
area.addEventListener('pointermove',e=>{
  if(!pan||zoom===1)return;
  const dx=e.clientX-pan.x, dy=e.clientY-pan.y;
  if(Math.abs(dx)+Math.abs(dy)>4)pan.moved=true;
  if(pan.moved) {
    area.classList.add('dragging');
    area.scrollLeft=pan.left-dx;area.scrollTop=pan.top-dy;
  }
});
area.addEventListener('pointerup',()=>{
  area.classList.remove('dragging');
  if(pan && !pan.moved) {
    const r=area.getBoundingClientRect();
    zoomTo(zoom===1?2:1,(pan.x-r.left)/r.width,(pan.y-r.top)/r.height);
  }
  pan=null;
});
area.addEventListener('pointercancel',()=>{pan=null;area.classList.remove('dragging');});
area.addEventListener('click',e=>{if(e.pointerType==='touch' && zoom===1)zoomTo(2);});
