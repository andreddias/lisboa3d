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
- A ferramenta **Demolir** remove construções feitas pelo jogador e devolve 25% do respetivo custo. Os edifícios e arruamentos originais do mapa não podem ser demolidos.

## Jogo

- Só se constrói em terreno livre (a estrada também atravessa parques e zonas existentes).
- As zonas precisam de estrada, luz e água para crescer.
- A cidade fica gravada no browser de cada pessoa. Não há login.

## Créditos

© OpenStreetMap contributors (ODbL) · Copernicus DEM · Câmara Municipal de Lisboa · three.js (MIT)
