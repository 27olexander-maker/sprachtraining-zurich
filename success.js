/* 12-B · shown only after the server confirmed the stored application (sessionStorage st_reg written by form.js) */
(() => {
  let reg = null; try { reg = JSON.parse(sessionStorage.getItem('st_reg') || 'null'); } catch (e) {}
  const TTL_MS = 30 * 60 * 1000; // short-lived confirmation
  const TG = /^https:\/\/t\.me\/[A-Za-z0-9_]{5,32}\?start=[A-Za-z0-9_-]{20,64}$/;
  if (!reg || !/^[0-9a-f-]{36}$/i.test(reg.rid || '') || !(Date.now() - Number(reg.at || 0) < TTL_MS)) {
    sessionStorage.removeItem('st_reg'); location.replace('index.html#reg'); return; // no confirmed registration → back to the form
  }
  document.body.classList.add('confirmed');
  document.querySelector('.okh').focus();
  const tg = document.getElementById('tg'), btn = document.getElementById('tgbtn'), st = document.getElementById('tgstate'), ttl = document.getElementById('tgttl');
  const say = t => { st.hidden = false; st.textContent = t; };
  const ICON = btn.querySelector('svg').outerHTML;
  const setLink = url => { if (!TG.test(url)) return false; btn.href = url; btn.innerHTML = ICON + 'Підключити Telegram'; btn.onclick = null; ttl.hidden = false; return true; };
  const getLink = async ev => {
    ev.preventDefault(); btn.setAttribute('aria-disabled', 'true'); btn.textContent = 'Отримуємо посилання…';
    try {
      const r = await fetch(window.ST_CONFIG.ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: 'link', request_id: reg.rid }) });
      const o = await r.json();
      if (o.ok && o.telegram_url && TG.test(o.telegram_url)) { reg.url = o.telegram_url; reg.state = 'ISSUED'; sessionStorage.setItem('st_reg', JSON.stringify(reg)); setLink(o.telegram_url); st.hidden = true; return; }
      if (o.ok && o.link_state === 'ALREADY_CONNECTED') { tg.querySelector('h2').textContent = 'Telegram уже підключено'; btn.remove(); ttl.hidden = true; say('Повідомлення надходитимуть у бот програми.'); return; }
      throw new Error(o.code || o.link_state);
    } catch (e) { btn.removeAttribute('aria-disabled'); btn.innerHTML = ICON + 'Спробувати ще раз'; say('Не вдалося отримати посилання. Ваша заявка вже збережена — спробуйте ще раз або зачекайте: ми зв’яжемося з вами за контактом із форми.'); }
  };
  if (reg.url && setLink(reg.url)) { /* personal link ready */ }
  else if (reg.state === 'BOT_NOT_CONFIGURED' || reg.state === 'SKIPPED') { tg.hidden = true; document.getElementById('nobot').hidden = false; }
  else { ttl.hidden = true; btn.innerHTML = ICON + 'Отримати посилання'; btn.onclick = getLink; say('Заявку збережено, але посилання для Telegram не сформувалося. Натисніть, щоб отримати його ще раз.'); }
})();
