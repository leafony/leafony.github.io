(() => {
  const base = document.currentScript?.dataset.library;
  if (!base || window !== parent || document.getElementById('lf-finder')) return;
  const store = location.origin === 'https://shop.leafony.com';
  if (!store && location.origin === base) {
    const current = new URL(location.href);
    const source = current.searchParams.get('via') || history.state?.lfProduct;
    const tag = document.getElementById('lf-catalog');
    const catalog = tag ? JSON.parse(tag.textContent) : null;
    const defaults = catalog?.pages[tag.dataset.page]?.ids || [];
    const addReturn = (products) => {
      const from = source && Object.hasOwn(products, source);
      const id = from ? source : defaults.length === 1 ? defaults[0] : null;
      if (!id || !products[id]) return;
      const { url, title } = products[id];
      if (new URL(url).origin !== 'https://shop.leafony.com') return;
      const a = document.createElement('a');
      a.id = 'lf-product-return';
      a.href = url;
      a.textContent = from ? '← ' + title + ' の商品ページに戻る' : title + ' の商品ページを見る →';
      a.style.cssText =
        'display:inline-flex;align-items:center;min-height:44px;font-size:14px;font-weight:550;color:var(--sl-color-text-accent, inherit);text-decoration:underline;text-underline-offset:4px;text-decoration-color:color-mix(in srgb,currentColor 36%,transparent);margin:0 0 8px';
      if (from) {
        // In-page anchors create a new history entry that can lose the source product.
        const remember = () => {
          const u = new URL(location.href);
          if (!u.searchParams.has('via') && history.state?.lfProduct === id) return;
          u.searchParams.delete('via');
          history.replaceState({ ...history.state, lfProduct: id }, '', u.href);
        };
        remember();
        window.addEventListener('hashchange', remember);
        document.addEventListener(
          'click',
          (event) => {
            if (event.target.closest('[data-add]')) remember();
          },
          true,
        );
      }
      const titleEl = document.querySelector('.page-heading') || document.querySelector('main h1');
      if (from) titleEl?.before(a);
      else
        document.addEventListener(
          'DOMContentLoaded',
          () => {
            const slot = document.querySelector('.lf-source');
            if (products[id].planned) {
              a.textContent = title + '（発売予定）の商品ページを見る →';
              slot?.replaceChildren(a);
            } else slot?.after(a);
          },
          { once: true },
        );
    };
    if (catalog) addReturn(catalog.products);
    else if (source)
      fetch('/store-links.json')
        .then((r) => r.json())
        .then(addReturn)
        .catch(() => {});
  }
  const help = base + '/questions/';
  const host = document.createElement('div');
  host.id = 'lf-finder';
  const root = host.attachShadow({ mode: 'open' });
  const labels = { all: 'すべて', product: '商品', docs: '技術資料', faq: 'FAQ' };
  root.innerHTML = `<style>
  *{box-sizing:border-box}
  dialog{width:min(748px,94vw);padding:0;max-width:none;max-height:82dvh;height:min(740px,82dvh);color:#1d3029;background:white;border:1px solid #dbe4de;border-radius:18px;box-shadow:0 26px 88px #153c3026;position:fixed;inset:0;margin:auto;font:15px/1.55 system-ui,-apple-system,sans-serif;text-align:left;color-scheme:light}
  dialog[open]{display:flex;flex-direction:column;overflow:hidden}
  dialog::backdrop{background:rgb(11 30 23 / 42%)}
  button,input{font:inherit;color:inherit;padding:0;border:0;background:none;appearance:none}
  button,summary,a{cursor:pointer;touch-action:manipulation}
  a{color:inherit;text-decoration:none}
  button:hover,a:hover,summary:hover{color:#007640}
  :focus-visible{outline:2px solid #04814b;outline-offset:-2px;border-radius:5px}
  header,nav,footer,.row,summary,.line,.top{display:flex;align-items:center}
  header{padding:12px 18px 8px 24px;gap:12px;flex:none}
  header svg{color:#067241;flex:none}
  input{width:100%;min-width:0;flex:1;font-size:18px;height:48px}
  input:focus-visible{outline:0}
  input::placeholder{color:#75817d}
  header button{width:40px;font-size:26px;height:40px;border-radius:10px}
  header button:hover{background:#eef5f0}
  nav{border-bottom:1px solid #dee7e1;gap:23px;padding:0 26px;flex:none}
  nav button{color:#62706a;border-bottom:3px solid transparent;font-size:14px;white-space:nowrap;padding:10px 0;display:flex;align-items:center;gap:5px}
  nav button[aria-pressed=true]{color:#006f3e;font-weight:700;border-color:#00854b}
  nav small{font-size:11px;font-weight:500;font-variant-numeric:tabular-nums}
  #out{overflow-y:auto;overscroll-behavior:contain;flex:1;min-height:0;padding:0 26px 24px;scrollbar-gutter:stable}
  .top{justify-content:space-between;margin:20px 0 4px;color:#4d6358}
  h3{font-size:13px;font-weight:650;margin:0}
  .top button,footer a,details a,.empty a{font-size:13px;color:#067342;font-weight:600}
  .top button{min-height:32px}
  .row,summary{gap:14px;padding:13px 4px;list-style:none}
  summary::-webkit-details-marker{display:none}
  .row+.row,details+details{border-top:1px solid #e6ece8}
  .row:hover,summary:hover{background:#f5f9f6}
  .row img{height:50px;width:56px;object-fit:contain;background:white;border-radius:6px;flex:none}
  .row span{min-width:0;flex:1}
  b{font-weight:600;display:block;overflow-wrap:anywhere}
  .row small{display:block;white-space:nowrap;text-overflow:ellipsis;overflow:hidden;color:#69736e;font-size:13px;margin-top:2px}
  .row:after,summary:after{content:'›';margin-left:auto;color:#688075;font-size:20px}
  .row em{font-size:11px;font-style:normal;flex:none;color:#38725a;min-width:53px;text-align:center;background:#edf6f1;padding:5px 6px;border-radius:5px}
  summary:before{content:'Q';font-weight:650;color:#087448}
  summary:after{content:'＋';font-size:17px}
  details[open] summary:after{content:'−'}
  details p{margin:0 24px 8px 31px;white-space:pre-line;overflow-wrap:anywhere;color:#394a42;line-height:1.8;font-size:14px}
  details a{display:inline-block;margin:0 0 16px 31px;text-decoration:underline;text-underline-offset:4px}
  details p a{display:inline;margin:0;font-size:inherit}
  footer{justify-content:space-between;gap:12px;padding:14px 26px calc(14px + env(safe-area-inset-bottom));background:#f6f9f7;border-top:1px solid #e0e9e3;flex:none}
  footer span{color:#5e7065;font-size:12px}
  .line{flex-wrap:wrap;gap:8px;margin-top:12px}
  .line button{font-size:13px;padding:6px 13px;background:#eff5f1;border-radius:20px}
  .empty{padding:28px 0}
  .empty p{margin:6px 0;color:#607268}
  @media(max-width:600px){
  dialog{inset:0;width:100vw;height:100dvh;max-height:100dvh;border:0;border-radius:0}
  header{gap:9px;padding:7px 8px 0 16px}
  input{font-size:16px}
  #out{padding:0 16px 24px;scrollbar-gutter:auto}
  nav{gap:0;justify-content:space-between;padding:0 16px}
  nav button{font-size:13px;gap:3px}
  .row,summary{gap:9px;font-size:14px}
  .row img{width:44px;height:40px}
  .row em{font-size:10px;min-width:43px;padding:4px}
  footer{padding-inline:16px}
  .top{margin-top:14px}
  footer span{font-size:11px}
  }
  </style><dialog aria-label="商品・技術資料・よくある質問の検索">
  <header><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="10.7" cy="10.7" r="7.6"/><path d="m16 16 5 5"/></svg><input type="search" autocomplete="off" aria-label="商品・技術資料・FAQを検索" placeholder="商品・技術資料・FAQを検索" autofocus><button aria-label="閉じる">×</button></header>
  <nav aria-label="検索対象"></nav><div id="out"></div>
  <footer><span role="status"></span><a>よくある質問の一覧 →</a></footer></dialog>`;
  document.body.append(host);
  const $ = (s) => root.querySelector(s);
  const dialog = $('dialog'),
    input = $('input'),
    out = $('#out'),
    tabs = $('nav'),
    status = $('footer span');
  $('footer a').href = help;
  const norm = (s) =>
    s
      .normalize('NFKC')
      .toLowerCase()
      .replace(/[\s・._‐‑–—-]+/g, '')
      .replaceAll('見積もり', '見積')
      .replaceAll('見積り', '見積')
      .replaceAll('ブルートゥース', 'ble')
      .replaceAll('bluetooth', 'ble')
      .replaceAll('センサー', 'センサ')
      .replaceAll('繋がら', 'つながら');
  const groups = ['product', 'docs', 'faq'];
  const node = (tag, value, css) => {
    const el = document.createElement(tag);
    if (value) el.textContent = value;
    if (css) el.className = css;
    return el;
  };
  let data,
    loading,
    active = 'all',
    focusFrom;
  const button = (text, run) => {
    const b = node('button', text);
    b.type = 'button';
    b.onclick = run;
    return b;
  };
  function filter(kind) {
    active = kind;
    render();
    tabs.querySelector('[aria-pressed=true]')?.focus({ preventScroll: true });
  }
  function fill(value) {
    input.value = value;
    active = 'all';
    render();
    input.focus();
  }
  function score(item, terms, q) {
    if (!q) return item.priority;
    const { heading, lead, text } = item;
    if (!terms.every((t) => text.includes(t)) && !text.includes(q)) return -1;
    return (
      (heading === q
        ? 300
        : heading.startsWith(q)
          ? 165
          : heading.includes(q)
            ? 100
            : lead.includes(q)
              ? 40
              : 0) +
      terms.reduce((sum, t) => sum + (heading.includes(t) ? 18 : lead.includes(t) ? 8 : 1), 0) +
      (item.kind === 'docs' && /\/(products|leaf)\//.test(item.url) ? 5 : 0) +
      item.priority / 100
    );
  }
  function display(item) {
    if (item.kind === 'faq') {
      if (window.LeafonyFAQ) return window.LeafonyFAQ.result(item, root);
      const details = node('details');
      const summary = node('summary', item.title);
      // In Docs search the short shipping answer is complete. Keep its policy link inline.
      if (/^送料はいくら/.test(item.title) && item.answer.length <= 285) {
        const [before, ...rest] = item.answer.split('配送ポリシー');
        const answer = node('p', before.trimEnd());
        if (rest.length) {
          const policy = node('a', '配送ポリシー');
          policy.href = 'https://shop.leafony.com/policies/shipping-policy';
          answer.append(policy, rest.join('配送ポリシー').trimStart());
        }
        details.append(summary, answer);
        return details;
      }
      const link = node('a', '回答の詳細・関連リンク →');
      link.href = item.url;
      const snippet = item.answer.length > 285 ? item.answer.slice(0, 285) + '…' : item.answer;
      details.append(summary, node('p', snippet), link);
      return details;
    }
    const a = node('a', null, 'row');
    a.href = item.url;
    if (item.image) {
      const img = node('img');
      img.alt = '';
      img.loading = 'lazy';
      img.src = item.image;
      a.append(img);
    } else if (item.group) a.append(node('em', item.group === '技術資料' ? '資料' : item.group));
    const span = node('span');
    span.append(node('b', item.title));
    if (item.summary) span.append(node('small', item.summary));
    a.append(span);
    return a;
  }
  function render() {
    if (!data) return;
    const q = norm(input.value),
      terms = input.value
        .normalize('NFKC')
        .replace(/basic\s*kit\s*2/gi, 'basickit2')
        .trim()
        .split(/\s+/)
        .map(norm)
        .filter(Boolean);
    const sets = { all: [], product: [], docs: [], faq: [] };
    for (const item of data) {
      const rank = score(item, terms, q);
      if (rank < 0) continue;
      sets[item.kind].push({ item, rank });
      sets.all.push(item);
    }
    tabs.replaceChildren();
    for (const [kind, label] of Object.entries(labels)) {
      const b = button(label, () => filter(kind));
      b.append(node('small', String(sets[kind].length)));
      b.setAttribute('aria-pressed', String(kind === active));
      tabs.append(b);
    }
    out.replaceChildren();
    out.scrollTop = 0;
    status.textContent =
      sets[active].length + '件' + (active === 'all' ? ' · Shop・Docs' : ' · ' + labels[active]);
    if (!q && active === 'all') {
      const line = node('div', null, 'line');
      for (const s of ['Basic Kit 2', 'AI05', 'BLE', '送料', '見積書'])
        line.append(button(s, () => fill(s)));
      out.append(line);
    }
    if (!sets[active].length) {
      const div = node('div', null, 'empty');
      div.append(
        node('b', '該当する項目はありません'),
        node('p', '型番や短い言葉でもう一度お試しください。'),
      );
      if (sets.all.length) div.append(button('すべての結果を見る', () => filter('all')));
      else div.append(button('検索をクリア', () => fill('')));
      out.append(div);
      return;
    }
    for (const k of groups) sets[k].sort((a, b) => b.rank - a.rank);
    const order = groups.filter((k) => sets[k].length && (active === 'all' || active === k));
    if (q) order.sort((a, b) => sets[b][0].rank - sets[a][0].rank);
    for (const kind of order) {
      const group = sets[kind],
        limit = active === 'all' ? (kind === 'product' ? 2 : 3) : group.length;
      const title = node('div', null, 'top');
      title.append(node('h3', kind === 'faq' ? 'よくある質問' : labels[kind]));
      if (group.length > limit)
        title.append(button('すべて見る（' + group.length + '）', () => filter(kind)));
      out.append(title);
      for (const { item } of group.slice(0, limit)) out.append(display(item));
    }
  }
  async function load() {
    if (data) render();
    else out.replaceChildren(node('p', '検索データを読み込んでいます…'));
    try {
      loading ??= fetch(base + '/library.json', { credentials: 'omit', cache: 'no-cache' }).then((r) => {
        if (!r.ok) throw Error('catalog');
        return r.json();
      });
      const rows = await loading;
      data = rows.map((row) => {
        const u = new URL(row.url);
        if (![base, 'https://shop.leafony.com'].includes(u.origin)) throw Error('unexpected target');
        const heading = norm(row.title),
          lead = norm([row.title, row.group, row.summary].join(' '));
        const priority = /^Basic Kit 2|^はじめてなら/.test(row.title)
          ? 10
          : /^AI05|^送料|見積書を発行/.test(row.title)
            ? 8
            : 1;
        return {
          ...row,
          heading,
          lead,
          text: lead + ' ' + norm([row.key, row.answer].join(' ')),
          priority,
        };
      });
      render();
    } catch {
      if (data) return;
      out.replaceChildren(node('p', '検索を読み込めませんでした。'), button('再読み込み', load));
      const fallback = node('a', store ? 'Shopの商品を検索' : '技術資料の一覧');
      fallback.href = store ? '/search' : base + '/leaf/';
      out.append(node('p'), fallback);
    } finally {
      loading = null;
    }
  }
  function open(value = '') {
    focusFrom = document.activeElement;
    active = 'all';
    input.value = value;
    if (!dialog.open) dialog.showModal();
    input.focus();
    load();
  }
  function close() {
    dialog.close();
  }
  dialog.onclose = () => focusFrom?.focus?.({ preventScroll: true });
  $('header button').onclick = close;
  dialog.addEventListener('click', (e) => {
    if (e.target.closest('a')) close();
    if (e.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (
      e.clientX < rect.left ||
      e.clientX > rect.right ||
      e.clientY < rect.top ||
      e.clientY > rect.bottom
    )
      close();
  });
  input.addEventListener('input', render);
  dialog.addEventListener('keydown', (e) => {
    if (e.isComposing || !['ArrowDown', 'ArrowUp', 'Enter'].includes(e.key)) return;
    const choices = [...out.querySelectorAll('.row,summary')];
    const current = choices.indexOf(root.activeElement);
    if (e.key === 'Enter') {
      if (root.activeElement === input && choices.length) {
        e.preventDefault();
        choices[0].click();
      }
      return;
    }
    if (current < 0 && root.activeElement !== input) return;
    e.preventDefault();
    const next = current + (e.key === 'ArrowDown' ? 1 : -1);
    (choices[next] || input).focus();
  });
  window.addEventListener(
    'keydown',
    (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        e.stopImmediatePropagation();
        if (dialog.open) input.focus();
        else open();
      }
    },
    true,
  );
  window.addEventListener(
    'click',
    (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.defaultPrevented) return;
      const t = e.target.closest?.(
        '[data-search-open],[data-lf-find],search-button button,button[on\\:click="#search-modal/showDialog"]',
      );
      if (!t) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      open(t.dataset.lfFind || '');
    },
    true,
  );
  if (!store && location.origin === base) {
    const menu = document.querySelector('.global-search-trigger');
    if (menu) menu.setAttribute('aria-label', '商品・技術資料・FAQを検索');
    const suffix = new URL(
      document.querySelector('#lf-catalog')?.textContent
        ? JSON.parse(document.querySelector('#lf-catalog').textContent).cart
        : 'https://shop.leafony.com/cart',
    ).search;
    if (suffix)
      for (const a of document.querySelectorAll('a[href^="https://shop.leafony.com/products/"]')) {
        if (!a.search) a.search = suffix;
      }
  }
  if (store) {
    for (const a of document.querySelectorAll('a[href]')) {
      if (
        (a.origin === location.origin && a.pathname === '/pages/faq3') ||
        (a.origin === 'https://docs.leafony.com' && ['/questions/', '/faq/'].includes(a.pathname))
      ) {
        a.href = help + a.search + a.hash;
        a.removeAttribute('target');
        if (a.textContent.trim() === '技術的な質問・公開Q&A')
          a.textContent = 'よくある質問（購入・技術）';
      }
    }
  }
})();
