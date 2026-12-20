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

  /* ---------- Formulário (até 3 modelos) ---------- */
  var MAX = 3, MIN = 6;
  var itemsBox = document.getElementById('items'), addBtn = document.getElementById('add-item'),
    countEl = document.getElementById('items-count'), dateIn = document.getElementById('f-data'),
    alertBox = document.getElementById('f-alert'), tVal = document.getElementById('t-val'),
    tSub = document.getElementById('t-sub'), wa = document.getElementById('wa'), toastEl = document.getElementById('toast');
  var items = [{ model: 'Plus 01', qty: 12, text: '', diff: false, pristine: true }];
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
    items.push({ model: code, qty: 12, text: '', diff: false });
    render(); return 'added';
  }
  function render() {
    itemsBox.innerHTML = '';
    items.forEach(function (it, i) {
      var id = 'it' + (++uid);
      var row = el('<div class="item">' +
        '<div class="item-top"><img class="item-thumb" alt="" src="' + thumbOf(it.model) + '">' +
        '<div class="field item-model"><label for="' + id + 'm">Modelo ' + (i + 1) + '</label><select id="' + id + 'm">' + optionsHTML + '</select></div>' +
        (items.length > 1 ? '<button type="button" class="item-del" aria-label="Remover modelo ' + (i + 1) + '"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M18 6 6 18M6 6l12 12"/></svg></button>' : '') +
        '</div>' +
        '<div class="item-row"><div class="field item-qty"><label for="' + id + 'q">Quantidade</label><input id="' + id + 'q" type="number" min="6" step="1" inputmode="numeric"></div>' +
        '<div class="field item-text"><label for="' + id + 't">Personalização</label><input id="' + id + 't" type="text" placeholder="Ex.: B &amp; D 16.07"></div></div>' +
        '<label class="check"><input type="checkbox"> Nomes diferentes em cada biscoito</label>' +
        '<div class="item-sub"></div></div>');
      var sel = row.querySelector('select'), q = row.querySelector('input[type=number]'), t = row.querySelector('input[type=text]'), c = row.querySelector('input[type=checkbox]');
      sel.value = it.model; q.value = it.qty; t.value = it.text; c.checked = it.diff;
      sel.addEventListener('change', function () {
        var dup = items.some(function (o, j) { return j !== i && o.model === sel.value; });
        if (dup) { toast(sel.value + ' já está no pedido.'); sel.value = it.model; return; }
        it.model = sel.value; it.pristine = false; row.querySelector('.item-thumb').src = thumbOf(it.model); update();
      });
      q.addEventListener('input', function () { it.qty = q.value; update(); });
      t.addEventListener('input', function () { it.text = t.value; it.pristine = false; update(); });
      c.addEventListener('change', function () { it.diff = c.checked; update(); });
      var del = row.querySelector('.item-del');
      if (del) del.addEventListener('click', function () { items.splice(i, 1); render(); addBtn.focus(); });
      itemsBox.appendChild(row);
    });
    countEl.textContent = items.length + ' de ' + MAX;
    addBtn.hidden = items.length >= MAX;
    update();
  }
  addBtn.addEventListener('click', function () {
    if (items.length >= MAX) return;
    var used = items.map(function (o) { return o.model; });
    var all = []; KEYS.forEach(function (k) { DATA[k].nums.forEach(function (n) { all.push(DATA[k].name + ' ' + n); }); });
    var free = all.filter(function (m) { return used.indexOf(m) < 0; })[0];
    items.forEach(function (o) { o.pristine = false; });
    items.push({ model: free, qty: 12, text: '', diff: false });
    render();
    var sels = itemsBox.querySelectorAll('select'); sels[sels.length - 1].focus();
  });
  var today = new Date(); dateIn.min = today.toISOString().slice(0, 10);
  dateIn.addEventListener('input', update); dateIn.addEventListener('change', update);

  function update() {
    var total = 0, low = false, lines = [], subs = itemsBox.querySelectorAll('.item-sub');
    items.forEach(function (it, i) {
      var price = DATA[lineOf(it.model)].price, qty = Math.max(0, parseInt(it.qty, 10) || 0);
      var fee = it.diff && qty > 20 ? 200 * qty : 0, sub = qty * price + fee;
      if (qty < MIN) low = true;
      total += sub;
      if (subs[i]) subs[i].textContent = qty + ' × ' + fmt(price) + ' Kz' + (fee ? ' + ' + fmt(fee) + ' Kz (nomes diferentes)' : '') + ' = ' + fmt(sub) + ' Kz';
      lines.push((items.length > 1 ? (i + 1) + ') ' : '') + it.model + ' — ' + qty + ' unidades' +
        '\n   Personalização: ' + (it.text.trim() || '(a definir)') +
        (it.diff ? '\n   Nomes diferentes em cada biscoito' : '') +
        '\n   Subtotal: ' + fmt(sub) + ' Kz');
    });
    tVal.textContent = fmt(total);
    tSub.textContent = items.length === 1 ? (subs[0] ? subs[0].textContent.split(' = ')[0] : '') : items.length + ' modelos';
    alertBox.hidden = !low;
    var dt = dateIn.value ? dateIn.value.split('-').reverse().join('/') : '(a combinar)';
    var msg = 'Olá, Biscoitos Dopamina! Gostaria de fazer um pedido:\n\n' + lines.join('\n\n') +
      '\n\nData de levantamento: ' + dt + '\nValor estimado: ' + fmt(total) + ' Kz';
    wa.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(msg);
    wa.setAttribute('aria-disabled', low ? 'true' : 'false');
  }
  wa.addEventListener('click', function (e) {
    if (!alertBox.hidden) { e.preventDefault(); var bad = itemsBox.querySelector('input[type=number]'); alertBox.scrollIntoView({ block: 'center' }); }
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
