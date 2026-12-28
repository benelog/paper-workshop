// 굴러가는 자동차: 종이를 말아 만든 축에 바퀴를 붙이고 차체의 구멍에 끼운다
import {Paper,Net,Steps,stripNet,at,middle,deg,rad,add,sub,mul} from '../../lib/paper.js';
import {rect,circle,poly,star} from '../../lib/art.js';
const TAU=2*Math.PI,W=46,X0=82,X1=X0+W,LN=96; // W: 차체 너비
const PR=[[0,0],[96,0],[96,18],[74,21],[62,39],[26,39],[15,21],[0,19]]; // 옆모습. x는 앞쪽, z는 위쪽
export const car={W,R:15,axle:{x:[19,77],z:8,r:3.1,hole:4.2},PR};
const {R,axle:AX}=car,E=PR.map((p,i)=>{const q=PR[(i+1)%PR.length];return Math.hypot(q[0]-p[0],q[1]-p[1])}),dirs=PR.map((p,i)=>{const q=PR[(i+1)%PR.length];return deg(Math.atan2(q[1]-p[1],q[0]-p[0]))});
const YB=12+8+E.slice(1).reduce((a,b)=>a+b,0),NM=['bottom','front','hood','glass','roof','rear','trunk','back'];
const ring=(x,y,r,n=20)=>Array.from({length:n},(_,i)=>[x+r*Math.cos(TAU*i/n),y+r*Math.sin(TAU*i/n)]);
const LP=([x,z])=>[X0-z,YB+LN-x],RP=([x,z])=>[X1+z,YB+LN-x];
const turnA={},faces={bottom:{p:[[X0,YB],[X1,YB],[X1,YB+LN],[X0,YB+LN]]}};
let y=YB;for(let i=1;i<8;i++){faces[NM[i]]={p:[[X0,y],[X1,y],[X1,y-E[i]],[X0,y-E[i]]],on:NM[i-1],edge:[[X0,y],[X1,y]]};turnA[NM[i]]=((dirs[i]-dirs[i-1])%360+540)%360-180;y-=E[i]}
faces.end={p:[[X0,y],[X1,y],[X1-3,y-8],[X0+3,y-8]],on:'back',edge:[[X0,y],[X1,y]]};turnA.end=90;
const tabs=[];
for(const [s,M] of [['L',LP],['R',RP]]){
  faces['side'+s]={p:PR.map(M),on:'bottom',edge:s==='L'?[[X0,YB],[X0,YB+LN]]:[[X1,YB],[X1,YB+LN]],set:{holes:AX.x.map(x=>ring(...M([x,AX.z]),AX.hole))}};
  for(let i=1;i<8;i++){const a=PR[i],b=PR[(i+1)%8],d=[(b[0]-a[0])/E[i],(b[1]-a[1])/E[i]],n=[d[1],-d[0]],k=E[i]<16?3.4:4.6,t=6;
    const q=[a,b,[b[0]-d[0]*k+n[0]*t,b[1]-d[1]*k+n[1]*t],[a[0]+d[0]*k+n[0]*t,a[1]+d[1]*k+n[1]*t]].map(M);faces['t'+s+i]={p:q,on:'side'+s,edge:[q[0],q[1]]};tabs.push(q)}}
const net=new Net('bottom',faces,{sheet:0,piece:'body'});
/** side: 옆면을 세운 정도, wrap: 위의 띠를 감은 정도. 바닥이 z=0, 앞이 -y */
const body=(side,wrap,hot)=>net.at({sideL:90*side,sideR:90*side,...Object.fromEntries(Object.keys(faces).filter(k=>/^t[LR]/.test(k)).map(k=>[k,94*side])),...Object.fromEntries(Object.entries(turnA).map(([k,v])=>[k,v*wrap]))},hot)
  .shift([-X0-W/2,YB+LN/2,0]).spin([0,0,0],[0,1,0],180).spin([0,0,0],[0,0,1],180);
