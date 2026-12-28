const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");

const jogo=fs.readFileSync("jogo.js","utf8");
const mapa=fs.readFileSync("mapa.html","utf8");
const minimapa=fs.readFileSync("minimapa.js","utf8");
const cidade=fs.readFileSync("painel-cidade.js","utf8");

test("reúne relógio, pausa, velocidade, guardar e gestão no dock do jogo",()=>{
 assert.match(jogo,/id="controles-jogo"/);
 assert.match(jogo,/tempoJogo.textContent/);
 assert.match(jogo,/btPausa=bt\(painelControles/);
 assert.match(jogo,/btVel=bt\(painelControles/);
 assert.match(jogo,/bt\(painelControles,"Guardar"/);
 assert.match(jogo,/Gestão ▾/);
 assert.match(jogo,/id="resumo-jogo"/);
 assert.match(jogo,/id="barra-inferior-jogo"/);
 assert.match(jogo,/barraInferior\.appendChild\(resumoJogo\)/);
 assert.match(jogo,/barraInferior\.appendChild\(painelControles\)/);
 assert.match(jogo,/painelControles.*Sair/);
 assert.match(jogo,/location\.href/);
});

test("reclamações abrem num diálogo, podem ser consultadas depois e não interrompem repetidamente",()=>{
 assert.match(jogo,/id="popup-reclamacoes"/);
 assert.match(jogo,/lisboa3d-reclamacoes-vistas-v1/);
 assert.match(jogo,/pausaAntesPopup=pausado/);
 assert.match(jogo,/resultado.novas.length/);
 assert.match(jogo,/abrirPopupReclamacoes/);
});

test("controlos de exploração são recolhíveis e Cidade integra o dock",()=>{
 assert.match(mapa,/id="painel-exploracao"/);
 assert.match(mapa,/id="abrir-exploracao"/);
 assert.match(cidade,/barraControles.appendChild\(abrir\)/);
});

test("objetivo fica abaixo da barra superior sem sobrepor pesquisa ou controlos",()=>{
 assert.match(jogo,/getElementById\("m"\)\.getBoundingClientRect\(\)\.bottom/);
 assert.match(jogo,/new ResizeObserver\(arrumarHud\)\.observe\(document\.getElementById\("m"\)\)/);
 assert.doesNotMatch(jogo,/#hud\{top:(?:12|8)px!important/);
});

test("o painel do objetivo não mantém o fundo do HUD quando está oculto",()=>{
 // O cartão da missão pertence ao modo de jogo e o seu CSS é injetado por jogo.js.
 assert.match(jogo,/#missao\{display:none/);
 assert.match(jogo,/#missao\.visivel\{display:block\}/);
 assert.match(jogo,/#hud\{background:transparent!important/);
});

test("objetivos temporários reaparecem e podem ser consultados manualmente",()=>{
 assert.match(jogo,/temporizadorObjetivo=setInterval/);
 assert.match(jogo,/8500/);
 assert.match(jogo,/mostrarObjetivo\(true\)/);
 assert.match(jogo,/id="missao"/);
});
test("mapa inclui modelos próprios dos principais monumentos de Lisboa",()=>{
 for(const nome of ["Torre de Belém","Padrão dos Descobrimentos","Mosteiro dos Jerónimos","Castelo de São Jorge","Elevador de Santa Justa","Arco da Rua Augusta","MAAT","Cabos principais e pendurais","y+82,5762,36,6,7"])assert.ok(mapa.includes(nome),nome);
 assert.match(mapa,/grupoMonumentos/);
 for(const detalhe of ["Silhuetas escultóricas simplificadas","Arcaria frontal","Ameias contínuas","Travamentos diagonais adicionais","Remate superior","Nervuras suaves"])assert.ok(mapa.includes(detalhe),detalhe);
});


test("material vermelho da Ponte 25 de Abril está declarado antes da sua utilização",()=>{
 const inicio=mapa.indexOf("const grupoMonumentos");
 const declaracao=mapa.indexOf("const vermelho=matMon(0xb5331f)",inicio);
 const uso=mapa.indexOf("linha(g,[x+side,190,z]",inicio);
 assert.ok(declaracao>=inicio,"material vermelho declarado no escopo dos monumentos");
 assert.ok(uso>declaracao,"material declarado antes da construção dos cabos");
});


test("o modo de jogo carrega o motor e o painel de urbanismo",()=>{
 assert.ok(mapa.includes('"urbanismo.js"'));
 assert.ok(mapa.includes('"painel-urbanismo.js"'));
 assert.match(jogo,/marcarProtecaoVista/);
 assert.ok(jogo.includes("URB.estaProtegido"));
 assert.ok(jogo.includes("URB.nivelMaximo"));
});


test("os indicadores urbanos comparam capacidade instalada e procura simulada",()=>{
 const sistemas=fs.readFileSync("sistemas.js","utf8");
 assert.match(sistemas,/calcularCapacidades/);
 assert.match(sistemas,/capacidadeServico/);
 assert.match(sistemas,/utilizacao/);
});


test("o painel Economia apresenta o orçamento municipal discriminado",()=>{
 assert.match(jogo,/orcamentoDetalhado/);
 assert.match(cidade,/Orçamento municipal/);
 assert.match(cidade,/Total de receitas/);
 assert.match(cidade,/Total de despesas/);
});

test("um mês dura 2 minutos em ×1",()=>{
 assert.match(jogo,/MS_MES=120000/);
 assert.match(jogo,/acumuladorTempo>=MS_MES/);
});


test("menu inicial distribui a apresentação e explica a expansão do mapa",()=>{
 const inicio=fs.readFileSync("index.html","utf8");
 assert.match(inicio,/#inicio\{[^}]*grid-template-columns/);
 assert.match(inicio,/Lisboa já está construída/);
 assert.match(inicio,/O mapa está aberto/);
 assert.match(inicio,/expandir o território|expandir/i);
 assert.match(inicio,/És o presidente\./);
 assert.doesNotMatch(inicio,/És o presidente da câmara/);
});

test("globo de localização fica no lado esquerdo e a pesquisa passa à frente quando ativa",()=>{
 const mini=fs.readFileSync("minimapa.js","utf8");
 assert.match(mini,/left:72px;top:19vh/);
 assert.match(mini,/260px/);
 assert.match(mapa,/#m:focus-within\{z-index:30!important\}/);
 assert.match(mini,/left=pequeno\?"12px":"72px"/);
});

test("texto de ajuda usa apenas o cargo de presidente",()=>{
 assert.match(jogo,/És o presidente\. Planeia a cidade/);
 assert.doesNotMatch(jogo,/És o presidente da câmara/);
});


test("o globo aparece apenas no modo Jogo e tem tamanho reduzido",()=>{
 assert.match(mapa,/if\(location\.search\.includes\("jogo"\)\)iniciarMinimapa/);
 assert.match(minimapa,/width:208px;height:208px/);
 assert.match(minimapa,/Math\.min\(208,innerWidth\*\.18\)/);
});

test("no menu Explorar, o botão Página inicial passa a chamar-se Sair",()=>{
 assert.match(mapa,/botao\("Sair",\(\)=>location\.href="\.\/"\)/);
 assert.doesNotMatch(mapa,/botao\("Página inicial"/);
});

test("a seta do painel de construção tem evento de clique e fica acima dos outros controlos",()=>{
 assert.match(jogo,/alternarConstrucao\.addEventListener\("click",alternarPainelConstrucao\)/);
 assert.match(jogo,/evento\.stopPropagation\(\)/);
 assert.match(jogo,/#ferramentas-construcao\{[^}]*z-index:60!important/);
 assert.match(jogo,/#ferramentas-construcao #alternar-construcao\{[^}]*z-index:61/);
});


test("globo do jogo sobe e mantém distância da pesquisa",()=>{
 assert.match(minimapa,/Math\.max\(145,Math\.round\(innerHeight\*\.19\)\)/);
 assert.match(minimapa,/cv\.style\.top=topo\+"px"/);
 assert.match(minimapa,/credito\.style\.top=\(topo\+tamanho\+6\)\+"px"/);
});

test("painel recolhido mantém a seta visível e clicável para reabrir",()=>{
 assert.match(jogo,/#ferramentas-construcao\.recolhido\{width:58px!important/);
 assert.match(jogo,/#ferramentas-construcao\.recolhido #alternar-construcao\{[^}]*visibility:visible!important/);
 assert.match(jogo,/#ferramentas-construcao\.recolhido #categorias-jogo,#ferramentas-construcao\.recolhido #fer\{display:none!important/);
 assert.match(jogo,/alternarConstrucao\.addEventListener\("click",alternarPainelConstrucao\)/);
});
