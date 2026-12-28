// 헥사플렉사곤: 정삼각형 10칸 띠를 접어 만드는, 뒤집을수록 그림이 바뀌는 육각형
import {Paper,Steps,at,middle,turning,triangleTo,rad,deg,sub,add,mul,lerp} from '../../lib/paper.js';
import {rect,circle,poly} from '../../lib/art.js';
const S=50,HT=S*Math.sqrt(3)/2,X=105,Y0=11,F=m=>[0,Y0+S*m],O=m=>[HT,Y0+S*(m+.5)]; // F: 가운데 선 위의 점, O: 바깥 선 위의 점. [가운데 선에서 떨어진 거리, y]
const tri=k=>k%2?[O(k>>1),O((k>>1)+1),F((k>>1)+1)]:[F(k>>1),F((k>>1)+1),O(k>>1)];
const shared=k=>{const a=tri(k),b=tri(k+1);return a.filter(p=>b.some(q=>Math.hypot(p[0]-q[0],p[1]-q[1])<1e-6))};
const page=(r,[d,y])=>[X+(r?d:-d),y];
const leaves=Array.from({length:20},(_,i)=>({k:i>>1,r:i%2}));
const flat=new Paper(leaves.map(({k,r})=>({...Paper.sheet({poly:tri(k).map(q=>page(r,q)),center:[X,148.5]}).faces[0],k,r})));
/** 두 겹이 된 띠. 칸 k와 k+1 사이를 a[k]도 접는다(+는 처음의 위쪽으로). z는 칸마다 겹의 높이 */
const chain=(a,z=[])=>{let m={pt:p=>p,dir:p=>p};const w=q=>[-q[0],148.5-q[1],0],out=[];
  for(let k=0;k<10;k++){for(const r of [0,1]){const g=q=>m.pt(w([r?q[0]-X:X-q[0],q[1]])),n=m.dir([0,0,1]),o=add(add(g([0,0]),mul(n,r?-.12:.12)),[0,0,(z[k]||0)*.55]);out.push({p:tri(k).map(q=>page(r,q)),k,r,o,u:sub(g([1,0]),g([0,0])),v:sub(g([0,1]),g([0,0])),sheet:0,piece:'a',hot:[]})}
    if(k<9&&a[k]){let [P,Q]=shared(k).map(q=>m.pt(w(q)));const c=m.pt(w(middle(tri(k+1)))),l=sub(c,P),d=sub(Q,P),up=m.dir([0,0,1]);
      const s=(d[1]*l[2]-d[2]*l[1])*up[0]+(d[2]*l[0]-d[0]*l[2])*up[1]+(d[0]*l[1]-d[1]*l[0])*up[2]>0?1:-1,t=turning(P,d,s*a[k]),b=m;m={pt:p=>t.pt(b.pt(p)),dir:p=>t.dir(b.dir(p))}}}
  return new Paper(out)};
// 상태 1: 사자가 위, 개구리가 아래. 상태 2: 고양이가 위, 사자가 아래. 같은 띠를 접는 자리만 다르다
const S1={a:[0,0,-180,0,0,180,0,0,-180],z:[0,.5,1,0,.5,1,0,.5,1,-1]},S2={a:[180,0,0,-180,0,0,180,0,0],z:[1,-1,0,1,-1,0,1,-1,0,0]};
const state=s=>{const p=chain(s.a,s.z),c=center(p);return p.shift([-c[0],-c[1],0])};
/** 여섯 칸이 모이는 점 */
const center=p=>{const n={};for(const f of p.faces)for(const q of f.p){const [x,y]=at(f,q),k=Math.round(x*5)+','+Math.round(y*5);(n[k]??={x,y,s:new Set()}).s.add(Math.round(at(f,middle(f.p))[0])+','+Math.round(at(f,middle(f.p))[1]))}
  return (b=>[b.x,b.y])(Object.values(n).sort((a,b)=>b.s.size-a.s.size)[0])};
const azi=p=>deg(Math.atan2(p[1],p[0]));
/** 가운데를 세우거나 누른 모습. 모서리 빛살이 하나 걸러 b도, 나머지는 그에 맞는 각도로 기운다. pairs의 두 칸 사이가 b가 아닌 쪽 */
const pinch=(p,pairs,b)=>{const mids=k=>at(p.faces.find(f=>f.k===k&&!f.r),middle(p.faces.find(f=>f.k===k&&!f.r).p));
  const az0=pairs.map(([i,j])=>{const c=add(mids(i),mids(j));return azi(c)}),near=(x,y)=>Math.abs(((x-y)%360+540)%360-180);
  const B=rad(b),A=Math.cos(B)/2,C=Math.sin(B),R=Math.hypot(A,C),ph=Math.atan2(C,A),a=[ph-Math.acos(.5/R),ph+Math.acos(.5/R)].sort((x,y)=>Math.abs(x)-Math.abs(y))[0];
  return p.map(f=>{const c=azi(at(f,middle(f.p))),g=[-30,30].map(d=>c+d),u=(q,e)=>[Math.cos(rad(q))*Math.cos(e)*S,Math.sin(rad(q))*Math.cos(e)*S,Math.sin(e)*S],e=q=>az0.some(x=>near(x,q)<5)?a:B;
    const m=triangleTo([[0,0,0],u(g[0],0),u(g[1],0)],[[0,0,0],u(g[0],e(g[0])),u(g[1],e(g[1]))]);return {...f,o:m.pt(f.o),u:m.dir(f.u),v:m.dir(f.v)}})};
