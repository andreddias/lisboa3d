const test=require("node:test");
const assert=require("node:assert/strict");
require("../pesquisa.js");
require("../simulacao.js");
const{agrupar}=globalThis.LisboaPesquisa;

test("junta objetos repetidos com o mesmo nome e mantém o primeiro",()=>{
 const r=agrupar([{nome:"Lisboa Oriente",x:0,y:0,id:1},{nome:"Lisboa-Oriente",x:50,y:0},{nome:"Lisboa Oriente",x:120,y:30},{nome:"Oriente",x:0,y:0}]);
 assert.equal(r.length,2);assert.equal(r[0].id,1);
});
test("junta troços seguidos de uma ponte, mesmo fora de ordem",()=>{
 const r=agrupar([0,2400,1200].map(y=>({nome:"Ponte 25 de Abril",x:0,y})));
 assert.equal(r.length,1);
});
test("locais distantes com o mesmo nome continuam separados",()=>{
 assert.equal(agrupar([{nome:"Rua A",x:0,y:0},{nome:"Rua A",x:5000,y:0}]).length,2);
});
test("a renda segue o fator da freguesia e o tráfego devolve rotas",()=>{
 const S=globalThis.LisboaSimulacao,c=[{casa:0,ativo:false,salario:0}];
 S.economia(c,9,()=>40,()=>2);assert.equal(c[0].renda,820);
 const t=S.atribuirTrafego(new Map([[0,new Map([[3,5]])]]),i=>i<4,8);
 assert.deepEqual(t.rotas[0].celulas,[0,1,2,3]);
});
