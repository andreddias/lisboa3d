// Calcula o tráfego fora da thread principal para o mapa não encravar em cidades grandes.
importScripts("grelha.js","simulacao.js");
onmessage=({data:{id,od,vias,blocos,capacidadeVia}})=>{
 const g=LisboaGrelha.criar();for(const[kx,ky]of blocos)g.adicionar(kx,ky);
 const r=LisboaSimulacao.atribuirTrafego(od,i=>vias[i]===1,g,{capacidadeVia});
 postMessage({id,r},[r.carga.buffer]);
};
