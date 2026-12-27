// Ferramentas de urbanismo: proteção manual de áreas e zoneamento do solo.
(function(root){
 function iniciarPainelUrbanismo(jogo){
  if(!jogo||typeof jogo.marcarProtecaoVista!=="function")return;
  const css=document.createElement("style");
  css.textContent="#painel-urbanismo{position:fixed;right:12px;top:12px;z-index:28;width:min(330px,calc(100vw - 24px));max-height:65vh;overflow:auto;box-sizing:border-box;padding:12px;border:1px solid #ffffff35;border-radius:13px;background:#10202cf2;color:#f5f8fc;font:12px system-ui;box-shadow:0 8px 28px #0006}#painel-urbanismo button,#painel-urbanismo select{min-height:36px;border:1px solid #ffffff40;border-radius:8px;background:#263b50;color:#fff;padding:6px 9px;font:inherit}#painel-urbanismo button{cursor:pointer}#painel-urbanismo .linha-urb{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0}#painel-urbanismo label{display:grid;gap:4px;flex:1;min-width:100px}#painel-urbanismo small{display:block;color:#c4d2df;line-height:1.45}#painel-urbanismo .estado-urb{padding:8px;border-radius:8px;background:#ffffff12;margin-top:8px}";
  document.head.appendChild(css);
  const abrir=document.createElement("button");abrir.type="button";abrir.textContent="Urbanismo";abrir.style.cssText="min-height:40px;padding:8px 12px;border:1px solid #ffffff50;border-radius:9px;background:#102b42e8;color:#fff;font:600 12px system-ui";
  const painel=document.createElement("aside");painel.id="painel-urbanismo";painel.hidden=true;
  const topo=document.createElement("div");topo.style.cssText="display:flex;justify-content:space-between;align-items:center;gap:8px";
  const titulo=document.createElement("b");titulo.textContent="Planeamento urbano";
  const fechar=document.createElement("button");fechar.type="button";fechar.textContent="Fechar";fechar.onclick=()=>painel.hidden=true;
  topo.append(titulo,fechar);
  const nota=document.createElement("small");nota.textContent="As ações aplicam-se a uma área quadrada centrada na posição atual da vista do mapa. Protege manualmente zonas turísticas e o seu enquadramento antes de desenvolver áreas próximas.";
  const raioLabel=document.createElement("label");raioLabel.textContent="Raio da área (quadrículas para cada lado)";
  const raio=document.createElement("select");
  for(const n of [1,2,3,4,5,6,8,10]){const o=document.createElement("option");o.value=String(n);o.textContent=(n*2+1)+" × "+(n*2+1)+" quadrículas";if(n===2)o.selected=true;raio.appendChild(o)}
  raioLabel.appendChild(raio);
  const proteger=document.createElement("button");proteger.type="button";proteger.textContent="Proteger área";
  proteger.onclick=()=>{const r=jogo.marcarProtecaoVista(Number(raio.value),true);estado.textContent=r.ok?"Área protegida: "+r.quantidade+" quadrículas. Construção, demolição e evolução automática ficam bloqueadas.":r.mensagem;atualizar()};
  const libertar=document.createElement("button");libertar.type="button";libertar.textContent="Retirar proteção";
  libertar.onclick=()=>{const r=jogo.marcarProtecaoVista(Number(raio.value),false);estado.textContent=r.ok?"Proteção removida de até "+r.quantidade+" quadrículas.":r.mensagem;atualizar()};
  const usoLabel=document.createElement("label");usoLabel.textContent="Uso do solo";
  const uso=document.createElement("select");
  for(const [v,t] of [["residencial","Residencial"],["comercial","Comercial"],["industrial","Industrial"],["misto","Misto"],["livre","Sem restrição"]]){const o=document.createElement("option");o.value=v;o.textContent=t;uso.appendChild(o)}
  usoLabel.appendChild(uso);
  const densLabel=document.createElement("label");densLabel.textContent="Densidade máxima";
  const dens=document.createElement("select");
  for(const [v,t] of [["1","Baixa (1 nível)"],["2","Média (2 níveis)"],["3","Alta (3 níveis)"]]){const o=document.createElement("option");o.value=v;o.textContent=t;if(v==="2")o.selected=true;dens.appendChild(o)}
  densLabel.appendChild(dens);
  const zonear=document.createElement("button");zonear.type="button";zonear.textContent="Aplicar zoneamento";
  zonear.onclick=()=>{const r=jogo.definirZonaVista(Number(raio.value),uso.value,Number(dens.value));estado.textContent=r.ok?"Zoneamento aplicado às parcelas disponíveis. As áreas protegidas foram ignoradas.":r.mensagem;atualizar()};
  const limpar=document.createElement("button");limpar.type="button";limpar.textContent="Remover zoneamento";
  limpar.onclick=()=>{const r=jogo.removerZonaVista(Number(raio.value));estado.textContent=r.ok?"Restrições de uso removidas da área selecionada.":r.mensagem;atualizar()};
  const estado=document.createElement("div");estado.className="estado-urb";estado.setAttribute("role","status");estado.textContent="Posiciona a vista sobre a área que pretendes proteger ou zonear.";
  const resumo=document.createElement("small");
  const atualizar=()=>{const s=jogo.resumoUrbanismo();resumo.textContent=s.protegidos+" quadrículas protegidas · "+s.parcelasZoneadas+" parcelas com zoneamento.";};
  const barraMapa=document.getElementById("m");
  const arrumarPainel=()=>{painel.style.top=Math.max(12,(barraMapa?.getBoundingClientRect().bottom||0)+8)+"px"};
  painel.append(topo,nota,raioLabel);
  const acoesProtecao=document.createElement("div");acoesProtecao.className="linha-urb";acoesProtecao.append(proteger,libertar);
  const escolhas=document.createElement("div");escolhas.className="linha-urb";escolhas.append(usoLabel,densLabel);
  const acoesZona=document.createElement("div");acoesZona.className="linha-urb";acoesZona.append(zonear,limpar);
  painel.append(acoesProtecao,escolhas,acoesZona,estado,resumo);
  abrir.onclick=()=>{painel.hidden=!painel.hidden;if(!painel.hidden)arrumarPainel();atualizar()};
  if(barraMapa)barraMapa.appendChild(abrir);else document.body.appendChild(abrir);
  document.body.appendChild(painel);addEventListener("resize",arrumarPainel);
 }
 root.iniciarPainelUrbanismo=iniciarPainelUrbanismo;
})(globalThis);
