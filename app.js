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
  /* Pacotes simples (não personalizados) — editar aqui preços, sabores e fotos */
  var PACKS = [
    { id: 'simples', name: 'Dopamina Simples', size: '10 bolachas', flavors: [
      { f: 'Baunilha', price: 1500, img: 'img/sabor-baunilha.jpg' },
      { f: 'Limão', price: 1500, img: 'img/sabor-limao.jpg' },
      { f: 'Canela', price: 1500, img: 'img/sabor-canela.jpg' },
      { f: 'Morango', price: 1500, img: 'img/sabor-morango.jpg' },
      { f: 'Ginguba', price: 1500, img: 'img/sabor-ginguba.jpg' },
      { f: 'Coco', price: 1500, img: 'img/sabor-coco.jpg' },
      { f: 'Gengibre', price: 1500, img: 'img/sabor-gengibre.jpg' },
      { f: 'Laranja', price: 1500, img: 'img/sabor-laranja.jpg' },
      { f: 'Chocolate', price: 1500, img: 'img/sabor-chocolate.jpg' }
    ] },
    { id: 'maxi', name: 'Dopamina Máxi', size: '16 bolachas', flavors: [
      { f: 'Mistura de 4 sabores', price: 2000, img: 'img/sabor-mistura.jpg', mix: 4 }
    ] }
  ];
  var MIX_FLAVORS = PACKS[0].flavors.map(function (x) { return x.f; }); // os 4 sabores da mistura escolhem-se daqui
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
  /* ---------- Segurança: limpar tudo o que o cliente escreve ---------- */
  // Remove caracteres de controlo, marcação HTML, ligações e símbolos usados em ataques,
  // junta espaços e corta no tamanho máximo. Nada do que o cliente escreve entra no HTML.
  function clean(s, max, extra) {
    s = String(s == null ? '' : s).normalize('NFC');
    s = s.replace(/[\u0000-\u001F\u007F-\u009F\u200B-\u200F\u2028-\u202E\u2060-\u206F\uFEFF]/g, ' ');
    s = s.replace(/<(script|style|iframe|object)[^>]*>[\s\S]*?(<\/\1>|$)/gi, ' ').replace(/<[^>]*>?/g, ' ').replace(/(javascript|data|vbscript)\s*:\S*/gi, '');
    s = s.replace(/(https?:\/\/|www\.)\S*/gi, '').replace(/\b[\w-]+\.(com|net|org|ao|io|pt|br|xyz|info|link|ly|me|co)\b\S*/gi, '');
    s = s.replace(extra || /[<>{}\[\]\\`$|^~*_#=%;]/g, '');
    s = s.replace(/\s+/g, ' ').trim();
    return s.slice(0, max);
  }
  var NAME_RE = /[^A-Za-zÀ-ÖØ-öø-ÿ' .-]/g;          // nome: só letras, espaço, apóstrofo, ponto e hífen
  var TEXT_RE = /[^A-Za-zÀ-ÖØ-öø-ÿ0-9 &.,'\/:!?()+-]/g; // personalização
  var COLOR_RE = /[^A-Za-zÀ-ÖØ-öø-ÿ ,/-]/g;          // cor
  function cleanPhone(s) {
    var d = String(s || '').replace(/\D/g, '');
    if (d.indexOf('00244') === 0) d = d.slice(5); else if (d.indexOf('244') === 0 && d.length === 12) d = d.slice(3);
    return d.slice(0, 9);
  }
  function phoneOk(d) { return /^9\d{8}$/.test(d); }
  function fmtPhone(d) { return '+244 ' + d.slice(0, 3) + ' ' + d.slice(3, 6) + ' ' + d.slice(6); }
  function namesOf(s) { return String(s || '').split(/[,;\n]+/).map(function (x) { return clean(x, 30, NAME_RE); }).filter(function (x) { return x.length > 0; }).slice(0, 60); }
  function clampInt(v, lo, hi) { var n = parseInt(v, 10); if (isNaN(n)) n = 0; return Math.max(lo, Math.min(hi, n)); }
  // Impede que a página seja aberta dentro de outro site (clickjacking)
  if (window.top !== window.self) { try { window.top.location = window.self.location.href; } catch (e) { document.documentElement.style.display = 'none'; } }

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

  /* ---------- Álbum Noivas ---------- */
  var album = document.getElementById('album');
  NOIVAS.forEach(function (n) {
    album.appendChild(n.src
      ? el('<figure class="al-item"><img src="' + n.src + '" alt="Biscoito de casamento: ' + n.label + '" loading="lazy"><figcaption>' + n.label + '</figcaption></figure>')
      : el('<div class="al-item al-empty" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21.2l7.8-7.7 1-1.1a5.5 5.5 0 0 0 0-7.8z"/></svg><span>Em breve</span></div>'));
  });
  document.getElementById('noivas-wa').href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent('Olá, Biscoitos Dopamina! Gostaria de um orçamento para biscoitos de casamento.');

  /* ---------- Pacotes simples: um só sabor ---------- */
  var pack = null; // { key, name, size, flavor, price, img, qty }
  var packsBox = document.getElementById('packs'), pick = document.getElementById('pack-pick');
  var radios = [];
  PACKS.forEach(function (g) {
    var grp = el('<div class="pk-group"><div class="pk-head"><h3>' + g.name + '</h3><span class="pack-size">' + g.size + '</span></div><div class="pk-grid"></div></div>');
    g.flavors.forEach(function (fl) {
      var key = g.id + ':' + fl.f;
      var card = el('<label class="flv">' +
        '<input type="radio" name="sabor" value="' + key + '">' +
        (fl.img ? '<img src="' + fl.img + '" alt="" loading="lazy">' : '<span class="flv-noimg" aria-hidden="true">' + fl.f.charAt(0) + '</span>') +
        '<span class="flv-name">' + fl.f + '</span><span class="flv-price">' + fmt(fl.price) + ' Kz</span></label>');
      var r = card.querySelector('input');
      r.addEventListener('change', function () {
        if (r.checked) choosePack({ key: key, name: g.name, size: g.size, flavor: fl.f, price: fl.price, img: fl.img, mix: fl.mix || 0, qty: pack ? pack.qty : 1 });
      });
      radios.push(r);
      grp.querySelector('.pk-grid').appendChild(card);
    });
    packsBox.appendChild(grp);
  });
  function choosePack(p) {
    pack = p;
    radios.forEach(function (r) { r.checked = !!pack && r.value === pack.key; r.closest('.flv').classList.toggle('on', r.checked); });
    pick.hidden = !pack;
    mixBox.hidden = !(pack && pack.mix);
    if (pack) {
      document.getElementById('pp-img').src = pack.img || 'img/logo.png';
      document.getElementById('pp-name').textContent = pack.name + ' · ' + pack.flavor;
      document.getElementById('pp-qty').textContent = pack.qty;
      document.getElementById('pp-price').textContent = pack.size + ' · ' + fmt(pack.price) + ' Kz cada · ' + fmt(pack.price * pack.qty) + ' Kz';
    }
    update();
  }
  /* Mistura: 4 sabores diferentes ou escolha da casa */
  var mixBox = document.getElementById('mix'), mixChips = document.getElementById('mix-chips'), mixHint = document.getElementById('mix-hint');
  var mix = { mode: 'escolher', picks: [] };
  MIX_FLAVORS.forEach(function (f) {
    var chip = el('<label class="chip"><input type="checkbox" value="' + f + '"><span>' + f + '</span></label>');
    var cb = chip.querySelector('input');
    cb.addEventListener('change', function () {
      if (cb.checked) {
        if (mix.picks.length >= 4) { cb.checked = false; toast('A mistura leva 4 sabores. Retire um para escolher ' + f + '.'); return; }
        mix.picks.push(f);
      } else mix.picks = mix.picks.filter(function (x) { return x !== f; });
      chip.classList.toggle('on', cb.checked);
      renderMix();
    });
    mixChips.appendChild(chip);
  });
  Array.prototype.forEach.call(document.querySelectorAll('input[name=mixmode]'), function (r) {
    r.addEventListener('change', function () { if (r.checked) { mix.mode = r.value === 'casa' ? 'casa' : 'escolher'; renderMix(); } });
  });
  function renderMix() {
    var casa = mix.mode === 'casa';
    document.getElementById('mix-pick').hidden = casa;
    document.getElementById('mix-casa').hidden = !casa;
    mixHint.textContent = mix.picks.length === 4 ? 'Sabores escolhidos: ' + mix.picks.join(', ') + '.' : 'Escolha 4 sabores diferentes (' + mix.picks.length + ' de 4).';
    mixHint.classList.toggle('ok', mix.picks.length === 4);
    update();
  }
  function mixText() { return mix.mode === 'casa' ? 'escolha da casa' : (mix.picks.length === 4 ? mix.picks.join(', ') : ''); }

  document.getElementById('pp-minus').addEventListener('click', function () { if (pack && pack.qty > 1) { pack.qty--; choosePack(pack); } });
  document.getElementById('pp-plus').addEventListener('click', function () { if (pack && pack.qty < 50) { pack.qty++; choosePack(pack); } });
  document.getElementById('pp-del').addEventListener('click', function () { choosePack(null); radios[0].focus(); });

  /* ---------- Formulário ---------- */
  var MAX = 3, MIN = 6;
  var itemsBox = document.getElementById('items'), addBtn = document.getElementById('add-item'),
    countEl = document.getElementById('items-count'), dateIn = document.getElementById('f-data'), nameIn = document.getElementById('f-nome'), telIn = document.getElementById('f-tel'),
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
  var VALID = {}; KEYS.forEach(function (k) { DATA[k].nums.forEach(function (n) { VALID[DATA[k].name + ' ' + n] = 1; }); });
  function lineOf(model) { return KEYS.filter(function (k) { return model.indexOf(DATA[k].name + ' ') === 0; })[0] || 'plus'; }
  function thumbOf(model) { var k = lineOf(model); return img(k, model.split(' ')[1]); }
  function toast(msg) {
    toastEl.textContent = msg; toastEl.hidden = false;
    clearTimeout(toast.t); toast.t = setTimeout(function () { toastEl.hidden = true; }, 2800);
  }
  function addOrFocus(code) {
    if (!VALID[code]) return 'exists';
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
        '<div class="item-row"><div class="field item-qty"><label for="' + id + 'q">Quantidade</label><input id="' + id + 'q" type="number" min="6" max="500" step="1" inputmode="numeric"></div>' +
        '<div class="field item-text"><label for="' + id + 't">Personalização</label><input id="' + id + 't" type="text" maxlength="40" placeholder="Ex.: B &amp; D 16.07"></div></div>' +
        '<div class="field"><label for="' + id + 'c">Cor pretendida</label><input id="' + id + 'c" type="text" list="cores" maxlength="40" placeholder="Escolha ou escreva (ex.: rosa e dourado)"></div>' +
        '<label class="check"><input type="checkbox"> Nomes diferentes em cada biscoito</label>' +
        '<div class="field item-names" hidden><label for="' + id + 'n">Nomes (separados por vírgula)</label><textarea id="' + id + 'n" rows="2" maxlength="400" placeholder="Ex.: Ana, Bruno, Carla, Dário"></textarea><span class="names-count"></span></div>' +
        '<div class="item-sub"></div></div>');
      var sel = row.querySelector('select'), q = row.querySelector('input[type=number]'), t = row.querySelector('#' + id + 't'),
        cIn = row.querySelector('#' + id + 'c'), c = row.querySelector('input[type=checkbox]');
      var nIn = row.querySelector('#' + id + 'n'), nBox = row.querySelector('.item-names'), nCount = row.querySelector('.names-count');
      sel.value = it.model; q.value = it.qty; t.value = it.text; cIn.value = it.color; c.checked = it.diff; nIn.value = it.names || ''; nBox.hidden = !it.diff;
      function countNames() { var n = namesOf(it.names).length; nCount.textContent = n ? n + (n === 1 ? ' nome' : ' nomes') : ''; }
      countNames();
      nIn.addEventListener('input', function () { it.names = nIn.value; countNames(); update(); });
      nIn.addEventListener('blur', function () { nIn.value = it.names = namesOf(nIn.value).join(', '); countNames(); update(); });
      sel.addEventListener('change', function () {
        if (!VALID[sel.value]) { sel.value = it.model; return; }
        var dup = items.some(function (o, j) { return j !== i && o.model === sel.value; });
        if (dup) { toast(sel.value + ' já está no pedido.'); sel.value = it.model; return; }
        it.model = sel.value; it.pristine = false; row.querySelector('.item-thumb').src = thumbOf(it.model); update();
      });
      q.addEventListener('input', function () { it.qty = q.value; update(); });
      t.addEventListener('input', function () { it.text = t.value; it.pristine = false; update(); });
      cIn.addEventListener('input', function () { it.color = cIn.value; it.pristine = false; update(); });
      c.addEventListener('change', function () { it.diff = c.checked; nBox.hidden = !c.checked; if (c.checked) nIn.focus(); update(); });
      t.addEventListener('blur', function () { t.value = it.text = clean(t.value, 40, TEXT_RE); update(); });
      cIn.addEventListener('blur', function () { cIn.value = it.color = clean(cIn.value, 40, COLOR_RE); update(); });
      q.addEventListener('blur', function () { if (q.value !== '') { q.value = it.qty = clampInt(q.value, 1, 500); update(); } });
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
  [dateIn, nameIn, telIn].forEach(function (x) { x.addEventListener('input', update); x.addEventListener('change', update); });
  nameIn.addEventListener('blur', function () { nameIn.value = clean(nameIn.value, 60, NAME_RE); update(); });
  telIn.addEventListener('blur', function () { var d = cleanPhone(telIn.value); telIn.value = phoneOk(d) ? fmtPhone(d) : telIn.value.replace(/[^\d +]/g, '').slice(0, 17); update(); });

  function problem() {
    if (!items.length && !pack) return 'Escolha pelo menos um modelo personalizado ou um pacote simples.';
    if (pack && pack.mix && !mixText()) return 'Escolha os 4 sabores da Mistura (ou «Escolha da casa»).';
    if (items.some(function (it) { return clampInt(it.qty, 0, 500) < MIN; })) return 'Cada modelo personalizado precisa de pelo menos 6 unidades (máximo 500).';
    if (clean(nameIn.value, 60, NAME_RE).length < 2) return 'Escreva o seu nome para identificarmos o pedido.';
    if (!phoneOk(cleanPhone(telIn.value))) return 'Escreva um número de telefone angolano válido (9 dígitos, começa por 9).';
    return '';
  }
  function update() {
    if (!itemsBox) return;
    var total = 0, lines = [], subs = itemsBox.querySelectorAll('.item-sub');
    items.forEach(function (it, i) {
      var price = DATA[lineOf(it.model)].price, qty = clampInt(it.qty, 0, 500);
      var extra = it.diff && qty > 20 ? qty - 20 : 0, fee = 200 * extra, sub = qty * price + fee;
      total += sub;
      if (subs[i]) subs[i].textContent = qty + ' × ' + fmt(price) + ' Kz' + (fee ? ' + ' + extra + ' × 200 Kz (nomes diferentes, acima de 20)' : '') + ' = ' + fmt(sub) + ' Kz';
      var txt = clean(it.text, 40, TEXT_RE), cor = clean(it.color, 40, COLOR_RE);
      lines.push((items.length > 1 ? (i + 1) + ') ' : '• ') + it.model + ' — ' + qty + ' unidades' +
        '\n   Personalização: ' + (txt || '(a definir)') +
        '\n   Cor: ' + (cor || '(a definir)') +
        (it.diff ? '\n   Nomes diferentes: ' + (namesOf(it.names).join(', ') || '(lista a enviar)') + (fee ? '\n   Taxa nomes diferentes: ' + extra + ' × 200 Kz = ' + fmt(fee) + ' Kz' : '') : '') +
        '\n   Subtotal: ' + fmt(sub) + ' Kz');
    });
    var packLine = '';
    if (pack) {
      var ps = pack.price * pack.qty; total += ps;
      packLine = '• ' + pack.name + ' (' + pack.size + ') · ' + (pack.mix ? 'Mistura de 4 sabores: ' + (mixText() || '(por escolher)') : 'Sabor: ' + pack.flavor) + ' × ' + pack.qty + ' = ' + fmt(ps) + ' Kz';
      packsSum.innerHTML = '';
      var head = el('<div class="ps-head"><b>Pacote simples</b><a href="#pacotes">Alterar</a></div>');
      var line = document.createElement('div'); line.className = 'ps-line';
      line.textContent = pack.name + ' · ' + (pack.mix ? 'Mistura (' + (mixText() || '4 sabores por escolher') + ')' : pack.flavor) + ' × ' + pack.qty + ' = ' + fmt(ps) + ' Kz';
      packsSum.appendChild(head); packsSum.appendChild(line);
    } else {
      packsSum.innerHTML = '<div class="ps-empty">Quer juntar um pacote simples? <a href="#pacotes">Ver pacotes</a></div>';
    }
    tVal.textContent = fmt(total);
    var parts = [];
    if (items.length) parts.push(items.length + (items.length === 1 ? ' modelo personalizado' : ' modelos personalizados'));
    if (pack) parts.push(pack.qty + (pack.qty === 1 ? ' pacote simples' : ' pacotes simples'));
    tSub.textContent = parts.join(' + ');
    var pr = problem(); alertBox.textContent = pr; alertBox.hidden = !pr || !update.shown;
    var dt = /^\d{4}-\d{2}-\d{2}$/.test(dateIn.value) ? dateIn.value.split('-').reverse().join('/') : '(a combinar)';
    var nm = clean(nameIn.value, 60, NAME_RE), tel = cleanPhone(telIn.value);
    var msg = 'Olá, Biscoitos Dopamina! Gostaria de fazer um pedido.' +
      '\n\nNome: ' + (nm || '(por indicar)') +
      '\nTelefone: ' + (phoneOk(tel) ? fmtPhone(tel) : '(por indicar)') +
      (lines.length ? '\n\nBISCOITOS PERSONALIZADOS\n' + lines.join('\n\n') : '') +
      (packLine ? '\n\nPACOTE SIMPLES\n' + packLine : '') +
      '\n\nLevantamento: Zango 1, Icolo e Bengo' +
      '\nData de levantamento: ' + dt + '\nValor estimado: ' + fmt(total) + ' Kz';
    wa.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(msg.slice(0, 1800));
    wa.setAttribute('aria-disabled', pr ? 'true' : 'false');
  }
  wa.addEventListener('click', function (e) {
    var pr = problem();
    if (pr) {
      e.preventDefault(); update.shown = true; update();
      alertBox.scrollIntoView({ block: 'center', behavior: 'smooth' });
      var tgt = pr.indexOf('nome') > -1 ? nameIn : pr.indexOf('telefone') > -1 ? telIn : null;
      if (tgt) setTimeout(function () { tgt.focus({ preventScroll: true }); }, 350);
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
