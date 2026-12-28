// 종이를 면(face)의 묶음으로 다룬다. 면은 도안 위의 다각형 p(mm, y는 아래쪽)와 공간에 놓인 자리(o + x·u + y·v)를 가진다.
// u와 v는 항상 길이 1이고 서로 직각이므로 종이가 늘어나지 않는다. 인쇄면의 방향은 v×u, 책상은 z=0, 위쪽은 +z이다.
export const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
export const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
export const len=a=>Math.hypot(...a),unit=a=>mul(a,1/len(a)),rad=d=>d*Math.PI/180,deg=r=>r*180/Math.PI,lerp=(a,b,t)=>a+(b-a)*t,clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
export const phase=(t,a,b)=>clamp((t-a)/(b-a));
/** 그림에서 보이는 겹 사이의 간격(mm). 실제 종이보다 두껍게 잡아 겹이 구분되게 한다 */
export const H=.3;
const EPS=1e-6;

export const at=(f,[x,y])=>[f.o[0]+x*f.u[0]+y*f.v[0],f.o[1]+x*f.u[1]+y*f.v[1],f.o[2]+x*f.u[2]+y*f.v[2]];
export const normal=f=>cross(f.v,f.u);
export const middle=p=>{const n=p.length;return [p.reduce((s,q)=>s+q[0],0)/n,p.reduce((s,q)=>s+q[1],0)/n]};
export const area=p=>{let s=0;for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];s+=a[0]*b[1]-b[0]*a[1]}return s/2};
export const inside=(p,[x,y])=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const [a,b]=p[i],[d,e]=p[j];if(b>y!==e>y&&x<(d-a)*(y-b)/(e-b)+a)c=!c}return c};
/** 축(점 P, 방향 a) 둘레로 도는 강체 운동 */
export const turning=(P,a,d)=>{a=unit(a);const c=Math.cos(rad(d)),s=Math.sin(rad(d)),dir=x=>add(add(mul(x,c),mul(cross(a,x),s)),mul(a,dot(a,x)*(1-c)));return {dir,pt:x=>add(P,dir(sub(x,P)))}};
/** 면에 붙은 좌표축 */
export const frame=f=>[f.o,f.u,f.v,cross(f.u,f.v)];
/** 좌표축 e를 g로 옮기는 운동. e와 g는 [원점, 축, 축, 축] */
export const reframe=(e,g)=>{const dir=x=>[1,2,3].reduce((s,i)=>add(s,mul(g[i],dot(x,e[i]))),[0,0,0]);return {dir,pt:x=>add(g[0],dir(sub(x,e[0])))}};
/** 삼각형 a를 합동인 삼각형 b로 옮기는 운동. side는 a가 놓인 면의 위쪽 */
export const triangleTo=(a,b)=>{const f=t=>{const x=unit(sub(t[1],t[0])),w=sub(t[2],t[0]),y=unit(sub(w,mul(x,dot(w,x))));return [t[0],x,y,cross(x,y)]};return reframe(f(a),f(b))};
export const mirror=(P,n)=>{n=unit(n);const dir=x=>sub(x,mul(n,2*dot(n,x)));return {dir,pt:x=>add(P,dir(sub(x,P)))}};
const moved=(f,m)=>({...f,o:m.pt(f.o),u:m.dir(f.u),v:m.dir(f.v)});

