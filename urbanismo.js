// Regras de urbanismo independentes da interface e da renderização.
(function(root){
  const VERSAO=1,USOS=new Set(["residencial","comercial","industrial","misto","livre"]);
  // Regra de jogo deliberada: raio de 3 km em torno dos principais pontos turísticos.
  // Estes círculos não representam perímetros legais nem cartografia patrimonial oficial.
  const RAIO_PROTECAO_TURISTICA=3000,TAMANHO_CELULA=64,LADO_MAPA=256,ORIGEM_MAPA=-8192;
  const PONTOS_TURISTICOS=[
    {nome:"Torre de Belém",x:-4806,y:-4263},
    {nome:"Padrão dos Descobrimentos",x:-3907,y:-4040},
    {nome:"Mosteiro dos Jerónimos",x:-3980,y:-3573},
    {nome:"Castelo de São Jorge",x:2399,y:-1869},
    {nome:"Elevador de Santa Justa",x:1892,y:-2063},
    {nome:"Arco da Rua Augusta",x:2103,y:-2472},
    {nome:"MAAT",x:-3017,y:-3818},
    {nome:"Cristo Rei",x:-933,y:-5762}
  ];
  const INDICES_PROTECAO_TURISTICA=(()=>{
    const indices=[];
    for(let linha=0;linha<LADO_MAPA;linha++)for(let coluna=0;coluna<LADO_MAPA;coluna++){
      const x=ORIGEM_MAPA+(coluna+.5)*TAMANHO_CELULA,y=ORIGEM_MAPA+(linha+.5)*TAMANHO_CELULA;
      if(PONTOS_TURISTICOS.some(p=>(x-p.x)**2+(y-p.y)**2<=RAIO_PROTECAO_TURISTICA**2))indices.push(linha*LADO_MAPA+coluna);
    }
    return indices;
  })();
  const SET_PROTECAO_TURISTICA=new Set(INDICES_PROTECAO_TURISTICA);
  const DENSIDADES=new Set([1,2,3]);
  // Para terreno fora da grelha original de Lisboa (blocos novos), a regra aplica-se por coordenadas.
  const pontoProtegido=(x,y)=>PONTOS_TURISTICOS.some(p=>(x-p.x)**2+(y-p.y)**2<=RAIO_PROTECAO_TURISTICA**2);
  function normalizarEstado(valor){
    const s=valor&&typeof valor==="object"?valor:{};
    const protegidos=[...new Set((Array.isArray(s.protegidos)?s.protegidos:[]).filter(Number.isInteger).filter(i=>i>=0))].sort((a,b)=>a-b);
    const zonas={};
    for(const [chave,z] of Object.entries(s.zonas||{})){
      const i=Number(chave);
      if(!Number.isInteger(i)||i<0||!z||!USOS.has(z.uso)||!DENSIDADES.has(z.densidade))continue;
      zonas[i]={uso:z.uso,densidade:z.densidade};
    }
    const projetos=(Array.isArray(s.projetos)?s.projetos:[]).filter(p=>p&&typeof p.nome==="string"&&Number.isFinite(p.custo)&&Number.isInteger(p.duracao)&&p.duracao>0).map(p=>({
      id:String(p.id||""),nome:p.nome.slice(0,100),custo:Math.max(0,p.custo),duracao:p.duracao,
      restante:Math.max(0,Math.min(p.duracao,Number(p.restante)||p.duracao)),estado:p.estado==="concluido"?"concluido":"em curso"
    }));
    return {versao:VERSAO,protegidos,zonas,projetos};
  }
  function estaProtegido(estado,indice){if(SET_PROTECAO_TURISTICA.has(indice))return true;const a=estado?.protegidos||[];let lo=0,hi=a.length-1;while(lo<=hi){const m=(lo+hi)>>1;if(a[m]===indice)return true;if(a[m]<indice)lo=m+1;else hi=m-1}return false;}
  function marcarProtecao(estado,indices,proteger=true){
    const s=normalizarEstado(estado),set=new Set(s.protegidos);
    for(const i of indices||[])if(Number.isInteger(i)&&i>=0){if(proteger)set.add(i);else set.delete(i)}
    s.protegidos=[...set].sort((a,b)=>a-b);return s;
  }
  function definirZona(estado,indices,uso,densidade){
    if(!USOS.has(uso))throw new TypeError("Uso do solo inválido.");
    if(!DENSIDADES.has(densidade))throw new RangeError("Densidade deve ser 1, 2 ou 3.");
    const s=normalizarEstado(estado);
    for(const i of indices||[]){
      if(!Number.isInteger(i)||i<0||estaProtegido(s,i))continue;
      s.zonas[i]={uso,densidade};
    }
    return s;
  }
  function removerZona(estado,indices){
    const s=normalizarEstado(estado);
    for(const i of indices||[])if(Number.isInteger(i)&&i>=0)delete s.zonas[i];
    return s;
  }
  function podeConstruir(estado,indice,tipo){
    if(estaProtegido(estado,indice))return {permitido:false,motivo:"Área protegida: construção bloqueada."};
    const z=estado.zonas?.[indice];if(!z||z.uso==="livre"||z.uso==="misto")return {permitido:true};
    const usoPorTipo={1:"residencial",2:"comercial",3:"industrial",15:"misto"};
    return usoPorTipo[tipo]===z.uso?{permitido:true}:{permitido:false,motivo:"O uso desta parcela é "+z.uso+"."};
  }
  function nivelMaximo(estado,indice,predefinido=3){
    if(estaProtegido(estado,indice))return 0;
    return estado.zonas?.[indice]?.densidade||predefinido;
  }
  function avaliarEvolucao({estado,indice,nivel=0,procura=0,acessibilidade=0,servicos=0,ambiente=0}){
    if(estaProtegido(estado,indice))return {acao:"manter",nivel,protegido:true,razao:"Área protegida."};
    const maximo=nivelMaximo(estado,indice,3);
    const pontuacao=procura*.35+acessibilidade*.25+servicos*.25+ambiente*.15;
    if(nivel<maximo&&pontuacao>=65)return {acao:"evoluir",nivel:nivel+1,protegido:false,pontuacao};
    if(nivel>0&&pontuacao<25)return {acao:"degradar",nivel:nivel-1,protegido:false,pontuacao};
    return {acao:"manter",nivel,protegido:false,pontuacao};
  }
  function calcularCapacidades({T,nv,via}){
    const capacidade={agua:0,energia:0,saude:0,educacao:0,seguranca:0,bombeiros:0,residuos:0,transportes:0};
    for(let i=0;i<T.length;i++){
      const n=Math.max(1,nv[i]||1),t=T[i];
      if(t===6)capacidade.agua+=1200*n;
      if(t===5)capacidade.energia+=1500*n;
      if(t===11)capacidade.saude+=250*n;
      if(t===10)capacidade.educacao+=180*n;
      if(t===8)capacidade.seguranca+=500*n;
      if(t===9)capacidade.bombeiros+=350*n;
      if(t===12)capacidade.residuos+=700*n;
      if(t===4||t===14||via?.[i])capacidade.transportes+=60;
    }
    return capacidade;
  }
  function calcularEconomia({populacao=0,empregos=0,imposto=9,rendas=0,atividadeComercial=0,atividadeIndustrial=0,custosServicos=0,manutencao=0,juros=0,receitaTransportes=0}={}){
    const taxa=Math.max(0,Math.min(20,imposto))/100;
    const receitaFiscal=Math.round(populacao*850*taxa+empregos*420*taxa);
    const receitaPrivada=Math.round(Math.max(0,rendas)*.04+Math.max(0,atividadeComercial)*.06+Math.max(0,atividadeIndustrial)*.04);
    const receitas=receitaFiscal+receitaPrivada+Math.max(0,receitaTransportes);
    const despesas=Math.round(Math.max(0,custosServicos)+Math.max(0,manutencao)+Math.max(0,juros));
    return {receitaFiscal,receitaPrivada,receitaTransportes:Math.max(0,Math.round(receitaTransportes)),receitas,despesas,saldo:receitas-despesas};
  }
  function consolidarOrcamento(receitas={},despesas={},eventos=0){
    const r={};for(const[k,v]of Object.entries(receitas))r[k]=Math.round(Number.isFinite(v)?v:0);
    const d={};for(const[k,v]of Object.entries(despesas))d[k]=Math.round(Math.max(0,Number.isFinite(v)?v:0));
    const totalReceitas=Object.values(r).reduce((s,v)=>s+v,0)+Math.max(0,Math.round(eventos));
    const totalDespesas=Object.values(d).reduce((s,v)=>s+v,0)+Math.max(0,Math.round(-eventos));
    return {receitas:r,despesas:d,eventos:Math.round(eventos),totalReceitas,totalDespesas,saldo:totalReceitas-totalDespesas};
  }
  function calcularAmbiente({parques=0,arvores=0,industria=0,trafego=0,residuos=0,aguaPoluida=0}={}){
    const verde=Math.min(100,parques*.8+arvores*.2);
    const poluicao=Math.max(0,Math.min(100,industria*.45+trafego*.35+residuos*.15+aguaPoluida*.05-verde*.12));
    const qualidade=Math.max(0,Math.min(100,100-poluicao*.55+verde*.25));
    return {espacosVerdes:Math.round(verde),poluicao:Math.round(poluicao),qualidadeAmbiental:Math.round(qualidade)};
  }
  function criarProjeto({id,nome,custo,duracao}){
    if(typeof nome!=="string"||!nome.trim()||!Number.isFinite(custo)||custo<0||!Number.isInteger(duracao)||duracao<1)throw new TypeError("Projeto inválido.");
    return {id:String(id),nome:nome.trim().slice(0,100),custo:Math.round(custo),duracao,restante:duracao,estado:"em curso"};
  }
  function avancarProjetos(projetos){
    return (projetos||[]).map(p=>p.estado==="concluido"?p:{...p,restante:Math.max(0,p.restante-1),estado:p.restante<=1?"concluido":"em curso"});
  }
  function coordenadasChunk(x,y,tamanho=16384){
    if(!Number.isFinite(x)||!Number.isFinite(y)||!Number.isFinite(tamanho)||tamanho<=0)throw new TypeError("Coordenadas de mundo inválidas.");
    return {x:Math.floor(x/tamanho),y:Math.floor(y/tamanho),chave:Math.floor(x/tamanho)+":"+Math.floor(y/tamanho)};
  }
  function resumirTransportes(dados){
    const rotas=Array.isArray(dados?.routes)?dados.routes:[];
    const operadores={};
    for(const r of rotas){const a=r.agency||"Sem operador";operadores[a]=(operadores[a]||0)+1}
    return {fonte:"GTFS estático",tempoReal:false,rotas:rotas.length,operadores,viagensDia:rotas.reduce((s,r)=>s+Math.max(0,Number(r.trips_per_day)||0),0)};
  }
  root.LisboaUrbanismo={pontoProtegido,VERSAO,RAIO_PROTECAO_TURISTICA,PONTOS_TURISTICOS,indicesProtecaoTuristica:()=>INDICES_PROTECAO_TURISTICA.slice(),normalizarEstado,estaProtegido,marcarProtecao,definirZona,removerZona,podeConstruir,nivelMaximo,avaliarEvolucao,calcularCapacidades,calcularEconomia,consolidarOrcamento,calcularAmbiente,criarProjeto,avancarProjetos,coordenadasChunk,resumirTransportes};
})(globalThis);
