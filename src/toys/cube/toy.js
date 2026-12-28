// 무한 큐브: 상자 여덟 개를 종이띠 경첩으로 고리처럼 이어, 끝없이 접고 펴는 큐브
import {Paper,Net,Steps,turning,unit,cross,sub,mul,add,rad} from '../../lib/paper.js';
import {rect,circle,poly,star} from '../../lib/art.js';
const S=27,H=S/2,TB=7,SW=25,SL=52,Y0=48,GY=S*4+TB+3; // S: 상자 한 변, SW·SL: 경첩 띠의 너비와 길이
const CX=[34,118],X0=i=>CX[i%2],Y=i=>Y0+(i%4>>1)*GY; // 한 쪽에 네 개: 세로로 이어진 네 면의 왼쪽 위
const BX=175.5,BY=k=>Y0+k*(SL+4);
/** 상자의 전개도. 뿌리는 윗면(+z), n은 뒤(+y), s는 앞(-y), b는 바닥, w와 e는 왼쪽과 오른쪽 */
const net=i=>{const x=X0(i),y=Y(i),q=(a,b)=>[[x+a*S,y+b*S],[x+(a+1)*S,y+b*S],[x+(a+1)*S,y+(b+1)*S],[x+a*S,y+(b+1)*S]],h=b=>[[x,y+b*S],[x+S,y+b*S]],v=(a,b)=>[[x+a*S,y+b*S],[x+a*S,y+(b+1)*S]];
  const f={t:{p:q(0,1)},n:{p:q(0,0),on:'t',edge:h(1)},s:{p:q(0,2),on:'t',edge:h(2)},b:{p:q(0,3),on:'s',edge:h(3)},w:{p:q(-1,1),on:'t',edge:v(0,1)},e:{p:q(1,1),on:'t',edge:v(1,1)}};
  for(const [k,r] of [['n',0],['s',2],['b',3]])for(const [d,a] of [[-1,0],[1,1]]){const [P,Q]=v(a,r);f['g'+k+a]={p:[P,Q,[Q[0]+d*TB,Q[1]-3],[P[0]+d*TB,P[1]+3]],on:k,edge:[P,Q],set:{tab:1}}}
  const [P,Q]=h(4);f.gb={p:[P,Q,[Q[0]-3,Q[1]+TB],[P[0]+3,P[1]+TB]],on:'b',edge:[P,Q],set:{tab:1}};return new Net('t',f,{sheet:i>>2,piece:'c'+i})};
const nets=Array.from({length:8},(_,i)=>net(i));
const box=(i,t,hot)=>nets[i].at(Object.fromEntries(Object.keys(nets[i].faces).map(k=>[k,90*t])),hot).shift([-X0(i)-H,Y(i)+S*1.5,H]);
/** 완성한 상자. 가운데가 원점이고 풀칠 칸은 안에 숨어 있으므로 뺀다 */
const solid=i=>box(i,1).only(f=>!f.tab);
const outline=i=>{const f=nets[i].faces,o=[],x=X0(i),y=Y(i);const L=[],R=[];
  for(const [k,r] of [['n',0],['t',1],['s',2],['b',3]]){if(k==='t'){L.push([x,y+S],[x-S,y+S],[x-S,y+2*S],[x,y+2*S]);R.push([x+S,y+S],[x+2*S,y+S],[x+2*S,y+2*S],[x+S,y+2*S])}else{const l=f['g'+k+0].p,m=f['g'+k+1].p;L.push(l[0],l[3],l[2],l[1]);R.push(m[0],m[3],m[2],m[1])}}
  return [...R,f.gb.p[2],f.gb.p[3],...L.reverse()]};
// 놓는 자리: 위에서 볼 때 윗줄이 1~4, 아랫줄이 5~8이다. 칸은 [열, 줄]
const col=i=>i%4,back=i=>i<4,at0=i=>[(col(i)-1.5)*S,back(i)?H:-H,0],G=.15,Z=H+2*G; // Z: 윗면 경첩의 축. 접은 띠가 들어갈 틈을 둔다
/** 경첩 띠의 반쪽 두 개. c: 접는 선의 가운데, d: 띠의 방향, n: 띠가 보는 쪽, own: 붙는 상자 둘 */
const strip=(j,c,d,n,own)=>own.map((o,k)=>{const y=BY(j%4),mid=y+SL/2,v=d,u=cross(n,v),p=[[BX,y],[BX+SW,y],[BX+SW,mid],[BX,mid]].map(([a,b])=>k?[a,b+SL/2]:[a,b]);return {p,sheet:j>>2,piece:'s'+j,own:o,hot:[],u,v,o:sub(c,add(mul(u,BX+SW/2),mul(v,mid)))}});
const STR=[...[4,0].map((r,k)=>[[0,r?-H:H,H+G],[1,0,0],[0,0,1],[r+1,r+2]]),...[0,3].map(c=>[[(c-1.5)*S,0,H+G],[0,-1,0],[0,0,1],[c,c+4]]),
  ...[[4,5,-S],[6,7,S]].map(([a,b,x])=>[[x,-S-G,0],[1,0,0],[0,-1,0],[a,b]]),...[[1,0,-S],[3,2,S]].map(([a,b,x])=>[[x,S+G,0],[-1,0,0],[0,1,0],[a,b]])].map((s,j)=>strip(j,...s));
