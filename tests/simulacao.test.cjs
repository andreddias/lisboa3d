const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
require("../simulacao.js");
require("../reclamacoes.js");
const S=globalThis.LisboaSimulacao;

const cidade=(L,itens)=>{const T=new Uint8Array(L*L),nv=new Uint8Array(L*L);for(const[i,t,n]of itens){T[i]=t;nv[i]=n??1}return{T,nv}};

test("as 24 freguesias cobrem pontos conhecidos",()=>{
 const{freguesias}=JSON.parse(fs.readFileSync(__dirname+"/../dados/freguesias.json","utf8"));
 assert.equal(freguesias.length,24);
 const mapa=S.mapaFreguesias(freguesias,256,64);
 assert.equal(new Set(mapa).size,25);
});

test("cidadãos seguem a capacidade das casas e mantêm a identidade",()=>{
 const{T,nv}=cidade(8,[[0,1,1]]);
 const a=S.sincronizarCidadaos([],T,nv);
 assert.equal(a.length,20);
 nv[0]=2;const b=S.sincronizarCidadaos(a,T,nv);
 assert.equal(b.length,60);assert.equal(b[0],a[0]);
 T[0]=0;assert.equal(S.sincronizarCidadaos(b,T,nv).length,0);
});

test("o mercado de trabalho não ultrapassa os postos existentes",()=>{
 const{T,nv}=cidade(8,[[0,1,2],[3,2,1]]);
 const c=S.sincronizarCidadaos([],T,nv);
 S.mercadoTrabalho(c,T,nv,8);S.mercadoTrabalho(c,T,nv,8);
 assert.equal(c.filter(x=>x.emprego>=0).length,10);
});

test("o tráfego divide-se por rotas alternativas quando uma satura",()=>{
 const L=5,via=new Set([0,1,2,3,4,10,11,12,13,14,5,9]);
 const od=new Map([[0,new Map([[4,1000]])]]);
 const r=S.atribuirTrafego(od,i=>via.has(i),L,{capacidadeVia:100});
 assert.equal(r.viagens,1000);assert.equal(r.semRota,0);
 assert.ok(r.carga[2]>0&&r.carga[12]>0);
});

test("viagens sem estrada são contadas como sem rota",()=>{
 const r=S.atribuirTrafego(new Map([[0,new Map([[15,7]])]]),()=>false,8);
 assert.equal(r.semRota,7);
});

test("orçamento participativo em janeiro e eleições ao fim de 4 anos",()=>{
 const g=S.governoInicial();
 S.mesGoverno(g,12,{satisfacao:60});
 assert.equal(g.propostas.length,3);
 assert.equal(g.propostas.reduce((s,p)=>s+p.votos,0),100);
 g.aprovacao=10;S.mesGoverno(g,48,{satisfacao:0,taxa:20});
 assert.equal(g.eleicoes[0].venceu,false);assert.equal(g.semEmprestimoAte,60);
});

test("saves antigos sem governo recebem valores por omissão",()=>{
 assert.equal(S.normalizarGoverno(undefined).orcamento.saude,100);
});

test("as reclamações usam o nome da freguesia quando existe",()=>{
 const p=globalThis.LisboaReclamacoes.avaliar([{indice:0,residentes:1,problemas:["agua"]}],{},8,()=>"Belém");
 assert.equal(p[0].local,"Belém");
});
