// 모델을 점검한다. 브라우저가 필요 없다.
//   1. 붙어 있어야 할 종이가 단계마다 붙어 있는가(찢어지거나 늘어난 곳이 없는가)
//      한 단계에서 다음 단계로 옮기는 움직임에서도 붙어 있는가
//   2. 도안이 인쇄할 수 있는 범위 안에 있는가  3. 작품별 치수  4. 한국어와 영어 문구가 짝이 맞는가
import fs from 'node:fs';import path from 'node:path';import {load,LANGS,SRC,json,IDS} from './toys.mjs';import {at,normal,dot,area,inside,middle,len,sub} from '../src/lib/paper.js';import {morph} from '../src/lib/motion.js';import {Art} from '../src/lib/art.js';
const ids=process.argv.slice(2).filter(a=>!a.startsWith('-'));let bad=0;const fail=(...m)=>{bad++;console.log('FAIL',...m)},ok=(...m)=>console.log('  ok',...m);
/** 도안에서 변을 맞댄 두 면이 공간에서도 맞닿아 있는지. 겹의 두께만큼은 벌어질 수 있다 */
const torn=(paper,t)=>{let worst=0,where='';const by={};for(const f of paper.faces)if(!f.waste)(by[f.piece+'/'+f.sheet]??=[]).push(f);
  for(const l of Object.values(by))for(const f of l){const sg=Math.sign(area(f.p));f.p.forEach((a,i)=>{const b=f.p[(i+1)%f.p.length],d=[b[0]-a[0],b[1]-a[1]],L=Math.hypot(...d);if(L<2)return;const w=[d[1]/L*sg*.02,-d[0]/L*sg*.02];
    for(const k of [.1,.5,.9]){const q=[a[0]+d[0]*k,a[1]+d[1]*k],o=[q[0]+w[0],q[1]+w[1]];if(t.slit?.(q,f))continue;const g=l.filter(g=>g!==f&&inside(g.p,o));if(!g.length)continue;const e=Math.min(...g.map(g=>len(sub(at(f,q),at(g,q)))));if(e>worst){worst=e;where=`${f.piece} (${q.map(x=>x.toFixed(1))})`}}})}
  return [worst,where]};
