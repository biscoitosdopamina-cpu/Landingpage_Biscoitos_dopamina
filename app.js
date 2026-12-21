(function () {
  'use strict';
  var WA = '244935988330';
  function range(a, b) { var r = []; for (var i = a; i <= b; i++) r.push(i < 10 ? '0' + i : String(i)); return r; }
  var DATA = {
    premium: { name: 'Premium', price: 600, nums: range(1, 9) },
    plus: { name: 'Plus', price: 1000, nums: range(1, 22).concat(['25', '26']) },
    pro: { name: 'Pro', price: 1250, nums: range(1, 22) }
  };
  var KEYS = ['premium', 'plus', 'pro'];
  /* Pacotes simples (não personalizados) — editar aqui preços e sabores */
  var PACKS = [
    { group: 'Dopamina Simples', size: '10 bolachas', price: 1000, img: 'img/pacote-baunilha.jpg', flavors: ['Baunilha', 'Limão', 'Canela', 'Morango', 'Ginguba', 'Coco', 'Gengibre'] },
    { group: 'Dopamina Simples', size: '10 bolachas', price: 1500, img: null, flavors: ['Laranja', 'Chocolate'] },
    { group: 'Dopamina Máxi', size: '16 bolachas', price: 2000, img: 'img/pacote-mistura.jpg', flavors: ['Chocomenta', 'Misturas de sabores'] }
  ];
  /* Álbum Noivas — juntar fotos novas aqui (ficheiros em img/) */
  var NOIVAS = [
    { src: 'img/pro-01.jpg', label: 'Iniciais e data' },
    { src: 'img/pro-08.jpg', label: 'Nomes dos noivos' },
    { src: null }, { src: null }, { src: null }, { src: null }
  ];
  var LINE_STYLE = {
    premium: { bg: '#FFF4D6', fg: '#2D1700', accent: '#2D1700', btn: 'btn-dark' },
    plus: { bg: '#FDC122', fg: '#2D1700', accent: '#2D1700', btn: 'btn-dark' },
    pro: { bg: '#2D1700', fg: '#FFF4D6', accent: '#FDC122', btn: 'btn-yellow' }
  };
  var FOLD_STYLE = {
    premium: { back: '#C9A86A', front: 'rgba(255,244,214,0.94)', fg: '#2D1700', line: 'rgba(45,23,0,0.14)' },
    plus: { back: '#B8860B', front: 'rgba(253,193,34,0.95)', fg: '#2D1700', line: 'rgba(45,23,0,0.18)' },
    pro: { back: '#1A0D00', front: 'rgba(61,37,8,0.95)', fg: '#FFF4D6', line: 'rgba(255,244,214,0.18)' }
  };
  function fmt(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
  function img(k, num) { return 'img/' + k + '-' + num + '.jpg'; }
  function el(html) { var t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  /* ---------- Coleções ---------- */
  var linesBox = document.getElementById('lines');
  KEYS.forEach(function (k) {
    var d = DATA[k], s = LINE_STYLE[k];
    var card = el('<div class="line" style="background:' + s.bg + ';color:' + s.fg + '">' +
      '<div class="k">Dopamina</div>' +
      '<div class="nm" style="color:' + s.accent + '">' + d.name + '</div>' +
      '<div class="pr"><b>' + fmt(d.price) + '</b><span>Kz / unidade</span></div>' +
      '<div class="ct">' + d.nums.length + ' modelos no catálogo</div>' +
      '<button type="button" class="btn ' + s.btn + '" aria-haspopup="dialog">Ver modelos ' + d.name + '</button></div>');
    card.querySelector('button').addEventListener('click', function (e) { openFolder(k, e.currentTarget); });
    linesBox.appendChild(card);
  });

  /* ---------- Pastas ---------- */
  var foldersBox = document.getElementById('folders');
  var ORDER = [1, 2, 0, 3, 4];
  KEYS.forEach(function (k) {
    var d = DATA[k], s = FOLD_STYLE[k];
    var prev = ORDER.map(function (src, i) {
      var off = i - 2, dist = Math.abs(off), lift = Math.max(0, 2 - dist) * 8;
      var x = off * 44, y = 8 - lift, r = off * 6, sc = dist === 0 ? 1.04 : dist === 1 ? 0.95 : 0.88;
      var o = dist === 0 ? 1 : dist === 1 ? 0.8 : 0.6;
      var vars = '--x:' + x + 'px;--y:' + y + 'px;--r:' + r + 'deg;--s:' + sc + ';--o:' + o +
        ';--ox:' + Math.round(x * 1.45) + 'px;--oy:' + (y - 26) + 'px;--or:' + (r * 1.35).toFixed(1) + 'deg;--os:' + (sc * 1.03).toFixed(3) + ';z-index:' + (10 - dist);
      return '<span class="fold-prev" style="' + vars + '"><img src="' + img(k, d.nums[src]) + '" alt="" loading="lazy"></span>';
    }).join('');
    var b = el('<button type="button" class="fold" aria-haspopup="dialog" aria-label="Abrir pasta Dopamina ' + d.name + ', ' + d.nums.length + ' modelos">' +
      '<span aria-hidden="true" class="fold-back" style="background:' + s.back + '"></span>' +
      '<span aria-hidden="true" class="fold-prevs">' + prev + '</span>' +
      '<span class="fold-front" style="background:' + s.front + ';color:' + s.fg + '">' +
      '<span class="fold-title">Dopamina ' + d.name + '</span>' +
      '<span class="fold-meta" style="border-color:' + s.line + '"><b>' + d.nums.length + ' modelos</b><span>' + fmt(d.price) + ' Kz / un.</span></span>' +
      '</span></button>');
    b.addEventListener('click', function (e) { openFolder(k, e.currentTarget); });
    foldersBox.appendChild(b);
  });

  /* ---------- Janela da pasta ---------- */
  var ov = document.getElementById('ov'), grid = document.getElementById('ov-grid');
  var lastTrigger = null;
  function openFolder(k, trigger) {
    var d = DATA[k];
    lastTrigger = trigger || null;
    document.getElementById('ov-title').textContent = 'Dopamina ' + d.name;
    document.getElementById('ov-sub').textContent = d.nums.length + ' modelos · ' + fmt(d.price) + ' Kz por unidade · toque em “Escolher” para o levar ao pedido';
    grid.innerHTML = '';
    d.nums.forEach(function (n, i) {
      var code = d.name + ' ' + n;
      var c = el('<div class="ov-card" style="--d:' + Math.min(i, 16) * 35 + 'ms">' +
        '<img src="' + img(k, n) + '" alt="Biscoito modelo ' + code + '" loading="lazy">' +
        '<div><span>' + code + '</span><a href="#pedido">Escolher</a></div></div>');
      c.querySelector('a').addEventListener('click', function (e) {
        e.preventDefault();
        pick(code);
      });
      grid.appendChild(c);
    });
    ov.hidden = false;
    document.body.classList.add('lock');
    requestAnimationFrame(function () { document.getElementById('ov-x').focus(); });
  }
  function closeFolder(restore) {
    if (ov.hidden) return;
    ov.hidden = true;
    document.body.classList.remove('lock');
    if (restore !== false && lastTrigger) lastTrigger.focus();
  }
  function pick(code) {
    var r = addOrFocus(code);
    if (r === 'full') { toast('Já tem 3 modelos no pedido. Remova um para juntar o ' + code + '.'); return; }
    closeFolder(false);
    toast(r === 'exists' ? code + ' já está no pedido.' : code + ' juntado ao pedido.');
    document.getElementById('pedido').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }
  ov.addEventListener('click', function (e) { if (e.target.closest('[data-close]')) closeFolder(); });
  document.addEventListener('keydown', function (e) {
    if (ov.hidden) return;
    if (e.key === 'Escape') { e.preventDefault(); closeFolder(); return; }
    if (e.key !== 'Tab') return;
    var f = Array.prototype.filter.call(ov.querySelectorAll('a[href],button:not([tabindex="-1"])'), function (x) { return x.offsetParent !== null; });
    if (!f.length) return;
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  var PACK_INDEX = {};
  /* ---------- Álbum Noivas ---------- */
  var album = document.getElementById('album');
  NOIVAS.forEach(function (n) {
    album.appendChild(n.src
      ? el('<figure class="al-item"><img src="' + n.src + '" alt="Biscoito de casamento: ' + n.label + '" loading="lazy"><figcaption>' + n.label + '</figcaption></figure>')
      : el('<div class="al-item al-empty" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21.2l7.8-7.7 1-1.1a5.5 5.5 0 0 0 0-7.8z"/></svg><span>Em breve</span></div>'));
  });
  document.getElementById('noivas-wa').href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent('Olá, Biscoitos Dopamina! Gostaria de um orçamento para biscoitos de casamento.');

  /* ---------- Pacotes simples ---------- */
  var packQty = {};
  var packsBox = document.getElementById('packs');
  var groups = [];
  PACKS.forEach(function (p) {
    var g = groups.filter(function (x) { return x.name === p.group; })[0];
    if (!g) { g = { name: p.group, size: p.size, img: p.img, tiers: [] }; groups.push(g); }
    if (!g.img && p.img) g.img = p.img;
    g.tiers.push(p);
  });
  groups.forEach(function (g) {
    var card = el('<div class="pack"><div class="pack-head">' +
      (g.img ? '<figure class="pack-pic"><i class="tape"></i><img src="' + g.img + '" alt="Pacote ' + g.name + '" loading="lazy"></figure>' : '') +
      '<div><h3>' + g.name.replace('Dopamina ', 'Dopamina<br>') + '</h3><span class="pack-size">' + g.size + '</span></div></div></div>');
    g.tiers.forEach(function (p) {
      var tier = el('<div class="tier"><div class="tier-price">' + fmt(p.price) + ' Kz</div><ul class="flavors"></ul></div>');
      p.flavors.forEach(function (f) {
        var id = p.group + ' · ' + f;
        packQty[id] = 0;
        var li = el('<li class="flavor"><span class="fl-name">' + f + '</span><span class="stepper"><button type="button" aria-label="Menos ' + f + '">−</button><output aria-live="polite">0</output><button type="button" aria-label="Mais ' + f + '">+</button></span></li>');
        var btns = li.querySelectorAll('button'), out = li.querySelector('output');
        function set(v) { packQty[id] = Math.max(0, Math.min(99, v)); out.textContent = packQty[id]; li.classList.toggle('on', packQty[id] > 0); update(); }
        btns[0].addEventListener('click', function () { set(packQty[id] - 1); });
        btns[1].addEventListener('click', function () { set(packQty[id] + 1); });
        PACK_INDEX[id] = { price: p.price, size: p.size, set: set };
        tier.querySelector('ul').appendChild(li);
      });
      card.appendChild(tier);
    });
    packsBox.appendChild(card);
  });

  /* ---------- Formulário ---------- */
  var MAX = 3, MIN = 6;
  var itemsBox = document.getElementById('items'), addBtn = document.getElementById('add-item'),
    countEl = document.getElementById('items-count'), dateIn = document.getElementById('f-data'), nameIn = document.getElementById('f-nome'),
    alertBox = document.getElementById('f-alert'), tVal = document.getElementById('t-val'), packsSum = document.getElementById('packs-sum'),
    tSub = document.getElementById('t-sub'), wa = document.getElementById('wa'), toastEl = document.getElementById('toast');
  var items = [{ model: 'Plus 01', qty: 12, text: '', color: '', diff: false, pristine: true }];
  var uid = 0;
  var optionsHTML = KEYS.map(function (k) {
    var d = DATA[k];
    return '<optgroup label="Dopamina ' + d.name + ' · ' + fmt(d.price) + ' Kz/un.">' + d.nums.map(function (n) {
      return '<option value="' + d.name + ' ' + n + '">' + d.name + ' ' + n + '</option>';
    }).join('') + '</optgroup>';
  }).join('');
  function lineOf(model) { return KEYS.filter(function (k) { return model.indexOf(DATA[k].name + ' ') === 0; })[0] || 'plus'; }
  function thumbOf(model) { var k = lineOf(model); return img(k, model.split(' ')[1]); }
  function toast(msg) {
    toastEl.textContent = msg; toastEl.hidden = false;
    clearTimeout(toast.t); toast.t = setTimeout(function () { toastEl.hidden = true; }, 2800);
  }
  function addOrFocus(code) {
    for (var i = 0; i < items.length; i++) if (items[i].model === code) return 'exists';
    if (items.length === 1 && items[0].pristine) { items[0].model = code; items[0].pristine = false; render(); return 'added'; }
    if (items.length >= MAX) return 'full';
    items.push({ model: code, qty: 12, text: '', color: '', diff: false });
    render(); return 'added';
  }
  function render() {
    itemsBox.innerHTML = '';
    items.forEach(function (it, i) {
      var id = 'it' + (++uid);
      var row = el('<div class="item">' +
        '<div class="item-top"><img class="item-thumb" alt="" src="' + thumbOf(it.model) + '">' +
        '<div class="field item-model"><label for="' + id + 'm">Modelo ' + (i + 1) + '</label><select id="' + id + 'm">' + optionsHTML + '</select></div>' +
        '<button type="button" class="item-del" aria-label="Remover modelo ' + (i + 1) + '"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M18 6 6 18M6 6l12 12"/></svg></button>' +
        '</div>' +
        '<div class="item-row"><div class="field item-qty"><label for="' + id + 'q">Quantidade</label><input id="' + id + 'q" type="number" min="6" step="1" inputmode="numeric"></div>' +
        '<div class="field item-text"><label for="' + id + 't">Personalização</label><input id="' + id + 't" type="text" placeholder="Ex.: B &amp; D 16.07"></div></div>' +
        '<div class="field"><label for="' + id + 'c">Cor pretendida</label><input id="' + id + 'c" type="text" list="cores" placeholder="Escolha ou escreva (ex.: rosa e dourado)"></div>' +
        '<label class="check"><input type="checkbox"> Nomes diferentes em cada biscoito</label>' +
        '<div class="item-sub"></div></div>');
      var sel = row.querySelector('select'), q = row.querySelector('input[type=number]'), t = row.querySelector('#' + id + 't'),
        cIn = row.querySelector('#' + id + 'c'), c = row.querySelector('input[type=checkbox]');
      sel.value = it.model; q.value = it.qty; t.value = it.text; cIn.value = it.color; c.checked = it.diff;
      sel.addEventListener('change', function () {
        var dup = items.some(function (o, j) { return j !== i && o.model === sel.value; });
        if (dup) { toast(sel.value + ' já está no pedido.'); sel.value = it.model; return; }
        it.model = sel.value; it.pristine = false; row.querySelector('.item-thumb').src = thumbOf(it.model); update();
      });
      q.addEventListener('input', function () { it.qty = q.value; update(); });
      t.addEventListener('input', function () { it.text = t.value; it.pristine = false; update(); });
      cIn.addEventListener('input', function () { it.color = cIn.value; it.pristine = false; update(); });
      c.addEventListener('change', function () { it.diff = c.checked; update(); });
      row.querySelector('.item-del').addEventListener('click', function () { items.splice(i, 1); render(); addBtn.focus(); });
      itemsBox.appendChild(row);
    });
    countEl.textContent = items.length + ' de ' + MAX;
    addBtn.hidden = items.length >= MAX;
    addBtn.textContent = items.length ? '+ Adicionar outro modelo' : '+ Adicionar modelo personalizado';
    update();
  }
  addBtn.addEventListener('click', function () {
    if (items.length >= MAX) return;
    var used = items.map(function (o) { return o.model; });
    var all = []; KEYS.forEach(function (k) { DATA[k].nums.forEach(function (n) { all.push(DATA[k].name + ' ' + n); }); });
    var free = all.filter(function (m) { return used.indexOf(m) < 0; })[0];
    items.forEach(function (o) { o.pristine = false; });
    items.push({ model: free, qty: 12, text: '', color: '', diff: false });
    render();
    var sels = itemsBox.querySelectorAll('select'); sels[sels.length - 1].focus();
  });
  var today = new Date(); dateIn.min = today.toISOString().slice(0, 10);
  [dateIn, nameIn].forEach(function (x) { x.addEventListener('input', update); x.addEventListener('change', update); });

  function problem() {
    var packsN = Object.keys(packQty).reduce(function (s, k) { return s + packQty[k]; }, 0);
    if (!items.length && !packsN) return 'Escolha pelo menos um modelo personalizado ou um pacote simples.';
    if (items.some(function (it) { return (parseInt(it.qty, 10) || 0) < MIN; })) return 'Cada modelo personalizado precisa de pelo menos 6 unidades.';
    if (!nameIn.value.trim()) return 'Escreva o seu nome para identificarmos o pedido.';
    return '';
  }
  function update() {
    if (!itemsBox) return;
    var total = 0, lines = [], subs = itemsBox.querySelectorAll('.item-sub');
    items.forEach(function (it, i) {
      var price = DATA[lineOf(it.model)].price, qty = Math.max(0, parseInt(it.qty, 10) || 0);
      var fee = it.diff && qty > 20 ? 200 * qty : 0, sub = qty * price + fee;
      total += sub;
      if (subs[i]) subs[i].textContent = qty + ' × ' + fmt(price) + ' Kz' + (fee ? ' + ' + fmt(fee) + ' Kz (nomes diferentes)' : '') + ' = ' + fmt(sub) + ' Kz';
      lines.push((items.length > 1 ? (i + 1) + ') ' : '• ') + it.model + ' — ' + qty + ' unidades' +
        '\n   Personalização: ' + (it.text.trim() || '(a definir)') +
        '\n   Cor: ' + (it.color.trim() || '(a definir)') +
        (it.diff ? '\n   Nomes diferentes em cada biscoito' : '') +
        '\n   Subtotal: ' + fmt(sub) + ' Kz');
    });
    var packLines = [], packTotal = 0;
    Object.keys(packQty).forEach(function (k) {
      var n = packQty[k]; if (!n) return;
      var p = PACK_INDEX[k], sub = n * p.price; packTotal += sub;
      packLines.push('• ' + k + ' (' + p.size + ') × ' + n + ' = ' + fmt(sub) + ' Kz');
    });
    total += packTotal;
    packsSum.innerHTML = packLines.length
      ? '<div class="ps-head"><b>Pacotes simples</b><a href="#pacotes">Editar</a></div><ul>' + packLines.map(function (l) { return '<li>' + l.slice(2) + '</li>'; }).join('') + '</ul>'
      : '<div class="ps-empty">Quer juntar pacotes simples? <a href="#pacotes">Ver pacotes</a></div>';
    tVal.textContent = fmt(total);
    var parts = [];
    if (items.length) parts.push(items.length + (items.length === 1 ? ' modelo' : ' modelos'));
    if (packLines.length) parts.push(packLines.length + (packLines.length === 1 ? ' pacote' : ' sabores de pacote'));
    tSub.textContent = parts.join(' + ');
    var pr = problem(); alertBox.textContent = pr; alertBox.hidden = !pr || !update.shown;
    var dt = dateIn.value ? dateIn.value.split('-').reverse().join('/') : '(a combinar)';
    var nm = nameIn.value.trim();
    var msg = 'Olá, Biscoitos Dopamina!' + (nm ? ' O meu nome é ' + nm + '.' : '') + ' Gostaria de fazer um pedido:' +
      (lines.length ? '\n\nBISCOITOS PERSONALIZADOS\n' + lines.join('\n\n') : '') +
      (packLines.length ? '\n\nPACOTES SIMPLES\n' + packLines.join('\n') : '') +
      '\n\nLevantamento: Zango 1, Icolo e Bengo' +
      '\nData de levantamento: ' + dt + '\nValor estimado: ' + fmt(total) + ' Kz';
    wa.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(msg);
    wa.setAttribute('aria-disabled', pr ? 'true' : 'false');
  }
  wa.addEventListener('click', function (e) {
    var pr = problem();
    if (pr) {
      e.preventDefault(); update.shown = true; update();
      alertBox.scrollIntoView({ block: 'center', behavior: 'smooth' });
      if (pr.indexOf('nome') > -1) setTimeout(function () { nameIn.focus({ preventScroll: true }); }, 350);
    }
  });
  document.getElementById('form').addEventListener('submit', function (e) { e.preventDefault(); });

  /* ---------- Barra fixa no telemóvel ---------- */
  var mbar = document.getElementById('mbar');
  if ('IntersectionObserver' in window && mbar) {
    var vis = { topo: true, pedido: false };
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { vis[en.target.id] = en.isIntersecting; });
      var show = !vis.topo && !vis.pedido;
      mbar.classList.toggle('on', show);
      mbar.setAttribute('aria-hidden', show ? 'false' : 'true');
      Array.prototype.forEach.call(mbar.querySelectorAll('a'), function (a) { a.tabIndex = show ? 0 : -1; });
    }, { threshold: 0.05 });
    io.observe(document.getElementById('topo'));
    io.observe(document.getElementById('pedido'));
  }
  render();
})();