const outer=(()=>{ // 자르는 선: 띠, 옆면, 풀칠 칸을 합친 윤곽
  const s=M=>[LP,RP].includes(M)?PR.slice(1).flatMap((a,j)=>{const i=j+1,q=faces['t'+(M===LP?'L':'R')+i].p;return [q[0],q[3],q[2],q[1]]}):[];
  const l=s(LP),r=s(RP);return [[X0,YB],...[...faces.end.p.slice(2)].reverse().length?[[X0,y],[X0+3,y-8],[X1-3,y-8],[X1,y]]:[],[X1,YB],...r,[X1,YB+LN],[X0,YB+LN],...[...l].reverse()]})();
// 바퀴: 32mm 칸 두 개를 반으로 접어 붙인 뒤 오린다
const WB=[[10,16],[44,16],[10,86],[44,86]],wheelC=i=>[[WB[i][0]+16,WB[i][1]+16],[WB[i][0]+16,WB[i][1]+48]];
/** 바퀴의 바깥 면이 +x를 본다 */
const wheel=(i,x,yy,z,s)=>{const [a,b]=wheelC(i),mk=(c,k)=>{const up=k>0;return {p:ring(...c,R,32),sheet:0,piece:'w'+i+k,hot:[],u:[0,up?1:-1,0],v:[0,0,-1],o:[x+(up?.25:-.25)*s,yy-(up?1:-1)*c[0],z+c[1]]}};
  return s>0?new Paper([mk(a,1),mk(b,-1)]):new Paper([mk(b,1),mk(a,-1)].map((f,j)=>({...f,o:[x+(j?-.25:.25),f.o[1],f.o[2]]})))};
const block=(i,t)=>{const [x,yy]=WB[i],n=new Net('a',{a:{p:[[x,yy],[x+32,yy],[x+32,yy+32],[x,yy+32]]},b:{p:[[x,yy+32],[x+32,yy+32],[x+32,yy+64],[x,yy+64]],on:'a',edge:[[x,yy+32],[x+32,yy+32]]}},{sheet:0,piece:'w'+i});return n.at({b:179.4*t},t<1).shift([-x-16,yy+32,0])};
const disc=i=>wheel(i,0,0,0,1).spin([0,0,0],[0,1,0],-90);
// 축: 너비 60을 말아 지름 6mm 남짓한 관을 만든다
const AL=64,AB=[[134,34],[134,100.5]],AN=40,AW=60/AN,axNets=AB.map(([x,yy],i)=>stripNet(x,x+60,yy,yy+AL,AN,{sheet:0,piece:'ax'+i}));
const roll=(i,k)=>{const j0=Math.round((AN-1)*(1-k)),n=axNets[i],a={};for(let j=1;j<AN;j++)if(j>j0)a['s'+j]=deg(AW/(AX.r-.3*(j-j0)*AW/(TAU*AX.r)));return n.at(a).shift([-AB[i][0]-30,AB[i][1]+AL/2,0]).spin([0,0,0],[0,1,0],180)};
const axle=(i,yy,z)=>{const p=roll(i,1),{lo,hi}=p.box(),m=mul(add(lo,hi),-.5);return p.shift(m).spin([0,0,0],[0,0,1],90).shift([0,yy,z])};
const HX=W/2+3; // 바퀴가 놓이는 자리
const petals=(yy,z,s,i,open=1)=>new Paper([0,1,2,3].map(k=>{const a=rad(45+90*k),c=[0,Math.cos(a),Math.sin(a)],t=[0,-Math.sin(a),Math.cos(a)],[x0,y0]=[AB[i][0]+4,AB[i][1]+AL-6],q=[[x0,y0],[x0+4.4,y0],[x0+4.4,y0+6],[x0,y0+6]],v=[s*Math.cos(rad(90*open)),c[1]*Math.sin(rad(90*open)),c[2]*Math.sin(rad(90*open))];
  const e=[s*(HX-.6),yy+c[1]*AX.r*.8,z+c[2]*AX.r*.8];return {p:q,sheet:0,piece:'pt'+i+s+k,hot:[],u:t,v,o:sub(e,add(mul(t,x0+2.2),mul(v,y0)))}}));
