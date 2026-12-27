// Calcula o tráfego fora da thread principal para o mapa não encravar em cidades grandes.
importScripts("simulacao.js");
onmessage=({data:{id,od,vias,L,capacidadeVia}})=>{
 const r=LisboaSimulacao.atribuirTrafego(od,i=>vias[i]===1,L,{capacidadeVia});
 postMessage({id,r},[r.carga.buffer]);
};
