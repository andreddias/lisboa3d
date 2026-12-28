// Presidente da câmara: quadrados de 64 m sobre o mapa 3D. Grava no browser.
async function iniciarJogo({S,cam,c,alt,classes,alvo,perto,existentes,pais,expansao}){
const L=256,Q=64,MS_MES=120000,CHAVE="lisboa3d-cidade",GR=window.LisboaGrelha,PT=window.LisboaPortugal,GRAV=window.LisboaGravacao,CAP=GR.CAP,G=GR.criar();
let N=G.total;
let reclamacoes=[],boletimMensal=null,orcamentoDetalhado=null,novasReclamacoesMes=0,resolvidasReclamacoesMes=0;
const nomes=["Olhar","Residencial","Comercial","Industrial","Estrada","Central elétrica","Bomba de água","Parque","Polícia","Bombeiros","Escola","Hospital","Lixo","Demolir","Ponte","Zona ribeirinha","Requalificar","Novo bairro"];
const preco=[0,100,100,100,200,8000,5000,1000,3000,3000,4000,8000,4000,0,1200,180,1200,3400],manut=[0,0,0,0,10,800,500,50,500,500,600,1200,500,0,18,8,0,0];
const cores=[0,0x35c04a,0x2f74e8,0xf0c419,0x26262b,0xff8000,0x00cfe0,0x1d7a30,0x23238c,0xd0231c,0x9a4fc4,0xffffff,0x73502c,0,0x8c9298,0x2f9da8,0x3c8b68,0x35c04a];
const SIM=window.LisboaSimulacao,URB=window.LisboaUrbanismo;
let urbanismo=URB.normalizarEstado();
const agua=new Uint8Array(CAP),verde=new Uint8Array(CAP),via=new Uint8Array(CAP),exist=new Uint8Array(CAP),T=new Uint8Array(CAP),nv=new Uint8Array(CAP),luz=new Uint8Array(CAP),cano=new Uint8Array(CAP),fora=new Uint8Array(CAP),turistico=new Uint8Array(CAP);
// índice: coluna = oeste→este, linha = sul→norte
const idx=(x,y)=>G.em(Math.floor((x+8192)/Q),Math.floor((y+8192)/Q));
const cx=i=>(G.coluna(i)+.5)*Q-8192,cy=i=>(G.linha(i)+.5)*Q-8192;
// vizinhos a oeste, este, sul e norte (-1 quando o terreno não está aberto)
const lados=i=>{const x=G.coluna(i),y=G.linha(i);return[G.em(x-1,y),G.em(x+1,y),G.em(x,y-1),G.em(x,y+1)]};
// quadrículas no quadrado de raio r centrado em i
const area=(i,r)=>{const x=G.coluna(i),y=G.linha(i),a=[];for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){const j=G.em(x+dx,y+dy);if(j>=0)a.push(j)}return a};
for(let i=0;i<N;i++){let a=0,v=0;for(let r=0;r<8;r++)for(let k=0;k<8;k++){const q=(((L-1-(i/L|0))*8+r)*2048+(i%L)*8+k)*4;
 if(classes[q+2]>127)a++;else if(classes[q+1]>127)v++}agua[i]=a>16;verde[i]=v>32}
// cidade atual: plantas e ruas reais
const aviso=document.createElement("div");aviso.style.cssText="position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);background:#fff;color:#123;padding:12px 18px;border-radius:10px;z-index:8";document.body.appendChild(aviso);
for(let a=0;a<16;a++){aviso.textContent=`A preparar o jogo… ${Math.round(a/16*100)}%`;
 await Promise.all([...Array(16).keys()].map(async b=>{if(existentes&&!existentes.has(a+"_"+b))return;const r=await fetch(`dados/m_${a}_${b}.json`);if(!r.ok)return;const t=await r.json();
  for(const e of t.b)for(let k=1;k<e.length;k+=2){const i=idx(e[k],e[k+1]);if(i>=0)exist[i]=1}
  for(const e of t.r)for(let k=1;k+3<e.length;k+=2){const n=Math.ceil(Math.hypot(e[k+2]-e[k],e[k+3]-e[k+1])/16)||1;
   for(let s=0;s<=n;s++){const i=idx(e[k]+(e[k+2]-e[k])*s/n,e[k+1]+(e[k+3]-e[k+1])*s/n);if(i>=0)via[i]=1}}}))}
aviso.remove();
let din=100000,divida=0,taxa=9,mes=0,saldo=0,pop=0,ec=0,ei=0,msg="Escolhe uma ferramenta e constrói em terreno livre.",ferr=0,pR=1,pC=1,pI=1,pausado=false,velocidadeSim=1,acumuladorTempo=0;
const protegido=i=>URB.estaProtegido(urbanismo,i)||turistico[i]===1;
const zona=t=>t===1||t===2||t===3||t===15,livre=i=>!protegido(i)&&!fora[i]&&!agua[i]&&!verde[i]&&!via[i]&&!exist[i]&&!T[i],capacidade=SIM.capacidade;
let governo=SIM.governoInicial(),cidadaos=[],resumo={},trafego=null,abastecimento=null;
let freguesias=[],mapaF=new Int8Array(CAP).fill(-1),fonteFreguesias="";
try{const r=await fetch("dados/freguesias.json");if(r.ok){const d=await r.json();freguesias=d.freguesias;fonteFreguesias=d.fonte;mapaF.set(SIM.mapaFreguesias(freguesias,L,Q))}}catch(err){console.warn("Freguesias:",err.message)}
let calibracao=null;
try{const r=await fetch("dados/calibracao.json");if(r.ok)calibracao=await r.json()}catch(err){console.warn("Calibração:",err.message)}
const fatorRenda=i=>{const f=calibracao?.freguesias[freguesias[mapaF[i]]?.nome];return f?f.rendaM2/calibracao.rendaM2Cidade:1};
const eVia=j=>via[j]||T[j]===4||T[j]===14;
const raioDe=(k,base)=>SIM.raioServico(governo,k,base);
function falhas(i){const f=[];if(!cano[i])f.push("agua");if(!luz[i])f.push("energia");if(!viz(i,2,eVia))f.push("estrada");
 if(!viz(i,raioDe("saude",6),j=>T[j]===11))f.push("saude");if(!viz(i,raioDe("seguranca",6),j=>T[j]===8))f.push("seguranca");return f}
