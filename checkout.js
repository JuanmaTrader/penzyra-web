// Botón de compra con Paddle. Apagado en la web pública hasta que Paddle apruebe la cuenta real.
// Para probar el sandbox: abrir la web con ?pz=test (o desde localhost).
(function () {
  const PADDLE = {
    live:    { env: 'production', token: '', priceId: '' },                                   // ← se rellena al aprobar la cuenta real
    sandbox: { env: 'sandbox', token: 'test_d63a5e339300cb1a73c7d30bd51', priceId: 'pri_01maaqxs25j6b7x5wyxbeajx8h' },
  };
  const testMode = /[?&]pz=test\b/.test(location.search) || /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  const cfg = testMode ? PADDLE.sandbox : PADDLE.live;
  if (!cfg.token || !cfg.priceId) return;                       // sin credenciales reales: la web sigue solo con la prueba gratis

  const lang = () => (document.documentElement.lang === 'en' ? 'en' : 'es');
  const T = { es: { buy: 'Comprar ahora · US$24.99', trial: 'o descarga la prueba gratis de 7 días' }, en: { buy: 'Buy now · US$24.99', trial: 'or download the free 7-day trial' } };

  function paint() {
    document.querySelectorAll('[data-buy]').forEach((b) => { b.textContent = T[lang()].buy; });
    const tb = document.getElementById('buyBtn'); if (tb) { tb.textContent = T[lang()].trial; tb.className = 'btn sec'; }
  }
  function open() {
    if (!window.Paddle) return;
    Paddle.Checkout.open({
      items: [{ priceId: cfg.priceId, quantity: 1 }],
      settings: { displayMode: 'overlay', theme: 'dark', locale: lang(), successUrl: location.origin + '/gracias.html' },
    });
  }
  const s = document.createElement('script');
  s.src = 'https://cdn.paddle.com/paddle/v2/paddle.js';
  s.onload = () => {
    if (cfg.env === 'sandbox') Paddle.Environment.set('sandbox');
    Paddle.Initialize({ token: cfg.token });
    document.querySelectorAll('[data-buy]').forEach((b) => { b.hidden = false; b.addEventListener('click', (e) => { e.preventDefault(); open(); }); });
    paint();
    new MutationObserver(paint).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  };
  document.head.appendChild(s);
})();
