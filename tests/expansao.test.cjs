const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
for(const f of["grelha","portugal","gravacao","simulacao","urbanismo"])require("../"+f+".js");
const{LisboaGrelha:GR,LisboaPortugal:PT,LisboaGravacao:GRAV,LisboaSimulacao:SIM,LisboaUrbanismo:URB}=globalThis;
const pais=JSON.parse(fs.readFileSync("dados/portugal.json","utf8"));

test("a grelha mantém os índices de Lisboa e acrescenta blocos contíguos",()=>{
 const g=GR.criar();
 assert.equal(g.em(5,7),7*256+5);
 assert.equal(g.em(256,0),-1);
 assert.equal(g.adicionar(6,0),false,"não encostado");
 assert.equal(g.adicionar(1,1),false,"Lisboa já está aberta");
 assert.equal(g.adicionar(4,0),true);
 assert.equal(g.adicionar(4,0),false);
 assert.equal(g.total,65536+4096);
 assert.equal(g.em(256,0),65536);
 assert.equal(g.em(255,0)+1,256,"o vizinho de Lisboa continua o mesmo");
 for(const i of[0,65535,65536,65536+4095])assert.equal(g.em(g.coluna(i),g.linha(i)),i);
 assert.equal(g.adicionar(-1,0),true);
 assert.equal(g.coluna(g.em(-1,0)),-1);
});

test("o tráfego atravessa a fronteira entre Lisboa e um bloco novo",()=>{
 const g=GR.criar();g.adicionar(4,0);
 const estrada=new Set();for(let x=250;x<=262;x++)estrada.add(g.em(x,10));
 const casa=g.em(250,11),emprego=g.em(262,11);
 const r=SIM.atribuirTrafego(new Map([[casa,new Map([[emprego,10]])]]),i=>estrada.has(i),g);
 assert.equal(r.semRota,0);assert.equal(r.viagens,10);
 assert.equal(r.rotas[0].celulas.length,13);
});

test("as coordenadas geográficas vão e voltam",()=>{
 for(const[lat,lon]of[[38.7223,-9.1393],[41.15,-8.61],[37.02,-7.93]]){
  const[a,b]=PT.geografico(...PT.mundo(lat,lon));
  assert.ok(Math.abs(a-lat)<1e-6&&Math.abs(b-lon)<1e-6);
 }
});

test("Portugal continental: Porto e Évora são terra, o oceano não",()=>{
 for(const[lat,lon,dentro]of[[41.15,-8.61,true],[38.57,-7.91,true],[38.5,-10.2,false],[40.4,-3.7,false]])
  assert.equal(PT.dentro(pais.aneis,...PT.mundo(lat,lon)),dentro,lat+","+lon);
});

test("a máscara de um bloco concorda com o contorno do país",()=>{
 const[x,y]=PT.mundo(38.57,-7.91),m=PT.mascara(pais,PT.blocoDe(x),PT.blocoDe(y));
 assert.ok(PT.temTerra(m));
 const mar=PT.mundo(38.5,-10.2);
 assert.equal(PT.temTerra(PT.mascara(pais,PT.blocoDe(mar[0]),PT.blocoDe(mar[1]))),false);
});

test("o preenchimento conta residenciais e apresenta valores pequenos sem os arredondar a zero",()=>{
 const T=[1,0,0,0];
 const progresso=PT.preenchimento([0,1,2,3],T,()=>true);
 assert.equal(progresso,.25,"uma quadrícula residencial conta como construção");
 assert.equal(PT.formatarPercentagem(progresso),"25,0");
 assert.equal(PT.formatarPercentagem(.0004),"0,04","um residencial numa zona grande não deve aparecer como 0%");
 assert.equal(PT.formatarPercentagem(0),"0,0");
});

test("o preenchimento conta só o terreno construível",()=>{
 const T=[1,0,4,0];
 assert.equal(PT.preenchimento([0,1,2,3],T,()=>true),.5);
 assert.equal(PT.preenchimento([0,1,2,3],T,i=>i!==1&&i!==3),1);
});

test("a proteção turística aplica-se por coordenadas fora da grelha original",()=>{
 assert.equal(URB.pontoProtegido(-933,-8500),true);
 assert.equal(URB.pontoProtegido(20000,20000),false);
});

const cidade={din:1,divida:0,taxa:9,mes:3,q:[[5,1,1]]};
test("gravações antigas continuam válidas e a exportação volta a importar-se",()=>{
 assert.deepEqual(GRAV.importar(JSON.stringify(cidade)),{...cidade,blocos:[]});
 assert.deepEqual(GRAV.importar(GRAV.exportar({...cidade,blocos:[[4,0]]})).blocos,[[4,0]]);
 assert.throws(()=>GRAV.importar("lixo"));
 assert.throws(()=>GRAV.importar('{"din":1}'));
 assert.throws(()=>GRAV.importar(JSON.stringify({...cidade,q:[[1,99,0]]})));
});

const falsoLocal=(inicial={})=>{const m={...inicial};return{m,getItem:k=>m[k]??null,setItem:(k,v)=>m[k]=v,removeItem:k=>delete m[k]}};
const falsaBase=()=>{let v;return{ler:async()=>v,escrever:async x=>{v=x},apagar:async()=>{v=undefined}}};

test("a cidade do localStorage passa para a base e prevalece a mais recente",async()=>{
 const local=falsoLocal({"lisboa3d-cidade":JSON.stringify(cidade)});let t=100;
 const a=GRAV.criarArmazem({base:falsaBase(),local,agora:()=>t});
 assert.equal((await a.ler()).mes,3);
 await a.escrever({...cidade,mes:4});
 assert.equal((await a.ler()).mes,4);
 await a.apagar();assert.equal(await a.ler(),null);
});

test("sem IndexedDB, ou se falhar, grava no localStorage",async()=>{
 const local=falsoLocal();
 const partida={ler:async()=>{throw new Error("x")},escrever:async()=>{throw new Error("x")}};
 for(const base of[null,partida]){
  const a=GRAV.criarArmazem({base,local});await a.escrever(cidade);assert.equal((await a.ler()).din,1);
 }
});
