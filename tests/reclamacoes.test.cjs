const test=require("node:test");
const assert=require("node:assert/strict");
require("../reclamacoes.js");
const motor=globalThis.LisboaReclamacoes;

test("agrupa necessidades reais por tipo e zona e estima residentes afetados",()=>{
 const problemas=motor.avaliar([
  {indice:0,residentes:60,estabelecimentos:1,problemas:["agua","energia"]},
  {indice:1,residentes:40,estabelecimentos:1,problemas:["agua"]}
 ],{habitantes:100,edificios:2,congestionamento:20,poluicao:10},4);
 const agua=problemas.find(x=>x.tipo==="agua");
 assert.equal(agua.residentes,100);
 assert.equal(agua.estabelecimentos,2);
 assert.equal(agua.local,"Sul Oeste");
 assert.equal(problemas.some(x=>x.tipo==="energia"),true);
});

test("gera uma reclamação por problema e não duplica nos meses seguintes",()=>{
 const problema={chave:"agua|Norte Este",tipo:"agua",local:"Norte Este",residentes:80,estabelecimentos:2,gravidade:"baixa"};
 const primeiro=motor.sincronizar([], [problema], 1);
 assert.equal(primeiro.novas.length,1);
 const segundo=motor.sincronizar(primeiro.historico,[problema],2);
 assert.equal(segundo.novas.length,0);
 assert.equal(segundo.ativas.length,1);
 assert.equal(segundo.ativas[0].ultimaAtualizacao,2);
});

test("fecha reclamações quando a necessidade deixa de existir",()=>{
 const problema={chave:"estrada|Sul Oeste",tipo:"estrada",local:"Sul Oeste",residentes:20,estabelecimentos:1,gravidade:"baixa"};
 const aberto=motor.sincronizar([], [problema], 4);
 const fechado=motor.sincronizar(aberto.historico, [], 5);
 assert.equal(fechado.resolvidas.length,1);
 assert.equal(fechado.ativas.length,0);
 assert.equal(fechado.historico[0].estado,"resolvida");
});

test("cria reclamações gerais para níveis elevados de trânsito e poluição",()=>{
 const problemas=motor.avaliar([],{habitantes:500,edificios:30,congestionamento:75,poluicao:55},8);
 assert.deepEqual(problemas.map(x=>x.tipo).sort(),["congestionamento","poluicao"]);
});
