# Evolução urbana, gestão avançada e expansão livre

## Objetivo

Transformar Lisboa 3D num simulador de construção livre e gestão urbana de longo prazo. A geografia, relevo, ruas, edifícios e transportes reais continuam a ser a base inicial do jogo, mas não limitam a expansão da cidade: o jogador poderá construir novos bairros para além da área atualmente coberta pelos dados originais.

Este documento define o âmbito aprovado para desenvolvimento. Não significa que as funcionalidades abaixo já estejam implementadas.

## Estado da implementação

Implementado nesta primeira etapa:
- Proteção turística automática no jogo: círculos de 3 km em torno de oito pontos de interesse (Torre de Belém, Padrão dos Descobrimentos, Mosteiro dos Jerónimos, Castelo de São Jorge, Elevador de Santa Justa, Arco da Rua Augusta, MAAT e Cristo Rei), calculados sobre as células de 64 m e aplicados às regras de construção/evolução. A regra é uma aproximação de jogabilidade, não um limite legal/oficial. A visualização temática dos limites automáticos no mapa ainda está pendente.
- Ferramenta no jogo para marcar/desmarcar manualmente áreas protegidas adicionais em torno da vista atual.
- Proteção persistente no save, compatível com saves antigos sem o campo de urbanismo.
- Bloqueio de construção, demolição, requalificação e evolução/degradação automática nas células protegidas.
- Zoneamento de parcelas com usos residencial, comercial, industrial, misto ou livre e densidade máxima baixa/média/alta; as parcelas ficam identificadas visualmente e as novas construções respeitam o uso definido.
- Indicadores iniciais de capacidade instalada dos serviços comparada com procura simulada, com nota explícita sobre equipamentos reais ainda não inventariados.
- Orçamento mensal discriminado por receita residencial/comercial/industrial, manutenção por serviço, juros e eventos extraordinários; apresentado no painel Economia.

Ainda por implementar: camada cartográfica oficial das zonas turísticas, expansão real para além da grelha atual, economia municipal avançada (impostos diferenciados, rendas, valor do solo e investimento privado), capacidade operacional completa dos serviços, mobilidade avançada, ambiente, obras e restante ciclo urbano. A existência de funções de cálculo no módulo não significa que esses sistemas estejam integrados no jogo.

## Regras obrigatórias do projeto

1. **Construção livre:** o mapa real é o ponto de partida, não uma fronteira. O jogador pode expandir para terreno novo fora da área original.
2. **Proteção turística e patrimonial:** não alterar, substituir, requalificar automaticamente, densificar ou permitir demolição de zonas turísticas e áreas de enquadramento dos pontos turísticos protegidos.
3. **Restante território:** aplicar zoneamento, densidade, evolução urbana e novas regras de gestão em todo o território não protegido.
4. **Transportes sem tempo real:** reutilizar os dados estáticos já importados (CARRIS, Metro, CP, Fertagus e Carris Metropolitana). Não integrar posições GPS, atrasos ou horários em tempo real. A simulação pode estimar frequências, lotação e procura, identificando sempre esses valores como parâmetros simulados.
5. **Compatibilidade:** preservar as cidades gravadas existentes e migrá-las sem perda de construções, dinheiro, cidadãos ou progresso.
6. **Dados identificados:** distinguir dados geográficos reais, dados estáticos dos operadores e estimativas do simulador.

## 1. Zoneamento urbano e planeamento

A proteção automática usa a distância euclidiana em metros no sistema local do mapa, considerando protegida uma célula cujo centro esteja a até 3 000 m de pelo menos um dos pontos turísticos. As áreas circulares sobrepõem-se; a união dos círculos é protegida. A proteção automática não pode ser removida pelo comando manual de desproteção.

- Criar zonas de baixa, média e alta densidade, com usos residencial, comercial, industrial e misto.
- Permitir ao jogador definir e alterar o uso do solo no território não protegido.
- Ligar a densidade máxima à acessibilidade, capacidade das infraestruturas e serviços, sem retirar a liberdade de construção.
- Mostrar no mapa o zoneamento, densidade autorizada e ocupação efetiva.
- O zoneamento não pode ser aplicado sobre zonas turísticas/protegidas nem alterar o tecido original protegido.
- Nas áreas protegidas, manter os edifícios, volumetria, usos e espaços existentes; permitir apenas intervenções compatíveis e explicitamente autorizadas pelo desenho do jogo.

