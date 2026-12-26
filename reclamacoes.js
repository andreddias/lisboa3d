// Motor determinístico de reclamações: só cria pedidos quando há necessidades não satisfeitas.
(function(root){
  const TIPOS={
    agua:{titulo:"Falta de água",pedido:"Os moradores reportam falta de abastecimento de água.",resposta:"Constrói uma bomba de água e liga a zona à rede."},
    energia:{titulo:"Falta de eletricidade",pedido:"Os moradores reportam falhas no fornecimento de eletricidade.",resposta:"Constrói uma central elétrica e liga a zona à rede."},
    estrada:{titulo:"Falta de acesso rodoviário",pedido:"Os moradores têm dificuldade em chegar a casa e aos serviços.",resposta:"Liga a zona à rede de estradas."},
    saude:{titulo:"Acesso insuficiente à saúde",pedido:"Os moradores estão demasiado longe de um hospital.",resposta:"Constrói um hospital mais próximo desta zona."},
    seguranca:{titulo:"Falta de cobertura policial",pedido:"Os moradores pedem maior presença e proteção policial.",resposta:"Constrói um posto de polícia mais próximo."},
    congestionamento:{titulo:"Trânsito intenso",pedido:"Os moradores queixam-se de congestionamento na cidade.",resposta:"Melhora a rede viária e distribui melhor habitação e emprego."},
    poluicao:{titulo:"Poluição elevada",pedido:"Os moradores pedem medidas para melhorar a qualidade do ar.",resposta:"Reduz a concentração industrial e aumenta os espaços verdes."}
  };
  function regiao(indice,L){
    const x=indice%L,y=Math.floor(indice/L),este=x>=L/2,norte=y>=L/2;
    return (norte?"Norte":"Sul")+" "+(este?"Este":"Oeste");
  }
  function avaliar(zonas,indicadores,L,localDe){
    const grupos=new Map();
    function adicionar(tipo,local,residentes,estabelecimentos){
      const chave=tipo+"|"+local,atual=grupos.get(chave)||{chave,tipo,local,residentes:0,estabelecimentos:0};
      atual.residentes+=residentes||0;atual.estabelecimentos+=estabelecimentos||1;grupos.set(chave,atual);
    }
    for(const z of zonas){
      const local=localDe?.(z.indice)||regiao(z.indice,L);
      for(const tipo of ["agua","energia","estrada","saude","seguranca"])if(z.problemas?.includes(tipo))adicionar(tipo,local,z.residentes,z.estabelecimentos||1);
    }
    if((indicadores.congestionamento||0)>=60)adicionar("congestionamento","Toda a cidade",indicadores.habitantes||0,indicadores.edificios||1);
    if((indicadores.poluicao||0)>=50)adicionar("poluicao","Toda a cidade",indicadores.habitantes||0,indicadores.edificios||1);
    return [...grupos.values()].map(g=>({...g,...TIPOS[g.tipo],gravidade:g.estabelecimentos>=8||g.residentes>=300?"alta":g.estabelecimentos>=3||g.residentes>=100?"média":"baixa"}));
  }
  function sincronizar(historico,problemas,mes){
    const lista=Array.isArray(historico)?historico.map(x=>({...x})):[],abertas=new Map(lista.filter(x=>x.estado==="aberta").map(x=>[x.chave,x]));
    const presentes=new Set(),novas=[],resolvidas=[];
    for(const p of problemas){
      presentes.add(p.chave);const existente=abertas.get(p.chave);
      if(existente){Object.assign(existente,{residentes:p.residentes,estabelecimentos:p.estabelecimentos,gravidade:p.gravidade,ultimaAtualizacao:mes});}
      else{const item={...p,id:"reclamacao-"+mes+"-"+p.chave,criadaEm:mes,ultimaAtualizacao:mes,estado:"aberta"};lista.push(item);novas.push(item);}
    }
    for(const item of lista)if(item.estado==="aberta"&&!presentes.has(item.chave)){item.estado="resolvida";item.resolvidaEm=mes;resolvidas.push(item);}
    const limpo=lista.filter(x=>x.estado==="aberta"||mes-(x.resolvidaEm??mes)<=24).slice(-60);
    return {historico:limpo,novas,resolvidas,ativas:limpo.filter(x=>x.estado==="aberta")};
  }
  root.LisboaReclamacoes={avaliar,sincronizar};
})(globalThis);
