// Horários FICTÍCIOS para as paragens: não usam dados reais nem tempo real.
(function(root){
  const INTERVALOS={metro:[4,8],tram:[8,15],bus:[8,20],train:[10,30]};
  // Próximas partidas, sempre iguais para a mesma paragem. Sem serviço entre a 1h e as 6h.
  function proximos(paragem,modo,minutos,quantos=3){
    let semente=0;for(const c of String(paragem))semente=(semente*31+c.charCodeAt(0))>>>0;
    const[min,max]=INTERVALOS[modo]||INTERVALOS.bus,passo=min+semente%(max-min+1),inicio=6*60+semente%passo;
    const horas=[];
    for(let dia=0;dia<2&&horas.length<quantos;dia++)
      for(let t=inicio+dia*1440;t<=25*60+dia*1440&&horas.length<quantos;t+=passo)
        if(t>=minutos)horas.push(String(Math.floor(t/60)%24).padStart(2,"0")+":"+String(t%60).padStart(2,"0"));
    return horas;
  }
  root.LisboaHorarios={proximos};
})(globalThis);
