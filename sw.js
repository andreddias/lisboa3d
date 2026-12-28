// Cache para a segunda visita ser rápida. Sobe a versão quando mudarem o relevo, os edifícios ou o contorno.
const DADOS="lisboa3d-dados-v1",CODIGO="lisboa3d-codigo-v1";
self.addEventListener("install",()=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(n=>Promise.all(n.filter(k=>k.startsWith("lisboa3d-")&&k!==DADOS&&k!==CODIGO).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
const guardar=async(nome,pedido,resposta)=>{if(resposta.ok&&resposta.status===200)await(await caches.open(nome)).put(pedido,resposta.clone());return resposta};
self.addEventListener("fetch",e=>{
 const u=new URL(e.request.url);if(e.request.method!=="GET"||u.origin!==location.origin)return;
 const fixo=/\/dados\/(relevo\.bin\.gz|heightmap\.r16|splat\.png|portugal\.json|m_\d+_\d+\.json)$|\/three\.min\.js$|\/img\//.test(u.pathname);
 if(fixo){ // primeiro a cache
  e.respondWith(caches.match(e.request).then(c=>c||fetch(e.request).then(r=>guardar(DADOS,e.request,r))));
 }else{ // primeiro a rede (código e transportes mudam); a cache serve sem ligação
  e.respondWith(fetch(e.request).then(r=>guardar(CODIGO,e.request,r)).catch(async()=>await caches.match(e.request)||Response.error()));
 }
});
