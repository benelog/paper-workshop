// 동서남북: 네 귀퉁이를 두 번 모아 접고 입체로 벌린다
import {Paper,Steps,openCone,at,middle,triangleTo,mirror,add,sub,cross,rad,deg} from '../../lib/paper.js';
import {rect,circle,poly,star} from '../../lib/art.js';
const R=95,Q=47.5,CX=105,CY=150; // R: 정사각형 한 변의 절반
const SQ=[[CX-R,CY-R],[CX+R,CY-R],[CX+R,CY+R],[CX-R,CY+R]];
const sheet=()=>Paper.sheet({poly:SQ,center:[CX,CY],down:true});
const turnPts=[[[-R,0],[0,R]],[[0,R],[R,0]],[[R,0],[0,-R]],[[0,-R],[-R,0]]];
const blintz=(p,t)=>p.folds(turnPts,180*t);
const inner=(p,t)=>p.folds([[[-Q,-Q],[-Q,Q]],[[-Q,Q],[Q,Q]],[[Q,Q],[Q,-Q]],[[Q,-Q],[-Q,-Q]]],180*t);
/** 네 봉우리를 k도 세운 모습. 바탕의 여덟 삼각형(가운데 O, 변의 중점 E, 귀퉁이 K)을 각각 옮긴다 */
const pop=(p,k)=>{const base=0,s=Math.sin(rad(k)),c=Math.cos(rad(k)),A=c*Math.SQRT1_2,r=Math.hypot(A,s),e=Math.atan2(s,A)-Math.acos(Math.min(1,Math.SQRT1_2/r));
  let q=p.split([1,0,0],0).split([0,1,0],0).split([1,1,0],0).split([1,-1,0],0);const O=[0,0,0];
  return q.map(f=>{const [x,y,z]=at(f,middle(f.p)),a=Math.floor(Math.atan2(y,x)/(Math.PI/4)+8)%8,ea=(a+1>>1)*90,ka=(a>>1)*90+45;
    const u=g=>[Math.cos(rad(g)),Math.sin(rad(g)),0],E0=u(ea).map(v=>v*Q),K0=u(ka).map(v=>v*Q*Math.SQRT2);
    const lift=(g,h,l)=>[...u(g).slice(0,2).map(v=>v*Math.cos(h)*l),Math.sin(h)*l],E=lift(ea,e,Q),K=lift(ka,rad(k),Q*Math.SQRT2);
    let m=triangleTo([O,E0,K0],[O,E,K]);const flip=a%2?1:0;
    if(z<base-1e-6){const other=lift(ka*2-ea,e,Q),n=cross(sub(E,K),sub(other,K)),w=mirror(K,n),g=m;m={dir:v=>w.dir(g.dir(v)),pt:v=>w.pt(g.pt(v))}}
    return {...f,o:m.pt(f.o),u:m.dir(f.u),v:m.dir(f.v)}})};
