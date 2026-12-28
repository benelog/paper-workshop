// 첫 페이지: 준비물과 난이도로 고른다. 고른 조건은 주소에 남긴다
const q=new URLSearchParams(location.search),now={tool:q.get('tool')||'',level:q.get('level')||''},items=[...document.querySelectorAll('.toys>li')],none=document.querySelector('.none'),btn=[...document.querySelectorAll('.sort button')];
for(const k in now)if(!btn.some(b=>b.dataset.k===k&&b.dataset.v===now[k]))now[k]='';
const draw=()=>{let n=0;for(const li of items){const ok=(!now.tool||li.dataset.tool===now.tool)&&(!now.level||li.dataset.level===now.level);li.hidden=!ok;n+=ok}none.hidden=n>0;btn.forEach(b=>b.setAttribute('aria-pressed',now[b.dataset.k]===b.dataset.v))};
document.querySelector('.sort').hidden=false;btn.forEach(b=>b.onclick=()=>{now[b.dataset.k]=b.dataset.v;draw();const u=new URL(location);for(const k in now)now[k]?u.searchParams.set(k,now[k]):u.searchParams.delete(k);history.replaceState(null,'',u)});draw();
