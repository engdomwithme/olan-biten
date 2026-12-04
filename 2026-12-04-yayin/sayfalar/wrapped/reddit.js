(function(){
  const TR=d3.formatLocale({decimal:",",thousands:".",grouping:[3],currency:["","₺"]});
  const F=TR.format(",d"), P=TR.format(".1f");
  dash.calc('r_oranlar',{inputs:['r_ozet'],
    fn:(r_ozet)=>{const g=k=>+((r_ozet.find(r=>r.olcu===k)||{}).deger);return [{ozete_giren_yuzde:+(100*g('ozete_giren')/g('gonderi')).toFixed(1),reddit_baslik_yuzde:+(100*g('reddit_basligi')/g('ozet_basligi')).toFixed(1),kaynak_adi_yuzde:+(100*g('kaynak_adi_gecen_gonderi')/g('gonderi')).toFixed(1)}];}});
  dash.calc('r_icerik_oran',{inputs:['r_icerik'],
    fn:(r_icerik)=>r_icerik.map(r=>({tur:r.tur,gonderi:+r.gonderi,ozete_giren:+r.ozete_giren,oran:+(100*r.ozete_giren/r.gonderi).toFixed(1)}))});
  dash.calc('r_sira_oran',{inputs:['r_sira'],
    fn:(r_sira)=>r_sira.map(r=>({dilim:r.dilim,gonderi:+r.gonderi,ozete_giren:+r.ozete_giren,oran:+(100*r.ozete_giren/r.gonderi).toFixed(1)}))});

  const ozetCell=(name,key,fmt)=>dash.draw(name,el=>{const d=dash.data('r_ozet');if(d.status!=='ok'){el.textContent='—';return;}const r=d.data.find(x=>x.olcu===key);el.textContent=r?(fmt||F)(+r.deger):'—';});
  [['r_dolu','dolu_gun'],['r_gonderi','gonderi'],['r_giren','ozete_giren'],['r_obaslik','ozet_basligi'],['r_rbaslik','reddit_basligi'],['r_t1','gonderi'],['r_t1b','dolu_gun'],['r_t2','ozete_giren'],['r_t3','reddit_basligi'],['r_t4','yalniz_sosyal_basligi'],['r_t4b','tamamen_tek_basligi'],['r_kadi','kaynak_adi_gecen_gonderi']].forEach(([n,k])=>ozetCell(n,k));
  const oranCell=(name,key)=>dash.draw(name,el=>{const d=dash.data('r_oranlar');el.textContent=(d.status==='ok'&&d.data&&d.data[0])?P(d.data[0][key]):'—';});
  [['r_girenoran','ozete_giren_yuzde'],['r_rbaslikoran','reddit_baslik_yuzde'],['r_t2b','ozete_giren_yuzde'],['r_t3b','reddit_baslik_yuzde'],['r_kadioran','kaynak_adi_yuzde']].forEach(([n,k])=>oranCell(n,k));
  ['r_lg1a','r_lg2a','r_lg3a','r_lg4a'].forEach(n=>dash.draw(n,el=>{el.style.background='var(--cds-chart-muted)';}));
  ['r_lg1b','r_lg2b','r_lg3b','r_lg4b'].forEach(n=>dash.draw(n,el=>{el.style.background=dash.colors[0];}));

  const {vbars,hbars,failed,rowsInto}=window.rrLib;
  const C1=()=>dash.colors[0], MU='var(--cds-chart-muted)';
  dash.draw('r_ch_aylik1',el=>{const d=dash.data('r_aylik');if(d.status!=='ok')return failed(el,d);vbars(el,d.data,['gonderi','ozete_giren'],['Toplanan','Özete giren'],[MU,C1()]);});
  dash.draw('r_ch_aylik2',el=>{const d=dash.data('r_aylik');if(d.status!=='ok')return failed(el,d);vbars(el,d.data,['reddit_basligi','yalniz_sosyal_basligi'],['Reddit kaynak sinyalinde','Yanında haber sitesi yok'],[MU,C1()]);});
  dash.draw('r_ch_tur',el=>{const d=dash.data('r_birlikte_tur');if(d.status!=='ok')return failed(el,d);hbars(el,d.data,'tur',['baslik'],[C1()],{aria:'Reddit ile birlikte anılan yayın türleri'});});
  dash.draw('r_ch_birlikte',el=>{const d=dash.data('r_birlikte');if(d.status!=='ok')return failed(el,d);hbars(el,d.data,'kaynak',['baslik'],[C1()],{bh:16,aria:'Reddit ile en sık birlikte anılan kaynaklar',tip:r=>`${r.kaynak} (${r.tur}): ${F(+r.baslik)} başlık`});});
  dash.draw('r_ch_kaynak',el=>{const d=dash.data('r_baslikta_kaynak');if(d.status!=='ok')return failed(el,d);hbars(el,d.data.filter(r=>+r.gonderi>=2),'kaynak',['gonderi','ozete_giren'],[MU,C1()],{bh:16,aria:'Başlıkta adı geçen yayınlar',label:r=>`${r.gonderi} · ${r.ozete_giren}`,tip:r=>`${r.kaynak} (${r.tur}): ${r.gonderi} gönderi, ${r.ozete_giren} özete girdi`});});
  dash.draw('r_ch_platform',el=>{const d=dash.data('r_baslikta_platform');if(d.status!=='ok')return failed(el,d);hbars(el,d.data,'platform',['gonderi','ozete_giren'],[MU,C1()],{aria:'Başlıkta adı geçen platformlar',label:r=>`${r.gonderi} · ${r.ozete_giren}`,tip:r=>`${r.platform}: ${r.gonderi} gönderi, ${r.ozete_giren} özete girdi`});});
  dash.draw('r_ch_icerik',el=>{const d=dash.data('r_icerik_oran');if(d.status!=='ok'||!d.data)return failed(el,d);hbars(el,d.data,'tur',['oran'],[C1()],{r:110,max:100,aria:'Başlık biçimine göre özete girme oranı',label:r=>`%${P(r.oran)} (${F(r.ozete_giren)}/${F(r.gonderi)})`,tip:r=>`${r.tur}: ${F(r.ozete_giren)} / ${F(r.gonderi)}`});});
  dash.draw('r_ch_sira',el=>{const d=dash.data('r_sira_oran');if(d.status!=='ok'||!d.data)return failed(el,d);hbars(el,d.data,'dilim',['oran'],[C1()],{r:110,max:100,aria:'Günlük sıraya göre özete girme oranı',label:r=>`%${P(r.oran)} (${F(r.ozete_giren)}/${F(r.gonderi)})`,tip:r=>`${r.dilim}. sıra: ${F(r.ozete_giren)} / ${F(r.gonderi)}`});});
  dash.draw('r_tb_tek',tb=>{const d=dash.data('r_tek_kaynak');if(d.status!=='ok'){tb.replaceChildren();return;}rowsInto(tb,d.data,[['tarih'],['baslik'],['yaninda']]);});
})();
