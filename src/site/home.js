// 첫 페이지: 준비물과 난이도로 고른다. 고른 조건은 주소에 남긴다
const q=new URLSearchParams(location.search),now={tool:q.get('tool')||'',level:q.get('level')||''},items=[...document.querySelectorAll('.toys>li')],none=document.querySelector('.none'),btn=[...document.querySelectorAll('.sort button')];
for(const k in now)if(!btn.some(b=>b.dataset.k===k&&b.dataset.v===now[k]))now[k]='';
const draw=()=>{let n=0;for(const li of items){const ok=(!now.tool||li.dataset.tool===now.tool)&&(!now.level||li.dataset.level===now.level);li.hidden=!ok;n+=ok}none.hidden=n>0;btn.forEach(b=>b.setAttribute('aria-pressed',now[b.dataset.k]===b.dataset.v))};
document.querySelector('.sort').hidden=false;btn.forEach(b=>b.onclick=()=>{now[b.dataset.k]=b.dataset.v;draw();const u=new URL(location);for(const k in now)now[k]?u.searchParams.set(k,now[k]):u.searchParams.delete(k);history.replaceState(null,'',u)});draw();
// 마우스를 올리거나 키보드로 고른 작품은 3D로 돌아간다. 화면 하나를 옮겨 가며 쓴다
if(!matchMedia('(prefers-reduced-motion:reduce)').matches){
  let table,on,wait;const cv=document.createElement('canvas');cv.setAttribute('aria-hidden','true');
  const leave=()=>{clearTimeout(wait);on?.classList.remove('live');on=null;table?.then(t=>on||t.stop(),()=>{})};
  const enter=a=>{const box=a.querySelector('.shot');if(on===box)return;leave();on=box;wait=setTimeout(async()=>{try{
    const t=await(table??=import('./scene.js').then(m=>m.turntable(cv)));if(on!==box)return;const id=new URL(a.href).pathname.split('/').at(-2);
    box.append(cv);await t.show(id);if(on!==box)return;box.classList.add('live');t.spin(10)}catch(e){console.warn(e)}},150)};
  for(const a of document.querySelectorAll('.toys a')){a.addEventListener('pointerenter',e=>e.pointerType==='mouse'&&enter(a));a.addEventListener('pointerleave',e=>e.pointerType==='mouse'&&leave());a.addEventListener('focus',()=>a.matches(':focus-visible')&&enter(a));a.addEventListener('blur',leave)}
}
