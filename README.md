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
- **Pacotes simples:** lista `PACKS` no início de `app.js` (grupos, sabores, preços e fotos `img/sabor-*.jpg`). O cliente escolhe um pacote por pedido: um sabor do Dopamina Simples (1.500 Kz) ou a Mistura de 4 sabores do Dopamina Máxi (2.000 Kz; 4 sabores diferentes dos 9 do Simples, ou «escolha da casa» — lista `MIX_FLAVORS`).
- **Nomes diferentes:** o cliente escreve a lista de nomes; acima de 20 unidades acrescem 200 Kz por cada unidade a mais (ex.: 30 un. → 10 × 200 Kz).
- **Localização:** loja em -9.0052609, 13.4041287 (Zango 1, Icolo e Bengo). Os 3 links com `data-maps` em `index.html`: «Como chegar» abre o percurso (`/maps/dir/?api=1&destination=…`), os outros abrem o ponto (`/maps/search/?api=1&query=…`).

## Segurança
- Site 100% estático: não há servidor, base de dados nem palavras-passe para atacar. Nada do que o cliente escreve é guardado ou enviado para lado nenhum; o site apenas abre o WhatsApp com a mensagem já preenchida.
- `Content-Security-Policy` em `index.html`: só corre o `app.js` deste site; só carrega fontes do Google Fonts e imagens do próprio site; sem formulários externos, iframes nem ligações de rede.
- Todos os campos são limpos antes de entrar na mensagem: sem etiquetas HTML, código, ligações (http, www, .com…) nem caracteres especiais; com tamanho máximo. O telefone tem de ser angolano (9 dígitos a começar por 9) e as quantidades estão limitadas.
- Nenhum texto do cliente é inserido no HTML da página (só como texto simples).
- A página recusa ser aberta dentro de outro site.
- **Conta GitHub:** manter a verificação em dois passos (2FA) ativa; é a única forma de alterar o site.

## Privacidade e cookies
- `privacidade.html` tem a política de privacidade e cookies (Lei n.º 22/11 e Lei n.º 23/11). Atualize a data no topo da página sempre que a alterar.
- O site **não usa cookies** nem armazenamento no navegador. Se um dia acrescentar estatísticas (ex.: Google Analytics) ou publicidade, é preciso pedir consentimento antes e atualizar a política.
- As fontes (Montserrat e Rubik Dirt, licença SIL OFL 1.1, ver `fonts/`) são servidas pelo próprio site, sem pedidos ao Google.
