import {calculateDoors,calculateDrawers,calculateSlidingDoors,formatNumber} from './calculations.mjs';
import {initSchematics} from './schematics.mjs';

const $=id=>document.getElementById(id);
const doorIds=['width','height','doorQty','mount','thickness','side','center','top','bottom','cup','k','hinges','endDistance'];
const drawerIds=['drawerWidth','drawerHeight','drawerDepth','drawerQty','drawerBoard','drawerBoxHeight','slideClearance','frontMount','frontSideGap','frontGap','frontTopGap','frontOverlap','drawerBottomMode','grooveDepth'];
const slidingIds=['slidingWidth','slidingHeight','slidingPanels','slidingOverlap','slidingSide','slidingTop','slidingBottom','slidingTrack'];
const allIds=[...doorIds,...drawerIds,...slidingIds,'projectName'];
const presetsKey='calculadora-moveis-presets-v1';
const stateKey='calculadora-moveis-state-v1';
const historyKey='calculadora-moveis-history-v1';

function number(id){return Number($(id).value);}
function toast(message){
  $('toast').textContent=message;$('toast').classList.add('show');
  clearTimeout(toast.timer);toast.timer=setTimeout(()=>$('toast').classList.remove('show'),2200);
}
function saveState(){
  const state={};
  allIds.forEach(id=>state[id]=$(id).value);
  localStorage.setItem(stateKey,JSON.stringify(state));
  recordHistory();
}
function readHistory(){try{return JSON.parse(localStorage.getItem(historyKey)||'[]');}catch{return[];}}
function recordHistory(){
  const name=$('projectName')?.value.trim();
  if(!name||name==='Sem nome')return;
  const history=readHistory().filter(item=>item.name!==name);
  history.unshift({name,values:Object.fromEntries(allIds.map(id=>[id,$(id)?.value]))});
  localStorage.setItem(historyKey,JSON.stringify(history.slice(0,8)));
  refreshHistory();
}
function refreshHistory(){
  const list=$('historyList');if(!list)return;
  list.innerHTML='<option value="">Recentes</option>';
  readHistory().forEach(item=>list.add(new Option(item.name,item.name)));
}
$('historyList')?.addEventListener('change',()=>{
  const item=readHistory().find(entry=>entry.name===$('historyList').value);
  if(!item)return;
  Object.entries(item.values).forEach(([id,value])=>{if($(id))$(id).value=value;});
  updateAll();toast(`Projeto “${item.name}” carregado`);
});
function loadState(){
  try{
    const state=JSON.parse(localStorage.getItem(stateKey)||'{}');
    allIds.forEach(id=>{if(state[id]!==undefined&&$(id))$(id).value=state[id];});
  }catch{/* ignore invalid local state */}
}

function doorInput(){
  return {width:number('width'),height:number('height'),doors:number('doorQty'),mount:$('mount').value,side:number('side'),center:number('center'),top:number('top'),bottom:number('bottom'),cup:number('cup'),k:number('k'),hinges:number('hinges'),endDistance:number('endDistance')};
}
function updateMountLabels(){
  const overlay=$('mount').value==='overlay';
  $('sideLabel').textContent=overlay?'Sobreposição lateral (mm)':'Folga lateral (mm)';
  $('topLabel').textContent=overlay?'Sobreposição superior (mm)':'Folga superior (mm)';
  $('bottomLabel').textContent=overlay?'Sobreposição inferior (mm)':'Folga inferior (mm)';
}
function calculateAndRenderDoors(){
  updateMountLabels();
  const result=calculateDoors(doorInput());
  if(result.errors.length){
    $('doorErrors').textContent=result.errors.join(' ');
    $('doorStatus').textContent='Revisar medidas';
    ['doorW','doorH','centerHole','hingeCount'].forEach(id=>$(id).textContent='—');
    $('hingePositions').textContent='Corrija os campos destacados.';
    return;
  }
  $('doorErrors').textContent='';
  $('doorStatus').textContent='Calculado automaticamente';
  $('doorW').textContent=`${formatNumber(result.doorWidth)} mm`;
  $('doorH').textContent=`${formatNumber(result.doorHeight)} mm`;
  $('centerHole').textContent=`${formatNumber(result.centerHole)} mm`;
  $('hingeCount').textContent=result.hingeCount;
  $('hingePositions').innerHTML=`<b>Centros das dobradiças do topo:</b><br>${result.positions.map((p,i)=>`${i+1}ª: ${formatNumber(p)} mm`).join(' • ')}`;
  $('doorCutList').textContent=`PORTAS (${doorInput().doors})\nCada porta: ${formatNumber(result.doorWidth)} × ${formatNumber(result.doorHeight)} mm\nCaneco: Ø${doorInput().cup} mm; centro ${formatNumber(result.centerHole)} mm da borda lateral\nDobradiças: ${doorInput().hinges} por porta (${result.hingeCount} no total)\nPosições: ${result.positions.map(p=>formatNumber(p)+' mm').join(', ')}`;
}

