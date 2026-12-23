// Botón de compra con Paddle. Apagado en la web pública hasta que Paddle apruebe la cuenta real.
// Para probar el sandbox: abrir la web con ?pz=test (o desde localhost).
(function () {
  const PADDLE = {
    live:    { env: 'production', token: 'live_49c19fa1054ccbbe7777f4168a3', priceId: 'pri_01mad1r1dvy9kpp18162kzxqr0', priceIdMac: 'pri_01magy3p2g8rvr2p6pcbwpdhhx' },   // token publico del checkout (por diseno) y precio unico US$24.99
    sandbox: { env: 'sandbox', token: 'test_d63a5e339300cb1a73c7d30bd51', priceId: 'pri_01maaqxs25j6b7x5wyxbeajx8h', priceIdMac: '' },
  };
  const testMode = /[?&]pz=test\b/.test(location.search) || /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  const cfg = testMode ? PADDLE.sandbox : PADDLE.live;
  // La venta publica se abre cambiando PUBLIC_SALE a true. Mientras sea false, el boton solo aparece con ?paddle=1 (para pruebas del dueno).
  const PUBLIC_SALE = true;
  if (!testMode && !PUBLIC_SALE && !/[?&]paddle=1\b/.test(location.search)) return;
  if (!cfg.token || !cfg.priceId) return;                       // sin credenciales reales: la web sigue solo con la prueba gratis

  const lang = () => (document.documentElement.lang === 'en' ? 'en' : 'es');
  const T = { es: 'Comprar para ', en: 'Buy for ' }, NAME = { win: 'Windows', mac: 'Mac' };
  // Cada sistema tiene su licencia y su precio; sin su precio, ese botón no aparece
  const priceOf = (os) => (os === 'mac' ? cfg.priceIdMac : cfg.priceId);
  let cop = '';                                                 // precio en pesos si Paddle ubica al visitante en Colombia
  function paint() {
    document.querySelectorAll('[data-buy]').forEach((b) => { b.textContent = T[lang()] + NAME[b.dataset.buy]; });
    if (!cop) return;
    document.querySelectorAll('[data-amount]').forEach((n) => { n.textContent = cop; n.parentNode.querySelector('small').textContent = 'COP $'; });
    document.querySelectorAll('.big > b').forEach((b) => { b.textContent = '$' + cop + ' COP'; });
  }
  function open(os) {
    if (!window.Paddle || !priceOf(os)) return;
    Paddle.Checkout.open({
      items: [{ priceId: priceOf(os), quantity: 1 }],
      settings: { displayMode: 'overlay', theme: 'dark', locale: lang(), successUrl: location.origin + '/gracias.html' },
    });
  }
  const s = document.createElement('script');
  s.src = 'https://cdn.paddle.com/paddle/v2/paddle.js';
  s.onload = () => {
    if (cfg.env === 'sandbox') Paddle.Environment.set('sandbox');
    Paddle.Initialize({ token: cfg.token });
    document.querySelectorAll('[data-buy-note]').forEach((n) => { n.hidden = !priceOf(n.dataset.buyNote); });
    document.querySelectorAll('[data-buy]').forEach((b) => { b.hidden = !priceOf(b.dataset.buy); b.addEventListener('click', (e) => { e.preventDefault(); open(b.dataset.buy); }); });
    paint();
    Paddle.PricePreview({ items: [{ priceId: cfg.priceId, quantity: 1 }] }).then((r) => {
      if (r.data.currencyCode !== 'COP') return;
      cop = Math.round(Number(r.data.details.lineItems[0].totals.total) / 100).toLocaleString('es-CO');
      window.PZ_COP = cop;                                       // lo usa el asistente de ayuda (chat.js)
      paint();
    }).catch(() => { });                                        // si falla, queda el precio en dolares
    new MutationObserver(paint).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  };
  document.head.appendChild(s);
})();
