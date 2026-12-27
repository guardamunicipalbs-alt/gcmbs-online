/* GCMBS V365 - evidencias de contato Desktop no Online; consulta autenticada 30min. */
(()=>{
'use strict';
if(window.__GCMBS_STATUS_DESKTOP_V365__)return;
window.__GCMBS_STATUS_DESKTOP_V365__=true;
const API='https://cxtayxzvilqrfczjlufk.supabase.co/functions/v1/gcmbs-sync-status-v156';
const WINDOW=1800000;
let latestAt=0,loading=false,sessionKey='',lastMarkers=null;
function holder(){
 const head=document.querySelector('.brand-head');
 if(!head)return null;
 let div=document.getElementById('gc365-status');
 if(!div){div=document.createElement('small');div.id='gc365-status';div.style.cssText='display:block;margin-top:4px;font-size:11px;line-height:1.3;max-width:380px;color:inherit';div.textContent='Desktop: verificacao ainda nao realizada';head.appendChild(div);}
 return div;
}
function formatDate(v){
 if(!v)return '';
 const t=new Date(v);if(!Number.isFinite(t.getTime()))return '';
 return new Intl.DateTimeFormat('pt-BR',{timeZone:'America/Fortaleza',dateStyle:'short',timeStyle:'short'}).format(t);
}
async function read(force=false){
 const el=holder(),token=localStorage.getItem('gcmbs.mobile.token')||'';
 if(!el||!token){if(el)el.textContent='Desktop: entre para consultar o estado';return;}
 if(sessionKey!==token){latestAt=0;sessionKey=token;lastMarkers=null;}
 if(loading||(!force&&Date.now()-latestAt<WINDOW))return;
 loading=true;latestAt=Date.now();
 try{
  const response=await fetch(API,{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({action:'sync_status'}),cache:'no-store'});
  if(!response.ok)throw Error('Consulta indisponivel ('+response.status+')');
  const body=await response.json();
  if(body?.success!==true||!body?.sincronizacao)throw Error('Resposta incompleta');
  const s=body.sincronizacao,at=formatDate(s.ultimo_contato_desktop||s.ultima_sincronizacao);
  const verified=s.checkpoint_verificado===true;
  if(token!==localStorage.getItem('gcmbs.mobile.token'))return;
  const ev=s.evidencias_r22||{},mb=s.modelo_b||{},cycle=formatDate(mb.ciclo_inicio||ev.ciclo_inicio),closed=formatDate(mb.ciclo_encerrado),pending=Number(s.pendentes),conflicts=Number(s.conflitos_abertos);
  const labels={ENCERRADO:'encerrado',EM_EXECUCAO:'em execução',SEM_ENCERRAMENTO:'sem encerramento confirmado',SEM_CICLO:'sem ciclo'};
  el.textContent='Desktop: '+(at||'não confirmado')+' | Modelo B '+(mb.origem||'')+' '+(labels[mb.estado]||'sem confirmação')+(closed?' · '+closed:cycle?' · '+cycle:'')+' | '+(Number.isFinite(conflicts)?conflicts+' conflito(s) | ':'')+(verified?'checkpoint verificado':'paridade não certificada');
  el.title='Início '+(cycle||'não confirmado')+' · Próximo automático previsto '+(formatDate(mb.proximo_previsto)||'não confirmado')+' · Forms check-list '+(formatDate(mb.checklists_em)||'não confirmado')+' · Forms permutas '+(formatDate(mb.permutas_em)||'não confirmado')+(Number.isFinite(pending)?' · '+pending+' alterações pendentes':'');
  // Mesma leitura de 30 minutos. Atualiza caches de consulta sem iniciar sincronização.
  const markers={checklists:Number(Date.parse(mb.checklists_em)),permutas:Number(Date.parse(mb.permutas_em)),registros:Number(Date.parse(mb.registros_em)),ciclo:Number(Date.parse(mb.ciclo_encerrado))};
  const changed=Object.keys(markers).filter(k=>Number.isFinite(markers[k])&&(!lastMarkers||!Number.isFinite(lastMarkers[k])||markers[k]>lastMarkers[k]));
  if(changed.length){lastMarkers={...lastMarkers,...Object.fromEntries(Object.keys(markers).filter(k=>Number.isFinite(markers[k])).map(k=>[k,Math.max(markers[k],lastMarkers?.[k]||0)]))};window.dispatchEvent(new CustomEvent('gcmbs:modelo-b-publicacao-r17',{detail:{changed}}));}
 }catch(error){if(token===localStorage.getItem('gcmbs.mobile.token'))el.textContent='Estado da sincronização indisponível (sem alterar os dados)';}
 finally{loading=false;}
}
function boot(){
 holder();setTimeout(()=>read(),1000);
 setInterval(()=>read(),WINDOW);
 document.addEventListener('click',e=>{if(e.target?.closest?.('#entrar,#sair')){sessionKey='';latestAt=0;lastMarkers=null;setTimeout(()=>read(),1600);}},true);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();
