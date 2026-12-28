// 작품 페이지의 3D 보기. 창을 열 때 three.js와 작품 모델을 불러온다
const $=s=>document.querySelector(s),dlg=$('dialog'),data=JSON.parse($('#data').textContent),base=new URL('./',import.meta.url).href,cv=dlg.querySelector('canvas'),range=dlg.querySelector('input'),[prev,next]=dlg.querySelectorAll('.ctl button');
const script=u=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=no;document.head.append(s)});
let ready,k=0;
const boot=()=>ready??=(async()=>{
  await script(base+'lib/vendor/three.min.js');await script(base+'lib/vendor/OrbitControls.js');
  const [{Stage},{default:toy}]=await Promise.all([import('./lib/stage.js'),import(`./toys/${data.id}/toy.js`)]),T=THREE,stage=new Stage(cv,{shadow:2048,soft:false}),steps=toy.steps(),box=cv.parentElement;
  const tex=await Promise.all(data.tex.map(u=>new Promise((ok,no)=>new T.TextureLoader().load(u,t=>{t.encoding=T.sRGBEncoding;t.anisotropy=stage.r.capabilities.getMaxAnisotropy();ok(t)},undefined,no)))),ctl=new T.OrbitControls(stage.cam,cv);ctl.enablePan=false;ctl.minZoom=.6;ctl.maxZoom=5;
  let busy=0;const draw=()=>{if(!busy)busy=requestAnimationFrame(()=>{busy=0;stage.draw()})};ctl.addEventListener('change',draw);
  const show=fit=>{const s=steps.list[k],t=+range.value/100;stage.show({paper:steps.at(k,t),tex,tracks:steps.tracks(k),props:s.props?s.props(steps.before(k),t):[],view:s.view},fit);if(fit){ctl.target.copy(new T.Vector3(...stage.target));ctl.update()}draw()};
  const size=()=>{if(!box.clientWidth)return;stage.size(box.clientWidth,box.clientHeight,Math.min(2,devicePixelRatio));show(true)};
  new ResizeObserver(size).observe(box);range.oninput=()=>show(false);
  return {show,size,from:i=>steps.list[i].t??.55,min:i=>steps.list[i].from??0};
})();
const go=async i=>{k=i;const s=data.steps[k];dlg.querySelector('h2').textContent=`${k+1}. ${s.title}`;dlg.querySelector('.txt').textContent=s.text;prev.disabled=!k;next.disabled=k===data.steps.length-1;
  try{const v=await boot();if(k!==i)return;range.min=v.min(k)*100;range.value=v.from(k)*100;v.size()}catch(e){dlg.querySelector('.txt').textContent=s.text;console.error(e)}};
prev.onclick=()=>go(k-1);next.onclick=()=>go(k+1);dlg.querySelector('header button').onclick=()=>dlg.close();dlg.onclick=e=>{if(e.target===dlg)dlg.close()};
document.querySelectorAll('[data-step]').forEach(b=>{b.hidden=false;b.onclick=()=>{dlg.showModal();go(+b.dataset.step)}});
