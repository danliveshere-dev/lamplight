import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const open = async (page, attrs = {}) => {
  await page.goto('/test/browser/fixture.html');
  await page.locator('[data-testid="room"]').evaluate((room, values) => {
    for (const [key, value] of Object.entries(values)) room.dataset[key] = value;
  }, attrs);
  await page.locator('#qa-tab-reading').evaluate(el => Promise.all(el.getAnimations().map(a => a.finished.catch(() => {}))));
};
const prop = (locator, name) => locator.evaluate((el, n) => getComputedStyle(el).getPropertyValue(n).trim(), name);

test('Night is unchanged when no mode is set', async ({ page }) => {
  await open(page);
  await expect(page.locator('[data-testid="room"]')).toHaveCSS('color-scheme', 'dark');
});

test('Day turns the Room to ink on parchment', async ({ page }) => {
  await open(page, { mode: 'day' });
  const room = page.locator('[data-testid="room"]');
  await expect(room).toHaveCSS('color-scheme', 'light');
  await expect(room).toHaveCSS('color', 'rgb(20, 17, 24)');
  await expect(room).toHaveCSS('background-color', 'rgb(246, 236, 217)');
});

test('the focal catch follows Day paper and ink without the Night glow', async ({ page }) => {
  await open(page, { mode: 'day' });
  const focal = page.locator('.l-focal-catch').first();
  await expect(focal).toHaveCSS('color', 'rgb(20, 17, 24)');
  await expect(focal).toHaveCSS('color-scheme', 'light');
  expect(await prop(focal, '--l-focal-light-strength')).toBe('0');
  const shadows = await focal.locator('.l-focal-source').evaluate(node => [
    getComputedStyle(node).boxShadow, getComputedStyle(node, '::before').boxShadow,
  ]);
  for (const shadow of shadows) expect(shadow).not.toMatch(/20px|54px|6px|22px/);
  // Day draws the focal subject on white paper inside the same graphite line as other panels.
  const subject = focal.locator('.l-focal-subject');
  await expect(subject).toHaveCSS('background-color', 'rgb(255, 253, 248)');
  expect(await subject.evaluate(node => getComputedStyle(node).borderTopColor)).not.toBe('rgba(0, 0, 0, 0)');
  await focal.evaluate(node => node.dataset.mode = 'night');
  await expect(focal).toHaveCSS('color', 'rgb(232, 220, 196)');
  expect(await prop(focal, '--l-focal-light-strength')).toBe('1');
  await expect(subject).toHaveCSS('border-top-color', 'rgba(0, 0, 0, 0)');
});

test('Day has no serious accessibility findings', async ({ page }) => {
  await open(page, { mode: 'day' });
  const report = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
  const serious = report.violations.filter((item) => ['serious', 'critical'].includes(item.impact));
  expect(serious, serious.map((item) => `${item.id}: ${item.help}`).join('\n')).toEqual([]);
});

test('nested rooms inherit Day and explicit Night restores it', async ({ page }) => {
  await open(page, { mode: 'day' });
  const nested = page.getByTestId('reduced-room');
  await expect(nested).toHaveCSS('color-scheme', 'light');
  await nested.evaluate(el => el.dataset.mode = 'night');
  await expect(nested).toHaveCSS('color-scheme', 'dark');
  expect(await prop(nested, '--lamp-surface-page')).toBe('#141118');
});

test('Folio overrides a Day focal island when nested', async ({ page }) => {
  await open(page, { mode: 'day' });
  const focal = page.locator('.l-focal-catch');
  await focal.evaluate(el => el.parentElement.dataset.surface = 'folio');
  await expect(focal).toHaveCSS('color-scheme', 'light');
  await expect(focal).toHaveCSS('color', 'rgb(20, 17, 24)');
});

