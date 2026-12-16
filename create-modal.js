// Модалка «Новая кампания» — перенесена из артефакта «Модалка создания кампании».
// Открывается по любой кнопке «Создать кампанию». Чистый JS, без зависимостей.
(function () {
  const P = '#9C45FD';
  const TOOLS = {
    promo: { name: 'Продвижение товаров', title: 'Добавьте товары', sub: 'В поиске и рекомендациях', desc: '1 товар = 1 кампания: у каждого товара своя ставка и статистика.' },
    media: { name: 'Медиа', title: 'Выберите тип рекламы', sub: 'Баннеры и брендовые полки', desc: 'Медийное размещение бренда в приложении и на сайте Wildberries.' },
    infl: { name: 'Инфлюенс', title: 'Реклама у блогеров', sub: 'Интеграции с блогерами', desc: 'Интеграции ваших товаров у блогеров с переходом на Wildberries.' },
    out: { name: 'Наружная реклама', title: 'Где хотите разместить рекламу?', sub: 'Экраны и билборды в городе', desc: 'Выберите тип площадок — дальше подберём адреса и форматы.' }
  };
  const ICT = {
    promo: '<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
    media: '<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="9.5" r="1.8"/><path d="M21 15l-5-5-9 10"/>',
    infl: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.4 3.4-5.5 6.5-5.5s5.7 2.1 6.5 5.5"/><path d="M18 3.5l.9 1.9 2.1.3-1.5 1.5.4 2.1-1.9-1-1.9 1 .4-2.1-1.5-1.5 2.1-.3z"/>',
    out: '<rect x="3" y="4" width="18" height="11" rx="2"/><path d="M8 15v5M16 15v5M6 20h12"/>'
  };
  const ICC = {
    ctx: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 10h10M7 14h5"/><path d="M15 14h2"/>',
    shelf: '<path d="M3 6h18M3 18h18"/><rect x="5" y="9" width="4" height="9" rx="1"/><rect x="10" y="11" width="4" height="7" rx="1"/><rect x="15" y="8" width="4" height="10" rx="1"/>',
    banner: ICT.media,
    video: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10 9.5v5l4.5-2.5z"/>',
    pvz: '<path d="M3 10l2-6h14l2 6"/><path d="M4 10v10h16V10"/><path d="M9 20v-5h6v5"/>',
    prod: '<rect x="5" y="8" width="14" height="13" rx="2"/><path d="M9 8V7a3 3 0 0 1 6 0v1"/>',
    push: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/>',
    wb: '<rect x="3" y="4" width="18" height="11" rx="2"/><path d="M12 15v4M8 21h8"/>',
    tr: '<path d="M8 3.1V7a4 4 0 0 0 8 0V3.1"/><path d="M9 19c-2.8 0-5-2.2-5-5v-4a8 8 0 0 1 16 0v4c0 2.8-2.2 5-5 5Z"/><path d="m8 19-2 3M16 19l2 3"/>'
  };
  const MT = [['ctx', 'Контекстный баннер', 'Продвижение в приложении с оплатой за показы'], ['shelf', 'Брендовая полка', 'Отдельный блок в поисковой выдаче для товаров вашего бренда'], ['banner', 'Баннер', 'Продвижение в приложении и на сайте с оплатой за показы', ['Слайдер на «Главной»', 'Профиль', 'Заказы', 'Тизеры']], ['video', 'Видео', 'Короткий ролик с оплатой за показы вместо обычного баннера'], ['pvz', 'Реклама в ПВЗ', 'Узнаваемость бренда на экранах в пунктах выдачи'], ['prod', 'Товарный баннер', 'Продвижение в приложении и на сайте'], ['push', 'Пуш-уведомления', 'Уведомления пользователям приложения с оплатой по дням']];
  const OT = [['wb', 'Наружная реклама и ПВЗ Wildberries', 'Экраны и билборды в городах, экраны в пунктах выдачи'], ['tr', 'Аэропорты, вокзалы, метро', 'Экраны и конструкции в транспортных узлах']];
  const CATS = [
    { id: 'frames', name: 'Фоторамки', items: [['f1', 'Фоторамка 10×15, дерево', '184 502 117', '590 ₽'], ['f2', 'Фоторамка 21×30, чёрная', '184 502 230', '890 ₽', true], ['f3', 'Коллаж на 6 фото, белый', '201 118 044', '1 290 ₽'], ['f4', 'Фоторамка 30×40, дуб', '201 118 391', '1 490 ₽'], ['f5', 'Мультирамка на 3 фото', '215 774 902', '990 ₽']] },
    { id: 'posters', name: 'Постеры', items: [['p1', 'Постер «Горы», 30×40', '199 004 118', '690 ₽'], ['p2', 'Набор постеров ботаника, 3 шт.', '199 004 572', '1 190 ₽']] },
    { id: 'albums', name: 'Фотоальбомы', items: [['a1', 'Фотоальбом на 200 фото', '177 300 615', '1 590 ₽'], ['a2', 'Альбом для скрапбукинга', '177 300 977', '1 090 ₽']] }
  ];
  const ALL = {};
  CATS.forEach(c => c.items.forEach(i => { ALL[i[0]] = { id: i[0], name: i[1], art: i[2], price: i[3], busy: !!i[4] }; }));

  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const svg = (p, w) => '<svg width="' + (w || 20) + '" height="' + (w || 20) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>';
  const pl = (k, a, b, c) => { const m10 = k % 10, m100 = k % 100; return k + ' ' + (m10 === 1 && m100 !== 11 ? a : m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14) ? b : c); };

  const init = () => ({ tool: 'promo', mode: 'pick', cat: 'frames', open: false, query: '', sel: ['f1', 'f3'], model: 'cpc', zones: { s: true, r: true }, mtype: null, otype: null });
  let S = init(), root = null, lastFocus = null;

  function view() {
    const t0 = TOOLS[S.tool], isPromo = S.tool === 'promo', isMedia = S.tool === 'media', isOut = S.tool === 'out', isInfl = S.tool === 'infl';
    const cat = CATS.find(c => c.id === S.cat) || CATS[0];
    const q = S.query.trim().toLowerCase();
    const list = cat.items.map(i => ALL[i[0]]).filter(i => !q || i.name.toLowerCase().includes(q) || i.art.replace(/ /g, '').includes(q.replace(/ /g, '')));
    const free = list.filter(i => !i.busy).map(i => i.id);
    const allOn = free.length > 0 && free.every(id => S.sel.includes(id));
    const n = S.sel.length, noZones = !S.zones.s && !S.zones.r;
    const mSel = MT.find(m => m[0] === S.mtype), oSel = OT.find(o => o[0] === S.otype);
    const notReady = (isPromo && (n === 0 || noZones)) || (isMedia && !S.mtype) || (isOut && !S.otype);
    const ctaLabel = isInfl ? 'Создать бриф' : isMedia || isOut ? 'Начать' : 'Продолжить';
    const foot = isPromo ? (n === 0 ? 'Добавьте хотя бы один товар' : 'Будет создано ' + pl(n, 'кампания', 'кампании', 'кампаний')) : isMedia ? (mSel ? 'Выбрано: ' + mSel[1] : 'Выберите тип рекламы') : isOut ? (oSel ? 'Выбрано: ' + oSel[1] : 'Выберите, где разместить рекламу') : '';

    const tools = Object.keys(TOOLS).map(id => {
      const t = TOOLS[id], on = S.tool === id;
      return '<button type="button" class="ccm-tool' + (on ? ' on' : '') + '" data-a="tool" data-k="' + id + '" aria-pressed="' + on + '"><span class="ccm-tic">' + svg(ICT[id]) + '</span><span class="ccm-col"><span class="ccm-tn">' + t.name + '</span><span class="ccm-ts">' + t.sub + '</span></span></button>';
    }).join('');

    let body = '';
    if (isPromo) {
      const modes = [['pick', 'Выбрать'], ['upload', 'Загрузить']].map(([k, nm]) => '<button type="button" class="ccm-segb' + (S.mode === k ? ' on' : '') + '" data-a="mode" data-k="' + k + '" aria-pressed="' + (S.mode === k) + '">' + nm + '</button>').join('');
      let prod = '';
      if (S.mode === 'pick') {
        const chips = S.sel.map(id => '<span class="ccm-chip"><span>' + esc(ALL[id].name) + '</span><button type="button" data-a="unsel" data-k="' + id + '" aria-label="Убрать ' + esc(ALL[id].name) + '">' + svg('<path d="M6 6l12 12M18 6L6 18"/>', 12) + '</button></span>').join('');
        const items = list.map(it => {
          const on = S.sel.includes(it.id);
          return '<button type="button" role="option" class="ccm-opt' + (on ? ' on' : '') + (it.busy ? ' busy' : '') + '" aria-selected="' + on + '" aria-disabled="' + it.busy + '" data-a="item" data-k="' + it.id + '"><span class="ccm-box">' + (on ? '<svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 8.2l3 3 6-6.4"/></svg>' : '') + '</span><span class="ccm-thumb">' + svg('<rect x="4" y="3" width="16" height="18" rx="2"/><rect x="7.5" y="6.5" width="9" height="11" rx="1"/>', 18) + '</span><span class="ccm-col ccm-grow"><span class="ccm-on1">' + esc(it.name) + '</span><span class="ccm-sub">Арт. ' + it.art + ' · ' + it.price + '</span></span>' + (it.busy ? '<span class="ccm-busy">Уже продвигается</span>' : '') + '</button>';
        }).join('');
        prod = '<div class="ccm-field"><label for="ccm-cat" class="ccm-lbl">Предмет</label><div class="ccm-inp ccm-sel"><select id="ccm-cat" data-a="cat">' + CATS.map(c => '<option value="' + c.id + '"' + (c.id === S.cat ? ' selected' : '') + '>' + c.name + '</option>').join('') + '</select>' + svg('<path d="M6 9l6 6 6-6"/>') + '</div></div>' +
          '<div class="ccm-field ccm-rel"><div class="ccm-lrow"><label for="ccm-prod" class="ccm-lbl">Товары</label><span class="ccm-hint">' + (n ? pl(n, 'товар', 'товара', 'товаров') + ' → ' + pl(n, 'кампания', 'кампании', 'кампаний') : 'Можно выбрать несколько') + '</span></div>' +
          '<div class="ccm-combo' + (S.open ? ' open' : '') + '">' + chips + '<input id="ccm-prod" type="text" autocomplete="off" data-a="query" value="' + esc(S.query) + '" placeholder="' + (n ? 'Добавить ещё' : 'Название или артикул') + '"><button type="button" class="ccm-chev" data-a="toggle" aria-label="Список товаров" aria-expanded="' + S.open + '" style="transform:rotate(' + (S.open ? 180 : 0) + 'deg)">' + svg('<path d="M6 9l6 6 6-6"/>') + '</button></div>' +
          (S.open ? '<div class="ccm-list" role="listbox" aria-multiselectable="true" aria-label="Товары"><button type="button" class="ccm-all" data-a="all">' + (allOn ? 'Снять выбор' : 'Выбрать все доступные (' + free.length + ')') + '</button>' + items + (list.length ? '' : '<div class="ccm-none">Ничего не нашли. Проверьте название или артикул.</div>') + '</div>' : '') + '</div>';
      } else {
        prod = '<button type="button" class="ccm-drop"><span class="ccm-dropic">' + svg('<path d="M12 16V4M7 9l5-5 5 5M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/>', 22) + '</span><span class="ccm-dt">Перетащите файл или выберите на компьютере</span><span class="ccm-sub2">XLSX или CSV со списком артикулов, до 1 000 строк</span></button><a href="#top" class="ccm-link" data-a="noop">Скачать шаблон</a>';
      }
      const models = [['cpc', 'Оплата за клики (CPC)', 'Вы платите за 1 клик', 'Аукцион второй цены'], ['cpm', 'Оплата за показы (CPM)', 'Вы платите за 1 000 показов', '']].map(([k, nm, sub, badge]) => {
        const on = S.model === k;
        return '<button type="button" role="radio" class="ccm-model' + (on ? ' on' : '') + '" aria-checked="' + on + '" data-a="model" data-k="' + k + '">' + (badge ? '<span class="ccm-badge" title="Вы платите не свою ставку, а ставку следующего участника + 1 ₽">' + badge + '</span>' : '') + '<span class="ccm-dot"><i></i></span><span class="ccm-col"><span class="ccm-mn">' + nm + '</span><span class="ccm-ms">' + sub + '</span></span></button>';
      }).join('');
      const zones = [['s', 'Поиск'], ['r', 'Рекомендации']].map(([k, nm], i) => {
        const on = !!S.zones[k], other = !!S.zones[k === 's' ? 'r' : 's'], lock = on && !other;
        return '<div class="ccm-zrow' + (on ? '' : ' off') + (i ? ' b' : '') + '"><button type="button" role="switch" class="ccm-sw' + (on ? ' on' : '') + (lock ? ' lock' : '') + '" aria-checked="' + on + '" aria-disabled="' + lock + '" aria-label="' + nm + ': показы" title="' + (lock ? 'Нужна хотя бы одна зона. Чтобы выключить ' + nm + ', сначала включите ' + (k === 's' ? 'Рекомендации' : 'Поиск') : '') + '" data-a="zone" data-k="' + k + '"><span></span></button><span class="ccm-zn">' + nm + '</span></div>';
      }).join('');
      // модель оплаты и зоны показа на этом шаге не выбираются: по умолчанию CPC, поиск и рекомендации — меняются в кампании после создания
      void models; void zones;
      const bonus = S.growth === 'bonus' ? '<label class="ccm-growth-bonus"><input type="checkbox" data-a="bonus"' + (S.useBonus ? ' checked' : '') + '><span><strong>Использовать бонусы</strong><small>Доступно 3 000 бонусов · демо-данные</small></span></label>' : '';
      body = bonus + '<div class="ccm-blk"><div class="ccm-hrow"><h4 class="ccm-h4">Товары</h4><div class="ccm-seg">' + modes + '</div></div>' + prod + '</div>';
    } else if (isMedia || isOut) {
      const src = isMedia ? MT : OT, cur = isMedia ? S.mtype : S.otype;
      body = '<div role="radiogroup" aria-label="' + t0.title + '" class="ccm-grid2">' + src.map(([k, nm, d, tags]) => {
        const on = cur === k;
        return '<div class="ccm-card' + (on ? ' on' : '') + '"><button type="button" role="radio" aria-checked="' + on + '" data-a="' + (isMedia ? 'mtype' : 'otype') + '" data-k="' + k + '"><span class="ccm-cic">' + svg(ICC[k], 22) + '</span><span class="ccm-col ccm-grow"><span class="ccm-cn">' + nm + '</span><span class="ccm-cd">' + d + '</span></span><span class="ccm-dot"><i></i></span></button>' + (tags ? '<div class="ccm-tags">' + tags.map(t => '<span>' + t + '</span>').join('') + '</div>' : '') + '<a href="#top" class="ccm-more" data-a="noop">Узнать больше</a></div>';
      }).join('') + '</div>';
    } else if (isInfl) {
      body = '<div class="ccm-infl"><span class="ccm-ibig">' + svg(ICT.infl, 34) + '</span><div class="ccm-col" style="gap:8px;max-width:440px"><h4 class="ccm-ih">Создайте бриф для поиска блогера</h4><p class="ccm-ip">Опишите товар, задачу и бюджет — блогеры увидят бриф и откликнутся. Вы выберете подходящих и запустите интеграции.</p></div><ol class="ccm-steps">' + ['Заполните бриф', 'Получите отклики блогеров', 'Выберите и запустите'].map((s, i) => '<li><span>' + (i + 1) + '</span>' + s + '</li>').join('') + '</ol></div>';
    }

    return '<div class="ccm-ov" data-a="ov"><div class="ccm-dlg" role="dialog" aria-modal="true" aria-labelledby="ccm-title">' +
      '<aside class="ccm-aside"><div class="ccm-col" style="gap:6px;padding:0 10px"><h2 id="ccm-title" class="ccm-h2">Новая кампания</h2><p class="ccm-p">Выберите инструмент, а тип и настройки — справа.</p></div><nav aria-label="Инструменты" class="ccm-tools">' + tools + '</nav><a href="#top" class="ccm-help" data-a="noop">' + svg('<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5v.4M12 17h.01"/>') + 'Как выбрать инструмент</a></aside>' +
      '<section aria-label="Настройки кампании" class="ccm-main"><header class="ccm-head"><div class="ccm-col ccm-grow ccm-ht" data-key="' + S.tool + '" style="gap:4px"><h3 class="ccm-h3">' + t0.title + '</h3><p class="ccm-p">' + t0.desc + '</p></div><button type="button" class="ccm-x" data-a="close" aria-label="Закрыть">' + svg('<path d="M6 6l12 12M18 6L6 18"/>', 18) + '</button></header>' +
      '<div class="ccm-body" data-key="' + S.tool + (isPromo ? S.mode : '') + '">' + body + '</div>' +
      '<footer class="ccm-foot"><span class="ccm-fh">' + foot + '</span><button type="button" class="ccm-ghost" data-a="close">Отмена</button><button type="button" class="ccm-cta' + (notReady ? ' dis' : '') + '" aria-disabled="' + notReady + '" data-a="go">' + ctaLabel + ((isMedia || isOut || isInfl) ? svg('<path d="M5 12h14M13 6l6 6-6 6"/>', 18) : '') + '</button></footer></section></div></div>';
  }

  // Патчим DOM на месте, а не пересобираем: так работают CSS-переходы между состояниями
  function patch(a, b) {
    if (a.nodeType === 3) { if (a.nodeValue !== b.nodeValue) a.nodeValue = b.nodeValue; return; }
    Array.from(a.attributes).forEach(at => { if (!b.hasAttribute(at.name)) a.removeAttribute(at.name); });
    Array.from(b.attributes).forEach(at => { if (a.getAttribute(at.name) !== at.value) a.setAttribute(at.name, at.value); });
    if (a.tagName === 'INPUT' && a.value !== (b.getAttribute('value') || '')) a.value = b.getAttribute('value') || '';
    const ac = Array.from(a.childNodes), bc = Array.from(b.childNodes);
    bc.forEach((n, i) => {
      const o = ac[i];
      if (!o) a.appendChild(n);
      else if (o.nodeType !== n.nodeType || o.nodeName !== n.nodeName || (o.nodeType === 1 && o.getAttribute('data-key') !== n.getAttribute('data-key'))) a.replaceChild(n, o);
      else patch(o, n);
    });
    for (let i = bc.length; i < ac.length; i++) ac[i].remove();
    if (a.tagName === 'SELECT') { const so = b.querySelector('option[selected]'); if (so) a.value = so.value; }
  }
  function render() {
    if (!root) return;
    const t = document.createElement('div'); t.innerHTML = view();
    if (!root.firstChild) { root.appendChild(t.firstChild); return; }
    patch(root.firstChild, t.firstChild);
  }
  const set = p => { S = Object.assign({}, S, p); render(); };

  function toast(t) {
    const d = document.createElement('div'); d.className = 'ccm-toast'; d.setAttribute('role', 'status'); d.textContent = t;
    document.body.appendChild(d); setTimeout(() => d.remove(), 2600);
  }
  function close() { if (!root || root.classList.contains('out')) return; const r = root; r.classList.add('out'); setTimeout(() => r.remove(), 200); root = null; document.documentElement.classList.remove('ccm-lock'); if (lastFocus && lastFocus.focus) lastFocus.focus(); }
  function open(forceTool, growth, onComplete) {
    if (root) return;
    lastFocus = document.activeElement; S = init();
    // Инструмент по умолчанию — по текущему разделу
    const hs = location.hash || '';
    S.tool = /\/tools\/media/.test(hs) ? 'media' : /\/tools\/influence/.test(hs) ? 'infl' : /\/tools\/outdoor/.test(hs) ? 'out' : 'promo';
    if (typeof forceTool === 'string' && TOOLS[forceTool]) S.tool = forceTool;
    if (growth === 'conversion') S.sel = ['f1'];
    if (growth === 'bonus') { S.sel = []; S.useBonus = true; }
    S.growth = growth;
    root = document.createElement('div'); root.className = 'ccm-root'; document.body.appendChild(root);
    document.documentElement.classList.add('ccm-lock');
    render();
    root.addEventListener('click', ev => {
      const el = ev.target.closest('[data-a]');
      if (!el) { if (S.open && !ev.target.closest('.ccm-rel')) set({ open: false }); return; }
      const a = el.dataset.a, k = el.dataset.k;
      if (a === 'ov') { if (ev.target === el) close(); else if (S.open && !ev.target.closest('.ccm-rel')) set({ open: false }); return; }
      if (a === 'noop') { ev.preventDefault(); return; }
      if (a === 'close') return close();
      if (a === 'tool') return set({ tool: k, open: false });
      if (a === 'mode') return set({ mode: k, open: false });
      if (a === 'toggle') return set({ open: !S.open });
      if (a === 'unsel') return set({ sel: S.sel.filter(x => x !== k) });
      if (a === 'item') { if (ALL[k].busy) return; return set({ sel: S.sel.includes(k) ? S.sel.filter(x => x !== k) : S.sel.concat(k) }); }
      if (a === 'all') {
        const cat = CATS.find(c => c.id === S.cat), q = S.query.trim().toLowerCase();
        const free = cat.items.map(i => ALL[i[0]]).filter(i => !q || i.name.toLowerCase().includes(q) || i.art.replace(/ /g, '').includes(q.replace(/ /g, ''))).filter(i => !i.busy).map(i => i.id);
        const allOn = free.length && free.every(id => S.sel.includes(id));
        return set({ sel: allOn ? S.sel.filter(id => !free.includes(id)) : Array.from(new Set(S.sel.concat(free))) });
      }
      if (a === 'model') return set({ model: k });
      if (a === 'zone') { const on = !!S.zones[k], other = !!S.zones[k === 's' ? 'r' : 's']; if (on && !other) return; return set({ zones: Object.assign({}, S.zones, { [k]: !on }) }); }
      if (a === 'mtype') return set({ mtype: k });
      if (a === 'otype') return set({ otype: k });
      if (a === 'go') {
        if (el.getAttribute('aria-disabled') === 'true') return;
        const n = S.sel.length, msg = S.tool === 'promo' ? 'Создано ' + pl(n, 'кампания', 'кампании', 'кампаний') : S.tool === 'infl' ? 'Бриф создан' : 'Начинаем настройку: ' + (S.tool === 'media' ? MT.find(m => m[0] === S.mtype)[1] : OT.find(o => o[0] === S.otype)[1]);
        const demoMessage = S.growth && S.tool === 'promo'
          ? (S.useBonus ? 'Демо: кампания с бонусами подготовлена' : 'Демо: кампания подготовлена')
          : msg;
        const applied = S.tool === 'promo' && (
          (growth === 'bonus' && S.useBonus) ||
          (growth === 'conversion' && S.sel.includes('f1'))
        );
        close();
        toast(demoMessage);
        onComplete?.(applied);
      }
    });
    root.addEventListener('input', ev => { if (ev.target.dataset.a === 'query') set({ query: ev.target.value, open: true }); });
    root.addEventListener('focusin', ev => { if (ev.target.id === 'ccm-prod' && !S.open) set({ open: true }); });
    root.addEventListener('change', ev => {
      if (ev.target.dataset.a === 'cat') set({ cat: ev.target.value, query: '', open: true });
      if (ev.target.dataset.a === 'bonus') S.useBonus = ev.target.checked;
    });
  }
  document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && root) { if (S.open) set({ open: false }); else close(); } });

  // Все кнопки «Создать кампанию» открывают модалку
  window.addEventListener('click', ev => {
    const b = ev.target.closest && ev.target.closest('button,a');
    if (!b || (root && root.contains(b)) || b.textContent.trim() !== 'Создать кампанию') return;
    ev.preventDefault(); ev.stopPropagation(); open();
  }, true);
  window.wbOpenCreate = (growth, onComplete) => open(growth ? 'promo' : undefined, growth, onComplete);

  // «Подключить» в «Вкладе каналов» открывает окно создания с нужным инструментом
  window.addEventListener('click', ev => {
    const b = ev.target.closest && ev.target.closest('button');
    if (!b || (root && root.contains(b)) || b.textContent.trim() !== 'Подключить') return;
    const h = document.getElementById('channels-title'), sec = h && h.closest('section');
    if (!sec || !sec.contains(b)) return;
    let tool = 'promo', el = b.parentElement;
    while (el && el !== sec) {
      const t = (el.textContent || '').toLowerCase();
      const k = /наружн/.test(t) ? 'out' : /инфлюенс|блогер/.test(t) ? 'infl' : /медиа/.test(t) ? 'media' : /продвижен/.test(t) ? 'promo' : null;
      if (k) { tool = k; break; }
      el = el.parentElement;
    }
    ev.preventDefault(); ev.stopPropagation(); open(tool);
  }, true);
})();
