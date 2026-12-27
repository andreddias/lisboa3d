// Simulação da cidade sem DOM: freguesias, cidadãos, economia, tráfego e governação.
// Todos os valores (salários, rendas, etc.) são parâmetros do jogo, não estatísticas oficiais.
(function(root){
  const TIPO={CASA:1,COMERCIO:2,INDUSTRIA:3,ESTRADA:4,POLICIA:8,ESCOLA:10,HOSPITAL:11,PONTE:14,RIBEIRINHA:15};
  // capacidade[grupo][nivel-1]: habitantes (casas) ou postos de trabalho (comércio e indústria)
  const CAPACIDADE=[[20,60,200],[10,30,100],[15,40,90]];
  const capacidade=(t,n)=>CAPACIDADE[t===TIPO.RIBEIRINHA?1:t-1]?.[n-1]||0;
  const SERVICOS={saude:{nome:"Saúde",tipo:11},seguranca:{nome:"Segurança",tipo:8},educacao:{nome:"Educação",tipo:10},limpeza:{nome:"Limpeza",tipo:12},bombeiros:{nome:"Bombeiros",tipo:9},vias:{nome:"Estradas",tipo:4}};
  const NOMES=["Ana","Maria","Joana","Rita","Inês","Sofia","Carla","Marta","Beatriz","Leonor","João","Pedro","Rui","Tiago","Miguel","Nuno","Carlos","Diogo","André","Francisco"];
  const APELIDOS=["Silva","Santos","Ferreira","Pereira","Oliveira","Costa","Rodrigues","Martins","Sousa","Fernandes","Gonçalves","Gomes","Lopes","Marques","Almeida"];
  const MAX_CIDADAOS=6000;

  function aleatorio(semente){ // mulberry32: determinístico
    let a=semente>>>0;
    return()=>{a=(a+0x6D2B79F5)>>>0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296};
  }

  // ---------- freguesias ----------
  function dentroAneis(x,y,aneis){ // regra par-ímpar (suporta buracos e multipolígonos)
    let dentro=false;
    for(const r of aneis)for(let i=0,j=r.length-1;i<r.length;j=i++){
      const[xi,yi]=r[i],[xj,yj]=r[j];
      if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)dentro=!dentro;
    }
    return dentro;
  }
  // Devolve um mapa célula -> índice da freguesia (-1 fora de Lisboa).
  function mapaFreguesias(freguesias,L,Q){
    const mapa=new Int8Array(L*L).fill(-1),meio=L*Q/2;
    freguesias.forEach((f,n)=>{
      let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
      for(const r of f.aneis)for(const[x,y]of r){x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y)}
      const a=Math.max(0,Math.floor((x0+meio)/Q)),b=Math.min(L-1,Math.floor((x1+meio)/Q));
      const c=Math.max(0,Math.floor((y0+meio)/Q)),d=Math.min(L-1,Math.floor((y1+meio)/Q));
      for(let l=c;l<=d;l++)for(let k=a;k<=b;k++)
        if(mapa[l*L+k]<0&&dentroAneis((k+.5)*Q-meio,(l+.5)*Q-meio,f.aneis))mapa[l*L+k]=n;
    });
    return mapa;
  }
  function estatisticasFreguesias(nomes,mapa,T,nv,cidadaos){
    const s=nomes.map(nome=>({nome,residentes:0,empregados:0,desempregados:0,postos:0,renda:0,satisfacao:0}));
    for(let i=0;i<T.length;i++){const n=mapa[i];if(n<0||!nv[i])continue;
      if(T[i]===2||T[i]===3||T[i]===15)s[n].postos+=capacidade(T[i],nv[i])}
    for(const c of cidadaos){const f=s[mapa[c.casa]];if(!f)continue;
      f.residentes++;f.renda+=c.renda;f.satisfacao+=c.satisfacao;
      if(c.emprego>=0)f.empregados++;else if(c.ativo)f.desempregados++}
    for(const f of s)if(f.residentes){f.renda=Math.round(f.renda/f.residentes);f.satisfacao=Math.round(f.satisfacao/f.residentes)}
    return s;
  }

  // ---------- cidadãos ----------
  function criarCidadao(casa,vaga){
    const r=aleatorio(Math.imul(casa+1,7919)+vaga);
    const nome=NOMES[r()*NOMES.length|0]+" "+APELIDOS[r()*APELIDOS.length|0];
    const idade=18+(r()*62|0);
    return {id:casa+":"+vaga,casa,vaga,nome,idade,ativo:idade<67,emprego:-1,salario:0,renda:0,satisfacao:60,desemprego:0,entrada:7+(r()*3|0),necessidades:[],decisao:"ficar"};
  }
  // Mantém os cidadãos existentes e ajusta-os à capacidade atual das casas.
  function sincronizarCidadaos(cidadaos,T,nv){
    const porCasa=new Map();
    for(const c of cidadaos){if(!porCasa.has(c.casa))porCasa.set(c.casa,new Map());porCasa.get(c.casa).set(c.vaga,c)}
    const lista=[];
    for(let i=0;i<T.length&&lista.length<MAX_CIDADAOS;i++){
      if(T[i]!==TIPO.CASA||!nv[i])continue;
      const atuais=porCasa.get(i),lotacao=capacidade(1,nv[i]);
      for(let v=0;v<lotacao&&lista.length<MAX_CIDADAOS;v++)lista.push(atuais?.get(v)||criarCidadao(i,v));
    }
    return lista;
  }
  // L pode ser o lado de uma grelha quadrada ou uma grelha com blocos (grelha.js)
  const grade=L=>typeof L!=="number"?L:{total:L*L,coluna:i=>i%L,linha:i=>Math.floor(i/L),em:(x,y)=>x<0||y<0||x>=L||y>=L?-1:y*L+x};
  const distancia=(a,b,g)=>Math.abs(g.coluna(a)-g.coluna(b))+Math.abs(g.linha(a)-g.linha(b));
  // Mercado de trabalho: cada pessoa ativa fica no emprego ou escolhe o posto livre mais próximo.
  function mercadoTrabalho(cidadaos,T,nv,L){
    const locais=[];
    for(let i=0;i<T.length;i++)if((T[i]===2||T[i]===3||T[i]===15)&&nv[i])locais.push({i,livres:capacidade(T[i],nv[i])});
    const porIndice=new Map(locais.map(x=>[x.i,x]));
    const procura=[];
    for(const c of cidadaos){
      const atual=c.ativo&&porIndice.get(c.emprego);
      if(atual&&atual.livres>0)atual.livres--;else{c.emprego=-1;c.salario=0;if(c.ativo)procura.push(c)}
    }
    const g=grade(L);
    for(const c of procura){
      let melhor=null,d=1e9;
      for(const x of locais){if(!x.livres)continue;const q=distancia(c.casa,x.i,g);if(q<d){d=q;melhor=x}}
      if(melhor){melhor.livres--;c.emprego=melhor.i;c.desemprego=0;
        c.salario=(T[melhor.i]===3?1000:900)+(nv[melhor.i]-1)*250}
      else c.desemprego++;
    }
  }

  // ---------- economia ----------
  function cadeiaAbastecimento(T,nv){
    let producao=0,procura=0;
    for(let i=0;i<T.length;i++){if(!nv[i])continue;
      if(T[i]===3)producao+=capacidade(3,nv[i]);
      else if(T[i]===2||T[i]===15)procura+=capacidade(T[i],nv[i])*.6}
    // o porto garante metade do abastecimento; a indústria local cobre o resto
    const nivel=procura?Math.min(1,.5+.5*producao/procura):1;
    return {producao:Math.round(producao),procura:Math.round(procura),abastecimento:nivel};
  }
  const CUSTO_VIDA=450;
  // valorCelula(i): atratividade da localização (parques, água, serviços)
  function economia(cidadaos,taxa,valorCelula,fatorRenda=()=>1){
    const casas=new Map();let rendas=0,salarios=0,empregados=0,ativos=0,esforco=0;
    for(const c of cidadaos){
      if(!casas.has(c.casa))casas.set(c.casa,Math.round((250+valorCelula(c.casa)*4)*fatorRenda(c.casa)));
      c.renda=casas.get(c.casa);rendas+=c.renda;
      if(c.ativo){ativos++;if(c.emprego>=0){empregados++;salarios+=c.salario}}
      const rendimento=(c.salario||(c.ativo?400:700))*(1-taxa/100);
      c.folga=Math.round(rendimento-c.renda-CUSTO_VIDA);
      if(c.folga<0)esforco++;
    }
    const n=cidadaos.length;
    return {rendaMedia:n?Math.round(rendas/n):0,salarioMedio:empregados?Math.round(salarios/empregados):0,
      desemprego:ativos?Math.round((ativos-empregados)/ativos*100):0,emDificuldade:n?Math.round(esforco/n*100):0};
  }

  // Necessidades e decisão individual. tem(i) devolve a lista de falhas da casa i.
  function decidir(cidadaos,falhas){
    const cache=new Map();
    for(const c of cidadaos){
      if(!cache.has(c.casa))cache.set(c.casa,falhas(c.casa));
      const n=[...cache.get(c.casa)];
      if(c.ativo&&c.emprego<0)n.push("emprego");
      if(c.folga<0)n.push("habitacao");
      c.necessidades=n;
      c.satisfacao=Math.max(0,Math.min(100,80-n.length*14+Math.max(-10,Math.min(10,(c.folga||0)/60))|0));
      c.decisao=c.desemprego>=3?"pensa em sair da cidade":c.ativo&&c.emprego<0?"procura emprego":c.folga<0?"procura casa mais barata":n.length?"reclama junto da câmara":"ficar";
    }
  }
  const FRASES={agua:"não tenho água em casa",energia:"estamos sem eletricidade",estrada:"não há estrada para chegar a casa",saude:"o hospital fica demasiado longe",seguranca:"falta polícia na minha rua",emprego:"não consigo arranjar trabalho",habitacao:"o salário não chega para a renda"};
  function mensagens(cidadaos,max=5){
    const vistos=new Set(),saida=[];
    for(const c of [...cidadaos].sort((a,b)=>a.satisfacao-b.satisfacao)){
      const p=c.necessidades[0];if(!p||vistos.has(p))continue;vistos.add(p);
      saida.push({autor:c.nome,casa:c.casa,texto:"Senhor presidente, "+FRASES[p]+"."});
      if(saida.length>=max)break;
    }
    return saida;
  }
  // Onde está o cidadão à hora h (0-23).
  function localAHora(c,h){
    if(c.emprego<0)return "em casa";
    if(h===c.entrada-1||h===c.entrada+9)return "em deslocação";
    return h>=c.entrada&&h<c.entrada+9?"no trabalho":"em casa";
  }

  // ---------- tráfego: procura origem-destino com rotas alternativas ----------
  function paresOD(cidadaos){
    const m=new Map();
    for(const c of cidadaos){if(c.emprego<0)continue;
      if(!m.has(c.casa))m.set(c.casa,new Map());const d=m.get(c.casa);d.set(c.emprego,(d.get(c.emprego)||0)+1)}
    return m;
  }
  function viaProxima(i,via,L,raio=4){
    const g=grade(L),x=g.coluna(i),y=g.linha(i);let melhor=-1,dist=1e9;
    for(let dy=-raio;dy<=raio;dy++)for(let dx=-raio;dx<=raio;dx++){
      const j=g.em(x+dx,y+dy);if(j<0||!via(j))continue;
      const d=dx*dx+dy*dy;if(d<dist){dist=d;melhor=j}}
    return melhor;
  }
  // Atribuição incremental: cada parcela da procura escolhe o caminho mais rápido
  // tendo em conta a carga das parcelas anteriores (função BPR).
  function atribuirTrafego(od,via,L,{capacidadeVia=120,parcelas=[.5,.3,.2]}={}){
    const g=grade(L),N=g.total,carga=new Float32Array(N),custo=new Float64Array(N),ant=new Int32Array(N);
    const pedidos=[];let viagens=0,semRota=0;
    for(const[casa,destinos]of od){
      const origem=viaProxima(casa,via,g),alvos=new Map();
      for(const[emprego,n]of destinos){const f=viaProxima(emprego,via,g);viagens+=n;
        if(origem<0||f<0)semRota+=n;else alvos.set(f,(alvos.get(f)||0)+n)}
      if(alvos.size)pedidos.push({origem,alvos});
    }
    let tempoLivre=0,tempoReal=0;
    const rotas=[]; // caminhos da primeira parcela, para desenhar carros no mapa
    for(let p=0;p<parcelas.length;p++){
      const tempo=i=>1+.15*Math.pow(carga[i]/capacidadeVia,4);
      const nova=new Float32Array(N);
      for(const{origem,alvos}of pedidos){
        custo.fill(Infinity);custo[origem]=0;ant[origem]=-1;
        const heap=[[0,origem]];let faltam=alvos.size;
        while(heap.length&&faltam){
          const[d,i]=retirar(heap);if(d>custo[i])continue;
          if(alvos.has(i))faltam--;
          const x=g.coluna(i),y=g.linha(i);
          for(const j of[g.em(x-1,y),g.em(x+1,y),g.em(x,y-1),g.em(x,y+1)]){
            if(j<0||j>=N||!via(j))continue;
            const nd=d+tempo(j);if(nd<custo[j]){custo[j]=nd;ant[j]=i;inserir(heap,[nd,j])}
          }
        }
        for(const[fim,n]of alvos){
          if(custo[fim]===Infinity){if(!p)semRota+=n;continue}
          const q=n*parcelas[p];for(let i=fim;i!==-1;i=ant[i])nova[i]+=q;
          if(!p&&fim!==origem){const celulas=[];for(let i=fim;i!==-1;i=ant[i])celulas.push(i);rotas.push({viagens:n,celulas:celulas.reverse()})}
        }
      }
      for(let i=0;i<N;i++)carga[i]+=nova[i];
    }
    for(let i=0;i<N;i++)if(carga[i]){tempoLivre+=carga[i];tempoReal+=carga[i]*(1+.15*Math.pow(carga[i]/capacidadeVia,4))}
    let saturadas=0,maxima=0;for(let i=0;i<N;i++){if(carga[i]>capacidadeVia)saturadas++;maxima=Math.max(maxima,carga[i])}
    const atraso=tempoLivre?tempoReal/tempoLivre-1:0;
    rotas.sort((a,b)=>b.viagens-a.viagens);rotas.length=Math.min(rotas.length,40);
    return {rotas,capacidadeVia,carga,viagens,semRota,saturadas,ocupacaoMaxima:Math.round(maxima/capacidadeVia*100),congestionamento:Math.round(Math.min(100,atraso*100))};
  }
  function inserir(h,v){let i=h.push(v)-1;while(i){const p=(i-1)>>1;if(h[p][0]<=v[0])break;h[i]=h[p];i=p}h[i]=v}
  function retirar(h){
    const topo=h[0],v=h.pop();
    if(h.length){let i=0;for(;;){let f=2*i+1;if(f>=h.length)break;if(f+1<h.length&&h[f+1][0]<h[f][0])f++;if(h[f][0]>=v[0])break;h[i]=h[f];i=f}h[i]=v}
    return topo;
  }

  // ---------- governação ----------
  const PROPOSTAS=[
    {tipo:7,nome:"Novo parque de bairro",custo:1000},{tipo:10,nome:"Nova escola",custo:4000},
    {tipo:8,nome:"Novo posto de polícia",custo:3000},{tipo:9,nome:"Novo quartel de bombeiros",custo:3000},
    {tipo:11,nome:"Novo hospital",custo:8000},{tipo:12,nome:"Centro de recolha de lixo",custo:4000}
  ];
  const MANDATO=48;
  function governoInicial(){
    const orcamento={};for(const k in SERVICOS)orcamento[k]=100;
    return {orcamento,prioridade:"",aprovacao:60,eleicoes:[],propostas:[],semEmprestimoAte:0};
  }
  function normalizarGoverno(g){const b=governoInicial();return{...b,...g,orcamento:{...b.orcamento,...g?.orcamento}}}
  // Financiamento (50-150 %) e prioridade alteram o alcance e o custo de cada serviço.
  const nivelServico=(g,chave)=>(g.orcamento[chave]??100)/100*(g.prioridade===chave?1.2:1);
  const raioServico=(g,chave,base)=>Math.max(1,Math.round(base*nivelServico(g,chave)));
  const custoManutencao=(g,tipo,base)=>{for(const k in SERVICOS)if(SERVICOS[k].tipo===tipo||(k==="vias"&&tipo===14))return base*(g.orcamento[k]??100)/100*(g.prioridade===k?1.1:1);return base};
  function aprovacaoAlvo(g,{satisfacao=60,desemprego=0,emDificuldade=0,congestionamento=0,taxa=9,saldo=0}){
    const cortes=Object.values(g.orcamento).reduce((s,v)=>s+Math.min(0,v-100),0)/20;
    return Math.max(0,Math.min(100,satisfacao+(9-taxa)*2-desemprego*.3-emDificuldade*.15-congestionamento*.15+(saldo<0?-5:2)+cortes));
  }
  // Atualiza aprovação, abre o orçamento participativo (janeiro) e faz eleições (4 em 4 anos).
  function mesGoverno(g,mes,metricas){
    g.aprovacao=Math.round(g.aprovacao*.7+aprovacaoAlvo(g,metricas)*.3);
    const avisos=[];
    if(mes>0&&mes%12===0){
      const r=aleatorio(mes*31+7);
      g.propostas=[...PROPOSTAS].map(p=>({p,o:r()})).sort((a,b)=>a.o-b.o).slice(0,3).map((x,n)=>({...x.p,votos:0,id:n}));
      let resto=100;g.propostas.forEach((p,n)=>{p.votos=n===2?resto:Math.round(20+r()*25);resto-=p.votos});
      avisos.push("Orçamento participativo aberto: escolhe uma proposta no painel Cidade.");
    }
    if(mes>0&&mes%MANDATO===0){
      const venceu=g.aprovacao>=50;g.eleicoes.push({mes,aprovacao:g.aprovacao,venceu});
      if(!venceu)g.semEmprestimoAte=mes+12;
      avisos.push(venceu?`Eleições: foste reeleito com ${g.aprovacao}% de aprovação.`:`Eleições: aprovação de ${g.aprovacao}%. Perdeste a maioria e não podes pedir empréstimos durante um ano.`);
    }
    return avisos;
  }

  root.LisboaSimulacao={capacidade,SERVICOS,MANDATO,aleatorio,dentroAneis,mapaFreguesias,estatisticasFreguesias,sincronizarCidadaos,mercadoTrabalho,cadeiaAbastecimento,economia,decidir,mensagens,localAHora,paresOD,viaProxima,atribuirTrafego,governoInicial,normalizarGoverno,nivelServico,raioServico,custoManutencao,aprovacaoAlvo,mesGoverno};
})(globalThis);
