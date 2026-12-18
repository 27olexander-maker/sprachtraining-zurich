/* Sprachtraining Zürich · registration form · v1.0 (A2-004)
   Success is shown only after the server confirms the stored row (ok:true). No personal data in URLs or logs. */
(() => {
  const C = window.ST_CONFIG || {};
  const form = document.querySelector('#reg form'); if (!form) return;
  const started = Date.now();
  const uuid = () => (crypto.randomUUID ? crypto.randomUUID() :
    'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => { const r = crypto.getRandomValues(new Uint8Array(1))[0] % 16; return (c === 'x' ? r : (r & 3 | 8)).toString(16); }));
  // one request_id per form fill: retries and double clicks reuse it (server idempotency)
  let requestId = sessionStorage.getItem('st_rid') || uuid();
  sessionStorage.setItem('st_rid', requestId);
  const btn = form.querySelector('button[type=submit]');
  const MSG = {
    full_name: 'Вкажіть ім’я та прізвище.', contact: 'Вкажіть телефон або email — хоча б один контакт.',
    phone: 'Перевірте номер телефону, напр. +41 79 123 45 67.', email: 'Перевірте адресу email.',
    german_level: 'Оберіть рівень або «Не впевнений(-а)».', preferred_schedule: 'Оберіть один із варіантів.',
    privacy_acknowledged: 'Підтвердьте, що ознайомилися з повідомленням.'
  };
  const BANNER = {
    server: '<div class="banner srv" role="alert" tabindex="-1"><b>Не вдалося зберегти заявку</b>Схоже, сталася технічна помилка. Ваші дані залишилися у формі — натисніть кнопку ще раз за хвилину.</div>',
    busy: '<div class="banner srv" role="alert" tabindex="-1"><b>Забагато запитів</b>Спробуйте ще раз за кілька хвилин. Ваші дані залишилися у формі.</div>',
    offline: '<div class="banner off" role="alert" tabindex="-1"><b>Немає інтернет-з’єднання</b>Перевірте мережу й натисніть «Приєднатися до списку очікування» ще раз. Дані у формі збережено.</div>',
    fast: '<div class="banner srv" role="alert" tabindex="-1"><b>Перевірте дані ще раз</b>Форму надіслано дуже швидко. Перевірте поля й натисніть кнопку ще раз.</div>'
  };
  const data = () => {
    const f = new FormData(form);
    return { full_name: f.get('full_name') || '', phone: f.get('phone') || '', email: f.get('email') || '',
      german_level: f.get('german_level') || '', preferred_schedule: f.get('preferred_schedule') || '',
      privacy_acknowledged: f.get('privacy_acknowledged') === 'on', website: f.get('website') || '',
      request_id: requestId, elapsed_ms: Date.now() - started };
  };
  const clientCheck = d => {
    const e = [];
    if (d.full_name.trim().length < 2) e.push('full_name');
    const ph = d.phone.replace(/[^\d+]/g, ''), em = d.email.trim();
    if (!ph && !em) e.push('contact');
    if (ph && !/^\+?\d{9,15}$/.test(ph)) e.push('phone');
    if (em && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em)) e.push('email');
    if (!d.german_level) e.push('german_level');
    if (!d.preferred_schedule) e.push('preferred_schedule');
    if (!d.privacy_acknowledged) e.push('privacy_acknowledged');
    return e;
  };
  const clear = () => {
    form.querySelectorAll('.emsg,.errsum,.banner').forEach(n => n.remove());
    form.querySelectorAll('[aria-invalid]').forEach(n => { n.removeAttribute('aria-invalid'); n.removeAttribute('aria-describedby'); });
    form.querySelectorAll('.bad').forEach(n => n.classList.remove('bad'));
  };
  const showBanner = html => { clear(); btn.insertAdjacentHTML('afterend', html); btn.nextElementSibling.focus(); };
  const showErrors = fields => {
    clear(); if (!fields.length) return;
    const n = fields.length, word = n === 1 ? 'поле' : (n < 5 ? 'поля' : 'полів');
    form.insertAdjacentHTML('afterbegin', `<div class="errsum" role="alert" tabindex="-1"><b>Перевірте ${n} ${word}</b>Ми позначили, що потрібно виправити. Нічого з уже введеного не втрачено.</div>`);
    fields.forEach(k => {
      const name = k === 'contact' ? 'phone' : k;
      const el = form.querySelector(`[name="${name}"]`); if (!el) return;
      const box = k === 'privacy_acknowledged' ? el.closest('label') : (el.closest('fieldset') || el.closest('.fl'));
      const p = `<p class="emsg" id="e-${k}">${MSG[k]}</p>`;
      if (k === 'privacy_acknowledged') box.insertAdjacentHTML('afterend', p.replace('class="emsg"', 'class="emsg" style="margin-left:38px"'));
      else box.insertAdjacentHTML('beforeend', p);
      const targets = k === 'contact' ? form.querySelectorAll('[name=phone],[name=email]') : form.querySelectorAll(`[name="${name}"]`);
      targets.forEach(t => { t.setAttribute('aria-invalid', 'true'); t.setAttribute('aria-describedby', 'e-' + k); if (t.classList.contains('inp')) t.classList.add('bad'); });
      if (k === 'german_level' || k === 'preferred_schedule') box.querySelector('.opts').classList.add('bad');
      if (k === 'contact') box.classList.add('bad');
    });
    form.querySelector('.errsum').focus();
  };
  let busy = false;
  const setBusy = on => { busy = on; btn.setAttribute('aria-disabled', String(on)); btn.disabled = on;
    btn.innerHTML = on ? '<span class="spin" aria-hidden="true"></span>Надсилаємо заявку…' : 'Приєднатися до списку очікування'; };
  const post = async payload => {
    const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), C.TIMEOUT_MS || 20000);
    try {
      const res = await fetch(C.ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload), redirect: 'follow', signal: ctl.signal });
      return await res.json();
    } finally { clearTimeout(t); }
  };
  form.addEventListener('submit', async ev => {
    ev.preventDefault(); if (busy) return;
    const d = data(), errs = clientCheck(d); if (errs.length) return showErrors(errs);
    if (!navigator.onLine) return showBanner(BANNER.offline);
    if (!C.ENDPOINT) { console.warn('ST_CONFIG.ENDPOINT is not set'); return showBanner(BANNER.server); }
    setBusy(true);
    let out = null;
    for (let i = 0; i <= (C.RETRIES ?? 1); i++) {
      try { out = await post(d); break; }
      catch (e) { if (i < (C.RETRIES ?? 1)) await new Promise(r => setTimeout(r, 1500)); }
    }
    if (out && out.ok) {
      sessionStorage.setItem('st_reg', JSON.stringify({ rid: requestId, url: out.telegram_url || '', state: out.link_state || '', at: Date.now() }));
      sessionStorage.removeItem('st_rid');
      location.href = 'dyakuyemo.html';
      return;
    }
    setBusy(false);
    if (!out) return showBanner(navigator.onLine ? BANNER.server : BANNER.offline);
    if (out.code === 'VALIDATION') return showErrors(out.fields || []);
    if (out.code === 'BUSY') return showBanner(BANNER.busy);
    if (out.code === 'TOO_FAST') return showBanner(BANNER.fast);
    showBanner(BANNER.server);
  });
})();
