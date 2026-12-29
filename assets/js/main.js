(function () {
  var btn = document.querySelector('.menu-btn'), nav = document.getElementById('nav');
  function set(open) { nav.classList.toggle('open', open); btn.setAttribute('aria-expanded', String(open)); }
  btn.addEventListener('click', function () { set(btn.getAttribute('aria-expanded') !== 'true'); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav.classList.contains('open')) { set(false); btn.focus(); }
  });
})();

// Contact forms (Connect and Get Started): checks the fields and the captcha, then sends through Web3Forms.
(function () {
  var form = document.querySelector('.simpleform');
  if (!form) return;
  var box = form.querySelector('.captcha'), status = form.querySelector('.formstatus'), button = form.querySelector('button');
  var widget = null, contact = 'Please call (800) 801-4091 or email info@synergyrrs.com.';
  function say(text, kind) { status.textContent = text; status.className = 'formstatus ' + (kind || ''); }
  window.synergyCaptcha = function () {
    widget = window.hcaptcha.render(box, { sitekey: '50b2fe65-b00b-4b9e-ad62-3ba471098be2', size: box.clientWidth < 303 ? 'compact' : 'normal' });
  };
  var s = document.createElement('script');
  s.src = 'https://js.hcaptcha.com/1/api.js?render=explicit&onload=synergyCaptcha'; s.async = true;
  document.head.appendChild(s);
  form.addEventListener('input', function (e) { e.target.removeAttribute('aria-invalid'); });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (button.disabled) return;
    var bad = [].filter.call(form.elements, function (f) {
      var wrong = f.willValidate && (!f.validity.valid || (f.required && f.type !== 'checkbox' && !f.value.trim()));
      if (wrong) f.setAttribute('aria-invalid', 'true');
      return wrong;
    });
    if (bad.length) {
      say(bad[0].type === 'email' && bad[0].value ? 'Please enter a valid email address.' : 'Please complete the fields marked *.', 'bad');
      bad[0].focus(); return;
    }
    if (!form.dataset.key) { say('This form is not connected yet, so nothing was sent. ' + contact, 'bad'); return; }
    if (widget === null) { say('The captcha has not loaded. ' + contact, 'bad'); return; }
    if (!window.hcaptcha.getResponse(widget)) { say('Please complete the captcha.', 'bad'); return; }
    var data = new FormData(form);
    data.append('access_key', form.dataset.key);
    button.disabled = true; say('Sending...');
    fetch(form.action, { method: 'POST', body: data, headers: { Accept: 'application/json' } })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok || !j.success) throw new Error('not sent'); }); })
      .then(function () { form.reset(); say('Thank you. Your message has been sent.', 'good'); })
      .catch(function () { say('Sorry, your message could not be sent. ' + contact, 'bad'); })
      .then(function () { button.disabled = false; window.hcaptcha.reset(widget); });
  });
})();
