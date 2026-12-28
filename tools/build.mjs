// 사이트를 _site/에 만든다.
//   node tools/build.mjs                 그림과 PDF는 원본이 바뀐 작품만 다시 만든다
//   node tools/build.mjs --serve 8000    만든 뒤 http://localhost:8000/ 에서 보여 준다
import fs from 'node:fs';import path from 'node:path';import os from 'node:os';import {spawn} from 'node:child_process';import {createHash} from 'node:crypto';
import {ROOT,SRC,OUT,CACHE,LANGS,IDS,json,load} from './toys.mjs';import {fresh} from './render.mjs';import {serve} from './chrome.mjs';import {esc,fill,legend,needs} from './guide.mjs';import {cards,W,H,DIR} from './og.mjs';
export const BASE='https://paper-workshop.benelog.net/',REPO='https://github.com/benelog/paper-workshop';
const args=process.argv.slice(2),port=args.includes('--serve')?+(args[args.indexOf('--serve')+1]||8000):0;
// 1. 그림과 PDF: 바뀐 작품을 코어 수의 절반만큼 나누어 동시에 만든다
const todo=IDS.filter(id=>!fresh(id)),jobs=Math.min(todo.length,Math.max(2,os.cpus().length>>1));
const codes=await Promise.all(Array.from({length:jobs},(_,j)=>new Promise(ok=>spawn(process.execPath,[path.join(ROOT,'tools/render.mjs'),...todo.filter((_,k)=>k%jobs===j)],{stdio:'inherit'}).on('exit',ok))));
if(codes.some(Boolean)){console.error('그림과 PDF를 만들지 못함');process.exit(1)}
// 2. 파일 복사
fs.rmSync(OUT,{recursive:true,force:true});const app=path.join(OUT,'app');fs.cpSync(path.join(SRC,'lib'),path.join(app,'lib'),{recursive:true});
for(const f of ['site.css','scene.js','view.js','home.js'])fs.copyFileSync(path.join(SRC,'site',f),path.join(app,f));
const hash=f=>createHash('sha256').update(fs.readFileSync(f)).digest('hex').slice(0,8),ver=f=>`app/${f}?v=${hash(path.join(app,f))}`;
const toys=await load(),C=Object.fromEntries(LANGS.map(l=>[l,json(path.join(SRC,'text',l+'.json'))]));
for(const {id} of toys){fs.mkdirSync(path.join(app,'toys',id),{recursive:true});fs.copyFileSync(path.join(SRC,'toys',id,'toy.js'),path.join(app,'toys',id,'toy.js'));fs.cpSync(path.join(CACHE,id,'img'),path.join(OUT,'img',id),{recursive:true});
  for(const f of fs.readdirSync(path.join(CACHE,id,'pdf'))){const [,l,k]=f.match(/^(\w+)-(\w+)\.pdf$/);fs.mkdirSync(path.join(OUT,'pdf',l),{recursive:true});fs.copyFileSync(path.join(CACHE,id,'pdf',f),path.join(OUT,'pdf',l,`${id}-${k}.pdf`))}}
