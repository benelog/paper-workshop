// 싹둑 입체 별: 종이를 부채꼴로 접어 한 번에 자른 별과, 풀칠 칸이 있는 별을 맞붙인다
import {Paper,Steps,triangleTo,turning,at,middle,rad,deg,add,sub,mul,dot,cross,unit,len,lerp,phase} from '../../lib/paper.js';
import {rect,circle,poly} from '../../lib/art.js';
const R=74,CX=105,CA=81,CB=228,MID=148.5; // R: 펼친 별의 가운데에서 끝까지, CA·CB: 앞 별과 뒤 별의 가운데 높이, MID: 반으로 자르는 높이
// 가운데를 솟게 했을 때 끝과 오목한 곳이 한 평면에 놓이는 비율. K: 완성한 별의 오목한 곳까지의 비율, HT: 솟은 높이의 비율
const K=.47,C36=Math.cos(rad(36)),HT=Math.sqrt((C36**2*(1+K*K)-2*K*C36)/(1-C36**2)),Q=R*Math.hypot(K,HT)/Math.hypot(1,HT),A1=deg(Math.atan(1/HT)),RF=R/Math.hypot(1,HT);
const E=Math.sqrt(R*R+Q*Q-2*R*Q*C36),TD=7; // E: 별의 변, TD: 풀칠 칸의 너비
const ray=(g,r,cy)=>[CX+r*Math.sin(rad(g)),cy-r*Math.cos(rad(g))],corner=(j,cy)=>ray(36*j,j%2?Q:R,cy);
const tri=(j,cy)=>[[CX,cy],corner(j,cy),corner(j+1,cy)];
const starLine=(cy,k=1)=>Array.from({length:10},(_,j)=>ray(36*j,(j%2?Q:R)*k,cy));
/** 끝 i의 시계 방향 쪽 변에 붙은 풀칠 칸 */
const tab=i=>{const p=corner(2*i,CB),q=corner(2*i+1,CB),d=[(q[0]-p[0])/E,(q[1]-p[1])/E],n=[d[1],-d[0]],w=(s,h)=>[p[0]+d[0]*s+n[0]*h,p[1]+d[1]*s+n[1]*h];return [w(7,0),w(E-2.5,0),w(E-6,TD),w(16,TD)]};
const outB=Array.from({length:5},(_,i)=>{const t=tab(i);return [corner(2*i,CB),t[0],t[3],t[2],t[1],corner(2*i+1,CB)]}).flat();
/** 끝을 지나는 선이 축과 이루는 각도 a에서 오목한 곳을 지나는 선의 각도. 두 선 사이는 늘 36° */
const inner=a=>{const x=Math.cos(rad(a)),y=C36*Math.sin(rad(a));return deg(Math.atan2(y,x)-Math.acos(Math.min(1,C36/Math.hypot(x,y))))};
/** t: 0=평평함, 1=끝과 오목한 곳이 z=0에 놓인 입체. fold: 풀칠 칸을 접은 정도 */
const puff=(cy,t,fold=0,hot)=>{
  const a=lerp(90,A1,t),b=inner(a),top=R*Math.cos(rad(a)),P=j=>{const g=rad(36*j),s=rad(j%2?b:a),r=j%2?Q:R;return [r*Math.sin(s)*Math.sin(g),r*Math.sin(s)*Math.cos(g),top-r*Math.cos(s)]},O=[0,0,top];
  const w=([x,y])=>[x-CX,cy-y,0],out=[];
  for(let j=0;j<10;j++){const p=tri(j,cy),m=triangleTo(p.map(w),[O,P(j),P(j+1)]),f={p,sheet:0,piece:cy===CA?'a':'b',hot:hot?[[p[0],p[1]]]:[],o:m.pt([-CX,cy,0]),u:m.dir([1,0,0]),v:m.dir([0,-1,0])};out.push(f);
    if(cy===CB&&j%2===0){const q=tab(j/2),e=[P(j),P(j+1)],ax=unit(sub(e[1],e[0])),c=sub(at(f,middle(q)),e[0]),n=unit(sub(c,mul(ax,dot(c,ax))));
      // 다 접으면 맞은편 별의 안쪽 면에 닿는다
      const i=mul(n,-1),goal=[i[0],i[1],-i[2]],g=deg(Math.acos(dot(n,goal))),down=cross(ax,n)[2]<0?1:-1,s=turning(e[0],ax,down*(g+3)*fold);
      out.push({...f,p:q,hot:hot&&fold?[[q[0],q[1]]]:[],o:s.pt(f.o),u:s.dir(f.u),v:s.dir(f.v)})}}
  return new Paper(out)};