### Dados de proteção necessários

Antes de ativar as regras, criar uma camada geográfica versionada com:
- polígonos das zonas turísticas que devem permanecer inalteradas;
- áreas de enquadramento e proteção em torno de pontos turísticos, apenas quando sustentadas por fonte cartográfica/documental;
- identificador, nome, fonte, data e tipo de proteção de cada área.

Não apresentar os círculos de 3 km como limites oficiais nem inferir proteção legal apenas pela proximidade de uma coordenada. Para efeitos de jogabilidade, o projeto adota provisoriamente um raio circular de 3 km em torno dos oito pontos turísticos listados no estado da implementação. Estes círculos são uma regra conservadora inventada para o simulador: não correspondem a zonas legais, perímetros oficiais nem estudos de impacto. A camada cartográfica oficial continua pendente e, quando existir, deverá substituir ou refinar estes círculos sem reduzir a proteção sem validação.

## 2. Trânsito e transportes públicos

- Reutilizar os percursos, paragens, estações e operadores já presentes em `dados/transportes.json`.
- Criar uma camada de serviço simulado com frequências configuráveis, capacidade por veículo e procura por zona.
- Permitir criar/ajustar linhas e paragens apenas onde a rede e os dados disponíveis o permitam, sem inventar cobertura real.
- Simular escolha modal, acessibilidade a pé, transferências, lotação estimada e impacto na procura imobiliária.
- Melhorar cruzamentos, semáforos, rotundas, vias principais, estacionamento e rotas alternativas.
- Ligar a capacidade da rede rodoviária e dos transportes ao congestionamento e à satisfação.
- Não consultar feeds de tempo real nem apresentar frequências ou tempos simulados como horários oficiais.

## 3. Evolução e crescimento dos bairros

- Evoluir edifícios de acordo com procura, acessibilidade, serviços, valor do solo e zoneamento.
- Acrescentar estados de conservação, degradação, reabilitação e eventual abandono.
- Valorizar ou desvalorizar áreas conforme transportes, comércio, espaços verdes, ruído, poluição e segurança.
- Permitir renovação urbana e requalificação nos bairros não protegidos.
- Aplicar a regra de proteção turística a todas as rotinas automáticas e ações manuais: edifícios protegidos não podem ser demolidos, substituídos ou ganhar volumetria incompatível.

## 4. Economia municipal

- Criar receitas e despesas discriminadas por serviço e por tipo de uso do solo.
- Introduzir impostos e taxas configuráveis, rendas, valor do terreno, custos de construção e manutenção.
- Simular investimento privado, criação/fecho de empresas, emprego, salários, custo de vida e procura de habitação.
- Modelar orçamento, dívida, juros, obras, receitas de estacionamento e transportes.
- Expor pressupostos e separar parâmetros fictícios de dados reais de referência.
- Evitar que a economia entre em ciclos impossíveis; incluir cenários de teste e valores iniciais equilibrados.

## 5. Serviços públicos com capacidade real

Cada serviço deve ter capacidade, área de cobertura, procura, utilização, custo operacional e nível de serviço:
- água, eletricidade e saneamento;
- saúde (utentes/camas ou capacidade equivalente);
- educação (alunos/vagas);
- polícia e bombeiros (cobertura e capacidade de resposta);
- resíduos e limpeza;
- estradas, manutenção e transportes.

A construção de um equipamento deve aumentar capacidade de forma mensurável. A falta de capacidade deve afetar os cidadãos e os indicadores; não basta existir um edifício dentro de um raio genérico.

## 6. Ambiente e qualidade de vida

- Modelar poluição atmosférica, água, ruído, resíduos e espaços verdes.
- Incluir árvores, parques, frentes ribeirinhas e qualidade ambiental.
- Simular riscos urbanos (calor, inundação e incêndio) com efeitos graduais e medidas de prevenção.
- Ligar os indicadores ambientais à saúde, satisfação, valor imobiliário e orçamento.
- Identificar claramente os indicadores como simulações, salvo quando forem dados observados com fonte.

