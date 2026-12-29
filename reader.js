(() => {
  const data = document.getElementById('lf-catalog');
  const { shop, products, pages, cart, origin, api, preview } = JSON.parse(data.textContent);
  const code = data.dataset.page;
  const ids = pages[code].ids.filter((id) => !products[id].planned);
  const framed = parent !== window;
  const purchase = document.querySelector('article .leaf-purchase');
  const parts = document.getElementById('用意するもの')?.nextElementSibling;
  if (!purchase && !parts) return;
  if (!ids.length) {
    // Keep kit references intact. The finder supplies the same-tab product link.
    const notice = document.createElement('div');
    notice.className = 'lf-source';
    notice.textContent = pages[code].ids.map((id) => products[id].title).join('・') + ' は発売予定です。';
    if (purchase) {
      const planned = purchase.querySelector('.leaf-purchase__planned');
      if (planned) planned.replaceChildren(notice);
      else purchase.prepend(notice);
    } else document.getElementById('用意するもの').after(notice);
    document.querySelector('.header-actions .shop-link')?.remove();
    return;
  }
  const trigger = document.createElement('button');
  trigger.id = 'lf-related';
  trigger.type = 'button';
  trigger.setAttribute('aria-haspopup', 'dialog');
  trigger.setAttribute('aria-controls', 'lf-buy');
  trigger.setAttribute('aria-expanded', 'false');
  trigger.textContent = purchase
    ? '入手方法・価格を見る'
    : code === 'start'
      ? 'Basic Kit 2 の入手方法'
      : code === 'assembly'
        ? 'コネクタ・固定部品・スペーサーの入手方法'
        : ids.map(id => id.toUpperCase()).join('・') + ' の入手方法';
  const slot = document.createElement('div');
  slot.className = 'lf-source';
  slot.append(trigger);
  if (purchase) purchase.replaceWith(slot);
  else parts.after(slot);
  // Keep the existing general Shop link available inside the optional panel.
  const shopLink = document.querySelector('.header-actions .shop-link');
  shopLink?.remove();
  const headings = () => Array.from(document.querySelectorAll('[data-doc-body] :is(h2,h3)'));
  function position() {
    const nodes = headings();
    const i = nodes.findLastIndex((el) => el.getBoundingClientRect().top <= 0);
    return {
      y: Math.round(scrollY),
      index: i + 1,
      offset: i < 0 ? 0 : Math.round(-nodes[i].getBoundingClientRect().top),
    };
  }

  function restore(pos) {
    const anchor = headings()[pos.index - 1];
    const top = anchor ? scrollY + anchor.getBoundingClientRect().top + pos.offset : pos.y;
    scrollTo({ top, behavior: 'instant' });
  }
  // The frame under the basket is a read-only backdrop, with identical article geometry.
  if (framed) {
    window.addEventListener('message', (e) => {
      const msg = e.data;
      if (
        e.source !== parent ||
        e.origin !== shop ||
        msg?.type !== 'init' ||
        msg.code !== code ||
        !ids.includes(msg.id) ||
        !msg.pos
      )
        return;
      restore(msg.pos);
      if (document.readyState !== 'complete')
        window.addEventListener('load', () => restore(msg.pos), { once: true });
    });
    parent.postMessage({ type: 'ready', code }, shop);
    return;
  }
  const panel = document.createElement('dialog');
  panel.id = 'lf-buy';
  panel.setAttribute('aria-labelledby', 'lf-buy-title');
  panel.innerHTML =
    '<header><strong id="lf-buy-title">入手方法</strong><button type="button" aria-label="閉じる" autofocus>×</button></header><div class="lf-items"></div><footer><a target="_top" class="lf-basket-link">カートに移動 →</a></footer>';
  const link = panel.querySelector('.lf-basket-link');
  link.href = cart;
  const list = panel.querySelector('.lf-items');
  for (const id of ids) {
    const product = products[id];
    const row = document.createElement('section');
    row.innerHTML =
      '<a target="_top"><img width="64" height="64" alt=""><span><b></b><small>価格・在庫を見る</small></span></a><button type="button">カートに追加</button>';
    row.querySelector('img').src = product.image;
    row.querySelector('a').href = product.url;
    const title = row.querySelector('b');
    title.textContent = product.name || product.title;
    if (product.salesUnit) {
      const unit = document.createElement('span');
      unit.className = 'lf-unit';
      unit.textContent = product.salesUnit;
      title.after(unit);
    }
    const button = row.querySelector('button');
    button.dataset.add = id;
    button.setAttribute('aria-label', product.title + ' をカートに追加');
    button.onclick = () => add(id);
    list.append(row);
  }
  if (ids.length > 1 || code === 'env') {
    const info = document.createElement('p');
    info.textContent = code === 'assembly'
      ? '必要な部品を選んでください。ねじは別途ご用意ください。'
      : ids.length > 1 ? 'それぞれ単品で追加できます。' : 'AI05はBasic Kit 2とは別売です。';
    list.before(info);
  }

  const included = purchase?.querySelector('.leaf-purchase__kits');
  if (included) {
    const note = document.createElement('p');
    note.className = 'lf-included';
    note.append('このリーフを含むキット　', included);
    list.after(note);
  }
  if (shopLink) {
    const home = document.createElement('a');
    home.href = shopLink.href;
    home.textContent = 'ショップへ';
    panel.querySelector('footer').prepend(home);
  }
  document.body.append(panel);
  let reading;
  function remember() {
    return { pos: position(), top: trigger.getBoundingClientRect().top };
  }
  trigger.onpointerdown = () => {
    reading = remember();
  };
  trigger.onclick = (event) => {
    if (!event.detail || !reading) reading = remember();
    panel.showModal();
    trigger.setAttribute('aria-expanded', 'true');
    if (!document.querySelector('link[data-lf-connect]')) {
      const hint = document.createElement('link');
      hint.rel = 'preconnect';
      hint.href = shop;
      hint.dataset.lfConnect = '';
      document.head.append(hint);
    }
  };
  panel.querySelector('header button').onclick = () => panel.close();
  panel.onclose = () => trigger.setAttribute('aria-expanded', 'false');
  panel.addEventListener('click', (e) => {
    if (e.target !== panel) return;
    const r = panel.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
      panel.close();
  });

  function transfer(id, tap) {
    // The location (including query and fragment) stays in the Docs history entry.
    const { pos, top } = reading || remember();
    history.replaceState(
      { ...history.state, lfReturn: { code, pos, top, mode: history.scrollRestoration } },
      '',
      location.href,
    );
    history.scrollRestoration = 'manual';
    const form = document.createElement('form');
    form.method = 'post';
    form.action = (api || origin) + '/transfer';
    form.target = '_top';
    for (const [name, value] of Object.entries({
      id,
      code,
      ...pos,
      ...(preview ? { tap } : {}),
    })) {
      const input = document.createElement('input');
      Object.assign(input, { type: 'hidden', name, value });
      form.append(input);
    }
    document.body.append(form);
    form.submit();
  }

  function busy(state, id) {
    for (const button of list.querySelectorAll('[data-add]')) {
      button.disabled = state;
      button.textContent = state && button.dataset.add === id ? '追加中…' : 'カートに追加';
    }
  }

  window.addEventListener('pageshow', () => {
    busy(false);
    if (panel.open) panel.close();
    const saved = history.state?.lfReturn;
    if (saved?.code !== code) return;
    const state = { ...history.state };
    delete state.lfReturn;
    history.replaceState(state, '', location.href);
    // Safari can restore from its page cache, or reconstruct the article from HTML.
    const align = () => {
      // Align with the line that opened the panel, including after fonts or images resize.
      const delta = trigger.getBoundingClientRect().top - saved.top;
      if (Math.abs(delta) >= 1) scrollBy({ top: delta, behavior: 'instant' });
    };
    requestAnimationFrame(() => {
      if (!Number.isFinite(saved.top)) restore(saved.pos);
      else align();
      requestAnimationFrame(() => {
        if (Number.isFinite(saved.top)) align();
        history.scrollRestoration = saved.mode || 'auto';
      });
    });
  });
  function add(id) {
    if (!ids.includes(id) || list.querySelector(':disabled')) return;
    busy(true, id);
    transfer(id, Date.now());
  }
})();
