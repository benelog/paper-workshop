// 후 불면 날아가는 로켓: 말아서 만든 발사관에 끼우고 불어서 날린다
import {Paper,Net,Steps,stripNet,at,middle,triangleTo,turning,rad,deg,add,sub,mul,unit,lerp,clamp} from '../../lib/paper.js';
import {rect,circle,poly,star} from '../../lib/art.js';
const TAU=2*Math.PI,LC=50,BC=55,TAB=10,BX=14,BY=44,BH=150; // LC: 발사관 둘레, BC: 로켓 몸통 둘레, TAB: 풀칠 너비
export const rocket={LC,BC,gap:(BC-LC)/TAU};
const RB=BC/TAU,RL=LC/TAU;
// 몸통: 왼쪽 끝이 바깥, 오른쪽의 풀칠 칸이 안쪽
const BN=26,BW=(BC+TAB)/BN,bodyNet=stripNet(BX,BX+BC+TAB,BY,BY+BH,BN,{sheet:0,piece:'body'});
const rolled=(net,n,w,r,k=1)=>net.at(Object.fromEntries(Array.from({length:n},(_,i)=>['s'+i,i?k*deg(w/(r-.3*i*w/(TAU*r))):0])));
/** 관을 z축에 세운다. 아래 끝이 z=0 */
const bodyUp=(k=1,turn=0)=>{const p=rolled(bodyNet,BN,BW,RB,k).shift([-BX-BW/2,BY+BH,0]).spin([0,0,0],[1,0,0],90);return p.shift([0,-RB,0]).spin([0,0,0],[0,0,1],turn)};
const FRONT=360*(BC/2)/BC; // 몸통 그림의 가운데가 앞으로 오는 각도
// 원뿔: 꼭짓점 A, 모선 L
const L=36,N=16,AX=150,AY=52,PH=360*RB/L/N,S0=90-PH*N/2,ray=(i,r=L)=>[AX+r*Math.cos(rad(S0+PH*i)),AY+r*Math.sin(rad(S0+PH*i))];
const coneFlat=[...Array.from({length:N+2},(_,i)=>({p:[[AX,AY],ray(i),ray(i+1)],i})),...Array.from({length:N},(_,i)=>{const o=(j,k)=>ray(j+k*(j%2?0:1)*(j===i?.35:-.35),L+7*k);return {p:[ray(i),ray(i+1),i%2?ray(i+.65,L+7):ray(i+1,L+7),i%2?ray(i,L+7):ray(i+.35,L+7)],i,tab:1}})];
/** t: 0=평평함, 1=닫힌 원뿔. fold: 풀칠 칸을 안으로 접은 각도. 꼭짓점이 원점, 아래로 벌어진다 */
const cone=(t,fold=0)=>{const om=lerp(PH*N*1.02,360,t)/N,c=2*L*Math.sin(rad(PH/2)),q=Math.min(L*.999,c/(2*Math.sin(rad(om/2)))),h=Math.sqrt(L*L-q*q),P=(i,k=1)=>{const a=rad(-90-om*(i-N/2));return [q*k*Math.cos(a),q*k*Math.sin(a),-h]};
  return new Paper(coneFlat.map(({p,i,tab})=>{const w=([x,y])=>[x,-y,0],k=i>=N?.955:1,m=triangleTo([[AX,AY],ray(i),ray(i+1)].map(w),[[0,0,i>=N?-.6:0],P(i),P(i+1)].map((v,j)=>j&&i>=N?[v[0]*k,v[1]*k,v[2]]:v));
    let f={p,sheet:0,piece:'cone',soft:true,hot:[],o:m.pt([0,0,0]),u:m.dir([1,0,0]),v:m.dir([0,-1,0])};
    if(tab&&fold){const a=P(i),b=P(i+1),s=turning(a,sub(b,a),-fold);f={...f,o:s.pt(f.o),u:s.dir(f.u),v:s.dir(f.v)}}return f}))};