## 7. Ferramentas de planeamento

Adicionar mapas temáticos ativáveis para:
- densidade populacional e construtiva;
- zoneamento e uso do solo;
- tráfego e acessibilidade por transporte público;
- cobertura e capacidade dos serviços;
- valor do solo e rendas;
- poluição, ruído, espaços verdes e risco.

## 8. Obras, turismo e identidade urbana

- Projetos municipais com orçamento, duração, faseamento e impacto temporário.
- Turismo como atividade económica simulada, com pressão sobre comércio, alojamento, mobilidade e espaço público.
- Património protegido com regras de preservação, sem transformar as áreas turísticas em zonas de expansão urbana.
- Identidade e evolução dos bairros, com passagem dos anos e envelhecimento das infraestruturas.

## 9. Expansão para além do mapa original

A implementação atual usa uma grelha fixa de 256 × 256 células de 64 m (16,384 km de lado), coincidente com a área de referência. A expansão exige uma mudança estrutural:

- substituir índices globais fixos por coordenadas de mundo e chunks endereçados por coordenadas inteiras;
- manter a área original como conjunto de chunks com terreno, ruas e edifícios reais;
- gerar/carregar terreno novo nos chunks exteriores sem copiar ou deslocar os dados de Lisboa;
- permitir construir estradas, redes, serviços e bairros nos chunks novos;
- fazer simulação, pesquisa de vizinhança, tráfego e serviços atravessarem fronteiras entre chunks;
- gravar apenas alterações do jogador por chunk, com versão de save e migração do formato antigo;
- carregar/descarregar chunks conforme a câmara e limitar a simulação distante para manter desempenho;
- impedir que a expansão altere o relevo, o rio, os edifícios e as ruas reais já existentes.

A expansão inicial deve ser contígua à área original e visualmente coerente. A geração procedural não deve inventar monumentos, edifícios históricos nem dados oficiais.

## Sequência recomendada de implementação

### Fase A — Proteção e fundações
1. Obter e validar a camada geográfica de zonas turísticas/patrimoniais.
2. Criar testes de imutabilidade para edifícios, ruas e áreas protegidas.
3. Definir o modelo de dados versionado para zoneamento, capacidade e conservação.
4. Criar migração de saves antigos e testes de regressão.

### Fase B — Zoneamento e evolução
1. Implementar zoneamento editável fora das áreas protegidas.
2. Implementar densidade e evolução condicionadas por procura e infraestrutura.
3. Implementar conservação, degradação e reabilitação.
4. Acrescentar mapas temáticos e indicadores.

### Fase C — Gestão e serviços
1. Modelar capacidade e procura de cada serviço.
2. Recalibrar receitas, despesas, impostos, dívida e investimento.
3. Implementar obras municipais e cenários de equilíbrio.
4. Integrar ambiente, riscos e qualidade de vida.

### Fase D — Mobilidade
1. Usar a rede GTFS estática já disponível.
2. Implementar frequências/capacidades simuladas e escolha modal.
3. Melhorar rede rodoviária, cruzamentos e estacionamento.
4. Testar trajetos, transferências, lotação e efeitos no congestionamento.

### Fase E — Expansão livre
1. Criar sistema de chunks e coordenadas de mundo.
2. Migrar o mapa atual sem alterar a sua posição ou conteúdo.
3. Permitir construção e redes fora da área original.
4. Otimizar carregamento, persistência e simulação em chunks distantes.

## Critérios de aceitação globais

- Nenhum edifício, rua ou espaço de uma área turística protegida é alterado por zoneamento, evolução automática, degradação ou demolição.
- O jogador consegue construir e ligar redes fora da área original.
- Saves antigos abrem com os mesmos elementos e estado económico.
- A simulação de transportes usa exclusivamente a rede estática existente e assinala frequências/lotação como estimativas.
- Serviços mostram capacidade e procura; construir um equipamento altera esses valores de forma testável.
- Todos os sistemas têm testes de lógica; as interações críticas têm testes automáticos de navegador antes de integrar na branch principal.