const one=state(S1),two=state(S2);
const P1=[[0,1],[3,4],[6,7]],P2=[[2,3],[5,6],[8,0]];
export const hexa={one,two,S,center,state,chain,S1,S2};
/** 그림 한 장이 실리는 칸과, 그림 좌표를 도안 좌표로 옮기는 행렬 */
const seen=(p,up)=>{const best={};for(const f of p.faces){const c=at(f,middle(f.p)),n=f.v[0]*f.u[1]-f.v[1]*f.u[0];if((n>0)!==up)continue;const key=Object.keys(best).find(k=>Math.hypot(best[k].c[0]-c[0],best[k].c[1]-c[1])<3)??Math.random();if(!best[key]||(up?c[2]>best[key].c[2]:c[2]<best[key].c[2]))best[key]={f,c}}
  return Object.values(best).map(({f})=>{const s=up?1:-1; // 그림의 (x,y아래) = (s·X, -Y)
    const ux=s*f.u[0],uy=-f.u[1],vx=s*f.v[0],vy=-f.v[1],ox=s*f.o[0],oy=-f.o[1],D=ux*vy-uy*vx;
    return {f,m:[vy/D,-uy/D,-vx/D,ux/D,(vx*oy-vy*ox)/D,(uy*ox-ux*oy)/D]}})};
