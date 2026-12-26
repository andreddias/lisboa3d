# Lisboa 3D

Mapa 3D de Lisboa no browser e um jogo simples de gestão da cidade.

**Disponível para jogar:**

- [Jogar (presidente da câmara)](https://andreddias.github.io/lisboa3d/mapa.html?jogo)
- [Ver Lisboa em 3D](https://andreddias.github.io/lisboa3d/mapa.html)
- [Menu](https://andreddias.github.io/lisboa3d/)

## Ficheiros

| Ficheiro | Para que serve |
| --- | --- |
| `index.html` | Menu |
| `mapa.html` | Mapa 3D |
| `jogo.js` | Jogo de presidente da câmara |
| `dados/` | Relevo, ruas e edifícios |
| `lisboa.py` | Descarrega os dados e abre o site no computador |

## Correr no computador

    python lisboa.py

Abre em http://localhost:8000.

## Controlos

- **WASD ou setas:** andar / deslocar a vista
- **Shift:** correr no modo Andar na rua
- **Arrastar com o botão esquerdo:** olhar à volta; com uma ferramenta de construção selecionada, desenhar/construir
- **Botão direito:** mover o mapa
- **Roda do rato:** aproximar ou afastar
- **Q / E:** rodar a câmara

No primeiro acesso ao jogo é apresentado um guia com instruções de construção, gestão e demolição. O botão **Dicas / Controlos** permite voltar a abri-lo.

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

© OpenStreetMap contributors (ODbL) · Copernicus DEM · Câmara Municipal de Lisboa · three.js (MIT)


### Circulação no mapa

O mapa apresenta carros e peões animados nos percursos rodoviários dos mosaicos carregados. Os atores acompanham as ruas visíveis e são removidos quando os respetivos mosaicos saem da área carregada.


## Sistemas urbanos e mobilidade (em desenvolvimento)

- O jogo apresenta indicadores estimados de satisfação, qualidade de vida, necessidades, poluição, criminalidade e congestionamento, calculados a partir dos serviços e construções do jogador.
- São desenhados semáforos em cruzamentos de ruas construídas pelo jogador e pontos de iluminação nas ruas.
- O ciclo de dia/noite altera a iluminação ambiente do mapa; a iluminação pública acende durante a noite.
- Os carros e peões continuam a circular nos percursos rodoviários existentes.

### Limitações dos transportes públicos

Os ficheiros geográficos atualmente incluídos no repositório guardam edifícios e geometrias rodoviárias, mas não contêm os percursos, carris, identificadores e coordenadas das estações de elétrico, metro e comboio. Por isso, não foi criada uma rede ferroviária fictícia nem foram inventadas estações. A integração fiel dos serviços atuais depende de importar dados geográficos próprios dessas redes e das suas estações.

Os semáforos e o congestionamento desta versão são uma simulação de gestão urbana: os veículos existentes ainda não calculam rotas numa rede viária nem param perante sinais vermelhos. Os indicadores de poluição e criminalidade são estimativas de jogo, não dados oficiais de Lisboa.