function viz(i,r,f){const x=G.coluna(i),y=G.linha(i);let n=0;for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){const j=G.em(x+dx,y+dy);if(j>=0&&f(j))n++}return n}
// desenho
const caixa=new THREE.BoxGeometry(1,1,1),mats={},mat=k=>mats[k]||(mats[k]=new THREE.MeshLambertMaterial({color:k})),objs=new Map(),planoUrbanismo=new THREE.PlaneGeometry(58,58),materiaisUrbanismo=new Map();
const materialUrbanismo=(cor,opacidade)=>{const chave=cor+":"+opacidade;if(!materiaisUrbanismo.has(chave))materiaisUrbanismo.set(chave,new THREE.MeshBasicMaterial({color:cor,transparent:true,opacity:opacidade,depthWrite:false,side:THREE.DoubleSide}));return materiaisUrbanismo.get(chave)};
function desenhar(i){
 if(objs.has(i)){S.remove(objs.get(i));objs.delete(i)}
 const t=T[i],reservado=protegido(i),zonaSolo=urbanismo.zonas[i];if(!t&&!reservado&&!zonaSolo)return;
 const g=new THREE.Group(),x=cx(i),y=cy(i),z=alt(x,y)+(t===14?4:0);
 if(reservado||zonaSolo){const coresZona={residencial:0x35c9a0,comercial:0x4c8ee8,industrial:0xd9a441,misto:0xb477d1,livre:0xd5dce3};const marca=new THREE.Mesh(planoUrbanismo,materialUrbanismo(reservado?0x36c8a4:(coresZona[zonaSolo.uso]||0xd5dce3),reservado?.28:.16));marca.rotation.x=-Math.PI/2;marca.position.set(x,z+1,-y);g.add(marca)}
 if(!t){S.add(g);objs.set(i,g);return;}
 const bl=(dx,dz,l,h,f,k)=>{const m=new THREE.Mesh(caixa,mat(k));m.scale.set(l,h,f);m.position.set(x+dx,z+h/2,-y+dz);m.castShadow=m.receiveShadow=true;g.add(m)};
 const detalhe=(dx,altura,dz,l,h,f,k)=>{const m=new THREE.Mesh(caixa,mat(k));m.scale.set(l,h,f);m.position.set(x+dx,z+altura,-y+dz);g.add(m)};
 if(t===4||t===14){
  const vizinha=j=>j>=0&&j<N&&(via[j]||T[j]===4||T[j]===14);
  const[esq,dir,cima,baixo]=lados(i);
  const E=vizinha(esq),D=vizinha(dir),C=vizinha(cima),B=vizinha(baixo);
  bl(0,0,18,1.3,18,t===14?0x555b60:0x34383b);
  if(E)bl(-20,0,28,1.3,18,t===14?0x555b60:0x34383b);
  if(D)bl(20,0,28,1.3,18,t===14?0x555b60:0x34383b);
  if(C)bl(0,-20,18,1.3,28,t===14?0x555b60:0x34383b);
  if(B)bl(0,20,18,1.3,28,t===14?0x555b60:0x34383b);
  if(E||D)for(const dx of[-20,0,20])bl(dx,0,7,0.18,1,0xe8d78b);
  if(C||B)for(const dz of[-20,0,20])bl(0,dz,1,0.18,7,0xe8d78b);
  // passeios nas margens da estrada
  if(E||D){bl(0,-11,64,.55,2,0xaaa79f);bl(0,11,64,.55,2,0xaaa79f)}
  if(C||B){bl(-11,0,2,.55,64,0xaaa79f);bl(11,0,2,.55,64,0xaaa79f)}
  if(t===14){bl(-29,3,2,1.8,64,0x777d82);bl(29,3,2,1.8,64,0x777d82)}
 }else if(zona(t)&&nv[i]){
  const nivel=nv[i],h=[12,25,43][nivel-1];
  if(t===3){
   bl(0,0,42,h*.55,34, nivel===1?0x999b98:nivel===2?0x858b8c:0x747c80);
   detalhe(0,h*.55+.8,0,44,1.5,36,0x5c6265);
   bl(15,-9,5, h*.9,5,0x777d80);
   if(nivel>1)bl(-13,10,7,h*.72,7,0x85898a);
   if(nivel===3){bl(15,-9,3,7,3,0x9b3b2e);detalhe(15,h*.72,-9,2,2,2,0xe4a05b)}
  }else if(t===15){
   bl(0,0,38,h,34,nivel===1?0xd7e9e7:nivel===2?0xb7d8d5:0x8fc2bf);
   detalhe(0,h+.8,0,40,1.6,36,0x3d7778);
   for(const dx of[-12,0,12])detalhe(dx,h*.55,-17,5,2,1,0xeaf7f4);
   if(nivel===3){bl(0,h+4,18,3,18,0x527f78);detalhe(0,h+6,0,10,1,10,0x9bc7a2)}
  }else{
   const corpo=t===1?(nivel===1?0xe9d9bd:nivel===2?0xd9c8a9:0xc9b99d):(nivel===1?0x83a9c2:nivel===2?0x648eae:0x426f91);
   bl(0,0,nivel===1?29:34,h,nivel===1?27:30,corpo);
   detalhe(0,h+.7,0,nivel===1?31:36,1.2,nivel===1?29:32,t===1?0x9d573b:0x344e63);
   const pisos=nivel===1?3:nivel===2?6:10;
   for(let p=0;p<pisos;p++){
    const yy=3+p*(h/pisos);
    for(const dx of[-10,0,10])detalhe(dx,yy,-14,4,1.5,.7,t===1?0x52616a:0xc8e5f4);
    if(t===1&&nivel>1)detalhe(0,yy-1,-16,24,.6,3,0xb6a58e);
   }
   if(nivel===3){bl(-10,h+1,9,2,9,0x77736b);bl(10,h+1,9,2,9,0x77736b)}
  }
 }else if(t>4&&t!==7&&t!==15){
  const h=t===5?34:t===6?22:t===8||t===9?20:t===10?16:t===11?28:18;
  bl(0,0,38,h,32,cores[t]);
  detalhe(0,h+.75,0,40,1.5,34,0xddd8cc);
  bl(0,-17,8,h+5,8,cores[t]);
  if(t===5){bl(0,-17,5,12,5,0x777b80);detalhe(0,h+9,-17,3,2,3,0xffd166)}
  if(t===6){bl(13,10,12,9,12,0x4c9da6)}
  if(t===9){bl(0,0,5,28,5,0xd9d9d9)}
 }else if(t===7){
  bl(0,0,60,1,60,0x356d38);
  for(const[a,b]of[[-16,-16],[14,-8],[-6,15],[18,18]]){bl(a,b,12,14,12,0x2f6b2a);bl(a,b,3,2,3,0x6d9d45)}
 }else{
  bl(0,0,60,2,60,cores[t]||0x777777);
 }
 S.add(g);objs.set(i,g);
}
function redesenharVizinhos(i){
 for(const j of lados(i))if(j>=0&&(T[j]===4||T[j]===14))desenhar(j);
}
// ---------- zonas novas (blocos fora de Lisboa) ----------
const indicesBloco=n=>Array.from({length:GR.B},(_,k)=>GR.N0+n*GR.B+k);
function abrirBloco(kx,ky){
 if(!G.adicionar(kx,ky))return false;
 N=G.total;const n=G.blocos.length-1,m=PT.mascara(pais,kx,ky);
 indicesBloco(n).forEach((i,k)=>{agua[i]=m[k]===PT.RIO?1:0;fora[i]=m[k]===PT.FORA?1:0;turistico[i]=URB.pontoProtegido(cx(i),cy(i))?1:0});
 expansao.definirAbertos(G.blocos);return true;
}
const preenchimentoAtual=()=>G.blocos.length?PT.preenchimento(indicesBloco(G.blocos.length-1),T,i=>!agua[i]&&!fora[i]&&!protegido(i)):1;
// motivo pelo qual o bloco não pode abrir ("" quando pode)
function motivoZona(kx,ky){
 if(G.aberto(kx,ky))return "Esta zona já está aberta.";
 if(G.blocos.length>=GR.MAX_BLOCOS)return "Chegaste ao limite de zonas desta versão.";
 const p=preenchimentoAtual();
 if(p<PT.META_PREENCHIMENTO)return `Preenche pelo menos 50% da zona mais recente antes de abrir outra (vai em ${PT.formatarPercentagem(p)}%).`;
 if(!G.contiguo(kx,ky))return "A nova zona tem de ficar encostada a terreno já aberto.";
 if(!PT.temTerra(PT.mascara(pais,kx,ky)))return "Aqui quase não há terra de Portugal continental.";
 return "";
}
function candidatos(){
 const vistos=new Set(),lista=[],abertos=[...G.blocos];
 for(let k=0;k<GR.BLOCOS_LISBOA;k++)for(let j=0;j<GR.BLOCOS_LISBOA;j++)abertos.push([k,j]);
 for(const[kx,ky]of abertos)for(const[a,b]of[[kx-1,ky],[kx+1,ky],[kx,ky-1],[kx,ky+1]]){
  const k=GR.chave(a,b);if(vistos.has(k)||G.aberto(a,b))continue;vistos.add(k);if(PT.temTerra(PT.mascara(pais,a,b)))lista.push([a,b])}
 return lista;
}
let zonaProposta="";
async function pedirZona(){
 const p=preenchimentoAtual();
 if(p<PT.META_PREENCHIMENTO){msg=motivoZona(1e6,1e6);const[kx,ky]=G.blocos[G.blocos.length-1];alvo.set(PT.canto(kx)+PT.LADO/2,0,-(PT.canto(ky)+PT.LADO/2));perto(2600);return}
 let kx=PT.blocoDe(alvo.x),ky=PT.blocoDe(-alvo.z),motivo=motivoZona(kx,ky);
 if(motivo){ // leva a vista à zona disponível mais próxima e pede confirmação
  const lista=candidatos(),d=([a,b])=>Math.hypot(PT.canto(a)+PT.LADO/2-alvo.x,PT.canto(b)+PT.LADO/2+alvo.z);
  if(!lista.length){msg=motivo;return}
  [kx,ky]=lista.sort((a,b)=>d(a)-d(b))[0];
 }
 const chave=GR.chave(kx,ky);
 if(motivo||zonaProposta!==chave){
  zonaProposta=chave;alvo.set(PT.canto(kx)+PT.LADO/2,0,-(PT.canto(ky)+PT.LADO/2));perto(4200);
  msg="Esta é a zona a abrir (4 × 4 km, sem custo). Carrega outra vez em «Abrir zona» para confirmar.";return;
 }
 zonaProposta="";
 if(abrirBloco(kx,ky)){msg="Zona aberta! Liga-a por estrada, constrói serviços e preenche 50% para abrir a seguinte.";await gravar();painel()}
}

// ---------- gravação ----------
let bloqueado=false,carregado=false;
const armazem=GRAV.criarArmazem({base:GRAV.baseIndexada(window.indexedDB),local:window.localStorage,chave:CHAVE});
function estadoGravavel(){const q=[];for(let i=0;i<N;i++)if(T[i])q.push([i,T[i],nv[i]]);const pessoas=cidadaos.map(p=>[p.casa,p.vaga,p.emprego,p.salario,p.desemprego]);
 return{din,divida,taxa,mes,q,blocos:G.blocos.map(b=>[...b]),reclamacoes,boletimMensal,orcamentoDetalhado,governo,pessoas,urbanismo:URB.normalizarEstado(urbanismo)}}
