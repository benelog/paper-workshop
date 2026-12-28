// 불빛 초롱: 칼집을 낸 종이를 속 통보다 길게 만들어, 위아래를 맞추면 가운데가 불룩해진다
import {Paper,Steps,deg,rad,add,sub,mul,lerp,phase} from '../../lib/paper.js';
import {rect,circle,poly} from '../../lib/art.js';
const N=16,W=12,X0=5,X1=X0+N*W,TAB=8,BAND=12; // N: 띠의 수, W: 띠의 너비, BAND: 자르지 않는 위아래의 높이
const Y0=20,HO=136,YM=Y0+HO/2,Y1=Y0+HO,SL=HO/2-BAND; // 겉 종이. SL: 칼집의 절반
const IY=158,HI=120,IW=190/N,IX1=X0+190,ITAB=10; // 속 통: 겉 종이 안에 들어가게 둘레를 2mm 줄인다
const HY=280,HL=160,HS=40; // 손잡이 띠
const SQ=deg(Math.acos((HI/2-BAND)/SL)),BULGE=SL*Math.sin(rad(SQ)),apothem=w=>w/2/Math.tan(Math.PI/N);
/** N개의 칸을 세워 두른다. k: 0=평평함, 1=닫힌 통. rows(i): 칸마다 [도안의 다각형, 아래 끝의 높이(z), 바깥으로 나온 거리, 기운 각도, 덧붙일 성질] */
const around=(w,x0,k,rows)=>{
  const th=360/N*k,head=i=>rad((i-N/2+.5)*th),P=[];P[N/2]=[0,-apothem(w)/Math.cos(Math.PI/N)];
  for(let i=N/2;i<=N;i++)P[i+1]=[P[i][0]+w*Math.cos(head(i)),P[i][1]+w*Math.sin(head(i))];
  for(let i=N/2-1;i>=0;i--)P[i]=[P[i+1][0]-w*Math.cos(head(i)),P[i+1][1]-w*Math.sin(head(i))];
  const out=[];
  for(let i=0;i<=N;i++)for(const [p,z,n,b,o] of rows(i)){const a=head(i),u=[Math.cos(a),Math.sin(a),0],m=[Math.sin(a),-Math.cos(a),0],v=add([0,0,-Math.cos(rad(b))],mul(m,-Math.sin(rad(b)))),yb=Math.max(...p.map(q=>q[1])),d=n-(i===N?.3*k:0);
    out.push({p,sheet:0,hot:[],u,v,o:sub(add([...P[i],z],mul(m,d)),add(mul(u,x0+w*i),mul(v,yb))),...o})}
  return new Paper(out)};
