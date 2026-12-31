// Everything here is an extra. The site is complete without it.
(() => {
  'use strict';
  const d = document, root = d.documentElement;
  const $ = (s, el = d) => el.querySelector(s);
  const $$ = (s, el = d) => [...el.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const show = (el) => { if (el) el.hidden = false; };

  // Light and dark
  const system = matchMedia('(prefers-color-scheme: dark)');
  const isDark = () => (root.dataset.theme ? root.dataset.theme === 'dark' : system.matches);
  const themeButton = $('[data-theme-toggle]');
  if (themeButton) {
    const name = () => { $('[data-theme-label]').textContent = isDark() ? 'Switch to the light theme' : 'Switch to the dark theme'; };
    themeButton.addEventListener('click', () => {
      root.dataset.theme = isDark() ? 'light' : 'dark';
      try { localStorage.setItem('theme', root.dataset.theme); } catch { /* private window */ }
      name();
    });
    system.addEventListener('change', name);
    name();
    show(themeButton);
  }

  // The header is see-through while the home page is at the top
  if ($('[data-hero]')) {
    const top = () => root.classList.toggle('at-top', scrollY < 30);
    addEventListener('scroll', top, { passive: true });
    top();
  }

  // Copy buttons
  const copy = async (text, button) => {
    try { await navigator.clipboard.writeText(text); } catch {
      const t = d.createElement('textarea');
      t.value = text; t.className = 'sr'; d.body.append(t); t.select(); d.execCommand('copy'); t.remove();
    }
    const label = $('span', button), old = button.dataset.label ??= label.textContent;
    label.textContent = 'Copied';
    clearTimeout(button.timer);
    button.timer = setTimeout(() => { label.textContent = old; }, 1800);
  };
  window.copyText = copy;
  $$('[data-copy]').forEach((b) => { show(b); b.addEventListener('click', () => copy(b.dataset.copy, b)); });
  $$('[data-copy-code]').forEach((b) => { show(b); b.addEventListener('click', () => copy($('pre', b.closest('.codebox')).textContent, b)); });
  $$('[data-print]').forEach((b) => { show(b); b.addEventListener('click', () => print()); });

  // Larger screenshots
  const box = $('[data-zoom-box]');
  if (box?.showModal) {
    const big = d.createElement('img');
    $('p', box).before(big);
    $$('a[data-zoom]').forEach((a) => a.addEventListener('click', (e) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      const text = a.dataset.alt || $('img', a).alt;
      big.src = a.href; big.alt = text;
      $('p', box).textContent = text;
      box.showModal();
    }));
    box.addEventListener('click', (e) => { if (e.target === box) box.close(); });
  }

  // Filters for case studies, certificates and reviews. The choice stays in the address, so Back works.
  $$('[data-filter]').forEach((bar) => {
    const key = bar.dataset.filter, buttons = $$('button', bar);
    const box = $('[data-filter-list]', bar.parentElement), items = [...box.children], status = $('[data-filter-status]', bar.parentElement);
    const apply = (value) => {
      let n = 0;
      box.classList.toggle('filtered', Boolean(value));
      buttons.forEach((b) => b.setAttribute('aria-pressed', b.dataset.value === value));
      items.forEach((it) => { it.hidden = value && !it.dataset[key].split(' ').includes(value); n += !it.hidden; });
      return n;
    };
    bar.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      status.textContent = `${apply(b.dataset.value)} shown`;
      history.replaceState(null, '', b.dataset.value ? `#only=${b.dataset.value}` : location.href.split('#')[0]);
    });
    const from = /^#only=([\w-]+)$/.exec(location.hash)?.[1];
    if (from && buttons.some((b) => b.dataset.value === from)) apply(from);
    show(bar);
  });

  // Find a skill
  const finder = $('[data-skill-finder]');
  if (finder) {
    const input = $('input', finder), rows = $$('.skill-group li'), groups = $$('.skill-group'), status = $('[data-skill-status]'), none = $('[data-skill-none]');
    let level = '';
    const apply = () => {
      const words = input.value.toLowerCase().split(/[\s,]+/).filter(Boolean);
      let n = 0;
      rows.forEach((r) => { r.hidden = Boolean((level && r.dataset.level !== level) || (words.length && !words.every((w) => r.dataset.words.includes(w)))); n += !r.hidden; });
      groups.forEach((g) => { g.hidden = !$('li:not([hidden])', g); });
      none.hidden = n > 0;
      status.textContent = `${n} ${n === 1 ? 'skill' : 'skills'} shown`;
    };
    input.addEventListener('input', apply);
    $('.filters', finder).addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      level = b.dataset.value;
      $$('button', finder).forEach((x) => x.setAttribute('aria-pressed', x === b));
      apply();
    });
    show(finder);
  }

  // Questions open when a link points at them
  const openTarget = () => { const el = location.hash.length > 1 && d.getElementById(decodeURIComponent(location.hash.slice(1))); if (el?.matches?.('details')) el.open = true; };
  addEventListener('hashchange', openTarget);
  openTarget();

  // What time it is for Ali
  const { zone: HOME, city: CITY } = d.body.dataset;
  const offset = (zone, now = new Date()) => {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: zone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' }).formatToParts(now).map((x) => [x.type, Number(x.value)]));
    return Math.round(((Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - Math.floor(now / 6e4) * 6e4) / 36e5) * 4) / 4;
  };
  const mine = Intl.DateTimeFormat().resolvedOptions().timeZone;
  $$('[data-now]').forEach((el) => {
    const tick = () => {
      const diff = offset(HOME) - offset(mine), h = Math.abs(diff);
      const say = (o) => new Intl.DateTimeFormat('en-US', { timeZone: HOME, ...o }).format(new Date()), time = `${say({ hour: 'numeric', minute: '2-digit' })} on ${say({ weekday: 'long' })}`;
      el.textContent = `It's ${time} in ${CITY}, ${diff ? `${h < 1 ? `${h * 60} minutes` : `${h} ${h === 1 ? 'hour' : 'hours'}`} ${diff > 0 ? 'ahead of' : 'behind'} you` : 'the same as your time'}.`.replace("It's", 'It\u2019s');
    };
    tick(); setInterval(tick, 20000); show(el);
  });
  const hours = $('[data-hours]');
  if (hours) {
    const say = (h) => { const t = ((h % 24) + 24) % 24, m = Math.round((t % 1) * 60); return `${Math.floor(t) % 12 || 12}${m ? `:${String(m).padStart(2, '0')}` : ''} ${t < 12 ? 'AM' : 'PM'}`; };
    const set = (li) => {
      const a = 9 - offset(li.dataset.zone) + offset(HOME);
      $('i', li).style.setProperty('--a', (((a - 8) % 24) + 24) % 24);
      $('.is', li).textContent = `${say(a)} to ${say(a + 8)}`;
    };
    const rows = $$('[data-zone]', hours), own = rows.find((r) => r.dataset.zone === mine);
    if (own) own.classList.add('you');
    else if (mine && mine.includes('/') && mine !== HOME) {
      const li = rows[0].cloneNode(true);
      li.dataset.zone = mine; li.classList.add('you'); const city = mine.split('/').pop().replace(/_/g, ' ');
      $('b', li).textContent = { Calcutta: 'Kolkata', Saigon: 'Ho Chi Minh City', Katmandu: 'Kathmandu', Kiev: 'Kyiv', Rangoon: 'Yangon' }[city] ?? city;
      hours.prepend(li); rows.push(li);
    }
    rows.forEach(set);
  }

  // Message helper: opens the visitor's own email or WhatsApp with the text ready
  const compose = $('[data-compose]');
  if (compose) {
    const text = () => { const who = $('#c-name').value.trim(), msg = $('#c-text').value.trim(); return [`Hi Ali,`, msg, who && `${who}`].filter(Boolean).join('\n\n'); };
    compose.addEventListener('submit', (e) => { e.preventDefault(); location.href = `mailto:${compose.dataset.compose}?subject=${encodeURIComponent($('#c-about').value)}&body=${encodeURIComponent(text())}`; });
    $('[data-wa]', compose).addEventListener('click', () => open(`${compose.dataset.chat}?text=${encodeURIComponent(`${$('#c-about').value}\n\n${text()}`)}`, '_blank', 'noopener'));
    show(compose);
  }

  // The job post box on the home page hands its text to the match page, inside this browser only
  const mini = $('[data-match-mini]');
  if (mini) mini.addEventListener('submit', (e) => { e.preventDefault(); try { sessionStorage.setItem('job-post', $('textarea', mini).value); } catch { /* private window */ } location.href = mini.dataset.matchMini; });

  // Videos: chapters, transcript, and captions even where the caption file can't be loaded
  $$('.video').forEach((wrap) => {
    const v = $('video', wrap), track = $('track', v), lines = $$('.transcript [data-seek]', wrap), big = $('[data-big-play]', wrap);
    // A clear button over a clean picture. The normal controls appear as soon as it plays.
    const start = () => { if (!v.controls) { v.play().catch(() => { v.controls = true; }); v.focus(); } };
    v.controls = false;
    show(big);
    big.addEventListener('click', start); v.addEventListener('click', start);
    v.addEventListener('play', () => { v.controls = true; big.remove(); }, { once: true });
    wrap.addEventListener('click', (e) => {
      const b = e.target.closest('[data-seek]');
      if (!b) return;
      v.currentTime = Number(b.dataset.seek);
      v.play();
      v.scrollIntoView({ block: 'nearest' });
    });
    // ?t=71 in the address starts the video at that second. Google links to the chapters this way.
    const from = Number(new URLSearchParams(location.search).get('t'));
    if (from > 0) { v.currentTime = from; v.scrollIntoView({ block: 'center' }); }
    v.addEventListener('timeupdate', () => { const t = v.currentTime; lines.forEach((b) => b.parentElement.classList.toggle('on', t >= b.dataset.seek && t < b.dataset.end)); });
    const own = () => {
      if (v.dataset.own) return;
      v.dataset.own = 1;
      const t = v.addTextTrack('captions', 'English', 'en');
      lines.forEach((b) => t.addCue(new VTTCue(Number(b.dataset.seek), Number(b.dataset.end), b.nextElementSibling.textContent)));
      t.mode = 'showing'; track.remove();
    };
    if (location.protocol === 'file:') own(); else track?.addEventListener('error', own);
  });

  // The example conversation on the first screen
  const sim = $('[data-sim]');
  if (sim) {
    const hero = $('[data-hero]'), clock = $('[data-clock]', sim), shop = $('[data-shop]', sim), bar = $('[data-controls]', sim), progress = $('progress', sim), label = $('[data-play-label]', sim);
    const START = 3;
    let list, items, at = 0, timer = 0, playing = false, seen = true, touched = false;
    const talk = () => { const t = d.createElement('li'); t.className = 'agent typing'; t.setAttribute('aria-hidden', 'true'); t.innerHTML = '<p><i></i><i></i><i></i></p>'; return t; };
    const stopTyping = () => $('.typing', sim)?.remove();
    const paint = () => {
      const now = items[Math.min(at, items.length - 1) - 1] ?? items[0];
      if (now.dataset.at) {
        clock.textContent = now.dataset.at;
        hero.style.setProperty('--night', now.dataset.sky);
        const [, day, h, half] = /^(\w+), (\d+):\d+ (AM|PM)$/.exec(now.dataset.at), hour = (Number(h) % 12) + (half === 'PM' ? 12 : 0);
        shop.textContent = `Office ${!/^S/.test(day) && hour >= 9 && hour < 17 ? 'open' : 'closed'}. AI assistant on.`;
      }
      progress.max = items.length; progress.value = at;
      list.scrollTo({ top: list.scrollHeight, behavior: calm.matches ? 'instant' : 'smooth' });
    };
    const state = (on) => { playing = on; bar.classList.toggle('playing', on); label.textContent = on ? 'Pause' : at >= items.length ? 'Play again' : 'Play'; };
    const reveal = () => { stopTyping(); if (at < items.length) items[at++].hidden = false; paint(); };
    const next = () => {
      clearTimeout(timer);
      if (!playing) return;
      if (at >= items.length) return state(false);
      const last = items[at - 1]?.textContent.length ?? 40, wait = Math.min(3600, 900 + last * 19);
      timer = setTimeout(() => {
        if (!seen || d.hidden) { timer = setTimeout(next, 600); return; }
        const agent = items[at].classList.contains('agent');
        if (agent) { list.append(talk()); list.scrollTo({ top: list.scrollHeight, behavior: 'smooth' }); }
        timer = setTimeout(() => { reveal(); next(); }, agent ? 850 : 0);
      }, wait);
    };
    const load = (count) => {
      clearTimeout(timer); stopTyping();
      list = $(`[data-thread="${$('input:checked', sim).value}"]`, sim);
      items = [...list.children];
      at = Math.min(count, items.length);
      items.forEach((x, i) => { x.hidden = i >= at; });
      paint();
    };
    $$('input', sim).forEach((r) => r.addEventListener('change', () => { touched = true; load(1); state(!calm.matches); next(); }));
    $('[data-play]', sim).addEventListener('click', () => { touched = true; if (!playing && at >= items.length) load(1); state(!playing); stopTyping(); clearTimeout(timer); if (playing) { reveal(); next(); } });
    $('[data-next]', sim).addEventListener('click', () => { touched = true; state(false); clearTimeout(timer); reveal(); state(false); });
    $('[data-all]', sim).addEventListener('click', () => { touched = true; clearTimeout(timer); stopTyping(); at = items.length; items.forEach((x) => { x.hidden = false; }); paint(); state(false); });
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; }, { threshold: 0.25 }).observe($('.phone', sim));
    load(START);
    show(bar); state(false);
    if (!calm.matches) setTimeout(() => { if (!touched) { state(true); next(); } }, 1400);
  }
})();
