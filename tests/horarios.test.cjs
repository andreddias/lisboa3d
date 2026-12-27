const test=require("node:test");
const assert=require("node:assert/strict");
require("../horarios.js");
const{proximos}=globalThis.LisboaHorarios;

test("devolve três horas futuras e repetíveis",()=>{
 const a=proximos("Oriente","metro",900);
 assert.equal(a.length,3);assert.ok(a[0]>="15:00");assert.deepEqual(a,proximos("Oriente","metro",900));
});
test("de madrugada mostra o início do serviço",()=>{
 assert.ok(proximos("Oriente","bus",180)[0].startsWith("06:"));
});
test("perto da meia-noite continua para o dia seguinte",()=>{
 assert.equal(proximos("Belém","train",1439).length,3);
});
