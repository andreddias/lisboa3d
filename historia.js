// Fichas históricas e visita guiada entre os monumentos do mapa.
function iniciarHistoria({grupo,botao,irPara}){
 const FICHAS={
  "Torre de Belém":"Construída no reinado de D. Manuel I, entre cerca de 1514 e 1520, para defender a entrada do Tejo. Património Mundial da UNESCO desde 1983.",
  "Padrão dos Descobrimentos":"Erguido provisoriamente para a Exposição do Mundo Português de 1940 e reconstruído em pedra em 1960, nos 500 anos da morte do Infante D. Henrique.",
  "Mosteiro dos Jerónimos":"Obra maior do estilo manuelino, iniciada no princípio do século XVI. Património Mundial da UNESCO desde 1983.",
  "Castelo de São Jorge":"Fortificação do período islâmico, conquistada por D. Afonso Henriques em 1147. Foi depois residência real.",
  "Elevador de Santa Justa":"Inaugurado em 1902, projeto de Raoul Mesnier du Ponsard. Liga a Baixa ao Largo do Carmo.",
  "Arco da Rua Augusta":"Associado à reconstrução da Baixa depois do terramoto de 1755, só foi concluído na década de 1870.",
  "MAAT":"Museu de Arte, Arquitetura e Tecnologia. O edifício de Amanda Levete abriu em 2016."
 };
 const painel=document.createElement("aside");painel.id="ficha-historica";
 painel.style.cssText="display:none;position:fixed;right:8px;bottom:140px;z-index:22;width:min(330px,calc(100vw - 16px));box-sizing:border-box;padding:12px;border-radius:12px;background:#10202cf2;color:#fff;font:13px system-ui;line-height:1.5;box-shadow:0 6px 24px #0006";
 const titulo=document.createElement("b"),texto=document.createElement("p"),barra=document.createElement("div");
 painel.append(titulo,texto,barra);document.body.appendChild(painel);
 const paragens=grupo.children.filter(g=>FICHAS[g.userData.nome]);let atual=0;
 function mostrar(n){
  atual=(n+paragens.length)%paragens.length;const g=paragens[atual];
  titulo.textContent=g.userData.nome+" ("+(atual+1)+"/"+paragens.length+")";texto.textContent=FICHAS[g.userData.nome];
  painel.style.display="block";irPara(g.position.x,-g.position.z);
 }
 for(const[rotulo,acao]of[["◀ Anterior",()=>mostrar(atual-1)],["Seguinte ▶",()=>mostrar(atual+1)],["Fechar",()=>painel.style.display="none"]]){
  const b=document.createElement("button");b.type="button";b.textContent=rotulo;b.onclick=acao;
  b.style.cssText="margin-right:6px;padding:7px 10px;border:1px solid #ffffff55;border-radius:8px;background:#263b50;color:#fff";barra.appendChild(b);
 }
 botao("Visita guiada",()=>mostrar(0));
}
