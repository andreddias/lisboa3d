// Painel "Cidade": freguesias, cidadãos, economia, mobilidade e governação.
function iniciarPainelCidade(jogo){
 const SIM=window.LisboaSimulacao;
 const el=(tag,texto,estilo)=>{const e=document.createElement(tag);if(texto!==undefined)e.textContent=texto;if(estilo)e.style.cssText=estilo;return e};
 const caixa=el("section",undefined,"display:none;position:fixed;left:8px;right:8px;bottom:125px;margin:auto;max-width:640px;max-height:48vh;overflow:auto;z-index:20;background:#fffffff8;color:#142536;border-radius:12px;padding:12px;box-shadow:0 4px 24px #0005;font:12px system-ui;line-height:1.5");
 caixa.id="painel-cidade";
 const abrir=el("button","Cidade","padding:9px 12px;border:1px solid #ffffff35;border-radius:9px;background:#263b50;color:#f7fbff;font:600 13px system-ui;cursor:pointer");
 let aba="Freguesias",hora=8;
 abrir.onclick=()=>{caixa.style.display=caixa.style.display==="none"?"block":"none";const gestao=document.getElementById("painel-gestao");if(caixa.style.display==="block"&&gestao)gestao.style.display="none";atualizar()};
 document.body.append(caixa);const barraControles=document.getElementById("controles-jogo");if(barraControles)barraControles.appendChild(abrir);else document.body.appendChild(abrir);
 const botao=(pai,texto,acao,ativo)=>{const b=el("button",texto,"margin:0 4px 4px 0;padding:5px 9px;border:1px solid #9ab;border-radius:7px;background:"+(ativo?"#dceaf5":"#fff")+";color:#142536");b.onclick=()=>{acao();atualizar()};pai.appendChild(b);return b};
 const linha=t=>caixa.appendChild(el("div",t,"padding:3px 0;border-bottom:1px solid #d5dfe6"));
 const titulo=t=>caixa.appendChild(el("h4",t,"margin:10px 0 3px"));
 const vistas={
  Freguesias(s){
   const com=s.freguesias.filter(f=>f.residentes||f.postos).sort((a,b)=>b.residentes-a.residentes);
   if(!com.length)linha("Ainda não construíste casas nem postos de trabalho em nenhuma freguesia.");
   for(const f of com)linha(`${f.nome}: ${f.residentes} residentes · ${f.empregados} empregados · ${f.desempregados} sem emprego · ${f.postos} postos · renda média ${f.renda} € · satisfação ${f.satisfacao}%`);
   linha("Limites: "+(s.fonteFreguesias||"indisponíveis"));
   const cal=s.calibracao;if(!cal)return;
   titulo("Dados reais de referência");
   for(const[nome,d]of Object.entries(cal.freguesias))linha(`${nome}: ${d.populacao2021.toLocaleString("pt-PT")} residentes (2021) · renda mediana ${d.rendaM2.toFixed(2)} €/m²`);
   linha("População: "+cal.fontes.populacao);linha("Rendas: "+cal.fontes.renda);
  },
  Cidadãos(s){
   const h=el("div");caixa.appendChild(h);h.append("Hora: "+hora+"h ");botao(h,"−",()=>hora=(hora+23)%24);botao(h,"+",()=>hora=(hora+1)%24);
   titulo("Mensagens (cidadãos simulados)");
   const m=SIM.mensagens(s.cidadaos);if(!m.length)linha("Sem queixas.");
   for(const x of m)linha(`${x.autor} (${s.nomeFreguesia(x.casa)}): “${x.texto}”`);
   titulo("Moradores");
   for(const c of [...s.cidadaos].sort((a,b)=>a.satisfacao-b.satisfacao).slice(0,15))
    linha(`${c.nome}, ${c.idade} · ${s.nomeFreguesia(c.casa)} · ${c.emprego>=0?"salário "+c.salario+" €":c.ativo?"sem emprego":"reformado"} · renda ${c.renda} € · ${SIM.localAHora(c,hora)} · ${c.decisao==="ficar"?"está bem":c.decisao}`);
   const a=el("a","Enviar uma sugestão real sobre o jogo (GitHub)");a.href="https://github.com/andreddias/lisboa3d/issues/new?template=sugestao.md";a.target="_blank";a.rel="noopener";caixa.appendChild(a);
  },
  Economia(s){
   const r=s.resumo,ab=s.abastecimento||SIM.cadeiaAbastecimento([],[]);
   linha(`Habitantes simulados: ${s.cidadaos.length}`);linha(`Salário médio: ${r.salarioMedio||0} € · Renda média: ${r.rendaMedia||0} €`);
   linha(`Desemprego: ${r.desemprego||0}% · Sem folga no orçamento: ${r.emDificuldade||0}%`);
   linha(`Abastecimento do comércio: ${Math.round(ab.abastecimento*100)}% (indústria ${ab.producao}, procura ${ab.procura})`);
   linha(`Dívida: ${s.divida} €`);
   const o=s.orcamentoDetalhado;if(o){const nomes={residencial:"Residencial",comercial:"Comercial",industrial:"Industrial",juros:"Juros da dívida",estradas:"Estradas",energia:"Energia",agua:"Água",espacosVerdes:"Espaços verdes",seguranca:"Segurança",bombeiros:"Bombeiros",educacao:"Educação",saude:"Saúde",residuos:"Resíduos",urbanismo:"Zona ribeirinha",outros:"Outros"};titulo("Orçamento municipal · último mês");titulo("Receitas");for(const[k,v]of Object.entries(o.receitas))linha((nomes[k]||k)+": "+v.toLocaleString("pt-PT")+" €");linha("Eventos extraordinários: "+o.eventos.toLocaleString("pt-PT")+" €");linha("Total de receitas: "+o.totalReceitas.toLocaleString("pt-PT")+" €");titulo("Despesas");for(const[k,v]of Object.entries(o.despesas))if(v)linha((nomes[k]||k)+": "+v.toLocaleString("pt-PT")+" €");linha("Total de despesas: "+o.totalDespesas.toLocaleString("pt-PT")+" €");linha("Saldo do mês: "+(o.saldo>=0?"+":"")+o.saldo.toLocaleString("pt-PT")+" €")}
   linha("Valores do modelo do jogo, não são estatísticas oficiais. Receitas e despesas são estimativas do simulador; a diferença de rendas entre freguesias segue os dados de referência.");
  },
  Mobilidade(s){
   const t=s.trafego;if(!t)return linha("Sem dados.");
   linha(`Viagens casa-trabalho: ${t.viagens} · sem rota: ${t.semRota}`);
   linha(`Atraso por congestionamento: ${t.congestionamento}% · troços saturados: ${t.saturadas} · troço mais carregado: ${t.ocupacaoMaxima}% da capacidade`);
   linha("Constrói estradas paralelas para criar rotas alternativas ou reforça o orçamento de Estradas.");
  },
  Governo(s){
   const g=s.governo;linha(`Aprovação: ${g.aprovacao}% · próximas eleições em ${SIM.MANDATO-s.mes%SIM.MANDATO} meses`);
   for(const e of g.eleicoes.slice(-3))linha(`Eleições do ano ${e.mes/12+1}: ${e.venceu?"reeleito":"derrota"} (${e.aprovacao}%)`);
   titulo("Orçamento por serviço (50–150 %)");
   for(const[k,v]of Object.entries(SIM.SERVICOS)){const d=el("div");d.append(`${v.nome}: ${g.orcamento[k]}% `);botao(d,"−",()=>jogo.orcamento(k,g.orcamento[k]-10));botao(d,"+",()=>jogo.orcamento(k,g.orcamento[k]+10));botao(d,g.prioridade===k?"★ prioridade":"☆",()=>jogo.prioridade(g.prioridade===k?"":k),g.prioridade===k);caixa.appendChild(d)}
   titulo("Orçamento participativo");
   if(!g.propostas.length)linha("Abre todos os anos, em janeiro.");
   for(const p of g.propostas)botao(caixa,`${p.nome} · ${p.custo} € · ${p.votos}% dos votos`,()=>alert(jogo.votar(p.id)));
  }
 };
 function atualizar(){
  if(caixa.style.display==="none")return;
  const s=jogo.estado();caixa.replaceChildren();
  for(const n of Object.keys(vistas))botao(caixa,n,()=>aba=n,n===aba);
  vistas[aba](s);
 }
 window.painelCidade={atualizar};
}