test('Day on the document reaches an embedded Room', async ({ page }) => {
  await open(page);
  await page.locator('html').evaluate(el => el.dataset.mode = 'day');
  const room = page.getByTestId('room');
  await expect(room).toHaveCSS('color-scheme', 'light');
  await expect(room).toHaveCSS('background-color', 'rgb(246, 236, 217)');
});

test('Ledger tightens rows and uses tabular numbers', async ({ page }) => {
  await open(page, { surface: 'ledger' });
  const room = page.locator('[data-testid="room"]');
  expect(await prop(room, '--lamp-row-height')).toBe('2rem');
  const table = await room.evaluate(() => {
    const t = document.createElement('table');
    t.className = 'l-table';
    t.innerHTML = '<thead><tr><th>Name</th></tr></thead><tbody><tr><td>1</td></tr></tbody>';
    document.querySelector('[data-testid="room"]').append(t);
    const th = getComputedStyle(t.querySelector('th'));
    return { numeric: getComputedStyle(t).fontVariantNumeric, position: th.position };
  });
  expect(table).toEqual({ numeric: 'tabular-nums', position: 'sticky' });
});

test('Ledger turns ambient light off, in either mode', async ({ page }) => {
  await open(page, { surface: 'ledger', mode: 'day' });
  const room = page.locator('[data-testid="room"]');
  expect(await prop(room, '--lamp-sheen-follow')).toBe('transparent');
  await expect(room).toHaveCSS('color-scheme', 'light');
});

test('Folio is ink on plain paper, opaque on screen and clear in print', async ({ page }) => {
  await open(page, { surface: 'folio' });
  const room = page.locator('[data-testid="room"]');
  // The screen sheet is opaque plain white so sticky headers and bars never show the page through them.
  expect(await prop(room, '--lamp-surface-page')).toBe('white');
  await expect(room).toHaveCSS('background-color', 'rgb(255, 255, 255)');
  await page.emulateMedia({ media: 'print' });
  expect(await prop(room, '--lamp-surface-page')).toBe('transparent');
  await expect(room).toHaveCSS('background-color', 'rgb(255, 255, 255)');
  await page.emulateMedia({ media: 'screen' });
  await expect(room).toHaveCSS('color', 'rgb(20, 17, 24)');
});

test('printing any Room gives ink, even a Night one', async ({ page }) => {
  await open(page);
  await page.emulateMedia({ media: 'print' });
  const room = page.locator('[data-testid="room"]');
  await expect(room).toHaveCSS('color', 'rgb(20, 17, 24)');
  expect(await prop(room, '--lamp-surface-page')).toBe('transparent');
});

test('print hides presence and keeps focal as a heavy rule', async ({ page }) => {
  await open(page);
  await page.locator('[data-testid="room"]').evaluate((room) => {
    room.insertAdjacentHTML('beforeend',
      '<div class="l-presence" id="p"></div><div class="l-panel" data-depth="focal" id="f">x</div>');
  });
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('#p')).toBeHidden();
  await expect(page.locator('#f')).toHaveCSS('border-top-width', '2px');
});

for (const attrs of [{ surface: 'ledger' }, { surface: 'ledger', mode: 'day' }, { surface: 'folio' }]) {
  test(`${JSON.stringify(attrs)} has no serious accessibility findings`, async ({ page }) => {
    await open(page, attrs);
    const report = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
    const serious = report.violations.filter((item) => ['serious', 'critical'].includes(item.impact));
    expect(serious, serious.map((item) => `${item.id}: ${item.help}`).join('\n')).toEqual([]);
  });
}

test('wide tables do not clip in print', async ({ page }) => {
  await open(page);
  await page.locator('[data-testid="room"]').evaluate(room => room.insertAdjacentHTML('beforeend', '<div class="l-table-wrap"><table class="l-table"><tr><td>Example</td></tr></table></div>'));
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('.l-table-wrap').first()).toHaveCSS('overflow-x', 'visible');
});

