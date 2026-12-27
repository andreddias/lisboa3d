const test=require("node:test");
const assert=require("node:assert/strict");
require("../urbanismo.js");
const U=globalThis.LisboaUrbanismo;

test("saves antigos e campos inválidos são normalizados sem falhar",()=>{
 const s=U.normalizarEstado({protegidos:[1,1,-1,"2"],zonas:{"3":{uso:"residencial",densidade:2},"4":{uso:"inventado",densidade:9}}});
 assert.deepEqual(s.protegidos,[1]);assert.deepEqual(s.zonas,{"3":{uso:"residencial",densidade:2}});
 assert.equal(s.versao,1);
});
test("áreas protegidas não podem receber zoneamento nem construção",()=>{
 let s=U.marcarProtecao({},[4,5,5]);
 s=U.definirZona(s,[4,5,6],"residencial",3);
 assert.deepEqual(s.protegidos,[4,5]);assert.equal(s.zonas[4],undefined);
 assert.equal(U.podeConstruir(s,4,1).permitido,false);
 assert.equal(U.podeConstruir(s,6,1).permitido,true);
});
test("uso do solo restringe construções incompatíveis e zona mista aceita todos",()=>{
 const s=U.definirZona({},[1,2],"comercial",2);
 assert.equal(U.podeConstruir(s,1,1).permitido,false);
 assert.equal(U.podeConstruir(s,1,2).permitido,true);
 const m=U.definirZona(s,[2],"misto",3);
 assert.equal(U.podeConstruir(m,2,3).permitido,true);
});
test("evolução não altera área protegida e respeita densidade",()=>{
 const s=U.definirZona(U.marcarProtecao({},[10]),[11],"residencial",1);
 assert.equal(U.avaliarEvolucao({estado:s,indice:10,nivel:1,procura:100}).acao,"manter");
 assert.equal(U.avaliarEvolucao({estado:s,indice:11,nivel:1,procura:100,acessibilidade:100,servicos:100,ambiente:100}).nivel,1);
 assert.equal(U.avaliarEvolucao({estado:s,indice:11,nivel:0,procura:100,acessibilidade:100,servicos:100,ambiente:100}).nivel,1);
});
test("capacidades públicas crescem com os equipamentos construídos",()=>{
 const T=new Uint8Array(8),nv=new Uint8Array(8).fill(1);T[0]=6;T[1]=5;T[2]=11;T[3]=10;T[4]=8;T[5]=9;T[6]=12;T[7]=4;
 const c=U.calcularCapacidades({T,nv});
 assert.equal(c.agua,1200);assert.equal(c.saude,250);assert.equal(c.educacao,180);assert.equal(c.transportes,60);
});
test("economia apresenta receitas, despesas e saldo discriminados",()=>{
 const e=U.calcularEconomia({populacao:100,empregos:50,imposto:10,custosServicos:1000,manutencao:200,juros:100,receitaTransportes:50});
 assert.equal(e.receitas,e.receitaFiscal+e.receitaPrivada+e.receitaTransportes);
 assert.equal(e.despesas,1300);assert.equal(e.saldo,e.receitas-e.despesas);
});
test("indicadores ambientais são limitados e melhoram com espaços verdes",()=>{
 const a=U.calcularAmbiente({industria:70,trafego:70,parques:0});
 const b=U.calcularAmbiente({industria:70,trafego:70,parques:50});
 assert.ok(b.poluicao<a.poluicao);assert.ok(b.qualidadeAmbiental>a.qualidadeAmbiental);
});
test("projetos avançam um mês e terminam",()=>{
 const p=U.criarProjeto({id:1,nome:"Parque",custo:1000,duracao:2});
 const a=U.avancarProjetos([p]);assert.equal(a[0].restante,1);assert.equal(a[0].estado,"em curso");
 const b=U.avancarProjetos(a);assert.equal(b[0].estado,"concluido");
});
test("coordenadas de chunk são contínuas em valores negativos",()=>{
 assert.equal(U.coordenadasChunk(-1,-16385).chave,"-1:-2");
 assert.equal(U.coordenadasChunk(16384,0).chave,"1:0");
});
test("resumo de transportes usa só os dados estáticos fornecidos",()=>{
 const r=U.resumirTransportes({routes:[{agency:"Carris",trips_per_day:10},{agency:"Metro",trips_per_day:4}]});
 assert.equal(r.tempoReal,false);assert.equal(r.rotas,2);assert.equal(r.viagensDia,14);
});

test("orçamento municipal discrimina receitas, despesas e eventos",()=>{
 const o=U.consolidarOrcamento({residencial:100,comercial:50},{saude:20,estradas:10},15);
 assert.equal(o.totalReceitas,165);assert.equal(o.totalDespesas,30);assert.equal(o.saldo,135);
 const negativo=U.consolidarOrcamento({residencial:100},{energia:30},-12);
 assert.equal(negativo.totalReceitas,100);assert.equal(negativo.totalDespesas,42);assert.equal(negativo.saldo,58);
});


test("proteção turística automática cobre um raio de 3 km e não pode ser removida manualmente",()=>{
 assert.equal(U.RAIO_PROTECAO_TURISTICA,3000);
 assert.ok(U.PONTOS_TURISTICOS.some(p=>p.nome==="Arco da Rua Augusta"));
 const indices=U.indicesProtecaoTuristica();
 assert.ok(indices.length>0);
 const arco=U.PONTOS_TURISTICOS.find(p=>p.nome==="Arco da Rua Augusta");
 const dentro=(Math.floor((arco.x+8192)/64)+256*Math.floor((arco.y+8192)/64));
 assert.equal(U.estaProtegido({},dentro),true);
 const fora=0;
 assert.equal(U.estaProtegido({},fora),false);
 const s=U.marcarProtecao({},[dentro],false);
 assert.equal(U.estaProtegido(s,dentro),true);
});
