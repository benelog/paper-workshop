// 접은 종이를 three.js로 그린다. 그림 파일을 만드는 도구와 페이지의 3D 보기가 함께 쓴다. THREE는 먼저 불러온 전역 객체이다.
import {Paper,at,normal,inside,middle,add,sub,mul,dot,cross,unit,len,rad,deg} from './paper.js';
const T=globalThis.THREE,V=a=>new T.Vector3(...a);
// 화면의 색을 조명 계산에 쓰는 선형 값으로 바꾼다
const C=c=>new T.Color(c).convertSRGBToLinear();
export const INK='#26323d',RED='#e4402c';
const tris=f=>{const c=f.p.map(q=>new T.Vector2(...q)),h=(f.holes||[]).map(p=>p.map(q=>new T.Vector2(...q)));if(T.ShapeUtils.isClockWise(c))c.reverse();h.forEach(p=>{if(!T.ShapeUtils.isClockWise(p))p.reverse()});return {v:[...c,...h.flat()].map(q=>[q.x,q.y]),i:T.ShapeUtils.triangulateShape(c,h)}};

/** 면의 윤곽과 접힌 선. 이웃한 면과 이어진 평평한 자리는 그리지 않는다 */
const outline=faces=>{
  const out=[],by={};for(const f of faces){const n=normal(f),xs=f.p.map(q=>q[0]),ys=f.p.map(q=>q[1]);(by[f.piece+f.sheet]??=[]).push({f,n,b:[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)]})}
  for(const all of Object.values(by))for(const {f,n,b:B} of all){
    const l=all.filter(({f:g,b})=>g!==f&&b[0]<B[2]+.1&&b[2]>B[0]-.1&&b[1]<B[3]+.1&&b[3]>B[1]-.1); // 도안에서 닿아 있는 면만 살핀다
    const sg=Math.sign(f.p.reduce((s,a,i)=>{const b=f.p[(i+1)%f.p.length];return s+a[0]*b[1]-b[0]*a[1]},0));
    for(const ring of [f.p,...(f.holes||[])])ring.forEach((a,i)=>{
      const b=ring[(i+1)%ring.length],d=[b[0]-a[0],b[1]-a[1]],L=Math.hypot(...d);if(L<1e-6)return;
      const w=[-d[1]/L*sg,d[0]/L*sg],N=Math.max(1,Math.ceil(L/4));let from=-1,kind=0;
      const flush=(k)=>{if(from>=0)out.push({f,n,a:[a[0]+d[0]*from/N,a[1]+d[1]*from/N],b:[a[0]+d[0]*k/N,a[1]+d[1]*k/N],in:ring===f.p?w:[-w[0],-w[1]],kind})};
      for(let k=0;k<N;k++){const m=[a[0]+d[0]*(k+.5)/N-w[0]*.02*(ring===f.p?1:-1),a[1]+d[1]*(k+.5)/N-w[1]*.02*(ring===f.p?1:-1)];
        const o=l.find(({f:g,b})=>m[0]>b[0]-.01&&m[0]<b[2]+.01&&m[1]>b[1]-.01&&m[1]<b[3]+.01&&inside(g.p,m));
        const c=!o?2:o.f.soft&&f.soft?0:dot(o.n,n)>.9995?0:1;
        if(c!==kind){flush(k);from=c?k:-1;kind=c}}
      if(kind)flush(N)});
  }
  return out;
};
const ribbon=(pos,f,n,a,b,inn,w,z)=>{const q=(p,k)=>at(f,[p[0]+inn[0]*k,p[1]+inn[1]*k]);
  for(const s of [1,-1]){const o=mul(n,z*s),[A,B,C,D]=[q(a,0),q(b,0),q(b,w),q(a,w)].map(x=>add(x,o));pos.push(...A,...B,...C,...A,...C,...D)}};
const lineMesh=(pos,color,order=0)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));const m=new T.Mesh(g,new T.MeshBasicMaterial({color:C(color),side:T.DoubleSide}));m.renderOrder=order;return m};