export class Paper{
  constructor(faces){this.faces=faces}
  /** 도안의 영역 하나를 책상에 놓는다. center는 책상의 원점에 올 도안의 점, down이면 인쇄면이 아래로 간다 */
  static sheet({poly=[[0,0],[210,0],[210,297],[0,297]],center=[105,148.5],sheet=0,piece='a',down=false,...rest}={}){
    const u=[down?-1:1,0,0],v=[0,-1,0];
    return new Paper([{p:poly,u,v,o:sub([0,0,0],add(mul(u,center[0]),mul(v,center[1]))),sheet,piece,hot:[],...rest}]);
  }
  static join(...a){return new Paper(a.flatMap(p=>p.faces))}
  map(fn,pick=()=>true){return new Paper(this.faces.map(f=>pick(f)?fn(f):f))}
  move(m,pick){return this.map(f=>moved(f,m),pick)}
  shift(d,pick){return this.map(f=>({...f,o:add(f.o,d)}),pick)}
  spin(P,a,d,pick){return this.move(turning(P,a,d),pick)}
  only(pick){return new Paper(this.faces.filter(pick))}
  cool(){return this.map(f=>f.hot.length?{...f,hot:[]}:f)}
  tag(o,pick){return this.map(f=>({...f,...(typeof o==='function'?o(f):o)}),pick)}
  /** 평면 n·X=d로 면을 나눈다 */
  split(n,d,pick=()=>true){
    const out=[];
    for(const f of this.faces){
      const s=f.p.map(q=>dot(n,at(f,q))-d);
      if(!pick(f)||!s.some(x=>x>1e-4)||!s.some(x=>x<-1e-4)){out.push(f);continue}
      const a=[],b=[];
      f.p.forEach((q,i)=>{const j=(i+1)%f.p.length,x=s[i],y=s[j];
        if(x>=-1e-4)a.push(q);if(x<=1e-4)b.push(q);
        if(x>1e-4&&y<-1e-4||x<-1e-4&&y>1e-4){const k=x/(x-y),r=f.p[j],c=[q[0]+(r[0]-q[0])*k,q[1]+(r[1]-q[1])*k];a.push(c);b.push(c)}});
      for(const p of [a,b])if(p.length>2&&Math.abs(area(p))>1e-3)out.push({...f,p});
    }
    return new Paper(out);
  }
  centers(f){return at(f,middle(f.p))}
  /** 책상에 납작하게 놓인 상태에서 직선 P→Q의 왼쪽을 접는다. +는 위로, -는 아래로. pick으로 접을 겹을 고른다 */
  fold(P,Q,d,pick=()=>true,tag){
    const a=unit([Q[0]-P[0],Q[1]-P[1],0]),n=[-a[1],a[0],0],k=n[0]*P[0]+n[1]*P[1],up=d>=0;
    const s=this.split(n,k,pick),goes=f=>pick(f)&&dot(n,s.centers(f))>k+1e-4;
    const mv=s.faces.filter(goes),st=s.faces.filter(f=>!goes(f)),z=l=>l.map(f=>s.centers(f)[2]);
    if(!mv.length)throw Error('접을 면이 없음');
    const zc=!st.length?0:up?(Math.max(...z(st))+H+Math.max(...z(mv)))/2:(Math.min(...z(st))-H+Math.min(...z(mv)))/2;
    const m=turning([P[0],P[1],zc],a,d);
    return new Paper(s.faces.map(f=>{if(!goes(f))return f;
      const hot=[...f.hot];f.p.forEach((q,i)=>{const r=f.p[(i+1)%f.p.length];if([q,r].every(w=>Math.abs(dot(n,at(f,w))-k)<1e-3))hot.push([q,r])});
      return {...moved(f,m),hot,...tag}}));
  }
  /** 여러 직선을 한꺼번에 접는다. lines는 [P,Q,pick,tag]. stack이면 뒤의 것이 앞의 것 위로 간다 */
  folds(lines,d,{pick=()=>true,stack}={}){
    const up=d>=0,L=lines.map(([P,Q,k=()=>true,tag])=>{const a=unit([Q[0]-P[0],Q[1]-P[1],0]),n=[-a[1],a[0],0];return {P,a,n,k:dot(n,[...P,0]),pick:f=>pick(f)&&k(f),tag}});
    let s=this;for(const l of L)s=s.split(l.n,l.k,l.pick);
    const own=s.faces.map(f=>L.findIndex(l=>l.pick(f)&&dot(l.n,s.centers(f))>l.k+1e-4)),z=g=>s.faces.filter((f,i)=>own[i]===g).map(f=>s.centers(f)[2]);
    let top=up?Math.max(...z(-1)):Math.min(...z(-1));
    L.forEach((l,g)=>{const v=z(g);if(!v.length)throw Error('접을 면이 없음');const e=up?Math.max(...v):Math.min(...v),b=up?Math.min(...v):Math.max(...v);l.m=turning([...l.P,(top+(up?H:-H)+e)/2],l.a,Array.isArray(d)?d[g]:d);if(stack)top+=(up?H:-H)+e-b});
    return new Paper(s.faces.map((f,i)=>{if(own[i]<0)return f;const l=L[own[i]],hot=[...f.hot];f.p.forEach((q,j)=>{const r=f.p[(j+1)%f.p.length];if([q,r].every(w=>Math.abs(dot(l.n,at(f,w))-l.k)<1e-3))hot.push([q,r])});return {...moved(f,l.m),hot,...l.tag}}));
  }
  /** 전체를 뒤집는다. 기본은 책장을 넘기듯 좌우로 */
  over(t=1,axis=[0,1,0]){const m=turning([0,0,0],axis,180*t);return this.move(m)}
  box(){const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(const f of this.faces)for(const q of f.p)at(f,q).forEach((x,i)=>{lo[i]=Math.min(lo[i],x);hi[i]=Math.max(hi[i],x)});return {lo,hi}}
  /** 가장 낮은 곳을 책상 높이로 옮긴다 */
  rest(z=0){return this.shift([0,0,z-this.box().lo[2]])}
  /** 도안의 점이 놓인 자리 */
  find([x,y],piece='a',sheet){
    const near=(p,q)=>Math.min(...p.map((a,i)=>{const b=p[(i+1)%p.length],d=[b[0]-a[0],b[1]-a[1]],k=clamp(((q[0]-a[0])*d[0]+(q[1]-a[1])*d[1])/(d[0]**2+d[1]**2||1));return Math.hypot(a[0]+d[0]*k-q[0],a[1]+d[1]*k-q[1])}));
    const l=this.faces.filter(f=>f.piece===piece&&(sheet===undefined||f.sheet===sheet));let best,bd=1e9;
    for(const f of l){const d=inside(f.p,[x,y])?0:near(f.p,[x,y]);if(d<bd){bd=d;best=f}}
    return best&&bd<.5?at(best,[x,y]):null;
  }
}

