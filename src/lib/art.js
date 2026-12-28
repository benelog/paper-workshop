// 도안을 SVG로 그린다. 같은 그림에서 색을 넣은 도안, 색이 없는 도안, 3D 그림의 무늬를 만든다. 단위는 mm이다.
const n=x=>+(+x).toFixed(2);
export const poly=p=>'M'+p.map(q=>n(q[0])+' '+n(q[1])).join('L')+'Z';
export const circle=(x,y,r,s=r)=>`M${n(x-r)} ${n(y)}a${n(r)} ${n(s)} 0 1 0 ${n(2*r)} 0a${n(r)} ${n(s)} 0 1 0 ${n(-2*r)} 0Z`;
export const rect=(x,y,w,h,r=0)=>r?`M${n(x+r)} ${n(y)}h${n(w-2*r)}a${r} ${r} 0 0 1 ${r} ${r}v${n(h-2*r)}a${r} ${r} 0 0 1 ${-r} ${r}h${n(2*r-w)}a${r} ${r} 0 0 1 ${-r} ${-r}v${n(2*r-h)}a${r} ${r} 0 0 1 ${r} ${-r}Z`:`M${n(x)} ${n(y)}h${n(w)}v${n(h)}h${n(-w)}Z`;
export const star=(x,y,R,r=R*.45,k=5,a0=-90)=>poly(Array.from({length:k*2},(_,i)=>{const a=(a0+i*180/k)*Math.PI/180,q=i%2?r:R;return [x+q*Math.cos(a),y+q*Math.sin(a)]}));
export const heart=(x,y,s)=>`M${n(x)} ${n(y+s*.9)}C${n(x-s*1.5)} ${n(y-s*.1)} ${n(x-s*.8)} ${n(y-s*1.1)} ${n(x)} ${n(y-s*.35)}C${n(x+s*.8)} ${n(y-s*1.1)} ${n(x+s*1.5)} ${n(y-s*.1)} ${n(x)} ${n(y+s*.9)}Z`;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let uid=0;

