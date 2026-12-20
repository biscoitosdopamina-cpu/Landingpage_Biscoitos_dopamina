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
    closeFolder(false);
    sel.value = code;
    update();
    document.getElementById('pedido').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    setTimeout(function () { qtyIn.focus({ preventScroll: true }); }, 400);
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

  /* ---------- Formulário ---------- */
  var sel = document.getElementById('f-modelo'), qtyIn = document.getElementById('f-qtd'),
    dateIn = document.getElementById('f-data'), textIn = document.getElementById('f-texto'),
    diffIn = document.getElementById('f-diff'), alertBox = document.getElementById('f-alert'),
    tVal = document.getElementById('t-val'), tSub = document.getElementById('t-sub'), wa = document.getElementById('wa');
  KEYS.forEach(function (k) {
    var d = DATA[k], g = document.createElement('optgroup'); g.label = 'Dopamina ' + d.name;
    d.nums.forEach(function (n) { var o = document.createElement('option'); o.value = d.name + ' ' + n; o.textContent = d.name + ' ' + n + ' · ' + fmt(d.price) + ' Kz'; g.appendChild(o); });
    sel.appendChild(g);
  });
  sel.value = 'Plus 01';
  var today = new Date(); dateIn.min = today.toISOString().slice(0, 10);

  function update() {
    var line = KEYS.filter(function (k) { return sel.value.indexOf(DATA[k].name + ' ') === 0; })[0] || 'plus';
    var price = DATA[line].price;
    var qty = Math.max(0, parseInt(qtyIn.value, 10) || 0);
    var fee = diffIn.checked && qty > 20 ? 200 * qty : 0;
    var total = qty * price + fee;
    tVal.textContent = fmt(total);
    tSub.textContent = qty + ' × ' + fmt(price) + ' Kz' + (fee ? ' + ' + fmt(fee) + ' Kz (nomes diferentes)' : '');
    alertBox.hidden = qty >= 6;
    var dt = dateIn.value ? dateIn.value.split('-').reverse().join('/') : '(a combinar)';
    var msg = 'Olá, Biscoitos Dopamina! Gostaria de fazer um pedido:\n' +
      '• Modelo: ' + sel.value + '\n' +
      '• Quantidade: ' + qty + ' unidades\n' +
      '• Data de levantamento: ' + dt + '\n' +
      '• Personalização: ' + (textIn.value.trim() || '(a definir)') + '\n' +
      (diffIn.checked ? '• Nomes diferentes em cada biscoito\n' : '') +
      '• Valor estimado: ' + fmt(total) + ' Kz';
    wa.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(msg);
    wa.setAttribute('aria-disabled', qty < 6 ? 'true' : 'false');
  }
  [sel, qtyIn, dateIn, textIn, diffIn].forEach(function (x) { x.addEventListener('input', update); x.addEventListener('change', update); });
  wa.addEventListener('click', function (e) {
    if ((parseInt(qtyIn.value, 10) || 0) < 6) { e.preventDefault(); alertBox.hidden = false; qtyIn.focus(); }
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
  update();
})();
