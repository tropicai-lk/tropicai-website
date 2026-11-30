{
const pages=[...document.querySelectorAll('.page')], N=pages.length;
const bar=document.getElementById('bar'), lbl=document.getElementById('lbl');
const prev=document.getElementById('prev'), next=document.getElementById('next');
const toc=document.getElementById('toc'), tocl=document.getElementById('tocl'), tabs=document.getElementById('tabs');
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
let idx=0, busy=false;

// sections: a page with data-sec starts a section; later pages inherit its name and colour
const secs=[]; let cur=null;
pages.forEach((p,i)=>{
  if(p.dataset.sec){cur={name:p.dataset.sec,c:p.dataset.c||'#4a2f1d',start:i};secs.push(cur)}
  if(p.dataset.end!==undefined) cur=null;
  p._sec=cur;
  if(cur){p.style.setProperty('--sec',cur.c);
    if(!p.classList.contains('div')){const t=document.createElement('span');t.className='tab';p.querySelector('.face.front').appendChild(t)}}
});
if(tabs){
  tabs.innerHTML=secs.map((s,k)=>`<button type="button" data-k="${k}" style="--c:${s.c}">${s.name}</button>`).join('');
  tabs.addEventListener('click',e=>{const b=e.target.closest('button');if(b)go(secs[+b.dataset.k].start)});
}

document.querySelectorAll('.fizz').forEach(fz=>{
  for(let i=0;i<14;i++){const b=document.createElement('i');b.style.cssText=`--x:${Math.random()*95}%;--s:${.4+Math.random()*1.1}em;--t:${6+Math.random()*7}s;--d:${-Math.random()*10}s`;fz.appendChild(b)}
});

function ui(){
  bar.style.width=(idx/(N-1)*100)+'%';
  const s=pages[idx]._sec;
  lbl.textContent=(idx===0?'':idx+' / '+(N-1)+' · ')+(s&&pages[idx].dataset.t!==s.name?s.name+': ':'')+pages[idx].dataset.t;
  prev.disabled=idx===0; next.disabled=idx===N-1;
  if(tabs) [...tabs.children].forEach((b,k)=>b.classList.toggle('on',s===secs[k]));
  const h=idx?'#page-'+idx:'#cover';
  if(location.hash!==h) try{history.replaceState(null,'',h)}catch(e){}
}
function stack(){
  pages.forEach((p,i)=>{
    p.style.zIndex=i<idx?i:N*2-i;
    p.classList.toggle('turned',i<idx);
    p.classList.toggle('gone',i<idx-1||i>idx+1);
    p.classList.toggle('on',i===idx);
  });
  ui();
}
function go(to){
  to=Math.max(0,Math.min(N-1,to));
  if(to===idx||busy) return;
  const fwd=to>idx;
  if(Math.abs(to-idx)>1){idx=to;stack();return}
  busy=true;
  const p=pages[fwd?idx:to];
  p.classList.remove('gone');
  const under=pages[fwd?idx+1:to-1]; if(under) under.classList.remove('gone'); p.style.zIndex=N*3; p.classList.add('flipping');
  requestAnimationFrame(()=>{
    idx=to;
    p.classList.toggle('turned',fwd);
    pages.forEach((q,i)=>q.classList.toggle('on',i===idx));
    ui();
    setTimeout(()=>{p.classList.remove('flipping');busy=false;stack()},reduce?360:980);
  });
}
next.onclick=()=>go(idx+1); prev.onclick=()=>go(idx-1);
addEventListener('keydown',e=>{
  if(e.key==='ArrowRight'||e.key==='PageDown') go(idx+1);
  if(e.key==='ArrowLeft'||e.key==='PageUp') go(idx-1);
  if(e.key==='Escape') toc.classList.remove('open');
});
pages.forEach((p,i)=>{const n=p.querySelector('.num');if(n)n.textContent=i});
document.querySelectorAll('[data-gosec]').forEach(a=>{const s=secs.find(x=>x.name===a.dataset.gosec);if(s){a.dataset.go=s.start;a.href='#page-'+s.start}});
document.querySelectorAll('[data-go]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();go(+a.dataset.go)}));

const book=document.getElementById('book');
let sx=0,sy=0,st=0;
book.addEventListener('pointerdown',e=>{sx=e.clientX;sy=e.clientY;st=Date.now()});
book.addEventListener('pointerup',e=>{
  if(e.target.closest('a')) return;
  const dx=e.clientX-sx, dy=e.clientY-sy;
  if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)){go(idx+(dx<0?1:-1));return}
  if(Math.abs(dx)<10&&Math.abs(dy)<10&&Date.now()-st<500){
    const r=book.getBoundingClientRect();
    go(idx+((e.clientX-r.left)>r.width*.35?1:-1));
  }
});

let html='', last=undefined;
pages.forEach((p,i)=>{
  if(p._sec!==last){ if(p._sec) html+=`<h4>${p._sec.name}</h4>`; last=p._sec }
  html+=`<a href="#${i?'page-'+i:'cover'}" data-i="${i}">${p.dataset.t}<span>${i||''}</span></a>`;
});
tocl.innerHTML=html;
tocl.addEventListener('click',e=>{const a=e.target.closest('a');if(!a)return;e.preventDefault();toc.classList.remove('open');go(+a.dataset.i)});
document.getElementById('menu').onclick=()=>toc.classList.add('open');
toc.addEventListener('click',e=>{if(e.target===toc)toc.classList.remove('open')});

function fromHash(){const m=location.hash.match(/^#page-(\d+)$/);return m?Math.min(N-1,+m[1]):0}
addEventListener('hashchange',()=>{const t=fromHash();if(t!==idx){idx=t;stack()}});
idx=fromHash(); stack();
}
