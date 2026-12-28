// 폴짝 개구리: 길게 반 접은 A4로 만든 뛰는 개구리. 뒤쪽의 겹친 주름이 용수철이 된다
import {Paper,Steps,at,middle,triangleTo,turning,rad,deg,unit,add,sub,mul,dot,cross} from '../../lib/paper.js';
import {rect,circle,poly} from '../../lib/art.js';
const S=52.5,L=192,O=[0,0,0],wave=t=>Math.min(t,1-t)*2; // S: 접은 띠 너비의 절반, L: 머리 아래의 길이
const B=-S,Y1=B-L/2,Y2=B-L/4; // 머리의 밑변, 처음 접는 선, 되접는 선
/** 머리를 세모로 모은다. X자 선 네 개와 가로 선이 만나는 한 점의 둘레를 함께 접는다 */
const OFF={D:0,rl:.9,ru:1.2,T:2.1};
const collapse=(p,t)=>{const th=rad(180*t),q=p.split([0,1,0],B).tag(f=>({part:p.centers.call(p,f)[1]<B?'body':'head'})),c=f=>at(f,middle(f.p)),h=f=>f.part==='head';
  const s=q.split([1,1,0],0,h).split([1,-1,0],0,h).split([0,1,0],0,h);
  return s.map(f=>{const [x,y]=c(f),k=x<0?-1:1,part=Math.abs(y)>Math.abs(x)?(y>0?'T':'D'):y>0?'ru':'rl';if(part==='D')return {...f,part};
    const r2=Math.SQRT1_2,d=[k*r2,-r2,0],u=[k*r2,Math.cos(th)*r2,Math.sin(th)*r2],m1=add(d,u),n=mul(cross(d,u),k),l=Math.hypot(...n),a=r2/(1+dot(d,u)),b=Math.sqrt(Math.max(0,1-a*a*dot(m1,m1))),r=l<1e-9?(t<.5?[k,0,0]:[0,-1,0]):add(mul(m1,a),mul(n,b/l));
    const m=part==='T'?turning(O,[1,0,0],180*t):triangleTo([O,part==='ru'?[k*r2,r2,0]:d,[k,0,0]],[O,part==='ru'?u:d,r]);
    return {...f,part,side:k,o:add(m.pt(f.o),[0,0,OFF[part]*t**3]),u:m.dir(f.u),v:m.dir(f.v)}},h)};
const AR=rad(25),P0=[6,B],P1=[6+35*Math.cos(AR),B+35*Math.sin(AR)],m=([x,y])=>[-x,y];
const upper=f=>f.part==='T'||f.part==='ru';
const legs=(p,t)=>p.folds([[P1,P0],[m(P0),m(P1)]],180*t,{pick:upper});
const sides=(p,t)=>Paper.join(p.only(f=>!upper(f)).folds([[[S/2,1],[S/2,-1]],[[-S/2,-1],[-S/2,1]]],180*t),p.only(upper).shift([0,0,1.6*t]));
const low=(p,fn)=>Paper.join(fn(p.only(f=>!upper(f))),p.only(upper)); // 주름은 앞다리와 겹치지 않으므로 몸통만 보고 접는다
const fold1=(p,t)=>low(p,q=>q.fold([1,Y1],[-1,Y1],180*t,undefined,{a:1})),fold2=(p,t)=>low(p,q=>q.fold([-1,Y2],[1,Y2],180*t,f=>f.a,{b:1}));
/** 뒤집어 앉힌 모습. 주름을 a도와 b도만큼 벌린다 */
const sit=(p,a,b)=>{const z=l=>l.reduce((s,f)=>s+at(f,middle(f.p))[2],0)/l.length,zb=z(p.faces.filter(f=>f.b)),za=z(p.faces.filter(f=>f.a&&!f.b)),z0=z(p.faces.filter(f=>f.part==='body'&&!f.a));
  let q=p.spin([0,Y2,(za+zb)/2],[1,0,0],-b,f=>f.b).spin([0,Y1,(z0+za)/2],[1,0,0],a,f=>f.a).over();
  // 앞다리와 뒤꿈치가 함께 바닥에 닿는 기울기를 찾는다
  const pts=w=>q.faces.flatMap(f=>f.p.map(v=>at(f,v))).filter(v=>w?v[1]>B:v[1]<Y2);let lo=-40,hi=40;for(let i=0;i<30;i++){const g=(lo+hi)/2,k=turning(O,[1,0,0],g),low=l=>Math.min(...l.map(v=>k.pt(v)[2]));low(pts(1))>low(pts(0))?hi=g:lo=g}
  return q.spin(O,[1,0,0],lo).rest()};