// 접는 순서: 반으로, 위를 아래로, 아래를 위로, 다시 반으로. 각도는 위쪽 끝에서 시계 방향으로 잰다
const O=[0,0],dir=g=>[Math.sin(rad(g)),Math.cos(rad(g))];
const FOLDS=[(p,t)=>p.fold([0,-1],[0,1],-180*t),(p,t)=>p.fold(O,dir(72),180*t),(p,t)=>p.fold(dir(144),O,180*t),(p,t)=>p.fold(O,dir(108),180*t)];
const folded=(p,k)=>{for(let i=0;i<4;i++){const t=Math.min(1,k-i);if(t>1e-6)p=FOLDS[i](p,t)}return p};
const RA=[[0,0],[210,0],[210,MID],[0,MID]],sheetA=()=>Paper.sheet({poly:RA,center:[CX,CA],piece:'a'});
const flatA=()=>Paper.join(...Array.from({length:10},(_,j)=>Paper.sheet({poly:tri(j,CA),center:[CX,CA],piece:'a'})));
// 접은 부채꼴에서 별의 끝과 오목한 곳을 잇는 선. 바깥쪽은 잘려 나간다
const SA=mul([...dir(144),0],R),SB=mul([...dir(108),0],Q),SN=(()=>{const d=unit(sub(SB,SA)),n=[-d[1],d[0],0];return dot(n,SA)>0?n:mul(n,-1)})(),SD=dot(SN,SA);
const snip=(p,t)=>p.split(SN,SD).map(f=>dot(SN,at(f,middle(f.p)))>SD+1e-3?{...f,piece:'off',o:add(f.o,mul(SN,24*t))}:f);
const both=o=>Paper.join(puff(CA,1).shift([0,0,o+.1]),puff(CB,1,1).spin([0,0,0],[0,1,0],180).shift([0,0,-.1]));
const upright=p=>p.spin([0,0,0],[1,0,0],90);
const reach=g=>{const s=Math.abs(Math.sin(rad(g))),c=Math.cos(rad(g));return Math.min(92,s>1e-6?CX/s:1e3,c>1e-6?CA/c:c<-1e-6?(MID-CA)/-c:1e3)-3};
export default {
  pieces:[[starLine(CA),outB]],both:c=>['half','down','up','narrow','snip','open'].includes(c.step),
  check(){const z=puff(CA,1).faces.flatMap(f=>f.p.slice(1).map(q=>Math.abs(at(f,q)[2]))),{lo,hi}=both(0).box(),w=folded(flatA(),4).faces.flatMap(f=>f.p.map(q=>at(f,q))),off=Math.max(...w.map(q=>dot(SN,q)-SD));
    return [[`솟게 한 별의 테두리가 한 평면에서 벗어난 거리 ${Math.max(...z).toFixed(3)}mm`,'',Math.max(...z)<.01],[`부채꼴로 접었을 때 자르는 선 밖으로 나온 거리 ${off.toFixed(3)}mm`,'',off<.01],[`완성한 별의 너비 ${(2*RF*Math.sin(rad(72))).toFixed(0)}mm, 두께 ${(hi[2]-lo[2]).toFixed(0)}mm`,'',2*HT*RF>30]]},
  sheets:1,tools:['scissors','glue'],level:2,
  art(a){
    a.label(9,12,'_title',{size:6,bold:1,anchor:'start'});a.label(9,20,'_caption',{size:2.8,anchor:'start'});a.ruler(151,11);
    const PAL=[[CA,[['#ffc93c','#f2a51f'],['#fff3cf','#ffe08a'],['#e4402c','#b52d1c'],['#ffc93c','#f2a51f']],'#e4402c'],[CB,[['#2a7fc9','#1c5c9c'],['#e3f3fd','#b5dcf3'],['#7b5bb8','#5b4091'],['#8cd3f2','#5fb4dd']],'#fff']];
    for(const [cy,rows,bead] of PAL){
      if(cy===CA&&!a.blank)a.p(poly(starLine(cy,1.03)),rows[0][0]);
      [1,.7,.62,.3].forEach((k,n)=>{for(let j=0;j<10;j++)a.p(poly([[CX,cy],ray(36*j,(j%2?Q:R)*k,cy),ray(36*j+36,(j%2?R:Q)*k,cy)]),rows[n][j%2])});
      for(let i=0;i<5;i++){a.p(circle(...ray(72*i,R*.79,cy),2.5),bead);for(const s of [-1,1])a.p(circle(...ray(72*i+s*11,R*.36,cy),2),rows[1][0])}
    }
    for(let i=0;i<5;i++)a.tab(tab(i));
    a.cut(`M0 ${MID}H210`).cut(poly(starLine(CA))).cut(poly(outB));
    for(let j=0;j<10;j++){const g=36*j;a[j%2?'valley':'mountain'](CX,CA,...ray(g,Math.min(reach(g),j%2?66:92),CA));a[j%2?'valley':'mountain'](CX,CB,...corner(j,CB))}
    for(let i=0;i<5;i++){const t=tab(i);a.mountain(...t[0],...t[1])}
    a.dot(...ray(180,57,CA),1,'#e4402c').dot(...ray(72,83,CA),2,'#e4402c').dot(...ray(144,79,CA),3,'#e4402c').dot(...ray(-36,57,CA),4,'#e4402c');
    a.label(9,128,'front',{size:3.4,anchor:'start',lh:1.4});a.label(9,164,'back',{size:3.4,anchor:'start',lh:1.4});
  },
  steps:()=>new Steps(null)
    .step({id:'cut',t:1,view:{az:-18,el:52},pose:(p,t)=>Paper.join(Paper.sheet({waste:true,piece:'w',poly:[[0,MID],[210,MID],[210,297],[0,297]]}).map(f=>({...f,holes:[outB]})),Paper.sheet({poly:RA,piece:'a'}).shift([0,16*t,4]),puff(CB,0).shift([0,MID-CB,4+18*t])),props:()=>[{type:'scissors',pos:[-88,4,8],rot:[0,0,-90],scale:1}],after:sheetA})
    .step({id:'half',t:.6,view:{az:-22,el:42},pose:(p,t)=>FOLDS[0](p,t),after:p=>FOLDS[0](p,1),track:[[4,CA]]})
    .step({id:'down',t:.6,view:{az:-22,el:46},pose:(p,t)=>FOLDS[1](p,t),track:[[CX+58,4]]})
    .step({id:'up',t:.6,view:{az:-22,el:46},pose:(p,t)=>FOLDS[2](p,t),track:[[CX+26,MID-3]]})
    .step({id:'narrow',t:.6,view:{az:-22,el:46},pose:(p,t)=>FOLDS[3](p,t),track:[[CX+88,CA-6]]})
    .step({id:'snip',t:.7,view:{az:-14,el:56},pose:snip,after:p=>snip(p,0).only(f=>f.piece==='a'),props:()=>{const d=unit(sub(SB,SA)),g=deg(Math.atan2(d[1],d[0]))-90,c=sub(SA,mul(d,14));return [{type:'scissors',pos:[c[0],c[1],2],rot:[0,0,g],scale:.9}]}})
    .step({id:'open',t:.72,view:{az:-20,el:48},pose:(p,t)=>folded(flatA(),4*(1-t))})
    .step({id:'shape',t:1,view:{az:-24,el:34},pose:(p,t)=>puff(CA,t,0,true)})
    .step({id:'back',t:.8,view:{az:-24,el:30},pose:(p,t)=>puff(CB,phase(t,0,.6),phase(t,.35,1),true)})
    .step({id:'join',t:.35,view:{az:-24,el:16},pose:(p,t)=>both(46*(1-t)),arrows:()=>[[[0,-58,62],[0,-58,46],[0,-58,28]]]})
    .step({id:'done',t:1,view:{az:-30,el:14,air:true},pose:()=>upright(both(0))})
};
