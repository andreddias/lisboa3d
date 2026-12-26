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

## Parcial / limitações conhecidas

- [ ] Habitantes individuais com nome, casa, emprego, necessidades, horários e decisões próprias. Atualmente a população é agregada por edifício.
- [ ] Bairros e freguesias oficiais com limites geográficos e estatísticas próprias. As reclamações usam quatro zonas técnicas do mapa.
- [ ] Resolução física de congestionamento com encaminhamento global, rotas alternativas e procura origem-destino completa.
- [ ] Transportes públicos com horários, frequências, lotação, atrasos e localização em tempo real. Os veículos atuais são animações sobre percursos GTFS.
- [ ] Economia urbana com cadeias de abastecimento, salários, rendas, custo de habitação e mercado de trabalho.
- [ ] Indicadores calibrados com dados oficiais e validados por fontes públicas.
- [ ] Reclamações individuais escritas por cidadãos e canais de participação pública. O sistema atual é uma agregação simulada, não recolhe contributos reais.
- [ ] Eleições, popularidade do executivo, orçamento participativo e aprovação pública.

## Próximas fases sugeridas

1. **População agregada por bairro real:** associar edifícios às freguesias oficiais e calcular residentes, emprego e necessidades por freguesia.
2. **Mobilidade e transportes:** encaminhamento rodoviário global, procura por hora e integração de horários GTFS.
3. **Economia e habitação:** rendas, salários, custo de vida, oferta de habitação e efeitos dos impostos.
4. **Governação:** orçamento por serviço, prioridades de investimento, aprovação pública e eleições.
5. **Dados e calibração:** comparar indicadores do jogo com datasets municipais e documentar claramente cobertura, data e limitações.

## Critérios de qualidade

- Não gerar reclamações sem uma condição mensurável que as justifique.
- Não marcar uma reclamação como resolvida apenas por o jogador a ocultar; a condição subjacente tem de deixar de existir.
- Manter saves antigos compatíveis quando se acrescentam novos campos.
- Executar testes automatizados e verificar os workflows antes de integrar alterações na branch principal.
- Distinguir sempre estimativas do jogo, dados GTFS estáticos e dados operacionais em tempo real.
