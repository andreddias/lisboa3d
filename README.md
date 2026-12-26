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

- Arrastar: rodar (ou construir, com uma ferramenta escolhida)
- Botão direito: mover · Roda: zoom · WASD: andar · Q/E: rodar

## Jogo

- Só se constrói em terreno livre (a estrada também atravessa parques e zonas existentes).
- As zonas precisam de estrada, luz e água para crescer.
- A cidade fica gravada no browser de cada pessoa. Não há login.

## Créditos

© OpenStreetMap contributors (ODbL) · Copernicus DEM · Câmara Municipal de Lisboa · three.js (MIT)
