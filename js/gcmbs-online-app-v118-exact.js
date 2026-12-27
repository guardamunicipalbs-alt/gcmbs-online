/* GCMBS V118 — Online + App reconstruídos no padrão exato do Desktop aprovado. */
(()=>{
'use strict';
if(window.__GCMBS_V118_EXACT__) return;
window.__GCMBS_V118_EXACT__=true;

const API='https://cxtayxzvilqrfczjlufk.supabase.co/functions/v1/gcmbs-communication-gateway-v74';
/* V370: hierarquia visual do Quadro no padrao do Desktop. */
const styleId='gcmbs-quadro-desktop-v370';
if(!document.getElementById(styleId)){
 const style=document.createElement('style');style.id=styleId;
 style.textContent=".gc118-main{display:grid!important;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:12px}\n.gc118-main>.gc118-hero{grid-column:1/-1;grid-row:1}\n.gc118-main>.gc118-top{grid-column:1;grid-row:2}\n.gc118-main>.gc118-controls{grid-column:2;grid-row:2}\n.gc118-main>.gc118-section,.gc118-main>.gc118-bottom{grid-column:1/-1}\n.gc118-main .gc118-grid.effective{grid-template-columns:repeat(4,minmax(0,1fr))}\n.gc118-main .gc118-grid.fleet{grid-template-columns:repeat(5,minmax(0,1fr))}\n.gc118-main .gc118-bars{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));align-items:end}\n.gc118-main .gc118-metric{min-width:0}\n.gc118-main .gc118-metric{position:relative;padding-left:52px!important}\n.gc118-main .gc118-metric-icon{position:absolute;left:12px;top:50%;transform:translateY(-50%);display:flex;align-items:center;justify-content:center;width:30px;height:30px;border-radius:9px;background:#e5eefb;color:#1556a9;font-size:18px;font-weight:bold}\n.gc118-main .gc118-metric[data-gc118-id=\"__detalhes_frota__\"] .gc118-metric-value{display:none}\n.gc118-main .gc118-chart{min-width:0;width:100%}\n@media(max-width:1030px){.gc118-main .gc118-grid.fleet{grid-template-columns:repeat(3,minmax(0,1fr))}}\n@media(max-width:720px){.gc118-main{grid-template-columns:minmax(0,1fr)}.gc118-main>.gc118-top,.gc118-main>.gc118-controls{grid-column:1;grid-row:auto}.gc118-main .gc118-grid.effective,.gc118-main .gc118-grid.fleet{grid-template-columns:repeat(2,minmax(0,1fr))}}\n@media(max-width:430px){.gc118-main .gc118-grid.effective,.gc118-main .gc118-grid.fleet{grid-template-columns:1fr}.gc118-main .gc118-bars{gap:3px}}\n/* V380: textos completos em cards de Frota e Efetivo, preservando 5 colunas e responsividade. */\n.gc118-main .gc118-metric{padding-right:10px!important;min-height:72px!important}\n.gc118-main .gc118-metric-label,.gc118-main .gc118-metric small{overflow:visible!important;text-overflow:clip!important;white-space:normal!important;word-break:normal!important;line-height:1.2!important}\n.gc118-main .gc118-grid.fleet .gc118-metric-label{font-size:12px!important}\n.gc118-main .gc118-grid.fleet .gc118-metric small{font-size:10px!important}\n.gc118-main .gc118-grid.fleet .gc118-metric-icon{left:10px!important}\n.gc118-main .gc118-grid.fleet .gc118-metric{padding-left:49px!important}\n";
 document.head.appendChild(style);
}

const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
const text=v=>String(v??'').replace(/\s+/g,' ').trim();
const norm=v=>text(v).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// R16: não usar o zero inicial do DOM oculto como dado confirmado.
let quadroR16=null;
const dateR16=()=>document.querySelector('.gc118-date')?.value||document.getElementById('quadroData')?.value||'';
const tokenR16=()=>localStorage.getItem('gcmbs.mobile.token')||'';
const n=id=>{
 const token=tokenR16(),date=dateR16();
 return token&&quadroR16?.token===token&&quadroR16?.date===date&&Number.isSafeInteger(quadroR16.valores?.[id])?quadroR16.valores[id]:'—';
};
document.addEventListener('gcmbs:quadro-confirmado-r16',e=>{
 const b=e.detail,token=tokenR16();
 if(!token||b?.data!==dateR16())return;
 if(b.erro){quadroR16=null;}else if(b.valores&&Object.values(b.valores).every(x=>Number.isSafeInteger(x)&&x>=0)){
  quadroR16={token,date:b.data,valores:{...b.valores}};
 }else return;
 const main=document.querySelector('.gc118-main');
 if(main){for(const id of ['qAtivos','qAfastados','qFerias','qViaturasTotal','qViaturasDisponiveis','qViaturasUso','qViaturasBaixadas','qViaturasManut'])cardValue(main,id,n(id));renderBars(main,extrasCache.value)}
});
function resetQuadroR16(){quadroR16=null;const main=document.querySelector('.gc118-main');if(main){for(const id of ['qAtivos','qAfastados','qFerias','qViaturasTotal','qViaturasDisponiveis','qViaturasUso','qViaturasBaixadas','qViaturasManut'])cardValue(main,id,'—');renderBars(main,extrasCache.value)}}
window.addEventListener('storage',e=>{if(e.key==='gcmbs.mobile.token'||e.key===null)resetQuadroR16()});
document.addEventListener('click',e=>{if(e.target?.closest?.('#sair'))resetQuadroR16()},true);
const sourceCard=id=>{
  const e=document.getElementById(id);
  return e&&e.closest('[data-quadro-detail],.dashboard-card,button,.card');
};

let refsCache={postos:null,lastAttempt:0};
let extrasCache={date:'',value:0,a:0,b:0,items:[],busy:false,error:''};
const contarGcmsExtras=items=>new Set((Array.isArray(items)?items:[]).map(x=>Number(x.guarda_id)>0?'ID:'+Number(x.guarda_id):'NOME:'+norm(x.nome))).size;
document.addEventListener('gcmbs:extras-confirmadas-r13',e=>{
  const b=e.detail,date=document.querySelector('.gc118-date')?.value||document.getElementById('quadroData')?.value;
  if(!b||b.data!==date||!Array.isArray(b.extrasA)||!Array.isArray(b.extrasB))return;
  const all=[...b.extrasA,...b.extrasB];
  extrasCache={date,value:contarGcmsExtras(all),a:contarGcmsExtras(b.extrasA),b:contarGcmsExtras(b.extrasB),items:all,busy:false,error:'',session:localStorage.getItem('gcmbs.mobile.token'),checkedAt:Date.now()};
  const main=document.querySelector('.gc118-main');if(main)renderBars(main,extrasCache.value);
});


function greeting(){
  const h=new Date().getHours();
  const prefix=h<12?'Bom dia':h<18?'Boa tarde':'Boa noite';
  const name=text(document.getElementById('perfilNome')?.textContent || document.getElementById('headerUsuario')?.textContent || 'GCMBS')
    .split(/\s+/)[0].toUpperCase();
  return `${prefix}, ${name||'GCMBS'}!`;
}

async function api(action,payload={}){
  const token=localStorage.getItem('gcmbs.mobile.token');
  if(!token)throw new Error('Sessão não autenticada.');
  const r=await fetch(API,{
    method:'POST',
    headers:{'Content-Type':'application/json','Authorization':`Bearer ${token}`},
    body:JSON.stringify({action,...payload}),
    cache:'no-store'
  });
  let b={};try{b=await r.json()}catch{}
  if(!r.ok)throw new Error(b.message||`Erro ${r.status}`);
  return b;
}

async function apiExtrasEvento(data){
  const token=localStorage.getItem('gcmbs.mobile.token');

  if(!token){
    throw new Error('Sessão não autenticada.');
  }

  const r=await fetch('https://cxtayxzvilqrfczjlufk.supabase.co/functions/v1/gcmbs-quadro-extras-v68',{
    method:'POST',
    headers:{
      'Content-Type':'application/json',
      'Authorization':'Bearer '+token
    },
    body:JSON.stringify({data:data}),
    cache:'no-store'
  });

  let b={};
  try{b=await r.json()}catch{}

  if(!r.ok){
    throw new Error((b&&b.message)?b.message:('HTTP '+r.status));
  }

  return b;
}
async function loadPostosTotal(){
  if(Number.isFinite(refsCache.postos))return refsCache.postos;
  if(refsCache.lastAttempt&&Date.now()-refsCache.lastAttempt<60000)return null;
  refsCache.lastAttempt=Date.now();
  try{
    const token=localStorage.getItem('gcmbs.mobile.token');
    if(!token)throw new Error('Sessão não autenticada.');
    const response=await fetch('https://cxtayxzvilqrfczjlufk.supabase.co/functions/v1/gcmbs-mobile-api-v6',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+token},body:JSON.stringify({action:'references'}),cache:'no-store'});
    if(!response.ok)throw new Error('Referências indisponíveis: '+response.status);
    const b=await response.json();
    const refs=b?.references||b||{};
    const list=Array.isArray(refs.postos)?refs.postos:[];
    if(list.length){refsCache.postos=list.length;return list.length}
  }catch(e){console.warn('[GCMBS V118] total de postos:',e?.message||e)}
  return null;
}

