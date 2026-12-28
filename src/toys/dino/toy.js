// 흔들흔들 공룡: 둥근 배로 서서 흔들리는 스테고사우루스. 등의 골판은 접는 선을 가로질러 잘라 세운다
import {Paper,Net,Steps,rad,deg} from '../../lib/paper.js';
import {rect,circle,poly} from '../../lib/art.js';
const X0=105,YC=152,R=68; // 접는 선 x=X0, 배의 원 중심은 (X0,YC)
const plates=[[108,16,1],[130,20,-1],[153,22,1],[176,20,-1],[198,15,1]]; // [위치, 높이, 어느 쪽 종이에 남는지]
const shape=(y,h)=>[[0,y-10],[h*.62,y-9.5],[h,y],[h*.62,y+9.5],[0,y+10]];
// 한쪽 윤곽: 접는 선에서 떨어진 거리와 y. 위는 꼬리, 아래는 머리
const arc=(a,b,n)=>Array.from({length:n+1},(_,i)=>{const t=rad(a+(b-a)*i/n);return [R*Math.sin(t),YC-R*Math.cos(t)]});
const side=[[0,12],[7,15],[13,30],[17,48],[22,68],...arc(26,150,30),[27,220],[23,230],[23,241],[26,251],[24,261],[16,267],[6,269],[0,268]];
const path=s=>{const o=side.map(([d,y])=>[X0+s*d,y]),top=side[side.length-1];
  for(const [y,h,k] of [...plates].reverse()){const q=shape(y,h).reverse().map(([d,v])=>[X0-(k===s?1:-1)*s*d,v]);o.push(...q)}return o};
const net=new Net('A',{A:{p:path(1)},B:{p:path(-1),on:'A',edge:[[X0,30],[X0,60]]}},{piece:'a',sheet:0});
/** 접는 선이 위로 가고 양쪽이 아래로 벌어진다. a: 두 쪽 사이의 각도, tilt: 앞뒤 기울기 */
const stand=(a,tilt=0)=>{const p=net.at({B:180-a},a>60&&a<170?['B']:[]).shift([-X0,YC,0]);
  return p.spin([0,0,0],[0,1,0],90-a/2).spin([0,0,0],[1,0,0],tilt).rest()};
const flat=net.at().shift([-X0,YC,0]);
const whole=side.map(([d,y])=>[X0+d,y]).concat([...side].reverse().map(([d,y])=>[X0-d,y]));
// 선 자세를 계산한다. 배는 반지름 R의 호이므로 접는 선 위의 원 중심보다 무게중심이 낮으면 넘어지지 않고 되돌아온다
const balance=()=>{let A=0,x=0,d=0;for(const f of flat.faces){let a=0,cx=0,cy=0;f.p.forEach((p,i)=>{const q=f.p[(i+1)%f.p.length],k=p[0]*q[1]-q[0]*p[1];a+=k/2;cx+=(p[0]+q[0])*k/6;cy+=(p[1]+q[1])*k/6});const s=f.name==='B'?-1:1;A+=Math.abs(a);d+=Math.sign(a)*(cx-X0*a)*s;x+=Math.sign(a)*(cy-YC*a)}
  return {down:d/A,front:x/A,tilt:deg(Math.atan2(x/A,d/A))}};
export default {
  check(){const b=balance(),low=side.filter(([,y])=>y>YC+30||y<YC-30).map(([d,y])=>{const t=rad(b.tilt);return d*Math.cos(t)-(y-YC)*Math.sin(t)});return [[`무게중심이 접는 선보다 ${b.down.toFixed(1)}mm 아래`,'',b.down>12],[`멈춘 자세의 기울기 ${b.tilt.toFixed(1)}도(+는 머리가 내려감)`,'',Math.abs(b.tilt)<9]]},
  sheets:1,tools:['scissors'],level:1,slit:([x])=>Math.abs(x-X0)>.1,
  art(a){
    a.label(20,14,'_title',{size:5.4,bold:1,anchor:'start'});a.label(20,22,'_caption',{size:2.8,anchor:'start'});a.ruler(24,29);
    a.group(b=>{
      b.p(rect(20,10,170,270),'#6cbf5a');
      for(const s of [1,-1]){const x=v=>X0+s*v;
        b.p(`M${x(80)} ${YC-60}Q${x(38)} ${YC} ${x(80)} ${YC+60}Z`,'#cfeaa9');
        for(const [d,y,r] of [[18,120,6],[34,140,7.5],[20,166,6.5],[37,178,5],[30,108,4.5],[12,86,4],[11,62,3.4],[7,38,2.6],[18,212,4]])b.p(circle(x(d),y,r),'#3f9147');
        b.p(circle(x(47),124,9,13),'#57a83a');b.p(circle(x(43),190,9,13),'#57a83a');
        b.eye(x(14),246,4.4,[s*.3,.5]);b.s(`M${x(25.5)} 255Q${x(18)} 262 ${x(9)} 260.5`,'#26323d',.9);b.p(circle(x(20.5),251.5,2.3,1.8),'#f7a392');b.p(circle(x(6),265,.9),'#26323d',{keep:1});
      }
      for(const [y,h,k] of plates){const q=shape(y,h).map(([d,v])=>[X0-k*d,v]);b.p(poly(q),'#ff9a3c');b.p(poly(shape(y,h*.6).map(([d,v])=>[X0-k*d,y+(v-y)*.55])),'#ffd27a')}
    },{clip:poly(whole)});
    a.cut(poly(whole));
    for(const [y,h,k] of plates)a.cut('M'+shape(y,h).map(([d,v])=>`${X0-k*d} ${v}`).join('L'));
    const g=[12,...plates.flatMap(([y])=>[y-10,y+10]),268];for(let i=0;i<g.length;i+=2)a.mountain(X0,g[i],X0,g[i+1]);
    a.label(20,284,'plate',{size:3.3,anchor:'start'});
  },
  steps:()=>new Steps(flat)
    .step({id:'cut',t:1,view:{az:-62,el:46},pose:(p,t)=>Paper.join(Paper.sheet({waste:true,piece:'w',center:[X0,YC]}).map(f=>({...f,holes:[whole]})),flat.shift([0,0,4+30*t])),after:p=>p,props:()=>[{type:'scissors',pos:[62,-62,36],rot:[0,0,32],scale:1.1}]})
    .step({id:'plates',t:1,view:{az:-62,el:46},pose:(p,t)=>p.map(f=>({...f,hot:plates.map(([y,h,k])=>[[X0-k*h,y],[X0-k*h,y]])})).cool().shift([0,0,5]),after:p=>p,props:()=>[{type:'scissors',pos:[-34,2,8],rot:[0,0,-92],scale:.8}]})
    .step({id:'fold',t:.55,view:{az:-58,el:28},pose:(p,t)=>stand(180-(180-42)*t),track:[[X0+66,YC],[X0-66,YC]]})
    .step({id:'pinch',t:1,view:{az:-64,el:22},pose:()=>stand(8),arrows:()=>[[[62,10,42],[40,10,42],[14,10,42]],[[-62,10,42],[-40,10,42],[-14,10,42]]]})
    .step({id:'done',t:1,view:{az:-52,el:18},pose:()=>stand(42,-balance().tilt),arrows:()=>[[[30,-96,92],[30,-118,80],[30,-126,58]],[[30,112,92],[30,136,80],[30,146,58]]]})
};
