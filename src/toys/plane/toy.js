// 종이비행기: 끝을 접어 올려 날개를 고정하는 활공기
import {Paper,Steps,at,middle,turning} from '../../lib/paper.js';
import {rect,poly,star,circle} from '../../lib/art.js';
const Y=43.5,A=12,YC=-(Math.sqrt((105-A)**2-A**2)-Y),W=20; // Y: 끝을 접는 선, A: 코 너비의 절반, YC: 모서리가 만나는 곳, W: 동체 높이
const mid=[(105)/2,(Y+YC)/2];
const start=Paper.sheet({down:true});
const corners=(p,t)=>p.folds([[[-105,Y],[0,148.5]],[[0,148.5],[105,Y]]],180*t);
const second=(p,t)=>p.folds([[[A,Y],mid],[[-mid[0],mid[1]],[-A,Y]]],180*t);
/** 인쇄면이 위로 온 납작한 상태에서 동체를 세우고 날개를 편다. up: 두 쪽이 선 각도(90=맞닿음), wing: 날개의 각도 */
const body=(p,up,wing)=>{let q=p.split([1,0,0],0).split([1,0,0],W).split([1,0,0],-W).tag(f=>{const x=at(f,middle(f.p))[0],s=Math.sign(x);return {half:s,wing:Math.abs(x)>W?s:0}});
  for(const s of [1,-1]){const m=turning([0,0,0],[0,1,0],-s*up);q=q.move(m,f=>f.half===s);const P=m.pt([s*W,0,0]);q=q.spin(P,[0,1,0],s*wing,f=>f.wing===s)}
  return q};
export default {
  sheets:1,tools:[],level:1,loose:{all:3.7},through:true,
  art(a){
    a.p(rect(0,0,210,297),'#cfe8f7');
    a.p(poly([[93,105],[117,105],[210,210.9],[210,297],[0,297],[0,210.9]]),'#2f8fd6');
    for(const s of [1,-1]){const x=v=>105+s*v;
      a.p(poly([[x(12),105],[x(105),210.9],[x(105),228],[x(12),122]]),'#ffc93c');
      a.p(poly([[x(12),128],[x(105),234],[x(105),240],[x(12),134]]),'#ffffff');
      a.p(star(x(66),262,17),'#ffffff');a.p(star(x(66),262,9),'#e4402c');
      a.p(rect(s>0?x(20):x(105),288,85,9),'#e4402c');
      a.p(circle(x(30),176,3.6),'#fff');a.p(circle(x(30),190,3.6),'#fff');a.p(circle(x(30),204,3.6),'#fff');a.p(circle(x(30),218,3.6),'#fff');
      a.p(poly([[x(0),0],[x(105),105],[x(105),0]]),'#8cc8ee');
    }
    a.p(rect(85,105,40,192),'#1f6fae');
    a.label(105,60,'side',{size:6,bold:1,halo:1});a.label(105,72,'sideNote',{size:3.6,halo:1});a.label(105,92,'_caption',{size:2.8,halo:1});a.ruler(72,84);
    a.mountain(105,0,0,105).mountain(105,0,210,105).mountain(0,105,210,105);
    a.mountain(117,105,210,210.9).mountain(93,105,0,210.9).valley(92.2,12.8,117.8,12.8);
    a.valley(105,0,105,12.8).mountain(105,12.8,105,105).valley(105,105,105,297).mountain(85,105,85,297).mountain(125,105,125,297);
    a.dot(60,45,2).dot(150,45,2).dot(20,105,3).dot(40,165.3,4).dot(170,165.3,4).dot(112,10,5,'#e4402c').dot(105,240,6,'#e4402c').dot(85,240,7).dot(125,240,7);
  },
  steps:()=>new Steps(start)
    .step({id:'crease',t:.62,view:{az:-20,el:42},pose:(p,t)=>p.fold([0,-1],[0,1],176*t),after:p=>p,track:[[205,150]]})
    .step({id:'corners',t:.72,view:{az:-15,el:50},pose:corners,track:[[0,0],[210,0]]})
    .step({id:'tip',t:.55,view:{az:-30,el:42},pose:(p,t)=>p.fold([-1,Y],[1,Y],180*t,undefined,{tip:1}),track:[[105,2]]})
    .step({id:'second',t:.68,view:{az:-15,el:52},pose:second,track:[[0,105],[210,105]]})
    .step({id:'lock',t:.55,view:{az:-25,el:42,focus:[0,YC+14,0],span:92},pose:(p,t)=>p.fold([1,YC],[-1,YC],180*t,f=>f.tip),track:[[105,1]]})
    .step({id:'half',t:.6,view:{az:-28,el:32},pose:(p,t)=>body(p.over(),88*t,0),after:p=>p,track:[[10,290],[200,290]]})
    .step({id:'wings',t:.7,view:{az:-32,el:24},pose:(p,t)=>body(p.over(),88,96*t),after:p=>p,track:[[2,294],[208,294]]})
    .step({id:'done',t:1,view:{az:142,el:30,air:true},pose:p=>body(p.over(),86,94)})
};