async function loadExtras(date){
  if(!date)return 0;
  if(extrasCache.date===date&&!extrasCache.busy&&extrasCache.session===localStorage.getItem('gcmbs.mobile.token')&&Date.now()-(extrasCache.checkedAt||0)<(extrasCache.error?60000:1800000))return extrasCache.value;
  if(extrasCache.busy)return extrasCache.value;
  extrasCache.busy=true;
  const session=localStorage.getItem('gcmbs.mobile.token');
  try{
    const b=await apiExtrasEvento(date);
    if(b?.data!==date||!Array.isArray(b.extrasA)||!Array.isArray(b.extrasB))throw new Error('Resposta de extras incompleta ou de outra data.');
    const all=[
      ...(Array.isArray(b?.extrasA)?b.extrasA:[]),
      ...(Array.isArray(b?.extrasB)?b.extrasB:[])
    ];
    const keys=new Set(all.map(x=>String(x?.guarda_id??x?.id??x?.nome??JSON.stringify(x))));
    extrasCache={date,value:keys.size,a:contarGcmsExtras(b?.extrasA),b:contarGcmsExtras(b?.extrasB),items:all,busy:false,error:'',session,checkedAt:Date.now()};
    return keys.size;
  }catch(e){
    console.warn('[GCMBS V118] extras por evento:',e?.message||e);
    extrasCache={date,value:0,a:0,b:0,items:[],busy:false,error:String(e?.message||e),session,checkedAt:Date.now()};
    return 0;
  }
}

