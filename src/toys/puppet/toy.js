// 입을 벌리는 개구리: 세 겹 띠를 W 모양으로 접은 손 인형
import {Paper,Steps,at,middle} from '../../lib/paper.js';
import {rect,circle,poly} from '../../lib/art.js';
const Q=74.25,z=(p,f)=>p.centers(f)[2];
const side=(p,t)=>p.fold([-35,-1],[-35,1],-180*t),side2=(p,t)=>p.fold([35,1],[35,-1],-180*t);
const half=(p,t)=>p.fold([-1,0],[1,0],180*t,undefined,{top:1});
const back1=(p,t)=>p.fold([1,-Q],[-1,-Q],180*t,f=>f.top);
const back2=(p,t)=>p.fold([1,-Q],[-1,-Q],-180*t,f=>!f.top);
/** 입을 a도 벌린다 */
const mouth=(p,a,k=.72)=>p.spin([0,0,0],[1,0,0],-a*k,f=>f.top).spin([0,0,0],[1,0,0],a*(1-k),f=>!f.top);
export default {
  sheets:1,tools:[],level:1,
  art(a){
    a.p(rect(0,0,210,297),'#8fd06a');
    for(const x of [22,50,160,188])for(let i=0;i<9;i++)a.p(circle(x+(i%2)*6,18+i*33,4.5),'#6fb64b');
    a.p(rect(70,0,70,Q),'#57a83a');a.p(rect(70,Q*3,70,Q),'#dff0b4');
    for(const x of [88,122]){a.p(circle(x,24,14.5),'#8fd06a');a.eye(x,25,11,[0,.7])}
    a.p(circle(98,60,1.7,2.4),'#26323d',{keep:1}).p(circle(112,60,1.7,2.4),'#26323d',{keep:1});
    a.p(circle(79,52,5,3.4),'#f7a392').p(circle(131,52,5,3.4),'#f7a392');
    a.p(rect(70,Q,70,Q*2),'#c9303c');a.p(`M70 ${Q}h70v8q-35 14 -70 0z`,'#f08a90');a.p(`M70 ${Q*3}h70v-8q-35 -14 -70 0z`,'#f08a90');
    a.p(`M91 148.5h28v42a14 14 0 0 1 -28 0z`,'#ff9fae');a.s('M105 152v38','#d8697d',1);
    for(let i=0;i<3;i++)a.p(circle(105,240+i*19,24-i*3,4),'#c4de8c');
    a.label(35,148.5,'side',{size:5,bold:1,rot:-90,halo:1});a.label(175,148.5,'_caption',{size:3,rot:90,halo:1});a.ruler(10,286);
    a.mountain(70,0,70,297).mountain(140,0,140,297).valley(70,148.5,140,148.5).mountain(70,Q,140,Q).mountain(70,Q*3,140,Q*3);
    for(const x of [0,140])a.mountain(x,148.5,x+70,148.5).valley(x,Q,x+70,Q).valley(x,Q*3,x+70,Q*3);
    a.dot(70,120,1).dot(140,120,2).dot(150,148.5,3,'#e4402c').dot(150,Q,4).dot(150,Q*3,5);
  },
  steps:()=>new Steps(Paper.sheet())
    .step({id:'left',t:.6,view:{az:-24,el:34},pose:side,track:[[4,150]]})
    .step({id:'right',t:.6,view:{az:24,el:34},pose:side2,track:[[206,150]]})
    .step({id:'half',t:.5,view:{az:-50,el:28},pose:half,track:[[105,2]]})
    .step({id:'upper',t:.55,view:{az:-60,el:28},pose:back1,track:[[105,2]]})
    .step({id:'lower',t:.55,view:{az:-60,el:14},pose:back2,track:[[105,295]]})
    .step({id:'fingers',t:1,view:{az:-128,el:24},pose:(p,t)=>mouth(p,46*t),arrows:()=>[[[0,78,52],[0,48,38],[0,16,18]],[[0,82,-22],[0,50,-15],[0,18,-8]]]})
    .step({id:'done',t:1,view:{az:-26,el:38,air:true},pose:p=>mouth(mouth(p,-46),62,.32)})
};
