export function calculateDoors(input){
  const errors=[];
  const required=['width','height','doors','side','center','top','bottom','cup','k','hinges','endDistance'];
  for(const key of required){if(!Number.isFinite(input[key]))errors.push(`Informe ${key}.`);}
  if(errors.length)return{errors};
  if(input.width<=0||input.height<=0)errors.push('Largura e altura devem ser maiores que zero.');
  if(!Number.isInteger(input.doors)||input.doors<1||input.doors>20)errors.push('Quantidade de portas deve estar entre 1 e 20.');
  if([input.side,input.center,input.top,input.bottom].some(value=>value<0))errors.push('Folgas não podem ser negativas.');
  if(input.k<3||input.k>8)errors.push('K deve estar entre 3 e 8 mm.');
  if(input.endDistance<=0)errors.push('A distância do topo/base deve ser maior que zero.');
  const overlay=input.mount==='overlay';
  const doorWidth=(input.width+(overlay?2*input.side:-2*input.side)-(input.doors-1)*input.center)/input.doors;
  const doorHeight=input.height+(overlay?(input.top+input.bottom):-(input.top+input.bottom));
  if(doorWidth<=0||doorHeight<=0)errors.push('As medidas resultantes são negativas. Reduza folgas/sobreposições.');
  if(input.endDistance*2>=doorHeight)errors.push('Topo/base não podem ocupar toda a altura da porta.');
  if(errors.length)return{errors};
  const centerHole=input.k+input.cup/2;
  const positions=[];
  if(input.hinges===1)positions.push(doorHeight/2);
  else if(input.hinges===2)positions.push(input.endDistance,doorHeight-input.endDistance);
  else{
    positions.push(input.endDistance);
    const inner=input.hinges-2;
    for(let i=1;i<=inner;i++)positions.push(input.endDistance+(doorHeight-2*input.endDistance)*i/(inner+1));
    positions.push(doorHeight-input.endDistance);
  }
  return{errors,doorWidth,doorHeight,centerHole,hingeCount:input.doors*input.hinges,positions};
}

export function calculateDrawers(input){
  const errors=[];
  const required=['width','height','depth','qty','board','slideClearance','frontSideGap','frontGap','frontTopGap','frontOverlap','grooveDepth','boxHeight'];
  for(const key of required){if(!Number.isFinite(input[key]))errors.push(`Informe ${key}.`);}
  if(errors.length)return{errors};
  if(input.width<=0||input.height<=0||input.depth<=0||input.boxHeight<=0)errors.push('Medidas principais devem ser maiores que zero.');
  if(!Number.isInteger(input.qty)||input.qty<1||input.qty>12)errors.push('Quantidade de gavetas deve estar entre 1 e 12.');
  if(input.board<=0)errors.push('Espessura da caixa deve ser maior que zero.');
  if([input.slideClearance,input.frontSideGap,input.frontGap,input.frontTopGap,input.frontOverlap].some(value=>value<0))errors.push('Folgas e sobreposições não podem ser negativas.');
  const outer=input.width-2*input.slideClearance;
  const inner=outer-2*input.board;
  const inset=input.frontMount==='inset';
  const frontWidth=inset?input.width-2*input.frontSideGap:input.width+2*input.frontOverlap;
  const frontHeight=inset?(input.height-2*input.frontTopGap-(input.qty-1)*input.frontGap)/input.qty:(input.height+2*input.frontOverlap-(input.qty-1)*input.frontGap)/input.qty;
  const crossWidth=outer-2*input.board;
  const bottomWidth=input.bottomMode==='under'?outer:inner+2*input.grooveDepth;
  const bottomDepth=input.bottomMode==='under'?input.depth:input.depth-2*input.board+2*input.grooveDepth;
  if(outer<=0||inner<=0||bottomWidth<=0||bottomDepth<=0||frontWidth<=0||frontHeight<=0)errors.push('A combinação de folgas excede o vão disponível.');
  if(input.boxHeight*input.qty>input.height)errors.push('A altura das caixas empilhadas excede o vão disponível.');
  if(errors.length)return{errors};
  return{errors,outer,inner,crossWidth,bottomWidth,bottomDepth,frontWidth,frontHeight};
}

export function calculateSlidingDoors(input){
  const errors=[];
  const required=['openingWidth','openingHeight','panels','overlap','sideClearance','topClearance','bottomClearance','trackAllowance'];
  for(const key of required){if(!Number.isFinite(input[key]))errors.push(`Informe ${key}.`);}
  if(errors.length)return{errors};
  if(input.openingWidth<=0||input.openingHeight<=0)errors.push('Largura e altura devem ser maiores que zero.');
  if(!Number.isInteger(input.panels)||input.panels<1||input.panels>6)errors.push('Quantidade de folhas deve estar entre 1 e 6.');
  if([input.overlap,input.sideClearance,input.topClearance,input.bottomClearance,input.trackAllowance].some(value=>value<0))errors.push('Medidas não podem ser negativas.');
  const usableWidth=input.openingWidth-2*input.sideClearance;
  const panelWidth=(usableWidth+(input.panels-1)*input.overlap)/input.panels;
  const panelHeight=input.openingHeight-input.topClearance-input.bottomClearance-input.trackAllowance;
  const trackLength=input.openingWidth+2*input.trackAllowance;
  if(panelWidth<=0||panelHeight<=0)errors.push('A combinação de folgas excede o vão disponível.');
  if(errors.length)return{errors};
  return{errors,panelWidth,panelHeight,trackLength,usableWidth};
}

export const formatNumber=(value)=>Number.isFinite(value)?value.toLocaleString('pt-BR',{maximumFractionDigits:1}):'—';
