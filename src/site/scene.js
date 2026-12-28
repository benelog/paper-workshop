// three.js와 작품 모델을 처음 쓸 때 불러온다. 작품 페이지와 첫 페이지가 함께 쓴다
const base=new URL('./',import.meta.url).href,script=u=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=no;document.head.append(s)});
let lib;const three=()=>lib??=(async()=>{await script(base+'lib/vendor/three.min.js');await script(base+'lib/vendor/OrbitControls.js');return import('./lib/stage.js')})();
const toys={};
export const model=id=>toys[id]??=(async()=>{const [{default:toy}]=await Promise.all([import(`./toys/${id}/toy.js`),three()]),T=THREE;
  const tex=await Promise.all(Array.from({length:toy.sheets},(_,i)=>new Promise((ok,no)=>new T.TextureLoader().load(`${base}../img/${id}/tex-${i+1}.webp`,t=>{t.encoding=T.sRGBEncoding;t.anisotropy=8;ok(t)},undefined,no))));return {steps:toy.steps(),tex}})();
export const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
export const stageOn=async cv=>{const {Stage}=await three(),stage=new Stage(cv,{shadow:2048,soft:false}),ctl=new THREE.OrbitControls(stage.cam,cv);ctl.enablePan=false;
  const sync=()=>{ctl.target.fromArray(stage.target);ctl.update()};return {stage,ctl,sync}};
/** 완성품을 돌려 보는 화면. 첫 모습은 그림 파일과 같다 */
export const turntable=async cv=>{
  const {stage,ctl,sync}=await stageOn(cv);ctl.enableZoom=false;cv.style.touchAction='pan-y';// 세로로 밀면 페이지가 움직인다
  let scene,shot,busy=0,gen=0;stage.r.shadowMap.autoUpdate=false;
  const paint=()=>{stage.contain();stage.draw()};ctl.addEventListener('change',()=>{busy||=requestAnimationFrame(()=>{busy=0;paint()})});
  const fit=()=>{const b=cv.parentElement;if(!scene||!b?.clientWidth)return;stage.size(b.clientWidth,b.clientHeight,Math.min(2,devicePixelRatio));stage.show(scene);stage.r.shadowMap.needsUpdate=true;shot=stage.where();sync();paint()};
  new ResizeObserver(fit).observe(cv);
  return {fit,stop(){gen++},
    async show(id){const {steps,tex}=await model(id),k=steps.list.length-1;gen++;scene={paper:steps.at(k),tex,view:steps.list[k].view};fit()},
    /** 한 바퀴에 sec초로 돈다. turns바퀴 뒤에 처음 자리에서 멈춘다 */
    spin(sec,turns=Infinity){const g=++gen;let t0;const f=now=>{if(g!==gen)return;t0??=now;let r=(now-t0)/1000/sec;const end=r>=turns;if(end)r=0;else if(turns<Infinity){r/=turns;r=r*r*(3-2*r)*turns}else r=Math.max(0,r-.06*(1-Math.exp(-r/.06)));
      stage.aim({...shot,az:shot.az+360*r});sync();paint();if(!end)requestAnimationFrame(f)};requestAnimationFrame(f)},
    turn(a){gen++;const w=stage.where();stage.aim({...shot,el:w.el,az:w.az+a});sync();paint()}};
};
