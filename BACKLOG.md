# Backlog — Lisboa 3D

Só trabalho por fazer. As correções já integradas nos PRs #27 e #28 e nos commits seguintes não voltam a aparecer como tarefas abertas; o estado atual do jogo está descrito no README.

## Evolução urbana aprovada

O âmbito e as regras detalhadas estão em [PLANO_EVOLUCAO_CIDADE.md](PLANO_EVOLUCAO_CIDADE.md). A implementação deve ser faseada e manter a construção livre.

- [ ] **Camada oficial de proteção turística e patrimonial:** a regra provisória do jogo já protege automaticamente um raio de 3 km em torno de oito pontos turísticos; falta obter e validar polígonos oficiais das zonas turísticas e áreas de enquadramento, criar uma camada temática visível no mapa e usar esses polígonos para substituir/refinar os círculos de jogabilidade. Os 3 km não são limites legais nem oficiais.
- [ ] **Zoneamento avançado:** mapas temáticos completos, planeamento por freguesia e regras de densidade ligadas à capacidade das redes e dos serviços.
- [ ] **Evolução dos bairros:** procura, valorização/desvalorização, conservação, degradação e reabilitação, respeitando a proteção turística.
- [ ] **Economia municipal avançada:** impostos/taxas por uso, rendas e valor do solo, estacionamento e transportes, investimento privado, criação/fecho de empresas, custo de vida, dívida de longo prazo e equilíbrio económico.
- [ ] **Serviços por capacidade operacional:** completar capacidade, procura, cobertura e custos para água, eletricidade, saneamento, saúde, educação, polícia, bombeiros, resíduos, estradas e transportes; inventariar os equipamentos públicos reais já presentes no mapa. Os indicadores iniciais de capacidade instalada e procura simulada já aparecem no painel de sistemas, mas ainda não governam integralmente a prestação dos serviços.
- [ ] **Mobilidade simulada:** reutilizar GTFS estático de CARRIS, Metro, CP, Fertagus e Carris Metropolitana; simular frequências, capacidade e procura; não usar dados em tempo real.
- [ ] **Ambiente e qualidade de vida:** poluição, ruído, resíduos, espaços verdes, calor, inundações e incêndios, identificados como estimativas do jogo.
- [ ] **Mapas de planeamento:** densidade, uso do solo, mobilidade, cobertura de serviços, valor imobiliário e ambiente.
- [ ] **Obras municipais e turismo:** projetos com custos/prazos/impactos; turismo como pressão económica simulada sem alterar áreas protegidas.

## Expansão por Portugal: o que falta

- [ ] Confirmar no site publicado que o relevo (Terrain Tiles) carrega e alinha com Lisboa; nos testes foi simulado.
- [ ] Medir o desempenho em hardware real com várias zonas cheias: toda a cidade é desenhada e simulada de uma vez, sem limitar o que está longe.
- [ ] Rios e albufeiras com mais detalhe (os atuais são aproximados e faltam muitos).
- [ ] Afinar a regra dos 50% e o tamanho da zona depois de jogar (são cerca de 2000 construções por zona cheia de terra).
- [ ] Freguesias, mapas temáticos e pesquisa fora de Lisboa.

## Trabalho técnico já identificado

- [ ] Confirmar população e rendas diretamente no INE; calibrar salários e capacidades (hoje são parâmetros do jogo).
- [ ] Passar o mercado de trabalho e a economia para o Web Worker.
- [ ] Continuar a dividir `mapa.html` (monumentos, transportes, atores).
- [ ] Monumentos: continuar a aumentar a fidelidade, validar em navegador todas as implantações e escalas e substituir os modelos procedurais simplificados por modelos LOD/GLB quando disponíveis.
- [ ] Testes automáticos do jogo num navegador (hoje só há testes de lógica e de texto do código).
- [ ] Equilibrar orçamento e aprovação no início do jogo.
- [ ] Ficheiro LICENSE e confirmação dos termos de uso dos limites das freguesias (CAOP).
- [ ] Confirmar as datas das fichas históricas em fontes oficiais.

## Adiado: exige serviço pago ou servidor

Fora do âmbito enquanto não houver nada pago.

- [ ] Gravação na nuvem, para continuar a cidade noutro computador.
- [ ] Canal de participação próprio, sem conta GitHub (servidor, alojamento e moderação).
- [ ] Vários jogadores (também não é pretendido).

## Critérios de qualidade

- Não gerar reclamações sem uma condição mensurável que as justifique.
- Não marcar uma reclamação como resolvida apenas por o jogador a ocultar; a condição subjacente tem de deixar de existir.
- Manter saves antigos compatíveis quando se acrescentam novos campos.
- Executar `node --test tests/*.test.cjs`, os testes Python aplicáveis e verificar os workflows antes de integrar alterações na branch principal.
- Distinguir sempre estimativas do jogo, dados GTFS estáticos e horários fictícios.
- Nunca alterar o mapa real ou zonas turísticas/patrimoniais protegidas por ação automática.
- Nunca tratar os 16 km de Lisboa como limite de construção.
