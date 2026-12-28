# Convés Zero

Jogo de tiro em primeira pessoa no navegador, num ferryboat de carnaval em alto-mar. 1 a 4 pessoas na mesma tela, com bots.
Mapa, armas, nomes, sons e música são originais. O motor, os personagens e as texturas vêm da Guerra de Tinta.

## Abrir no computador

Rode um servidor nesta pasta e abra o endereço: `python3 -m http.server 8000` e `http://localhost:8000`.
No GitHub Pages funciona direto, sem instalar nada.

## Onde mexer

| Arquivo | O que tem |
| --- | --- |
| `js/planta.js` | O navio em caixas: paredes, rampa, barris, onde se nasce e os caminhos dos bots |
| `js/regras.js` | Tapa, faca, carros, Armas, classes, itens, granadas, poderes, ferido e bandeide, prêmios, modos e moedas |
| `js/bots.js` | Níveis e comportamento dos bots |
| `js/navio.js`, `js/ceu.js` | O desenho do navio, do mar e do céu |
| `js/armas3d.js` | O desenho das armas e dos braços |
| `js/roupas.js`, `js/verao.js`, `js/guarda.js` | Roupas da loja: enfeites, verão, camisas e calças |
| `js/cofre.js` | Moedas, preços e o que cada personagem veste |
| `js/membros.js`, `js/boneco.js` | Braços, mãos e corpo dos personagens |
| `js/controles.js`, `js/pads.js` | Teclas, controles e toque |
| `js/som.js` | Efeitos e música |
| `js/jogo.js` | Câmera, avisos, menus e tela dividida |

`npm run teste` joga partidas só de bots, sem tela, para conferir o equilíbrio.