test('Folio overrides explicit Night and removes focal light', async ({ page }) => {
  await open(page, { mode: 'night', surface: 'folio' });
  const room = page.getByTestId('room');
  await expect(room).toHaveCSS('color-scheme', 'light');
  await expect(room).toHaveCSS('color', 'rgb(20, 17, 24)');
  await expect(page.locator('.l-focal-source')).toBeHidden();
  await expect(page.locator('.l-focal-subject')).toHaveCSS('border-top-width', '2px');
  await expect(page.locator('.l-focal-subject')).toHaveCSS('background-image', 'none');
});

test('Folio chip states have distinct non-colour cues', async ({ page }) => {
  await open(page, { surface: 'folio' });
  await page.getByTestId('room').evaluate(room => room.insertAdjacentHTML('beforeend', '<span class="l-chip" data-state="live" id="live-chip">Live</span><span class="l-chip" data-state="attention" id="attention-chip">Attention</span>'));
  const cue = id => page.locator(id).evaluate(el => getComputedStyle(el, '::before').content);
  expect(await cue('#live-chip')).toContain('●');
  expect(await cue('#attention-chip')).toContain('▲');
});


for (const surface of ['folio', 'print']) {
  test(`${surface} resets arbitrary nested Night islands to ink`, async ({ page }) => {
    await open(page, surface === 'folio' ? { surface: 'folio', mode: 'day' } : { mode: 'day' });
    await page.getByTestId('room').evaluate(room => room.insertAdjacentHTML('beforeend',
      '<section data-mode="night" id="night-island" style="background:var(--lamp-glass-bg)">Nested island</section>'));
    const island = page.locator('#night-island');
    if (surface === 'print') await page.emulateMedia({ media: 'print' });
    await expect(island).toHaveCSS('color', 'rgb(20, 17, 24)');
    await expect(island).toHaveCSS('color-scheme', 'light');
    expect(await prop(island, '--lamp-glass-bg')).toBe('transparent');
  });
}

test('an arbitrary Night island remains Night on a Day screen', async ({ page }) => {
  await open(page, { mode: 'day' });
  await page.getByTestId('room').evaluate(room => room.insertAdjacentHTML('beforeend',
    '<section data-mode="night" id="night-island">Nested island</section>'));
  await expect(page.locator('#night-island')).toHaveCSS('color-scheme', 'dark');
  await expect(page.locator('#night-island')).toHaveCSS('color', 'rgb(232, 220, 196)');
});


test('Folio makes controls plain and still immediately after leaving Night', async ({ page }) => {
  await page.goto('/test/browser/fixture.html');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  const room = page.getByTestId('room');
  const result = await room.evaluate(el => {
    el.dataset.surface = 'folio';
    const field = el.querySelector('.l-input');
    const css = getComputedStyle(field);
    return { background: css.backgroundColor, shadow: css.boxShadow, transition: css.transitionProperty };
  });
  expect(result).toEqual({ background: 'rgba(0, 0, 0, 0)', shadow: 'none', transition: 'none' });
});

test('Folio prevents opt-in living light even with full motion declared', async ({ page }) => {
  await page.goto('/test/browser/fixture.html');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.getByTestId('room').evaluate(el => { el.dataset.surface = 'folio'; el.dataset.motion = 'full'; });
  const button = page.locator('#qa-keep');
  await button.dispatchEvent('pointerdown', { pointerId: 19, pointerType: 'mouse', button: 0 });
  await expect(button).not.toHaveAttribute('data-press-phase');
});