let filaGravacao=Promise.resolve();
async function gravar(){
 if(bloqueado||!carregado)return false;
 const estado=estadoGravavel();
 filaGravacao=filaGravacao.catch(()=>{}).then(()=>armazem.escrever(estado));
 try{await filaGravacao;return true}catch(err){msg="Não foi possível gravar: "+(err?.message||"o armazenamento do navegador está cheio ou bloqueado.");painel();return false}
}
function carregar(s){
 s=GRAV.validar(s);({din,divida,taxa,mes}=s);reclamacoes=Array.isArray(s.reclamacoes)?s.reclamacoes:[];boletimMensal=s.boletimMensal||null;orcamentoDetalhado=s.orcamentoDetalhado||null;governo=SIM.normalizarGoverno(s.governo);urbanismo=URB.normalizarEstado(s.urbanismo);
 for(const[kx,ky]of s.blocos||[])abrirBloco(kx,ky);
 for(const[i,t,n]of s.q)if(i<N){T[i]=t;nv[i]=n}
 // só se desenha depois de carregar tudo, para as estradas ligarem às vizinhas
 for(const[i]of s.q)if(i<N)desenhar(i);
 urbanismo.protegidos.filter(i=>i<N).forEach(desenhar);Object.keys(urbanismo.zonas).map(Number).filter(i=>i<N).forEach(desenhar);
 cidadaos=SIM.sincronizarCidadaos([],T,nv);const gravados=new Map((s.pessoas||[]).map(p=>[p[0]+":"+p[1],p]));
 for(const p of cidadaos){const g=gravados.get(p.id);if(g)[,,p.emprego,p.salario,p.desemprego]=g}
}
function exportarCidade(){
 const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([GRAV.exportar(estadoGravavel())],{type:"application/json"}));
 a.download="lisboa3d-cidade.json";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);msg="Cidade exportada para um ficheiro.";
}
function importarCidade(){
 const f=document.createElement("input");f.type="file";f.accept=".json,application/json";
 f.onchange=async()=>{const ficheiro=f.files[0];if(!ficheiro)return;
  try{const s=GRAV.importar(await ficheiro.text());if(!confirm("Substituir a cidade atual pela do ficheiro?"))return;bloqueado=true;await armazem.escrever(s);location.reload()}
  catch(err){bloqueado=false;msg="Importação falhou: "+err.message;painel()}};
 f.click();
}
function criarBairro(i){
 const x=G.coluna(i),y=G.linha(i),cells=[];
 for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){
  const j=G.em(x+dx,y+dy);
  if(j<0||protegido(j)||fora[j]||agua[j]||verde[j]||via[j]||exist[j]||T[j]){msg="O bairro precisa de um bloco contínuo de 5 × 5 quadrículas livres.";return false}
  const estrada=dx===0||dy===0,tipo=estrada?4:((dx<0)===(dy<0)?1:2);
  cells.push([j,tipo]);
 }
 const incompatibilidade=cells.find(([j,t])=>[1,2,3,15].includes(t)&&!URB.podeConstruir(urbanismo,j,t).permitido);
 if(incompatibilidade){msg="O novo bairro não respeita o zoneamento desta área.";return false}
 const custo=cells.reduce((a,[,t])=>a+preco[t],0);
 if(din<custo){msg="Dinheiro insuficiente para construir o bairro completo.";return false}
 din-=custo;
 for(const[j,t]of cells){T[j]=t;nv[j]=0}
 for(const[j,t]of cells){desenhar(j);if(t===4)redesenharVizinhos(j)}
 msg="Novo bairro criado: ruas centrais, zonas residenciais e comércio.";
 gravar();painel();return true;
}
function construir(i,silencioso=false){if(i<0)return false;
 if(fora[i]){msg="Fora de Portugal continental: aqui não se constrói.";if(!silencioso)painel();return false}
 if(protegido(i)){msg="Área protegida: não podes construir, requalificar ou demolir aqui.";if(!silencioso)painel();return false}
 if([1,2,3,15].includes(ferr)){const regra=URB.podeConstruir(urbanismo,i,ferr);if(!regra.permitido){msg=regra.motivo;if(!silencioso)painel();return false}}
 if(ferr===17)return criarBairro(i);
 if(ferr===16){
  if(!zona(T[i])){msg="Seleciona uma zona tua para requalificar.";if(!silencioso)painel();return false}
  if(nv[i]>=3){msg="Este edifício já está no nível máximo.";if(!silencioso)painel();return false}
  if(din<preco[16]){msg="Dinheiro insuficiente para requalificar.";if(!silencioso)painel();return false}
  din-=preco[16];nv[i]=Math.max(1,nv[i]+1);desenhar(i);msg="Área requalificada: edifício recuperado e valorizado.";
 }else if(ferr===13){
  if(!T[i]){msg=exist[i]||via[i]?"Não podes demolir edifícios ou ruas originais do mapa.":"Não há construção tua neste terreno.";if(!silencioso)painel();return false}
  const tipo=T[i];din+=Math.floor((preco[tipo]||0)*.25);T[i]=nv[i]=0;desenhar(i);redesenharVizinhos(i);
  msg=tipo===4?"Estrada removida. Recebeste 25% do custo de construção.":"Construção demolida. Recebeste 25% do custo de construção.";
 }else{
  const pode=ferr===4?!agua[i]&&!via[i]&&!T[i]&&!exist[i]:ferr===14?agua[i]&&!via[i]&&!T[i]&&!exist[i]:ferr===7?!agua[i]&&!via[i]&&!T[i]&&!exist[i]:ferr===15?livre(i)&&viz(i,3,j=>agua[j])>0:livre(i);
  if(!pode){msg=ferr===14?"A ponte só pode ser construída sobre água.":ferr===15?"A zona ribeirinha tem de ficar junto à água.":agua[i]?"Não podes construir na água.":exist[i]?"Este terreno já tem um edifício do mapa.":via[i]?"Já existe uma rua neste local.":"Este terreno já está ocupado.";if(!silencioso)painel();return false}
  if(din<preco[ferr]){msg="Dinheiro insuficiente.";if(!silencioso)painel();return false}
  din-=preco[ferr];T[i]=ferr;nv[i]=0;desenhar(i);if(ferr===4||ferr===14)redesenharVizinhos(i);
  msg=ferr===4?"Estrada construída. Continua a arrastar para prolongá-la.":ferr===14?"Ponte construída. Liga as duas margens com estradas.":ferr===15?"Zona ribeirinha criada. Precisa de estrada, luz e água para evoluir.":`Construíste: ${nomes[ferr]}.`;
 }
 if(!silencioso){gravar();painel()}
 return true;
}
function propagar(fonte,tem){tem.fill(0);let c=2000;const f=[];for(let i=0;i<N;i++){if(T[i]==fonte)c+=3000;if(T[i]==fonte||exist[i]){tem[i]=1;f.push(i)}}
 for(let k=0;k<f.length;k++){const i=f[k];for(const j of lados(i)){if(j<0||tem[j]||(!T[j]&&!via[j]))continue;
  if(zona(T[j])&&nv[j]){const g=capacidade(T[j],nv[j]);if(g>c)continue;c-=g}tem[j]=1;f.push(j)}}}
const proc=(o,u)=>Math.max(-1,Math.min(1,(o-u)/Math.max(1,o+u)-(taxa-9)*.05));
function contas(){pop=ec=ei=0;for(let i=0;i<N;i++)if(zona(T[i])&&nv[i]){const n=capacidade(T[i],nv[i]);if(T[i]==1)pop+=n;else if(T[i]==2||T[i]===15)ec+=n;else ei+=n}
 pR=proc(ec+ei+40,.5*pop);pC=proc(.2*pop+20,ec);pI=proc(.35*pop+30,ei)}
function valor(i){let v=40;if(viz(i,5,j=>verde[j]||T[j]==7))v+=10;if(viz(i,4,j=>agua[j]))v+=10;if(T[i]===15)v+=35;for(let s=8;s<=12;s++)if(viz(i,12,j=>T[j]==s))v+=7;
 if(T[i]!=3)v-=Math.min(30,15*viz(i,3,j=>T[j]==3&&nv[j]));return v}
