# Biscoitos Dopamina — Landing page

Site estático (HTML, CSS e JavaScript, sem build) da Biscoitos Dopamina — *Uma dose de alegria*.

- `index.html` — página
- `style.css` — estilos
- `app.js` — coleções, pastas de modelos e formulário de pedido (envio pelo WhatsApp)
- `img/` — logótipo e fotos dos modelos

## Publicar com GitHub Pages
Settings → Pages → *Deploy from a branch* → `main` / `(root)` → Save.

## Atualizar preços ou modelos
Edite o objeto `DATA` no início de `app.js` e as fotos em `img/` (nomes `premium-01.jpg`, `plus-07.jpg`, `pro-12.jpg`…).

## Conteúdos a atualizar
- **Fotos novas dos modelos:** substituir os ficheiros em `img/` mantendo os nomes (`premium-01.jpg`, `plus-07.jpg`, `pro-12.jpg`…).
- **Álbum Noivas:** lista `NOIVAS` no início de `app.js` (cada foto: `{ src: 'img/noivas-01.jpg', label: '…' }`).
- **Pacotes simples:** lista `PACKS` no início de `app.js` (grupos, preços e sabores).
- **Localização:** os 3 links com `data-maps` em `index.html` usam uma pesquisa por "Zango 1, Icolo e Bengo". Com as coordenadas, trocar por `https://www.google.com/maps/search/?api=1&query=LAT,LONG`.
