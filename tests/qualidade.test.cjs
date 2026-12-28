const test=require("node:test");
const assert=require("node:assert/strict");
const{detetarQualidade,NIVEIS_QUALIDADE}=require("../qualidade.js");
test("a deteção automática escolhe o nível pelo equipamento",()=>{
 assert.equal(detetarQualidade({nucleos:16,memoria:8}),"alta");
 assert.equal(detetarQualidade({nucleos:6,memoria:8}),"media");
 assert.equal(detetarQualidade({nucleos:4,memoria:8}),"baixa");
 assert.equal(detetarQualidade({nucleos:16,memoria:8,tatil:true}),"baixa");
 assert.equal(detetarQualidade({nucleos:16,memoria:8,grafica:"SwiftShader"}),"baixa");
 for(const n of Object.values(NIVEIS_QUALIDADE))assert.ok(n.pixel<=2);
});
