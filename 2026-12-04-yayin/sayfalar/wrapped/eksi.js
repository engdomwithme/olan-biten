(function(){
  const TR=d3.formatLocale({decimal:",",thousands:".",grouping:[3],currency:["","₺"]});
  const F=TR.format(",d"), P=TR.format(".1f");
  function tip(el){let t=el.querySelector('.tip');if(!t){t=document.createElement('div');t.className='tip';t.hidden=true;el.appendChild(t);}return t;}
  function showTip(el,t,ev,txt){const b=el.getBoundingClientRect();t.textContent=txt;t.hidden=false;let x=ev.clientX-b.left+12,y=ev.clientY-b.top-28;const w=t.offsetWidth;if(x+w>b.width)x=Math.max(0,b.width-w);t.style.left=x+'px';t.style.top=Math.max(0,y)+'px';}
  function failed(el,d){el.replaceChildren();const p=document.createElement('p');p.className='muted';p.textContent=d.status==='loading'?'Yükleniyor…':'Bu grafik yüklenemedi.';el.appendChild(p);}
  function vbars(el,rows,keys,labels,colors){
    const W=el.clientWidth||600,H=240,m={t:18,r:8,b:26,l:36};
    el.replaceChildren();
    const svg=d3.select(el).append('svg').attr('viewBox',`0 0 ${W} ${H}`).attr('role','img').attr('aria-label',labels.join(' ve ')+', aylara göre');
    const x0=d3.scaleBand().domain(rows.map(r=>r.ay_adi)).range([m.l,W-m.r]).padding(0.22);
    const x1=d3.scaleBand().domain(keys).range([0,x0.bandwidth()]).padding(0.08);
    const y=d3.scaleLinear().domain([0,d3.max(rows,r=>d3.max(keys,k=>+r[k]))]).nice().range([H-m.b,m.t]);
    svg.append('g').selectAll('line').data(y.ticks(4)).join('line').attr('x1',m.l).attr('x2',W-m.r).attr('y1',d=>y(d)).attr('y2',d=>y(d)).style('stroke','var(--cds-chart-grid)');
    svg.append('g').selectAll('text').data(y.ticks(4)).join('text').attr('x',m.l-6).attr('y',d=>y(d)).attr('dy','0.32em').attr('text-anchor','end').text(d=>F(d));
    const narrow=W<480;
    svg.append('g').selectAll('text').data(rows).join('text').attr('x',r=>x0(r.ay_adi)+x0.bandwidth()/2).attr('y',H-8).attr('text-anchor','middle').text(r=>narrow?r.ay_adi.slice(0,3):r.ay_adi);
    const t=tip(el);
    const g=svg.append('g').selectAll('g').data(rows).join('g').attr('transform',r=>`translate(${x0(r.ay_adi)},0)`);
    g.selectAll('rect').data(r=>keys.map((k,i)=>({k,i,v:+r[k],r}))).join('rect')
      .attr('x',d=>x1(d.k)).attr('width',x1.bandwidth()).attr('y',d=>y(d.v)).attr('height',d=>y(0)-y(d.v)).attr('rx',2)
      .style('fill',d=>colors[d.i])
      .on('pointermove',(ev,d)=>showTip(el,t,ev,`${d.r.ay_adi} · ${labels[d.i]}: ${F(d.v)}`)).on('pointerleave',()=>{t.hidden=true;});
    if(!narrow) g.selectAll('text.vl').data(r=>keys.map((k,i)=>({k,i,v:+r[k]}))).join('text').attr('class','vl').attr('x',d=>x1(d.k)+x1.bandwidth()/2).attr('y',d=>y(d.v)-3).attr('text-anchor','middle').style('font-size','10px').text(d=>F(d.v));
    el.appendChild(t);
  }
  function hbars(el,rows,lab,keys,colors,opts={}){
    const W=el.clientWidth||500,bh=opts.bh||20,gap=6,m={t:4,r:opts.r||56,b:4};
    el.replaceChildren();
    const svg=d3.select(el).append('svg').attr('role','img').attr('aria-label',opts.aria||'Çubuk grafik');
    const tmp=svg.append('g');const lw=d3.max(rows,r=>{const t=tmp.append('text').text(r[lab]);const w=t.node().getComputedTextLength();t.remove();return w;})||80;
    tmp.remove();
    m.l=Math.min(lw+10,W*0.45);
    const H=m.t+m.b+rows.length*(bh+gap);
    svg.attr('viewBox',`0 0 ${W} ${H}`);
    const max=opts.max||d3.max(rows,r=>d3.max(keys,k=>+r[k]));
    const x=d3.scaleLinear().domain([0,max]).range([m.l,W-m.r]);
    const t=tip(el);
    const g=svg.selectAll('g.row').data(rows).join('g').attr('class','row').attr('transform',(r,i)=>`translate(0,${m.t+i*(bh+gap)})`);
    g.append('text').attr('x',m.l-8).attr('y',bh/2).attr('dy','0.32em').attr('text-anchor','end').text(r=>r[lab]);
    keys.forEach((k,i)=>{
      const h=keys.length>1?(i===0?bh:bh*0.5):bh, yo=keys.length>1&&i===1?bh*0.25:0;
      g.append('rect').attr('x',m.l).attr('y',yo).attr('height',h).attr('rx',2).attr('width',r=>Math.max(0,x(+r[k])-m.l)).style('fill',colors[i])
        .on('pointermove',(ev,r)=>showTip(el,t,ev,opts.tip?opts.tip(r):`${r[lab]}: ${F(+r[k])}`)).on('pointerleave',()=>{t.hidden=true;});
    });
    g.append('text').attr('class','vl').attr('x',r=>x(+r[keys[0]])+6).attr('y',bh/2).attr('dy','0.32em').text(r=>opts.label?opts.label(r):F(+r[keys[0]]));
    el.appendChild(t);
  }
  function rowsInto(tb,rows,cols){tb.replaceChildren(...rows.map(r=>{const tr=document.createElement('tr');cols.forEach(([k,cls])=>{const td=document.createElement('td');if(cls)td.className=cls;td.textContent=r[k];tr.appendChild(td);});return tr;}));}
  window.rrLib={vbars,hbars,failed,rowsInto};

  dash.calc('oranlar',{inputs:['ozet'],
    fn:(ozet)=>{const g=k=>+((ozet.find(r=>r.olcu===k)||{}).deger);return [{ozete_giren_yuzde:+(100*g('ozete_giren')/g('baslik_gun')).toFixed(1),eksi_baslik_yuzde:+(100*g('eksi_basligi')/g('ozet_basligi')).toFixed(1)}];}});
  const rate=(id,src,key)=>dash.calc(id,{inputs:[src],fn:(rows)=>rows.map(r=>({[key]:r[key],baslik:+r.baslik,ozete_giren:+r.ozete_giren,oran:+(100*r.ozete_giren/r.baslik).toFixed(1)}))});
  rate('konu_oran','konu','konu');
  rate('bicim_oran','bicim','tur');
  rate('entry_oran','entry','dilim');
  dash.calc('kalici_oran',{inputs:['kalici'],
    fn:(kalici)=>kalici.map(r=>({baslik:r.baslik,gun:+r.gun,ozete_girdigi_gun:+r.ozete_girdigi_gun,oran:+(100*r.ozete_girdigi_gun/r.gun).toFixed(1),en_yuksek_entry:+r.en_yuksek_entry,ilk_gun:r.ilk_gun,son_gun:r.son_gun}))});

  const ozetCell=(name,key)=>dash.draw(name,el=>{const d=dash.data('ozet');if(d.status!=='ok'){el.textContent='—';return;}const r=d.data.find(x=>x.olcu===key);el.textContent=r?F(+r.deger):'—';});
  [['dolu','dolu_gun'],['bg','baslik_gun'],['tek','tekil_baslik'],['giren','ozete_giren'],['obaslik','ozet_basligi'],['ebaslik','eksi_basligi'],['t1','baslik_gun'],['t1b','dolu_gun'],['t2','ozete_giren'],['t2b','ozete_giren_tekil'],['t3','eksi_basligi'],['t4','yalniz_sosyal_basligi'],['t4b','tamamen_tek_basligi'],['kal','kalici_baslik'],['tg','tek_gunluk_baslik']].forEach(([n,k])=>ozetCell(n,k));
  const oranCell=(name,key)=>dash.draw(name,el=>{const d=dash.data('oranlar');el.textContent=(d.status==='ok'&&d.data&&d.data[0])?P(d.data[0][key]):'—';});
  [['girenoran','ozete_giren_yuzde'],['ebaslikoran','eksi_baslik_yuzde'],['t3b','eksi_baslik_yuzde']].forEach(([n,k])=>oranCell(n,k));
  ['lg1a','lg2a','lg3a'].forEach(n=>dash.draw(n,el=>{el.style.background='var(--cds-chart-muted)';}));
  ['lg1b','lg2b','lg3b'].forEach(n=>dash.draw(n,el=>{el.style.background=dash.colors[0];}));

  const C1=()=>dash.colors[0], MU='var(--cds-chart-muted)';
  const pctLab=()=>r=>`%${P(r.oran)} (${F(r.ozete_giren)}/${F(r.baslik)})`;
  dash.draw('ch_aylik1',el=>{const d=dash.data('aylik');if(d.status!=='ok')return failed(el,d);vbars(el,d.data,['baslik','ozete_giren'],['Toplanan','Özete giren'],[MU,C1()]);});
  dash.draw('ch_aylik2',el=>{const d=dash.data('aylik');if(d.status!=='ok')return failed(el,d);vbars(el,d.data,['eksi_basligi','yalniz_sosyal_basligi'],['Ekşi kaynak sinyalinde','Yanında haber sitesi yok'],[MU,C1()]);});
  dash.draw('ch_konu',el=>{const d=dash.data('konu_oran');if(d.status!=='ok'||!d.data)return failed(el,d);hbars(el,d.data,'konu',['baslik','ozete_giren'],[MU,C1()],{r:120,aria:'Konuya göre başlık ve özete giren',label:r=>`${F(r.baslik)} · %${P(r.oran)}`,tip:r=>`${r.konu}: ${F(r.baslik)} başlık, ${F(r.ozete_giren)} özete girdi`});});
  dash.draw('ch_bicim',el=>{const d=dash.data('bicim_oran');if(d.status!=='ok'||!d.data)return failed(el,d);hbars(el,d.data,'tur',['oran'],[C1()],{r:120,max:100,aria:'Biçime göre özete girme oranı',label:pctLab(),tip:r=>`${r.tur}: ${F(r.ozete_giren)} / ${F(r.baslik)}`});});
  dash.draw('ch_entry',el=>{const d=dash.data('entry_oran');if(d.status!=='ok'||!d.data)return failed(el,d);hbars(el,d.data,'dilim',['oran'],[C1()],{r:120,max:100,aria:'Entry dilimine göre özete girme oranı',label:pctLab(),tip:r=>`${r.dilim} entry: ${F(r.ozete_giren)} / ${F(r.baslik)}`});});
  dash.draw('ch_birlikte',el=>{const d=dash.data('birlikte');if(d.status!=='ok')return failed(el,d);hbars(el,d.data,'kaynak',['baslik'],[C1()],{bh:16,aria:'Ekşi ile birlikte anılan kaynaklar',tip:r=>`${r.kaynak}: ${F(+r.baslik)} başlık`});});

  let kSort='gun';const kOpen=new Set();
  document.querySelectorAll('.ek .sbtn[data-sort]').forEach(b=>b.addEventListener('click',()=>{kSort=b.dataset.sort;document.querySelectorAll('.ek .sbtn[data-sort]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));dash.draw('tb_kalici');}));
  document.querySelectorAll('#hepsini-kapat').forEach(b=>b.addEventListener('click',()=>{kOpen.clear();dash.draw('tb_kalici');}));
  const fmtD=s=>d3.utcFormat('%d.%m.%Y')(new Date(s));
  dash.draw('tb_kalici',tb=>{const d=dash.data('kalici_oran');if(d.status!=='ok'||!d.data){tb.replaceChildren();return;}
    const kg=dash.data('kalici_gunler');const days=kg.status==='ok'?d3.group(kg.data,r=>r.baslik):new Map();
    const avg=d3.sum(d.data,r=>r.ozete_girdigi_gun)/d3.sum(d.data,r=>r.gun)*100;
    const rows=d.data.slice().sort((a,b)=>(b[kSort]-a[kSort])||(b.gun-a.gun));
    const out=[];
    rows.forEach(r=>{const tr=document.createElement('tr');tr.className='yrow';tr.tabIndex=0;tr.setAttribute('aria-expanded',String(kOpen.has(r.baslik)));
      const tdn=document.createElement('td');const ar=document.createElement('span');ar.className='caret';ar.textContent=kOpen.has(r.baslik)?'▾':'▸';tdn.appendChild(ar);tdn.appendChild(document.createTextNode(r.baslik));tr.appendChild(tdn);
      [F(r.gun),F(r.ozete_girdigi_gun)].forEach(v=>{const td=document.createElement('td');td.className='n';td.textContent=v;tr.appendChild(td);});
      const td=document.createElement('td');td.className='n';const s=document.createElement('span');s.className='bar'+(r.oran>=avg*1.5?' hi':'');s.style.width=Math.round(r.oran*0.6)+'px';td.appendChild(s);td.appendChild(document.createTextNode('%'+P(r.oran)));tr.appendChild(td);
      const te=document.createElement('td');te.className='n';te.textContent=F(r.en_yuksek_entry);tr.appendChild(te);
      const toggle=()=>{kOpen.has(r.baslik)?kOpen.delete(r.baslik):kOpen.add(r.baslik);dash.draw('tb_kalici');};
      tr.addEventListener('click',toggle);tr.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();toggle();}});
      out.push(tr);
      if(kOpen.has(r.baslik)){const dr=document.createElement('tr');dr.className='drow';const dc=document.createElement('td');dc.colSpan=5;
        const g=days.get(r.baslik);
        if(!g){dc.textContent='Gün listesi yüklenemedi.';}
        else{const h=document.createElement('p');h.className='muted';h.textContent=`${fmtD(r.ilk_gun)} – ${fmtD(r.son_gun)} arasında ${r.gun} gün gündemde. Yeşil çubuklar özete girdiği günler.`;dc.appendChild(h);
          const W=Math.max(260,(tb.closest('.tw')||tb).clientWidth-40),H=90,m={t:8,b:18,l:4,r:4};
          const svg=d3.select(dc).append('svg').attr('viewBox',`0 0 ${W} ${H}`).style('width','100%').attr('role','img').attr('aria-label',`${r.baslik} için günlük entry sayısı`);
          const pts=g.filter(p=>p.entry!==''&&p.entry!=null).map(p=>({t:new Date(p.tarih),e:+p.entry,o:p.ozete_girdi==='evet',s:p.tarih}));
          const x=d3.scaleUtc().domain(d3.extent(pts,p=>p.t)).range([m.l,W-m.r]);const y=d3.scaleLinear().domain([0,d3.max(pts,p=>p.e)||1]).range([H-m.b,m.t]);
          const bw=Math.max(2,Math.min(8,(W-m.l-m.r)/Math.max(1,(x.domain()[1]-x.domain()[0])/864e5+1)-1));
          svg.selectAll('rect').data(pts).join('rect').attr('x',p=>x(p.t)-bw/2).attr('width',bw).attr('y',p=>y(p.e)).attr('height',p=>y(0)-y(p.e)).style('fill',p=>p.o?'var(--color-ok)':'var(--cds-chart-muted)').append('title').text(p=>`${fmtD(p.s)}: ${p.e} entry${p.o?' · özette':''}`);
          svg.append('text').attr('x',m.l).attr('y',H-4).text(fmtD(r.ilk_gun));svg.append('text').attr('x',W-m.r).attr('y',H-4).attr('text-anchor','end').text(fmtD(r.son_gun));
          svg.append('text').attr('x',m.l).attr('y',m.t+4).text(`en yüksek ${F(r.en_yuksek_entry)}`);
          const od=g.filter(p=>p.ozete_girdi==='evet').map(p=>fmtD(p.tarih));
          const pl=document.createElement('p');pl.className='muted';pl.textContent=od.length?`Özete girdiği günler: ${od.join(', ')}`:'Hiç özete girmedi.';dc.appendChild(pl);}
        dr.appendChild(dc);out.push(dr);}
    });
    tb.replaceChildren(...out);});
  dash.draw('tb_encok',tb=>{const d=dash.data('en_cok_entry');if(d.status!=='ok'){tb.replaceChildren();return;}rowsInto(tb,d.data,[['tarih'],['baslik'],['entry','n'],['ozete_girdi']]);});
  dash.draw('tb_tek',tb=>{const d=dash.data('tek_kaynak');if(d.status!=='ok'){tb.replaceChildren();return;}rowsInto(tb,d.data,[['tarih'],['baslik'],['yaninda']]);});
})();
