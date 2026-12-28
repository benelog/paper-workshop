// 빙글빙글 헬리콥터: 떨어지면서 도는 날개. 한 장에 세 대
import {Paper,Steps} from '../../lib/paper.js';
import {rect,circle,poly,heart,star} from '../../lib/art.js';
const W=56,BL=100,HT=210,NK=112,X=i=>15+i*62,Y0=44; // BL: 날개 길이, NK: 옆을 자르는 높이
const outline=i=>{const x=X(i),y=Y0;return [[x,y],[x+W,y],[x+W,y+HT],[x,y+HT]]};
const T=W/3;
const C=[X(1)+W/2,Y0+BL];
/** 세 부분을 이어 붙인 채로 둔다: 날개 둘, 몸통. 가위로 자른 자리는 면이 나뉘어 있다 */
const piece=(i=1)=>{const x=X(i),y=Y0,q=(a,b,c,d,n)=>({poly:[[x+a,y+b],[x+c,y+b],[x+c,y+d],[x+a,y+d]],center:[x+W/2,y+BL],piece:'a',part:n});
  return Paper.join(...[q(0,0,W/2,BL,'L'),q(W/2,0,W,BL,'R'),q(0,BL,W,NK,'N'),q(T,NK,W-T,HT,'M'),q(0,NK,T,HT,'l'),q(W-T,NK,W,HT,'r')].map(Paper.sheet))};
const cutout=(p,t)=>Paper.join(Paper.sheet({waste:true,piece:'w',center:C}).map(f=>({...f,holes:[0,1,2].map(outline)})),...[0,1,2].map(i=>piece(i).tag({piece:'p'+i}).shift([(i-1)*62,0,4+(i===1?34*t:0)])));
const h=W/2-T;
const sides=(p,t)=>p.folds([[[-h,-1],[-h,1],f=>f.part==='l'],[[h,1],[h,-1],f=>f.part==='r']],-180*t,{stack:true});
const foot=(p,t)=>p.fold([1,BL-HT+22],[-1,BL-HT+22],-180*t);
const blades=(p,t)=>p.fold([-1,0],[1,0],88*t,f=>f.part==='L').fold([-1,0],[1,0],-88*t,f=>f.part==='R');
const COL=[['#ffc93c','#26323d','#fff3cf'],['#e4402c','#ffc93c','#f7a392'],['#7b5bb8','#8cd3f2','#d9cdf0']];
export default {
  sheets:1,tools:['scissors'],level:1,
  slit:([x,y])=>y<Y0+BL-.1&&Math.abs(((x-15)%62)-W/2)<.1||Math.abs(y-Y0-NK)<.1&&Math.abs(((x-15)%62)-W/2)>W/2-T,
  art(a){
    a.label(105,16,'_title',{size:6,bold:1});a.label(105,25,'_caption',{size:3});a.ruler(72,33);
    for(let i=0;i<3;i++){const x=X(i),y=Y0,[c,d,e]=COL[i],clip=rect(x,y,W,HT);
      a.group(b=>{b.p(rect(x,y,W,HT),c);
        for(let k=0;k<7;k++)b.p(rect(x,y+6+k*13.6,W,5.5),k%2?e:d);
        b.p(rect(x,y+BL-6,W,HT-BL+6),e);b.p(rect(x+T,y+BL,T,HT-BL),c);
        const m=x+W/2;b.p(circle(m,y+124,8.6),'#ffe3c4').eye(m-3.4,y+123,2.3).eye(m+3.4,y+123,2.3);b.s(`M${m-3} ${y+127.6}q3 2.6 6 0`,'#26323d',.6);
        if(i===0){b.p(rect(m-9,y+142,18,6),d).p(rect(m-9,y+155,18,6),d).p(rect(m-9,y+168,18,6),d)}
        if(i===1)for(const [u,v] of [[-4,146],[4,153],[-4,160],[4,167],[-4,174]])b.p(circle(m+u,y+v,2.6),d);
        if(i===2){b.p(star(m,y+148,6),d).p(star(m,y+162,6),'#ffc93c').p(star(m,y+176,6),d)}},{clip});
      a.cut(clip).cut(`M${x+W/2} ${y}v${BL}`).cut(`M${x} ${y+NK}h${n(T)}M${x+W} ${y+NK}h${n(-T)}`);
      a.mountain(x+T,y+NK,x+T,y+HT).mountain(x+W-T,y+NK,x+W-T,y+HT).mountain(x+T,y+HT-22,x+W-T,y+HT-22).valley(x,y+HT-22,x+T,y+HT-22).valley(x+W-T,y+HT-22,x+W,y+HT-22);
      a.valley(x,y+BL,x+W/2,y+BL).mountain(x+W/2,y+BL,x+W,y+BL)}
  },
  steps:()=>new Steps(piece())
    .step({id:'cut',t:1,view:{az:-20,el:50},pose:cutout,after:p=>p,props:()=>[{type:'scissors',pos:[36,-128,42],rot:[0,0,8],scale:1.1}]})
    .step({id:'slits',t:1,view:{az:-20,el:50},pose:p=>p.shift([0,0,6]),props:()=>[{type:'scissors',pos:[0,118,8],rot:[0,0,180],scale:.8}],after:p=>p,arrows:()=>[[[-46,-12,8],[-36,-12,8],[-22,-12,8]],[[46,-12,8],[36,-12,8],[22,-12,8]]]})
    .step({id:'sides',t:.62,view:{az:-24,el:36},pose:sides,track:[[X(1)+1,Y0+190],[X(1)+W-1,Y0+190]]})
    .step({id:'foot',t:.55,view:{az:-34,el:16},pose:foot,track:[[C[0],Y0+HT-1]]})
    .step({id:'blades',t:.6,view:{az:-50,el:20},pose:(p,t)=>blades(p,t).spin([0,0,0],[1,0,0],90),after:p=>p,track:[[X(1)+14,Y0+1],[X(1)+W-14,Y0+1]]})
    .step({id:'done',t:1,view:{az:-28,el:24,air:true},pose:p=>blades(p,.88).spin([0,0,0],[1,0,0],90),arrows:()=>[Array.from({length:18},(_,i)=>{const a=(340-i*14)*Math.PI/180;return [34*Math.cos(a),34*Math.sin(a),24]})]})
};
function n(x){return +x.toFixed(2)}