const common=Object.fromEntries(LANGS.map(l=>[l,json(path.join(SRC,'text',l+'.json'))]));
const keys=(o,p='')=>o&&typeof o==='object'?Object.entries(o).flatMap(([k,v])=>keys(v,p+'/'+k)):[p];
const pair=(n,a,b)=>{const x=new Set(keys(a)),y=new Set(keys(b));for(const k of x)if(!y.has(k))fail(n,'영어 문구가 없음',k);for(const k of y)if(!x.has(k))fail(n,'한국어 문구가 없음',k);if(/[가-힣]/.test(JSON.stringify(b)))fail(n,'영어 문구에 한글이 있음')};
pair('common',common.ko,common.en);
for(const toy of await load(ids.length?ids:IDS)){
  console.log(toy.id);const s=toy.steps();
  for(let k=0;k<s.list.length;k++){const st=s.list[k];let w=[0,''];for(const t of [0,.25,.5,.75,1]){if(st.from&&t<st.from)continue;const p=s.at(k,t),r=torn(p,toy);if(r[0]>w[0])w=[...r,t];
      for(const f of p.faces)if(Math.abs(len(f.u)-1)>1e-6||Math.abs(len(f.v)-1)>1e-6||Math.abs(dot(f.u,f.v))>1e-6){fail(toy.id,st.id,'종이가 늘어남');break}}
    const lim=toy.loose?.[st.id]??toy.loose?.all??3.2;(w[0]>lim?fail:ok)(`${toy.id} ${k+1} ${st.id}`,`벌어짐 ${w[0].toFixed(2)}mm`,w[0]>.5?`${w[1]} t=${w[2]}`:'');
    if(k<s.list.length-1){const n=s.list[k+1],m=morph(s.at(k,1),s.at(k+1,n.from??0)),r=[.2,.4,.6,.8].map(t=>torn(m(t).paper,toy)).sort((a,b)=>b[0]-a[0])[0],l=Math.max(lim,toy.loose?.[n.id]??0);if(r[0]>l)fail(`${toy.id} ${st.id} → ${n.id}`,`옮기는 동안 벌어짐 ${r[0].toFixed(2)}mm`,r[1])}
    if(!s.tracks(k).every(l=>l.length>1))fail(toy.id,st.id,'화살표의 점을 찾지 못함')}
  // 접힌 모습에서 계산한 접는 방향을 도안의 선과 비교한다. 여러 번 접는 선은 마지막에 접힌 방향을 쓴다
  const marks=[];for(let i=0;i<toy.sheets;i++){const a=new Art('tex');toy.art(a,i);marks.push(a.lines)}
  const seen=new Map(),dist=([,a,b,c,d],[x,y])=>{const L=(c-a)**2+(d-b)**2,k=Math.max(0,Math.min(1,((x-a)*(c-a)+(y-b)*(d-b))/L));return Math.hypot(a+k*(c-a)-x,b+k*(d-b)-y)};
  for(let k=0;k<(toy.until||s.list.length);k++){if(k<s.list.length-1&&!s.before(k+1))continue;const l=(k<s.list.length-1?s.before(k+1):s.at(k,1)).faces.filter(f=>!f.waste&&!f.soft);for(const f of l){const sg=Math.sign(area(f.p));f.p.forEach((a,i)=>{const b=f.p[(i+1)%f.p.length],d=[b[0]-a[0],b[1]-a[1]],L=Math.hypot(...d);if(L<4)return;const m=[a[0]+d[0]/2,a[1]+d[1]/2],o=[m[0]+d[1]/L*sg*.02,m[1]-d[0]/L*sg*.02];
      if(toy.slit?.(m,f))return;const g=l.find(g=>g!==f&&g.piece===f.piece&&g.sheet===f.sheet&&inside(g.p,o));if(!g||dot(normal(f),normal(g))>.98)return;
      const w=dot(normal(f),sub(at(g,middle(g.p)),at(f,middle(f.p))));if(Math.abs(w)<.05)return;const key=f.sheet+':'+m.map(v=>Math.round(v)).join();seen.set(key,{m,sheet:f.sheet,kind:w<0?'mountain':'valley',step:s.list[k].id})})}}
  let miss=0,thru=0;for(const c of seen.values()){const l=marks[c.sheet].filter(q=>dist(q,c.m)<.4);if(!l.length){if(toy.through)thru++;else{miss++;fail(toy.id,'도안에 접는 선이 없음',c.step,c.m.map(v=>v.toFixed(1)).join())}}else if(!(typeof toy.both==='function'?toy.both(c):toy.both)&&!l.some(q=>q[0]===c.kind)){miss++;fail(toy.id,'접는 방향이 다름',c.step,c.m.map(v=>v.toFixed(1)).join(),'계산: '+c.kind)}}
  if(!miss)ok(`${toy.id} 접는 선 ${seen.size}곳의 방향이 도안과 같음`,thru?`(여러 겹을 함께 접어 표시하지 않은 곳 ${thru})`:'');
  (toy.pieces||[]).forEach((l,i)=>l.forEach((p,j)=>{if(p.some(([x,y])=>x<5||x>205||y<5||y>292))fail(toy.id,'인쇄 여백을 벗어난 조각',i,j);l.forEach((q,k)=>{if(k!==j&&p.some(v=>inside(q,v)))fail(toy.id,'겹친 조각',i,j,k)})}));
  for(const l of LANGS){const x=toy.text[l];if(!x){fail(toy.id,l+'.json이 없음');continue}
    for(const st of s.list)if(!x.steps[st.id])fail(toy.id,l,'단계의 설명이 없음',st.id);if(Object.keys(x.steps).length!==s.list.length)fail(toy.id,l,'단계의 수가 다름');
    for(let i=0;i<toy.sheets;i++)for(const m of ['color','line'])try{toy.art(new Art(m,{...common[l].sheet,...x.sheet,_title:x.name,_title2:x.name}),i)}catch(e){fail(toy.id,l,e.message)}}
  if(toy.text.ko&&toy.text.en)pair(toy.id,toy.text.ko,toy.text.en);
  for(const [n,v,good] of toy.check?.()||[])(good?ok:fail)(toy.id,n,v);
}
console.log(bad?`실패 ${bad}건`:'모두 통과');process.exit(bad?1:0);