test('host appearance attributes leave host styling alone while reaching embedded Rooms', async ({ page }) => {
  await page.goto('/test/browser/fixture.html');
  await page.evaluate(() => {
    document.documentElement.classList.remove('l-document');
    const host = document.createElement('section');
    host.id = 'host-isolation';
    host.innerHTML = '<div id="host-child" style="transition: opacity 2s"><a href="https://example.com">Host link</a></div><div class="l-room" id="embedded"><div data-mode="night" id="island">Island</div></div>';
    document.body.append(host);
  });
  const host = page.locator('#host-isolation');
  const child = page.locator('#host-child');
  const hostBaseline = await host.evaluate(el => { const style = getComputedStyle(el); return [style.color, style.backgroundColor, style.fontSize, style.colorScheme]; });
  const baseline = await child.evaluate(el => [getComputedStyle(el).transitionDuration, getComputedStyle(el.querySelector('a'), '::after').content]);
  for (const attrs of [{ mode: 'day' }, { mode: 'night' }, { surface: 'folio' }, { surface: 'ledger' }]) {
    await host.evaluate((el, values) => { delete el.dataset.mode; delete el.dataset.surface; Object.assign(el.dataset, values); }, attrs);
    expect(await host.evaluate(el => { const style = getComputedStyle(el); return [style.color, style.backgroundColor, style.fontSize, style.colorScheme]; })).toEqual(hostBaseline);
    expect(await child.evaluate(el => [getComputedStyle(el).transitionDuration, getComputedStyle(el.querySelector('a'), '::after').content])).toEqual(baseline);
    const room = page.locator('#embedded');
    await expect(room).toHaveCSS('color-scheme', attrs.mode === 'night' || attrs.surface === 'ledger' ? 'dark' : 'light');
    await expect(page.locator('#island')).toHaveCSS('color-scheme', attrs.surface === 'folio' ? 'light' : 'dark');
  }
});

test('nested Rooms honour their nearest explicit mode and Folio takes precedence', async ({ page }) => {
  await page.goto('/test/browser/fixture.html');
  await page.evaluate(() => {
    document.documentElement.classList.remove('l-document');
    const host = document.createElement('div');
    host.dataset.mode = 'day';
    host.innerHTML = '<div class="l-room" id="outer-mode"><div class="l-room" data-mode="night" id="inner-mode"><div class="l-room" id="inherited-mode"><div class="l-panel" data-depth="focal">Focal</div></div></div></div>';
    document.body.append(host);
  });
  const outer = page.locator('#outer-mode');
  const inner = page.locator('#inner-mode');
  const inherited = page.locator('#inherited-mode');
  await expect(outer).toHaveCSS('color-scheme', 'light');
  await expect(inner).toHaveCSS('color-scheme', 'dark');
  await expect(inherited).toHaveCSS('color-scheme', 'dark');
  expect(await prop(inherited, '--lamp-surface-page')).toBe('#141118');
  await outer.evaluate(el => { el.parentElement.dataset.mode = 'night'; el.dataset.mode = 'night'; });
  await inner.evaluate(el => el.dataset.mode = 'day');
  await expect(inner).toHaveCSS('color-scheme', 'light');
  await expect(inherited).toHaveCSS('color-scheme', 'light');
  await expect(inherited).toHaveCSS('background-color', 'rgb(246, 236, 217)');
  await outer.evaluate(el => el.dataset.surface = 'folio');
  await inner.evaluate(el => el.dataset.mode = 'night');
  await expect(inner).toHaveCSS('color-scheme', 'light');
  await expect(inherited).toHaveCSS('color-scheme', 'light');
  expect(await prop(inherited, '--lamp-surface-page')).toBe('white');
  await expect(inherited.locator('.l-panel')).toHaveCSS('border-top-width', '2px');
});

for (const [modes, expected] of [
  [['day', 'night'], 'dark'],
  [['night', 'day', 'night'], 'dark'],
  [['day', 'night', 'day'], 'light'],
]) {
  test(`nearest host mode wins for ${modes.join(' > ')}`, async ({ page }) => {
    await page.goto('/test/browser/fixture.html');
    await page.evaluate(values => {
      document.documentElement.classList.remove('l-document');
      let parent = document.body;
      for (const value of values) {
        const node = document.createElement('div');
        node.dataset.mode = value;
        parent.append(node);
        parent = node;
      }
      parent.insertAdjacentHTML('beforeend', '<div class="l-room" id="host-mode-room">Room</div>');
    }, modes);
    const room = page.locator('#host-mode-room');
    await expect(room).toHaveCSS('color-scheme', expected);
    await expect(room).toHaveCSS('background-color', expected === 'dark' ? 'rgb(20, 17, 24)' : 'rgb(246, 236, 217)');
  });
}

