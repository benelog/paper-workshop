// 만들기 가이드 PDF의 원고: 표지(완성 모습, 준비물, 선의 종류, 인쇄 방법), 단계별 그림, 놀이 방법
export const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
export const fill=(s,o)=>s.replace(/\{(\w+)\}/g,(_,k)=>o[k]);
export const LINES={cut:'<path d="M0 5H60" stroke="#26323d" stroke-width="2"/>',mountain:'<path d="M0 5H60" stroke="#1c62b8" stroke-width="2" stroke-dasharray="14 4 2 4"/>',valley:'<path d="M0 5H60" stroke="#e4402c" stroke-width="2" stroke-dasharray="7 4"/>',tab:'<path d="M2 1h56v8H2z" fill="#fff" stroke="#8b949c"/><path d="M6 9l8-8M16 9l8-8M26 9l8-8M36 9l8-8M46 9l8-8" stroke="#a9b3ba" stroke-width="1.6"/>'};
export const lineKeys=toy=>['cut','mountain','valley','tab'].filter(k=>k==='cut'?toy.tools.length:k==='tab'?toy.tools.includes('glue'):true);
export const legend=(toy,c)=>`<ul class="legend">${lineKeys(toy).map(k=>`<li><svg viewBox="0 0 60 10" width="60" height="10" aria-hidden="true" fill="none">${LINES[k]}</svg>${c[k]}</li>`).join('')}</ul>`;
export const needs=(toy,l,c)=>[fill(c.sheets,{n:toy.sheets}),...[...toy.tools,...(toy.also||[])].map(k=>c.toolNeed[k])];
export const guide=(toy,l,c,img)=>{const t=toy.text[l],s=toy.steps().list,cells=s.map((x,i)=>`<li><img src="${img(i+1)}" alt=""><h3><b>${i+1}</b>${esc(t.steps[x.id].title)}</h3><p>${esc(t.steps[x.id].text)}</p></li>`),pages=[];
  for(let i=0;i<cells.length;i+=6)pages.push(cells.slice(i,i+6).join(''));const tags=toy.tools.length?toy.tools.map(k=>c.tools[k]):[c.tools.fold];
  return `<!DOCTYPE html><html lang="${l}"><meta charset="utf-8"><title>${esc(t.name)} - ${c.guide}</title><style>
@page{size:210mm 297mm;margin:0}*{box-sizing:border-box}body{margin:0;font:10.5pt/1.55 'Noto Sans CJK KR','Noto Sans KR',sans-serif;color:#26323d;word-break:keep-all;-webkit-print-color-adjust:exact}
section{width:210mm;height:297mm;padding:14mm 14mm 12mm;position:relative;break-after:page;overflow:hidden}section:last-child{break-after:auto}
header{display:flex;justify-content:space-between;font-size:9pt;color:#5a6871;border-bottom:.4mm dashed #1f6b5c;padding-bottom:2mm;margin-bottom:6mm}
h1{font-size:34pt;line-height:1.15;font-weight:900;margin:0 0 3mm}h2{font-size:13pt;margin:0 0 2mm;color:#1f6b5c}h3{font-size:12pt;margin:2mm 0 .5mm;display:flex;gap:2.4mm;align-items:center;line-height:1.3}p{margin:0}
.lead{font-size:12.5pt;max-width:150mm}.tags{display:flex;gap:2mm;margin:3mm 0 5mm;font-weight:700}.tags span{border:.4mm solid #26323d;border-radius:1.4mm;padding:.3mm 2.4mm}
.cover{width:100%;height:109mm;object-fit:cover;border-radius:2mm;display:block}.cols{display:grid;grid-template-columns:1fr 1fr;gap:6mm 10mm;margin-top:7mm}ul{margin:0;padding-left:5mm}.legend{list-style:none;padding:0}.legend li{display:flex;align-items:center;gap:3mm}.legend svg{width:18mm;height:3mm;flex:none}
ol{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:1fr 1fr;gap:5mm 8mm}ol img{width:100%;height:56mm;object-fit:contain;background:#e6efec;border-radius:2mm;display:block}h3 b{background:#1f6b5c;color:#fff;border-radius:50%;width:7mm;height:7mm;display:inline-flex;align-items:center;justify-content:center;font-size:11pt;flex:none}
.last{display:grid;grid-template-columns:1fr 1fr;gap:8mm;margin-top:6mm;border-top:.4mm dashed #1f6b5c;padding-top:5mm}</style>
<section><header><span>${c.site}</span><span>${c.guide}</span></header><h1>${esc(t.name)}</h1><p class="lead">${esc(t.summary)}</p><div class="tags">${tags.map(x=>`<span>${x}</span>`).join('')}<span>${c.levels[toy.level]}</span></div><img class="cover" src="${img('done')}" alt="">
<div class="cols"><div><h2>${c.need}</h2><ul>${needs(toy,l,c).map(x=>`<li>${x}</li>`).join('')}</ul><p style="margin-top:2mm">${esc(t.paper)}</p></div><div><h2>${c.lines}</h2>${legend(toy,c)}</div><div style="grid-column:1/-1"><h2>${c.print}</h2><ul>${c.printTips.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div></div></section>
${pages.map((p,i)=>`<section><header><span>${esc(t.name)}</span><span>${i+2} / ${pages.length+1+(tail(cells.length)?0:1)}</span></header><ol>${p}</ol>${i===pages.length-1&&tail(cells.length)?last(t,c):''}</section>`).join('')}${tail(cells.length)?'':`<section><header><span>${esc(t.name)}</span><span>${pages.length+2} / ${pages.length+2}</span></header>${last(t,c)}</section>`}</html>`};
const tail=n=>n%6>0&&n%6<=4;
const last=(t,c)=>`<div class="last"><div><h2>${c.play}</h2><ul>${t.play.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div><div><h2>${c.science}</h2><p>${esc(t.science)}</p><p style="margin-top:4mm;font-size:9pt;color:#5a6871">${esc(c.aboutText[1])}</p></div></div>`;
