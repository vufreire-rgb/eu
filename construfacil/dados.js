// Funções compartilhadas: carregar e salvar produtos (planilha ou demonstração)
(function () {
  var C = window.CF_CONFIG || {};
  var BASE = (document.currentScript && document.currentScript.getAttribute('data-base')) || './';
  var KEY = 'cf_demo_v1';

  function demoState() {
    try { return JSON.parse(localStorage.getItem(KEY)) || { added: [], changes: {}, deleted: [] }; }
    catch (e) { return { added: [], changes: {}, deleted: [] }; }
  }
  function saveDemo(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { alert('A memória do celular está cheia. Apague alguns produtos de teste.'); } }

  function norm(p) {
    return {
      id: String(p.id), nome: String(p.nome || ''), preco: (p.preco === '' || p.preco === null || p.preco === undefined || isNaN(Number(p.preco))) ? null : Number(p.preco),
      unidade: p.unidade || 'unidade', cat: p.cat || 'Outros', oferta: p.oferta === true || p.oferta === 'TRUE' || p.oferta === 'sim',
      ativo: !(p.ativo === false || p.ativo === 'FALSE' || p.ativo === 'nao'), img: p.img || ''
    };
  }

  async function load() {
    if (C.apiUrl) {
      try {
        var r = await fetch(C.apiUrl + '?action=list&t=' + Date.now());
        var j = await r.json();
        if (j && j.produtos) return j.produtos.map(norm);
      } catch (e) { console.warn('Planilha indisponível, usando catálogo local', e); }
    }
    var base = await fetch(BASE + 'produtos.json?t=' + Date.now()).then(function (r) { return r.json(); });
    var s = demoState();
    var list = base.concat(s.added).filter(function (p) { return s.deleted.indexOf(p.id) < 0; })
      .map(function (p) { return Object.assign({}, p, s.changes[p.id] || {}); });
    return list.map(norm);
  }

  async function api(action, data) {
    if (C.apiUrl) {
      var r = await fetch(C.apiUrl, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(Object.assign({ action: action, pin: localStorage.getItem('cf_pin') || '' }, data)) });
      var j = await r.json();
      if (!j.ok) throw new Error(j.erro || 'Erro ao salvar');
      return j;
    }
    var s = demoState();
    if (action === 'add') {
      var p = Object.assign({ id: 'n' + Date.now(), ativo: true, oferta: false }, data.produto);
      if (data.imgData) p.img = data.imgData;
      s.added.unshift(p);
    } else if (action === 'update') {
      s.changes[data.id] = Object.assign(s.changes[data.id] || {}, data.campos);
      s.added.forEach(function (p) { if (p.id === data.id) Object.assign(p, data.campos); });
    } else if (action === 'delete') {
      s.deleted.push(data.id);
    }
    saveDemo(s);
    return { ok: true };
  }

  function money(n) { return n === null || n === undefined ? 'Consultar' : 'R$ ' + Number(n).toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }

  var ICONS = {
    'Básico da obra': '<path d="M4 20h16M6 20V10l6-4 6 4v10M10 20v-5h4v5"/>',
    'Hidráulica': '<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>',
    'Elétrica': '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
    'Tintas': '<path d="M4 4h12v6H4zM16 7h3v6h-9v3M10 16h2v5h-2z"/>',
    'Telhas e Forros': '<path d="M2 12 12 4l10 8M5 10v10h14V10"/>',
    'Ferramentas': '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.5-2.5z"/>',
    'Acabamento': '<path d="M4 4h16v16H4zM4 12h16M12 4v16"/>'
  };
  function icon(cat, size) {
    var s = size || 40;
    return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[cat] || ICONS['Acabamento']) + '</svg>';
  }
  var CATS = ['Básico da obra', 'Hidráulica', 'Elétrica', 'Tintas', 'Telhas e Forros', 'Ferramentas', 'Acabamento'];

  function esc(t) { return String(t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  window.CF = { config: C, load: load, api: api, money: money, icon: icon, cats: CATS, esc: esc, demo: !C.apiUrl };
})();
