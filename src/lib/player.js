// 만드는 순서를 이어서 보여 준다. 한 단계를 끝까지 접고, 다음 단계의 첫 모습으로 옮긴 다음, 그림에 나온 정도까지 접는다. 뒤로 갈 때는 거꾸로 한다.
import {at,sub,add,mul,lerp,clamp} from './paper.js';import {morph} from './motion.js';
const ease=x=>x<.5?4*x**3:1-(2-2*x)**3/2;
export class Player{
  /** still이면 움직임 없이 바로 바꾼다. onfold는 접은 정도가 바뀔 때, onview는 카메라가 바뀔 때 부른다 */
  constructor(stage,steps,tex,{still=()=>false,onfold=()=>{},onview=()=>{}}={}){Object.assign(this,{stage,steps,tex,still,onfold,onview,gen:0,mark:1,shots:{},lines:{},quiet:{}})}
  start(k){return this.steps.list[k].from??0}
  rest(k){return this.steps.list[k].t??.55}
  tracks(k){return this.lines[k]??=this.steps.tracks(k)}
  props(k,t,m=1){const s=this.steps.list[k];return m>.02&&s.props?s.props(this.steps.before(k),t).map(p=>({...p,scale:(p.scale||1)*m})):[]}
  show(fit=false){const {k,t,mark:m}=this,s=this.steps.list[k];this.stage.show({paper:this.steps.at(k,t),tex:this.tex,tracks:this.tracks(k),mark:m,props:this.props(k,t,m),view:s.view},fit);this.onfold(k,t)}
  /** 단계의 카메라. 접는 동안 종이가 화면을 벗어나지 않게 처음과 끝의 모습도 넣어 맞춘다 */
  shot(k){return this.shots[k]??=(()=>{const s=this.steps,st=this.stage,p=t=>s.at(k,t),{lo,hi}=p(this.rest(k)).box(),view=s.list[k].view;
    st.show({paper:p(this.rest(k)),tex:this.tex,tracks:this.tracks(k),props:this.props(k,this.rest(k)),view},false);
    return st.shot(view,[...st.pts,...[this.start(k),1].flatMap(t=>p(t).faces.flatMap(f=>f.p.map(q=>at(f,q))))],mul(add(lo,hi),.5))})()}
  aim(s){this.stage.aim(s);this.onview()}
  /** 화면의 크기가 바뀌면 카메라를 다시 맞춘다 */
  fit(){this.shots={};if(this.k===undefined)return;const s=this.shot(this.k);if(!this.busy)this.show();this.aim(s);this.stage.draw()}
  /** 막대로 접은 정도를 정한다 */
  fold(t){const moving=this.busy;this.stop();if(moving&&this.k!==this.goal){this.k=this.goal;this.aim(this.shot(this.k))}this.t=t;this.mark=1;this.show();this.stage.draw()}
  stop(){this.gen++;this.busy=false}
  /** 단계 k로 간다. 움직이는 중에 다시 부르면 이어서 간다. fresh이면 그 단계에서 시작한다 */
  go(k,fresh){this.goal=k;
    if(fresh||this.k===undefined||this.still()){this.stop();this.k=k;this.t=this.still()?this.rest(k):this.start(k);this.mark=this.still()?1:0;const s=this.shot(k);this.show();this.aim(s);this.stage.draw()}
    if(!this.busy&&!this.still())return this.run()}
  async run(){const g=this.gen;this.busy=true;
    while(g===this.gen){const k=this.k,d=Math.sign(this.goal-k);
      if(!d){if(this.t===this.rest(k)&&this.mark>=1)break;await this.crease(this.rest(k),true);continue}
      await this.crease(d>0?1:this.start(k));if(g===this.gen)await this.turn(k,k+d)}
    if(g===this.gen)this.busy=false}
  /** 접는 정도를 바꾸어도 모습이 같은 단계. 기다리지 않고 넘어간다 */
  idle(k){return this.quiet[k]??=(()=>{const [a,b]=[this.start(k),1].map(t=>this.steps.at(k,t).faces);return a.length===b.length&&a.every((f,i)=>['o','u','v'].every(q=>Math.hypot(...sub(f[q],b[i][q]))<.01))})()}
  /** 지금 단계를 to까지 접는다. arrive이면 화살표와 도구가 나타나고, 도중에 갈 곳이 바뀌면 멈춘다 */
  crease(to,arrive){const a=this.t,m=this.mark,k=this.k,fast=Math.abs(this.goal-k)>1?.5:1,ms=Math.max(arrive?250:0,this.idle(k)?0:Math.abs(to-a)*1300*fast);
    return ms<20?(this.t=to):this.tween(ms,(x,raw)=>{this.t=raw<1?lerp(a,to,x):to;if(arrive)this.mark=raw<1?Math.max(m,clamp(raw*ms/250)):1;this.show()},()=>arrive&&this.goal!==k)}
  /** a단계에서 이웃한 b단계로 옮긴다 */
  turn(a,b){const s=this.steps,l=Math.min(a,b),v=k=>s.list[k].view||{},A=s.at(l,1),B=s.at(l+1,this.start(l+1)),m=morph(A,B),back=b<a,to=this.shot(b),from=this.stage.where(),m0=this.mark,ta=this.t,z=[A.box().lo[2],B.box().lo[2]],air=[v(l).air?0:1,v(l+1).air?0:1],az=((to.az-from.az)%360+540)%360-180;
    // 카메라를 손으로 돌리면 손에 맡긴다
    this.held=false;
    return this.tween((m.size>2||m(0).gone.faces.length?900:550)*(Math.abs(this.goal-a)>1?.6:1),(x,raw)=>{const q=back?1-x:x,{paper,gone,come}=m(q),k=m0*clamp(1-raw*4);
      if(raw===1){this.k=b;this.t=back?1:this.start(b);this.mark=0;this.show()}
      else{this.stage.show({paper,tex:this.tex,also:[[gone,clamp(1-q*2)],[come,clamp(q*2-1)]],tracks:k>0?this.tracks(a):[],mark:k,props:this.props(a,ta,k),shade:lerp(...air,q),ground:lerp(...z,q)},false);this.onfold(this.goal,back?1:this.start(b))}
      if(!this.held)this.aim({az:from.az+az*x,el:lerp(from.el,to.el,x),h:from.h*(to.h/from.h)**x,at:add(from.at,mul(sub(to.at,from.at),x))})})}
  tween(ms,fn,quit){const g=this.gen;let t0;return new Promise(ok=>{const f=now=>{if(g!==this.gen)return ok();t0??=now;const r=Math.min(1,(now-t0)/ms);fn(ease(r),r);this.stage.draw();r<1&&!quit?.()?requestAnimationFrame(f):ok()};requestAnimationFrame(f)})}
}