function gc118AgruparExtrasEvento(body,turnoFiltro=''){
  const grupos=new Map();
  const adicionar=(turno,item)=>{
    const nome=text(item?.nome||item?.nome_guerra||item?.guarda_nome||'GCM');
    const gid=Number(item?.guarda_id||0);
    const chave=gid>0?'ID:'+gid:'NOME:'+norm(nome);
    if(!chave||chave==='NOME:')return;
    if(!grupos.has(chave))grupos.set(chave,{nome,detalhes:[]});
    const complemento=text(item?.complemento||item?.evento_nome||item?.descricao||'Extra por Evento');
    const detalhe=[`Turno ${turno}`,complemento].filter(Boolean).join(' · ');
    const g=grupos.get(chave);
    if(!g.detalhes.includes(detalhe))g.detalhes.push(detalhe);
  };
  if(!turnoFiltro||turnoFiltro==='A')for(const x of Array.isArray(body?.extrasA)?body.extrasA:[])adicionar('A',x);
  if(!turnoFiltro||turnoFiltro==='B')for(const x of Array.isArray(body?.extrasB)?body.extrasB:[])adicionar('B',x);
  return [...grupos.values()].sort((a,b)=>a.nome.localeCompare(b.nome,'pt-BR'));
}

async function abrirExtrasEvento(data,turno=''){
  const modal=document.getElementById('quadroModal');
  const title=document.getElementById('quadroModalTitulo');
  const meta=document.getElementById('quadroModalMeta');
  const list=document.getElementById('quadroModalLista');
  if(!modal||!title||!meta||!list)return;

  title.textContent=turno?'Extras — Serviço '+turno:'Escalas Extras';
  meta.textContent='Consultando GCMs escalados...';
  list.innerHTML='<div class="empty">Carregando serviços extras por evento...</div>';
  modal.classList.remove('hidden');

  try{
    const body=await apiExtrasEvento(data);
    const grupos=gc118AgruparExtrasEvento(body,turno);
    const designacoes=turno==='A'?(Array.isArray(body?.extrasA)?body.extrasA.length:0):turno==='B'?(Array.isArray(body?.extrasB)?body.extrasB.length:0):((Array.isArray(body?.extrasA)?body.extrasA.length:0)+(Array.isArray(body?.extrasB)?body.extrasB.length:0));
    title.textContent=turno?'Extras — Serviço '+turno:'Escalas Extras';
    meta.textContent=`Data de referência: ${data?data.split('-').reverse().join('/'):'-'} · ${grupos.length} GCM(s) · ${designacoes} designação(ões) por turno`;
    list.innerHTML=grupos.length
      ?grupos.map(g=>`<div class="item"><strong>${esc(g.nome)}</strong><span>${g.detalhes.map(esc).join(' · ')}</span></div>`).join('')
      :'<div class="empty">Nenhum serviço extra consta no Online para este turno e data. A sincronização com o Desktop pode estar pendente.</div>';

    const all=[
      ...(Array.isArray(body?.extrasA)?body.extrasA:[]),
      ...(Array.isArray(body?.extrasB)?body.extrasB:[])
    ];
    extrasCache={date:data,value:new Set(all.map(x=>String(x.guarda_id||x.nome))).size,a:contarGcmsExtras(body?.extrasA),b:contarGcmsExtras(body?.extrasB),items:all,busy:false,error:''};
    const home=$('section[data-view="inicio"]');
    const main=home?$('.gc118-main',home):null;
    if(main)renderBars(main,grupos.length);
  }catch(e){
    console.warn('[GCMBS V118] detalhe de extras por evento:',e?.message||e);
    meta.textContent=`Data de referência: ${data?data.split('-').reverse().join('/'):'-'}`;
    list.innerHTML=`<div class="empty">Não foi possível carregar os GCMs escalados em extras por evento: ${esc(e?.message||e)}</div>`;
  }
}