await cards(toys,C);fs.cpSync(DIR,path.join(OUT,'img'),{recursive:true,filter:f=>path.basename(f)!=='stamp'});
// 3. 페이지
const write=(p,s)=>{const f=path.join(OUT,p);fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,s)},FONT='https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+KR:wght@400;700&family=Jua&display=swap';
const icon="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='6' fill='%231f6b5c'/%3E%3Cpath d='M4 17 28 6 20 27 15 19Z' fill='%23fff'/%3E%3Cpath d='M15 19 28 6 13 25Z' fill='%23ffc93c'/%3E%3C/svg%3E";
// 공유할 때 보이는 제목, 설명, 그림. 언어가 없는 주소는 l 없이 쓴다
const LOCALE={ko:'ko_KR',en:'en_US'};
const share=(l,{url,title,desc,og,alt})=>[['og:type','website'],['og:site_name',l?C[l].site:`${C.ko.site} · ${C.en.site}`],...(l?[['og:locale',LOCALE[l]],...LANGS.filter(x=>x!==l).map(x=>['og:locale:alternate',LOCALE[x]])]:[]),['og:url',url],['og:title',title],['og:description',desc],['og:image',BASE+og],['og:image:type','image/jpeg'],['og:image:width',W],['og:image:height',H],['og:image:alt',alt]].map(([k,v])=>`<meta property="${k}" content="${esc(v)}">`).join('')+'<meta name="twitter:card" content="summary_large_image">';
const page=(l,p,{title,desc,og,alt,body,script})=>{const c=C[l],up='../'.repeat(p.split('/').length),url=x=>`${BASE}${x}/${p}`;
  return `<!DOCTYPE html><html lang="${l}"><head><meta charset="utf-8"><title>${esc(title)}</title><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url(l)}">${LANGS.map(x=>`<link rel="alternate" hreflang="${x}" href="${url(x)}">`).join('')}<link rel="alternate" hreflang="x-default" href="${BASE}${p}">
${share(l,{url:url(l),title,desc,og,alt})}<meta name="theme-color" content="#1f6b5c"><link rel="icon" href="${icon}">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="${FONT}"><link rel="stylesheet" href="${up}${ver('site.css')}"></head><body>
<a class="skip" href="#main">${c.skip}</a>${body(up,`<div class="in bar"><a class="brand" href="${up}${l}/">${c.site}</a><nav class="lang" aria-label="${c.lang}">${LANGS.map(x=>`<a href="${up}${x}/${p}" lang="${x}" hreflang="${x}"${x===l?' aria-current="true"':''}>${x==='ko'?'한국어':'English'}</a>`).join('')}</nav></div>`)}
<footer class="in"><h2>${c.about}</h2>${c.aboutText.map(x=>`<p>${esc(x)}</p>`).join('')}<p>${esc(c.by)} ${esc(c.license)}</p><div class="links"><a href="${REPO}">${c.source}</a><a href="https://blueprints.benelog.net/${l}/">${c.related}: ${c.blueprints}</a></div></footer>
<script>document.querySelectorAll('.lang a').forEach(a=>a.addEventListener('click',()=>{try{localStorage.setItem('lang',a.lang)}catch{}}))</script>${script?`<script type="module" src="${up}${ver(script)}"></script>`:''}</body></html>`};
const kind=t=>t.tools.includes('glue')?'glue':t.tools.length?'scissors':'fold',tags=(t,c)=>`<div class="tags">${t.tools.length?t.tools.map(k=>`<span>${c.tools[k]}</span>`).join(''):`<span class="fold">${c.tools.fold}</span>`}<span>${c.levels[t.level]}</span><span>${fill(c.sheets,{n:t.sheets})}</span></div>`;
for(const l of LANGS){const c=C[l],btn=(k,o)=>`<div role="group" aria-label="${k==='tool'?c.filterTool:c.filterLevel}">${[['',c.all],...Object.entries(o)].map(([v,n])=>`<button type="button" data-k="${k}" data-v="${v}" aria-pressed="${!v}">${n}</button>`).join('')}</div>`;
  const label={fold:c.tools.fold,scissors:c.tools.scissors,glue:`${c.tools.scissors} + ${c.tools.glue}`};
  write(`${l}/index.html`,page(l,'',{title:`${c.site} - ${c.tagline}`,desc:c.desc,og:`img/og-${l}.jpg`,alt:`${c.site} - ${c.tagline}`,script:'home.js',body:(up,bar)=>`<div class="mat"><header>${bar}<div class="in hero"><h1>${c.hero.replace('\n','<br>')}</h1><p>${c.heroSub}</p></div></header>
<main id="main" class="in" tabindex="-1"><h2 class="skip">${c.list}</h2><div class="sort" hidden>${btn('tool',label)}${btn('level',c.levels)}</div>
<ul class="toys">${toys.map((t,i)=>`<li data-tool="${kind(t)}" data-level="${t.level}"><a href="${t.id}/"><span class="shot"><img src="${up}img/${t.id}/done.webp" alt="" width="800" height="600"${i>2?' loading="lazy"':''}></span><div class="name">${esc(t.text[l].name)}</div><p>${esc(t.text[l].summary)}</p>${tags(t,c)}</a></li>`).join('')}</ul><p class="none" role="status" hidden>${c.none}</p></main></div>`}));
  for(const t of toys){const x=t.text[l],s=t.steps().list,img=f=>`../../img/${t.id}/${f}`,pdf=k=>`../../pdf/${l}/${t.id}-${k}.pdf`;
    const data={id:t.id,steps:s.map(q=>x.steps[q.id])};
    write(`${l}/${t.id}/index.html`,page(l,t.id+'/',{title:`${x.name} - ${c.site}`,desc:x.summary,og:`img/${t.id}/og-${l}.jpg`,alt:fill(c.doneAlt,{name:x.name}),script:'view.js',body:(up,bar)=>`<header class="mat">${bar}<div class="in top"><div><h1>${esc(x.name)}</h1><p>${esc(x.summary)}</p>${tags(t,c)}<button class="go" type="button" data-step="0" hidden>${c.open3d}</button></div><figure><div class="shot"><img src="${img('done.webp')}" alt="${esc(fill(c.doneAlt,{name:x.name}))}" width="800" height="600"><canvas tabindex="0" role="img" aria-label="${esc(fill(c.doneAlt,{name:x.name}))}. ${c.turnKeys}" hidden></canvas></div><figcaption>${c.turn}</figcaption></figure></div></header>
<main id="main" class="sheet in" tabindex="-1"><section><h2>${c.download}</h2><div class="pdfs">${[['color',img(`${l}-color-1.webp`),c.colorNote],['line',img(`${l}-line-1.webp`),c.lineNote],['guide',img('done.webp'),c.guideNote]].map(([k,i,n])=>`<a href="${pdf(k)}"><img src="${i}" alt="" width="210" height="297"${k==='guide'?' style="object-fit:contain;object-position:center"':''}><span><b>${c[k]}</b><small>${n}</small></span></a>`).join('')}</div></section>
<section class="prep"><div><h2>${c.need}</h2><ul>${needs(t,l,c).map(v=>`<li>${v}</li>`).join('')}</ul><p>${esc(x.paper)}</p></div><div><h2>${c.lines}</h2>${legend(t,c)}</div><div><h2>${c.print}</h2><ul>${c.printTips.map(v=>`<li>${esc(v)}</li>`).join('')}</ul></div></section>
<section><h2>${c.how}</h2><ol class="steps">${s.map((q,i)=>`<li><div class="pic"><img src="${img(`${i+1}.webp`)}" alt="${esc(fill(c.imgAlt,{name:x.name,n:i+1,title:x.steps[q.id].title}))}" width="800" height="600" loading="lazy"><button type="button" data-step="${i}" hidden aria-label="${esc(fill(c.step,{n:i+1}))} ${c.view3d}">${c.view3d}</button></div><h3><b>${i+1}</b>${esc(x.steps[q.id].title)}</h3><p>${esc(x.steps[q.id].text)}</p></li>`).join('')}</ol></section>
<section class="two"><div><h2>${c.play}</h2><ul>${x.play.map(v=>`<li>${esc(v)}</li>`).join('')}</ul></div><div><h2>${c.science}</h2><p>${esc(x.science)}</p></div></section>
<section><h2>${c.more}</h2><ul class="more">${toys.filter(o=>o!==t).map(o=>`<li><a href="../${o.id}/"><img src="../../img/${o.id}/done.webp" alt="" width="800" height="600" loading="lazy">${esc(o.text[l].name)}</a></li>`).join('')}</ul></section></main>
<dialog aria-labelledby="vt"><div class="view"><header><h2 id="vt"></h2><button type="button">${c.close}</button></header><div class="box"><canvas aria-label="${c.view3d}"></canvas></div><div class="ctl"><p class="txt" aria-live="polite"></p><button type="button">${c.prev}</button><label>${c.fold}<input type="range" min="0" max="100" value="50"></label><button type="button">${c.next}</button></div></div></dialog><script type="application/json" id="data">${JSON.stringify(data).replace(/</g,'\\u003c')}</script>`}))}}
// 4. 언어가 없는 주소: 전에 고른 언어, 브라우저 언어 순서로 이동한다. 둘 다 없으면 영어
const door=(p,up,o)=>`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>${C.ko.site} · ${C.en.site}</title><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="canonical" href="${BASE}en/${p}">
${share(null,{url:BASE+p,...o})}
<script>(()=>{const ok=l=>l==='ko'||l==='en';let s;try{s=localStorage.getItem('lang')}catch{}const b=(navigator.languages||[navigator.language||'']).map(l=>l.slice(0,2).toLowerCase()).find(ok),l=[s,b].find(ok)||'en';location.replace('${up}'+l+'/${p}'+location.search+location.hash)})()</script></head><body><p><a href="${up}ko/${p}">한국어</a> <a href="${up}en/${p}">English</a></p></body></html>`;
const both=f=>LANGS.map(f).join(' · ');
write('index.html',door('','./',{title:both(l=>C[l].site),desc:both(l=>C[l].tagline),og:'img/og.jpg',alt:both(l=>C[l].site)}));
for(const t of toys)write(`${t.id}/index.html`,door(t.id+'/','../',{title:both(l=>t.text[l].name),desc:LANGS.map(l=>t.text[l].summary).join(' '),og:`img/${t.id}/og.jpg`,alt:both(l=>fill(C[l].doneAlt,{name:t.text[l].name}))}));
write('404.html',`<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><title>404 - ${C.ko.site}</title><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{font:18px/1.7 sans-serif;margin:15vh auto;max-width:32em;padding:0 20px}</style></head><body>${LANGS.map(l=>`<h1 lang="${l}">${C[l].notfound}</h1><p lang="${l}">${C[l].notfoundText} <a href="${BASE}${l}/">${C[l].site}</a></p>`).join('')}</body></html>`);
write('sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${LANGS.flatMap(l=>['',...toys.map(t=>t.id+'/')].map(p=>`<url><loc>${BASE}${l}/${p}</loc></url>`)).join('')}</urlset>`);
write('.nojekyll','');console.log(`_site/ 작품 ${toys.length}개, 언어 ${LANGS.length}개`);
if(port){await serve(OUT,port);console.log(`http://localhost:${port}/`)}else process.exit(0);
