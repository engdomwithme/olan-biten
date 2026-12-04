// Panonun bağımsız çalışması için küçük bir çalışma ortamı: veri.js'teki tabloları okur,
// hesaplanan tabloları (dash.calc) üretir ve data-draw işaretli öğeleri çizer.
(function(){
  const calcs={}, draws={}, cache={};
  function data(id){
    if(window.VERI[id]) return {status:'ok',data:window.VERI[id]};
    if(calcs[id]){
      if(!cache[id]){const c=calcs[id];cache[id]=c.fn(...c.inputs.map(i=>data(i).data));}
      return {status:'ok',data:cache[id]};
    }
    return {status:'error'};
  }
  function run(name){(document.querySelectorAll(`[data-draw="${name}"]`)).forEach(el=>{try{draws[name](el);}catch(e){console.error(name,e);}});}
  window.dash={
    colors:['#2f6fd0'],
    data,
    calc(id,def){calcs[id]=def;},
    draw(name,fn){if(fn)draws[name]=fn;if(ready)run(name);}
  };
  let ready=false;
  document.addEventListener('DOMContentLoaded',()=>{ready=true;Object.keys(draws).forEach(run);});
  let t;
  window.addEventListener('resize',()=>{clearTimeout(t);t=setTimeout(()=>Object.keys(draws).forEach(run),150);});
})();