function clickSource(id){
  try{sourceCard(id)?.click()}catch(_){}
}
async function abrirRelacaoSimples(title,records,show){
 const modal=document.getElementById('quadroModal'),head=document.getElementById('quadroModalTitulo');
 const meta=document.getElementById('quadroModalMeta'),list=document.getElementById('quadroModalLista');
 if(!modal||!head||!meta||!list)return;
 head.textContent=title;meta.textContent=records.length+' registro(s) · consulta somente leitura';
 list.replaceChildren();
 for(const x of records){
  const item=document.createElement('div');item.className='item';
  const name=document.createElement('strong');name.textContent=String(show(x).name||'');
  const info=document.createElement('span');info.textContent=String(show(x).details||'');
  item.append(name,info);list.appendChild(item);
 }
 if(!records.length){const empty=document.createElement('div');empty.className='empty';empty.textContent='Nenhum registro disponível.';list.appendChild(empty);}
 modal.classList.remove('hidden');
}
async function abrirPostosCadastrados(){
 try{
  const response=await api('references'),ref=response.references||response;
  const records=Array.isArray(ref.postos)?ref.postos:[];
  await abrirRelacaoSimples('Postos Operacionais — consulta',records,x=>({name:x.nome||x.descricao||'Posto',details:['Prioridade '+(x.prioridade??'-'),'Mínimo '+(x.quantidade_minima??x.minimo??'-'),'Máximo '+(x.quantidade_maxima??x.maximo??'-')].join(' · ')}));
 }catch(e){alert('Não foi possível consultar os postos: '+(e?.message||e));}
}
/* V407: consulta da frota em cartões; sem escrita ou polling adicional. */
let frotaV407Cache=null;
async function abrirDetalhesFrota(){
 const modal=document.getElementById('quadroModal'),head=document.getElementById('quadroModalTitulo'),meta=document.getElementById('quadroModalMeta'),list=document.getElementById('quadroModalLista');
 if(!modal||!head||!meta||!list)return;
 head.textContent='Detalhes da Frota';meta.textContent='Quilometragem, óleo e licenciamento — somente leitura';list.textContent='Carregando dados sincronizados...';modal.classList.remove('hidden');
 const token=localStorage.getItem('gcmbs.mobile.token');
 const km=v=>{if(v==null||v==='')return null;const s=String(v).trim().replace(/\s*km\s*$/i,'').replace(/\./g,'');return /^\d+$/.test(s)&&Number.isSafeInteger(Number(s))?Number(s):null};
 const fmt=v=>v==null?'Não informado':v.toLocaleString('pt-BR')+' km';
 const date=v=>{let m=String(v??'').match(/^(\d{4})-(\d{2})-(\d{2})/);if(m)return m[1]+'-'+m[2]+'-'+m[3];m=String(v??'').match(/^(\d{2})\/(\d{2})\/(\d{4})/);return m?m[3]+'-'+m[2]+'-'+m[1]:''};
 const key=v=>String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase().replace(/[^A-Z0-9]/g,'');
 const plate=v=>key(String(v??'').toUpperCase().match(/[A-Z]{3}[-\s:]?\d[A-Z0-9]\d{2}/)?.[0]||'');
 try{
  if(!token)throw Error('Sessão não autenticada.');
  if(!frotaV407Cache||frotaV407Cache.token!==token||Date.now()-frotaV407Cache.time>=1800000){
   const vr=await api('entity_list',{entity:'viaturas',limit:150,offset:0});
   if(!Array.isArray(vr.records))throw Error('Cadastro de viaturas indisponível.');
   const vehicles=vr.records.map(x=>x.data||{}),checks=[];
   let checkOk=true,formsOk=false;
   try{for(let offset=0;offset<3000;offset+=150){const r=await api('entity_list',{entity:'checklist_viaturas',limit:150,offset});if(!Array.isArray(r.records))throw Error('Checklist indisponível');checks.push(...r.records.map(x=>x.data||{}));if(r.records.length<150)break;if(offset===2850)checkOk=false;}}catch(e){checkOk=false;}
   try{const r=await fetch('https://cxtayxzvilqrfczjlufk.supabase.co/functions/v1/gcmbs-forms-checklists-read-r1',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:'{}',cache:'no-store'});const f=await r.json();if(r.ok&&f.ok&&Array.isArray(f.registros)){formsOk=true;for(const x of f.registros){const a=x.respostas||[];checks.push({_forms:true,id:x.source_row,viatura:x.viatura||a[4],km:x.quilometragem??a[6],data:x.data_checklist||a[1]||x.enviado_em,hora:x.enviado_em||a[0]});}}}catch(e){}
   frotaV407Cache={token,time:Date.now(),vehicles,checks,checkOk,formsOk};
  }
  if(localStorage.getItem('gcmbs.mobile.token')!==token||head.textContent!=='Detalhes da Frota')return;
  const {vehicles,checks,checkOk,formsOk}=frotaV407Cache;
  const latest=new Map();
  for(const c of checks){const v=vehicles.find(v=>!c._forms&&String(v.id)===String(c.viatura_id))||vehicles.find(v=>c._forms&&((plate(c.viatura)&&plate(c.viatura)===key(v.placa))||key(c.viatura)===key(v.prefixo)));const d=date(c.data),k=km(c.km);if(!v||!d||k==null)continue;const h=String(c.hora||'').match(/\b\d{2}:\d{2}(?::\d{2})?\b/)?.[0]||'00:00';const rank=d+'T'+h.padEnd(8,':00')+'|'+String(c.id??'').padStart(12,'0');if(!latest.has(v.id)||latest.get(v.id).rank<rank)latest.set(v.id,{rank,d,k,forms:c._forms});}
  list.replaceChildren();list.style.maxHeight='min(65vh,620px)';list.style.overflowY='auto';
  const note=document.createElement('p');note.textContent=(!checkOk||!formsOk)?'Atenção: uma fonte de checklists está indisponível ou incompleta. Os valores apresentados podem estar desatualizados.':'Dados consultados nas fontes sincronizadas. Atualização da consulta a cada 30 minutos.';list.append(note);
  const grid=document.createElement('div');grid.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr));gap:13px';list.append(grid);
  const order=['VTR01','VTR02','VTRPMP02','MT03','MT04','VTRPMP01'];const ord=v=>{const i=order.indexOf(key(v.prefixo).replace(/^VTRMT/,'MT'));return i<0?999:i};
  for(const v of [...vehicles].sort((a,b)=>ord(a)-ord(b)||String(a.prefixo).localeCompare(String(b.prefixo),'pt-BR'))){
   const c=latest.get(v.id),u=km(v.km_ultima_troca_oleo),i=km(v.intervalo_troca_oleo_km),p=u!=null&&i>0?u+i:null,m=Number(v.mes_licenciamento);
   const card=document.createElement('article');card.style.cssText='background:#fff;border:1px solid #cbdff3;border-radius:12px;padding:14px;color:#153758';const h=document.createElement('h3');h.textContent=v.prefixo||'Viatura';h.style.cssText='margin:0 0 12px;color:#10365f;font-size:16px';card.append(h);
   const rows=[['KM atual (último check-list)',fmt(c?.k)],['Data do check-list',c?c.d.split('-').reverse().join('/')+(c.forms?' (Forms)':''):'Não informado'],['Intervalo programado',fmt(i>0?i:null)],['KM próxima troca',fmt(p)],['KM da última troca de óleo',fmt(u)],['Mês de licenciamento',Number.isInteger(m)&&m>=1&&m<=12?new Intl.DateTimeFormat('pt-BR',{month:'long',timeZone:'UTC'}).format(new Date(Date.UTC(2026,m-1,1))):'Não informado']];
   for(const [label,value] of rows){const row=document.createElement('div');row.style.cssText='display:flex;justify-content:space-between;gap:12px;margin-bottom:8px;font-size:13px';const l=document.createElement('span'),r=document.createElement('strong');l.textContent=label;r.textContent=value;row.append(l,r);card.append(row);}
   const status=document.createElement('div');const due=p!=null&&c&&c.k>=p;status.style.cssText='padding:9px;border-radius:8px;font-size:12px;background:'+(due?'#ffe9e9':'#fff0d7')+';color:#704d12';status.textContent=!c?'Sem quilometragem válida de check-list.':u==null?'KM da última troca não informado.':u>c.k?'Confira a referência da última troca.':p==null?'Intervalo programado não informado.':due?'Atenção: troca de óleo atingida ou ultrapassada.':'Troca dentro do prazo: faltam '+fmt(p-c.k)+'.';if(c&&u!=null&&u<=c.k&&p!=null&&!due){status.style.background='#ebf8ef';status.style.color='#21643c';}card.append(status);grid.append(card);
  }
  meta.textContent=vehicles.length+' veículo(s) · somente leitura · dados sincronizados';
  if(!vehicles.length)note.textContent='Nenhum veículo disponível.';
 }catch(e){list.textContent='Não foi possível consultar a frota: '+(e?.message||e);}
}
function createMetric(label,id,sub,cls=''){
 const icons={'GCM ativos':'👮','Afastados':'↪','Em férias':'▣','Postos cadastrados':'♧','Frota total':'🚓','Disponíveis':'✓','Em uso':'◉','Em manutenção':'⚙','Detalhes da Frota':'🔧'};
 const icon=icons[label]||'•';
 const b=document.createElement('button');
 b.type='button';
 b.className=`gc118-metric ${cls}`.trim();
 b.dataset.gc118Id=id||'';
 b.innerHTML=`<span class="gc118-metric-icon" aria-hidden="true">${esc(icon)}</span><span class="gc118-metric-label">${esc(label)}</span><b class="gc118-metric-value">${id==='__detalhes_frota__'?'':0}</b><small>${esc(sub)}</small>`;
 b.addEventListener('click',()=>{
   if(id==='__postos_total__')return abrirPostosCadastrados();
   if(id==='__detalhes_frota__')return abrirDetalhesFrota();
   if(id)return clickSource(id);
 });
 return b;
}