/** 전개도. 면마다 붙어 있는 면(on)과 접는 선(edge)을 적으면 각도에 따라 자리를 계산한다. +는 인쇄면이 바깥으로 가게 접는 방향(산 접기) */
export class Net{
  constructor(root,faces,common={}){this.root=root;this.faces=faces;this.common=common;
    for(const [n,f] of Object.entries(faces))if(n!==root&&!faces[f.on])throw Error(n+'이 붙을 면이 없음')}
  at(angles={},hot=[]){
    const done={},go=n=>{if(done[n])return done[n];const f=this.faces[n],base={...this.common,p:f.p,name:n,hot:[],...f.set};
      if(n===this.root)return done[n]={...base,o:[0,0,0],u:[1,0,0],v:[0,-1,0]};
      const q=go(f.on),[P,Q]=f.edge,A=at(q,P),a=unit(sub(at(q,Q),A)),c=sub(at(q,middle(f.p)),A),l=sub(c,mul(a,dot(c,a))),nn=normal(q),s=dot(cross(a,l),nn)>0?-1:1;
      const m=turning(A,a,s*(angles[n]??0));
      return done[n]={...base,...{o:m.pt(q.o),u:m.dir(q.u),v:m.dir(q.v)},hot:hot===true&&angles[n]||hot.includes?.(n)?[f.edge]:[]}};
    return new Paper(Object.keys(this.faces).map(go));
  }
}
/** 띠를 n개의 좁은 면으로 나눈 전개도. x0에서 x1까지 말 수 있다 */
export const stripNet=(x0,x1,y0,y1,n,common)=>{const f={},w=(x1-x0)/n;for(let i=0;i<n;i++){const a=x0+w*i;f['s'+i]={p:[[a,y0],[a+w,y0],[a+w,y1],[a,y1]],on:'s'+(i-1),edge:[[a,y0],[a,y1]]}}
  return new Net('s0',f,{soft:true,...common})};
/** 반지름이 r(s)인 나선으로 말 때 접는 각도. from부터 to까지만 말고 나머지는 편 채로 둔다 */
export const rollAngles=(n,w,r,from=0,to=n)=>Object.fromEntries(Array.from({length:n},(_,i)=>['s'+i,i>from&&i<=to?deg(w/r(i*w)):0]));

/** 네 면이 한 꼭짓점에 모인 원뿔을 여닫는다. 꼭짓점은 원점, 축은 -y, 면의 각도는 45°. a는 옆 선과 축 사이의 각도(45=납작, 0=반대로 납작) */
export const openCone=(p,a,zmid)=>{
  const b=Math.acos(clamp(Math.SQRT1_2/Math.cos(rad(a)),-1,1)),A=rad(a);
  return p.split([1,0,0],0).map(f=>{const c=at(f,middle(f.p)),x=c[0]<0?-1:1,z=c[2]>zmid?1:-1;
    const M=[0,-Math.cos(b),z*Math.sin(b)],L=[x*Math.sin(A),-Math.cos(A),0],e1=[0,-1,0],e2=[x,0,0],h=dot(cross(e1,e2),[0,0,1]);
    const g2=unit(sub(L,mul(M,dot(L,M))));
    return moved(f,reframe([[0,0,zmid],e1,e2,[0,0,1]],[[0,0,zmid],M,g2,mul(cross(M,g2),h)]))});
};

/** 만들기 순서. step의 pose(p,t)는 t=0에서 1까지 움직이는 모습이고, 다음 단계는 after(없으면 t=1)에서 시작한다 */
export class Steps{
  constructor(start){this.list=[];this.start=start}
  step(o){this.list.push(o);return this}
  before(k){this.memo??=[this.start];for(let i=this.memo.length;i<=k;i++){const s=this.list[i-1],p=this.memo[i-1];this.memo[i]=(s.after?s.after(p):s.pose(p,1)).cool()}return this.memo[k]}
  /** k번째 단계(0부터)의 t에서의 모습 */
  at(k,t=this.list[k].t??.55){const s=this.list[k];return s.pose(this.before(k),t)}
  /** 움직이는 점의 자취 */
  tracks(k){const s=this.list[k],o=[];
    for(const q of s.track||[]){const l=[];for(let i=0;i<=24;i++){const t=lerp(s.from??0,s.to??1,i/24),x=s.pose(this.before(k),t).find(q,q[2],q[3]);if(x)l.push(x)}o.push(l)}
    return [...o,...(s.arrows?s.arrows(this.before(k)):[])];
  }
}