function drawerInput(){
  return {width:number('drawerWidth'),height:number('drawerHeight'),depth:number('drawerDepth'),qty:number('drawerQty'),board:number('drawerBoard'),slideClearance:number('slideClearance'),frontMount:$('frontMount').value,frontSideGap:number('frontSideGap'),frontGap:number('frontGap'),frontTopGap:number('frontTopGap'),frontOverlap:number('frontOverlap'),bottomMode:$('drawerBottomMode').value,grooveDepth:number('grooveDepth'),boxHeight:number('drawerBoxHeight')};
}
function calculateAndRenderDrawers(){
  $('grooveField').classList.toggle('hidden',$('drawerBottomMode').value!=='groove');
  const input=drawerInput(),result=calculateDrawers(input);
  if(result.errors.length){
    $('drawerErrors').textContent=result.errors.join(' ');
    $('drawerStatus').textContent='Revisar medidas';
    ['drawerOuterW','drawerFrontW','drawerFrontH','drawerBottomCut'].forEach(id=>$(id).textContent='—');
    $('drawerSummary').textContent='Corrija os campos destacados.';
    return;
  }
  $('drawerErrors').textContent='';
  $('drawerStatus').textContent='Calculado automaticamente';
  $('drawerOuterW').textContent=`${formatNumber(result.outer)} mm`;
  $('drawerFrontW').textContent=`${formatNumber(result.frontWidth)} mm`;
  $('drawerFrontH').textContent=`${formatNumber(result.frontHeight)} mm`;
  $('drawerBottomCut').textContent=`${formatNumber(result.bottomWidth)} × ${formatNumber(result.bottomDepth)} mm`;
  $('drawerSummary').innerHTML=`Caixa externa: ${formatNumber(result.outer)} mm; laterais: ${formatNumber(input.depth)} × ${formatNumber(input.boxHeight)} mm.<br>Frente/traseira: ${formatNumber(result.crossWidth)} × ${formatNumber(input.boxHeight)} mm.<br>Fundo: ${formatNumber(result.bottomWidth)} × ${formatNumber(result.bottomDepth)} mm.`;
  $('drawerCutList').textContent=`GAVETAS (${input.qty})\nPor gaveta:\n2 laterais: ${formatNumber(input.depth)} × ${formatNumber(input.boxHeight)} mm\n1 frente + 1 traseira da caixa: ${formatNumber(result.crossWidth)} × ${formatNumber(input.boxHeight)} mm\n1 fundo: ${formatNumber(result.bottomWidth)} × ${formatNumber(result.bottomDepth)} mm\nFrente/falsa frente: ${formatNumber(result.frontWidth)} × ${formatNumber(result.frontHeight)} mm\nCaixa externa: ${formatNumber(result.outer)} mm`;
}

