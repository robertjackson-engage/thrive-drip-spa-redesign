// Use Central time at all five lounges. Stale links return to the evergreen page.
(() => {
  const byId = id => document.getElementById(id);
  if (!byId('hz-banner')) return;
  const local = new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Chicago',year:'numeric',month:'2-digit',day:'2-digit'});
  const section = byId('holidaze');
  const schedule = byId('hz-schedule');
  const offers = schedule ? [...schedule.children] : [];
  const past = byId('hz-past');
  const book = byId('holidaze-lounges');
  const main = byId('hz-main');
  const params = new URLSearchParams(location.search);
  const fromPromo = () => location.hash === '#holidaze-lounges' || params.get('utm_campaign') === 'holidaze_2026';
  // Only forward campaign labels to the internal booking page. No identifiers or contact data.
  const tags = new URLSearchParams();
  for (const key of ['utm_source','utm_medium','utm_campaign','utm_content']) {
    const val=params.get(key);
    if (/^[a-z0-9_-]{1,64}$/i.test(val || '')) tags.set(key, val);
  }
  const booking = 'book.html' + (tags.size ? '?' + tags : '') + '#holidaze-lounges';
  document.querySelectorAll('[data-hz-book]').forEach(link => {link.href=booking});
  if (book && fromPromo()) {
    book.querySelectorAll('a[href^="https://book.thrivedripspa.com/"]').forEach(link => {
      const dest = new URL(link.href);
      tags.forEach((value, key) => dest.searchParams.set(key, value));
      link.href = dest.href;
    });
  }
  const quickBook = document.querySelectorAll('.header-cta a[href="book.html"],.sticky-cta a[href="book.html"]');
  const quickCall = document.querySelector('.sticky-cta a[href^="tel:"]');
  const originalPhone = quickCall?.getAttribute('href');
  let last;
  function update() {
    const date = local.format(new Date());
    const active = date >= '2026-12-12' && date <= '2026-12-23';
    if (book) book.hidden = !active || !fromPromo();
    if (last === date) return;
    last = date;
    byId('hz-banner').hidden = !active;
    byId('hz-regular').hidden = active;
    if (!section) return;
    section.hidden = !active;
    quickBook.forEach(a => { a.href = active ? booking : 'book.html'; });
    if (quickCall) quickCall.href = active ? '#holidaze-calls' : originalPhone;
    // Don't suggest the ordinary online gift-card checkout for the in-lounge bonus.
    section.parentElement?.classList.toggle('hz-in-season', active);
    if (!active) return;
    const today = Number(date.slice(-2));
    for (const row of offers) {
      const day = Number(row.dataset.day);
      const ended = day < today;
      row.querySelector('a').hidden = ended;
      row.classList.toggle('hz-today',day===today);
      row.querySelector('time').textContent = 'Dec ' + day + (day===today?' · Today':'');
      (ended?past:schedule).append(row);
    }
    past.hidden = today===12;
    main.href = today===20 ? '#holidaze-calls' : booking;
    main.textContent = today===20 ? 'Call a lounge →' : 'Book now →';
  }
  function focusLink() {
    update();
    const id = location.hash.slice(1);
    if (!/^(dec-1[2-9]|dec-2[0-3]|holidaze-(calls|lounges))$/.test(id)) return;
    const row=byId(id);
    if (!row || row.hidden) return;
    const target=past?.contains(row) ? schedule : row;
    if (target) requestAnimationFrame(()=>target.scrollIntoView({block:'start'}));
  }
  focusLink();
  window.addEventListener('hashchange',focusLink);
  window.addEventListener('pageshow',update);
  document.addEventListener('visibilitychange',update);
  setInterval(update,30000);
})();
