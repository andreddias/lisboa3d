# Backlog — Lisboa 3D

Só trabalho por fazer. O que já existe está descrito no README.

## Evolução urbana aprovada

O âmbito e as regras detalhadas estão em [PLANO_EVOLUCAO_CIDADE.md](PLANO_EVOLUCAO_CIDADE.md). A implementação deve ser faseada e manter a construção livre.

- [ ] **Proteção turística e patrimonial:** obter e validar polígonos das zonas turísticas e áreas de enquadramento; impedir alterações automáticas e demolição; não inventar buffers.
- [ ] **Zoneamento urbano:** usos residencial, comercial, industrial e misto; baixa/média/alta densidade; permitir alteração do uso do solo fora das áreas protegidas.
- [ ] **Evolução dos bairros:** procura, valorização/desvalorização, conservação, degradação e reabilitação, respeitando a proteção turística.
- [ ] **Economia municipal:** receitas, impostos, rendas, valor do solo, investimento privado, emprego, custos, dívida e equilíbrio orçamental.
- [ ] **Serviços por capacidade:** água, eletricidade, saneamento, saúde, educação, polícia, bombeiros, resíduos, estradas e transportes, com procura, cobertura, utilização e custos mensuráveis.
- [ ] **Mobilidade simulada:** reutilizar GTFS estático de CARRIS, Metro, CP, Fertagus e Carris Metropolitana; simular frequências, capacidade e procura; não usar dados em tempo real.
- [ ] **Ambiente e qualidade de vida:** poluição, ruído, resíduos, espaços verdes, calor, inundações e incêndios, identificados como estimativas do jogo.
- [ ] **Mapas de planeamento:** densidade, uso do solo, mobilidade, cobertura de serviços, valor imobiliário e ambiente.
- [ ] **Obras municipais e turismo:** projetos com custos/prazos/impactos; turismo como pressão económica simulada sem alterar áreas protegidas.
- [ ] **Expansão para além do mapa original:** migrar grelha fixa 256×256 para chunks/coordenadas de mundo; manter Lisboa real intacta e permitir bairros novos fora da área original.
- [ ] **Migração de saves:** manter compatibilidade e validar saves antigos com testes de regressão.

## Trabalho técnico já identificado

- [ ] Confirmar população e rendas diretamente no INE; calibrar salários e capacidades (hoje são parâmetros do jogo).
- [ ] Canal de participação próprio, sem conta GitHub (exige servidor, alojamento e moderação).
- [ ] Passar o mercado de trabalho e a economia para o Web Worker.
- [ ] Continuar a dividir `mapa.html` (monumentos, transportes, atores).
- [ ] Monumentos: mais fidelidade, validar posições e escalas, modelos LOD/GLB.
- [ ] Exportar e importar a cidade gravada (hoje perde-se ao limpar o navegador).
- [ ] Testes automáticos do jogo num navegador (hoje só há testes de lógica e de texto do código).
- [ ] Equilibrar orçamento e aprovação no início do jogo.
- [ ] Ficheiro LICENSE e confirmação dos termos de uso dos limites das freguesias (CAOP).
- [ ] Confirmar as datas das fichas históricas em fontes oficiais.

## Critérios de qualidade

- Não gerar reclamações sem uma condição mensurável que as justifique.
- Não marcar uma reclamação como resolvida apenas por o jogador a ocultar; a condição subjacente tem de deixar de existir.
- Manter saves antigos compatíveis quando se acrescentam novos campos.
- Executar testes automatizados e verificar os workflows antes de integrar alterações na branch principal.
- Distinguir sempre estimativas do jogo, dados GTFS estáticos e horários fictícios.
- Nunca alterar o mapa real ou zonas turísticas/patrimoniais protegidas por ação automática.
- Nunca tratar o limite atual do mapa como limite de construção depois da implementação da expansão.