const shortAxle=(i,yy,z)=>axle(i,yy,z).map(f=>{const e=AL/2-HX+.7,c=[AB[i][1]+e,AB[i][1]+AL-e];return {...f,p:f.p.map(([a,b])=>[a,Math.min(c[1],Math.max(c[0],b))])}});
const AY=x=>LN/2-x; // 옆모습의 x를 세계 좌표의 y로
const rolling=(o=0,left=0)=>Paper.join(body(1,1),...[0,1].flatMap(i=>{const yy=AY(AX.x[i]);return [shortAxle(i,yy,AX.z),petals(yy,AX.z,1,i),petals(yy,AX.z,-1,i),wheel(i*2,-(HX+left),yy,AX.z,-1),wheel(i*2+1,HX+o,yy,AX.z,1)]})).rest();
const pieces=()=>[net.at(),...[0,1,2,3].map(i=>Paper.sheet({poly:[[WB[i][0],WB[i][1]],[WB[i][0]+32,WB[i][1]],[WB[i][0]+32,WB[i][1]+64],[WB[i][0],WB[i][1]+64]],center:[0,0],piece:'w'+i})),...axNets.map(n=>n.at())].map(p=>p.shift([-105,148.5,0]));
const cuts=[outer,...WB.map(([x,yy])=>[[x,yy],[x+32,yy],[x+32,yy+64],[x,yy+64]]),...AB.map(([x,yy])=>[[x,yy],[x+60,yy],[x+60,yy+AL],[x,yy+AL]])];
export default {
  also:['pencil'],pieces:[cuts],loose:{all:4.5},
  check(){const c=AX.z,g=R-c,hit=AX.x[1]-AX.x[0]-2*R,over=[AX.x[0]-R,LN-AX.x[1]-R],play=AX.hole-AX.r;
    return [[`바닥 간격 ${g}mm, 앞뒤 바퀴 간격 ${hit}mm`,'',g>4&&hit>5],[`축과 구멍의 틈(반지름) ${play.toFixed(1)}mm`,'',play>.5&&play<2],[`축 길이 ${AL}mm, 양 끝을 6mm씩 벌리면 바퀴 안쪽 사이 ${AL-12}mm, 차체 ${W}mm`,'',AL-12-W>=3&&AL-12-W<=8],['바퀴의 앞뒤 여유 '+over.join(', '),'',over.every(v=>v>=0)]]},
  sheets:1,tools:['scissors','glue'],level:3,
  art(a){
    a.label(134,13,'_title',{size:6,bold:1,anchor:'start'});a.label(134,20,'_caption',{size:2.8,anchor:'start'});a.ruler(139,26);
    const body='#e4402c',dark='#b52d1c',glass='#a9def5';
    for(const [n,f] of Object.entries(faces))if(!/^t[LR]|end/.test(n))a.p(poly(f.p),n==='bottom'?'#5d6a75':n==='glass'||n==='rear'?body:body);
    const row=n=>faces[n].p[2][1];
    a.p(rect(X0+4,row('glass')+3,W-8,E[3]-6,3),glass).p(rect(X0+4,row('rear')+3,W-8,E[5]-6,3),glass);
    a.p(rect(X0+16,row('roof'),14,E[4]),'#fff').p(rect(X0+16,row('hood'),14,E[2]),'#fff').p(rect(X0+16,row('trunk'),14,E[6]),'#fff');a.p(star(X0+23,row('roof')+18,6),'#ffc93c');
    const f=faces.front.p,fy=f[2][1];a.p(circle(X0+8,fy+8,4.6),'#fff3b0').p(circle(X1-8,fy+8,4.6),'#fff3b0');a.s(`M${X0+17} ${fy+7}Q${X0+23} ${fy+13} ${X0+29} ${fy+7}`,'#fff',1.4);
    const by=row('back');a.p(rect(X0+3,by+7,8,5),'#ffc93c').p(rect(X1-11,by+7,8,5),'#ffc93c').p(rect(X0+15,by+6,16,7,1),'#fff');a.label(X0+23,by+9.5,{t:'A4'},{size:4.4,bold:1,rot:180});
    for(const M of [LP,RP]){const q=p=>poly(p.map(M));a.p(q([[0,0],[96,0],[96,6],[0,6]]),dark);a.p(q([[21,22],[29,36],[43,36],[43,22]]),glass).p(q([[47,22],[47,36],[60,36],[69,22]]),glass);a.p(q([[47,17],[53,17],[53,19],[47,19]]),'#fff');
      for(const x of AX.x)a.p(circle(...M([x,AX.z]),AX.hole),'#fff',{stroke:'#26323d'})}
    for(const q of tabs)a.tab(q);a.tab(faces.end.p,['tab',0]);
    WB.forEach(([x,yy],i)=>{a.p(rect(x,yy,32,64),'#f0f3f5');const [c,d]=wheelC(i);a.p(circle(...c,R),'#39434c').p(circle(...c,9.6),'#dfe5e9').p(star(...c,8.6,3.6),'#ffc93c').p(circle(...c,2.2),'#e4402c');a.p(circle(...d,R),'#39434c').p(circle(...d,9.6),'#fff');a.label(...d,'tab',{size:3});
      a.cut(rect(x,yy,32,64)).mountain(x,yy+32,x+32,yy+32);a.line(circle(...c,R),'cut')});
    AB.forEach(([x,yy])=>{a.p(rect(x,yy,60,AL),'#c9d2d8');a.p(rect(x+52,yy,8,AL),'#eef2f4');a.label(x+56,yy+AL/2,'tab',{size:3,rot:90});a.label(x+26,yy+AL/2,'axle',{size:3.6,rot:90});a.s(`M${x} ${yy+6}h60M${x} ${yy+AL-6}h60`,'#26323d',.25);a.cut(rect(x,yy,60,AL))});
    a.cut(poly(outer));
    for(const [n,g] of Object.entries(faces))if(g.edge){(turnA[n]??90)<0?a.valley(...g.edge[0],...g.edge[1]):a.mountain(...g.edge[0],...g.edge[1])}
    for(const M of [LP,RP])for(const x of AX.x){const [u,v]=M([x,AX.z]);a.cut(circle(u,v,AX.hole));a.s(`M${u-6} ${v}h12M${u} ${v-6}v12`,'#26323d',.25)}
    a.label(44,156,'pWheel',{size:3.3});a.label(178,169,'pAxle',{size:3.3});a.label(105,284,'hole',{size:3.6});
  },
  steps:()=>new Steps(null)
    .step({id:'cut',t:1,view:{az:-18,el:52},pose:(p,t)=>{const q=pieces();return Paper.join(Paper.sheet({waste:true,piece:'w'}).map(f=>({...f,holes:cuts})),...q.map((x,i)=>x.shift([0,0,4+16*t+(i?6:0)])))},props:()=>[{type:'scissors',pos:[50,-92,26],rot:[0,0,30],scale:1.1}]})
    .step({id:'hole',t:1,view:{az:-34,el:36},pose:()=>body(0,0).spin([0,0,0],[1,0,0],180).rest(6),props:()=>{return [{type:'pencil',pos:[holeAt[0],holeAt[1],70],rot:[90,0,0],scale:.8}]}})
    .step({id:'fold',t:.62,view:{az:142,el:30},pose:(p,t)=>body(t,t*.42,true)})
    .step({id:'box',t:.8,view:{az:140,el:28},pose:(p,t)=>body(1,t,true),track:[[X0+W/2,y+1,'body']],from:.35})
    .step({id:'axle',t:.6,view:{az:-30,el:34},pose:(p,t)=>roll(0,t*.98),arrows:()=>[[[-34,0,12],[-24,0,22],[-4,0,16]]]})
    .step({id:'wheel',t:.62,view:{az:-30,el:32},pose:(p,t)=>Paper.join(block(0,t),disc(1).map(f=>({...f,piece:f.piece+'d'})).shift([46,-8,1])),track:[[26,79,'w0']]})
    .step({id:'mount',t:1,view:{az:-52,el:24},pose:(p,t)=>rolling(26),arrows:()=>[0,1].map(i=>{const yy=AY(AX.x[i]);return [[HX+22,yy,R],[HX+12,yy,R],[HX+3,yy,R]]})})
    .step({id:'done',t:1,view:{az:-42,el:26},pose:()=>rolling(),arrows:()=>[[[-40,-34,6],[-40,-62,6],[-40,-88,6]]]})
};
const holeAt=(()=>{const p=body(0,0).spin([0,0,0],[1,0,0],180).rest(6);const q=p.find([...LP([AX.x[1],AX.z-AX.hole-.6])],'body');return q})();
