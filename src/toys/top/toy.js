// 뱅글뱅글 팽이: 두 겹 원판에, 종이를 비스듬히 잘라 끝이 뾰족하게 만 축을 끼운다
import {Paper,Net,Steps,at,middle,deg,rad,add,mul} from '../../lib/paper.js';
import {rect,circle,poly} from '../../lib/art.js';
const TAU=2*Math.PI,R=43,BX=12,BY=34,CX=BX+45,C1=BY+45,C2=C1+90,HOLE=3; // 원판: 90mm 네모 두 칸을 접어 붙인다
const AX=112,AY=34,AL=187,AW=62,TIP=18,HZ=22; // 축: 너비 62, 길이 187. TIP: 뾰족한 끝의 길이, HZ: 원판의 높이
const R0=.9,R1=2.8,R2=3.9; // 축의 가운데 구멍, 축, 고리까지 감은 반지름. 종이 두께 0.11mm로 계산한다
const ring=(x,y,r,n=48)=>Array.from({length:n},(_,i)=>[x+r*Math.cos(TAU*i/n),y+r*Math.sin(TAU*i/n)]);
/** 한쪽 끝부터 마는 띠. 바깥쪽 끝이 뿌리이고, 안쪽 끝부터의 거리로 반지름을 정한다 */
const coil=(piece,x0,edge,y0,len,n,rIn,rOut)=>{const w=len/n,f={};for(let i=0;i<n;i++){const y=y0+w*i;f['s'+i]={p:[[x0,y],[edge(y),y],[edge(y+w),y+w],[x0,y+w]],on:'s'+(i-1),edge:[[x0,y],[Math.min(edge(y),edge(y+w)),y]]}}
  const net=new Net('s0',f,{sheet:0,piece,soft:true}),r=s=>Math.sqrt(rIn*rIn+(rOut*rOut-rIn*rIn)*s/len);
  return k=>{const j0=Math.round((n-1)*(1-k)),a={};for(let i=1;i<n;i++)if(i>j0)a['s'+i]=deg(w/r((n-i)*w));return net.at(a)}};