export function paperGroup(paper,tex,size=[210,297]){
  const g=new T.Group(),sheets={};
  for(const f of paper.faces)(sheets[f.waste?'w':f.sheet]??=[]).push(f);
  for(const [s,l] of Object.entries(sheets)){
    const pos=[],uv=[],nor=[],bp=[],bn=[];
    for(const f of l){const {v,i}=tris(f),n=normal(f),X=v.map(q=>at(f,q));
      for(const t of i){const [a,b,c]=t.map(k=>X[k]),ok=dot(cross(sub(b,a),sub(c,a)),n)>0,o=ok?t:[t[0],t[2],t[1]];
        for(const k of o){pos.push(...X[k]);uv.push(v[k][0]/size[0],1-v[k][1]/size[1]);nor.push(...n)}
        for(const k of [o[0],o[2],o[1]]){bp.push(...X[k]);bn.push(...mul(n,-1))}}}
    const mk=(p,n,u,m)=>{const b=new T.BufferGeometry();b.setAttribute('position',new T.Float32BufferAttribute(p,3));b.setAttribute('normal',new T.Float32BufferAttribute(n,3));if(u)b.setAttribute('uv',new T.Float32BufferAttribute(u,2));const q=new T.Mesh(b,m);q.castShadow=q.receiveShadow=true;g.add(q)};
    const mat=o=>new T.MeshLambertMaterial({side:T.FrontSide,shadowSide:T.DoubleSide,...o,color:C(o.color)});
    mk(pos,nor,uv,mat(s==='w'?{color:'#eef0f0'}:{map:tex[s]||null,color:'#fff'}));mk(bp,bn,null,mat({color:s==='w'?'#e4e8e8':'#fbf8f0'}));
  }
  const edge=[],fold=[],hot=[];
  for(const e of outline(paper.faces))ribbon(e.kind===2?edge:fold,e.f,e.n,e.a,e.b,e.in,e.kind===2?.55:.4,.05);
  for(const f of paper.faces)for(const [a,b] of f.hot||[]){const c=middle(f.p),d=[b[0]-a[0],b[1]-a[1]],L=Math.hypot(...d);let w=[-d[1]/L,d[0]/L];if((c[0]-a[0])*w[0]+(c[1]-a[1])*w[1]<0)w=[-w[0],-w[1]];
    const N=Math.ceil(L/2);for(let k=0;k<N;k++){const p=[a[0]+d[0]*k/N,a[1]+d[1]*k/N],q=[a[0]+d[0]*(k+1)/N,a[1]+d[1]*(k+1)/N];if(inside(f.p,[(p[0]+q[0])/2+w[0]*.05,(p[1]+q[1])/2+w[1]*.05]))ribbon(hot,f,normal(f),p,q,w,1.3,.09)}}
  if(edge.length)g.add(lineMesh(edge,INK));if(fold.length)g.add(lineMesh(fold,'#5d6a75'));if(hot.length)g.add(lineMesh(hot,RED));
  return g;
}
const flat=(color,o)=>new T.MeshBasicMaterial({color:C(color),depthTest:false,...o});
/** 움직이는 방향을 나타내는 화살표 */
export function arrow(l,k=1){
  const g=new T.Group();if(l.length<2)return g;const L=l.slice(1).reduce((s,p,i)=>s+len(sub(p,l[i])),0);if(L<4)return g;
  const head=Math.min(9*k,L*.45);let r=0,i=l.length-1;while(i>1&&r+len(sub(l[i],l[i-1]))<head){r+=len(sub(l[i],l[i-1]));i--}
  const d=sub(l[i],l[i-1]),n=len(d),base=sub(l[i],mul(d,Math.min(1,(head-r)/n))),dir=unit(sub(l[l.length-1],base)),c=new T.CatmullRomCurve3([...l.slice(0,i),base].map(V));
  for(const [w,col,o] of [[1.75,'#fff',20],[1.05,RED,21]]){
    const t=new T.Mesh(new T.TubeGeometry(c,48,w*k,8),flat(col));t.renderOrder=o;g.add(t);
    const e=w>1.5?.7*k:0,h=new T.Mesh(new T.ConeGeometry(3.6*k+e*1.3,head+e*2.4,20),flat(col));h.position.copy(V(add(base,mul(dir,head/2))));h.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),V(dir));h.renderOrder=o+(w>1.5?0:1);g.add(h)}
  return g;
}
// 도구: 가위, 풀, 연필, LED 등. 모두 단순한 도형으로 만든다
const lam=(c,o)=>new T.MeshLambertMaterial({color:C(c),...o}),mesh=(g,m,p=[0,0,0],r=[0,0,0])=>{const x=new T.Mesh(g,m);x.position.set(...p);x.rotation.set(...r);x.castShadow=true;return x};
const PROPS={
  scissors(){const g=new T.Group(),steel=lam('#c3ccd3'),red=lam('#e4402c');for(const s of [1,-1]){const h=new T.Group(),b=new T.Shape();b.moveTo(-2.5,-6);b.lineTo(2.6,-6);b.lineTo(2.2,18);b.lineTo(0,44);b.lineTo(-2.5,20);h.add(mesh(new T.ExtrudeGeometry(b,{depth:1,bevelEnabled:false}),steel,[0,0,s>0?0:1.1]));
      const k=mesh(new T.TorusGeometry(7.5,2,10,28),red,[s*6.5,-23,1]);k.scale.y=1.35;h.add(k,mesh(new T.CylinderGeometry(2,2,10,10),red,[s*1.2,-9.5,1],[0,0,-s*.25]));h.rotation.z=s*.24;g.add(h)}
    g.add(mesh(new T.CylinderGeometry(1.8,1.8,3,16),lam('#7d8a94'),[0,0,1],[Math.PI/2,0,0]));return g},
  glue(){const g=new T.Group();g.add(mesh(new T.CylinderGeometry(8,8,34,28),lam('#ffc93c'),[0,0,32],[Math.PI/2,0,0]),mesh(new T.CylinderGeometry(8.15,8.15,12,28),lam('#fff'),[0,0,33],[Math.PI/2,0,0]),mesh(new T.CylinderGeometry(7,7,7,28),lam('#e6e9ec'),[0,0,12],[Math.PI/2,0,0]),mesh(new T.CylinderGeometry(5.8,5.8,9,28),lam('#fdfdf6'),[0,0,5],[Math.PI/2,0,0]));return g},
  pencil({r=3.6,length=130}){const g=new T.Group();g.add(mesh(new T.CylinderGeometry(r,r,length,6),lam('#ffc93c',{flatShading:true})),mesh(new T.CylinderGeometry(r,1.1,12,6),lam('#ecd0a0',{flatShading:true}),[0,-length/2-6,0]),mesh(new T.CylinderGeometry(1.1,0,4,6),lam(INK),[0,-length/2-14,0]),mesh(new T.CylinderGeometry(r,r,8,16),lam('#ef8a8a'),[0,length/2+4,0]));return g},
  led(){const g=new T.Group(),up=[Math.PI/2,0,0],f=mesh(new T.SphereGeometry(4.2,20,14),new T.MeshBasicMaterial({color:C('#ffd54a')}),[0,0,19]);f.scale.z=1.7;g.add(mesh(new T.CylinderGeometry(19,19,13,40),lam('#fff'),[0,0,6.5],up),mesh(new T.CylinderGeometry(16,16,1,40),lam('#ffeeb0'),[0,0,13.2],up),f);return g},
};
/** 전체를 흐리게 한다. k는 0(안 보임)에서 1까지 */
const fade=(g,k)=>{if(k<1)g.traverse(o=>{if(o.material){o.material.transparent=true;o.material.opacity=k;o.castShadow&&=k>.5}});return g};
const dispose=g=>g.traverse(o=>{o.geometry?.dispose();if(o.material)[].concat(o.material).forEach(m=>m.dispose())});

