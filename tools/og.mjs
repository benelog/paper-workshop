// 공유 이미지(og:image, 1200×630)를 .cache/og/에 만든다. 글, 완성 그림, 이 파일이 그대로이면 다시 만들지 않는다.
//   <작품>/og-<언어>.jpg   작품 이름, 태그, 완성 그림
//   og-<언어>.jpg, og.jpg  홈. og.jpg는 언어가 없는 주소(/)에 쓰며 두 언어의 이름을 함께 넣는다
// 언어가 없는 작품 주소에는 render.mjs가 만드는 글자 없는 그림(img/<작품>/og.jpg)을 쓴다.
import fs from 'node:fs';import path from 'node:path';import os from 'node:os';import {createHash} from 'node:crypto';import {fileURLToPath} from 'node:url';
import {launch,serve} from './chrome.mjs';import {CACHE,LANGS} from './toys.mjs';import {esc,fill} from './guide.mjs';
export const W=1200,H=630,DIR=path.join(CACHE,'og');
// 홈에 놓는 작품: 가운데의 x, y와 폭, 기울기
const HOME=[['plane',905,118,400,-4],['star',610,440,290,-8],['puppet',1062,330,270,4],['dino',215,492,390,0],['car',905,478,430,0]];
const css=`*{box-sizing:border-box;margin:0}body{width:${W}px;height:${H}px;overflow:hidden;position:relative;color:#fff;font:700 30px/1.3 'Noto Sans CJK KR','Noto Sans KR',sans-serif;word-break:keep-all;background:#1f6b5c;
background-image:linear-gradient(#ffffff30 2px,transparent 2px),linear-gradient(90deg,#ffffff30 2px,transparent 2px),linear-gradient(#ffffff14 1px,transparent 1px),linear-gradient(90deg,#ffffff14 1px,transparent 1px);background-size:150px 150px,150px 150px,30px 30px,30px 30px}
img{position:absolute;transform:translate(-50%,-50%) rotate(var(--r,0deg))}.t{position:absolute;left:60px;width:460px}h1,p{text-wrap:balance}h1{font-size:96px;line-height:1.14;letter-spacing:-.02em}
.toy{top:0;height:100%;display:flex;flex-direction:column;justify-content:center;gap:30px}.brand{color:#ffc93c;font-size:32px}.tags{display:flex;flex-wrap:wrap;gap:12px;font-size:28px}.tags span{border:3px solid #fff;border-radius:8px;padding:3px 16px;background:#1f6b5c}.tags .fold{background:#ffc93c;border-color:#ffc93c;color:#26323d}
.home{top:58px;width:640px}.home p{font-size:34px;margin-top:18px;max-width:560px}`;
// 이름이 길면 칸에 들어갈 때까지 글자를 줄인다
const fit=`<script>const h=document.querySelector('h1');for(let s=96;s>48&&(h.scrollWidth>h.clientWidth||h.getClientRects()[0].height>s*1.14*2+2);)h.style.fontSize=(s-=2)+'px'</script>`;
const html=(l,body)=>`<!DOCTYPE html><html lang="${l}"><meta charset="utf-8"><style>${css}</style><body>${body}${fit}</body></html>`;
const pic=(id,x,y,w,r=0)=>`<img src="/${id}/img/done.webp" alt="" style="left:${x}px;top:${y}px;width:${w}px;--r:${r}deg">`;
const toyCard=(t,l,c)=>html(l,`${pic(t.id,850,H/2,680)}<div class="t toy"><div class="brand">${esc(c.site)}</div><h1>${esc(t.text[l].name)}</h1><div class="tags">${t.tools.length?t.tools.map(k=>`<span>${c.tools[k]}</span>`).join(''):`<span class="fold">${c.tools.fold}</span>`}<span>${c.levels[t.level]}</span><span>${fill(c.sheets,{n:t.sheets})}</span></div></div>`);
const homeCard=(l,title,sub)=>html(l,`${HOME.map(a=>pic(...a)).join('')}<div class="t home"><h1>${esc(title)}</h1><p>${esc(sub)}</p></div>`);
export async function cards(toys,C){
  const list={'og.jpg':homeCard('ko',C.ko.site,C.en.site)};
  for(const l of LANGS){list[`og-${l}.jpg`]=homeCard(l,C[l].site,C[l].tagline);for(const t of toys)list[`${t.id}/og-${l}.jpg`]=toyCard(t,l,C[l])}
  const h=createHash('sha256').update(fs.readFileSync(fileURLToPath(import.meta.url))).update(JSON.stringify(list));for(const t of toys)h.update(fs.readFileSync(path.join(CACHE,t.id,'img/done.webp')));
  const stamp=h.digest('hex'),mark=path.join(DIR,'stamp');if(fs.existsSync(mark)&&fs.readFileSync(mark,'utf8')===stamp)return;
  fs.rmSync(DIR,{recursive:true,force:true});const srv=await serve(CACHE),all=Object.entries(list),jobs=Math.min(4,Math.max(2,os.cpus().length>>1));
  // Chrome 몇 개가 나누어 동시에 찍는다
  const work=async j=>{const c=await launch();try{await c.send('Emulation.setDeviceMetricsOverride',{width:W,height:H,deviceScaleFactor:1,mobile:false});
    for(const [f,s] of all.filter((_,k)=>k%jobs===j)){const p=`/${f}.html`,out=path.join(DIR,f);srv.extra[p]=s;await c.go(srv.url+p);await c.ev('Promise.all([document.fonts.ready,...[...document.images].map(i=>i.decode())])');
      if(await c.ev(`(h=>h.scrollWidth>h.clientWidth)(document.querySelector('h1'))`))throw Error('공유 이미지의 이름이 넘침: '+f);
      fs.mkdirSync(path.dirname(out),{recursive:true});fs.writeFileSync(out,Buffer.from((await c.send('Page.captureScreenshot',{format:'jpeg',quality:88})).data,'base64'))}
    if(c.errors.length)throw Error(c.errors.join('\n'))}finally{c.close()}};
  try{await Promise.all(Array.from({length:jobs},(_,j)=>work(j)));fs.writeFileSync(mark,stamp);console.log('공유 이미지',all.length+'장')}finally{srv.close()}
}