function calculateAndRenderSliding(){
  const input={openingWidth:number('slidingWidth'),openingHeight:number('slidingHeight'),panels:number('slidingPanels'),overlap:number('slidingOverlap'),sideClearance:number('slidingSide'),topClearance:number('slidingTop'),bottomClearance:number('slidingBottom'),trackAllowance:number('slidingTrack')};
  const result=calculateSlidingDoors(input);
  if(result.errors.length){
    $('slidingErrors').textContent=result.errors.join(' ');
    $('slidingStatus').textContent='Revisar medidas';
    ['slidingPanelW','slidingPanelH','slidingTrackLength','slidingUsableW'].forEach(id=>$(id).textContent='—');
    $('slidingSummary').textContent='Corrija os campos destacados.';
    return;
  }
  $('slidingErrors').textContent='';
  $('slidingStatus').textContent='Calculado automaticamente';
  $('slidingPanelW').textContent=`${formatNumber(result.panelWidth)} mm`;
  $('slidingPanelH').textContent=`${formatNumber(result.panelHeight)} mm`;
  $('slidingTrackLength').textContent=`${formatNumber(result.trackLength)} mm`;
  $('slidingUsableW').textContent=`${formatNumber(result.usableWidth)} mm`;
  $('slidingSummary').innerHTML=`${input.panels} folha(s): ${formatNumber(result.panelWidth)} × ${formatNumber(result.panelHeight)} mm; sobreposição ${formatNumber(input.overlap)} mm por junta.`;
  $('slidingCutList').textContent=`PORTAS DE CORRER (${input.panels})\nVão: ${formatNumber(input.openingWidth)} × ${formatNumber(input.openingHeight)} mm\nFolhas: ${formatNumber(result.panelWidth)} × ${formatNumber(result.panelHeight)} mm cada\nTrilho sugerido: ${formatNumber(result.trackLength)} mm\nSobreposição: ${formatNumber(input.overlap)} mm\nFolgas laterais: ${formatNumber(input.sideClearance)} mm por lado`;
}

function updateAll(){calculateAndRenderDoors();calculateAndRenderDrawers();calculateAndRenderSliding();saveState();}
for(const id of [...doorIds,...drawerIds,...slidingIds]){
  $(id)?.addEventListener('input',updateAll);$(id)?.addEventListener('change',updateAll);
}
$('projectName').addEventListener('input',saveState);

document.querySelectorAll('.tab').forEach(tab=>{
  tab.addEventListener('click',()=>{
    document.querySelectorAll('.tab').forEach(item=>{item.classList.remove('active');item.setAttribute('aria-selected','false');});
    document.querySelectorAll('.tab-panel').forEach(panel=>{panel.classList.remove('active');panel.hidden=true;});
    tab.classList.add('active');tab.setAttribute('aria-selected','true');
    const panel=$(tab.dataset.tab);panel.hidden=false;panel.classList.add('active');
  });
});

function snapshot(){
  const values={};allIds.forEach(id=>values[id]=$(id).value);
  return{app:'Calculadora de Móveis',version:2,values};
}
function presets(){try{return JSON.parse(localStorage.getItem(presetsKey)||'{}');}catch{return{};}}
function refreshPresets(){
  const list=$('presetList');list.innerHTML='<option value="">Presets</option>';
  Object.keys(presets()).sort((a,b)=>a.localeCompare(b,'pt-BR')).forEach(name=>list.add(new Option(name,name)));
}
$('savePreset').addEventListener('click',()=>{
  const name=$('projectName').value.trim();if(!name){toast('Informe o nome do projeto');return;}
  const data=presets();data[name]=snapshot();localStorage.setItem(presetsKey,JSON.stringify(data));refreshPresets();toast('Preset salvo');
});
$('presetList').addEventListener('change',()=>{
  const name=$('presetList').value;if(!name)return;
  const preset=presets()[name]?.values||{};Object.entries(preset).forEach(([id,value])=>{if($(id))$(id).value=value;});
  updateAll();toast(`Preset “${name}” carregado`);
});
$('exportConfig').addEventListener('click',()=>{
  const blob=new Blob([JSON.stringify(snapshot(),null,2)],{type:'application/json'});
  const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=`${($('projectName').value||'calculadora').replace(/[^\w-]+/g,'-')}.json`;a.click();URL.revokeObjectURL(url);
});
$('importConfig').addEventListener('click',()=>$('importFile').click());
$('importFile').addEventListener('change',async()=>{
  const file=$('importFile').files[0];if(!file)return;
  try{const data=JSON.parse(await file.text());if(data.app!=='Calculadora de Móveis'||!data.values)throw new Error();Object.entries(data.values).forEach(([id,value])=>{if($(id))$(id).value=value;});updateAll();toast('Configuração importada');}
  catch{toast('Arquivo inválido');}
});

