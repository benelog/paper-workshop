// 딱지: 띠 두 개를 십자로 놓고 네 끝을 차례로 끼운다. 띠의 너비 99mm는 A4 길이의 3분의 1이다
import {Paper,Steps,at,middle,H} from '../../lib/paper.js';
import {rect,poly,star,circle} from '../../lib/art.js';
const B=49.5,E=148.5;
const margins=(p,t)=>p.folds([[[99,1],[99,-1]],[[-99,-1],[-99,1]]],180*t);
const half=(p,t)=>p.fold([0,-1],[0,1],180*t);
const ends=(p,t,pick)=>p.folds([[[-B,B],[B,E]],[[B,-B],[-B,-E]]],180*t,{pick});
const strip=(sheet)=>half(margins(Paper.sheet({down:true,sheet,piece:'s'+sheet}),1),1).shift([-B,0,0]).cool();
const red=ends(strip(0),1).cool(),blue=ends(strip(1),1).cool();
const lay=(t)=>Paper.join(blue.rest(),red.spin([0,0,0],[0,0,1],-90).rest(3.2+70*(1-t)));
const FLAP={R:[[B,1],[B,-1],'s0'],D:[[1,-B],[-1,-B],'s1'],L:[[-B,-1],[-B,1],'s0'],T:[[-1,B],[1,B],'s1']};
const flap=(p,k,t)=>{const [P,Q,s]=FLAP[k];return p.fold(P,Q,180*t,f=>f.piece===s,{flap:k})};
/** 네 끝이 서로 물린 마지막 모습. 각 끝은 자기 쪽 4분의 1만 위에 보인다 */
const woven=p=>{const q=p.split([1,1,0],0,f=>f.flap).split([1,-1,0],0,f=>f.flap),c=f=>at(f,middle(f.p)),lo={},base=Math.max(...q.faces.filter(f=>!f.flap).map(f=>c(f)[2]))+H;
  for(const f of q.faces)if(f.flap)lo[f.flap]=Math.min(lo[f.flap]??1e9,c(f)[2]);
  return q.map(f=>{const [x,y,z]=c(f),own=Math.abs(x)>Math.abs(y)?(x>0?'R':'L'):(y>0?'T':'D');return {...f,o:[f.o[0],f.o[1],f.o[2]-lo[f.flap]+base+(own===f.flap?2.2:0)]}},f=>f.flap)};
export default {
  sheets:2,tools:[],level:1,through:true,loose:{all:10.5,tuck:15,done:15},
  art(a,s){
    const [c,d,e]=s?['#2a7fc9','#ffc93c','#9fd0f2']:['#e4402c','#ffe9a8','#f7a392'];
    a.p(rect(0,0,210,297),e);
    a.p(rect(105,0,99,297),d);
    for(let i=0;i<11;i++)for(let j=0;j<4;j++)a.p(circle(118+j*24.5,14+i*27,6),c);
    // 끝의 두 칸: 접는 선에서부터 띠를 그려, 완성하면 네모가 겹겹이 나온다
    for(const [y0,k] of [[99,-1],[198,1]])for(let i=0;i<5;i++)a.p(rect(6,k<0?y0-10*(i+1)-(i===4?49:0):y0+10*i,99,i===4?59:10),[c,'#fff',c,d,c][i]);
    a.p(rect(6,99,99,99),c);a.p(circle(55.5,148.5,45),'#fff');a.p(circle(55.5,148.5,40),d);
    a.p(star(55.5,151,34,16),c);a.eye(47,146,5,[.4,0]).eye(64,146,5,[-.4,0]);a.s('M48 157q7.5 7 15 0');
    a.label(154.5,7,'side',{size:3.6,bold:1,halo:1});a.ruler(129.5,283);a.label(154.5,293.8,'_caption',{size:2.6,halo:1});
    a.mountain(6,0,6,297).mountain(204,0,204,297).mountain(105,0,105,297);
    a.mountain(6,99,105,99).valley(105,99,204,99).mountain(6,198,105,198).valley(105,198,204,198);
    // 끝의 대각선. 두 겹을 함께 접으므로 가운데 선을 기준으로 대칭이다
    a.mountain(6,0,105,99).valley(204,0,105,99).mountain(105,297,6,198).valley(105,297,204,198);
  },
  steps:()=>new Steps(Paper.sheet({down:true,piece:'s0'}))
    .step({id:'margins',t:.6,view:{az:-22,el:45},pose:margins,track:[[0,150,'s0'],[210,150,'s0']]})
    .step({id:'half',t:.6,view:{az:-22,el:38},pose:half,track:[[195,160,'s0']]})
    .step({id:'ends',t:.62,view:{az:-20,el:50},pose:(p,t)=>ends(p.shift([-B,0,0]),t),track:[[103,2,'s0'],[8,295,'s0']]})
    .step({id:'cross',t:.45,view:{az:-28,el:40},pose:(p,t)=>lay(t),arrows:()=>[[[0,0,64],[0,0,12]]]})
    .step({id:'first',t:.6,view:{az:-28,el:42},pose:(p,t)=>flap(p,'R',t),track:[[8,2,'s0']]})
    .step({id:'next',t:.8,view:{az:-28,el:46},pose:(p,t)=>t<=.5?flap(p,'D',t*2):flap(flap(p,'D',1),'L',t*2-1),track:[[103,295,'s1'],[103,295,'s0']]})
    .step({id:'tuck',t:.72,view:{az:-28,el:46},pose:(p,t)=>flap(p,'T',t),after:p=>woven(flap(p,'T',1)),track:[[8,2,'s1']]})
    .step({id:'done',t:1,view:{az:-28,el:44},pose:p=>p})
};