// GCMBS R15 — Observações do Dia; leitura autenticada, sem nova rotina de sincronização.
const obsDefsR15={
 permutas:{title:'Permutas',sub:'Trocas na data',icon:'⇄',cls:''},
 checklist:{title:'Check-list',sub:'Inspeções na data',icon:'☑',cls:'green'},
 aniversarios:{title:'Aniversários',sub:'GCMs aniversariando',icon:'🎁',cls:'purple'},
 oficios:{title:'Ofícios',sub:'Demandas na data',icon:'▤',cls:'gold'}
};
const obsEndpointR15='https://cxtayxzvilqrfczjlufk.supabase.co/functions/v1/gcmbs-checklists-history-r15?consulta=observacoes_dia';
let obsStateR15={token:'',day:'',at:0,ttl:0,rows:{},controller:null,loading:false};
const obsTokenR15=()=>localStorage.getItem('gcmbs.mobile.token')||'';
const obsDateR15=main=>{const v=$('.gc118-date',main)?.value||document.getElementById('quadroData')?.value||'';return /^\d{4}-\d{2}-\d{2}$/.test(v)?v:''};
function obsSetTextR15(el,v){if(el&&el.textContent!==String(v))el.textContent=String(v)}
function obsModalActiveR15(){
 const modal=document.getElementById('quadroModal'),id=modal?.dataset.obsDiaR15;
 return id&&obsDefsR15[id]&&!modal.classList.contains('hidden')&&document.getElementById('quadroModalTitulo')?.textContent===obsDefsR15[id].title+' do dia'?id:'';
}
function obsCloseR15(){
 const modal=document.getElementById('quadroModal');
 if(modal?.dataset.obsDiaR15 && obsDefsR15[modal.dataset.obsDiaR15] && document.getElementById('quadroModalTitulo')?.textContent===obsDefsR15[modal.dataset.obsDiaR15].title+' do dia'){
  modal.classList.add('hidden');
  document.getElementById('quadroModalLista')?.replaceChildren();
  obsSetTextR15(document.getElementById('quadroModalMeta'),'');
 }
 if(modal)delete modal.dataset.obsDiaR15;
}
function obsResetR15(){
 obsStateR15.controller?.abort();obsCloseR15();
 obsStateR15={token:'',day:'',at:0,ttl:0,rows:{},controller:null,loading:false};
}
function obsRenderR15(main){
 for(const [id,def] of Object.entries(obsDefsR15)){
  const card=main.querySelector('[data-obs-dia-r15="'+id+'"]');if(!card)continue;
  const r=obsStateR15.rows[id],valid=r?.state==='ok'&&Array.isArray(r.rows);
  const n=valid?String(r.rows.length)+(r.partial?'*':''):'—';
  const sub=valid?(r.partial?'Consulta parcial':def.sub):r?.state==='denied'?'Sem acesso':r?.state==='error'?'Indisponível':obsStateR15.loading?'Consultando…':'Aguardando consulta';
  obsSetTextR15(card.querySelector('.gc118-metric-value'),n);
  obsSetTextR15(card.querySelector('small'),sub);
  const label=def.title+': '+n+', '+sub;
  if(card.getAttribute('aria-label')!==label)card.setAttribute('aria-label',label);
  if(card.title!==label)card.title=label;
 }
}
function obsOpenR15(id,main){
 const def=obsDefsR15[id],modal=document.getElementById('quadroModal'),title=document.getElementById('quadroModalTitulo'),meta=document.getElementById('quadroModalMeta'),list=document.getElementById('quadroModalLista');
 if(!def||!modal||!title||!meta||!list)return;
 const d=obsDateR15(main),token=obsTokenR15(),current=token&&obsStateR15.token===token&&obsStateR15.day===d;
 const r=current?obsStateR15.rows[id]:null;
 modal.dataset.obsDiaR15=id;title.textContent=def.title+' do dia';
 meta.textContent='Data: '+(d?d.split('-').reverse().join('/'):'—')+(r?.state==='ok'?' | '+r.rows.length+(r.rows.length===1?' registro':' registros')+(id==='permutas'?' · inclui não aprovadas':'')+(r.partial?' · consulta parcial':''):'');
 list.replaceChildren();list.style.maxHeight='min(64vh,620px)';list.style.overflowY='auto';
 const empty=msg=>{const e=document.createElement('div');e.className='empty';e.textContent=msg;list.append(e)};
 if(r?.state==='ok'){
  if(!r.rows.length)empty(r.partial?'Nenhum registro localizado. Total não confirmado.':'Nenhum registro na data selecionada.');
  for(const x of r.rows){const item=document.createElement('article'),h=document.createElement('strong'),s=document.createElement('span');item.className='item gc394-item';h.textContent=String(x.title||'Não informado');s.textContent=String(x.detail||'');item.append(h,s);list.append(item)}
 }else if(r?.state==='denied')empty('Consulta reservada ao Comando autorizado.');
 else if(r?.state==='error')empty('Consulta indisponível. Tente novamente.');
 else empty('Consultando…');
 modal.classList.remove('hidden');document.getElementById('quadroModalFechar')?.focus?.();
 if(r?.state==='ok'&&['permutas','checklist'].includes(id)&&window.GCMBSQuadroPermutasR15){
   // Complemento somente na consulta já aberta, sem adicionar temporizador.
   void window.GCMBSQuadroPermutasR15.append(id,d,token,list,()=>obsModalActiveR15()===id&&obsDateR15(main)===d&&obsTokenR15()===token);
 }
}
async function obsRefreshR15(main,force=false){
 const home=main.closest('section[data-view="inicio"]'),app=document.getElementById('appTela'),token=obsTokenR15(),day=obsDateR15(main);
 if(!token||!app||app.classList.contains('hidden')||!home||home.classList.contains('hidden')||!day){
  if(obsStateR15.token||obsStateR15.loading){obsResetR15();obsRenderR15(main)}
  return;
 }
 const same=obsStateR15.token===token&&obsStateR15.day===day;
 if(same&&obsStateR15.loading)return;
 if(same&&!force&&Date.now()-obsStateR15.at<obsStateR15.ttl)return;
 if(!same)obsResetR15();
 const controller=new AbortController(),state={token,day,at:Date.now(),ttl:60000,rows:{},controller,loading:true};
 obsStateR15=state;obsRenderR15(main);
 const valid=()=>obsStateR15===state&&obsTokenR15()===token&&obsDateR15(main)===day&&!home.classList.contains('hidden')&&!app.classList.contains('hidden');
 const mark=stateName=>Object.fromEntries(Object.keys(obsDefsR15).map(k=>[k,{state:stateName,rows:[],partial:false}]));
 const timeout=setTimeout(()=>controller.abort(),12000);
 try{
  const res=await fetch(obsEndpointR15,{method:'POST',cache:'no-store',signal:controller.signal,headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({data:day})});
  if(!valid())return;
  if(res.status===403){state.rows=mark('denied');state.ttl=1800000;return}
  if(!res.ok)throw Error('Consulta indisponível');
  const b=await res.json();
  if(!valid())return;
  if(b?.ok!==true||b.data!==day||b.read_only!==true||!b.results)throw Error('Resposta inválida');
  const next={};
  for(const k of Object.keys(obsDefsR15)){
   const r=b.results[k];
   if(r?.state==='denied'){next[k]={state:'denied',rows:[],partial:false};continue}
   if(r?.state!=='ok'||!Array.isArray(r.rows)||r.rows.some(x=>!x||typeof x.title!=='string'||typeof x.detail!=='string'))throw Error('Resposta incompleta');
   next[k]={state:'ok',rows:r.rows,partial:r.partial===true};
  }
  state.rows=next;state.ttl=1800000;
 }catch(e){if(valid())state.rows=mark('error')}
 finally{
  clearTimeout(timeout);
  if(obsStateR15===state){state.loading=false;state.controller=null;state.at=Date.now();
   if(valid()){obsRenderR15(main);const open=obsModalActiveR15();if(open)obsOpenR15(open,main)}else{obsResetR15();obsRenderR15(main)}
  }
 }
}
window.addEventListener('storage',e=>{if(e.key==='gcmbs.mobile.token'||e.key===null){obsResetR15();const m=$('.gc118-main');if(m)obsRenderR15(m)}});
document.addEventListener('click',e=>{
 if(e.target?.closest?.('#sair')){obsResetR15();const m=$('.gc118-main');if(m)obsRenderR15(m)}
},true);

