// 작업 중에 단계별 그림과 도안을 한 장에 모아 본다.
//   node tools/preview.mjs plane car --out 폴더      작품마다 <id>.png(단계), <id>-sheet.png(도안)
import fs from 'node:fs';import path from 'node:path';import os from 'node:os';import {spawn} from 'node:child_process';import {launch,serve} from './chrome.mjs';import {ROOT,IDS,load} from './toys.mjs';
const a=process.argv.slice(2),i=a.indexOf('--out'),out=i<0?path.join(os.tmpdir(),'paper-preview'):a.splice(i,2)[1];fs.mkdirSync(out,{recursive:true});
// 여러 작품이면 코어 수의 절반만큼 나누어 동시에 만든다
const ids=a.length?a:IDS,jobs=Math.min(ids.length,Math.max(1,os.cpus().length>>1));
if(jobs>1){const r=await Promise.all(Array.from({length:jobs},(_,j)=>new Promise(ok=>spawn(process.execPath,[process.argv[1],...ids.filter((_,k)=>k%jobs===j),'--out',out],{stdio:'inherit'}).on('exit',ok))));process.exit(r.some(Boolean)?1:0)}
const s=await serve(ROOT),c=await launch(),common=JSON.parse(fs.readFileSync(path.join(ROOT,'src/text/ko.json'),'utf8'));
for(const toy of await load(ids)){const id=toy.id;try{
  await c.go(s.url+'/tools/stage.html','window.ready');const n=await c.ev(`load('${id}').then(x=>x.steps.list.map(s=>s.id))`),img=[];
  for(let k=0;k<n.length;k++)img.push([n[k],await c.ev(`shot('${id}',${k},1200,900,{bg:'#dfe9ee'})`)]);
  const text={...common.sheet,...toy.text.ko?.sheet,_title:toy.text.ko?.name||id,_title2:toy.text.ko?.name||id},sh=[];const px=new Proxy(text,{});
  for(let k=0;k<toy.sheets;k++)for(const m of ['color','line'])sh.push([m+k,await c.ev(`sheet('${id}',${k},'${m}',new Proxy(${JSON.stringify(text)},{get:(o,k)=>o[k]??String(k)}),900)`)]);
  for(const [name,l,cols,w] of [['',img,4,1900],['-sheet',sh,sh.length>2?4:2,1700]]){const html=`<body style="margin:0;background:#789"><div style="display:grid;grid-template-columns:repeat(${cols},1fr);gap:6px;padding:6px;font:14px sans-serif">${l.map(([t,b])=>`<div style="background:#fff"><b>${t}</b><br><img style="width:100%" src="data:image/webp;base64,${b}"></div>`).join('')}</div>`;
    s.extra['/p.html']=html;await c.go(s.url+'/p.html');await c.send('Emulation.setDeviceMetricsOverride',{width:w,height:900,deviceScaleFactor:1,mobile:false});const h=await c.ev('document.documentElement.scrollHeight');
    fs.writeFileSync(path.join(out,id+name+'.png'),Buffer.from((await c.send('Page.captureScreenshot',{format:'png',clip:{x:0,y:0,width:w,height:h,scale:1},captureBeyondViewport:true})).data,'base64'))}
  console.log(id,'ok',n.length)}catch(e){console.log(id,'FAIL',e.message.slice(0,600))}}
s.close();c.close();process.exit(0);