function passarMes(){mes++;propagar(5,luz);propagar(6,cano);contas();let semE=0,semR=0;
 const despesas={juros:divida*.01,estradas:0,energia:0,agua:0,espacosVerdes:0,seguranca:0,bombeiros:0,educacao:0,saude:0,residuos:0,urbanismo:0,outros:0};
 const categoriaCusto={4:"estradas",5:"energia",6:"agua",7:"espacosVerdes",8:"seguranca",9:"bombeiros",10:"educacao",11:"saude",12:"residuos",14:"estradas",15:"urbanismo"};
 for(let i=0;i<N;i++){const t=T[i],custoEdificio=SIM.custoManutencao(governo,t,manut[t]||0);despesas[categoriaCusto[t]||"outros"]+=custoEdificio;if(!zona(t)||protegido(i))continue;const p=t===15?pC:[pR,pC,pI][t-1],estrada=viz(i,2,j=>via[j]||T[j]===4||T[j]===14)>0,rede=luz[i]&&cano[i];
  if(!estrada)semE++;if(!rede)semR++;const v=valor(i),max=Math.min(v>=75?3:v>=55?2:1,URB.nivelMaximo(urbanismo,i,3)),antes=nv[i];
  if(estrada&&rede&&p>0&&nv[i]<max&&Math.random()<p*.3)nv[i]++;else if(nv[i]&&(!estrada||!rede||p<-.3)&&Math.random()<.2)nv[i]--;
  if(antes!=nv[i])desenhar(i)}
 contas();abastecimento=SIM.cadeiaAbastecimento(T,nv);
 const receitas={residencial:Math.round(pop*taxa*.2),comercial:Math.round(ec*taxa*.3*abastecimento.abastecimento),industrial:Math.round(ei*taxa*.25)};
 orcamentoDetalhado=URB.consolidarOrcamento(receitas,despesas);saldo=orcamentoDetalhado.saldo;din+=saldo;
 msg=semR?`${semR} zonas sem luz ou água: liga por estrada ou constrói centrais e bombas.`:semE?`${semE} zonas longe de estradas.`:din<0?"Cofres vazios: sobe os impostos ou pede um empréstimo.":"A cidade está estável.";
 if(Math.random()<.18){
  const eventos=[
   {texto:"Festival de Lisboa: o comércio teve um mês forte.",impacto:Math.max(300,Math.round(ec*.8))},
   {texto:"Feira de emprego: novas oportunidades aumentaram a receita.",impacto:Math.max(250,Math.round(ei*.7))},
   {texto:"Onda de calor: os serviços municipais tiveram custos extra.",impacto:-Math.max(250,Math.round(pop*.35))},
   {texto:"Obras e manutenção: a cidade investiu na rede pública.",impacto:-Math.max(200,Math.round(orcamentoDetalhado.totalDespesas*.08))}
  ];
  const evento=eventos[Math.random()*eventos.length|0];din+=evento.impacto;saldo+=evento.impacto;orcamentoDetalhado=URB.consolidarOrcamento(orcamentoDetalhado.receitas,orcamentoDetalhado.despesas,evento.impacto);msg+=" Evento: "+evento.texto+" ("+(evento.impacto>=0?"+":"")+evento.impacto+" €).";
 }
 if(Math.random()<Math.min(.3,pop/20000)){const a=[];for(let i=0;i<N;i++)if(zona(T[i])&&nv[i]&&!protegido(i))a.push(i);if(a.length){const i=a[Math.random()*a.length|0];
  if(viz(i,raioDe("bombeiros",12),j=>T[j]==9))msg="Os bombeiros apagaram um incêndio.";else{nv[i]=0;desenhar(i);msg="Incêndio! Perdeste um edifício. Faltam bombeiros."}}}
 simularPessoas();const indicadores=window.sistemasUrbanos?.calcular?.()||{};
 const avisos=SIM.mesGoverno(governo,mes,{...indicadores,...resumo,congestionamento:trafego?.congestionamento||0,taxa,saldo});if(avisos.length)msg+=" "+avisos.join(" ");
 atualizarReclamacoesMensais(indicadores);gravar();painel();window.painelCidade?.atualizar()}