function makeStructure(home){
  let stash=$('.gc118-source-stash',home);
  if(!stash){
    stash=document.createElement('div');
    stash.className='gc118-source-stash';
    stash.setAttribute('aria-hidden','true');

    // preserva tudo como fonte funcional, sem apagar listeners/IDs/dados
    Array.from(home.children).forEach(ch=>{
      if(!ch.classList.contains('gc118-main'))stash.appendChild(ch);
    });
    home.appendChild(stash);
  }

  let main=$('.gc118-main',home);
  if(main)return main;

  main=document.createElement('div');
  main.className='gc118-main';
  main.innerHTML=`
    <div class="gc118-top">
      <div class="gc118-title"><h1>Quadro Operacional</h1><p>Painel institucional e panorama do dia</p></div>
    </div>
    <div class="gc118-controls">
      <label>Data <input class="gc118-date" type="date"></label>
    </div>
    <section class="gc118-hero">
      <div class="gc118-hero-copy">
        <div class="gc118-kicker">GCMBS · PAINEL INSTITUCIONAL</div>
        <h2></h2>
        <p>Panorama operacional da Guarda Civil Municipal de Brejo Santo, com indicadores reais do efetivo, serviços, postos e frota.</p>
        <div class="gc118-gold"></div>
        <em>Disciplina · Serviço · Proteção</em>
      </div>
    </section>
    <section class="gc118-section">
      <div class="gc118-section-head"><strong>Efetivo e Postos</strong><span>Situação operacional</span></div>
      <div class="gc118-grid effective"></div>
    </section>
    <section class="gc118-section">
      <div class="gc118-section-head"><strong>Frota</strong><span>Disponibilidade e manutenção</span></div>
      <div class="gc118-grid fleet"></div>
    </section>
    <section class="gc118-section gc118-observacoes">
      <div class="gc118-section-head"><strong>Observações do Dia</strong><span>Dados da data selecionada</span></div>
      <div class="gc118-grid effective observacoes"></div>
    </section>
    <div class="gc118-bottom">
      <section class="gc118-chart">
        <div class="gc118-section-head"><strong>Distribuição Operacional</strong><span>Dados da data selecionada</span></div>
        <div class="gc118-bars"></div>
      </section>

    </div>
    <div class="gc381-footer" role="status">Painel operacional · Informações referentes à data selecionada</div>`;
  home.appendChild(main);

  const eff=$('.gc118-grid.effective',main);
  [
    ['GCM ativos','qAtivos','Efetivo cadastrado','', ''],
    ['Afastados','qAfastados','Fora do serviço','red',''],
    ['Em férias','qFerias','Afastamento programado','gold',''],
    ['Postos cadastrados','__postos_total__','Configurações operacionais','green','']
  ].forEach(d=>eff.appendChild(createMetric(...d)));

  const fleet=$('.gc118-grid.fleet',main);
  [
    ['Frota total','qViaturasTotal','Viaturas cadastradas','',''],
    ['Disponíveis','qViaturasDisponiveis','Prontas para emprego','green',''],
    ['Em uso','qViaturasUso','Alocadas na operação','gold','']
  ].forEach(d=>fleet.appendChild(createMetric(...d)));
  // Card de consulta: Cadastro de Viaturas permanece exclusivo do Desktop.
  fleet.appendChild(createMetric('Detalhes da Frota','__detalhes_frota__','Óleo, KM e licenciamento','orange'));
  fleet.appendChild(createMetric('Em manutenção','qViaturasManut','Acompanhamento da frota','red'));


  const obs=$('.gc118-grid.observacoes',main);
  for(const [id,def] of Object.entries(obsDefsR15)){
   const card=createMetric(def.title,'',def.sub,def.cls);
   card.dataset.obsDiaR15=id;
   card.querySelector('.gc118-metric-icon').textContent=def.icon;
   card.querySelector('.gc118-metric-value').textContent='—';
   card.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();void obsRefreshR15(main);obsOpenR15(id,main)});
   obs.append(card);
  }

  const date=$('.gc118-date',main), originalDate=document.getElementById('quadroData');
  if(originalDate)date.value=originalDate.value;
  date.addEventListener('change',()=>{
    if(originalDate){
      originalDate.value=date.value;
      originalDate.dispatchEvent(new Event('input',{bubbles:true}));
      originalDate.dispatchEvent(new Event('change',{bubbles:true}));
    }
    extrasCache.date='';
    for(const id of ['qAtivos','qAfastados','qFerias','qViaturasTotal','qViaturasDisponiveis','qViaturasUso','qViaturasManut'])cardValue(main,id,n(id));
    renderBars(main,extrasCache.value);
    void obsRefreshR15(main);
    setTimeout(update,80);
  });



  return main;
}

