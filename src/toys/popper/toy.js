// 종이 딱총: 두 끝을 잡고 휘두르면 안쪽 종이가 튀어나오며 소리가 난다
import {Paper,Steps,at,middle,triangleTo,turning,mirror,rad,deg} from '../../lib/paper.js';
import {rect,poly,star,circle} from '../../lib/art.js';
const A=148.5,C=43.5,O=[0,0,0],wave=t=>Math.min(t,1-t)*2; // 접었다 펴는 단계: 가운데에서 다 접히고 끝에서 펴진다
const start=()=>Paper.sheet({down:true}).spin(O,[0,0,1],90); // 긴 쪽이 좌우로 놓인다
const corners=(p,t)=>p.folds([[[C,105],[A,0]],[[-A,0],[-C,105]],[[-C,-105],[-A,0]],[[A,0],[C,-105]]],180*t);
const points=(p,t)=>p.folds([[[0,0],[1,-1]],[[-1,-1],[0,0]]],180*t);
/** 완성 직전의 납작한 네모를 뒤로 접은 모습. a: 양쪽이 뒤로 젖혀진 각도(90=맞닿음), out: 안쪽 종이가 튀어나왔는지 */
const snap=(p,a,out)=>{const z0=p.box().lo[2],q=p.split([1,0,0],0),inner=f=>f.half==='K'&&!f.tip;
  return q.map(f=>{const s=Math.sign(at(f,middle(f.p))[0]),m=turning([0,0,z0],[0,1,0],s*a),turn=g=>({...g,o:m.pt(g.o),u:m.dir(g.u),v:m.dir(g.v)});if(!out||!inner(f))return turn(f);
    // 45도 선은 바깥 종이를 따라가고, 가운데 선은 그 반대쪽으로 넘어간다
    const r=[s,-1,0],k=m.dir(r),n=[0,-Math.sin(rad(a)),1],w=mirror(O,n).dir([0,-1,0]),h=triangleTo([O,r,[0,-1,0]],[O,k,w]);return {...f,o:h.pt(f.o),u:h.dir(f.u),v:h.dir(f.v)}})};
let flat;
const pop=(p,t)=>t<.5?snap(flat,90-86*t*2,false):snap(flat,4+50*(t*2-1),true);
export default {
  sheets:1,tools:[],level:1,through:true,loose:{all:4.5},
  art(a){
    a.p(rect(0,0,210,297),'#ff9a3c');
    for(const s of [1,-1])a.group(b=>{
      for(let i=0;i<5;i++)b.p(poly([[105,i*22],[105+i*22,0],[105+i*22+11,0],[105,i*22+11]]),'#e4402c').p(poly([[105,297-i*22],[105+i*22,297],[105+i*22+11,297],[105,297-i*22-11]]),'#e4402c');
      b.p(star(160,148.5,44,26,12),'#e4402c').p(star(160,148.5,34,20,12),'#ffc93c');
      b.p(circle(160,148.5,13),'#fff').eye(155,144.5,4,[.3,.3]).eye(165,144.5,4,[-.3,.3]).p(circle(160,154,4.2,3.4),'#26323d',{keep:1});
    },{at:s>0?'':'translate(210 0) scale(-1 1)'});
    a.label(105,122,'side',{size:5,bold:1,halo:1,rot:0});a.label(105,176,'_caption',{size:2.8,halo:1});a.ruler(80,184);
    a.mountain(105,0,105,297);for(const s of [1,-1]){const x=v=>105+s*v;a.mountain(x(0),0,x(105),105).mountain(x(0),297,x(105),192)}
    a.dot(105,40,1,'#e4402c').dot(150,45,2).dot(60,45,2).dot(150,252,2).dot(60,252,2);
  },
  steps:()=>new Steps(start())
    .step({id:'crease',t:.3,view:{az:-20,el:42},pose:(p,t)=>p.fold([-1,0],[1,0],176*wave(t)),after:p=>p,track:[[3,148.5]],to:.5})
    .step({id:'corners',t:.66,view:{az:-18,el:48},pose:corners,track:[[1,1],[209,1],[209,296],[1,296]]})
    .step({id:'half',t:.6,view:{az:-26,el:32},pose:(p,t)=>p.fold([-1,0],[1,0],180*t,undefined,{half:'F'}),after:p=>p.fold([-1,0],[1,0],180,undefined,{half:'F'}).tag(f=>({half:f.half||'K'})),track:[[2,148.5]]})
    .step({id:'mid',t:.3,view:{az:-24,el:36},pose:(p,t)=>p.fold([0,1],[0,-1],176*wave(t)),after:p=>p,track:[[106,295]],to:.5})
    .step({id:'points',t:.64,view:{az:-18,el:46},pose:(p,t)=>points(p,t),after:p=>flat=p.folds([[[0,0],[1,-1],undefined,{tip:1}],[[-1,-1],[0,0],undefined,{tip:1}]],180).cool(),track:[[106,295],[106,2]]})
    .step({id:'back',t:.6,view:{az:-34,el:30},pose:(p,t)=>snap(p,89.6*t,false),arrows:()=>[[[78,-74,6],[82,-74,-34],[46,-74,-74]],[[-78,-74,6],[-82,-74,-34],[-46,-74,-74]]]})
    .step({id:'hold',t:1,view:{az:-62,el:22},pose:p=>p.spin(O,[1,0,0],-90),arrows:p=>{const q=p.spin(O,[1,0,0],-90).find([106,295])||[0,0,148];return [1,-1].map(s=>[34,20,5].map(d=>[q[0]+s*d,q[1],q[2]-6]))}})
    .step({id:'done',t:1,view:{az:-48,el:24,air:true},pose:(p,t)=>pop(p,t).spin(O,[1,0,0],-90)})
};
