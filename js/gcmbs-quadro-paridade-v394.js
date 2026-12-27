/* GCMBS Online V394 - paridade funcional de consulta do Quadro.
 * Referencias: Desktop dashboard.js (17/11), v99-clicks.js e DashboardRepository.
 * Nao grava dados. Consultas autenticadas respeitam a permissao dos endpoints.
 */
(()=>{
 'use strict';
 if(window.__gcmbsQuadroParidadeV394)return;
 window.__gcmbsQuadroParidadeV394=true;
 const ROOT='https://cxtayxzvilqrfczjlufk.supabase.co/functions/v1/';
 const q=(s,r=document)=>r.querySelector(s);
 const clean=v=>String(v??'').trim();
 const normal=v=>clean(v).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ').toUpperCase();
 const day=()=>q('.gc118-main .gc118-date')?.value||q('#quadroData')?.value||'';
 const fmt=d=>/^\d{4}-\d{2}-\d{2}$/.test(d)?d.slice(8,10)+'/'+d.slice(5,7)+'/'+d.slice(0,4):d;
 let serial=0;
 const TIMEOUT_MS=8500;
 async function remote(slug,body,timeoutMs=TIMEOUT_MS){
   const token=localStorage.getItem('gcmbs.mobile.token');
   if(!token)throw new Error('Sessão expirada. Entre novamente no sistema.');
   const controller=new AbortController();
   const timeout=setTimeout(()=>controller.abort(),timeoutMs);
   try{
     const r=await fetch(ROOT+slug,{
       method:'POST',cache:'no-store',signal:controller.signal,
       headers:{'Content-Type':'application/json','Authorization':'Bearer '+token},
       body:JSON.stringify(body)
     });
     const result=await r.json().catch(()=>({}));
     if(!r.ok||result.success===false||result.ok===false)
       throw new Error(result.message||result.error||'Falha na consulta: HTTP '+r.status);
     return result;
   }catch(e){
     if(e?.name==='AbortError')throw new Error('A consulta demorou mais de '+Math.round(timeoutMs/1000)+' segundos. Verifique a conexão ou a última sincronização.');
     throw e;
   }finally{clearTimeout(timeout)}
 }
 const normalizeQuadro=x=>x?.data?.efetivo?x.data:x;
 const quadroDireto=d=>remote('gcmbs-mobile-api-v6',{action:'quadro_operacional',data:d}).then(normalizeQuadro);
 // Para efetivo, frota, postos e faltas não depender da cadeia
 // Gateway V74 -> Quadro V173 -> Gateway V131 -> Mobile.
 async function quadro(d,canonical=false){
   if(!canonical)return quadroDireto(d);
   try{
     const result=await remote('gcmbs-quadro-canonico-v173',{action:'quadro_operacional',data:d},6500);
     return normalizeQuadro(result);
   }catch(e){
     console.warn('[GCMBS V396] Quadro consolidado indisponível; usando leitura direta:',e?.message||e);
     const base=await quadroDireto(d);
     base.meta={...(base.meta||{}),extras_consulta:'INDISPONIVEL',fallback_operacional:true};
     return base;
   }
 }
 const extras=d=>remote('gcmbs-quadro-extras-v68',{data:d});

 let permCache=null;
 async function snapshotPermutas(d){
   const token=localStorage.getItem('gcmbs.mobile.token');
   if(!token)return null;
   if(permCache?.token===token&&permCache.date===d&&Date.now()-permCache.at<1800000)return permCache.promise;
   const promise=remote('gcmbs-permutas-efetivas-read-r14',{action:'quadro_permutas',data:d},12000).then(x=>{
     if(localStorage.getItem('gcmbs.mobile.token')!==token||x?.revision!=='R15_QUADRO_PERMUTAS'||x.data!==d||!x.turns||!Array.isArray(x.permutas?.registros))return null;
     return x;
   }).catch(e=>{if(permCache?.promise===promise)permCache=null;return null});
   permCache={token,date:d,at:Date.now(),promise};return promise;
 }
 function clearPermCache(){permCache=null;}
 window.addEventListener('gcmbs:modelo-b-publicacao-r17',clearPermCache);
 window.addEventListener('storage',e=>{if(e.key==='gcmbs.mobile.token'||e.key===null)clearPermCache()});
 document.addEventListener('click',e=>{if(e.target?.closest?.('#sair'))clearPermCache()},true);
 async function permutas(d){
   const x=await snapshotPermutas(d);
   if(x){
     const arr=Array.isArray(x.legacy_alocacoes)?x.legacy_alocacoes.map(r=>({...r,tipo:'ORD',justificado:x.permutas.registros.some(p=>p.protocolo===r.protocolo_permutado&&p.justificado===true)})):[];
     // TV resolver identifies extra allocations using separate keys, never as ordinary.
     for(const r of x.permutas.registros.filter(z=>z.status==='APLICADA'))for(const a of r.alocacoes||[]){
       if(arr.some(p=>p.protocolo_permutado===r.protocolo&&normal(p.turno)===a.turno&&normal(p.posto)===normal(a.posto)))continue;
       arr.push({...r,turno:a.turno,posto:a.posto,referencia:a.referencia,situacao:'PERMUTA_APROVADA',protocolo_permutado:r.protocolo});
     }
     return arr;
   }
   if(d<'2026-11-18')return [];
   try{const legacy=await remote('gcmbs-permutas-efetivas-read-r14',{data:d});return Array.isArray(legacy.alocacoes)?legacy.alocacoes.filter(r=>normal(r.situacao)==='PERMUTA_APROVADA').map(r=>({...r,tipo:'ORD'})):[]}catch{return []}
 }
 function green(parent){const el=line(parent,'strong','JUSTIFICADO');el.style.cssText='display:inline-block;color:#076b35;font-weight:900;margin-top:4px';return el;}
 function compatible(p,row){const k=normal(row.tipo_servico||row.origem||row.complemento);return p.tipo==='EXTRA'?k.includes('EXTRA')&&!k.includes('ORDINARIO'):!k.includes('EXTRA')||k.includes('ORDINARIO');}
 function markDrivers(list,snap,turn=''){
   if(!snap)return;
   const section=document.createElement('section');section.style.cssText='padding:10px;margin-top:10px;border-top:1px solid #dce7f2';let count=0;
   for(const t of ['A','B'])if(!turn||turn===t)for(const g of snap.turns[t]||[]){
     if(!g.driver||normal(g.driver)==='NAO INFORMADO'||!g.vehicle)continue;
     if(!['CHECKLIST','CONTINUIDADE_A'].includes(g.driver_source))continue;
     const p=(g.people||[]).find(v=>normal(v.nome)===normal(g.driver));
     const details=[g.vehicle,'Turno '+t,g.posto,g.check_time?'Check-list '+g.check_time:'Check-list confirmado'];
     if(p?.permuta||p?.substitui)details.push(p.permuta_status==='A_CONFERIR'?'PERMUTA A CONFERIR':'PERMUTA'+(p.substitui?' · substitui '+p.substitui:''));
     if(p?.checklist_only)details.push('Condutor do check-list — não consta na escala original');
     const it=panel(section,g.driver,details.join(' · '),'MOTORISTA');
     if(p?.justificado_permuta===true)green(it);
     count++;
   }
   if(count){const title=document.createElement('strong');title.textContent='Motoristas confirmados por check-list';section.prepend(title);list.append(section);}
 }
 function showSwapStatus(list,snap,turn=''){
   if(!snap)return;
   const rows=snap.permutas.registros.filter(p=>!turn||p.turnos.includes(turn));
   const just=(snap.justificacoes||[]);
   if(!rows.length&&!just.length)return;
   const sec=document.createElement('section');sec.style.cssText='padding:10px;margin-top:12px;border-top:1px solid #dce7f2';
   line(sec,'strong','Permutas e justificativas confirmadas no registro');
   for(const p of rows){const names=[p.guarda_original,p.guarda_efetivo].filter(Boolean).join(' → ');let detail=[p.protocolo,p.tipo==='EXTRA'?'EXTRA':'ORDINÁRIA','Turno '+p.turnos.join('/'),p.status==='APLICADA'?'APROVADA · VÍNCULO CONFIRMADO':'APROVADA · VÍNCULO A CONFERIR'].join(' · ');const it=panel(sec,names||'Permuta com vínculo a conferir',detail);if(p.justificado===true)green(it);}
   for(const j of just){const it=panel(sec,j.nome,'Justificativa de permuta registrada · '+j.tipo);green(it);}
   list.append(sec);
 }
 // Existing Observações modal invokes this on demand; no extra timer or synchronization.
 window.GCMBSQuadroPermutasR15={async append(id,date,token,list,valid){
   const snap=await snapshotPermutas(date);
   if(!valid()||localStorage.getItem('gcmbs.mobile.token')!==token)return;
   list.querySelector('.gcmbs-r15-permuta-extra')?.remove();
   const section=document.createElement('div');section.className='gcmbs-r15-permuta-extra';
   if(snap){if(id==='permutas')showSwapStatus(section,snap);else if(id==='checklist')markDrivers(section,snap);}
   else line(section,'small','Consulta complementar de permutas/motoristas não confirmada.');
   if(section.childNodes.length)list.append(section);
 }};
 function modal(title,date){
   const back=q('#quadroModal'),head=q('#quadroModalTitulo'),meta=q('#quadroModalMeta'),list=q('#quadroModalLista');
   if(!back||!head||!meta||!list)throw new Error('Janela de detalhes indisponível.');
   head.textContent=title;
   meta.textContent='Data de referência: '+fmt(date)+' · Consultando dados operacionais...';
   list.replaceChildren();
   line(list,'div','Carregando os detalhes do indicador...','empty');
   list.style.maxHeight='min(64vh,620px)';
   list.style.overflowY='auto';
   back.classList.remove('hidden');
   q('#quadroModalFechar')?.focus?.();
   return {back,meta,list};
 }
 function line(parent,tag,value,cls){
   const el=document.createElement(tag);
   if(cls)el.className=cls;
   el.textContent=String(value??'');
   parent.appendChild(el);
   return el;
 }
 function panel(parent,title,detail,kind=''){
   const item=document.createElement('article');
   item.className='item gc394-item';
   item.style.cssText='padding:12px 14px;margin-bottom:8px;border:1px solid #d8e5f2;border-radius:11px;background:#f9fcff';
   line(item,'strong',title||'Não identificado');
   if(detail)line(item,'span',detail);
   if(kind)line(item,'small',kind,'gc394-kind');
   parent.appendChild(item);return item;
 }
 function empty(list,message){
   line(list,'div',message||'Nenhum registro encontrado para a data selecionada.','empty');
 }
 function noteMeta(meta,date,total,tail=''){
   meta.textContent='Data de referência: '+fmt(date)+' · '+total+' registro(s) · Espelho Online'+(tail?' · '+tail:'');
 }
 function items(list,rows){
   if(!rows.length){empty(list,'Nenhum registro compõe este indicador na data selecionada.');return}
   for(const row of rows){
     const title=typeof row==='string'?row:clean(row?.nome||row?.nome_guerra||row?.nome_completo||row?.prefixo||row?.placa||'-');
     const detail=typeof row==='string'?'':clean(row?.complemento||row?.descricao||row?.motivo||'');
     panel(list,title,detail);
   }
 }
 function coalesceRow(quad,key){
   const m={
    qAtivos:quad?.efetivo?.detalhes?.ativos,
    qAfastados:quad?.efetivo?.detalhes?.afastados,
    qFerias:quad?.efetivo?.detalhes?.feristas,
    qViaturasTotal:quad?.viaturas?.detalhes?.total,
    qViaturasDisponiveis:quad?.viaturas?.detalhes?.disponivel,
    qViaturasUso:quad?.viaturas?.detalhes?.emUso,
    qViaturasManut:quad?.viaturas?.detalhes?.manutencao,
    qServicoA:quad?.efetivo?.detalhes?.servicoA,
    qServicoB:quad?.efetivo?.detalhes?.servicoB,
    qFaltas:quad?.faltas?.registros
   };
   return Array.isArray(m[key])?m[key]:[];
 }
 function titleOf(key){
   return ({
    qAtivos:'GCMs ativos',qAfastados:'GCMs afastados',
    qFerias:'GCMs em férias',qViaturasTotal:'Frota cadastrada',
    qViaturasDisponiveis:'Viaturas disponíveis',
    qViaturasUso:'Viaturas em uso — por turno',
    qViaturasManut:'Viaturas em manutenção',
    qServicoA:'Serviço A — 07h às 19h',
    qServicoB:'Serviço B — 19h às 07h',
    qFaltas:'Faltas do dia'
   })[key]||'Detalhes do Quadro Operacional';
 }
 function fieldFrom(s,label){
   const match=String(s||'').match(new RegExp('(?:^| · )'+label+':\\s*([^·]+)','i'));
   return match?match[1].trim():'';
 }
 function comparePosto(service,postos){
   const raw=clean(service?.complemento).split(' · ')[0];
   return postos.length===0||postos.some(p=>normal(raw.split(', ').join(' | ')).split(' | ').includes(normal(p)));
 }
 function vehicleRows(list,rows,quad,swaps=[]){
   if(!rows.length){empty(list,'Nenhuma viatura em uso no espelho para a data selecionada.');return}
   const effective={A:coalesceRow(quad,'qServicoA'),B:coalesceRow(quad,'qServicoB')};
   for(const v of rows){
     const item=panel(list,v.nome||'-',v.complemento||'');
     const raw=clean(v.complemento);
     const turnList=fieldFrom(raw,'Turno\\(s\\)').split(',').map(normal).filter(Boolean);
     const posts=fieldFrom(raw,'Posto\\(s\\)').split(',').map(clean).filter(Boolean);
     const names=fieldFrom(raw,'GCM\\(s\\)').split(',').map(clean).filter(Boolean);
     if(!turnList.length)continue;
     const area=document.createElement('div');area.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(205px,1fr));gap:8px;margin-top:9px';
     const unmatched=[];
     const per={A:[],B:[]};
     for(const name of names){
       const matches=['A','B'].filter(t=>turnList.includes(t)&&effective[t].some(x=>normal(x.nome)===normal(name)&&comparePosto(x,posts)));
       if(matches.length)for(const t of matches){
         const chosen=swaps.filter(p=>normal(p.guarda_original)===normal(name)&&
           (normal(p.turno)===t||normal(p.turno)==='COMPLETO')&&
           (!p.posto||posts.some(x=>normal(x)===normal(p.posto)))&&effective[t].some(x=>normal(x.nome)===normal(name)&&compatible(p,x)&&comparePosto(x,posts)));
         const display=chosen.length===1&&clean(chosen[0].guarda_efetivo)?
           clean(chosen[0].guarda_efetivo)+' (substitui '+name+')':name;
         per[t].push(display);
       }
       else if(turnList.length===1&&['A','B'].includes(turnList[0]))per[turnList[0]].push(name);
       else unmatched.push(name);
     }
     for(const turn of ['A','B']){
       if(!turnList.includes(turn))continue;
       const cell=document.createElement('div');cell.style.cssText='border:1px solid #d9e5ef;border-radius:8px;background:#fff;padding:9px';
       line(cell,'strong','Turno '+turn+' · '+(turn==='A'?'07h–19h':'19h–07h'));
       line(cell,'div',per[turn].length?per[turn].join(', '):'Sem GCM confirmado neste turno.');
       area.appendChild(cell);
     }
     item.appendChild(area);
     if(unmatched.length)line(item,'small','Turno não identificado com segurança: '+unmatched.join(', '));
   }
 }
 function permutaDisplay(rows,arr,turn,list){
   const target=arr.filter(p=>normal(p.turno)===turn||normal(p.turno)==='COMPLETO');
   if(!target.length)return;
   const unmatched=[];
   for(const p of target){
     const candidates=rows.filter(x=>normal(x.nome)===normal(p.guarda_original)&&compatible(p,x)&&(
       !p.posto||normal(x.complemento).includes(normal(p.posto))
     ));
     if(candidates.length===1){
       candidates[0].nome=clean(p.guarda_efetivo)||candidates[0].nome;
       candidates[0].justificado_permuta=p.justificado===true;
       candidates[0].complemento=clean(candidates[0].complemento)+
          ' · Permuta aprovada: '+clean(p.guarda_original)+' → '+clean(p.guarda_efetivo)+
          (p.protocolo_permutado?' · Protocolo '+clean(p.protocolo_permutado):'');
     }else unmatched.push(p);
   }
   if(unmatched.length){
     const section=document.createElement('section');
     section.style.cssText='padding:10px;margin-top:12px;border-top:1px solid #dce7f2';
     line(section,'strong','Permutas aprovadas com vínculo não conciliado à lista-base');
     for(const p of unmatched)panel(section,clean(p.guarda_original)+' → '+clean(p.guarda_efetivo),
       clean(p.posto)+' · Turno '+clean(p.turno)+' · '+clean(p.protocolo_permutado||''));
     list.appendChild(section);
   }
 }
 async function registeredPosts(date,ctx){
   const [ref,quad]=await Promise.all([remote('gcmbs-mobile-api-v6',{action:'references'}),quadro(date)]);
   if(ctx.requestId!==serial)return;
   const refs=ref?.references||ref;
   const posts=Array.isArray(refs.postos)?refs.postos:[];
   const coverage=Array.isArray(quad?.postos?.detalhamento)?quad.postos.detalhamento:[];
   ctx.list.replaceChildren();
   noteMeta(ctx.meta,date,posts.length,'Postos cadastrados; '+coverage.length+' coberto(s)');
   if(!posts.length){empty(ctx.list,'Nenhum posto cadastrado retornado pela sincronização.');return}
   for(const p of posts){
     const name=clean(p.nome||p.descricao||p.posto||p.sigla||'Posto');
     const found=coverage.filter(x=>normal(x.nome)===normal(name));
     const desc=['Prioridade '+clean(p.prioridade??p.prioridade_operacional??'-'),
       'Mínimo '+clean(p.quantidade_minima??p.minimo??'-'),
       'Máximo '+clean(p.quantidade_maxima??p.maximo??'-')];
     const item=panel(ctx.list,name,desc.join(' · '));
     if(found.length)for(const x of found)line(item,'small','Cobertura da data: '+clean(x.complemento||'Sim'));
     else line(item,'small','Sem cobertura informada no espelho para a data selecionada.');
   }
 }
 async function detailsFor(key,date,ctx){
   const quad=await quadro(date,key==='qServicoA'||key==='qServicoB');
   if(ctx.requestId!==serial)return;
   let rows=coalesceRow(quad,key);
   if(!quad?.efetivo||!quad?.viaturas)throw new Error('Resposta incompleta do Quadro Online.');
   ctx.list.replaceChildren();
   noteMeta(ctx.meta,date,rows.length);
   if(quad.meta?.extras_consulta==='INDISPONIVEL'&&['qServicoA','qServicoB'].includes(key)){
     line(ctx.list,'small','Aviso: a consulta de Extras não foi confirmada. Os totais deste turno podem estar incompletos.');
   }
   if(key==='qViaturasUso'){
     const approved=await permutas(date);
     if(ctx.requestId!==serial)return;
     vehicleRows(ctx.list,rows,quad,approved);
     const snap=await snapshotPermutas(date);if(ctx.requestId!==serial)return;markDrivers(ctx.list,snap);showSwapStatus(ctx.list,snap);
     return;
   }
   if(key==='qServicoA'||key==='qServicoB'){
     const turn=key==='qServicoA'?'A':'B';
     // Não alterar o snapshot; operar somente sobre cópias exibidas.
     rows=rows.map(x=>({...x}));
     const swaps=await permutas(date);
     if(ctx.requestId!==serial)return;
     const somenteExtras=rows.length>0&&rows.every(r=>
       normal(r.tipo_servico||r.origem||r.complemento).includes('EXTRA')
       &&!normal(r.tipo_servico||r.origem||'').includes('ORDINARIO'));
     const semOrdinarios=rows.length===0||somenteExtras;
     if(semOrdinarios){
       const aviso=document.createElement('section');
       aviso.setAttribute('role','status');
       aviso.style.cssText='padding:12px 14px;margin:0 0 12px;border:1px solid #d49e45;border-radius:10px;background:#fff9ed;color:#713f12;font-weight:600;line-height:1.5';
       aviso.textContent='DADOS INCOMPLETOS: nenhuma escala ordinária ativa está disponível no espelho Online para este turno. Os GCMs relacionados abaixo são apenas as Extras já recebidas; não representam todo o efetivo do Desktop. Aguardando a reconciliação da fila Modelo B.';
       ctx.list.appendChild(aviso);
       ctx.meta.textContent='Data de referência: '+fmt(date)+' · PARCIAL — '+rows.length+' registro(s) de Extras/serviços disponíveis';
     }
     permutaDisplay(rows,swaps,turn,ctx.list);
     for(const r of rows){
       const nature=normal(r.tipo_servico||r.origem||r.complemento);
       const tipo=nature.includes('EXTRA')?(nature.includes('ORDINARIO')?'ORDINÁRIO + EXTRA':'EXTRA'):'ORDINÁRIO';
       const it=panel(ctx.list,clean(r.nome),clean(r.complemento),tipo);if(r.justificado_permuta===true)green(it);
     }
     if(!rows.length)empty(ctx.list,'Nenhum serviço confirmado neste turno na réplica Online.');
     const snap=await snapshotPermutas(date);if(ctx.requestId!==serial)return;markDrivers(ctx.list,snap,turn);showSwapStatus(ctx.list,snap,turn);
     return;
   }
   items(ctx.list,rows);
 }
 async function extraTurn(turn,date,ctx){
   const data=await extras(date);
   if(ctx.requestId!==serial)return;
   if(data?.data===date&&Array.isArray(data.extrasA)&&Array.isArray(data.extrasB))document.dispatchEvent(new CustomEvent('gcmbs:extras-confirmadas-r13',{detail:data}));
   const list=turn==='A'?data.extrasA:data.extrasB;
   if(!Array.isArray(list))throw new Error('Consulta de Extras não retornou lista do turno '+turn+'.');
   const swaps=(await permutas(date)).filter(p=>p.tipo==='EXTRA'&&normal(p.turno)===turn);
   if(ctx.requestId!==serial)return;
   const effectiveList=list.map(r=>({...r}));
   for(const p of swaps){const matches=effectiveList.filter(r=>normal(r.nome||r.nome_guerra)===normal(p.guarda_original)&&(!p.posto||normal(r.complemento||r.descricao||'').includes(normal(p.posto))));
     if(matches.length===1){const r=matches[0];r.nome=p.guarda_efetivo;r.guarda_id=p.guarda_efetivo_id||r.guarda_id;r.complemento=clean(r.complemento||r.descricao)+' · PERMUTA: substitui '+p.guarda_original;r.justificado_permuta=p.justificado===true;}
   }
   const grouped=new Map();
   for(const r of effectiveList){
     const name=clean(r.nome||r.nome_guerra||'GCM');
     const k=Number(r.guarda_id)>0?'ID:'+Number(r.guarda_id):normal(name);
     if(!grouped.has(k))grouped.set(k,{name,parts:[],justificado:false});
     if(r.justificado_permuta===true)grouped.get(k).justificado=true;
     const type=normal(r.origem).includes('EVENTO')?'Evento':normal(r.origem).includes('MANUAL')?'Manual':'Automática';
     const detail=type+' · '+clean(r.complemento||r.descricao||'Extra');
     if(!grouped.get(k).parts.includes(detail))grouped.get(k).parts.push(detail);
   }
   ctx.list.replaceChildren();
   noteMeta(ctx.meta,date,grouped.size,'Turno '+turn+' · '+list.length+' designação(ões)');
   if(!grouped.size){empty(ctx.list,'Nenhuma Extra consta no espelho Online para este turno. A sincronização com o Desktop pode estar pendente.');return}
   for(const p of [...grouped.values()].sort((a,b)=>a.name.localeCompare(b.name,'pt-BR'))){const el=panel(ctx.list,p.name,p.parts.join(' · '),'SERVIÇO EXTRA · TURNO '+turn);if(p.justificado)green(el);}
   const snap=await snapshotPermutas(date);if(ctx.requestId!==serial)return;showSwapStatus(ctx.list,snap,turn);
 }
 async function open(id){
   const date=day();
   if(!/^\d{4}-\d{2}-\d{2}$/.test(date))return;
   const key=id==='__extra_a__'?'Extra A':id==='__extra_b__'?'Extra B':id==='__postos_total__'?'Postos cadastrados':titleOf(id);
   const ctx=modal(key,date),current=++serial;
   ctx.requestId=current;
   try{
     if(id==='__extra_a__'||id==='__extra_b__')await extraTurn(id==='__extra_a__'?'A':'B',date,ctx);
     else if(id==='__postos_total__')await registeredPosts(date,ctx);
     else await detailsFor(id,date,ctx);
   }catch(e){
     if(current!==serial)return;
     ctx.meta.textContent='Data de referência: '+fmt(date)+' · Falha de consulta';
     ctx.list.replaceChildren();
     empty(ctx.list,'Não foi possível consultar este indicador: '+clean(e?.message||e));
   }
 }
 document.addEventListener('keydown',e=>{
   if(e.key==='Escape'&&!q('#quadroModal')?.classList.contains('hidden')){
     serial++;
     q('#quadroModal')?.classList.add('hidden');
   }
 },true);
 document.addEventListener('click',e=>{
   const t=e.target;
   const btn=t?.closest?.('.gc118-main button.gc118-metric, .gc118-main button.gc118-bar-col');
   if(!btn||!btn.closest('.gc118-main')||btn.dataset.gc118Id==='__detalhes_frota__')return;
   const key=btn.dataset.gc118Id||btn.dataset.source;
   if(!key)return;
   e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
   open(key).catch(err=>console.warn('[GCMBS V394] detalhe:',err));
 },true);
})();


