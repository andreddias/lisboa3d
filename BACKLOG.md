# Backlog — Lisboa 3D

Este documento distingue funcionalidades implementadas, aproximações ainda existentes e trabalho futuro. "Implementado" significa disponível no código do projeto; não significa que seja um sistema oficial ou um gémeo digital operacional.

## Concluído

- [x] Mapa 3D de Lisboa com dados geográficos e pesquisa de locais.
- [x] Construção, demolição, bairros automáticos, requalificação e zonas ribeirinhas.
- [x] Gestão municipal: orçamento, impostos, empréstimos, manutenção, evolução de edifícios e eventos económicos.
- [x] Relógio mensal com pausa e velocidades ×1/×2/×4; gravação local da cidade.
- [x] Objetivos graduais de população, emprego e serviços.
- [x] Indicadores estimados de satisfação, qualidade de vida, água, eletricidade, saúde, segurança, poluição, criminalidade e congestionamento.
- [x] Estimativa agregada de habitantes, empregos e deslocações pendulares.
- [x] Até 12 agentes pendulares visíveis, com percursos simplificados pela rede viária.
- [x] Importação de percursos e paragens GTFS de CARRIS, Metro, CP, Fertagus e Carris Metropolitana; veículos animados demonstrativos.
- [x] Semáforos e iluminação visuais simplificados.
- [x] Pesquisa geográfica com sugestões, acessibilidade e adaptação mobile.
- [x] Reclamações agregadas geradas a partir de falhas de água, eletricidade, acesso rodoviário, saúde e segurança por zona.
- [x] Alertas gerais de congestionamento e poluição quando ultrapassam os limiares definidos.
- [x] Ciclo de vida das reclamações: abertura, atualização, resolução automática quando o problema desaparece e histórico limitado.
- [x] Recomendações de resposta municipal associadas a cada tipo de reclamação.
- [x] Jornal Municipal mensal com satisfação, evolução das reclamações e destaque do mês.
- [x] Persistência das reclamações e do último relatório no mesmo save local da cidade.
- [x] Testes automatizados do motor de reclamações e validação de sintaxe JavaScript.

- [x] Habitantes individuais (até 6000) com nome, casa, emprego, necessidades, horário e decisão mensal.
- [x] As 24 freguesias com limites da CAOP 2020 (DGTERRITORIO, geometria simplificada) e estatísticas do jogo por freguesia; reclamações por freguesia.
- [x] Procura origem-destino casa-trabalho com encaminhamento pela rede e rotas alternativas sob congestionamento.
- [x] Economia: salários, rendas, custo de vida, mercado de trabalho e cadeia indústria → comércio.
- [x] Governação: orçamento por serviço, prioridade de investimento, aprovação, eleições de 4 em 4 anos e orçamento participativo.
- [x] Mensagens individuais de cidadãos simulados e ligação para sugestões reais (GitHub Issues).
- [x] Partidas GTFS por hora: o número de veículos depende da hora de Lisboa no momento em que a página abre.

## Interface e experiência de utilização

- [x] HUD final: indicadores, estado, relógio, controlos e botão Sair reunidos lado a lado numa única barra inferior que guarda e regressa ao menu principal.


- [x] Interface reorganizada: HUD compacto, relógio junto a pausa/velocidade, guardar e gestão na barra inferior, painel único para valores financeiros e administração.
- [x] Reclamações com popup inicial/novas ocorrências, pausa temporária da simulação, registo de leitura e acesso contínuo pelo indicador.
- [x] Atalho Cidade integrado na barra de controlos e painéis administrativos sem sobreposição.
- [x] Controlos de exploração agrupados num menu expansível.

## Correções (dezembro 2026)

- [x] O relatório mensal chamava a função da câmara em vez de contar vizinhos: todas as zonas apareciam sem estrada, saúde e segurança, e o zoom saltava.
- [x] Só a CARRIS tinha veículos, e o corte de 1200 paragens escondia Metro, CP, Fertagus e Carris Metropolitana.
- [x] Feeds sem `calendar.txt` contavam todas as viagens como sendo do dia; o total de viagens somava os dois sentidos em duplicado.
- [x] Estradas gravadas apareciam desligadas depois de recarregar.
- [x] Semáforos do mapa colocados na ponta errada da rua; botões sem mudar de rótulo.
- [x] Escrever na pesquisa movia a câmara.
- [x] Mudar de velocidade não reiniciava o intervalo mensal.
- [x] Capacidades de emprego diferentes entre o jogo e o painel urbano.
- [x] Painel do jogo sobreposto aos botões do mapa.
- [x] A validação do CI não testava o motor de reclamações.

- [x] Pesquisa sem resultados repetidos (mesmo nome e proximidade).
- [x] Posições em tempo real dos autocarros da Carris Metropolitana (botão em Explorar; por confirmar no site).
- [x] Rendas do jogo diferenciadas por freguesia segundo dados de referência, com população de 2021 visível no painel Cidade.
- [x] Carros no mapa a percorrer as rotas casa-trabalho calculadas (grelha de 64 m).
- [x] Cálculo do tráfego num Web Worker.
- [x] Participação pública através de um formulário de Issues do GitHub.

## Parcial / por fazer

- [ ] Tempo real da CARRIS, Metro, CP e Fertagus; atrasos e lotação.
- [ ] Confirmar população e rendas diretamente no INE; calibrar salários e capacidades (continuam a ser parâmetros do jogo).
- [ ] Canal de participação próprio, sem conta GitHub (exige servidor e uma decisão sobre alojamento e moderação).
- [ ] Simular no worker também o mercado de trabalho e a economia.

## Património e objetivos dinâmicos

- [x] Objetivos do jogo com apresentação temporária, reaparecimento periódico e consulta manual; o cartão visual desaparece por completo quando não há texto visível.
- [x] Modelos procedurais estilizados para Torre de Belém, Padrão dos Descobrimentos, Mosteiro dos Jerónimos, Castelo de São Jorge, Elevador de Santa Justa, Arco da Rua Augusta e MAAT, com detalhes adicionais de fachada, ameias, arcarias e estrutura; melhoria da Ponte 25 de Abril e Cristo Rei.
- [ ] Melhorar progressivamente a fidelidade arquitetónica, validar posições e escalas com referências oficiais e criar modelos LOD/GLB otimizados.
- [x] Fichas históricas e visita guiada entre monumentos.

## Próximas fases sugeridas

1. **Calibração:** descarregar as tabelas do INE e acrescentar salários.
2. **Tempo real:** GTFS-Realtime dos restantes operadores, onde o publiquem.
3. **Modularização:** continuar a dividir `mapa.html` (monumentos, transportes, atores).

## Critérios de qualidade

- Não gerar reclamações sem uma condição mensurável que as justifique.
- Não marcar uma reclamação como resolvida apenas por o jogador a ocultar; a condição subjacente tem de deixar de existir.
- Manter saves antigos compatíveis quando se acrescentam novos campos.
- Executar testes automatizados e verificar os workflows antes de integrar alterações na branch principal.
- Distinguir sempre estimativas do jogo, dados GTFS estáticos e dados operacionais em tempo real.
