// 화면 없는 Chrome을 띄워 그림과 PDF를 만든다. CHROME 환경 변수로 실행 파일을 바꿀 수 있다
import {spawn} from 'node:child_process';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import http from 'node:http';
const TYPE={'.html':'text/html;charset=utf-8','.js':'text/javascript;charset=utf-8','.css':'text/css;charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.json':'application/json;charset=utf-8','.pdf':'application/pdf','.xml':'application/xml','.txt':'text/plain;charset=utf-8'};
/** 폴더를 보여 주는 서버. extra는 주소별로 바로 돌려줄 내용 */
export const serve=(dir,port=0,extra={})=>new Promise(ok=>{const s=http.createServer((q,r)=>{
  const p=decodeURIComponent(new URL(q.url,'http://x').pathname);if(extra[p]!==undefined){r.writeHead(200,{'content-type':'text/html;charset=utf-8'});return r.end(extra[p])}
  let f=path.join(dir,path.normalize(p));if(p.endsWith('/'))f=path.join(f,'index.html');
  if(!f.startsWith(path.resolve(dir))||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end('404')}
  r.writeHead(200,{'content-type':TYPE[path.extname(f)]||'application/octet-stream','cache-control':'no-store'});fs.createReadStream(f).pipe(r)});
  s.listen(port,'127.0.0.1',()=>ok({url:`http://127.0.0.1:${s.address().port}`,extra,close:()=>{s.closeAllConnections();s.close()}}))});
export async function launch(){
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'paper-workshop-')),errors=[],wait=new Map(),sleep=ms=>new Promise(r=>setTimeout(r,ms));let id=0;
  const proc=spawn(process.env.CHROME||'google-chrome',['--headless=new','--remote-debugging-port=0','--user-data-dir='+dir,'--no-first-run','--hide-scrollbars','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--force-color-profile=srgb',...(process.env.CI?['--no-sandbox']:[]),'about:blank'],{stdio:'ignore',detached:true});
  const close=()=>{try{process.kill(-proc.pid,'SIGKILL')}catch{}try{fs.rmSync(dir,{recursive:true,force:true,maxRetries:10,retryDelay:100})}catch{}};process.on('exit',close);for(const s of ['SIGINT','SIGTERM'])process.on(s,()=>process.exit(1));
  let tab;for(let i=0;i<150&&!tab;i++){await sleep(100);try{const port=fs.readFileSync(path.join(dir,'DevToolsActivePort'),'utf8').split('\n')[0];tab=(await(await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t=>t.type==='page')}catch{}}
  if(!tab)throw Error('Chrome을 실행하지 못함');
  const ws=new WebSocket(tab.webSocketDebuggerUrl);await new Promise((ok,no)=>{ws.onopen=ok;ws.onerror=no});
  ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.id){const w=wait.get(d.id);wait.delete(d.id);d.error?w.no(Error(d.error.message)):w.ok(d.result)}else if(d.method==='Runtime.exceptionThrown')errors.push(d.params.exceptionDetails.exception?.description||d.params.exceptionDetails.text);else if(d.method==='Runtime.consoleAPICalled'&&d.params.type==='error')errors.push(d.params.args.map(a=>a.value||a.description).join(' '))};
  const send=(method,params={})=>new Promise((ok,no)=>{wait.set(++id,{ok,no});ws.send(JSON.stringify({id,method,params}))});
  const ev=async x=>{const r=await send('Runtime.evaluate',{expression:x,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value};
  await send('Page.enable');await send('Runtime.enable');
  const go=async(url,ready='true')=>{await send('Page.navigate',{url});for(let i=0;i<600;i++){await sleep(50);try{if(await ev(`document.readyState==='complete'&&location.href!=='about:blank'&&(${ready})`))return}catch{}}throw Error('페이지가 열리지 않음: '+url+' '+errors.join('\n'))};
  return {send,ev,go,errors,close};
}
