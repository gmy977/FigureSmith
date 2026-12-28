'use strict';

/*
Lucide icons: Copyright (c) 2026 Lucide Icons and Contributors
Permission to use, copy, modify, and/or distribute this software for any
purpose with or without fee is hereby granted, provided that the above
copyright notice and this permission notice appear in all copies.
THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES
WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF
MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR
ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES
WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN
ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF
OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.

Feather-derived icons: Copyright (c) 2013-present Cole Bemis
Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:
The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.
THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
const icons = {
  save:'M12 15V3 M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4 M7 10l5 5 5-5',
  add:'M16 5h6 M19 2v6 M21 11.5V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7.5 M21 15l-3.086-3.086a2 2 0 0 0-2.828 0L6 21 M11 9a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
  layers:'M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z M2 12l10 4.5L22 12 M2 17l10 4.5L22 17',
  grid:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  type:'M12 4v16 M4 7V4h16v3 M9 20h6', up:'M5 12l7-7 7 7 M12 19V5',
  down:'M12 5v14 M19 12l-7 7-7-7', minus:'M5 12h14',plus:'M5 12h14 M12 5v14',
  undo:'M9 14 4 9l5-5 M4 9h10.5a5.5 5.5 0 1 1 0 11H11',
  redo:'M15 14l5-5-5-5 M20 9H9.5a5.5 5.5 0 1 0 0 11H13',
  reset:'M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8 M3 3v5h5',
  replace:'M14 4v-1h1 M14 9v1h1 M20 3h1v1 M21 9v1h-1 M3 7l3 3 3-3 M6 10V5a2 2 0 0 1 2-2h2 M3 14h7v7H3z',
  trash:'M10 11v6 M14 11v6 M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6 M3 6h18 M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2',
  fit:'M8 3H5a2 2 0 0 0-2 2v3 M21 8V5a2 2 0 0 0-2-2h-3 M3 16v3a2 2 0 0 0 2 2h3 M16 21h3a2 2 0 0 0 2-2v-3',
  grip:'M9 5h.1 M9 12h.1 M9 19h.1 M15 5h.1 M15 12h.1 M15 19h.1'
};
const $ = id => document.getElementById(id);
function icon(key) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 24 24');
  svg.setAttribute('aria-hidden','true');
  svg.innerHTML = `<path d="${icons[key]}" stroke="currentColor" stroke-width="${key==='grip'?3.5:1.8}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  return svg;
}
document.querySelectorAll('[data-icon]').forEach(el => {
  if (!el.textContent && el.title) el.setAttribute('aria-label',el.title);
  el.prepend(icon(el.dataset.icon));
});

const C = FigureCore;
let state = {items:demoPanels(), selected:0, options:C.defaults};
let zoom = 1, dragging = null, busy = false, timer;
const past = [], future = [];
function notify(message) {
  clearTimeout(timer);
  $('toast').textContent = message;
  $('toast').hidden = false;
  timer = setTimeout(() => $('toast').hidden = true, 3300);
}
function commit(change) {
  past.push(state);
  if (past.length > 25) past.shift();
  future.length = 0;
  state = {...state,...change};
  render();
}
function historyStep(from,to) {
  if (!from.length) return;
  to.push(state);
  state = from.pop();
  render();
}
$('undo').onclick = () => historyStep(past,future);
$('redo').onclick = () => historyStep(future,past);
document.addEventListener('keydown', e => {
  if (e.target.matches('input,select')) return;
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase()==='z') {
    e.preventDefault();
    $(e.shiftKey?'redo':'undo').click();
  }
  if (e.key==='Delete') $('remove').click();
});
function select(index) {
  state = {...state,selected:index};
  document.querySelectorAll('[data-index]').forEach(el=>el.setAttribute('aria-pressed',+el.dataset.index===index));
  $('up').disabled = index <= 0;
  $('down').disabled = index < 0 || index >= state.items.length-1;
  for(const id of ['remove','replace','clear']) $(id).disabled = index < 0;
}
function reorder(from,to) {
  if (from !== to) commit({items:C.move(state.items,from,to), selected:to});
  select(to);
  $('list').children[to]?.scrollIntoView({block:'nearest'});
}
$('up').onclick = () => reorder(state.selected,state.selected-1);
$('down').onclick = () => reorder(state.selected,state.selected+1);
$('remove').onclick = () => {
  const items = state.items.filter((_,i)=>i!==state.selected);
  commit({items,selected:Math.min(state.selected,items.length-1)});
};
$('clear').onclick = () => commit({items:[], selected:-1});
$('demo').onclick = () => {
  zoom=1;
  commit({items:demoPanels(), selected:0, options:C.defaults});
};

function paintPanel(ctx, item, cell, options) {
  const {x,y,w,h,band,font,label} = cell;
  const image = item.image;
  const box = C.fitImage(cell,image?.width || 600,image?.height || 400,options.fit);
  ctx.save();
  ctx.beginPath();
  ctx.rect(x,y+band,w,h-band);
  ctx.clip();
  if (image) ctx.drawImage(image,box.x,box.y,box.w,box.h);
  else {
    ctx.translate(box.x,box.y);
    ctx.scale(box.w/600,box.h/400);
    item.paint(ctx);
  }
  ctx.restore();
  if (!label) return;
  ctx.save();
  ctx.textBaseline='middle';
  ctx.textAlign=options.position;
  ctx.font=`bold ${font}px Arial`;
  ctx.fillStyle='#111823';
  ctx.fillText(label,options.position==='left'?x:x+w,y+band*.43,w);
  if (item.demo && w > font*10) {
    ctx.font=`bold ${font*.77}px Arial`;
    ctx.textAlign='center';
    ctx.fillText(item.name,x+w/2,y+band*.43,w-font*5);
  }
  ctx.restore();
}
function paint(canvas,plan,width,height) {
  canvas.width=width;
  canvas.height=height;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='white';
  ctx.fillRect(0,0,width,height);
  ctx.scale(width/plan.width,height/plan.height);
  ctx.imageSmoothingQuality='high';
  plan.cells.forEach((cell,i)=>paintPanel(ctx,state.items[i],cell,state.options));
}
function preview() {
  const stage=$('stage'), paper=$('paper');
  const plan=C.layout(state.items.length,state.options);
  const pad=parseFloat(getComputedStyle(stage).paddingLeft)*2;
  const scale=Math.max(.01,Math.min((stage.offsetWidth-pad)/plan.width,(stage.offsetHeight-pad)/plan.height))*zoom;
  const w=plan.width*scale,h=plan.height*scale;
  paper.style.width=w+'px';
  paper.style.height=h+'px';
  const factor=Math.min(2.4,6500/Math.max(w,h),Math.sqrt(14000000/(w*h)));
  paint($('canvas'),plan,Math.max(1,Math.round(w*factor)),Math.max(1,Math.round(h*factor)));
  plan.cells.forEach(({x,y,w,h},i)=>{
    Object.assign($('targets').children[i].style,{
      left:x*scale+'px',top:y*scale+'px',width:w*scale+'px',height:h*scale+'px'
    });
  });
  $('zoom').textContent=Math.round(zoom*100)+'%';
  $('in').disabled=zoom>=4;
  $('out').disabled=zoom<=.5;
  $('dimension').textContent=plan.cells.length ? `${plan.width} × ${+plan.height.toFixed(2)} mm` : '';
  $('pixels').textContent=plan.cells.length ? `${plan.px} × ${plan.py} px · ${state.options.dpi} dpi` : '';
  $('export').disabled=busy || !plan.printable || !plan.cells.length;
  const enlarged=state.items.filter(({image},i)=>{
    if (!image) return false;
    const box=C.fitImage(plan.cells[i],image.width,image.height,state.options.fit);
    return Math.round(box.w*state.options.dpi/25.4)>image.width;
  }).length;
  $('warning').textContent=!plan.printable ? 'Canvas too large. Reduce width or dpi, or add columns.' :
    enlarged ? `${enlarged} image(s) will be upscaled.` : '';
  for(const key of ['margin','gap']) document.querySelector(`output[for="${key}"]`).textContent=state.options[key]+' mm';
}
for (const [key,step] of [['in',.25],['out',-.25],['fitView',0]]) {
  $(key).onclick=()=>{zoom=step?zoom+step:1;preview();};
}
function panelButton(item,i) {
  const btn=document.createElement('button');
  btn.dataset.index=i;
  btn.draggable=true;
  btn.title=item.name;
  btn.setAttribute('aria-label',`Panel ${i+1}: ${item.name}`);
  btn.onclick=()=>select(i);
  btn.ondragstart=e=>{
    dragging=i;
    e.dataTransfer.setData('text/plain',String(i));
    e.dataTransfer.effectAllowed='move';
  };
  btn.ondragover=e=>{
    if(dragging===null) return;
    e.preventDefault();
    btn.classList.add('over');
  };
  btn.ondragleave=()=>btn.classList.remove('over');
  btn.ondragend=()=>{dragging=null;btn.classList.remove('over');};
  btn.ondrop=e=>{
    if(dragging===null) return;
    e.preventDefault();
    btn.classList.remove('over');
    reorder(dragging,i);
    dragging=null;
  };
  return btn;
}
const thumbnails=new WeakMap();
function render() {
  const {items,options,selected}=state;
  $('count').textContent=items.length;
  $('sample').hidden=!items.some(item=>item.demo);
  $('empty').hidden=!!items.length;
  $('paper').hidden=!items.length;
  $('undo').disabled=!past.length;
  $('redo').disabled=!future.length;
  $('list').replaceChildren();
  $('targets').replaceChildren();
  items.forEach((item,i)=>{
    const row=panelButton(item,i);
    row.className='item';
    const label=document.createElement('b');
    label.textContent=C.label(i,options.style)||i+1;
    const info=document.createElement('span');
    const title=document.createElement('strong'), sub=document.createElement('small');
    title.textContent=item.name;
    sub.textContent=item.demo?'Sample':`${item.image.width} × ${item.image.height} px`;
    info.append(title,sub);
    if (!thumbnails.has(item)) {
      const thumb=document.createElement('canvas');
      thumb.width=180;thumb.height=120;
      paintPanel(thumb.getContext('2d'),item,{x:0,y:0,w:180,h:120,band:0},C.defaults);
      thumbnails.set(item,thumb);
    }
    row.append(icon('grip'),thumbnails.get(item),info,label);
    $('list').append(row);
    $('targets').append(panelButton(item,i));
  });
  for(const key of Object.keys(options)) {
    if(key!=='columns') $(key).value=options[key];
  }
  for(const btn of $('columns').children) btn.setAttribute('aria-pressed',+btn.textContent===options.columns);
  $('size').disabled=$('position').disabled=options.style==='none';
  select(selected);
  preview();
}
for(const btn of $('columns').children) btn.onclick=()=>commit({options:{...state.options,columns:+btn.textContent}});
for(const key of Object.keys(C.defaults)) {
  if (key==='columns') continue;
  const input=$(key);
  if (input.type==='range') {
    input.oninput=()=>{
      const saved=state;
      state={...state,options:{...state.options,[key]:+input.value}};
      preview();
      state=saved;
    };
  }
  input.onchange=()=>{
    if(!input.value || !input.validity.valid) {
      input.value=state.options[key];
      notify(`Enter a whole number from ${input.min} to ${input.max}.`);
      return;
    }
    const value=typeof C.defaults[key]==='number'?+input.value:input.value;
    commit({options:{...state.options,[key]:value}});
  };
}
function tab(settings) {
  document.querySelector('main').classList.toggle('config',settings);
  $('panelTab').setAttribute('aria-pressed',!settings);
  $('settingsTab').setAttribute('aria-pressed',settings);
}
$('settingsTab').onclick=()=>tab(true);
$('panelTab').onclick=()=>tab(false);

async function importFiles(files,replace=false) {
  if (busy || !files.length) return;
  busy=true;
  const original=state;
  const items=state.items.slice();
  if (!replace && items.every(item=>item.demo)) items.length=0;
  const start=replace?state.selected:items.length;
  let skipped=0;
  try {
    for (const file of files) {
      if (!/^image\/(jpeg|png|webp)$/.test(file.type) || (!replace && items.length>=36)) {
        skipped++;
        continue;
      }
      try {
        const image=await createImageBitmap(file);
        if (image.width*image.height>40000000) { image.close(); skipped++; continue; }
        const item={name:file.name,image};
        if (replace) items[start]=item;
        else items.push(item);
      } catch { skipped++; }
    }
    if(state!==original) return notify('Figure changed. Import again.');
    if(skipped<files.length) {
      zoom=1;
      commit({items,selected:start});
      tab(false);
      $('list').children[start].scrollIntoView({block:'nearest'});
    }
    if(skipped) notify(`${skipped} file(s) skipped. Use PNG, JPEG or WebP, up to 40 MP and 36 panels.`);
  } finally {busy=false;preview();}
}
for(const id of ['import','add','empty','replace']) $(id).onclick=()=>{
  $('files').multiple=id!=='replace';
  $('files').click();
};
$('files').onchange=e=>{
  importFiles([...e.target.files],!e.target.multiple);
  e.target.value='';
};
document.ondragover=e=>{
  e.preventDefault();
  if(e.dataTransfer.types.includes('Files')) $('stage').classList.add('drag');
};
document.ondragleave=e=>{if(!e.relatedTarget) $('stage').classList.remove('drag');};
document.ondrop=e=>{
  e.preventDefault();
  $('stage').classList.remove('drag');
  importFiles([...e.dataTransfer.files]);
};
$('export').onclick=async()=>{
  if(busy) return;
  const {items,options}=state;
  const plan=C.layout(items.length,options);
  if (!items.length || !plan.printable) return;
  busy=true;
  $('export').disabled=true;
  const canvas=document.createElement('canvas');
  const filename=$('name').value.trim().replace(/[\\/:*?"<>|]/g,'_')||'Figure';
  try {
    paint(canvas,plan,plan.px,plan.py);
    const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
    const png=C.pngDensity(new Uint8Array(await blob.arrayBuffer()),options.dpi);
    const link=document.createElement('a');
    link.href=URL.createObjectURL(png);
    link.download=`${filename}-${options.dpi}dpi.png`;
    link.click();
    setTimeout(()=>URL.revokeObjectURL(link.href),30000);
    notify(`PNG ready · ${plan.px} × ${plan.py} px`);
  } catch { notify('Export failed. Try a lower resolution.'); }
  finally {canvas.width=0;busy=false;preview();}
};
tab(false);
render();
new ResizeObserver(preview).observe($('stage'));
