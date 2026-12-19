// Barra interactiva del inicio: la misma barra de Penzyra (mismo orden y mismos iconos).
// Al elegir una herramienta, el cuadro de arriba la muestra en acción. La persona puede reordenar, ocultar y recuperar herramientas.
(function () {
  const I = window.BAR_ICONS || {};
  const cv = document.querySelector('canvas[data-demo="hero"]');
  const bar = document.getElementById('hbar'), ctl = document.getElementById('hctl');
  if (!cv || !bar || !ctl) return;

  // id → demo que se muestra, textos y atajo
  const T = {
    pass:    { demo: 'hero',    k: 'Alt+Shift+D', es: ['Modo ratón', 'Usa tu PC con normalidad: la barra no estorba. Un atajo cambia entre dibujar y usar el ratón.'], en: ['Mouse mode', 'Use your PC normally: the bar stays out of the way. One shortcut switches between drawing and using the mouse.'] },
    pen:     { demo: 'pen',     k: 'Alt+Shift+1', es: ['Pluma', 'Escribe y dibuja como en papel. Con tableta, el trazo responde a la presión.'], en: ['Pen', 'Write and draw like on paper. With a tablet, the stroke responds to pressure.'] },
    marker:  { demo: 'marker',  k: 'Alt+Shift+2', es: ['Marcador', 'Resalta lo importante con una banda translúcida que deja ver el texto.'], en: ['Marker', 'Highlight what matters with a translucent band that lets the text show through.'] },
    reader:  { demo: 'reader',  k: 'Alt+Shift+3', es: ['Resaltador de lectura', 'Sombrea solo el texto, línea a línea, mientras lees un PDF o una web.'], en: ['Reading highlighter', 'Shades only the text, line by line, as you read a PDF or a web page.'] },
    neon:    { demo: 'neon',    k: 'Alt+Shift+4', es: ['Neón', 'Trazos que brillan, visibles incluso sobre pantallas oscuras.'], en: ['Neon', 'Glowing strokes that stand out even on dark screens.'] },
    rainbow: { demo: 'rainbow', k: 'Alt+Shift+5', es: ['Arcoíris', 'Un trazo que cambia de color mientras dibujas.'], en: ['Rainbow', 'A stroke that changes color as you draw.'] },
    laser:   { demo: 'laser',   k: 'Alt+Shift+6', es: ['Láser', 'Señala sin dejar rastro: la estela se apaga sola a los segundos.'], en: ['Laser', 'Point without leaving a trace: the trail fades by itself within seconds.'] },
    eraser:  { demo: 'eraser',  k: 'Alt+Shift+7', es: ['Borrador', 'Borra el trazo que tocas sin estropear el resto del dibujo.'], en: ['Eraser', 'Erases the stroke you touch without spoiling the rest of the drawing.'] },
    color:   { demo: null,      k: 'Alt+Shift+C', es: ['Color', 'Cambia el color de lo que dibujas. Aquí, pulsa para cambiar el color de la barra.'], en: ['Color', 'Change the color of what you draw. Here, press to change the bar color.'] },
    undo:    { demo: 'eraser',  k: 'Alt+Shift+Z', es: ['Atrás', 'Deshace el último trazo o recupera lo que borraste.'], en: ['Undo', 'Undoes the last stroke or brings back what you erased.'] },
    clear:   { demo: 'eraser',  k: 'Alt+Shift+X', es: ['Borrar todo', 'Limpia la pantalla de golpe. Con Atrás lo recuperas.'], en: ['Clear all', 'Wipes the screen at once. Undo brings it back.'] },
    snap:    { demo: 'snip',    k: 'Alt+Shift+S', es: ['Recortar pantalla', 'Congela la pantalla y recorta una ventana o una zona, incluso entre monitores.'], en: ['Screen snip', 'Freezes the screen and snips a window or an area, even across monitors.'] },
    blur:    { demo: 'blur',    k: 'Alt+Shift+B', es: ['Difuminar', 'Tapa con un borrón lo que no quieres mostrar antes de compartir una captura.'], en: ['Blur', 'Cover what you don\'t want to show with a blur before sharing a screenshot.'] },
    rec:     { demo: 'record',  k: 'Alt+Shift+R', es: ['Grabadora', 'Graba tu pantalla con tu cámara y tu voz, y tus trazos quedan en el vídeo.'], en: ['Recorder', 'Record your screen with your camera and voice; your strokes end up in the video.'] },
    wb:      { demo: 'board',   k: '', es: ['Pizarra', 'Un papel para escribir y dibujar: elige color y trama (liso, cuadros, rayas, puntos).'], en: ['Whiteboard', 'A sheet to write and draw on: pick the color and pattern (plain, grid, lines, dots).'] },
    calc:    { demo: 'calc',    k: '', es: ['Calculadora', 'Una calculadora a mano, sin salir de lo que haces.'], en: ['Calculator', 'A calculator at hand, without leaving what you\'re doing.'] },
    shapes:  { demo: 'shapes',  k: '', es: ['Formas', 'Líneas, flechas, rectángulos y elipses perfectas, en Más opciones.'], en: ['Shapes', 'Perfect lines, arrows, rectangles and ellipses, under “More options”.'] },
  };
  const DEFAULT = ['pass', 'sep', 'pen', 'marker', 'reader', 'neon', 'rainbow', 'laser', 'eraser', 'sep', 'color', 'sep', 'undo', 'clear', 'snap', 'blur', 'rec', 'wb', 'sep', 'calc'];
  const HIDDEN0 = ['shapes'];
  const ACC = [['#ff5470', '#a3a8b5', '#5b6070'], ['#19c7ff', '#19c7ff', '#4b7bff'], ['#7c5cff', '#7c5cff', '#4b3bd6'], ['#34c759', '#34c759', '#1b8a3a'], ['#ffd23f', '#e0a800', '#a87900']];
  const S = { order: DEFAULT.slice(), hidden: HIDDEN0.slice(), sel: 'pen', edit: false, acc: 0 };
  try { const v = JSON.parse(localStorage.getItem('penzyra-herobar') || 'null'); if (v && Array.isArray(v.order) && Array.isArray(v.hidden)) { S.order = v.order.filter((x) => x === 'sep' || T[x]); S.hidden = v.hidden.filter((x) => T[x]); S.acc = v.acc | 0; } } catch (e) { }
  // si una versión nueva añade herramientas, se agregan al final
  for (const id of Object.keys(T)) if (id !== 'color' && !S.order.includes(id) && !S.hidden.includes(id)) S.order.push(id);
  if (!S.order.includes('color')) S.order.splice(S.order.indexOf('sep') + 1, 0, 'color');
  const save = () => { try { localStorage.setItem('penzyra-herobar', JSON.stringify({ order: S.order, hidden: S.hidden, acc: S.acc })); } catch (e) { } };
  const lang = () => (document.documentElement.lang === 'en' ? 'en' : 'es');
  const L = { es: { hint: 'Toca una herramienta de la barra y mírala en acción.', edit: 'Personalizar la barra', done: 'Listo', reset: 'Restablecer', tip: 'Arrastra los iconos para cambiar el orden. Pulsa la X roja para ocultar una herramienta.', hid: 'Herramientas ocultas (toca para volver a ponerla):', more: 'Ver detalle ↓', none: 'No hay ninguna oculta.' },
              en: { hint: 'Tap a tool on the bar and watch it in action.', edit: 'Customize the bar', done: 'Done', reset: 'Reset', tip: 'Drag the icons to change the order. Press the red X to hide a tool.', hid: 'Hidden tools (tap to bring one back):', more: 'See details ↓', none: 'Nothing is hidden.' } };

  function setDemo(id) {
    const d = T[id] && T[id].demo; if (!d) return;
    cv.dataset.demo = d; cv.dispatchEvent(new Event('setdemo'));
  }
  function acc() { const a = ACC[S.acc % ACC.length]; bar.style.setProperty('--acc', a[0]); bar.style.setProperty('--ba1', a[1]); bar.style.setProperty('--ba2', a[2]); }

  function renderBar() {
    bar.classList.toggle('edit', S.edit);
    bar.innerHTML = '';
    S.order.forEach((id) => {
      if (id !== 'sep' && S.hidden.includes(id)) return;
      if (id === 'sep') { const s = document.createElement('div'); s.className = 'sp'; s.dataset.id = 'sep'; bar.appendChild(s); return; }
      const b = document.createElement('div'); b.className = 'b' + (id === S.sel ? ' on' : ''); b.dataset.id = id; b.setAttribute('role', 'button'); b.tabIndex = 0;
      b.title = T[id][lang()][0] + (T[id].k ? ' · ' + T[id].k : '');
      b.innerHTML = id === 'color' ? '<span class="dot"></span>' : (I[id] || '');
      b.innerHTML += '<span class="x" data-x="1"><svg viewBox="0 0 10 10" width="9" height="9" aria-hidden="true"><path d="M2 2l6 6M8 2l-6 6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg></span>';
      bar.appendChild(b);
    });
    // quita separadores dobles o en los extremos
    [...bar.children].forEach((el, i, a) => { if (el.dataset.id === 'sep' && (i === 0 || i === a.length - 1 || a[i - 1].dataset.id === 'sep')) el.remove(); });
    acc();
  }

  function renderCtl() {
    const l = L[lang()], t = T[S.sel] || T.pen;
    const nm = t[lang()];
    let html = '<div class="hcap"><b>' + nm[0] + (t.k ? ' <kbd>' + t.k + '</kbd>' : '') + '</b><p>' + nm[1] + (t.demo && t.demo !== 'hero' ? '<a href="#t-' + t.demo + '">' + l.more + '</a>' : '') + '</p></div>';
    if (S.edit) {
      html += '<div class="hmuted">' + l.tip + '</div>';
      html += '<div class="hmuted">' + (S.hidden.length ? l.hid : l.none) + '</div>';
      if (S.hidden.length) html += '<div class="hrow">' + S.hidden.map((id) => '<button data-back="' + id + '">+ ' + T[id][lang()][0] + '</button>').join('') + '</div>';
      html += '<div class="hrow"><button class="on" id="hdone">' + l.done + '</button><button id="hreset">' + l.reset + '</button></div>';
    } else {
      html += '<div class="hrow"><span class="hmuted">' + l.hint + '</span><button id="hedit">' + l.edit + '</button></div>';
    }
    ctl.innerHTML = html;
  }
  function render() { renderBar(); renderCtl(); }

  // ── Elegir herramienta ──
  function pick(id) {
    if (id === 'color') { S.acc = (S.acc + 1) % ACC.length; save(); acc(); S.sel = S.sel; renderCtl(); return; }
    S.sel = id; setDemo(id);
    bar.querySelectorAll('.b').forEach((b) => b.classList.toggle('on', b.dataset.id === id));
    renderCtl();
  }

  // ── Arrastrar para reordenar (ratón, lápiz y dedo) ──
  let drag = null;
  bar.addEventListener('pointerdown', (e) => {
    const x = e.target.closest('[data-x]');
    const b = e.target.closest('.b'); if (!b) return;
    if (S.edit) {
      if (x) { S.hidden.push(b.dataset.id); if (S.sel === b.dataset.id) S.sel = 'pen'; save(); render(); e.preventDefault(); return; }
      drag = { el: b, moved: false, x0: e.clientX };
      b.setPointerCapture(e.pointerId); b.classList.add('drag');
    }
  });
  bar.addEventListener('pointermove', (e) => {
    if (!drag) return;
    drag.moved = true;
    const others = [...bar.children].filter((c) => c !== drag.el);
    let before = null;
    for (const c of others) { const r = c.getBoundingClientRect(); if (e.clientX < r.left + r.width / 2) { before = c; break; } }
    bar.insertBefore(drag.el, before);
  });
  const endDrag = () => {
    if (!drag) return;
    drag.el.classList.remove('drag');
    const ids = [...bar.children].map((c) => c.dataset.id), hid = S.order.filter((id) => id !== 'sep' && S.hidden.includes(id));
    S.order = ids.concat(hid); drag = null; save(); render();
  };
  bar.addEventListener('pointerup', endDrag); bar.addEventListener('pointercancel', endDrag);
  bar.addEventListener('click', (e) => {
    const b = e.target.closest('.b'); if (!b || S.edit) return;
    pick(b.dataset.id);
  });
  bar.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('b') && !S.edit) { e.preventDefault(); pick(e.target.dataset.id); } });

  ctl.addEventListener('click', (e) => {
    const t = e.target.closest('button'); if (!t) return;
    if (t.id === 'hedit') { S.edit = true; render(); }
    else if (t.id === 'hdone') { S.edit = false; render(); }
    else if (t.id === 'hreset') { S.order = DEFAULT.slice(); S.hidden = HIDDEN0.slice(); S.acc = 0; save(); render(); }
    else if (t.dataset.back) { S.hidden = S.hidden.filter((x) => x !== t.dataset.back); if (!S.order.includes(t.dataset.back)) S.order.push(t.dataset.back); save(); render(); }
  });

  new MutationObserver(render).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  render();
})();