export class Art{
  /** mode: color(색), line(색칠용), tex(3D의 무늬). text는 도안에 쓰는 언어별 문구 */
  constructor(mode,text={}){this.mode=mode;this.text=text;this.a=[];this.m=[];this.lines=[]}
  get blank(){return this.mode==='line'}
  /** 색칠할 도형. keep이면 색이 없는 도안에서도 색을 유지한다(눈동자 등) */
  p(d,fill,{keep,stroke,w=.35,op}={}){
    const f=this.blank?(keep?fill:'#fff'):fill,s=this.blank?(keep?'none':'#8b949c'):stroke||'none';
    this.a.push(`<path d="${d}" fill="${f}"${s!=='none'?` stroke="${s}" stroke-width="${this.blank?.3:w}" stroke-linejoin="round"`:''}${op&&!this.blank?` opacity="${op}"`:''}/>`);return this}
  /** 선으로만 그리는 부분(입, 수염 등) */
  s(d,color='#26323d',w=.8){this.a.push(`<path d="${d}" fill="none" stroke="${this.blank?(w>.6?'#59636c':'#aab2b9'):color}" stroke-width="${this.blank?Math.min(w,.6):w}" stroke-linecap="round" stroke-linejoin="round"/>`);return this}
  eye(x,y,r,look=[0,0]){this.p(circle(x,y,r),'#fff',{stroke:'#26323d',w:.5});this.p(circle(x+look[0]*r*.35,y+look[1]*r*.35,r*.55),'#26323d',{keep:1});this.p(circle(x+look[0]*r*.35-r*.18,y+look[1]*r*.35-r*.2,r*.17),'#fff',{keep:1});return this}
  group(fn,{clip,at}={}){const o=this.a;this.a=[];fn(this);let s=this.a.join('');this.a=o;if(at)s=`<g transform="${at}">${s}</g>`;if(clip){const i='c'+uid++;s=`<clipPath id="${i}"><path d="${clip}"/></clipPath><g clip-path="url(#${i})">${s}</g>`}this.a.push(s);return this}
  line(d,k){const st={cut:['#26323d',.45,''],in:['#e4402c',.45,'2.4 1.5'],out:['#1c62b8',.45,'5 1.3 .7 1.3']}[k];if(k!=='cut')this.m.push(`<path d="${d}" fill="none" stroke="#fff" stroke-width="1.1" opacity=".65"/>`);
    this.m.push(`<path d="${d}" fill="none" stroke="${st[0]}" stroke-width="${st[1]}"${st[2]?` stroke-dasharray="${st[2]}"`:''} stroke-linejoin="round"/>`);return this}
  cut(d){return this.line(d,'cut')}
  /** 골 접기: 인쇄면이 안으로 / 산 접기: 인쇄면이 밖으로 */
  valley(...q){this.lines.push(['valley',...q]);return this.line(`M${n(q[0])} ${n(q[1])}L${n(q[2])} ${n(q[3])}`,'in')}
  mountain(...q){this.lines.push(['mountain',...q]);return this.line(`M${n(q[0])} ${n(q[1])}L${n(q[2])} ${n(q[3])}`,'out')}
  tab(p,t){const i='h'+uid++,x=p.reduce((s,q)=>s+q[0],0)/p.length,y=p.reduce((s,q)=>s+q[1],0)/p.length;
    this.a.push(`<pattern id="${i}" width="2.4" height="2.4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="2.4" height="2.4" fill="#fff"/><path d="M0 0V2.4" stroke="#c3cbd1" stroke-width=".9"/></pattern><path d="${poly(p)}" fill="url(#${i})"/>`);
    if(t)this.label(x,y,t[0],{size:t[2]||3,rot:t[1]||0,halo:1});return this}
  /** 언어별 문구. k는 문구의 이름이거나 {t:'그대로 쓸 글자'} */
  label(x,y,k,{size=3.2,rot=0,fill='#26323d',bold,halo,anchor='middle',lh=1.25}={}){if(this.mode==='tex'&&typeof k==='string')return this;
    const s=typeof k==='string'?this.text[k]:k.t;if(s===undefined)throw Error('도안 문구가 없음: '+k);const l=String(s).split('\n');
    (halo?this.m:this.a).push(`<g transform="translate(${n(x)} ${n(y)}) rotate(${rot})" font-size="${size}" text-anchor="${anchor}" font-weight="${bold?700:400}" fill="${fill}"${halo?' stroke="#fff" stroke-width=".9" paint-order="stroke" stroke-linejoin="round"':''}>${l.map((v,i)=>`<text y="${n((i-(l.length-1)/2)*size*lh+size*.36)}">${esc(v)}</text>`).join('')}</g>`);return this}
  dot(x,y,t,c='#26323d'){this.m.push(`<circle cx="${n(x)}" cy="${n(y)}" r="2.3" fill="${c}"/>`);if(t)this.m.push(`<text x="${n(x)}" y="${n(y+1.15)}" font-size="3.2" font-weight="700" fill="#fff" text-anchor="middle">${t}</text>`);return this}
  /** 배율을 확인하는 50mm 자 */
  ruler(x,y){if(this.mode==='tex')return this;this.m.push(`<path d="M${x} ${y-1.5}v3M${x} ${y}h50M${x+50} ${y-1.5}v3${Array.from({length:4},(_,i)=>`M${x+10*(i+1)} ${y-.8}v1.6`).join('')}" stroke="#26323d" stroke-width=".3" fill="none"/>`);return this.label(x+25,y+4,'_ruler',{size:2.6,halo:1})}
  svg(size=[210,297]){return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size[0]} ${size[1]}" width="${size[0]}mm" height="${size[1]}mm" font-family="'Noto Sans CJK KR','Noto Sans KR',sans-serif"><rect width="100%" height="100%" fill="#fff"/>${this.a.join('')}${this.m.join('')}</svg>`}
}