test('Ledger suppresses light in nested mode islands', async ({ page }) => {
  await open(page, { surface: 'ledger', mode: 'day' });
  await page.getByTestId('room').evaluate(room => room.insertAdjacentHTML('beforeend', '<div data-mode="night" id="ledger-mode">Island</div>'));
  expect(await prop(page.locator('#ledger-mode'), '--lamp-sheen-follow')).toBe('transparent');
  expect(await prop(page.locator('#ledger-mode'), '--lamp-wire-warm-halo')).toBe('0 0 0 transparent');
});


test('Ledger keeps Day focal panels and presence free of ambient light', async ({ page }) => {
  await open(page, { surface: 'ledger', mode: 'day' });
  const room = page.locator('[data-testid="room"]');
  await room.evaluate(el => {
    const panel = document.createElement('div');
    panel.id = 'ledger-focal'; panel.className = 'l-panel'; panel.dataset.depth = 'focal';
    const presence = document.createElement('div');
    presence.id = 'ledger-presence'; presence.className = 'l-presence';
    el.append(panel, presence);
  });
  for (const id of ['ledger-focal', 'ledger-presence']) {
    const island = page.locator(`#${id}`);
    expect(await prop(island, '--lamp-sheen-follow')).toBe('transparent');
    expect(await prop(island, '--lamp-sheen-focus')).toBe('transparent');
    expect(await prop(island, '--lamp-wire-warm-halo')).toBe('0 0 0 transparent');
    expect(await prop(island, '--lamp-wire-live-halo')).toBe('0 0 0 transparent');
  }
});


test('Folio on screen keeps the reading scale and prints link addresses only on paper', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page, { mode: 'day' });
  const room = page.getByTestId('room');
  const daySize = await room.evaluate(el => getComputedStyle(el).fontSize);
  await room.evaluate(el => {
    el.dataset.surface = 'folio';
    el.insertAdjacentHTML('beforeend', '<p id="long-link"><a href="https://example.com/a/very/long/path/that/would/never/fit/on/a/phone/without/breaking/anywhere">Source</a></p>');
  });
  expect(await room.evaluate(el => getComputedStyle(el).fontSize)).toBe(daySize);
  expect(await page.locator('#long-link a').evaluate(el => getComputedStyle(el, '::after').content)).toBe('none');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await page.emulateMedia({ media: 'print' });
  expect(await page.locator('#long-link a').evaluate(el => getComputedStyle(el, '::after').content)).toMatch(/example\.com|attr\(href\)/);
  expect(await room.evaluate(el => getComputedStyle(el).fontSize)).toBe('14px');
});

test('Folio focal panel is a proof box on screen and a heavy rule in print', async ({ page }) => {
  await open(page, { surface: 'folio' });
  await page.getByTestId('room').evaluate(room => room.insertAdjacentHTML('beforeend', '<div class="l-panel" data-depth="focal" id="proof">Proof</div>'));
  const proof = page.locator('#proof');
  // 1.5px snaps to whole device pixels, so a 1x screen shows 1px.
  expect(parseFloat(await proof.evaluate(el => getComputedStyle(el).borderLeftWidth))).toBeGreaterThanOrEqual(1);
  expect(await proof.evaluate(el => getComputedStyle(el).boxShadow)).toMatch(/4px 4px 0px 0px/);
  await page.emulateMedia({ media: 'print' });
  await expect(proof).toHaveCSS('border-top-width', '2px');
  await expect(proof).toHaveCSS('border-left-width', '0px');
  await expect(proof).toHaveCSS('box-shadow', 'none');
});