const COL=['#e4402c','#ffc93c','#2a7fc9','#57a83a'],PALE=['#fbd3cb','#fff0c2','#cfe4f6','#d8eecb'];
export default {
  sheets:1,tools:['scissors'],level:2,through:true,
  art(a){
    a.label(105,18,'_title',{size:6,bold:1});a.label(105,28,'_caption',{size:3});a.ruler(72,37);
    a.group(b=>{
      b.p(rect(CX-R,CY-R,2*R,2*R),'#fff');
      for(let i=0;i<4;i++)b.group(g=>{ // 위쪽 귀퉁이 하나를 그리고 90도씩 돌린다
        g.p(poly([[-R,-R],[-Q,-R],[-Q,-Q],[-R,-Q]]),COL[i]);g.p(circle(-71,-71,15),'#fff');
        for(const s of [0,1]){const w=q=>s?[q[1],q[0]]:q;g.p(poly([[-Q,-R],[0,-R],[-Q,-Q]].map(w)),s?PALE[i]:'#fff');g.label(...w([-34.5,-80]),{t:s?2*i+1:2*i+2},{size:13,bold:1,rot:s?180:90,fill:i===1?'#a87400':COL[i]})}
        g.p(poly([[-Q,-Q],[0,-R],[Q,-Q]]),'#eef2f4');
        g.p(poly([[0,0],[-Q,-Q],[Q,-Q]]),PALE[i]);
      },{at:`translate(${CX} ${CY}) rotate(${i*90})`});
      const face=[[0,'#e4402c'],[1,'#ffc93c'],[2,'#2a7fc9'],[3,'#57a83a']];
      for(const [i,c] of face){const g=(i*90-135)*Math.PI/180,x=CX+100.4*Math.cos(g),y=CY+100.4*Math.sin(g);
        b.group(k=>{k.eye(-5,-2,3.2).eye(5,-2,3.2);k.s('M-5 5q5 5 10 0')},{at:`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${i*90+135})`})}
      for(let i=0;i<4;i++)for(const s of [-1,1])b.group(k=>{if(k.blank)k.s('M-13 -2h26M-10 4h20','#8b949c',.3);else k.label(0,0,'f'+(2*i+(s>0?2:1)),{size:3.7,lh:1.3})},{at:`translate(${CX} ${CY}) rotate(${i*90}) translate(${s*20} -38.5) rotate(180)`});
    });
    a.cut(rect(CX-R,CY-R,2*R,2*R));
    for(const [x,y,u,v] of [[-R,0,0,-R],[0,-R,R,0],[R,0,0,R],[0,R,-R,0]])a.mountain(CX+x,CY+y,CX+u,CY+v);
    a.valley(CX-Q,CY-Q,CX+Q,CY-Q).valley(CX+Q,CY-Q,CX+Q,CY+Q).valley(CX+Q,CY+Q,CX-Q,CY+Q).valley(CX-Q,CY+Q,CX-Q,CY-Q);
    a.valley(CX-Q,CY,CX+Q,CY).valley(CX,CY-Q,CX,CY+Q);
    a.label(105,262,a.blank?'blank':'tip',{size:4});
  },
  steps:()=>new Steps(sheet())
    .step({id:'cut',t:1,view:{az:-20,el:50},pose:(p,t)=>Paper.join(Paper.sheet({waste:true,piece:'w',center:[CX,CY]}).map(f=>({...f,holes:[SQ]})),Paper.sheet({poly:SQ,center:[CX,CY]}).shift([0,0,4+26*t])),after:p=>p,props:()=>[{type:'scissors',pos:[95,-112,32],rot:[0,0,4],scale:1.2}]})
    .step({id:'outer',t:.66,view:{az:-18,el:46},pose:blintz,track:[[12,57],[198,57],[198,243],[12,243]]})
    .step({id:'turn',t:.2,view:{az:-24,el:34},pose:(p,t)=>p.over(t),arrows:()=>[[[-62,-60,20],[-40,-60,62],[0,-60,82],[40,-60,62],[62,-60,20]]]})
    .step({id:'inner',t:.66,view:{az:-18,el:46},pose:inner,after:p=>{const q=inner(p,1),z=Math.max(...q.faces.filter(f=>f.p.length>4||Math.abs(at(f,middle(f.p))[0])<1&&Math.abs(at(f,middle(f.p))[1])<1).map(f=>at(f,middle(f.p))[2]));return q.shift([0,0,-z])},track:[[CX,CY-R+2],[CX+R-2,CY],[CX,CY+R-2],[CX-R+2,CY]]})
    .step({id:'crease',t:.6,view:{az:-30,el:30},pose:(p,t)=>p.fold([-1,0],[1,0],176*t),after:p=>p,track:[[CX-Q,CY-Q]]})
    .step({id:'pop',t:.62,view:{az:-22,el:34},pose:(p,t)=>pop(p,72*t).rest(),after:p=>p,track:[[CX-Q,CY-Q],[CX+Q,CY-Q],[CX-Q,CY+Q],[CX+Q,CY+Q]]})
    .step({id:'done',t:1,view:{az:-30,el:34},pose:p=>pop(p,64).rest()})
};
