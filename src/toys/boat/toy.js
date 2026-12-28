// 종이배: A4 한 장으로 접는 배. 원뿔 모양으로 벌리는 자세는 네 면의 각도 관계로 계산한다
import {Paper,Steps,openCone,mirror,at,middle,lerp,inside,frame,reframe} from '../../lib/paper.js';
import {rect,circle,heart} from '../../lib/art.js';
const K=105,all=()=>true;
const half=(p,t)=>p.fold([-1,0],[1,0],180*t,undefined,{top:1});
const corners=(p,t)=>p.folds([[[-K,-K],[0,0]],[[0,0],[K,-K]]],180*t);
const low=f=>at(f,middle(f.p))[1]<-K; // 삼각형 아래에 남은 띠
const front=(p,t,u=1)=>{let q=p.fold([1,-K],[-1,-K],180*Math.min(1,t),f=>f.top&&low(f),{brim:1});if(t<1)return q;
  return q};
const split=p=>p.split([0,1,0],-K);
const wrap=(p,t)=>p.fold([-K,-K],[0,0],-180*t,f=>f.brim===1).fold([0,0],[K,-K],-180*t,f=>f.brim===1);
const back=(p,t)=>p.fold([1,-K],[-1,-K],-180*t,f=>!f.top&&low(f),{brim:2});
const wrap2=(p,t)=>p.fold([-K,-K],[0,0],180*t,f=>f.brim===2).fold([0,0],[K,-K],180*t,f=>f.brim===2);
const Z=.15,D=Math.SQRT2*K/2;
const quarter=p=>p.spin([0,0,0],[0,1,0],90); // 옆면이 앞으로 오게 돌린다
const up=(p,t)=>p.fold([1,-D],[-1,-D],180*t,f=>at(f,middle(f.p))[2]>0).fold([1,-D],[-1,-D],-180*t,f=>at(f,middle(f.p))[2]<=0);
/** 완성: 모자를 벌려 뒤집고, 꼭대기를 바닥 평면에 대칭으로 밀어 올린다 */
const boat=(hat,a=42,Y=65)=>{const c=openCone(hat,a,Z).spin([0,0,0],[1,0,0],-90),n=[0,0,1]; // 꼭짓점이 아래(-z), 벌어진 쪽이 위
  const lowSide=c.box().lo[2]<-50;const q=lowSide?c.spin([0,0,0],[1,0,0],180):c;
  return q.split(n,Y).map(f=>{const m=mirror([0,0,Y],n);return {...f,o:m.pt(f.o),u:m.dir(f.u),v:m.dir(f.v)}},f=>at(f,middle(f.p))[2]<Y).shift([0,0,-Y])};
let hat,wedge; // 벌리기 전의 모자와 작은 세모
/** 마름모를 당긴다. 작은 세모로 돌아간 다음, 꼭대기의 두 끝(뱃머리와 뱃고물)이 양옆으로 벌어진다 */
const pull=(p,t)=>{const k=.25,u=(t-k)/(1-k);if(u<0)return quarter(openCone(wedge,45*t/k,0));
  const from=boat(hat,0,D).faces[0],to=quarter(openCone(wedge,45,0)).faces.find(f=>inside(f.p,middle(from.p)));return boat(hat,42*u,lerp(D,65,u)).move(reframe(frame(from),frame(to)))};
export default {
  sheets:1,tools:[],level:2,through:true,until:4,loose:{all:8.5},
  art(a){
    a.p(rect(0,0,210,297),'#e8c48f');for(let i=1;i<14;i++)a.s(`M0 ${43.5+i*15}H210`,'#c99b5d',.5);
    a.p(circle(105,148.5,70),'#ffc93c');for(const r of [58,40,22])a.p(circle(105,148.5,r),r===40?'#ffc93c':'#fff3cf');
    for(const [y,r] of [[148.5-24,180],[148.5+24,0]])a.group(b=>b.p(heart(0,0,6.5),'#e4402c'),{at:`translate(105 ${y}) rotate(${r})`});
    for(const s of [0,1])a.group(b=>{b.p(rect(0,0,210,43.5),'#e4402c');b.p(rect(0,37,210,6.5),'#fff');b.p(rect(0,33,210,2),'#1c4e80');b.p(rect(0,0,210,14),'#1c4e80');
      for(let i=-3;i<4;i++){b.p(circle(105+i*22,24,5.2),'#fff');b.p(circle(105+i*22,24,3.6),'#8cd3f2')}},{at:s?'rotate(180 105 148.5)':''});
    a.label(105,78,'side',{size:4.4,bold:1,halo:1});a.label(105,219,'_caption',{size:3,halo:1});a.ruler(72,228);
    a.valley(0,148.5,210,148.5).mountain(105,148.5,0,43.5).mountain(105,148.5,210,43.5).valley(105,148.5,0,253.5).valley(105,148.5,210,253.5);
    a.mountain(0,43.5,210,43.5).mountain(0,253.5,210,253.5);
    a.dot(30,148.5,1,'#e4402c').dot(55,98.5,2).dot(155,98.5,2).dot(20,43.5,3).dot(20,253.5,4);
  },
  steps:()=>new Steps(Paper.sheet())
    .step({id:'half',t:.6,view:{az:-28,el:34},pose:half,track:[[105,3]]})
    .step({id:'corners',t:.62,view:{az:-18,el:48},pose:corners,track:[[2,146],[208,146]]})
    .step({id:'front',t:.55,view:{az:-24,el:38},pose:(p,t)=>front(split(p),t),after:p=>wrap(front(split(p),1),1),track:[[105,2]]})
    .step({id:'back',t:.55,view:{az:-24,el:22},pose:(p,t)=>back(p,t),after:p=>hat=wrap2(back(p,1),1).cool(),track:[[105,295]]})
    .step({id:'open',t:.55,view:{az:-28,el:20},pose:(p,t)=>openCone(p,45*(1-t),Z),after:p=>quarter(openCone(p,0,Z)),arrows:()=>[[[0,-104,8],[0,-98,34],[0,-90,60]],[[0,-104,-8],[0,-98,-34],[0,-90,-60]]]})
    .step({id:'up',t:.55,view:{az:-26,el:24},pose:up,arrows:()=>[[[0,-146,4],[0,-128,52],[0,-74,76],[0,-22,52],[0,-6,6]]]})
    .step({id:'open2',t:.55,view:{az:-28,el:20},pose:(p,t)=>openCone(p,45*(1-t),0),after:p=>quarter(openCone(wedge=p,0,0)),arrows:()=>[[[0,-72,8],[0,-68,26],[0,-62,44]],[[0,-72,-8],[0,-68,-26],[0,-62,-44]]]})
    .step({id:'pull',t:.6,view:{az:-14,el:46},pose:pull,arrows:()=>[[[-10,-10,7],[-34,-4,12],[-66,-8,12]],[[10,-10,7],[34,-4,12],[66,-8,12]]]})
    .step({id:'done',t:1,view:{az:-30,el:26},pose:()=>boat(hat)})
};