async function copyText(text,button){try{await navigator.clipboard.writeText(text);toast('Medidas copiadas');}catch{const area=document.createElement('textarea');area.value=text;document.body.append(area);area.select();document.execCommand('copy');area.remove();toast('Medidas copiadas');}}
$('copyDoors').addEventListener('click',()=>copyText($('doorCutList').textContent,$('copyDoors')));
$('copyDrawers').addEventListener('click',()=>copyText($('drawerCutList').textContent,$('copyDrawers')));
$('printDoors').addEventListener('click',()=>window.print());$('printDrawers').addEventListener('click',()=>window.print());
const doorDefaults={width:900,height:645,doorQty:2,mount:'inset',thickness:18,side:2,center:2,top:2,bottom:2,cup:35,k:5,hinges:3,endDistance:100};
const drawerDefaults={drawerWidth:500,drawerHeight:300,drawerDepth:450,drawerQty:1,drawerBoard:15,drawerBoxHeight:120,slideClearance:12.5,frontMount:'inset',frontSideGap:2,frontGap:2,frontTopGap:2,frontOverlap:15,drawerBottomMode:'under',grooveDepth:8};
$('resetDoors').addEventListener('click',()=>{Object.entries(doorDefaults).forEach(([id,value])=>$(id).value=value);updateAll();toast('Valores de portas restaurados');});
$('resetDrawers').addEventListener('click',()=>{Object.entries(drawerDefaults).forEach(([id,value])=>$(id).value=value);updateAll();toast('Valores de gavetas restaurados');});
const slidingDefaults={slidingWidth:2400,slidingHeight:2100,slidingPanels:2,slidingOverlap:30,slidingSide:10,slidingTop:10,slidingBottom:20,slidingTrack:40};
$('resetSliding').addEventListener('click',()=>{Object.entries(slidingDefaults).forEach(([id,value])=>$(id).value=value);updateAll();toast('Valores de correr restaurados');});
$('copySliding').addEventListener('click',()=>copyText($('slidingCutList').textContent,$('copySliding')));
$('printSliding').addEventListener('click',()=>window.print());

let deferredInstallPrompt;
window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();deferredInstallPrompt=event;$('installApp').classList.remove('hidden');});
$('installApp').addEventListener('click',async()=>{if(!deferredInstallPrompt)return;deferredInstallPrompt.prompt();await deferredInstallPrompt.userChoice;deferredInstallPrompt=null;$('installApp').classList.add('hidden');});
window.addEventListener('appinstalled',()=>{$('installApp').classList.add('hidden');toast('App instalado');});

let waitingWorker;
function showUpdate(worker){waitingWorker=worker;$('updateBanner').classList.remove('hidden');}
$('applyUpdate').addEventListener('click',()=>{waitingWorker?.postMessage({type:'SKIP_WAITING'});});
window.addEventListener('controllerchange',()=>window.location.reload());

function updateOnlineStatus(){ $('offlineStatus').textContent=navigator.onLine?'':'Você está offline'; }
window.addEventListener('online',updateOnlineStatus);window.addEventListener('offline',updateOnlineStatus);
if('serviceWorker' in navigator){
  window.addEventListener('load',async()=>{
    try{
      const registration=await navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'});
      if(registration.waiting)showUpdate(registration.waiting);
      registration.addEventListener('updatefound',()=>{
        const worker=registration.installing;
        worker?.addEventListener('statechange',()=>{if(worker.state==='installed'&&navigator.serviceWorker.controller)showUpdate(worker);});
      });
    }catch(error){console.error('Não foi possível registrar o service worker:',error);}
  });
}

loadState();refreshPresets();refreshHistory();updateAll();updateOnlineStatus();initSchematics();
