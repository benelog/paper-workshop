// 한 단계의 끝 모습을 다음 단계의 첫 모습으로 잇는 움직임. 면은 늘어나지 않고, 이웃한 면은 접는 선을 축으로 돌아 떨어지지 않는다.
import {Paper,at,normal,middle,area,inside,add,sub,mul,dot,cross,unit,len,deg,turning,frame,reframe} from './paper.js';
const after=(m,n)=>({dir:x=>m.dir(n.dir(x)),pt:x=>m.pt(n.pt(x))});
/** 강체 운동을 축 둘레의 회전과 축 방향의 이동으로 나눈다. c는 축 위의 점, w는 각도, d는 이동 */
const screw=m=>{
  const X=m.dir([1,0,0]),Y=m.dir([0,1,0]),Z=m.dir([0,0,1]),d=m.pt([0,0,0]),c=(X[0]+Y[1]+Z[2]-1)/2;
  let a=[Y[2]-Z[1],Z[0]-X[2],X[1]-Y[0]];const w=Math.atan2(len(a)/2,c);if(w<1e-5)return {w:0,d};
  // 반 바퀴에 가까우면 회전축을 대칭인 부분에서 구한다
  if(w>3.1){const l=[[X[0]-c,(X[1]+Y[0])/2,(X[2]+Z[0])/2],[(X[1]+Y[0])/2,Y[1]-c,(Y[2]+Z[1])/2],[(X[2]+Z[0])/2,(Y[2]+Z[1])/2,Z[2]-c]].sort((p,q)=>len(q)-len(p))[0];a=dot(l,a)<0?mul(l,-1):l}
  a=unit(a);const along=mul(a,dot(a,d)),e=sub(d,along);return {w,a,d:along,c:mul(add(e,mul(cross(a,e),1/Math.tan(w/2))),.5)};
};
/** 운동을 s(0~1)만큼만 한다. back이면 반대쪽으로 돈다 */
const part=({w,a,c,d},s,back)=>{if(!w)return {dir:x=>x,pt:x=>add(x,mul(d,s))};const t=turning(c,a,deg(w-(back?2*Math.PI:0))*s),k=mul(d,s);return {dir:t.dir,pt:x=>add(t.pt(x),k)}};

const box=p=>[0,1].flatMap(i=>[Math.min(...p.map(q=>q[i])),Math.max(...p.map(q=>q[i]))]),convex=p=>{const s=Math.sign(area(p));return p.every((a,i)=>{const b=p[(i+1)%p.length],c=p[(i+2)%p.length];return s*((b[0]-a[0])*(c[1]-b[1])-(b[1]-a[1])*(c[0]-b[0]))>-1e-6})};
/** 도안의 두 면이 겹치는 부분. 둘 다 오목하면 작은 쪽을 쓴다 */
const common=(f,g)=>{
  const [a,b,c,d]=f.box??=box(f.p),[x,y,z,w]=g.box??=box(g.p);if(a>y-.01||b<x+.01||c>w-.01||d<z+.01)return null;
  let [p,k]=(g.convex??=convex(g.p))?[f.p,g.p]:(f.convex??=convex(f.p))?[g.p,f.p]:[Math.abs(area(f.p))<Math.abs(area(g.p))?f.p:g.p];if(!k)return inside(f.p,middle(g.p))||inside(g.p,middle(f.p))?p:null;
  const s=Math.sign(area(k));for(let i=0;i<k.length&&p.length;i++){const a=k[i],b=k[(i+1)%k.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<1e-6)continue;const h=q=>s*((b[0]-a[0])*(q[1]-a[1])-(b[1]-a[1])*(q[0]-a[0]))/L,o=[];
    p.forEach((q,j)=>{const r=p[(j+1)%p.length],m=h(q),n=h(r);if(m>-1e-4)o.push(q);if(m>1e-4&&n<-1e-4||m<-1e-4&&n>1e-4)o.push([q[0]+(r[0]-q[0])*m/(m-n),q[1]+(r[1]-q[1])*m/(m-n)])});p=o}
  return p.length>2&&Math.abs(area(p))>.05?p:null;
};