function cardValue(main,id,value){
  const b=main.querySelector(`.gc118-metric[data-gc118-id="${id}"] .gc118-metric-value`);
  if(b&&b.textContent!==String(value))b.textContent=String(value);
}

function renderBars(main,extras){
  const data=[
    ['Serviço A',n('qServicoA'),'','qServicoA'],
    ['Serviço B',n('qServicoB'),'green','qServicoB'],
    ['Extra A',extrasCache.error?'—':(extrasCache.a||0),'purple','__extra_a__'],
    ['Extra B',extrasCache.error?'—':(extrasCache.b||0),'purple','__extra_b__'],
    ['Faltas',n('qFaltas'),'red','qFaltas']
  ];
  const max=Math.max(1,...data.map(x=>Number(x[1])||0));
  const box=$('.gc118-bars',main);
  const sig=data.map(x=>x[0]+':'+x[1]).join('|')+'|'+(extrasCache.error||'');
  if(box.dataset.sig===sig)return;
  box.dataset.sig=sig;
  box.innerHTML=data.map(([label,v,cls,id])=>`
    <button type="button" class="gc118-bar-col" data-source="${esc(id)}" title="Abrir ${esc(label)}" aria-label="Consultar ${esc(label)}: ${v} GCM(s)">
      <b>${v}</b><span class="gc118-bar ${cls}" style="height:${Number(v)>0?Math.max(8,Math.round(Number(v)/max*108)):4}px"></span><small>${esc(label)}</small>
    </button>`).join('');
  $$('[data-source]',box).forEach(el=>{
    const fire=e=>{
      e?.preventDefault?.();
      e?.stopPropagation?.();
      if(['__extra_a__','__extra_b__'].includes(el.dataset.source)){
        const data=$('.gc118-date',main)?.value||document.getElementById('quadroData')?.value||'';
        abrirExtrasEvento(data,el.dataset.source==='__extra_a__'?'A':'B');
      }else{
        clickSource(el.dataset.source);
      }
    };
    el.addEventListener('click',fire);
  });
}

