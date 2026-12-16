  // ---- Optional "leave your email" line after a successful export (EMAIL_CAPTURE in scripts/build.mjs). ----
  // This file is not loaded on its own: when the flag is on, the build pastes it into app.js (inside the
  // same function, so it can use w, isId, NOTRACK, panel...) and calls showEmailCapture() after an export
  // that worked. With the flag off app.js is built exactly as before. Server side: functions/api/subscribe.js.
  Object.assign(ID_WORDS, {
    'Get an email when batch conversion or new formats launch (optional)': 'Beri tahu saya lewat email saat fitur konversi banyak file sekaligus atau format baru tersedia (opsional)',
    'Notify me': 'Beri tahu saya',
    Privacy: 'Privasi',
    'No thanks': 'Tidak, terima kasih',
    "Thanks! We'll email you when it launches.": 'Terima kasih! Kami akan mengirim email saat fitur itu tersedia.',
    'Please check the email address.': 'Periksa kembali alamat email Anda.',
    'Could not send. Please try again later.': 'Permintaan Anda belum terkirim. Silakan coba lagi nanti.',
  });
  const EC_KEY = 'gu_email_capture'; // "done" or "dismissed": never shown again in this browser
  const ecSeen = () => { try { return !!localStorage.getItem(EC_KEY); } catch (_) { return false; } };
  const ecRemember = (v) => { try { localStorage.setItem(EC_KEY, v); } catch (_) { /* private mode: fine */ } };
  let ecForm = null;
  function showEmailCapture() {
    if (ecForm || ecSeen()) return;
    const form = document.createElement('form');
    form.className = 'email-capture';
    form.noValidate = true;
    const label = document.createElement('label');
    label.className = 'ec-label';
    label.htmlFor = 'ec-email';
    label.textContent = w('Get an email when batch conversion or new formats launch (optional)');
    const row = document.createElement('div');
    row.className = 'ec-row';
    const input = document.createElement('input');
    input.type = 'email';
    input.id = 'ec-email';
    input.name = 'email';
    input.autocomplete = 'email';
    input.maxLength = 254;
    input.placeholder = isId ? 'nama@contoh.com' : 'you@example.com';
    // honeypot: hidden from people and screen readers; bots that fill every field are ignored by the server
    const trap = document.createElement('input');
    trap.type = 'text';
    trap.name = 'website';
    trap.tabIndex = -1;
    trap.autocomplete = 'off';
    trap.className = 'ec-trap';
    trap.setAttribute('aria-hidden', 'true');
    const send = document.createElement('button');
    send.type = 'submit';
    send.className = 'ec-send';
    send.textContent = w('Notify me');
    const privacy = document.createElement('a');
    privacy.href = '/privacy/#email';
    privacy.className = 'ec-privacy small';
    privacy.textContent = w('Privacy');
    if (isId) privacy.hreflang = 'en';
    const close = document.createElement('button');
    close.type = 'button';
    close.className = 'link ec-close';
    close.setAttribute('aria-label', w('No thanks'));
    close.title = w('No thanks');
    close.textContent = '×';
    const msg = document.createElement('p');
    msg.className = 'ec-msg small';
    msg.setAttribute('role', 'status');
    msg.setAttribute('aria-live', 'polite');
    row.append(input, send, privacy, close);
    form.append(label, row, trap, msg);
    close.addEventListener('click', () => { ecRemember('dismissed'); form.remove(); });
    form.addEventListener('submit', async (ev) => {
      ev.preventDefault();
      const email = input.value.trim().toLowerCase();
      if (!email || email.length > 254 || !/^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[a-z]{2,}$/.test(email)) {
        msg.textContent = w('Please check the email address.');
        input.setAttribute('aria-invalid', 'true');
        input.focus();
        return;
      }
      input.removeAttribute('aria-invalid');
      send.disabled = true;
      msg.textContent = '';
      const thanks = () => {
        ecRemember('done');
        const p = document.createElement('p');
        p.className = 'email-capture ec-thanks small';
        p.setAttribute('role', 'status');
        p.textContent = w("Thanks! We'll email you when it launches.");
        form.replaceWith(p);
      };
      // ?notrack (our own tests on the live site): show the whole flow but send nothing
      if (NOTRACK) return thanks();
      try {
        const r = await fetch('/api/subscribe', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, p: location.pathname, lang: isId ? 'id' : 'en', website: trap.value }),
        });
        if (r.ok) return thanks();
        msg.textContent = w(r.status === 400 ? 'Please check the email address.' : 'Could not send. Please try again later.');
      } catch (_) {
        msg.textContent = w('Could not send. Please try again later.');
      }
      send.disabled = false;
    });
    ecForm = form;
    const actions = panel.querySelector('.actions');
    (actions || status).after(form);
  }