test('Folio keeps circles round, squares pills and flattens buttons', async ({ page }) => {
  await open(page, { surface: 'folio' });
  await page.getByTestId('room').evaluate(room => room.insertAdjacentHTML('beforeend',
    '<div class="l-dial" id="dial"><span class="l-hand"></span><span class="l-hub" id="hub"></span></div>'
    + '<span class="l-status" id="status">Ready</span><span class="l-chip" id="chip">Tag</span>'
    + '<button class="l-btn" data-kind="bezel" id="bezel">Place</button><button class="l-btn" data-kind="primary" id="primary">Go</button>'));
  for (const id of ['#dial', '#hub']) await expect(page.locator(id)).toHaveCSS('border-radius', '9999px');
  expect(await page.locator('#status').evaluate(el => getComputedStyle(el, '::before').borderRadius)).toBe('9999px');
  await expect(page.locator('#chip')).toHaveCSS('border-radius', '0px');
  await expect(page.locator('#bezel')).toHaveCSS('background-image', 'none');
  await expect(page.locator('#bezel')).toHaveCSS('box-shadow', 'none');
  await expect(page.locator('#bezel')).toHaveCSS('border-top-color', 'rgb(20, 17, 24)');
  await expect(page.locator('#primary')).toHaveCSS('background-color', 'rgb(20, 17, 24)');
});

test('cards stack only in .l-stack, so rooms and panels used as grids or flex rows stay aligned', async ({ page }) => {
  await open(page);
  await page.getByTestId('room').evaluate(room => room.insertAdjacentHTML('beforeend',
    '<main class="l-room" id="grid" style="display:grid;grid-template-columns:1fr 1fr;gap:20px"><div class="l-panel">A</div><div class="l-panel">B</div></main>'
    + '<main class="l-room" id="flex" style="display:flex;gap:20px"><article class="l-panel">A</article><article class="l-panel">B</article></main>'
    + '<div class="l-panel" id="panel-grid" style="display:grid;grid-template-columns:1fr 1fr"><div class="l-panel">A</div><div class="l-panel">B</div></div>'
    + '<div class="l-stack" id="stack"><div class="l-panel">A</div><div class="l-panel">B</div></div>'));
  for (const id of ['#grid', '#flex', '#panel-grid']) {
    const tops = await page.locator(`${id} > .l-panel`).evaluateAll(panels => panels.map(panel => panel.getBoundingClientRect().top));
    expect(tops[0]).toBe(tops[1]);
    await expect(page.locator(`${id} > .l-panel`).nth(1)).toHaveCSS('margin-top', '0px');
  }
  const gap = await page.locator('#stack > .l-panel').evaluateAll(([a, b]) => b.getBoundingClientRect().top - a.getBoundingClientRect().bottom);
  expect(gap).toBeCloseTo(16, 1);
});

test('dial forms follow the nearest mode and colour the hand with the form', async ({ page }) => {
  await open(page, { mode: 'day' });
  await page.getByTestId('room').evaluate(room => room.insertAdjacentHTML('beforeend',
    '<div class="l-dial" data-form="round" id="day-dial" style="--dial-part:.4"><span class="l-trail"></span><span class="l-hand"></span><span class="l-hub"></span></div>'
    + '<div data-mode="night"><div class="l-dial" data-form="round" id="night-dial" style="--dial-part:.4"><span class="l-trail"></span><span class="l-hand"></span><span class="l-hub"></span></div></div>'));
  expect(await prop(page.locator('#day-dial'), '--l-dial-d')).toBe('1');
  expect(await prop(page.locator('#night-dial'), '--l-dial-d')).toBe('0');
  const hand = await page.locator('#night-dial .l-hand').evaluate(el => getComputedStyle(el).backgroundImage);
  expect(hand).not.toContain('rgb(201, 168, 106)');
  expect(hand).toMatch(/linear-gradient/);
  expect(await page.locator('#night-dial .l-trail').evaluate(el => getComputedStyle(el).filter)).toMatch(/drop-shadow/);
  await page.getByTestId('room').evaluate(room => room.insertAdjacentHTML('beforeend',
    '<div class="l-dial" data-form="legacy" id="legacy-dial"><span class="l-hand" style="--dial-turn:60deg"></span><span class="l-hub"></span></div>'));
  expect(await page.locator('#legacy-dial').evaluate(el => getComputedStyle(el, '::before').content)).not.toBe('none');
  expect(await page.locator('#legacy-dial .l-hand').evaluate(el => getComputedStyle(el).transform)).not.toBe('none');
  expect(await prop(page.locator('#legacy-dial'), '--l-dial-d')).toBe('');
});