function simularPessoas(){
 cidadaos=SIM.sincronizarCidadaos(cidadaos,T,nv);SIM.mercadoTrabalho(cidadaos,T,nv,G);
 resumo=SIM.economia(cidadaos,taxa,valor,fatorRenda);SIM.decidir(cidadaos,falhas);
 calcularTrafego();
}
let trabalhador=null,pedidoTrafego=0;
try{trabalhador=new Worker("trafego-worker.js")}catch(err){console.warn("Tráfego sem worker:",err.message)}
function calcularTrafego(){
 const od=SIM.paresOD(cidadaos),capacidadeVia=Math.round(120*SIM.nivelServico(governo,"vias")),id=++pedidoTrafego;
 const direto=()=>{trafego=SIM.atribuirTrafego(od,eVia,G,{capacidadeVia})};
 if(!trabalhador)return direto();
 const vias=new Uint8Array(N);for(let i=0;i<N;i++)vias[i]=eVia(i)?1:0;
 trabalhador.onmessage=({data})=>{if(data.id!==pedidoTrafego)return;trafego=data.r;window.sistemasUrbanos?.calcular?.();window.painelCidade?.atualizar()};
 trabalhador.onerror=()=>{trabalhador=null;direto()};
 trabalhador.postMessage({id,od,vias,blocos:G.blocos,capacidadeVia},[vias.buffer]);
}
// interface
const css=document.createElement("style");css.textContent="#i{display:none}#hud,#fer{position:fixed;left:8px;right:8px;background:#fffffff2;color:#123;border:1px solid #b8c8d4;border-radius:12px;padding:9px;z-index:10;box-shadow:0 3px 14px #0002}#hud{top:52px;right:auto;width:min(560px,calc(100% - 34px));box-sizing:border-box}#hud #e{font-weight:700;font-size:13px;line-height:1.45}#hud #av{font-size:12px;margin-top:3px}#missao{display:block;visibility:hidden;opacity:0;transform:translateY(-5px);pointer-events:none;margin-top:5px;padding:8px 11px;border:1px solid #9bc7df;border-radius:10px;background:#eaf6fc;color:#245b7e;font-weight:650;transition:opacity .35s ease,transform .35s ease,visibility .35s}#missao.visivel{visibility:visible;opacity:1;transform:translateY(0);pointer-events:auto}#fer{bottom:8px;display:flex;flex-wrap:nowrap;gap:5px;overflow-x:auto;overscroll-behavior-x:contain;scrollbar-width:thin;white-space:nowrap}#fer button,#hud button{border:1px solid #9ab;padding:8px 11px;margin:0;min-height:42px;border-radius:9px;touch-action:manipulation}#fer button{flex:0 0 auto}#fer button.on{background:#2f74e8;color:#fff;border-color:#2f74e8}#ajuda{position:fixed;inset:0;z-index:30;background:#10202cdd;display:none;place-items:center;padding:16px;box-sizing:border-box}#ajuda .painel{width:min(620px,100%);max-height:85vh;overflow:auto;background:#fff;color:#172b3a;border-radius:14px;padding:20px;box-sizing:border-box;box-shadow:0 12px 50px #0008}#ajuda h2{margin:0 0 8px}#ajuda h3{margin:16px 0 5px}#ajuda p{margin:6px 0}#ajuda button{border:0;border-radius:8px;background:#2167a5;color:#fff;padding:10px 16px;font:inherit;cursor:pointer}@media(max-width:700px){#hud{top:58px;left:8px;width:calc(100% - 16px);max-width:none}#fer{bottom:8px;left:6px;right:6px;padding:7px}#fer button{min-height:46px;padding:9px 12px;font-size:13px}#hud button{min-height:42px;font-size:12px;padding:7px 9px}}";css.textContent+="#hud{left:12px!important;right:auto!important;width:min(520px,calc(100vw - 24px))!important;background:#101e2ddd!important;color:#f4f7fb!important;border:1px solid #ffffff30!important;backdrop-filter:blur(12px);box-shadow:0 8px 28px #0005!important}#hud #e{font-size:13px;line-height:1.55}#hud #av{color:#d5e0ea}#missao{color:#a9d8f4!important;border-color:#ffffff30!important}#controles-jogo{position:fixed;right:16px;bottom:16px;z-index:24;display:flex;align-items:center;gap:7px;padding:9px;border:1px solid #ffffff35;border-radius:15px;background:#101e2de8;color:#fff;box-shadow:0 8px 30px #0006;backdrop-filter:blur(14px)}#controles-jogo strong{font-size:13px;white-space:nowrap;padding:0 7px}#controles-jogo button,#painel-gestao button,#popup-reclamacoes button{border:1px solid #ffffff35;border-radius:9px;background:#263b50;color:#f7fbff;padding:9px 12px;min-height:40px;font:600 13px system-ui;cursor:pointer}#controles-jogo button:first-of-type{background:#1769ad;font-size:19px;min-width:48px}#controles-jogo button:hover,#painel-gestao button:hover{background:#345775}#painel-gestao{position:fixed;right:16px;bottom:82px;z-index:25;width:min(390px,calc(100vw - 32px));max-height:min(65vh,620px);overflow:auto;padding:14px;border:1px solid #ffffff35;border-radius:15px;background:#101e2df2;color:#f5f8fc;box-shadow:0 10px 35px #0007;backdrop-filter:blur(14px)}#painel-gestao header,#popup-reclamacoes .cartao-reclamacoes header{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:12px}#painel-gestao header>b{font-size:16px}#painel-gestao header button,#popup-reclamacoes header button{font-size:20px;min-width:40px;padding:4px}#resumo-gestao{padding:10px;border-radius:10px;background:#ffffff12;margin-bottom:10px}.metricas-gestao{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.metricas-gestao span{font-size:11px;color:#b8c8d8}.metricas-gestao strong{display:block;color:#fff;font-size:15px;margin-top:3px}#acoes-gestao{display:flex;flex-wrap:wrap;gap:6px}#popup-reclamacoes{position:fixed;inset:0;z-index:40;display:grid;place-items:center;padding:18px;box-sizing:border-box;background:#07111dcc;backdrop-filter:blur(5px)}#popup-reclamacoes .cartao-reclamacoes{width:min(600px,100%);max-height:82vh;overflow:auto;padding:18px;border:1px solid #ffffff30;border-radius:16px;background:#f7fafc;color:#172b3a;box-shadow:0 18px 60px #0008}#popup-reclamacoes header small{font-size:10px;letter-spacing:.12em;color:#55718a;font-weight:800}#popup-reclamacoes h2{margin:3px 0 0;font-size:20px}#popup-reclamacoes header button{background:#e5edf3;color:#19354b;border-color:#c8d5df}#caixa-reclamacoes{display:block!important;margin:0!important;padding:0!important;border:0!important;background:transparent!important;max-height:none!important;overflow:visible!important;color:#243b4e}#caixa-reclamacoes>p{line-height:1.5}#caixa-reclamacoes>div{padding:10px 0!important;border-top:1px solid #dce5eb!important}#caixa-reclamacoes>div b{color:#173b57}#categorias-jogo{z-index:22!important}#fer{z-index:21!important;right:180px!important;background:#101e2ddd!important;color:#fff!important;border-color:#ffffff30!important;backdrop-filter:blur(12px)}#fer button{background:#263b50!important;color:#f5f8fc!important;border-color:#ffffff30!important}#fer button.on{background:#2476bd!important}@media(max-width:700px){#hud{left:8px!important;width:calc(100vw - 16px)!important}#controles-jogo{right:8px;bottom:8px;left:8px;justify-content:center;flex-wrap:wrap;gap:5px;padding:7px}#controles-jogo strong{width:100%;text-align:center;padding:2px}#controles-jogo button{min-height:38px;padding:7px 10px;font-size:12px}#painel-gestao{right:8px;bottom:112px;width:calc(100vw - 44px)}#fer{right:8px!important;bottom:112px!important}#categorias-jogo{bottom:174px!important}#popup-reclamacoes{padding:10px}#popup-reclamacoes .cartao-reclamacoes{padding:14px;max-height:88vh}}";
css.textContent+="#barra-inferior-jogo{position:fixed;left:12px;right:12px;bottom:12px;z-index:24;display:flex;align-items:stretch;gap:8px;max-width:calc(100vw - 24px);box-sizing:border-box}#resumo-jogo{position:static;flex:0 1 245px;min-width:170px;max-width:245px;display:flex;flex-direction:column;justify-content:center;gap:4px;box-sizing:border-box;padding:8px 11px;border:1px solid #ffffff35;border-radius:13px;background:#101e2de8;color:#f4f7fb;box-shadow:0 8px 28px #0005;backdrop-filter:blur(14px)}#resumo-jogo #e{font-size:12px;font-weight:700;line-height:1.35}#resumo-jogo #av{font-size:11px;color:#d5e0ea;line-height:1.3}#controles-jogo{position:static;right:auto;bottom:auto;left:auto;flex:1 1 auto;min-width:0;justify-content:flex-end;flex-wrap:wrap;gap:5px;padding:7px}#controles-jogo strong{font-size:12px}#controles-jogo button{padding:7px 9px;min-height:38px;font-size:12px}#controles-jogo button:last-child{background:#713d42;border-color:#a96b70}#controles-jogo button:last-child:hover{background:#914e55}@media(max-width:850px){#barra-inferior-jogo{left:8px;right:8px;bottom:8px;max-width:calc(100vw - 16px);gap:5px}#resumo-jogo{flex:0 1 165px;min-width:145px;padding:7px 8px}#resumo-jogo #e{font-size:11px}#resumo-jogo #av{font-size:10px}#controles-jogo{flex-wrap:nowrap;overflow-x:auto;justify-content:flex-start;scrollbar-width:thin}#controles-jogo strong{white-space:nowrap}#controles-jogo button{white-space:nowrap;flex:0 0 auto;min-height:36px;padding:6px 8px;font-size:11px}}";css.textContent+="#hud{background:transparent!important;border:0!important;padding:0!important;box-shadow:none!important;backdrop-filter:none!important}#missao{display:none;margin:0!important;box-shadow:0 8px 24px #0005}#missao.visivel{display:block}";css.textContent+="#ferramentas-construcao{position:fixed;left:12px;top:50%;transform:translateY(-50%);z-index:26;width:min(238px,34vw);max-height:72vh;display:flex;flex-direction:column;gap:7px;padding:8px;border:1px solid #ffffff38;border-radius:14px;background:#101e2deF;color:#f5f8fc;box-shadow:0 10px 32px #0007;backdrop-filter:blur(14px);box-sizing:border-box}#categorias-jogo{display:flex;flex-wrap:wrap;gap:4px}#categorias-jogo button{border:1px solid #ffffff35;border-radius:7px;padding:6px 8px;min-height:32px;background:#263b50;color:#fff;font:600 11px system-ui;white-space:nowrap}#categorias-jogo button.ativa{background:#1769ad;border-color:#70b9ee}#fer{position:static!important;left:auto!important;right:auto!important;top:auto!important;bottom:auto!important;transform:none!important;display:flex;flex-direction:column;flex-wrap:nowrap;gap:5px;width:100%;max-height:calc(72vh - 58px);overflow-x:hidden;overflow-y:auto;white-space:normal;padding:2px;background:transparent!important;border:0!important;box-shadow:none!important;box-sizing:border-box}#fer button{flex:0 0 auto;width:100%;min-height:36px;padding:7px 9px;text-align:left;white-space:normal;background:#263b50!important;color:#f5f8fc!important;border:1px solid #ffffff30!important;border-radius:8px;font:600 12px system-ui}#fer button.on{background:#1769ad!important;border-color:#70b9ee!important;box-shadow:inset 3px 0 #9ed5ff}@media(max-height:620px){#ferramentas-construcao{max-height:65vh}#fer{max-height:calc(65vh - 58px)}}@media(max-width:850px){#ferramentas-construcao{left:8px;width:min(210px,38vw);max-height:68vh}#fer{max-height:calc(68vh - 58px)}}";css.textContent+="#ferramentas-construcao{left:auto!important;right:12px!important;top:210px!important;transform:none!important;max-height:calc(100vh - 320px)!important;transition:transform .22s ease;z-index:60!important;pointer-events:auto!important}#ferramentas-construcao #alternar-construcao{position:absolute;top:8px;right:8px;z-index:61;pointer-events:auto!important;min-width:40px;min-height:38px;padding:4px 8px;border:1px solid #ffffff45;border-radius:8px;background:#1769ad;color:#fff;font:700 19px system-ui;cursor:pointer;touch-action:manipulation}#categorias-jogo{padding-top:38px}#ferramentas-construcao.recolhido{width:58px!important;height:54px!important;min-height:54px!important;max-height:54px!important;padding:8px!important;transform:none!important;overflow:visible!important;box-sizing:border-box}#ferramentas-construcao.recolhido #alternar-construcao{position:absolute!important;top:8px!important;right:8px!important;left:auto!important;display:flex!important;visibility:visible!important;opacity:1!important;pointer-events:auto!important;z-index:9999!important}#ferramentas-construcao.recolhido #categorias-jogo,#ferramentas-construcao.recolhido #fer{display:none!important;visibility:hidden!important;pointer-events:none!important}@media(max-width:850px){#ferramentas-construcao{left:auto!important;right:8px!important;top:210px!important;max-height:calc(100vh - 320px)!important}}@media(max-height:620px){#ferramentas-construcao{top:150px!important;max-height:calc(100vh - 250px)!important}}";document.head.appendChild(css);
const hud=document.createElement("div"),fer=document.createElement("div");hud.id="hud";fer.id="fer";document.body.append(hud,fer);
// o painel fica abaixo da barra superior do mapa, qualquer que seja a altura dela
const arrumarHud=()=>{const topo=Math.ceil(document.getElementById("m").getBoundingClientRect().bottom)+8;hud.style.top=topo+"px";hud.style.maxHeight="calc(100vh - "+(topo+130)+"px)";hud.style.overflow="auto"};
new ResizeObserver(arrumarHud).observe(document.getElementById("m"));
hud.innerHTML="";
const resumoJogo=document.createElement("section");resumoJogo.id="resumo-jogo";resumoJogo.innerHTML='<div id="e"></div><div id="av"></div>';document.body.appendChild(resumoJogo);
const indicadoresEl=resumoJogo.querySelector("#e"),estadoEl=resumoJogo.querySelector("#av");
const missao=document.createElement("small");missao.id="missao";missao.setAttribute("role","status");missao.setAttribute("aria-live","polite");hud.appendChild(missao);
let objetivoVisivel=true,ultimoObjetivo="";
const mostrarObjetivo=(forcar=false)=>{const texto=missao.textContent;if(!texto)return;if(texto!==ultimoObjetivo){ultimoObjetivo=texto;objetivoVisivel=true;missao.classList.add("visivel");clearTimeout(window.__lisboaObjetivoTimer);window.__lisboaObjetivoTimer=setTimeout(()=>{objetivoVisivel=false;missao.classList.remove("visivel")},8500)}else if(forcar){objetivoVisivel=!objetivoVisivel;missao.classList.toggle("visivel",objetivoVisivel);if(objetivoVisivel){clearTimeout(window.__lisboaObjetivoTimer);window.__lisboaObjetivoTimer=setTimeout(()=>{objetivoVisivel=false;missao.classList.remove("visivel")},8500)}}};
const temporizadorObjetivo=setInterval(()=>{if(document.hidden||pausado||!missao.textContent)return;if(!objetivoVisivel){objetivoVisivel=true;missao.classList.add("visivel");clearTimeout(window.__lisboaObjetivoTimer);window.__lisboaObjetivoTimer=setTimeout(()=>{objetivoVisivel=false;missao.classList.remove("visivel")},8500)}},60000);