const edgeA=y=>AX+AW-TIP*(1-(y-AY)/AL),axleRoll=coil('axle',AX,edgeA,AY,AL,120,R0,R1);
const KX=[180,192],KW=8,rings=KX.map((x,i)=>coil('ring'+i,x,()=>x+KW,AY,AL,72,R1+.1,R2));
/** 감긴 부분의 가운데를 z축에 세운다. 도안의 오른쪽이 아래로 간다 */
const stand=(p,m)=>{const q=p.spin([0,0,0],[0,1,0],90),l=q.faces.slice(-m).map(f=>at(f,middle(f.p))),c=[0,1].map(i=>{const v=l.map(q=>q[i]);return (Math.max(...v)+Math.min(...v))/2});return q.shift([-c[0],-c[1],0])};
const axle=()=>stand(axleRoll(1),40).shift([0,0,AX+AW]);
const wrap=(i,k)=>stand(rings[i](k),24).shift([0,0,KX[i]+KW+(i?HZ-KW-.5:HZ+.5)]);
const half=(k,holes)=>({p:ring(CX,k?C2:C1,R),holes:holes?[ring(CX,k?C2:C1,HOLE,16)]:undefined,sheet:0,piece:'d'+k,hot:[],u:[1,0,0],v:[0,k?1:-1,0],o:[-CX,k?-C2:C1,k?-.2:.2]});
const disc=(holes=true)=>new Paper([half(0,holes),half(1,holes)]);
const block=new Net('a',{a:{p:[[BX,BY],[BX+90,BY],[BX+90,BY+90],[BX,BY+90]]},b:{p:[[BX,BY+90],[BX+90,BY+90],[BX+90,BY+180],[BX,BY+180]],on:'a',edge:[[BX,BY+90],[BX+90,BY+90]]}},{sheet:0,piece:'d'});
const outA=[[AX,AY],[edgeA(AY),AY],[AX+AW,AY+AL],[AX,AY+AL]],outR=KX.map(x=>[[x,AY],[x+KW,AY],[x+KW,AY+AL],[x,AY+AL]]),outD=[[BX,BY],[BX+90,BY],[BX+90,BY+180],[BX,BY+180]],cuts=[outD,outA,...outR];
const full=()=>Paper.join(disc().shift([0,0,HZ]),axle(),wrap(0,1),wrap(1,1));
export default {
  also:['pencil'],pieces:[cuts],loose:{all:2},
  check(){const g=80*1e-6,disk=2*Math.PI*R*R*g,ax=(AW-TIP/2)*AL*g,rg=2*KW*AL*g,low=TIP*.75,z=(disk*HZ+ax*(AW/2+3)+rg*HZ)/(disk+ax+rg),I=disk*R*R/2,It=disk*(R*R/4+(HZ-z)**2)+ax*(AW*AW/12+(AW/2-z)**2);
    const {lo,hi}=axle().box();return [[`무게중심의 높이 ${z.toFixed(1)}mm, 원판 반지름 ${R}mm`,'',z<R*.75],[`축 둘레의 회전 관성이 옆으로 넘어지는 쪽의 ${(I/It).toFixed(2)}배(기울기의 중심 기준)`,'',I/It>.8],[`축의 지름 ${(hi[0]-lo[0]).toFixed(1)}mm, 끝의 높이 ${lo[2].toFixed(2)}mm`,'',Math.abs(lo[2])<.6]]},
  sheets:1,tools:['scissors','glue'],level:2,
  art(a){
    a.label(12,16,'_title',{size:6,bold:1,anchor:'start'});a.label(12,24,'_caption',{size:2.8,anchor:'start'});a.ruler(112,20);
    const wedge=(cx,cy,r,q,i,n)=>{const [s,e]=[i,i+1].map(k=>TAU*k/n);return `M${cx+q*Math.cos(s)} ${cy+q*Math.sin(s)}L${cx+r*Math.cos(s)} ${cy+r*Math.sin(s)}A${r} ${r} 0 0 1 ${cx+r*Math.cos(e)} ${cy+r*Math.sin(e)}L${cx+q*Math.cos(e)} ${cy+q*Math.sin(e)}A${q} ${q} 0 0 0 ${cx+q*Math.cos(s)} ${cy+q*Math.sin(s)}Z`};
    a.p(rect(BX,BY,90,180),'#f0f3f5');
    // 앞면: 돌리면 두 색이 섞여 보이는 고리 세 개
    for(const [r,q,n,c] of [[R,30,16,['#ffe11a','#1f8fe0']],[30,17,12,['#e4402c','#ffe11a']],[17,5,8,['#1f8fe0','#e4402c']]])for(let i=0;i<n;i++)a.p(wedge(CX,C1,r,q,i,n),c[i%2]);
    a.p(circle(CX,C1,5),'#fff');
    // 뒷면: 돌리면 커지거나 작아지는 소용돌이
    a.p(circle(CX,C2,R),'#fff');for(const k of [0,1,2]){const w=(d,o)=>Array.from({length:49},(_,i)=>{const t=i/48,g=TAU*(k/3+t*1.1)+o,r=5+(R-5)*t;return [CX+r*Math.cos(g),C2+r*Math.sin(g)]});const g0=TAU*(k/3+1.1),rim=Array.from({length:12},(_,i)=>{const g=g0+TAU/6*(i+1)/13;return [CX+R*Math.cos(g),C2+R*Math.sin(g)]});a.p(poly([...w(0,0),...rim,...w(0,TAU/6).reverse()]),['#e4402c','#57a83a','#7b5bb8'][k])}
    a.p(circle(CX,C2,5),'#fff');
    a.group(b=>{b.p(rect(AX,AY,AW,AL),'#ffc93c');for(let i=0;i<4;i++)b.p(rect(AX+4+i*11,AY,5.5,AL),'#e4402c')},{clip:poly(outA)});
    KX.forEach((x,i)=>{a.p(rect(x,AY,KW,AL),i?'#1f8fe0':'#57a83a');a.label(x+KW/2,AY+AL/2,'ring',{size:3.2,rot:90,halo:1});a.cut(poly(outR[i]))});
    a.cut(poly(outA)).cut(rect(BX,BY,90,180)).mountain(BX,BY+90,BX+90,BY+90);for(const c of [C1,C2]){a.line(circle(CX,c,R),'cut');a.s(`M${CX-4} ${c}h8M${CX} ${c-4}v8`,'#26323d',.3)}
    a.label(AX+22,AY+6,'back',{size:2.8,halo:1});a.label(AX+30,AY+AL-6,'inner',{size:3.2,halo:1});a.label(CX,BY+186,'pDisc',{size:3.4});a.label(150,AY+AL+6,'pAxle',{size:3.4});
  },
  steps:()=>new Steps(null)
    .step({id:'cut',t:1,view:{az:-18,el:52},pose:(p,t)=>Paper.join(Paper.sheet({waste:true,piece:'w'}).map(f=>({...f,holes:cuts})),...[outD,outA,...outR].map((q,i)=>Paper.sheet({poly:q,piece:['d','axle','ring0','ring1'][i]}).shift([0,0,4+16*t]))),props:()=>[{type:'scissors',pos:[4,-104,26],rot:[0,0,0],scale:1.1}]})
    .step({id:'disc',t:.62,view:{az:-28,el:34},pose:(p,t)=>block.at({b:179.4*t},true).shift([-CX,C1,0]),after:()=>block.at({b:180}).shift([-CX,C1,0]).cool(),track:[[CX,BY+178,'d']]})
    .step({id:'hole',t:1,view:{az:-28,el:38},pose:()=>disc(),props:()=>[{type:'pencil',pos:[0,0,62],rot:[90,0,0],scale:.8}]})
    .step({id:'axle',t:.6,view:{az:-34,el:36},pose:(p,t)=>axleRoll(t*.98).shift([-AX-AW/2,AY+AL/2,0]).spin([0,0,0],[0,1,0],180),arrows:()=>[[[0,-74,16],[0,-52,24],[0,-22,14]]]})
    .step({id:'join',t:.4,view:{az:-26,el:26},pose:(p,t)=>Paper.join(disc().shift([0,0,HZ]),axle().shift([0,0,58*(1-t)])),after:()=>Paper.join(disc().shift([0,0,HZ]),axle()),arrows:()=>[[[16,-6,84],[16,-6,66],[16,-6,44]]]})
    .step({id:'ring',t:.62,view:{az:-26,el:14},pose:(p,t)=>Paper.join(disc().shift([0,0,HZ]),axle(),wrap(0,.35+.65*t),wrap(1,.35+.65*t)),after:full})
    .step({id:'done',t:1,view:{az:-28,el:20},pose:()=>full().spin([0,0,0],[1,0,0],-7).rest(),arrows:()=>[Array.from({length:18},(_,i)=>{const a=rad(330-i*13);return [15*Math.cos(a),8+15*Math.sin(a),56]})]})
};