const axes=(az,el)=>{const a=rad(az),e=rad(el),d=[Math.sin(a)*Math.cos(e),-Math.cos(a)*Math.cos(e),Math.sin(e)],x=unit(cross([0,0,1],d));return [d,x,cross(d,x)]};

export class Stage{
  constructor(canvas,{shadow=4096,soft=true}={}){
    this.r=new T.WebGLRenderer({canvas,antialias:true,alpha:true,preserveDrawingBuffer:true});this.r.outputEncoding=T.sRGBEncoding;this.r.shadowMap.enabled=true;this.r.shadowMap.type=T.PCFSoftShadowMap;
    this.s=new T.Scene();this.cam=new T.OrthographicCamera(-1,1,1,-1,1,4000);this.cam.up.set(0,0,1);
    this.s.add(new T.HemisphereLight('#ffffff','#c4ccd4',.76));this.sun=new T.DirectionalLight('#fff',.42);this.sun.castShadow=true;this.sun.shadow.mapSize.set(shadow,shadow);this.sun.shadow.bias=-.0006;this.sun.shadow.normalBias=.25;this.sun.shadow.radius=soft?5:2;this.s.add(this.sun,this.sun.target);
    this.fill=new T.DirectionalLight('#fff',.12);this.s.add(this.fill);
    this.floor=new T.Mesh(new T.PlaneGeometry(4000,4000),new T.ShadowMaterial({opacity:.2}));this.floor.receiveShadow=true;this.s.add(this.floor);
  }
  size(w,h,ratio=1){this.w=w;this.h=h;this.r.setPixelRatio(ratio);this.r.setSize(w,h,false)}
  /** 보이는 것을 바꾼다. fit이 false이면 카메라는 그대로 둔다. also: 흐리게 겹쳐 보일 종이 [종이, 진하기], mark: 화살표의 진하기, shade: 책상 그림자의 진하기, ground: 책상의 높이 */
  show({paper,tex,tracks=[],props=[],view={},size,also=[],mark=1,shade=view.air?0:1,ground},fit=true){
    if(this.g){this.s.remove(this.g);dispose(this.g)}
    const g=this.g=new T.Group();g.add(paperGroup(paper,tex,size));for(const [p,k] of also)if(k>0&&p.faces.length)g.add(fade(paperGroup(p,tex,size),k));
    paper=new Paper([paper,...also.filter(([,k])=>k>0).map(([p])=>p)].flatMap(p=>p.faces));
    const {lo,hi}=paper.box(),c=mul(add(lo,hi),.5),R=len(sub(hi,lo))/2;
    const pts=paper.faces.flatMap(f=>f.p.map(q=>at(f,q)));
    for(const p of props){const o=PROPS[p.type](p);o.position.set(...p.pos);if(p.rot)o.rotation.set(...p.rot.map(rad),p.order||'XYZ');o.scale.setScalar(p.scale||1);g.add(o);
      if(p.type!=='pencil'){const b=new T.Box3().setFromObject(o);for(const x of [b.min.x,b.max.x])for(const y of [b.min.y,b.max.y])for(const z of [b.min.z,b.max.z])pts.push([x,y,z])}}
    this.s.add(g);this.floor.visible=shade>0;this.floor.material.opacity=.2*shade;this.floor.position.z=Math.min(ground??1e9,lo[2])-.25;
    this.sun.position.set(c[0]-R*.75,c[1]-R*.55,c[2]+R*1.9);this.sun.target.position.set(...c);const k=this.sun.shadow.camera;k.left=k.bottom=-R*1.25;k.right=k.top=R*1.25;k.near=1;k.far=R*5;k.updateProjectionMatrix();
    this.fill.position.set(R,-R*2,R);
    tracks.forEach(l=>pts.push(...l));
    this.pts=pts;if(fit)this.aim(this.shot(view,pts,c));
    const px=(this.cam.right-this.cam.left)/this.cam.zoom;if(mark>0)tracks.forEach(l=>g.add(fade(arrow(l,Math.max(.7,px/260)),mark)));
  }
  /** 모두 보이는 카메라의 자리: 방향(az, el), 보이는 높이의 절반(h), 바라보는 점(at) */
  shot({az=-25,el=48,zoom=1,focus,span},pts,c){
    if(focus){pts=[focus];c=focus}
    const [d,x,y]=axes(az,el),X=pts.map(p=>dot(p,x)),Y=pts.map(p=>dot(p,y)),mx=(Math.min(...X)+Math.max(...X))/2,my=(Math.min(...Y)+Math.max(...Y))/2,A=this.w/this.h;
    const h=Math.max(Math.max(...Y)-my,(Math.max(...X)-mx)/A)*1.09/zoom+(focus?span/2:3);return {az,el,h,at:add(add(mul(x,mx),mul(y,my)),mul(d,dot(c,d)))};
  }
  aim({az,el,h,at:t}){
    const A=this.w/this.h;Object.assign(this.cam,{left:-h*A,right:h*A,top:h,bottom:-h,zoom:1});this.target=t;this.cam.position.set(...add(t,mul(axes(az,el)[0],1500)));this.cam.lookAt(V(t));this.cam.updateProjectionMatrix();
  }
  /** 지금 카메라의 자리. 손으로 돌리거나 확대한 것도 들어 있다 */
  where(){const d=unit(sub(this.cam.position.toArray(),this.target));return {az:deg(Math.atan2(d[0],-d[1])),el:deg(Math.asin(d[2])),h:this.cam.top/this.cam.zoom,at:this.target}}
  /** 돌리는 동안 화면을 벗어나지 않게 줄인다 */
  contain(){const {az,el,at:t}=this.where(),[,x,y]=axes(az,el),m=v=>Math.max(...this.pts.map(p=>Math.abs(dot(sub(p,t),v)))),c=this.cam;c.zoom=Math.min(1,c.right/(m(x)*1.05),c.top/(m(y)*1.05));c.updateProjectionMatrix()}
  draw(){this.r.render(this.s,this.cam)}
}