export default {
  sheets:1,tools:[],level:2,through:true,loose:{all:4.5,up:7.2,down:7.2,done:7.2},
  art(a){
    a.p(rect(0,0,105,297),'#57a83a').p(rect(105,0,105,297),'#cfe9a0');
    // 왼쪽 절반이 등이 된다. 머리의 꼭짓점은 (52.5,52.5)
    for(const [x,y,r] of [[36,128,5],[66,140,6.5],[44,160,7],[68,180,5],[38,190,5.5],[56,116,3.6]])a.p(circle(x,y,r),'#2f7f2c');
    for(let i=0;i<7;i++)a.p(circle(12+(i%2)*8,120+i*25,5),'#3f9147').p(circle(93-(i%2)*8,120+i*25,5),'#3f9147');
    for(const s of [1,-1]){a.p(circle(52.5+s*15,85,10.5),'#8fd06a').eye(52.5+s*15,84,7.6,[0,-.5]);a.p(circle(52.5+s*3.4,62,1.1),'#26323d',{keep:1});a.p(circle(52.5+s*30,98,4.4,3),'#f7a392')}
    a.s('M40 98q12.5 7 25 0','#1d5a22',1.2);
    for(let i=0;i<6;i++)a.p(circle(157.5,128+i*26,18,5),'#e6f5c8');
    a.label(157.5,222,'side',{size:4.4,bold:1,halo:1});a.label(157.5,231,'_caption',{size:2.8,halo:1});a.ruler(132,272);
    a.mountain(105,0,105,297);
    // 양옆을 먼저 접으므로 가로 선의 바깥쪽은 방향이 반대이다
    for(const [x,s] of [[52.5,1],[157.5,-1]]){const l=(k,...q)=>s>0?a[k==='v'?'mountain':'valley'](...q):a[k==='v'?'valley':'mountain'](...q);
      l('v',x-S,0,x+S,105);l('v',x+S,0,x-S,105);l('m',x-S,S,x+S,S);
      for(const k of [1,-1])l('v',x+k*S/2,S*1.5,x+k*S/2,297);for(const [y,k,q] of [[201,'v','m'],[249,'m','v']]){l(k,x-S/2,y,x+S/2,y);for(const e of [1,-1])l(q,x+e*S/2,y,x+e*S,y)}}
    a.dot(157.5,201,1,'#e4402c').dot(157.5,249,2);
  },
  steps:()=>new Steps(Paper.sheet())
    .step({id:'half',t:.6,view:{az:-24,el:36},pose:(p,t)=>p.fold([0,-1],[0,1],-180*t),after:p=>p.fold([0,-1],[0,1],-180).shift([-S,-148.5+S,0]).cool(),track:[[4,150]]})
    .step({id:'cross',t:.16,view:{az:-20,el:44},pose:(p,t)=>t<.5?p.fold([-S,S],[S,-S],.001+176*wave(t*2)):p.fold([-S,-S],[S,S],.001+176*wave(t*2-1)),after:p=>p,track:[[208,2]],to:.25})
    .step({id:'level',t:.28,view:{az:-28,el:22},pose:(p,t)=>p.fold([-1,0],[1,0],-176*wave(t)),after:p=>p,track:[[157.5,1]],to:.5})
    .step({id:'head',t:.55,view:{az:-26,el:30},pose:collapse,track:[[157.5,1],[209,52.5],[106,52.5]]})
    .step({id:'legs',t:.6,view:{az:-16,el:46},pose:legs,track:[[209,1],[106,1]]})
    .step({id:'sides',t:.6,view:{az:-20,el:42},pose:sides,track:[[209,290],[106,290]]})
    .step({id:'up',t:.55,view:{az:-34,el:30},pose:fold1,track:[[157.5,295]]})
    .step({id:'down',t:.55,view:{az:-40,el:24},pose:fold2,track:[[157.5,295]]})
    .step({id:'done',t:1,view:{az:-148,el:30},pose:(p,t)=>sit(p,14*t,22*t),arrows:p=>{const z=sit(p,14,22).box().hi[2];return [[46,30,12].map(d=>[0,Y1+9,z*.8+d]),[[0,14,34],[0,44,66],[0,84,70],[0,120,44]]]}})
};
const second=(p,d)=>p.fold([-S,-S],[S,S],d);