/** A에서 B로 가는 움직임. s를 넣으면 그때의 종이(paper)와 사라지는 종이(gone), 새로 나오는 종이(come)를 돌려준다 */
export function morph(A,B){
  // 도안에서 같은 자리에 있는 면끼리 짝을 짓고, 앞뒤에서 다르게 나뉘었으면 겹치는 부분으로 나눈다
  const live=p=>p.faces.filter(f=>!f.waste).map(f=>({...f})),la=live(A),cell=[],fresh=B.faces.filter(f=>f.waste);
  for(const b of live(B)){const by={};for(const a of la)if(a.sheet===b.sheet){const p=common(a,b);if(p)(by[a.piece]??=[]).push({a,b,p})}
    const sum=l=>l.reduce((s,c)=>s+Math.abs(area(c.p)),0),l=by[b.piece]||Object.values(by).sort((x,y)=>sum(y)-sum(x))[0];l&&sum(l)>Math.abs(area(b.p))*.5?cell.push(...l):fresh.push(b)}
  const used=new Set(cell.map(c=>c.a)),gone=new Paper([...la.filter(f=>!used.has(f)),...A.faces.filter(f=>f.waste)]).cool(),come=new Paper(fresh).cool();
  for(const c of cell){c.m=reframe(frame(c.a),frame(c.b));c.inv=reframe(frame(c.b),frame(c.a));c.s=screw(c.m);c.mid=middle(c.p);c.near=[]}
  // 앞뒤 모습에서 모두 붙어 있는 이웃. 가위로 갈라져 벌어진 곳은 뺀다
  cell.forEach((c,i)=>{const sg=Math.sign(area(c.p));c.p.forEach((a,j)=>{const b=c.p[(j+1)%c.p.length],d=[b[0]-a[0],b[1]-a[1]],L=Math.hypot(...d);if(L<1)return;
    for(const k of [.1,.5,.9]){const q=[a[0]+d[0]*k,a[1]+d[1]*k],o=[q[0]+d[1]/L*sg*.02,q[1]-d[0]/L*sg*.02],g=cell.findIndex((g,n)=>n!==i&&g.b.piece===c.b.piece&&g.b.sheet===c.b.sheet&&inside(g.p,o));
      if(g<0||c.near.includes(g)||len(sub(at(c.a,q),at(cell[g].a,q)))>16||len(sub(at(c.b,q),at(cell[g].b,q)))>16)continue;c.near.push(g);cell[g].near.push(i)}})});
  // 가장 덜 움직이는 면에서 시작해, 함께 움직이는 이웃부터 차례로 잇는다
  const order=[],rel=(f,g)=>g.e?.f===f?g.e:g.e={f,s:screw(after(f.inv,g.m))},cost=c=>c.s.w*60+len(sub(at(c.b,c.mid),at(c.a,c.mid)))*.1-Math.abs(area(c.p))*1e-4;
  for(;;){const rest=cell.filter(c=>!c.done);if(!rest.length)break;const root=rest.reduce((x,y)=>cost(y)<cost(x)?y:x);root.done=true;order.push(root);const open=root.near.map(g=>[root,cell[g]]);
    // 납작하게 뒤집히는 덩어리는 위쪽으로 돈다
    if(root.s.w>3.1){const z=k=>at(moved(root.a,part(root.s,.5,k)),root.mid)[2];root.back=z(true)>z(false)+1e-6}
    while(open.length){let b=-1,bw=1e9;open.forEach(([f,g],i)=>{if(g.done)return;const w=rel(f,g).s.w;if(w<bw){bw=w;b=i}});if(b<0)break;const [f,g]=open[b];g.done=true;g.from=f;g.s=rel(f,g).s;order.push(g);open.splice(0,open.length,...open.filter(([,x])=>!x.done),...g.near.filter(n=>!cell[n].done).map(n=>[g,cell[n]]));
      // 납작하게 접히는 면은 겹이 놓일 쪽으로 돈다
      if(g.s.w>3.1){const n=normal(f.a),o=x=>dot(n,sub(x,at(f.a,f.mid))),h=dot(normal(f.b),sub(at(g.b,g.mid),at(f.b,f.mid))),h0=o(at(g.a,g.mid)),side=Math.abs(h)>Math.abs(h0)?h:h0;g.back=o(at(moved(g.a,part(g.s,.5)),g.mid))*side<0}}}
  // 가장 멀리 움직이는 점의 거리. 0에 가까우면 두 모습이 같다
  const size=Math.max(0,...cell.map(c=>Math.max(...c.p.map(q=>len(sub(at(c.b,q),at(c.a,q)))))));
  const run=s=>{for(const c of order)c.t=c.from?after(c.from.t,part(c.s,s,c.back)):part(c.s,s,c.back);
    return {gone,come,paper:new Paper(cell.map(c=>({...moved(c.a,c.t),p:c.p,piece:c.b.piece,soft:c.b.soft||c.a.soft,holes:c.b.holes,hot:[]})))}};
  return Object.assign(run,{size});
}
const moved=(f,m)=>({...f,o:m.pt(f.o),u:m.dir(f.u),v:m.dir(f.v)});
