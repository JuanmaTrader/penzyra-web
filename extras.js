// Secciones interactivas nuevas: ahorro frente a suscripciones, barra personalizable y grabador.
// Todo lo que muestran existe en la app real (color, tamaño, transparencia y borde de la barra; formatos, diseño, cámara y audio del grabador).
(function () {
  const lang = () => (document.documentElement.lang === 'en' ? 'en' : 'es');
  const t = (es, en) => (lang() === 'en' ? en : es);
  const $ = (s, r) => (r || document).querySelector(s);
  const I = window.BAR_ICONS || {};
  const PRICE = 24.99;
  const money = (n) => 'US$' + n.toLocaleString(lang() === 'en' ? 'en-US' : 'es-CO', { maximumFractionDigits: 0 });

  // ───────────────── Calculadora de ahorro ─────────────────
  const cm = $('#cMonth'), cy = $('#cYears');
  function calc() {
    if (!cm || !cy) return;
    const m = +cm.value, y = +cy.value, total = m * 12 * y, save = Math.round(total - PRICE);
    $('#cMonthV').textContent = money(m) + t(' al mes', ' per month');
    $('#cYearsV').textContent = y + ' ' + (y === 1 ? t('año', 'year') : t('años', 'years'));
    $('#cSubV').textContent = money(total);
    $('#cPzV').textContent = 'US$' + PRICE;
    const max = Math.max(total, PRICE);
    $('#cSubF').style.width = (total / max * 100) + '%';
    $('#cPzF').style.width = Math.max(PRICE / max * 100, 3) + '%';
    const s = $('#cSave');
    s.innerHTML = save > 0
      ? t('Te quedan ' + money(save) + ' en el bolsillo', 'You keep ' + money(save) + ' in your pocket') + '<small>' + t('Y con Penzyra las mejoras de la versión 1 van incluidas.', 'And version 1 updates are included with Penzyra.') + '</small>'
      : t('Penzyra se paga solo con un par de meses', 'Penzyra pays for itself in a couple of months') + '<small>' + t('Con más tiempo, la diferencia a tu favor crece cada mes.', 'The longer you use it, the bigger the difference in your favor.') + '</small>';
  }
  if (cm && cy) { cm.addEventListener('input', calc); cy.addEventListener('input', calc); }

  // ───────────────── Barra personalizable ─────────────────
  const CZ = { dock: 'bottom', bg: '#2b2f3a', op: 94, scale: 100, mini: false };
  const BG = ['#2b2f3a', '#101a3d', '#3a0f2e', '#0f2c1c', '#4a1117', '#f2f3f7'];
  const FULL = ['pass', 'pen', 'marker', 'neon', 'eraser', 'sep', 'color', 'sep', 'snap', 'rec', 'wb'];
  const MINI = ['pass', 'pen', 'plus'];
  const PLUS = '<svg viewBox="0 0 24 24"><path d="M6 12h12M12 6v12"/></svg>';
  const DOCKS = [['bottom', 'Abajo', 'Bottom'], ['top', 'Arriba', 'Top'], ['left', 'Izquierda', 'Left'], ['right', 'Derecha', 'Right']];
  const hex2rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const isLight = (h) => { const [r, g, b] = hex2rgb(h); return (r * 299 + g * 587 + b * 114) / 1000 > 150; };

  function renderCz() {
    const root = $('#czRoot'); if (!root) return;
    const ctl = $('#czCtl'), bar = $('#czBar');
    ctl.innerHTML =
      '<div class="grp"><span class="lab">' + t('Dónde la pones', 'Where it sits') + '</span><div class="seg">' +
      DOCKS.map((d) => '<button type="button" data-dock="' + d[0] + '" class="' + (CZ.dock === d[0] ? 'on' : '') + '">' + t(d[1], d[2]) + '</button>').join('') + '</div></div>' +
      '<div class="grp"><span class="lab">' + t('Color de la barra', 'Bar color') + '</span><div class="sw">' +
      BG.map((c) => '<button type="button" data-bg="' + c + '" style="background:' + c + '" class="' + (CZ.bg === c ? 'on' : '') + '" aria-label="' + c + '"></button>').join('') + '</div></div>' +
      '<div class="grp"><div class="rng"><label><span>' + t('Transparencia', 'Transparency') + '</span><b id="czOpV"></b></label><input class="zr" id="czOp" type="range" min="0" max="100" value="' + CZ.op + '"></div>' +
      '<div class="rng"><label><span>' + t('Tamaño', 'Size') + '</span><b id="czScV"></b></label><input class="zr" id="czSc" type="range" min="60" max="130" step="5" value="' + CZ.scale + '"></div></div>' +
      '<div class="grp"><span class="lab">' + t('Cuando no la necesitas', 'When you don’t need it') + '</span><div class="seg"><button type="button" data-mini="0" class="' + (CZ.mini ? '' : 'on') + '">' + t('Completa', 'Full') + '</button><button type="button" data-mini="1" class="' + (CZ.mini ? 'on' : '') + '">' + t('Minimizada', 'Minimized') + '</button></div></div>';
    $('#czTag').textContent = t('Vista de ejemplo: así se ve en tu escritorio', 'Sample view: how it looks on your desktop');
    $('#czFacts').innerHTML = ['Se pega sola a los bordes', 'Se oculta con un atajo (H)', 'Recuerda cómo la dejaste', 'Arranca con el computador si quieres'].map((s, i) => '<span>' + t(s, ['Snaps to the screen edges', 'Hide it with a hotkey (H)', 'Remembers how you left it', 'Starts with your computer if you want'][i]) + '</span>').join('');
    ctl.querySelectorAll('[data-dock]').forEach((b) => b.onclick = () => { CZ.dock = b.dataset.dock; paintCz(); renderCz(); });
    ctl.querySelectorAll('[data-bg]').forEach((b) => b.onclick = () => { CZ.bg = b.dataset.bg; paintCz(); renderCz(); });
    ctl.querySelectorAll('[data-mini]').forEach((b) => b.onclick = () => { CZ.mini = b.dataset.mini === '1'; paintCz(); renderCz(); });
    $('#czOp').oninput = (e) => { CZ.op = +e.target.value; paintCz(); };
    $('#czSc').oninput = (e) => { CZ.scale = +e.target.value; paintCz(); };
    paintCz();
  }
  function paintCz() {
    const bar = $('#czBar'); if (!bar) return;
    const v = CZ.dock === 'left' || CZ.dock === 'right';
    const [r, g, b] = hex2rgb(CZ.bg);
    bar.dataset.dock = CZ.dock;
    bar.className = 'czbar ' + (v ? 'v' : 'h') + (isLight(CZ.bg) ? ' light' : '');
    bar.style.background = 'rgba(' + r + ',' + g + ',' + b + ',' + (CZ.op / 100) + ')';
    bar.style.setProperty('--s', CZ.scale / 100);
    bar.style.borderColor = CZ.op < 20 ? 'rgba(255,255,255,.25)' : '';
    const set = CZ.mini ? MINI : FULL;
    bar.innerHTML = set.map((id) => id === 'sep' ? '<div class="sp"></div>' : id === 'color' ? '<div class="b"><span class="dot"></span></div>' : '<div class="b' + (id === 'pen' ? ' on' : '') + '">' + (id === 'plus' ? PLUS : (I[id] || '')) + '</div>').join('');
    const ov = $('#czOpV'), sv = $('#czScV');
    if (ov) ov.textContent = CZ.op < 15 ? t('casi invisible', 'almost invisible') : CZ.op + ' %';
    if (sv) sv.textContent = CZ.scale + ' %';
  }

  // ───────────────── Grabador ─────────────────
  const FORMATS = [['tiktok', 'TikTok · Reels · Shorts', 'TikTok · Reels · Shorts', '9/16', '9:16'], ['ig45', 'Instagram 4:5', 'Instagram 4:5', '4/5', '4:5'], ['square', 'Cuadrado', 'Square', '1/1', '1:1'], ['yt', 'YouTube', 'YouTube', '16/9', '16:9'], ['full', 'Pantalla completa', 'Full screen', '16/9', '16:9'], ['free', 'Libre', 'Free size', '4/3', '4:3']];
  const RC = { fmt: 'tiktok', layout: 'overlay', shape: 'circle', border: 'solid', mic: true, sys: false, key: false };
  const PERSON = '<svg viewBox="0 0 100 100"><circle cx="50" cy="36" r="17"/><path d="M14 100c0-22 16-36 36-36s36 14 36 36z"/></svg>';

  function renderRc() {
    const root = $('#rcRoot'); if (!root) return;
    const fixed = !['full', 'free'].includes(RC.fmt);
    if (!fixed && RC.layout !== 'overlay') RC.layout = 'overlay';
    const grp = (lab, html) => '<div class="grp"><span class="lab">' + lab + '</span>' + html + '</div>';
    const opts = (key, list) => '<div class="chipset">' + list.map((o) => '<button type="button" class="opt ' + (RC[key] === o[0] ? 'on' : '') + '" data-k="' + key + '" data-v="' + o[0] + '"' + (o[2] ? ' disabled style="opacity:.35;cursor:not-allowed"' : '') + '>' + o[1] + '</button>').join('') + '</div>';
    const tg = (key, label) => '<div class="tg"><span>' + label + '</span><button type="button" class="' + (RC[key] ? 'on' : '') + '" data-tg="' + key + '" aria-label="' + label + '"></button></div>';
    $('#rcCtl').innerHTML =
      grp(t('Formato del vídeo', 'Video format'), opts('fmt', FORMATS.map((f) => [f[0], t(f[1], f[2]) + (f[4] && f[0] !== 'full' && f[0] !== 'free' ? ' ' : '')]))) +
      grp(t('Diseño', 'Layout'), opts('layout', [['overlay', t('Cámara encima', 'Camera on top')], ['screenTop', t('Pantalla arriba, cámara abajo', 'Screen above, camera below'), !fixed], ['camTop', t('Cámara arriba, pantalla abajo', 'Camera above, screen below'), !fixed]])) +
      grp(t('Tu cámara', 'Your camera'), opts('shape', [['circle', t('Círculo', 'Circle')], ['square', t('Cuadrado', 'Square')], ['rect', t('Rectángulo', 'Rectangle')]]) + '<div style="height:10px"></div>' + opts('border', [['solid', t('Borde fijo', 'Solid')], ['spin', t('Giratorio', 'Spinning')], ['rainbow', t('Arcoíris', 'Rainbow')], ['pulse', t('Pulso', 'Pulse')]])) +
      grp(t('Sonido y fondo', 'Sound and background'), tg('mic', t('Mi micrófono', 'My microphone')) + tg('sys', t('Sonido del computador', 'Computer sound')) + tg('key', t('Quitar mi fondo (pantalla verde)', 'Remove my background (green screen)')));
    $('#rcCtl').querySelectorAll('[data-k]').forEach((b) => b.onclick = () => { RC[b.dataset.k] = b.dataset.v; renderRc(); });
    $('#rcCtl').querySelectorAll('[data-tg]').forEach((b) => b.onclick = () => { RC[b.dataset.tg] = !RC[b.dataset.tg]; renderRc(); });

    const f = FORMATS.find((x) => x[0] === RC.fmt);
    const frame = $('#rcFrame');
    frame.style.aspectRatio = f[3];
    frame.className = 'rcframe' + (RC.layout === 'screenTop' ? ' split' : RC.layout === 'camTop' ? ' split camtop' : '');
    const split = RC.layout !== 'overlay';
    const cam = '<div class="cam ' + RC.shape + ' b-' + RC.border + (RC.key ? ' chroma' : '') + '"><div class="in">' + PERSON + '</div></div>';
    frame.innerHTML =
      '<div class="rcrec">REC 00:42</div>' +
      '<div class="rcscr"><div class="tb"><i></i><i></i><i></i></div><div class="ln h"></div><div class="ln"></div><div class="ln" style="width:70%"></div><div class="ln" style="width:85%"></div><div class="ln" style="width:55%"></div><div class="ln"></div>' +
      '<svg class="draw" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M12 40 C30 28 55 30 70 36 S88 48 80 58"/></svg>' +
      (split ? '' : cam) + '</div>' +
      '<div class="rcsplit">' + (split ? cam : '') + '</div>';
    $('#rcInfo').innerHTML =
      '<span>' + f[4] + ' · ' + (f[0] === 'full' ? t('toda la pantalla', 'whole screen') : f[0] === 'free' ? t('tamaño libre', 'free size') : t('listo para publicar', 'ready to post')) + '</span>' +
      '<span class="' + (RC.mic ? '' : 'off') + '">' + t('Micrófono', 'Microphone') + '</span><span class="' + (RC.sys ? '' : 'off') + '">' + t('Sonido del PC', 'PC sound') + '</span>' +
      '<span>' + t('Tus trazos quedan en el vídeo', 'Your strokes stay in the video') + '</span>';
  }

  function renderAll() { calc(); renderCz(); renderRc(); }
  renderAll();
  new MutationObserver(renderAll).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
})();
