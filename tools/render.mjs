// 작품 하나의 그림과 PDF를 .cache/<작품>/에 만든다. 원본이 그대로이면 다시 만들지 않는다. build.mjs가 작품마다 실행한다.
//   img/<단계>.webp    단계별 3D 그림(배경 투명)          img/tex-<쪽>.webp      3D 보기의 무늬
//   img/<언어>-<색|선>-<쪽>.webp  도안 미리 보기          img/og.jpg             공유 이미지
//   pdf/<언어>-<guide|color|line>.pdf
import fs from 'node:fs';import path from 'node:path';import {createHash} from 'node:crypto';import {fileURLToPath} from 'node:url';
import {launch,serve} from './chrome.mjs';import {ROOT,SRC,CACHE,LANGS,json,load} from './toys.mjs';import {Art} from '../src/lib/art.js';import {guide} from './guide.mjs';
const files=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?files(path.join(d,e.name)):[path.join(d,e.name)]).sort();
// 페이지에서만 쓰는 움직임(motion.js, player.js)은 그림에 영향을 주지 않으므로 뺀다
export const stamp=id=>{const h=createHash('sha256');for(const f of [...files(path.join(SRC,'lib')).filter(f=>!/(motion|player)\.js$/.test(f)),...files(path.join(SRC,'toys',id)),...files(path.join(SRC,'text')),...['render.mjs','guide.mjs','stage.html','chrome.mjs'].map(f=>path.join(ROOT,'tools',f))])h.update(path.relative(ROOT,f)).update(fs.readFileSync(f));return h.digest('hex')};
export const fresh=id=>{try{return fs.readFileSync(path.join(CACHE,id,'stamp'),'utf8')===stamp(id)}catch{return false}};
export async function render(ids){
  const srv=await serve(ROOT),c=await launch(),common=Object.fromEntries(LANGS.map(l=>[l,json(path.join(SRC,'text',l+'.json'))]));
  try{for(const toy of await load(ids)){const id=toy.id,dir=path.join(CACHE,id);fs.rmSync(dir,{recursive:true,force:true});for(const d of ['img','pdf'])fs.mkdirSync(path.join(dir,d),{recursive:true});
    const put=(f,b)=>fs.writeFileSync(path.join(dir,f),Buffer.from(b,'base64')),steps=toy.steps().list,last=steps.length-1,jpg={};
    await c.go(srv.url+'/tools/stage.html','window.ready');
    for(let k=0;k<=last;k++){const [w,j]=await c.ev(`shot('${id}',${k},1600,1200,{as:[{},{bg:'#e6efec',type:'image/jpeg',q:.84}]})`);put(`img/${k+1}.webp`,w);jpg[k+1]=j}
    put('img/done.webp',await c.ev(`shot('${id}',${last},1600,1200,{bare:true})`));jpg.done=await c.ev(`shot('${id}',${last},2000,1200,{bare:true,bg:'#e6efec',type:'image/jpeg',q:.86})`);
    put('img/og.jpg',await c.ev(`shot('${id}',${last},2400,1260,{bare:true,mat:true,type:'image/jpeg',q:.86})`));
    for(let s=0;s<toy.sheets;s++)put(`img/tex-${s+1}.webp`,await c.ev(`sheet('${id}',${s},'tex',{},1260)`));
    const pdf=async(name,html)=>{const p=`/${id}-${name}.html`;srv.extra[p]=html;await c.go(srv.url+p);await c.ev('document.fonts.ready.then(()=>Promise.all([...document.images].map(i=>i.decode())))');put(`pdf/${name}.pdf`,(await c.send('Page.printToPDF',{printBackground:true,preferCSSPageSize:true})).data)};
    for(const l of LANGS){const t=toy.text[l],text={...common[l].sheet,...t.sheet,_title:t.name,_title2:t.name};
      for(const mode of ['color','line']){const pages=[];for(let s=0;s<toy.sheets;s++){const a=new Art(mode,text);toy.art(a,s);pages.push(a.svg())}
        await pdf(`${l}-${mode}`,`<!DOCTYPE html><html lang="${l}"><meta charset="utf-8"><title>${t.name} - ${common[l][mode]}</title><style>@page{size:210mm 297mm;margin:0}body{margin:0}svg{display:block;width:210mm;height:297mm;break-inside:avoid}svg+svg{break-before:page}</style>${pages.join('')}</html>`);
        for(let s=0;s<toy.sheets;s++)fs.writeFileSync(path.join(dir,`img/${l}-${mode}-${s+1}.svg`),pages[s])}
      await pdf(`${l}-guide`,guide(toy,l,common[l],k=>'data:image/jpeg;base64,'+jpg[k]))}
    // 미리 보기는 도안을 연 뒤 작은 그림으로 바꾼다. 도안의 글꼴을 방문자의 기기와 상관없이 보여 준다
    await c.go(srv.url+'/tools/stage.html','window.ready');for(const f of fs.readdirSync(path.join(dir,'img')).filter(f=>f.endsWith('.svg'))){const p=path.join(dir,'img',f);put('img/'+f.replace('.svg','.webp'),await c.ev(`raster(${JSON.stringify(fs.readFileSync(p,'utf8'))},620)`));fs.rmSync(p)}
    if(c.errors.length)throw Error(id+': '+c.errors.join('\n'));
    fs.writeFileSync(path.join(dir,'stamp'),stamp(id));console.log('그림과 PDF',id)}}
  finally{srv.close();c.close()}
}
if(process.argv[1]===fileURLToPath(import.meta.url)){await render(process.argv.slice(2));process.exit(0)}
