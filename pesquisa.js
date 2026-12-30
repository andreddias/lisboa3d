// O Photon devolve um resultado por cada objeto do OpenStreetMap (estação, plataformas,
// troços de ponte...). Junta os que têm o mesmo nome e estão próximos uns dos outros.
(function(root){
  const normalizar=t=>{const n=String(t).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim();return n==="tower of belem"||n==="belem tower"?"torre de belem":n};
  function agrupar(locais,distancia=1500,max=10){
    let grupos=[];
    for(const local of locais){
      const nome=normalizar(local.nome);
      const perto=grupos.filter(g=>g.nome===nome&&g.pontos.some(p=>Math.hypot(p.x-local.x,p.y-local.y)<=distancia));
      if(!perto.length){grupos.push({nome,local,pontos:[local]});continue}
      // um ponto pode ligar dois grupos (troços seguidos de uma ponte)
      const[base,...resto]=perto;base.pontos.push(local);
      for(const g of resto)base.pontos.push(...g.pontos);
      grupos=grupos.filter(g=>!resto.includes(g));
    }
    return grupos.slice(0,max).map(g=>g.pontos.find(p=>/^torre de bel[eé]m$/i.test(p.nome))||g.local); // prefere o nome em português quando há variantes traduzidas
  }
  root.LisboaPesquisa={agrupar};
})(globalThis);