const HC=Math.sqrt(L*L-RB*RB);
// 날개
const FW=28,FT=7,FY=[112,170,228],FX=108;
const finNet=i=>{const x=FX,y=FY[i],a=x+FT,m=a+FW,b=m+FW,q=[[a,y],[m,y+20],[m,y+50],[a,y+44]],r=q.map(([u,v])=>[2*m-u,v]);
  return new Net('L',{L:{p:q},R:{p:r,on:'L',edge:[q[1],q[2]]},t1:{p:[[a,y],[a,y+44],[x,y+42],[x,y+2]],on:'L',edge:[q[0],q[3]]},t2:{p:[[b,y],[b,y+44],[b+FT,y+42],[b+FT,y+2]],on:'R',edge:[r[0],r[3]]}},{sheet:0,piece:'fin'+i})};
const nets=[0,1,2].map(finNet);
const fin=(i,k=1,out=0)=>nets[i].at({R:178*k,t1:-90*k,t2:-90*k},k<1).shift([-FX-FT,FY[i]+44,0]).spin([0,0,0],[1,0,0],90).shift([RB+.5+out,0,.5]).spin([0,0,0],[0,0,1],[-90+58,-90+178,-90-62][i]);
const outlineFin=i=>{const f=nets[i].faces;return [f.t1.p[3],f.t1.p[0],f.L.p[1],f.R.p[0],f.t2.p[3],f.t2.p[2],f.R.p[3],f.L.p[2],f.L.p[3],f.t1.p[2]]};
const conePts=[[AX,AY],ray(0),...Array.from({length:N/2},(_,j)=>[ray(2*j),ray(2*j+.35,L+7),ray(2*j+1.65,L+7),ray(2*j+2)]).flat(),ray(N+2)];
const full=(o=0)=>Paper.join(bodyUp(1,FRONT),cone(1,95).shift([0,0,BH+HC]),...[0,1,2].map(i=>fin(i,1,o)));
// 발사관: A4를 긴 쪽으로 만다. 말기 시작하는 곳은 도안의 위쪽 끝
const LN=99,LW=3,tubeNet=(()=>{const f={};for(let i=0;i<LN;i++){const y=297-LW*i;f['s'+i]={p:[[0,y],[210,y],[210,y-LW],[0,y-LW]],on:'s'+(i-1),edge:[[0,y],[210,y]]}}return new Net('s0',f,{sheet:1,piece:'tube',soft:true})})();
const tube=(k=1)=>{const j0=Math.round((LN-1)*(1-k)),a={};for(let i=1;i<LN;i++)if(i>j0)a['s'+i]=deg(LW/(RL-.3*(i-j0)*LW/LC));return tubeNet.at(a).shift([-105,297,0]).spin([0,0,0],[0,1,0],180)};
const tubeAt=()=>{const p=tube(1),{lo,hi}=p.box();return p.shift(mul(add(lo,hi),-.5))}; // 축이 x 방향, 가운데가 원점
const tubeUp=()=>tubeAt().spin([0,0,0],[0,1,0],90);
const cutPieces=()=>[bodyNet.at(),new Paper(coneFlat.map(({p})=>({...Paper.sheet({poly:p,center:[0,0],piece:'cone'}).faces[0],soft:true}))),...nets.map((n,i)=>Paper.sheet({poly:outlineFin(i),center:[0,0],piece:'fin'+i}))].map(p=>p.shift([-105,148.5,0]));
const rects=[[[BX,BY],[BX+BC+TAB,BY],[BX+BC+TAB,BY+BH],[BX,BY+BH]],conePts,...[0,1,2].map(outlineFin)];
const tilt=p=>p.spin([0,0,0],[0,1,0],52);
export default {
  pieces:[rects],loose:{all:7},
  check(){const g=(BC-LC)/TAU,b=k=>{const {lo,hi}=(k?tubeUp():bodyUp(1,FRONT)).box();return Math.hypot((lo[0]+hi[0])/2,(lo[1]+hi[1])/2)};return [[`몸통과 발사관의 중심이 축에서 벗어난 거리 ${b(0).toFixed(2)}, ${b(1).toFixed(2)}mm`,'',b(0)<.8&&b(1)<.8],[`발사관 지름 ${(LC/TAU*2).toFixed(1)}mm, 몸통 지름 ${(BC/TAU*2).toFixed(1)}mm, 틈(반지름) ${g.toFixed(2)}mm`,'',g>.4&&g<1.2],[`원뿔 밑둘레 ${(L*rad(PH*N)).toFixed(1)}mm = 몸통 둘레 ${BC}mm`,'',Math.abs(L*rad(PH*N)-BC)<.5]]},
  sheets:2,tools:['scissors','glue'],level:3,
  art(a,s){
    if(s){
      a.p(rect(0,0,210,297),'#eef4f8');a.p(rect(0,232,210,65),'#2a7fc9');for(let i=0;i<8;i++)a.p(rect(i*28,232,14,65),'#ffc93c');
      a.label(105,30,'_title2',{size:6,bold:1});a.label(105,40,'_caption',{size:3});a.ruler(72,52);
      a.label(105,90,'tube1',{size:4.6});a.label(105,140,'tube2',{size:4.6});a.s('M105 170V215M97 206l8 9l8 -9','#8b98a3',1.2);
      a.line('M0 247H210','out');a.label(105,243.4,'tubeLine',{size:3.6,bold:1,halo:1});return}
    a.label(14,18,'_title',{size:6,bold:1,anchor:'start'});a.label(14,27,'_caption',{size:3,anchor:'start'});a.ruler(14,35);
    const m=BX+BC/2;
    a.group(b=>{b.p(rect(BX,BY,BC,BH),'#f4f7f9');b.p(rect(BX,BY,BC,16),'#e4402c').p(rect(BX,BY+16,BC,4),'#ffc93c').p(rect(BX,BY+100,BC,6),'#ffc93c').p(rect(BX,BY+106,BC,44),'#2a7fc9');
      b.p(circle(m,BY+48,16),'#ffc93c').p(circle(m,BY+48,13),'#8cd3f2');b.p(`M${m-9} ${BY+47}l1 -10l6 5h4l6 -5l1 10z`,'#f4f1f8').p(circle(m,BY+50,9,7.6),'#f4f1f8').eye(m-3.6,BY+49,1.9).eye(m+3.6,BY+49,1.9);b.s(`M${m-2} ${BY+53}q2 1.800 4 0`,'#26323d',.5);
      for(const [i,x] of [m-14,m,m+14].entries())b.p(star(x,BY+82,5),['#e4402c','#ffc93c','#2a7fc9'][i]);
      for(let i=0;i<4;i++)b.p(circle(BX+7+i*13.7,BY+128,3.4),'#ffc93c')},{clip:rect(BX,BY,BC,BH)});
    a.tab([[BX+BC,BY],[BX+BC+TAB,BY],[BX+BC+TAB,BY+BH],[BX+BC,BY+BH]],['tab',90]);
    a.group(b=>{for(const [r,c] of [[L,'#e4402c'],[22,'#ffc93c'],[15,'#e4402c']])b.p(poly([[AX,AY],...Array.from({length:N+1},(_,i)=>ray(i,r))]),c)});
    a.tab([[AX,AY],ray(N),ray(N+2)]);for(let i=0;i<N;i+=2)a.tab([ray(i),ray(i+.35,L+7),ray(i+1.65,L+7),ray(i+2)]);
    for(let i=0;i<3;i++){const f=nets[i].faces;for(const k of ['L','R'])a.p(poly(f[k].p),'#e4402c');const x0=FX+FT,mx=x0+FW,y=FY[i];a.group(b=>{b.p(rect(mx-9,y,18,60),'#ffc93c');for(const z of [1,-1])b.p(circle(mx-z*17,y+30,4),'#fff')},{clip:poly([...f.L.p.slice(0,2),...f.R.p.slice(0,1),f.R.p[3],f.L.p[2],f.L.p[3]])});
      a.tab(f.t1.p,['tab',-90,2.8]).tab(f.t2.p,['tab',90,2.8]);a.cut(poly(outlineFin(i)));a.mountain(mx,y+20,mx,y+50).valley(x0,y,x0,y+44).valley(mx+FW,y,mx+FW,y+44)}
    a.cut(rect(BX,BY,BC+TAB,BH)).cut(poly(conePts));a.line(`M${BX+BC} ${BY}v${BH}`,'out');a.mountain(AX,AY,...ray(N));for(let i=0;i<N;i+=2)a.mountain(...ray(i),...ray(i+2));
    a.label(BX+32,BY+BH+7,'pBody',{size:3.4});a.label(AX,AY-6,'pCone',{size:3.4});a.label(FX+35,FY[0]-3.5,'pFin',{size:3.4});
  },
  steps:()=>new Steps(tube(0))
    .step({id:'tube',t:.5,view:{az:-32,el:34},pose:(p,t)=>tube(t*.92),arrows:()=>[[[0,150,30],[0,112,44],[0,64,30]]]})
    .step({id:'tubeglue',t:1,view:{az:-28,el:34},pose:()=>tubeAt().rest(),props:()=>[{type:'glue',pos:[60,-34,0],scale:.8}]})
    .step({id:'cut',t:1,view:{az:-18,el:52},pose:(p,t)=>{const q=cutPieces();return Paper.join(Paper.sheet({waste:true,piece:'w'}).map(f=>({...f,holes:rects})),...q.map((x,i)=>x.shift([0,0,4+i%2*6+16*t])))},props:()=>[{type:'scissors',pos:[-8,-70,24],rot:[0,0,4],scale:1.1}]})
    .step({id:'body',t:.62,view:{az:-30,el:24},pose:(p,t)=>{const q=bodyUp(t,150);return Paper.join(tubeUp().shift([0,0,82]),t>=1?bodyUp(1,FRONT):q)},track:[[BX+BC+TAB-1,BY+75,'body']]})
    .step({id:'cone',t:.5,view:{az:-24,el:12},pose:(p,t)=>cone(t,0),arrows:()=>[[[27,2,-24],[20,-14,-27],[8,-22,-29]],[[-27,2,-24],[-20,-14,-27],[-8,-22,-29]]]})
    .step({id:'nose',t:.35,view:{az:-26,el:14},pose:(p,t)=>Paper.join(bodyUp(1,FRONT),cone(1,95).shift([0,0,BH+HC+44*(1-t)])),arrows:()=>[[[0,-14,BH+36],[0,-14,BH+8]]]})
    .step({id:'fins',t:.6,view:{az:-20,el:22},pose:(p,t)=>nets[0].at({R:178*t,t1:-90*t,t2:-90*t},true).shift([-FX-35,FY[0]+25,0]).spin([0,0,0],[1,0,0],62),track:[[FX+FT+FW*2+FT-1,FY[0]+24,'fin0'],[FX+1,FY[0]+24,'fin0']]})
    .step({id:'attach',t:.35,view:{az:-22,el:34},pose:(p,t)=>full(30*(1-t)),arrows:()=>[-32,88,-152].map(d=>[74,62,49].map(r=>[r*Math.cos(rad(d)),r*Math.sin(rad(d)),20]))})
    .step({id:'load',t:.4,view:{az:-20,el:22,air:true},pose:(p,t)=>tilt(Paper.join(full(),tubeUp().shift([0,0,-105+BH*.92*t]))),arrows:()=>[[[-118,-10,-86],[-92,-10,-66],[-66,-10,-46]]]})
    .step({id:'done',t:1,view:{az:-16,el:16,air:true},pose:()=>tilt(Paper.join(full().shift([0,0,46]),tubeUp().shift([0,0,-105+20]))),arrows:()=>[[[-172,0,-128],[-160,0,-120],[-146,0,-109]]]})
};