export const faces={lion:seen(one,true),frog:seen(one,false),cat:seen(two,true)};
const PIC={
  lion(a){a.p(circle(0,0,52),'#ffc93c');for(let i=0;i<12;i++){const t=i*Math.PI/6;a.p(circle(33*Math.cos(t),33*Math.sin(t),9.5),'#d9731a')}a.p(circle(0,0,31),'#ffb347');a.p(circle(-21,-22,6.5),'#ffb347').p(circle(21,-22,6.5),'#ffb347');a.eye(-10,-6,4.6).eye(10,-6,4.6);a.p(circle(0,11,11,8.5),'#fff0c9');a.p('M-4 5.500h8l-4 5z','#26323d',{keep:1});a.s('M0 10.500v3M-6 14q3 4 6 -.5q3 4.500 6 .5')},
  frog(a){a.p(circle(0,0,52),'#8cd3f2');a.p(circle(0,5,32,27),'#57a83a');a.p(circle(-17,-20,10.5),'#57a83a').p(circle(17,-20,10.5),'#57a83a');a.eye(-17,-20,7).eye(17,-20,7);a.p(circle(-21,8,5,3.4),'#f7a392').p(circle(21,8,5,3.4),'#f7a392');a.s('M-15 10q15 14 30 0','#1d5a22',1.2);a.p(circle(-3,1,.9),'#26323d',{keep:1}).p(circle(3,1,.9),'#26323d',{keep:1})},
  cat(a){a.p(circle(0,0,52),'#7b5bb8');for(const [x,y] of [[-36,-14],[36,-16],[-30,26],[31,27],[0,-41],[0,41]])a.p(circle(x,y,2.6),'#ffe684');a.p('M-26 -4L-25 -31L-8 -22Z','#f4f1f8').p('M26 -4L25 -31L8 -22Z','#f4f1f8').p('M-22 -13L-21.500 -25L-13 -20Z','#f7a392').p('M22 -13L21.500 -25L13 -20Z','#f7a392');a.p(circle(0,3,28,25),'#f4f1f8');a.eye(-11,-1,5).eye(11,-1,5);a.p('M-3 8h6l-3 3.500z','#e4402c');a.s('M0 11.500v2.500M-6 14q3 4 6 0q3 4 6 0M-15 11l-13 -2M-15 14l-13 2M15 11l13 -2M15 14l13 2')},
};
const whole=[[X,Y0],[X,Y0+S*5],[X-HT,Y0+S*5.5],[X-HT,Y0+S*.5]],outer=[[X-HT,Y0+S*.5],[X,Y0],[X+HT,Y0+S*.5],[X+HT,Y0+S*5.5],[X,Y0+S*5],[X-HT,Y0+S*5.5]];
const lengthwise=(p,t)=>p.map(f=>{const m=turning([0,0,-.12*t],[0,1,0],180*t);return {...f,o:m.pt(f.o),u:m.dir(f.u),v:m.dir(f.v)}},f=>f.r===1);
const seq=(a,z)=>chain(a,z);
export default {
  check(){return [['상태 1',one],['상태 2',two]].map(([n,p])=>{const f=k=>p.faces.find(f=>f.k===k&&f.r===1),a=f(0),b=f(9),e=Math.max(...a.p.map((q,i)=>Math.hypot(...[0,1].map(j=>at(a,q)[j]-at(b,b.p.map(r=>r)[i])[j]))));return [`${n}: 칸 1과 칸 10의 어긋남 ${e.toFixed(3)}mm`,'',e<.01]})},
  sheets:1,tools:['scissors','glue'],level:3,both:true,
  art(a){
    a.label(30,120,'_title',{size:5.4,bold:1,rot:-90});a.label(39,120,'_caption',{size:2.8,rot:-90});a.ruler(7,284);a.label(180,150,'note',{size:3.6,rot:90});
    for(const [k,l] of Object.entries(faces))for(const {f,m} of l)a.group(b=>b.group(PIC[k],{at:`matrix(${m.map(v=>+v.toFixed(5)).join(' ')})`}),{clip:poly(f.p)});
    for(const k of [0,9]){const p=tri(k).map(q=>page(1,q));a.tab(p,['tab',0,3.4])}
    a.cut(poly(outer));a.mountain(X,Y0,X,Y0+S*5);
    for(let k=0;k<9;k++)for(const r of [0,1]){const [p,q]=shared(k).map(v=>page(r,v)),hot=[2,5,8].includes(k);a.mountain(...p,...q);if(hot&&!r)a.dot((p[0]+q[0])/2,(p[1]+q[1])/2,[2,5,8].indexOf(k)+1,'#e4402c')}
  },
  steps:()=>new Steps(flat)
    .step({id:'cut',t:1,view:{az:-20,el:50},pose:(p,t)=>Paper.join(Paper.sheet({waste:true,piece:'w'}).map(f=>({...f,holes:[outer]})),flat.shift([0,0,4+28*t])),after:p=>p,props:()=>[{type:'scissors',pos:[50,-100,34],rot:[0,0,2],scale:1.2}]})
    .step({id:'glue',t:.7,view:{az:-26,el:32},pose:lengthwise,track:[[X+HT-1,150]],props:()=>[{type:'glue',pos:[-74,30,-18],rot:[0,0,0],scale:.9}],after:()=>seq([])})
    .step({id:'crease',t:1,view:{az:-62,el:32},pose:(p,t)=>seq(Array.from({length:9},(_,i)=>(i%2?-1:1)*62*t)),after:p=>p})
    .step({id:'first',t:.62,view:{az:-50,el:40},pose:(p,t)=>seq([0,0,-180*t],[0,.5*t,t]),track:[[X-HT/2,Y0+S*5,'a']]})
    .step({id:'second',t:.7,view:{az:-50,el:46},pose:(p,t)=>{const c=center(state0);return seq([0,0,-180,0,0,180*t],[0,.5,1,0,.5,1,0,.5,1,1].map((v,i)=>i>6?v+2*(1-t):v)).shift([-c[0],-c[1],0])},after:p=>one,track:[[X-HT/2,Y0+S*5,'a']]})
    .step({id:'close',t:.5,view:{az:-50,el:26,zoom:1.05},pose:(p,t)=>{const q=chain(S1.a.map((v,i)=>i===8?v*t:v),S1.z),c=center(state0);return q.shift([-c[0],-c[1],0])},after:p=>one,track:[[X-HT+1,Y0+S*5.5-1.5,'a']]})
    .step({id:'pinch',t:1,view:{az:-10,el:36},pose:(p,t)=>pinch(one,P1,-62*t).rest(),after:p=>p})
    .step({id:'open',t:1,view:{az:-10,el:42},pose:(p,t)=>pinch(two,P2,90-46*t).rest(),after:p=>p,arrows:()=>[90,210,330].map(d=>[8,20,34].map((r,i)=>{const g=rad(d+arrowTurn);return [r*Math.cos(g),r*Math.sin(g),[62,62,50][i]]}))})
    .step({id:'done',t:1,view:{az:-14,el:48},pose:()=>Paper.join(one.shift([-54,0,0]).rest(),two.map(f=>({...f,piece:'b'})).shift([54,0,0]).rest())})
};
const state0=chain(S1.a,S1.z),arrowTurn=(()=>{const f=two.faces.find(f=>f.k===2&&!f.r),g=two.faces.find(f=>f.k===3&&!f.r);return azi(add(at(f,middle(f.p)),at(g,middle(g.p))))-90+60})();