/** 상자 여덟 개와 띠 n개를 두 줄로 놓은 모습. up은 띠가 떨어져 있는 거리 */
const slab=(n=8,up=()=>0)=>Paper.join(...nets.map((_,i)=>solid(i).shift(at0(i)).tag({own:i})),new Paper(STR.slice(0,n).flatMap((l,j)=>l.map(f=>{const w=cross(f.v,f.u);return {...f,o:add(f.o,mul(w,up(j)))}}))));
const ALL=slab();
// 세 가지 접기. 모두 경첩 두 쌍이나 네 개가 한 줄에 놓일 때 돈다
const book=(p,a)=>p.spin([0,0,Z],[0,1,0],-a,f=>col(f.own)>1);
const bar=(p,a)=>p.spin([0,0,Z],[1,0,0],a,f=>back(f.own));
const ends=(p,a)=>p.spin([-S,-S-2*G,0],[0,0,1],a,f=>col(f.own)===0).spin([S,-S-2*G,0],[0,0,1],-a,f=>col(f.own)===3);
const lid=(p,a)=>p.spin([0,-2*S-4*G,Z],[1,0,0],a,f=>back(f.own));
const BARS=bar(ALL,180),NEXT=ends(BARS,180);
const cuts=[0,1].map(s=>[...[0,1,2,3].map(i=>outline(i+s*4)),...[0,1,2,3].map(k=>[[BX,BY(k)],[BX+SW,BY(k)],[BX+SW,BY(k)+SL],[BX,BY(k)+SL]])]);
const RED='#e4402c',BLUE='#2a7fc9',SUN='#ffc93c',LEAF='#57a83a';
export default {
  pieces:cuts,loose:{all:1.5},
  check(){ // 움직이는 동안 상자끼리 파고들지 않는지 상자의 모서리로 확인한다
    const inner=p=>{let bad=0;const by=Array.from({length:8},(_,i)=>p.faces.filter(f=>f.own===i&&/^c/.test(f.piece))),mid=by.map(l=>mul(l.flatMap(f=>f.p.map(q=>[0,1,2].map(k=>f.o[k]+q[0]*f.u[k]+q[1]*f.v[k]))).reduce(add,[0,0,0]),1/24)),ax=by.map(l=>{const t=l.find(f=>f.name==='t');return [t.u,t.v,cross(t.v,t.u)]});
      for(let i=0;i<8;i++)for(const x of [-.98,0,.98])for(const y of [-.98,0,.98])for(const z of [-.98,0,.98]){const q=add(mid[i],[0,1,2].reduce((s,k)=>add(s,mul(ax[i][k],[x,y,z][k]*H)),[0,0,0]));for(let j=0;j<8;j++)if(j!==i&&ax[j].every(a=>Math.abs(sub(q,mid[j]).reduce((s,v,k)=>s+v*a[k],0))<H*.97))bad++}return bad};
    const n=[0,20,45,90,135,160,180].reduce((s,a)=>s+inner(book(ALL,a))+inner(bar(ALL,a))+inner(ends(BARS,a))+inner(lid(NEXT,a)),0);
    const z=[book(ALL,180),NEXT].map(p=>{const {lo,hi}=p.box();return sub(hi,lo).map(v=>v.toFixed(1)).join('×')});
    return [[`네 가지 움직임에서 상자끼리 겹친 점 ${n}개`,'',n===0],[`접은 큐브의 크기 ${z.join(', ')}mm`,'',true]]},
  sheets:2,tools:['scissors','glue'],level:3,
  art(a,s){
    a.label(12,16,'_title'+(s?'2':''),{size:6,bold:1,anchor:'start'});a.label(12,24,'_caption',{size:2.8,anchor:'start'});a.ruler(12,31);
    // 놓는 순서
    a.label(112,16,'order',{size:3.2,anchor:'middle'});for(let i=0;i<8;i++){const x=90+col(i)*11,y=20+(i>>2)*11;a.p(rect(x,y,11,11),(i>>2)===s?'#d8eecb':'#fff',{stroke:'#26323d',w:.3});a.label(x+5.5,y+5.5,{t:i+1},{size:4.4,bold:1})}
    for(let k=0;k<4;k++){const i=k+s*4,f=nets[i].faces,mid=n=>[(f[n].p[0][0]+f[n].p[2][0])/2,(f[n].p[0][1]+f[n].p[2][1])/2],odd=col(i)%2;
      // 바깥에 함께 보이는 면끼리 같은 색을 쓴다: 처음 큐브는 빨강, 다음 큐브는 파랑
      for(const [n,c] of [['t',LEAF],['b',SUN],['n',back(i)?RED:BLUE],['s',back(i)?BLUE:RED],['w',odd?BLUE:RED],['e',odd?RED:BLUE]]){const [x,y]=mid(n);a.p(poly(f[n].p),c);
        if(c===RED)a.p(circle(x,y,8),'#ffe9a8').p(circle(x,y,4),RED);if(c===BLUE)a.p(star(x,y+.6,9),'#fff');if(n==='t')a.p(circle(x,y,8.5),'#fff').label(x,y,{t:i+1},{size:10,bold:1});
        if(n==='b'){a.p(circle(x,y,11),'#fff3cf').eye(x-4,y-2,2.8).eye(x+4,y-2,2.8).s(`M${x-4.5} ${y+4}q4.5 4 9 0`)}}
      for(const [n,g] of Object.entries(f))if(g.set?.tab)a.tab(g.p,n==='gb'?['tab',0,2.6]:undefined);
      a.cut(poly(outline(i)));for(const g of Object.values(f))if(g.edge)a.mountain(...g.edge[0],...g.edge[1])}
    for(let k=0;k<4;k++){const j=k+s*4,y=BY(k),c=j<4?LEAF:RED;a.p(rect(BX,y,SW,SL),c);for(const q of [y+SL/4,y+SL*3/4])j<4?a.p(circle(BX+SW/2,q,7),'#d8eecb').p(circle(BX+SW/2,q,3),LEAF):a.p(circle(BX+SW/2,q,8),'#ffe9a8').p(circle(BX+SW/2,q,4),RED);
      a.cut(rect(BX,y,SW,SL)).valley(BX,y+SL/2,BX+SW,y+SL/2)}
    a.label(BX+SW/2,BY(4)+2,s?'side':'topStrip',{size:3});a.label(105,286,'both',{size:3.4});
  },
  steps:()=>new Steps(null)
    .step({id:'cut',t:1,view:{az:-18,el:52},pose:(p,t)=>Paper.join(Paper.sheet({waste:true,piece:'w'}).map(f=>({...f,holes:cuts[0]})),...[0,1,2,3].map(i=>box(i,0).shift([X0(i)+H-105,148.5-Y(i)-S*1.5,4+20*t-H])),...[0,1,2,3].map(k=>Paper.sheet({poly:cuts[0][4+k],piece:'s'+k}).shift([0,0,4+20*t]))),props:()=>[{type:'scissors',pos:[0,-96,30],rot:[0,0,0],scale:1.1}]})
    .step({id:'box',t:.6,view:{az:-32,el:30},pose:(p,t)=>box(0,t,true).spin([0,0,0],[1,0,0],180),after:()=>solid(0).spin([0,0,0],[1,0,0],180),track:[[X0(0)+H,Y(0)+S*4-1,'c0'],[X0(0)+H,Y(0)+1,'c0']]})
    .step({id:'line',t:1,view:{az:-20,el:46},pose:()=>slab(0)})
    .step({id:'top',t:.35,view:{az:-24,el:40},pose:(p,t)=>slab(4,()=>40*(1-t)),after:()=>slab(4),arrows:()=>[[0,-H],[-S*1.5,0],[S*1.5,0]].map(([x,y])=>[36,24,13].map(z=>[x,y,H+z-8]))})
    .step({id:'side',t:.35,view:{az:-24,el:34},pose:(p,t)=>slab(8,j=>j<4?0:34*(1-t)),after:()=>ALL,arrows:()=>[-S,S].map(x=>[30,20,9].map(d=>[x,-S-d,0]))})
    .step({id:'book',t:.42,view:{az:-26,el:26},pose:(p,t)=>book(ALL,180*t),after:()=>book(ALL,180),arrows:()=>[[[S*1.6,-S-2,H+8],[S*1.15,-S-2,S*2],[S*.2,-S-2,S*2.7]]]})
    .step({id:'bar',t:.42,view:{az:-36,el:26},pose:(p,t)=>bar(ALL,180*t),after:()=>BARS,arrows:()=>[[[-S*2-3,S*1.6,H+8],[-S*2-3,S*1.15,S*2],[-S*2-3,S*.2,S*2.7]]]})
    .step({id:'ends',t:.4,view:{az:-20,el:44},pose:(p,t)=>ends(BARS,180*t),after:()=>NEXT,arrows:()=>[-1,1].map(k=>[[k*S*1.7,-S*.4,S*1.6],[k*S*1.9,-S*1.5,S*1.6],[k*S*1.1,-S*2,S*1.6]])})
    .step({id:'done',t:1,view:{az:28,el:30},pose:(p,t)=>lid(NEXT,52*t).rest()})
};
