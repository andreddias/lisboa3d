# Lisboa 3D

Mapa 3D de Lisboa no browser e um jogo simples de gestão da cidade.

**Disponível para jogar:**

- [Jogar Lisboa 3D — modo presidente da câmara (PC)](https://andreddias.github.io/lisboa3d/mapa.html?jogo)
- [Ver Lisboa em 3D](https://andreddias.github.io/lisboa3d/mapa.html)
- [Menu](https://andreddias.github.io/lisboa3d/)

## Ficheiros

| Ficheiro | Para que serve |
| --- | --- |
| `index.html` | Menu |
| `mapa.html` | Mapa 3D |
| `jogo.js` | Jogo de presidente da câmara |
| `simulacao.js` | Cidadãos, economia, tráfego, governação e freguesias |
| `urbanismo.js` | Proteção turística automática de 3 km, proteção manual, zoneamento, densidade, capacidades e indicadores urbanos |
| `painel-urbanismo.js` | Ferramentas de proteção de áreas turísticas e zoneamento no jogo |
| `painel-cidade.js` | Painel **Cidade** do jogo |
| `grelha.js` | Grelha de jogo: Lisboa mais os blocos abertos |
| `portugal.js` | Costa, fronteira e rios por bloco, coordenadas e regra dos 50% |
| `expansao.js` | Terreno e relevo fora de Lisboa |
| `minimapa.js` | Minimapa de Portugal |
| `gravacao.js` | IndexedDB, exportar e importar |
| `ferramentas/gerar_portugal.py` | Gera `dados/portugal.json` |
| `dados/` | Relevo, ruas, edifícios e contorno de Portugal |
| `lisboa.py` | Descarrega os dados e abre o site no computador |


## Planeamento urbano

No modo de jogo, a proteção turística aplica automaticamente um raio de 3 km em torno da Torre de Belém, Padrão dos Descobrimentos, Mosteiro dos Jerónimos, Castelo de São Jorge, Elevador de Santa Justa, Arco da Rua Augusta, MAAT e Cristo Rei. É uma regra conservadora de jogabilidade, não um perímetro legal ou cartografia oficial; os círculos sobrepõem-se e não podem ser removidos manualmente. Abre **Urbanismo** para acrescentar outras áreas protegidas e definir o uso do solo e a densidade das parcelas fora das áreas protegidas. Construção, demolição, requalificação e evolução automática ficam bloqueadas nas áreas protegidas.

## Expansão por Portugal continental

Lisboa (16 × 16 km) mantém-se igual. À volta, o mapa é o de Portugal continental **vazio**: relevo, costa, fronteira e rios, sem cidades.

- O terreno abre por zonas de 4 × 4 km (64 × 64 quadrículas), encostadas a terreno já aberto. Não custa dinheiro.
- A primeira zona pode abrir logo. A seguinte só abre quando pelo menos **50% do terreno construível da zona mais recente** tiver construções tuas (estradas incluídas).
- Botão **Abrir zona**: leva a vista à zona disponível mais próxima; um segundo clique confirma. O botão mostra o progresso real até aos 50%, incluindo valores pequenos (por exemplo, `0,04%`, em vez de `0%`). Estradas e edifícios construídos pelo jogador contam para o preenchimento.
- Nas zonas novas constrói-se como em Lisboa: estradas, luz, água, população, emprego e trânsito atravessam a fronteira.
- Não se constrói fora de Portugal. Uma zona com quase nenhuma terra portuguesa não abre. Há um limite de 128 zonas.
- **Minimapa** (só com rato): ponto vermelho na posição da vista; clica para ir a outro ponto; a roda amplia até ×32. Lisboa aparece a laranja e as zonas abertas a amarelo.

O relevo fora de Lisboa é pedido pelo browser aos [Terrain Tiles](https://registry.opendata.aws/terrain-tiles) abertos da AWS, sem conta nem pagamento. Sem resposta, o terreno fica plano e o jogo continua. Os rios vêm da Natural Earth (escala 1:10 milhões): são aproximados e não incluem albufeiras.

## Gravação

- A cidade é gravada em **IndexedDB** e a cópia do `localStorage` é mantida sincronizada como redundância.
- Cada cópia é validada separadamente; uma cópia antiga ou incompatível não deve esconder a outra cópia válida.
- Cidades gravadas por versões anteriores são migradas automaticamente para o formato atual.
- **Menu → Exportar cidade / Importar cidade** guarda ou repõe um ficheiro `.json`. Faz uma cópia antes de limpar o navegador.

## Desempenho e controlos

- **Qualidade gráfica** (painel **Explorar**): Automática, Baixa, Média ou Alta. Muda a resolução, as sombras, o detalhe do terreno e dos edifícios distantes e o número de carros e peões.
- Carros, peões e transportes só carregam depois do primeiro clique, tecla ou roda.
- Com o separador oculto não há desenho; com um painel de gestão aberto, desenha uma vez por segundo.
- `dados/relevo.bin.gz` é o relevo comprimido (gerado por `ferramentas/comprimir_relevo.py`; se mudares o `heightmap.r16`, gera-o de novo). `sw.js` guarda os dados para a visita seguinte: sobe a versão nesse ficheiro quando os dados mudarem.
- Botões no canto inferior esquerdo: aproximar, afastar, norte, ajuda, repor vista, início e ecrã inteiro.
- Legenda de cores dos transportes por baixo desses botões.

## Correr no computador

    python lisboa.py

Abre em http://localhost:8000.

## Controlos

- **WASD ou setas:** andar / deslocar a vista no modo de jogo (PC)
- **Shift:** correr no modo Andar na rua
- **Arrastar com o botão esquerdo:** olhar à volta; com uma ferramenta de construção selecionada, desenhar/construir
- **Botão direito:** mover o mapa
- **Roda do rato:** aproximar ou afastar
- **Q / E:** rodar a câmara
- **⏸ / ▶:** o botão alterna entre pausa e reprodução. Quando mostra ⏸, a simulação está a avançar; ao clicar, muda para ▶ e o relógio mensal fica parado. Ao clicar novamente, regressa a ⏸ e a evolução continua. O tempo não avança enquanto está em pausa.
- **Velocidade ×1 / ×2 / ×4:** ×1 = 2 minutos por mês (24 minutos por ano), ×2 = 1 minuto por mês (12 minutos por ano), ×4 = 30 segundos por mês (6 minutos por ano).
- **Guardar:** espera pela conclusão da gravação antes de confirmar que a cidade foi guardada neste navegador.
- **Minimapa:** clicar para viajar, roda para ampliar (só com rato).

No primeiro acesso ao jogo é apresentado um guia com instruções de construção, gestão e demolição. O botão **Dicas / Controlos** permite voltar a abri-lo. No modo de jogo, as 18 ferramentas ficam numa barra lateral à esquerda, organizada por categorias; em ecrãs pequenos, a barra adapta a largura e permite percorrer as ferramentas verticalmente. O modo de jogo é exclusivo para PC: ao selecionar **Jogar** num telemóvel, é apresentada uma mensagem a recomendar computador com rato e teclado, sem iniciar a simulação pesada. O mapa de Lisboa em 3D continua disponível em telemóveis.

## Construção

- As estradas podem ser desenhadas continuamente ao arrastar o rato; os segmentos ligam-se e formam cruzamentos.
- Os edifícios residenciais, comerciais e industriais evoluem até três níveis, com aparência e altura diferentes.
- A ferramenta **Novo bairro** cria um quarteirão misto de habitação, comércio e ruas em terreno livre, incluindo zonas periféricas.
- **Parque** pode ser construído também em áreas verdes existentes, para criar novos espaços públicos.
- **Requalificar** recupera e eleva um edifício da cidade do jogador, mediante pagamento.
- **Ponte** permite construir troços elevados sobre água; liga as margens com estradas.
- **Zona ribeirinha** cria desenvolvimento residencial/comercial junto à água, com valorização adicional.
- A ferramenta **Demolir** remove construções feitas pelo jogador e devolve 25% do respetivo custo. Os edifícios e arruamentos originais do mapa não podem ser demolidos.

## Jogo

- Só se constrói em terreno livre (a estrada também atravessa parques e zonas existentes).
- As zonas precisam de estrada, luz e água para crescer.
- A cidade fica gravada no browser de cada pessoa. Não há login.

## Créditos

© OpenStreetMap contributors (ODbL) · DGTERRITORIO (CAOP 2020; contorno do país via pacote @cartography/pt) · Copernicus DEM · Câmara Municipal de Lisboa · three.js (MIT) · Natural Earth (domínio público)

Relevo fora de Lisboa: Terrain Tiles ([atribuições](https://github.com/tilezen/joerd/blob/master/docs/attribution.md)). Europe terrain data produced using Copernicus data and information funded by the European Union - EU-DEM layers; SRTM and GMTED2010 data courtesy of the U.S. Geological Survey.


### Circulação no mapa

O mapa apresenta carros e peões animados nos percursos rodoviários dos mosaicos carregados. Os atores acompanham as ruas visíveis e são removidos quando os respetivos mosaicos saem da área carregada.


## Transportes públicos, trânsito e gestão urbana

Ao iniciar o projeto com `python lisboa.py`, o programa atualiza automaticamente os dados GTFS dos operadores e cria `dados/transportes.json`. O GitHub Actions também atualiza e publica este ficheiro diariamente, para que a versão alojada no site tenha a rede geográfica disponível sem exigir que cada visitante execute Python. A atualização automática está agendada para as 03:15 UTC (fora do período de maior utilização) e também pode ser iniciada manualmente no separador Actions. Os ZIP originais ficam em `dados/cache/` e não são adicionados ao Git. A cache é reutilizada durante 24 horas e, se uma fonte estiver temporariamente indisponível, é usada a cópia anterior.

### Redes importadas

- **CARRIS:** autocarros e elétricos, a partir do GTFS publicado no gateway da CARRIS.
- **Metro de Lisboa:** linhas, percursos e estações, a partir do GTFS oficial.
- **CP:** serviços ferroviários a partir do feed GTFS público.
- **Fertagus:** serviço ferroviário da Ponte 25 de Abril, com as estações e percursos do feed GTFS do operador.
- **Carris Metropolitana:** carreiras e paragens metropolitanas a partir do feed GTFS oficial.

Os percursos, paragens e estações são filtrados para a área coberta pelo mapa e convertidos para o sistema de coordenadas local de Lisboa 3D. A camada pode ser ligada/desligada pelo botão **Transportes**. Existem filtros independentes para autocarros, elétricos, metro e comboios. As paragens e estações são selecionáveis para consultar nome, operador e modo, quando estes dados existem no feed. As estações mantêm as coordenadas fornecidas pelos feeds, não são colocadas manualmente.

### Simulação

- No mapa de exploração, carros e peões podem ser ocultados independentemente; o ciclo visual dia/noite pode ser pausado. O painel Mobilidade resume dados GTFS e o estado dos mosaicos carregados. Semáforos visuais são colocados em alguns cruzamentos detetados e postes de iluminação em segmentos selecionados das ruas; ambos têm filtros independentes. Os peões são atores visuais simplificados, não agentes pendulares individuais.
- No modo de jogo, semáforos, iluminação e agentes pendulares têm controlos de visibilidade independentes no painel urbano.

- Autocarros, elétricos, composições de metro e comboios são representados sobre os percursos geográficos importados.
- A circulação rodoviária do mapa percorre sequências de ruas ligadas; no modo de jogo, os carros consultam os semáforos simulados próximos e aguardam quando estão vermelhos. A sinalização é uma simulação local, não uma reprodução dos ciclos reais da cidade.
- Semáforos visuais são colocados em cruzamentos da rede viária.
- O ciclo de dia/noite altera a iluminação ambiente, acende postes e ilumina as janelas dos edifícios.
- O painel urbano calcula satisfação, qualidade de vida, acesso rodoviário, eletricidade, água, saúde, segurança, poluição, criminalidade e congestionamento estimado.

### Limitações conhecidas

- Os veículos de transporte público são animações demonstrativas sobre os percursos GTFS; não reproduzem horários, frequências, lotação, atrasos nem posições reais em tempo real.
- Os carros respeitam semáforos simulados próximos e a velocidade é afetada pelo congestionamento estimado, mas o encaminhamento com rotas alternativas é calculado na simulação do jogo, não nos carros visíveis do mapa.
- Os indicadores de poluição, criminalidade e congestionamento são modelos simplificados do jogo, não medições oficiais ou simulações de engenharia.
- Os habitantes têm casa, emprego e decisão mensal; o botão **Cidade** mostra freguesias, moradores, economia, mobilidade e governo.
- A primeira atualização de GTFS exige ligação à Internet. Se uma fonte falhar e não existir cache, os outros operadores continuam a ser importados e o aviso é registado em `dados/transportes.json`.

### Fontes e atribuições dos transportes

- Metropolitano de Lisboa — [Dados Abertos / GTFS](https://www.metrolisboa.pt/dados-abertos/) (CC BY 4.0).
- Carris Metropolitana — [Dados Abertos / GTFS](https://carrismetropolitana.pt/open-data/) (CC BY 4.0).
- CARRIS — [feed GTFS](https://gateway.carris.pt/gateway/gtfs/api/v2.11/GTFS); respeitar os termos do publicador.
- CP — [feed GTFS](https://publico.cp.pt/gtfs/gtfs.zip); licença e metadados publicados na [NAP Portugal](https://nap-portugal.imt-ip.pt/nap/multimodalsupplydetail/176).
- Fertagus — [feed GTFS](https://www.fertagus.pt/GTFSTMLzip/Fertagus_GTFS.zip); metadados na [NAP Portugal](https://nap-portugal.imt-ip.pt/nap/multimodalsupplydetail/185).
- Município de Lisboa — [Dados Abertos](https://dados.cm-lisboa.pt/) (datasets geográficos CC0).

Os feeds são descarregados pelo utilizador no primeiro arranque e guardados localmente; os ficheiros ZIP não são redistribuídos pelo repositório.


## Melhorias técnicas (fase 1)

- O importador GTFS valida os percursos, modos e coordenadas antes de substituir o ficheiro publicado. Se os dados novos forem inválidos, conserva a última rede válida.
- O workflow executa testes unitários de GTFS antes da importação e publicação.
- Em ecrãs pequenos ou dispositivos com poucos núcleos, o mapa reduz a resolução interna, desativa sombras dinâmicas e usa uma malha de terreno menos densa para melhorar a fluidez.

### Próximas fases da simulação urbana

A evolução para um gémeo digital urbano será incremental. As próximas fases previstas são: horários e frequências GTFS nos veículos; circulação rodoviária com semáforos e encaminhamento pela rede; procura e deslocações de habitantes; indicadores urbanos alimentados por fontes identificadas; meteorologia e eventos. Até essas fases serem implementadas, os elementos correspondentes continuam a ser aproximações visuais ou indicadores de jogo, não dados operacionais em tempo real.


## Melhorias de jogabilidade e experiência móvel

- Barra de ferramentas horizontal, com botões maiores e seleção da ferramenta ativa.
- Objetivos graduais: população, emprego e construção de escola, hospital e polícia.
- Controlo visual ⏸/▶ para parar e retomar o relógio mensal, velocidades ×1/×2/×4 e gravação manual da cidade.
- Ferramentas do jogo organizadas nas categorias Todas, Construção, Serviços e Gestão.
- Eventos económicos aleatórios com impacto positivo ou negativo no orçamento mensal.
- Meteorologia visual demonstrativa no mapa: céu limpo, chuva e nevoeiro. Não representa a previsão meteorológica real.
- O congestionamento estimado influencia a velocidade dos veículos da simulação. O painel distingue métricas estimadas de dados operacionais.
- O importador GTFS lê tabelas grandes em streaming para reduzir o consumo de memória, e o teste automático inclui um feed ZIP mínimo.


### Compatibilidade do modo de jogo
O modo de gestão da cidade é destinado a computadores (rato e teclado). Em telemóveis, a opção **Jogar** apresenta uma mensagem explicativa e permite regressar ao menu ou continuar a explorar apenas o mapa 3D. Esta proteção é apresentada antes do carregamento do terreno e dos recursos da simulação.


## Estado atual dos controlos e funcionalidades

- **Pausa/reprodução:** o botão do HUD apresenta ⏸ durante a simulação e muda para ▶ quando a simulação está parada. A pausa impede a passagem dos meses; não é apenas uma pausa visual. Ao retomar, o relógio continua com a velocidade selecionada.
- **Velocidade:** ×1 corresponde a 2 minutos por mês, ×2 a 1 minuto e ×4 a 30 segundos. O intervalo mensal é reiniciado quando se muda de velocidade, evitando que um mês avance imediatamente por causa do tempo acumulado na velocidade anterior.
- **Ferramentas:** a barra pode ser filtrada por Todas, Construção, Serviços e Gestão, mantendo as ferramentas originais disponíveis.
- **Exploração 3D:** transportes GTFS com filtros por modo, seleção de paragens/estações, controlos independentes de carros e peões, painel Mobilidade e ciclo dia/noite.
- **Infraestrutura visual:** semáforos e iluminação simplificados no mapa de exploração; no modo de jogo, o painel urbano permite controlar a visibilidade de semáforos, iluminação e agentes pendulares.

Os elementos de trânsito, semáforos, iluminação e agentes são representações simplificadas. Os transportes públicos usam percursos e paragens dos feeds GTFS, mas os veículos animados não representam posições reais em tempo real.

## Ritmo da simulação e controlos de mobilidade

A simulação mensal usa 2 minutos por mês em ×1, 1 minuto em ×2 e 30 segundos em ×4. Pausar suspende o relógio sem acumular tempo em segundo plano. O HUD apresenta mês e ano. No mapa de exploração, os filtros GTFS, a seleção de paragens, os controlos de carros/peões e o ciclo dia/noite são independentes. No modo de jogo, semáforos, iluminação e agentes pendulares podem ser ocultados individualmente. As métricas e atores são aproximações demonstrativas, não dados operacionais em tempo real.

## Pesquisa e usabilidade do mapa 3D

- A navegação por destinos fixos foi substituída por uma pesquisa de locais, ruas e monumentos.
- Escreve pelo menos dois caracteres em **Explorar Lisboa** para receber sugestões; também podes submeter a pesquisa pelo botão.
- Seleciona um resultado para centrar a câmara no local. Os resultados fora da área geográfica coberta pelo mapa aparecem desativados.
- A pesquisa usa geocodificação do serviço Photon/OpenStreetMap e requer ligação à Internet. A visualização 3D continua a usar os dados locais do projeto.
- No teclado, usa **/** para focar a pesquisa e **Esc** para fechar as sugestões.
- Em telemóveis, a pesquisa ocupa a largura disponível, os resultados têm área de toque maior e a lista pode ser percorrida sem esconder os controlos de navegação.
- Os controlos **Voo/Rua**, clima, mobilidade, transportes e menu continuam disponíveis; apenas os atalhos de destinos predefinidos foram removidos.


## Cidadãos, reclamações e jornal municipal

- A população vem da capacidade dos edifícios residenciais construídos no jogo; os moradores são pessoas fictícias, não dados demográficos.
- No fim de cada mês, o jogo avalia por zona o acesso a água, eletricidade, estradas, saúde e segurança. Também acompanha congestionamento e poluição estimados à escala da cidade.
- O botão **Reclamações** no painel do jogo apresenta pedidos dos moradores, zona afetada, gravidade, residentes potencialmente afetados e uma resposta municipal sugerida. As quantidades são estimativas do modelo.
- As reclamações não são aleatórias: são abertas quando uma necessidade está por satisfazer e fechadas automaticamente quando a simulação deixa de detetar o problema. Os pedidos e o histórico são guardados com a cidade no navegador.
- O **Jornal Municipal** publica um resumo mensal com satisfação, reclamações novas/ativas/resolvidas e o principal problema ou acontecimento do mês.
- As reclamações são agregadas por freguesia (limites CAOP 2020 simplificados); fora de Lisboa usam zonas Norte/Sul e Este/Oeste. A simulação não recolhe queixas reais de moradores de Lisboa.
- A satisfação e os indicadores continuam a ser modelos simplificados do jogo; não são medições oficiais nem uma previsão do comportamento real da população.


## Interface de jogo — HUD e menus

- O HUD apresenta apenas o resumo essencial da cidade; o mês e o ano ficam junto aos controlos de tempo.
- Pausar/retomar, velocidade, guardar, reclamações e gestão estão reunidos numa barra flutuante no canto inferior direito.
- Impostos, empréstimos, amortização, procura de terreno livre, nova cidade e dicas estão agrupados no painel **Gestão**. O painel mostra dinheiro disponível, saldo mensal, dívida, imposto, população e empregos.
- As reclamações novas podem abrir um diálogo municipal automaticamente. O diálogo pausa temporariamente a simulação, pode ser fechado por botão, clique no fundo ou Esc e deixa um atalho permanente com a contagem de reclamações na barra de controlos.
- Depois de consultadas, as reclamações não voltam a interromper o jogo; continuam acessíveis pelo atalho. Novas reclamações voltam a gerar um aviso. O estado de leitura é guardado separadamente no navegador.
- O atalho **Cidade** integra a mesma barra de controlos. Os painéis Cidade e Gestão fecham-se mutuamente para evitar sobreposição.
- Os controlos de exploração (voo/rua, clima, carros, peões, ciclo dia/noite, mobilidade, semáforos, iluminação e menu) estão agrupados num menu expansível junto à pesquisa.

- No modo de jogo, dinheiro/população/empregos e mensagens de estado aparecem numa única barra inferior, lado a lado com o relógio e os controlos da simulação.
- O botão **Sair** guarda a cidade e regressa ao menu inicial. O menu de exploração deixa de mostrar um atalho duplicado para sair quando a simulação está ativa.


## Objetivos dinâmicos e património de Lisboa

No modo de jogo, o objetivo atual surge temporariamente com transição suave, reaparece periodicamente e pode ser consultado manualmente pelo botão **Objetivo**. Quando o texto está oculto, o cartão e o respetivo fundo também desaparecem por completo. No mapa de exploração foram acrescentados modelos procedurais estilizados para a Torre de Belém, Padrão dos Descobrimentos, Mosteiro dos Jerónimos, Castelo de São Jorge, Elevador de Santa Justa, Arco da Rua Augusta e MAAT, além de melhorias estilizadas na Ponte 25 de Abril e no Cristo Rei. Os modelos receberam detalhes adicionais de arcarias, vãos, ameias, travamentos metálicos e remates escultóricos. São representações para navegação e reconhecimento, não réplicas arquitetónicas de precisão ou modelos oficiais.

## Pesquisa, horários e visita guiada

- A pesquisa junta resultados repetidos com o mesmo nome.
- Ao clicar numa paragem aparecem as próximas passagens com **horários fictícios**. O site não usa dados em tempo real.
- **Explorar → Visita guiada** percorre os monumentos com uma ficha histórica.
- `dados/calibracao.json` guarda população (Censos 2021) e rendas medianas (INE) por freguesia, obtidas de fontes secundárias.