const ajuda=document.createElement("div");ajuda.id="ajuda";ajuda.innerHTML='<div class="painel"><h2>Bem-vindo a Lisboa 3D</h2><p>És o presidente. Planeia a cidade, cria zonas e mantém os serviços a funcionar.</p><h3>Controlos do mapa</h3><p><b>WASD ou setas:</b> andar / deslocar a vista.</p><p><b>Shift:</b> correr no modo Andar na rua.</p><p><b>Arrastar com o botão esquerdo:</b> olhar à volta. Com uma ferramenta de construção selecionada, arrasta para construir.</p><p><b>Botão direito:</b> mover o mapa. <b>Roda do rato:</b> aproximar ou afastar.</p><p><b>Q / E:</b> rodar a câmara.</p><h3>Construir a cidade</h3><p>Escolhe uma ferramenta na barra inferior e clica no terreno. Para fazer estradas ou pontes, arrasta para desenhar o percurso. Novo bairro cria automaticamente um quarteirão misto.</p><p>As zonas residenciais, comerciais, industriais e ribeirinhas precisam de acesso a estradas, eletricidade e água para crescer. Usa Requalificar para recuperar edifícios e acelerar a valorização.</p><h3>Gerir e demolir</h3><p>Consulta população, empregos, saldo mensal e procura no painel superior. Ajusta os impostos ou pede um empréstimo se precisares de dinheiro.</p><p>Seleciona <b>Demolir</b> e clica numa construção tua para a remover. Recebes de volta 25% do custo. Edifícios e ruas originais não podem ser demolidos. <b>Ponte</b> permite atravessar o Tejo; <b>Zona ribeirinha</b> só pode ser criada junto à água; <b>Novo bairro</b> cria ruas, habitação e comércio.</p><p>A cidade é guardada automaticamente neste navegador. Usa <b>Nova cidade</b> apenas se quiseres apagar o teu progresso.</p><button id="fecharAjuda">Começar a jogar</button></div>';
document.body.appendChild(ajuda);
const abrirAjuda=()=>{ajuda.style.display="grid"};
const fecharAjuda=()=>{ajuda.style.display="none";localStorage.setItem("lisboa3d-ajuda-v1","1")};
ajuda.querySelector("#fecharAjuda").onclick=fecharAjuda;
const bt=(pai,n,f)=>{const b=document.createElement("button");b.type="button";b.textContent=n;b.onclick=()=>{f(b);b.blur();painel()};pai.appendChild(b);return b};
const painelFerramentas=document.createElement("aside");painelFerramentas.id="ferramentas-construcao";painelFerramentas.setAttribute("aria-label","Ferramentas de construção");
const alternarConstrucao=document.createElement("button");alternarConstrucao.id="alternar-construcao";alternarConstrucao.type="button";alternarConstrucao.textContent="▶";alternarConstrucao.title="Recolher ferramentas de construção";alternarConstrucao.setAttribute("aria-label","Recolher ferramentas de construção");alternarConstrucao.setAttribute("aria-expanded","true");painelFerramentas.appendChild(alternarConstrucao);
const alternarPainelConstrucao=(evento)=>{evento.preventDefault();evento.stopPropagation();const recolhido=painelFerramentas.classList.toggle("recolhido");alternarConstrucao.textContent=recolhido?"◀":"▶";alternarConstrucao.style.display="flex";alternarConstrucao.style.visibility="visible";alternarConstrucao.style.opacity="1";alternarConstrucao.title=recolhido?"Expandir ferramentas de construção":"Recolher ferramentas de construção";alternarConstrucao.setAttribute("aria-label",alternarConstrucao.title);alternarConstrucao.setAttribute("aria-expanded",String(!recolhido));};alternarConstrucao.addEventListener("click",alternarPainelConstrucao);
const categorias=document.createElement("div");categorias.id="categorias-jogo";
painelFerramentas.append(categorias,fer);document.body.appendChild(painelFerramentas);
nomes.forEach((n,k)=>bt(fer,preco[k]?n+" · "+preco[k].toLocaleString("pt-PT")+" €":n,()=>{ferr=k;window.pintar=k>0;cursor.visible=false}));
const gruposFerramentas={Todas:nomes.map((_,k)=>k),Construção:[1,2,3,4,14,15,16,17],Serviços:[5,6,7,8,9,10,11,12],Gestão:[0,13]};
for(const[nome,indices]of Object.entries(gruposFerramentas)){const b=document.createElement("button");b.type="button";b.textContent=nome;b.onclick=()=>{[...fer.children].forEach((el,k)=>el.hidden=!indices.includes(k));[...categorias.children].forEach(x=>x.classList.remove("ativa"));b.classList.add("ativa")};categorias.appendChild(b)}
categorias.children[0].classList.add("ativa");
// HUD essencial e controlos agrupados.
const barraInferior=document.createElement("div");barraInferior.id="barra-inferior-jogo";barraInferior.setAttribute("aria-label","Resumo e controlos da cidade");document.body.appendChild(barraInferior);barraInferior.appendChild(resumoJogo);
const painelControles=document.createElement("nav");painelControles.id="controles-jogo";painelControles.setAttribute("aria-label","Controlos da simulação");barraInferior.appendChild(painelControles);
const tempoJogo=document.createElement("strong");tempoJogo.id="tempo-jogo";painelControles.appendChild(tempoJogo);
const painelGestao=document.createElement("aside");painelGestao.id="painel-gestao";painelGestao.style.display="none";painelGestao.innerHTML='<header><b>Gestão da cidade</b><button type="button" id="fechar-gestao" aria-label="Fechar gestão">×</button></header><div id="resumo-gestao"></div><div id="acoes-gestao"></div>';document.body.appendChild(painelGestao);
painelGestao.querySelector("#fechar-gestao").onclick=()=>painelGestao.style.display="none";
const resumoGestao=painelGestao.querySelector("#resumo-gestao"),acoesGestao=painelGestao.querySelector("#acoes-gestao");
const popupReclamacoes=document.createElement("div");popupReclamacoes.id="popup-reclamacoes";popupReclamacoes.setAttribute("role","dialog");popupReclamacoes.setAttribute("aria-modal","true");popupReclamacoes.setAttribute("aria-labelledby","titulo-reclamacoes");popupReclamacoes.style.display="none";
const caixaReclamacoes=document.createElement("section");caixaReclamacoes.id="caixa-reclamacoes";
popupReclamacoes.innerHTML='<div class="cartao-reclamacoes"><header><div><small>ATENDIMENTO MUNICIPAL</small><h2 id="titulo-reclamacoes">Reclamações dos moradores</h2></div><button type="button" id="fechar-reclamacoes" aria-label="Fechar reclamações">×</button></header><div id="lista-reclamacoes"></div></div>';
popupReclamacoes.querySelector("#lista-reclamacoes").appendChild(caixaReclamacoes);document.body.appendChild(popupReclamacoes);
let idsReclamacoesVistas=new Set();try{idsReclamacoesVistas=new Set(JSON.parse(localStorage.getItem("lisboa3d-reclamacoes-vistas-v1")||"[]"))}catch{}
let pausaAntesPopup=false;const fecharPopupReclamacoes=()=>{popupReclamacoes.style.display="none";pausado=pausaAntesPopup;btPausa.textContent=pausado?"▶":"⏸";reclamacoes.filter(x=>x.estado==="aberta").forEach(x=>idsReclamacoesVistas.add(x.id));try{localStorage.setItem("lisboa3d-reclamacoes-vistas-v1",JSON.stringify([...idsReclamacoesVistas]))}catch{}};
popupReclamacoes.querySelector("#fechar-reclamacoes").onclick=fecharPopupReclamacoes;
popupReclamacoes.addEventListener("click",e=>{if(e.target===popupReclamacoes)fecharPopupReclamacoes()});document.addEventListener("keydown",e=>{if(e.key!=="Escape")return;if(popupReclamacoes.style.display!=="none"){fecharPopupReclamacoes();return}if(zonaProposta){zonaProposta="";msg="Abertura de zona cancelada.";painel()}});
const abrirPopupReclamacoes=()=>{pausaAntesPopup=pausado;pausado=true;atualizarPainelReclamacoes();popupReclamacoes.style.display="grid";popupReclamacoes.querySelector("#fechar-reclamacoes").focus()};
const btReclamacoes=bt(painelControles,"Reclamações · 0",abrirPopupReclamacoes);
const btPausa=bt(painelControles,"⏸",()=>{pausado=!pausado;btPausa.textContent=pausado?"▶":"⏸";btPausa.title=pausado?"Retomar a simulação":"Pausar a simulação";btPausa.setAttribute("aria-label",btPausa.title);msg=pausado?"Simulação pausada. O tempo não avança.":"Simulação retomada."});
painelControles.insertBefore(btPausa,tempoJogo.nextSibling);btPausa.title="Pausar a simulação";btPausa.setAttribute("aria-label",btPausa.title);
const btVel=bt(painelControles,"×1",()=>{velocidadeSim=velocidadeSim===1?2:velocidadeSim===2?4:1;acumuladorTempo=0;btVel.textContent="×"+velocidadeSim;btVel.title="Velocidade ×"+velocidadeSim+" · "+(MS_MES/velocidadeSim/1000)+" segundos por mês";msg="Ritmo: "+(MS_MES/velocidadeSim/1000)+" segundos por mês."});
btVel.title="Velocidade ×1 · 120 segundos por mês";
bt(painelControles,"Guardar",async()=>{const ok=await gravar();msg=ok?"Cidade guardada neste dispositivo.":"A gravação falhou. A cidade atual continua aberta; verifica o armazenamento antes de sair.";painel()});
const btZona=bt(painelControles,"Abrir zona",pedirZona);
bt(painelControles,"Objetivo",()=>mostrarObjetivo(true));
bt(painelControles,"Gestão ▾",()=>{painelGestao.style.display=painelGestao.style.display==="none"?"block":"none";if(painelGestao.style.display==="block"){const cidade=document.getElementById("painel-cidade");if(cidade)cidade.style.display="none";criarResumoGestao();atualizarResumoGestao()}});
bt(painelControles,"Sair",async()=>{await gravar();location.href="./"});
bt(acoesGestao,"Dicas / Controlos",abrirAjuda);
bt(acoesGestao,"Imposto −",()=>taxa=Math.max(0,taxa-1));bt(acoesGestao,"Imposto +",()=>taxa=Math.min(20,taxa+1));
bt(acoesGestao,"Empréstimo 50k",()=>{if(mes<governo.semEmprestimoAte){msg="Empréstimos bloqueados depois das eleições.";return}din+=50000;divida+=50000});
bt(acoesGestao,"Pagar 50k",()=>{const v=Math.min(50000,divida);if(!v){msg="Não tens dívida."}else if(din<v){msg="Dinheiro insuficiente para amortizar."}else{din-=v;divida-=v;msg="Dívida amortizada."}gravar()});
const irTerrenoLivre=()=>{let m=-1,d=1e18;for(let i=0;i<N;i++){const q=(cx(i)-alvo.x)**2+(cy(i)+alvo.z)**2;if(q<d&&q>300**2&&livre(i)&&viz(i,2,livre)>18){d=q;m=i}}if(m>=0){alvo.set(cx(m),0,-cy(m));perto(600)}};
bt(acoesGestao,"Terreno livre",irTerrenoLivre);
bt(acoesGestao,"Exportar cidade",exportarCidade);bt(acoesGestao,"Importar cidade",importarCidade);
bt(acoesGestao,"Nova cidade",async()=>{if(confirm("Apagar a tua cidade e começar de novo?")){bloqueado=true;await armazem.apagar();localStorage.removeItem("lisboa3d-reclamacoes-vistas-v1");location.reload()}});
function criarResumoGestao(){resumoGestao.innerHTML='<div class="metricas-gestao"><span>Disponível<strong id="gestao-dinheiro"></strong></span><span>Saldo mensal<strong id="gestao-saldo"></strong></span><span>Dívida<strong id="gestao-divida"></strong></span><span>Imposto<strong id="gestao-imposto"></strong></span><span>População<strong id="gestao-pop"></strong></span><span>Empregos<strong id="gestao-empregos"></strong></span></div>'}
function atualizarResumoGestao(){if(!painelGestao.querySelector("#gestao-dinheiro"))return;const valores={"gestao-dinheiro":Math.round(din).toLocaleString("pt-PT")+" €","gestao-saldo":(saldo>=0?"+":"")+Math.round(saldo).toLocaleString("pt-PT")+" €/mês","gestao-divida":Math.round(divida).toLocaleString("pt-PT")+" €","gestao-imposto":taxa+"%","gestao-pop":pop.toLocaleString("pt-PT"),"gestao-empregos":(ec+ei).toLocaleString("pt-PT")};for(const[id,v]of Object.entries(valores)){const el=painelGestao.querySelector("#"+id);if(el)el.textContent=v}}
const barra=v=>v>0?"▲".repeat(Math.ceil(v*3)):v<0?"▼".repeat(Math.ceil(-v*3)):"–";
function atualizarPainelReclamacoes(){const ativas=reclamacoes.filter(x=>x.estado==="aberta").sort((a,b)=>({alta:0,"média":1,baixa:2}[a.gravidade]??3)-({alta:0,"média":1,baixa:2}[b.gravidade]??3));btReclamacoes.textContent="Reclamações · "+ativas.length;caixaReclamacoes.replaceChildren();const rel=document.createElement("p");rel.textContent=boletimMensal?.texto||"O primeiro relatório será publicado no final do primeiro mês simulado.";caixaReclamacoes.appendChild(rel);if(!ativas.length){const ok=document.createElement("p");ok.textContent="Não existem reclamações ativas. As necessidades monitorizadas estão cobertas.";caixaReclamacoes.appendChild(ok)}else for(const item of ativas.slice(0,10)){const linha=document.createElement("div");const nome=document.createElement("b");nome.textContent=item.titulo+" · "+item.local+" ("+item.gravidade+")";const detalhe=document.createElement("div");detalhe.textContent=item.pedido+" "+item.resposta+" Afetados: "+item.residentes+" residentes estimados.";linha.append(nome,detalhe);caixaReclamacoes.appendChild(linha)}const historico=reclamacoes.filter(x=>x.estado==="resolvida").slice(-3).reverse();if(historico.length){const h=document.createElement("p");h.style.color="#176b37";h.textContent="Resolvidas recentemente: "+historico.map(x=>x.titulo+" ("+x.local+")").join("; ");caixaReclamacoes.appendChild(h)}}
function atualizarReclamacoesMensais(indicadores){if(!window.LisboaReclamacoes)return;const zonas=[];for(let i=0;i<N;i++){if(!zona(T[i])||!nv[i])continue;const problemas=falhas(i);if(problemas.length)zonas.push({indice:i,residentes:T[i]===1?capacidade(T[i],nv[i]):0,estabelecimentos:1,problemas})}const resultado=window.LisboaReclamacoes.sincronizar(reclamacoes,window.LisboaReclamacoes.avaliar(zonas,indicadores,L,i=>i>=GR.N0?"Zona nova "+(G.bloco(i)+1):freguesias[mapaF[i]]?.nome),mes);reclamacoes=resultado.historico;novasReclamacoesMes=resultado.novas.length;if(resultado.novas.length)setTimeout(()=>{if(popupReclamacoes.style.display==="none")abrirPopupReclamacoes()},250);resolvidasReclamacoesMes=resultado.resolvidas.length;const ativas=resultado.ativas;const satisfacao=indicadores.satisfacao??"—";let noticia;if(ativas.length){const principal=ativas.sort((a,b)=>b.residentes-a.residentes)[0];noticia="Destaque: "+principal.titulo.toLowerCase()+" em "+principal.local+", com "+principal.residentes+" residentes potencialmente afetados."}else noticia="A cidade terminou o mês sem reclamações ativas nas necessidades monitorizadas.";if(msg.includes("Evento:"))noticia+=" "+msg.slice(msg.indexOf("Evento:"));boletimMensal={mes,texto:"Jornal Municipal · "+["Jan","Fev","Mar","Abr","Mai","Jun","Jul","Ago","Set","Out","Nov","Dez"][mes%12]+" / Ano "+(Math.floor(mes/12)+1)+". Satisfação: "+satisfacao+"%. "+ativas.length+" reclamações ativas; "+novasReclamacoesMes+" novas e "+resolvidasReclamacoesMes+" resolvidas este mês. "+noticia};}
function painel(){tempoJogo.textContent=`${["Jan","Fev","Mar","Abr","Mai","Jun","Jul","Ago","Set","Out","Nov","Dez"][mes%12]} · Ano ${Math.floor(mes/12)+1}`;indicadoresEl.textContent=`${Math.round(din).toLocaleString("pt-PT")} € · Pop ${pop} · Empregos ${ec+ei}`;estadoEl.textContent=msg;
 const contar=t=>T.reduce((s,v)=>s+(v===t?1:0),0),escolas=contar(10),hospitais=contar(11),policia=contar(8);
 atualizarPainelReclamacoes();btZona.textContent=G.blocos.length?`Abrir zona · ${PT.formatarPercentagem(Math.min(.5,preenchimentoAtual()))}/50%`:"Abrir zona";if(painelGestao.style.display==="block")atualizarResumoGestao();missao.textContent=pop<100?"Objetivo: chegar a 100 habitantes ("+pop+"/100).":ec+ei<50?"Objetivo: criar 50 empregos ("+(ec+ei)+"/50).":!escolas?"Objetivo: construir a primeira escola.":!hospitais?"Objetivo: construir um hospital.":!policia?"Objetivo: construir um posto de polícia.":"Objetivo concluído! Continua a melhorar a qualidade de vida.";mostrarObjetivo();
 [...fer.children].forEach((b,k)=>b.className=k==ferr?"on":"")}