async function update(){
  const home=$('section[data-view="inicio"]');
  if(!home||!document.getElementById('qAtivos'))return false;
  home.classList.add('gc118-home');
  document.documentElement.classList.add('gc118-exact');

  const main=makeStructure(home);
  const syncStatus=document.getElementById('gc365-status');
  const titleRow=$('.gc118-top',main);
  if(syncStatus&&titleRow&&!titleRow.contains(syncStatus))titleRow.appendChild(syncStatus);
  const date=$('.gc118-date',main);
  const originalDate=document.getElementById('quadroData');
  if(originalDate&&document.activeElement!==date&&date.value!==originalDate.value)date.value=originalDate.value;

  void obsRefreshR15(main);
  const heroTitle=$('.gc118-hero h2',main);
  if(heroTitle&&heroTitle.textContent!==greeting())heroTitle.textContent=greeting();

  ['qAtivos','qAfastados','qFerias','qViaturasTotal','qViaturasDisponiveis','qViaturasUso','qViaturasBaixadas','qViaturasManut']
    .forEach(id=>cardValue(main,id,n(id)));

  const totalPostos=await loadPostosTotal();
  const postoValue=Number.isFinite(totalPostos)?totalPostos:'—';
  cardValue(main,'__postos_total__',postoValue);

  const extras=await loadExtras(date?.value||originalDate?.value||'');
  renderBars(main,extras);

  // qualquer camada antiga criada depois é mantida invisível pela regra de filhos diretos.
  return true;
}

let busy=false,queued=false;
async function run(){
  if(busy){queued=true;return}
  busy=true;
  try{await update()}catch(e){console.warn('[GCMBS V118]',e)}
  finally{
    busy=false;
    if(queued){queued=false;setTimeout(run,50)}
  }
}

if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run,{once:true});
else run();

[120,350,700,1200,2200,4000].forEach(ms=>setTimeout(run,ms));
let timer=0;
new MutationObserver(()=>{
  clearTimeout(timer);
  timer=setTimeout(run,90);
}).observe(document.documentElement,{childList:true,subtree:true,characterData:true});
// R17: nova publicação detectada na consulta de status já existente.
window.addEventListener('gcmbs:modelo-b-publicacao-r17',()=>{
  obsStateR15.controller?.abort();
  obsStateR15={...obsStateR15,at:0,controller:null,loading:false};
  extrasCache.checkedAt=0;frotaV407Cache=null;
  void run();
});
setInterval(run,1800000);
setInterval(()=>{if((extrasCache.error||!Number.isFinite(refsCache.postos))&&localStorage.getItem('gcmbs.mobile.token'))run()},60000);

console.info('[GCMBS] V118 Online/App no padrão exato do Desktop ativo');
})();

