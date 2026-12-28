// _site/의 화면을 저장하고, 스크립트 오류, 없는 파일, 가로 넘침, 공유 이미지를 점검한다.
//   node tools/shot.mjs ko/ ko/car/@390 --out 폴더 [--dark] [--click 선택자] [--eval 코드]   @ 뒤는 화면 폭(기본 1280)
//   node tools/shot.mjs --all                                 모든 페이지를 두 가지 폭에서 점검만 한다
import fs from 'node:fs';import path from 'node:path';import os from 'node:os';import {launch,serve} from './chrome.mjs';import {OUT,IDS,LANGS} from './toys.mjs';import {W as OW,H as OH} from './og.mjs';
const a=process.argv.slice(2),opt=(n,d)=>{const i=a.indexOf(n);return i<0?d:a.splice(i,2)[1]},flag=n=>{const i=a.indexOf(n);return i>=0&&!!a.splice(i,1)};
const out=opt('--out',path.join(os.tmpdir(),'paper-shot')),click=opt('--click'),code=opt('--eval'),dark=flag('--dark'),view=flag('--view'),all=flag('--all'),sleep=ms=>new Promise(r=>setTimeout(r,ms));fs.mkdirSync(out,{recursive:true});
const pages=all?LANGS.flatMap(l=>['',...IDS.map(i=>i+'/')].flatMap(p=>[`${l}/${p}`,`${l}/${p}@360`])):a;let bad=0;
const s=await serve(OUT),c=await launch();
// 공유 이미지: 언어가 없는 주소는 열면 바로 이동하므로 파일에서 og:image를 읽고, 그림의 실제 크기를 잰다
if(all){await c.go(s.url+'/404.html');for(const p of [...LANGS.map(l=>l+'/'),''].flatMap(l=>['',...IDS.map(i=>i+'/')].map(i=>l+i))){const u=fs.readFileSync(path.join(OUT,p,'index.html'),'utf8').match(/property="og:image" content="([^"]+)"/)?.[1];
  const z=u&&await c.ev(`(async()=>{const i=new Image();i.src=${JSON.stringify(new URL(u).pathname)};try{await i.decode()}catch{}return i.naturalWidth+'x'+i.naturalHeight})()`);if(z!==`${OW}x${OH}`){bad++;console.log('FAIL 공유 이미지','/'+p,u,z)}}}
await c.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-color-scheme',value:dark?'dark':'light'}]});
for(const x of pages){const [p,w='1280']=x.split('@'),W=+w;c.errors.length=0;await c.send('Emulation.setDeviceMetricsOverride',{width:W,height:W<700?800:900,deviceScaleFactor:1,mobile:W<700});await c.go(`${s.url}/${p}`);
  await c.ev(`(async()=>{document.querySelectorAll('img').forEach(i=>i.loading='eager');await document.fonts.ready;await Promise.all([...document.images].map(i=>i.complete?0:new Promise(r=>i.onload=i.onerror=r)))})()`);
  if(click){await c.ev(`document.querySelector(${JSON.stringify(click)}).click()`);await sleep(2500)}if(code){console.log(p,await c.ev(code));await sleep(600)}
  const r=await c.ev(`({broken:[...document.images].filter(i=>!i.naturalWidth).map(i=>i.src),over:document.documentElement.scrollWidth-innerWidth,h:document.documentElement.scrollHeight,links:[...document.querySelectorAll('a[href]')].map(a=>a.href).filter(h=>h.startsWith(location.origin))})`);
  for(const h of r.links){const u=decodeURIComponent(new URL(h).pathname),f=path.join(OUT,u,u.endsWith('/')?'index.html':'');if(!fs.existsSync(f)){bad++;console.log('FAIL 없는 링크',p,u)}}
  if(r.broken.length||r.over>0||c.errors.length){bad++;console.log('FAIL',x,JSON.stringify({broken:r.broken,over:r.over,errors:c.errors}))}
  if(!all){const f=path.join(out,(p.replace(/\/$/,'').replace(/\W+/g,'-')||'root')+'-'+w+(dark?'-dark':'')+(click?'-click':'')+'.png');fs.writeFileSync(f,Buffer.from((await c.send('Page.captureScreenshot',{format:'png',...(view||click?{}:{clip:{x:0,y:0,width:W,height:Math.min(r.h,9000),scale:1},captureBeyondViewport:true})})).data,'base64'));console.log(f)}}
console.log(bad?`실패 ${bad}건`:`통과: ${pages.length}쪽`);s.close();c.close();process.exit(bad?1:0);