const cell=(x,w,y,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
/** 겉 종이. b: 띠가 바깥으로 기운 각도 */
const outer=(k,b=0)=>{const c=SL*Math.cos(rad(b)),s=SL*Math.sin(rad(b)),o={piece:'out'},soft={...o,soft:true};
  return around(W,X0,k,i=>{const x=X0+W*i,w=i===N?TAB:W,ends=[[cell(x,w,Y1-BAND,BAND),0,0,0,soft],[cell(x,w,Y0,BAND),BAND+2*c,0,0,soft]];
    return i===N?ends:[...ends,[cell(x,w,YM,SL),BAND,0,b,o],[cell(x,w,YM-SL,SL),BAND+c,s,-b,o]]})};
const tube=k=>around(IW,X0,k,i=>[[cell(X0+IW*i,i===N?ITAB:IW,IY,HI),0,0,0,{piece:'in',soft:true}]]);
const flat=p=>p.spin([0,0,0],[1,0,0],-90);
/** 겉 종이를 책상에 펴 놓는다. 접는 선이 y=0 */
const lay=()=>{const p=flat(outer(0));return p.shift([0,-p.find([X0+1,YM],'out')[1],-p.box().lo[2]])};
const halve=(p,t)=>p.fold([1,0],[-1,0],-180*t);
/** 손잡이: 곧은 부분과 반원. 양 끝이 속 통의 안쪽에 붙는다 */
const RH=apothem(IW)-.6,IN=14,handle=()=>{const w=HL/HS,st=(HL-Math.PI*RH)/2,out=[];let P=[0,0,0];
  for(let i=0;i<HS;i++){const g=rad(90-180*Math.min(1,Math.max(0,((i+.5)*w-st)/(HL-2*st)))),u=[Math.cos(g),0,Math.sin(g)],x=X0+i*w;out.push({p:cell(x,w,HY,12),sheet:0,piece:'handle',soft:true,hot:[],u,v:[0,-1,0],o:sub(P,add(mul(u,x),[0,-(HY+6),0]))});P=add(P,mul(u,w))}
  return new Paper(out).shift([-P[0]/2,0,HI-IN])};
const outO=[[X0,Y0],[X1+TAB,Y0],[X1+TAB,Y0+BAND],[X1,Y0+BAND],[X1,Y1-BAND],[X1+TAB,Y1-BAND],[X1+TAB,Y1],[X0,Y1]],outI=[[X0,IY],[IX1+ITAB,IY],[IX1+ITAB,IY+HI],[X0,IY+HI]],outH=cell(X0,HL,HY,12),cuts=[outO,outI,outH];
/** 종이의 양 끝이 뒤에서 만나는 방향 */
const closing=z=>[-1,1].map(s=>[[s*72,8,z],[s*62,38,z],[s*34,60,z]]);
const lantern=()=>Paper.join(tube(1),outer(1,SQ)),full=()=>Paper.join(lantern(),handle());
const flower=(a,x,y,r,c,m)=>{for(let i=0;i<5;i++){const g=rad(72*i-90);a.p(circle(x+r*.95*Math.cos(g),y+r*.95*Math.sin(g),r*.72),c)}a.p(circle(x,y,r*.5),m)};
export default {
  also:['led'],pieces:[cuts],
  slit:([x,y],f)=>f.piece==='out'&&y>Y0+BAND&&y<Y1-BAND&&Math.abs((x-X0)/W-Math.round((x-X0)/W))<.01,
  check(){const {lo,hi}=lantern().box(),h=handle().box(),gap=apothem(W)-apothem(IW),pitch=2*(apothem(W)+BULGE)*Math.tan(Math.PI/N);
    return [[`겉 종이가 속 통보다 ${HO-HI}mm 길어 띠가 ${BULGE.toFixed(1)}mm 나옴`,'',BULGE>20&&BULGE<40],[`높이 ${(hi[2]-lo[2]).toFixed(1)}mm, 속 통 ${HI}mm`,'',Math.abs(hi[2]-lo[2]-HI)<.01],[`가장 넓은 곳 ${(hi[0]-lo[0]).toFixed(0)}mm, 띠 사이의 틈 ${(pitch-W).toFixed(1)}mm`,'',pitch-W>6],[`겉 종이와 속 통의 틈(반지름) ${gap.toFixed(2)}mm`,'',gap>.2&&gap<.8],[`속 통의 안지름 ${(2*apothem(IW)).toFixed(0)}mm (LED 등 40mm)`,'',2*apothem(IW)>50],[`손잡이까지의 높이 ${h.hi[2].toFixed(0)}mm`,'',h.hi[2]>HI+30]]},
  sheets:1,tools:['scissors','glue'],level:1,
  art(a){
    a.label(X0+1,10,'_title',{size:6,bold:1,anchor:'start'});a.label(62,11,'_caption',{size:2.8,anchor:'start'});a.ruler(151,9);
    a.p(rect(X0,Y0,N*W,HO/2),'#d9362b').p(rect(X0,YM,N*W,HO/2),'#1f5fa8');
    for(let i=0;i<N;i++){const x=X0+W*i+W/2;
      if(i%2){a.p(rect(x-W/2,Y0+BAND,W,SL),'#c22a20').p(rect(x-W/2,YM,W,SL),'#184f8f')}
      for(const [y,s] of [[YM-20,-1],[YM+20,1]]){if(i%2)flower(a,x,y,2.9,'#fff','#ffc93c');else for(const q of [-9,0,9])a.p(circle(x,y+q,1.5),'#ffc93c')}
      for(const y of [Y0,Y1-BAND])a.p(rect(x-W/2,y,W,BAND),'#ffc93c').p(poly([[x,y+2],[x+4,y+6],[x,y+10],[x-4,y+6]]),i%2?'#d9362b':'#1f5fa8')}
    a.p(rect(X0,IY,190,HI),'#ffe27a');for(let i=0;i<N;i++)a.p(rect(X0+IW*i+IW/2-1.5,IY+BAND,3,HI-2*BAND),'#fff6cf');
    a.p(rect(X0,HY,HL,12),'#d9362b').p(rect(X0,HY+4.5,HL,3),'#ffc93c');
    for(const y of [Y0,Y1-BAND])a.tab(cell(X1,TAB,y,BAND));a.tab(cell(IX1,ITAB,IY,HI),['tab',90]);for(const x of [X0,X0+HL-IN])a.tab(cell(x,IN,HY,12));
    a.mountain(X0,YM,X1,YM);
    a.cut(poly(outO)).cut(rect(X0,IY,190+ITAB,HI)).cut(rect(X0,HY,HL,12));
    for(let i=1;i<N;i++)a.cut(`M${X0+W*i} ${Y0+BAND}V${Y1-BAND}`);
    a.label(X0+95,IY+HI/2,'inner',{size:4.2,halo:1,lh:1.5});a.label(X0+HL/2,HY+6,'handle',{size:3,halo:1});a.label(187,HY+6,'led',{size:3,bold:1,fill:'#c22a20',lh:1.4});
  },
  steps:()=>new Steps(null)
    .step({id:'cut',t:1,view:{az:-18,el:54},pose:(p,t)=>Paper.join(Paper.sheet({waste:true,piece:'w'}).map(f=>({...f,holes:cuts})),...cuts.map((q,i)=>Paper.sheet({poly:q,piece:['out','in','handle'][i]}).shift([0,0,4+(i===1?8:16)*t]))),props:()=>[{type:'scissors',pos:[-40,-6,22],rot:[0,0,-90],scale:1}],after:lay})
    .step({id:'half',t:.62,view:{az:-24,el:34},pose:halve,track:[[X0+N*W/2,Y0+1,'out']]})
    .step({id:'slits',t:1,view:{az:-20,el:50},pose:p=>p.rest(),props:()=>[{type:'scissors',pos:[-24,-20,1],rot:[0,0,0],scale:.9}],arrows:()=>[[[36,-16,1],[36,14,1],[36,SL-1,1]]]})
    .step({id:'open',t:.5,view:{az:-24,el:30},pose:(p,t)=>halve(lay(),1-t)})
    .step({id:'tube',t:.62,view:{az:-26,el:32},pose:(p,t)=>tube(t),arrows:()=>closing(HI)})
    .step({id:'wrap',t:.6,view:{az:-26,el:32},pose:(p,t)=>Paper.join(tube(1),outer(t)),arrows:()=>closing(HO)})
    .step({id:'push',t:.6,view:{az:-26,el:20},pose:(p,t)=>Paper.join(tube(1),outer(1,SQ*Math.sqrt(t))),arrows:()=>[-1,1].map(s=>[[s*47,-s*23,168],[s*47,-s*23,154],[s*47,-s*23,134]])})
    .step({id:'handle',t:.35,view:{az:-26,el:20},pose:(p,t)=>Paper.join(lantern(),handle().shift([0,0,50*(1-t)])),after:full,arrows:()=>[[[0,0,236],[0,0,222],[0,0,204]]]})
    .step({id:'light',t:.3,view:{az:-26,el:14},pose:(p,t)=>full().shift([0,0,64*(1-t)]),after:full,props:()=>[{type:'led',pos:[0,0,0]}],arrows:()=>[[[70,-20,96],[70,-20,76],[70,-20,50]]]})
    .step({id:'done',t:1,view:{az:-28,el:18},pose:full})
};
