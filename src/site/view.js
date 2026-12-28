// 작품 페이지: 돌려 보는 완성품과 단계별 3D 보기. three.js는 페이지를 다 연 뒤에 불러온다
import {model,stageOn,turntable,calm} from './scene.js';
const $=s=>document.querySelector(s),dlg=$('dialog'),data=JSON.parse($('#data').textContent),cv=dlg.querySelector('canvas'),range=dlg.querySelector('input'),[prev,next]=dlg.querySelectorAll('.ctl button');
// 완성품: 준비되면 그림을 3D로 바꾸고 한 바퀴 돌린다. 3D를 쓸 수 없으면 그림이 그대로 남는다
const top=async()=>{const box=$('.top .shot'),c=box.querySelector('canvas');c.hidden=false;
  try{const t=await turntable(c);await t.show(data.id);box.classList.add('live');if(!calm())t.spin(9,1);
    c.addEventListener('pointerdown',t.stop);c.onkeydown=e=>{const d={ArrowLeft:-15,ArrowRight:15}[e.key];if(d){e.preventDefault();t.turn(d)}}}
  catch(e){c.hidden=true;console.warn(e)}};
document.readyState==='complete'?top():addEventListener('load',top);
let ready,k=0;
const boot=()=>ready??=(async()=>{
  const [{steps,tex},{stage,ctl,sync},{Player}]=await Promise.all([model(data.id),stageOn(cv),import('./lib/player.js')]),box=cv.parentElement;ctl.minZoom=.6;ctl.maxZoom=5;
  const show=new Player(stage,steps,tex,{still:calm,onview:sync,onfold:(i,t)=>{if(i===k){range.min=(steps.list[i].from??0)*100;range.value=t*100}}});
  let busy=0;ctl.addEventListener('start',()=>show.held=true);ctl.addEventListener('change',()=>{busy||=requestAnimationFrame(()=>{busy=0;stage.draw()})});
  const size=()=>{if(!box.clientWidth)return;stage.size(box.clientWidth,box.clientHeight,Math.min(2,devicePixelRatio));show.fit()};
  size();new ResizeObserver(size).observe(box);range.oninput=()=>show.fold(+range.value/100);return show;
})();
const go=async(i,fresh)=>{k=i;const s=data.steps[k];dlg.querySelector('h2').textContent=`${k+1}. ${s.title}`;dlg.querySelector('.txt').textContent=s.text;prev.disabled=!k;next.disabled=k===data.steps.length-1;
  try{const v=await boot();if(k===i&&dlg.open)v.go(i,fresh)}catch(e){console.error(e)}};
prev.onclick=()=>go(k-1);next.onclick=()=>go(k+1);dlg.querySelector('header button').onclick=()=>dlg.close();dlg.onclick=e=>{if(e.target===dlg)dlg.close()};dlg.onclose=()=>ready?.then(v=>v.stop(),()=>{});
document.querySelectorAll('[data-step]').forEach(b=>{b.hidden=false;b.onclick=()=>{dlg.showModal();go(+b.dataset.step,true)}});