test('listbox selects keep the platform appearance', async ({ page }) => {
  await open(page);
  await page.getByTestId('room').evaluate(room => room.insertAdjacentHTML('beforeend',
    '<select class="l-select" id="list" size="4"><option>One</option><option>Two</option></select>'
    + '<select class="l-select" id="many" multiple><option>One</option></select>'
    + '<select class="l-select" id="single" size="1"><option>One</option></select>'));
  for (const id of ['#list', '#many']) {
    await expect(page.locator(id)).not.toHaveCSS('appearance', 'none');
    expect(await page.locator(id).evaluate(el => getComputedStyle(el).backgroundImage)).not.toMatch(/linear-gradient/);
  }
  await expect(page.locator('#single')).toHaveCSS('appearance', 'none');
});

test('the fixed app bar reserves its own height, sits at inline start in RTL and leaves print', async ({ page }) => {
  const markup = '<nav class="l-app-nav" id="nav" aria-label="Sections">'
    + ['Today', 'A much longer section label', 'Places', 'Settings'].map((label, i) => `<a href="#"${i ? '' : ' aria-current="page"'}><span class="l-app-nav-icon" aria-hidden="true"></span><span>${label}</span></a>`).join('')
    + '</nav><main class="l-app-main" id="main"><p>Content</p></main>';
  await page.setViewportSize({ width: 360, height: 700 });
  await open(page);
  await page.getByTestId('room').evaluate((room, html) => room.insertAdjacentHTML('beforeend', html), markup);
  const sizes = await page.evaluate(() => ({ bar: document.querySelector('#nav').getBoundingClientRect().height, reserved: parseFloat(getComputedStyle(document.querySelector('#main')).paddingBottom) }));
  expect(sizes.bar).toBeLessThanOrEqual(sizes.reserved + 0.5);
  await page.setViewportSize({ width: 1200, height: 800 });
  await page.evaluate(() => { document.documentElement.dir = 'rtl'; });
  const rtl = await page.evaluate(() => ({ right: document.querySelector('#nav').getBoundingClientRect().right, width: innerWidth - (document.documentElement.clientWidth < innerWidth ? innerWidth - document.documentElement.clientWidth : 0), padRight: getComputedStyle(document.querySelector('#main')).paddingRight, padLeft: getComputedStyle(document.querySelector('#main')).paddingLeft }));
  expect(Math.abs(rtl.right - rtl.width)).toBeLessThan(1);
  expect(rtl.padRight).toBe('88px');
  expect(rtl.padLeft).toBe('0px');
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('#nav')).toBeHidden();
  await expect(page.locator('#main')).toHaveCSS('padding-right', '0px');
});

test('the select draws a padded arrow and keeps it when invalid', async ({ page }) => {
  await open(page);
  await page.getByTestId('room').evaluate(room => room.insertAdjacentHTML('beforeend',
    '<select class="l-select" id="pick" aria-invalid="true"><option>One</option></select>'));
  const select = page.locator('#pick');
  await expect(select).toHaveCSS('appearance', 'none');
  expect(await select.evaluate(el => getComputedStyle(el).backgroundImage)).toMatch(/linear-gradient/);
  expect(parseFloat(await select.evaluate(el => getComputedStyle(el).paddingRight))).toBeGreaterThan(parseFloat(await select.evaluate(el => getComputedStyle(el).paddingLeft)) * 2);
});