// pintar no mapa: avança pelo raio até bater no relevo
const cursor=new THREE.Mesh(caixa,new THREE.MeshBasicMaterial({transparent:true,opacity:.45,depthWrite:false}));cursor.scale.set(Q,8,Q);cursor.visible=false;S.add(cursor);
const raio=new THREE.Raycaster();
function apontar(ev){raio.setFromCamera({x:ev.clientX/innerWidth*2-1,y:1-ev.clientY/innerHeight*2},cam);const p=raio.ray.origin.clone();
 for(let k=0;k<4000;k++){p.addScaledVector(raio.ray.direction,6);if(p.y<=Math.max(0,alt(p.x,-p.z)))return idx(p.x,-p.z)}return -1}
let ultimoPintado=-1;
function sobre(ev){
 if(!ferr)return;
 const i=apontar(ev);cursor.visible=i>=0;if(i<0){if(!(ev.buttons&1))ultimoPintado=-1;return}
 cursor.position.set(cx(i),alt(cx(i),cy(i))+4,-cy(i));
 cursor.material.color.set((!fora[i]&&(ferr===13?T[i]:ferr===14?agua[i]&&!via[i]&&!T[i]&&!exist[i]:ferr===15?livre(i)&&viz(i,3,j=>agua[j])>0:ferr===16?zona(T[i])&&nv[i]<3:ferr===17?true:ferr===7?!agua[i]&&!via[i]&&!T[i]&&!exist[i]:ferr===4?!agua[i]&&!via[i]&&!T[i]&&!exist[i]:livre(i)))?0x22ff55:0xff3322);
 if(ev.buttons&1){
  if((ferr===4||ferr===14)&&i===ultimoPintado){
   // Mantém a estrada sem repetir a construção dentro da mesma quadrícula.
  }else if((ferr===4||ferr===14)&&ultimoPintado>=0&&ultimoPintado!==i){
   const x0=G.coluna(ultimoPintado),y0=G.linha(ultimoPintado),x1=G.coluna(i),y1=G.linha(i);
   let dx=Math.abs(x1-x0),sx=x0<x1?1:-1,dy=-Math.abs(y1-y0),sy=y0<y1?1:-1,err=dx+dy,x=x0,y=y0,alterou=false;
   // Avança um eixo de cada vez para que todos os segmentos partilhem uma aresta.
   for(;;){if(x===x1&&y===y1)break;const e2=2*err;
    if(e2>=dy){err+=dy;x+=sx;if(construir(G.em(x,y),true))alterou=true}
    if(e2<=dx){err+=dx;y+=sy;if(construir(G.em(x,y),true))alterou=true}
   }
   if(alterou){gravar();painel()}
  }else construir(i);
  ultimoPintado=i;
 }else ultimoPintado=-1;
}
c.addEventListener("pointermove",sobre);c.addEventListener("pointerdown",ev=>{if(ev.button===0){ultimoPintado=-1;sobre(ev)}});c.addEventListener("pointerup",()=>ultimoPintado=-1);c.addEventListener("pointercancel",()=>ultimoPintado=-1);
try{const s=await armazem.ler();if(s)carregar(s);carregado=true}
catch(e){console.warn("Gravação:",e);msg="Não consegui ler a cidade gravada. Não foi alterada; usa «Importar cidade» ou «Nova cidade»."}
expansao.aoCarregarAlturas((kx,ky)=>{const n=G.blocos.findIndex(b=>b[0]===kx&&b[1]===ky);if(n>=0)for(const i of indicesBloco(n))if(T[i]||turistico[i]||urbanismo.zonas[i])desenhar(i)});
simularPessoas();painel();if(reclamacoes.some(x=>x.estado==="aberta"&&!idsReclamacoesVistas.has(x.id)))setTimeout(abrirPopupReclamacoes,900);
let instante=performance.now();
setInterval(()=>{const agora=performance.now(),passou=Math.min(1000,agora-instante);instante=agora;if(pausado||document.hidden)return;acumuladorTempo+=passou*velocidadeSim;if(acumuladorTempo>=MS_MES){acumuladorTempo=0;passarMes()}},250);
window.jogo={objetivo:()=>missao.textContent,irTerrenoLivre,livres:()=>{let n=0;for(let i=0;i<N;i++)n+=livre(i);return n},ferramenta:k=>fer.children[k].click(),dados:()=>({T,nv,via,agua,exist,luz,cano,cx,cy,L,Q,N,G}),zonas:()=>({blocos:G.blocos.map(b=>[...b]),preenchimento:preenchimentoAtual(),candidatos:candidatos()}),abrirZona:(kx,ky)=>{const m=motivoZona(kx,ky);if(m)return m;abrirBloco(kx,ky);gravar();painel();return""},construirEm:(x,y,t)=>{const antes=ferr;ferr=t;const ok=construir(idx(x,y));ferr=antes;return ok},raio:raioDe,trafego:()=>trafego,
 estado:()=>({mes,din,divida,governo,cidadaos,resumo,trafego,abastecimento,orcamentoDetalhado,fonteFreguesias,calibracao,freguesias:SIM.estatisticasFreguesias(freguesias.map(f=>f.nome),mapaF,T,nv,cidadaos),nomeFreguesia:i=>freguesias[mapaF[i]]?.nome||"fora de Lisboa"}),
 centroVista:()=>({x:alvo.x,y:-alvo.z}),
 marcarProtecaoVista:(raio,proteger=true)=>{const centro=idx(alvo.x,-alvo.z);if(centro<0)return{ok:false,mensagem:"A vista está fora da área de jogo atual."};const indices=area(centro,raio);urbanismo=URB.marcarProtecao(urbanismo,indices,proteger);indices.forEach(desenhar);gravar();painel();return{ok:true,quantidade:indices.length}},
 definirZonaVista:(raio,uso,densidade)=>{const centro=idx(alvo.x,-alvo.z);if(centro<0)return{ok:false,mensagem:"A vista está fora da área de jogo atual."};const indices=area(centro,raio).filter(i=>!fora[i]&&!agua[i]&&!verde[i]&&!via[i]&&!exist[i]);urbanismo=URB.definirZona(urbanismo,indices,uso,densidade);indices.forEach(desenhar);gravar();painel();return{ok:true,quantidade:indices.filter(i=>!protegido(i)).length}},
 removerZonaVista:(raio)=>{const centro=idx(alvo.x,-alvo.z);if(centro<0)return{ok:false,mensagem:"A vista está fora da área de jogo atual."};const indices=area(centro,raio);urbanismo=URB.removerZona(urbanismo,indices);indices.forEach(desenhar);gravar();painel();return{ok:true,quantidade:indices.length}},
 resumoUrbanismo:()=>({protegidos:urbanismo.protegidos.length,parcelasZoneadas:Object.keys(urbanismo.zonas).length}),
 orcamento:(k,v)=>{governo.orcamento[k]=Math.max(50,Math.min(150,v));gravar()},prioridade:k=>{governo.prioridade=k;gravar()},
 votar:id=>{const p=governo.propostas.find(x=>x.id===id);if(!p)return "Proposta indisponível.";if(din<p.custo)return "Dinheiro insuficiente.";
  let m=-1,d=1e18;for(let i=0;i<N;i++){const q=(cx(i)-alvo.x)**2+(cy(i)+alvo.z)**2;if(q<d&&livre(i)){d=q;m=i}}if(m<0)return "Não há terreno livre.";
  din-=p.custo;T[m]=p.tipo;nv[m]=0;desenhar(m);governo.propostas=[];governo.aprovacao=Math.min(100,governo.aprovacao+Math.round(p.votos/10));msg=p.nome+": construído perto do centro da vista.";gravar();painel();return msg}};
window.iniciarPainelCidade?.(window.jogo);
}
