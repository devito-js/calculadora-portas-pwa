const DB_NAME='calculadora-moveis-schematics';
const STORE='files';

function openDb(){
  return new Promise((resolve,reject)=>{
    const request=indexedDB.open(DB_NAME,1);
    request.onupgradeneeded=()=>request.result.createObjectStore(STORE);
    request.onsuccess=()=>resolve(request.result);
    request.onerror=()=>reject(request.error);
  });
}
async function dbGet(key){
  const db=await openDb();
  return new Promise((resolve,reject)=>{
    const tx=db.transaction(STORE,'readonly'),request=tx.objectStore(STORE).get(key);
    request.onsuccess=()=>resolve(request.result);
    request.onerror=()=>reject(request.error);
  });
}
async function dbSet(key,value){
  const db=await openDb();
  return new Promise((resolve,reject)=>{
    const tx=db.transaction(STORE,'readwrite');tx.objectStore(STORE).put(value,key);
    tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error);
  });
}

export function initSchematics(){
  const canvas=document.getElementById('schematicCanvas'),ctx=canvas.getContext('2d');
  const status=document.getElementById('schematicStatus'),color=document.getElementById('schematicColor');
  let tool='pen',base=null,drawing=false,undo=[],redo=[];
  const snapshot=()=>canvas.toDataURL('image/png');
  function pushUndo(){undo.push(snapshot());if(undo.length>30)undo.shift();redo=[];}
  function drawImage(dataUrl){
    return new Promise((resolve,reject)=>{
      const image=new Image();
      image.onload=()=>{ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);const scale=Math.min(canvas.width/image.width,canvas.height/image.height);const w=image.width*scale,h=image.height*scale;ctx.drawImage(image,(canvas.width-w)/2,(canvas.height-h)/2,w,h);resolve();};
      image.onerror=reject;image.src=dataUrl;
    });
  }
  async function restoreComposite(dataUrl){const image=new Image();await new Promise((resolve,reject)=>{image.onload=resolve;image.onerror=reject;image.src=dataUrl;});ctx.clearRect(0,0,canvas.width,canvas.height);ctx.drawImage(image,0,0,canvas.width,canvas.height);}
  function point(event){
    const rect=canvas.getBoundingClientRect();
    return{x:(event.clientX-rect.left)*canvas.width/rect.width,y:(event.clientY-rect.top)*canvas.height/rect.height};
  }
  function setTool(next){
    tool=next;
    document.getElementById('schematicPen').classList.toggle('active-tool',next==='pen');
    document.getElementById('schematicText').classList.toggle('active-tool',next==='text');
  }
  document.getElementById('schematicPen').addEventListener('click',()=>setTool('pen'));
  document.getElementById('schematicText').addEventListener('click',()=>setTool('text'));
  canvas.addEventListener('pointerdown',event=>{
    const p=point(event);
    if(tool==='text'){
      const text=prompt('Texto da anotação:');if(!text)return;
      pushUndo();ctx.fillStyle=color.value;ctx.font='32px system-ui';ctx.fillText(text,p.x,p.y);return;
    }
    pushUndo();drawing=true;canvas.setPointerCapture(event.pointerId);ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.strokeStyle=color.value;ctx.lineWidth=5;ctx.lineCap='round';ctx.lineJoin='round';
  });
  canvas.addEventListener('pointermove',event=>{if(!drawing)return;const p=point(event);ctx.lineTo(p.x,p.y);ctx.stroke();});
  canvas.addEventListener('pointerup',()=>{drawing=false;});
  canvas.addEventListener('pointercancel',()=>{drawing=false;});

  document.getElementById('schematicUndo').addEventListener('click',()=>{
    if(!undo.length)return;redo.push(snapshot());restoreComposite(undo.pop());
  });
  document.getElementById('schematicRedo').addEventListener('click',()=>{
    if(!redo.length)return;undo.push(snapshot());restoreComposite(redo.pop());
  });
  document.getElementById('schematicClear').addEventListener('click',async()=>{
    pushUndo();if(base)await drawImage(base);else{ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);}
  });
  document.getElementById('schematicUpload').addEventListener('change',async event=>{
    const file=event.target.files[0];if(!file)return;
    if(!file.type.startsWith('image/')){status.textContent='Selecione um arquivo de imagem.';return;}
    base=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(file);});
    await drawImage(base);undo=[];redo=[];status.textContent=`Imagem carregada: ${file.name}`;
  });
  document.getElementById('schematicSave').addEventListener('click',async()=>{
    await dbSet('current',{base,composite:snapshot()});status.textContent='Esquema salvo neste dispositivo.';
  });
  document.getElementById('schematicExport').addEventListener('click',()=>{
    const link=document.createElement('a');link.download='esquema-anotado.png';link.href=canvas.toDataURL('image/png');link.click();
  });
  dbGet('current').then(async saved=>{
    if(!saved)return;
    base=saved.base||null;if(saved.composite)await restoreComposite(saved.composite);
    status.textContent='Esquema salvo carregado.';
  }).catch(()=>{});
  ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);
}
