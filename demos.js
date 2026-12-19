// Demos animadas de cada herramienta de Penzyra. Cada demo dibuja un fotograma completo según el tiempo t (en segundos).
// Todo es canvas 2D sin librerías: se anima solo cuando la tarjeta está a la vista.
(function () {
  const TAU = Math.PI * 2;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const ease = (v) => v < .5 ? 2 * v * v : 1 - Math.pow(-2 * v + 2, 2) / 2;
  const seg = (t, a, b) => clamp((t - a) / (b - a));           // progreso de t entre a y b
  const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };

  // ───── Página de ejemplo: ventana con título y párrafos (palabras como barras grises) ─────
  function seeded(n) { let s = n; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
  const LINES = (() => {
    const r = seeded(7), out = [];
    for (let l = 0; l < 9; l++) {
      const words = []; let x = 0;
      while (x < 0.9) { const w = 0.05 + r() * 0.09; words.push([x, w]); x += w + 0.018; }
      words[words.length - 1][1] = Math.min(words[words.length - 1][1], 0.9 - words[words.length - 1][0]);
      out.push(words);
    }
    return out;
  })();
  // Geometría de la página (en fracciones del lienzo)
  const PG = { x: .06, y: .17, w: .88, lh: .082, top: .36 };
  const lineY = (i) => PG.top + i * PG.lh;
  function page(c, w, h, opt = {}) {
    const dark = opt.dark || (c.canvas && c.canvas.dataset.dark === '1');
    c.fillStyle = dark ? '#161826' : '#eef0f6'; c.fillRect(0, 0, w, h);
    // ventana
    rr(c, w * .03, h * .05, w * .94, h * .9, 14); c.fillStyle = dark ? '#1f2234' : '#ffffff'; c.fill();
    c.fillStyle = dark ? '#2a2e45' : '#f1f2f7'; rr(c, w * .03, h * .05, w * .94, h * .08, 14); c.fill(); c.fillRect(w * .03, h * .09, w * .94, h * .04);
    ['#ff5f57', '#febc2e', '#28c840'].forEach((k, i) => { c.fillStyle = k; c.beginPath(); c.arc(w * .06 + i * 15, h * .09, 4.5, 0, TAU); c.fill(); });
    // título
    c.fillStyle = dark ? '#e9ebff' : '#2a2f45'; rr(c, w * PG.x + 6, h * .19, w * .34, h * .045, 5); c.fill();
    c.fillStyle = dark ? '#4b5072' : '#c9cde0';
    LINES.forEach((ws, i) => {
      if (opt.maxLines && i >= opt.maxLines) return;
      ws.forEach(([x, ww]) => { rr(c, w * (PG.x + x * PG.w / .9 * .94) + 6, h * lineY(i) - h * .012, w * ww * PG.w / .9 * .94, h * .026, 4); c.fill(); });
    });
  }
  const px = (w, x) => w * (PG.x + x * PG.w / .9 * .94) + 6;   // x de palabra → píxel

  // ───── Trazos ─────
  function curve(fn, n = 80) { const p = []; for (let i = 0; i <= n; i++) p.push(fn(i / n)); return p; }
  function stroke(c, pts, f, st) {
    const n = Math.max(2, Math.floor(pts.length * clamp(f)) + 1);
    c.save(); c.lineCap = st.cap || 'round'; c.lineJoin = 'round';
    if (st.glow) { c.shadowColor = st.glow; c.shadowBlur = st.blur || 18; }
    c.globalAlpha = st.alpha == null ? 1 : st.alpha;
    for (let i = 1; i < n && i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i];
      c.strokeStyle = typeof st.color === 'function' ? st.color(i / pts.length) : st.color;
      c.lineWidth = typeof st.width === 'function' ? st.width(i / pts.length) : st.width;
      c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke();
    }
    c.restore();
  }
  const tip = (c, p, col = '#fff') => { if (!p) return; c.save(); c.fillStyle = col; c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = 1.5; c.beginPath(); c.arc(p[0], p[1], 5, 0, TAU); c.fill(); c.stroke(); c.restore(); };
  const at = (pts, f) => pts[Math.min(pts.length - 1, Math.floor(clamp(f) * (pts.length - 1)))];
  const fadeOut = (t, T, d = .5) => clamp((T - t) / d);

  // ───── Demos ─────
  const D = {};
  const T0 = 6;

  D.pen = { T: 6.5, draw(c, w, h, t) {
    page(c, w, h);
    const k = fadeOut(t, this.T);
    c.globalAlpha = k;
    const cx = px(w, .0) + w * .17, cy = h * .215;
    const ring = curve((u) => [cx + Math.cos(u * TAU * 1.04 - 1.9) * (w * .22 + u * 6), cy + Math.sin(u * TAU * 1.04 - 1.9) * (h * .075 + u * 3)], 70);
    const f1 = ease(seg(t, .3, 2.2));
    stroke(c, ring, f1, { color: '#ff3b30', width: (u) => 2 + 3.5 * Math.sin(u * Math.PI) });
    const wave = curve((u) => [w * (.14 + u * .55), h * (lineY(2) + .028) + Math.sin(u * 34) * 3 * (1 - u * .4)], 90);
    const f2 = ease(seg(t, 2.6, 4.6));
    stroke(c, wave, f2, { color: '#2f6bff', width: (u) => 2.4 + 2 * Math.abs(Math.sin(u * 11)) });
    const arrow = curve((u) => [w * (.8 - u * .12), h * (.62 + u * .08)], 20);
    stroke(c, arrow, ease(seg(t, 4.8, 5.4)), { color: '#34c759', width: 4 });
    tip(c, at(f2 < 1 && f2 > 0 ? wave : ring, f2 > 0 && f2 < 1 ? f2 : f1 < 1 ? f1 : 1));
    c.globalAlpha = 1;
  } };

  D.marker = { T: 6, draw(c, w, h, t) {
    page(c, w, h);
    c.globalAlpha = fadeOut(t, this.T);
    [[1, .1, .8], [2, .1, .55], [4, .12, .85]].forEach(([line, a, b], i) => {
      const f = ease(seg(t, .3 + i * 1.5, 1.6 + i * 1.5));
      const y = h * lineY(line);
      c.save(); c.globalAlpha *= .45; c.fillStyle = ['#ffe14d', '#7dffb1', '#ff9ad5'][i];
      c.fillRect(w * a, y - h * .028, w * (b - a) * f, h * .055); c.restore();
    });
    c.globalAlpha = 1;
  } };

  D.reader = { T: 8, draw(c, w, h, t) {
    page(c, w, h);
    c.globalAlpha = fadeOut(t, this.T);
    // la banda solo cubre las palabras: se salta los huecos y los márgenes
    const lines = [2, 3, 4];
    lines.forEach((li, i) => {
      const f = ease(seg(t, .4 + i * 1.7, 1.9 + i * 1.7));
      const lim = f * 0.9;
      LINES[li].forEach(([x, ww]) => {
        const vis = clamp((lim - x) / ww);
        if (vis <= 0) return;
        c.save(); c.globalAlpha *= .5; c.fillStyle = '#ffd23f';
        rr(c, px(w, x) - 3, h * lineY(li) - h * .022, w * ww * PG.w / .9 * .94 * vis + 6, h * .048, 4); c.fill(); c.restore();
      });
    });
    // cursor que pasa por encima
    const total = seg(t, .4, 6.6), li = Math.min(2, Math.floor(total * 3)), within = (total * 3) % 1;
    if (total > 0 && total < 1) tip(c, [px(w, within * .9), h * lineY(lines[li])], '#ffd23f');
    c.fillStyle = 'rgba(255,255,255,.92)'; c.font = '600 ' + Math.max(10, w * .025) + 'px system-ui';
    c.globalAlpha = 1;
  } };

  D.neon = { T: 6, draw(c, w, h, t) {
    page(c, w, h, { dark: true });
    c.globalAlpha = fadeOut(t, this.T);
    const bolt = curve((u) => {
      const pts = [[.18, .3], [.3, .62], [.36, .42], [.5, .74], [.58, .5], [.7, .68], [.82, .32]];
      const s = u * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(s)), r = s - i;
      return [w * (pts[i][0] + (pts[i + 1][0] - pts[i][0]) * r), h * (pts[i][1] + (pts[i + 1][1] - pts[i][1]) * r)];
    }, 60);
    const f = ease(seg(t, .4, 3.4));
    stroke(c, bolt, f, { color: 'rgba(25,230,255,.35)', width: 16, glow: '#19e6ff', blur: 30 });
    stroke(c, bolt, f, { color: '#9ff6ff', width: 5, glow: '#19e6ff', blur: 14 });
    stroke(c, bolt, f, { color: '#ffffff', width: 2 });
    const ring = curve((u) => [w * .5 + Math.cos(u * TAU) * w * .38, h * .5 + Math.sin(u * TAU) * h * .36], 80);
    const f2 = ease(seg(t, 3.5, 5.2));
    stroke(c, ring, f2, { color: '#ff4de1', width: 4, glow: '#ff4de1', blur: 20 });
    c.globalAlpha = 1;
  } };

  D.rainbow = { T: 6, draw(c, w, h, t) {
    page(c, w, h);
    c.globalAlpha = fadeOut(t, this.T);
    const sp = curve((u) => [w * (.12 + u * .76), h * (.55 + Math.sin(u * 11) * .17 * (1 - Math.abs(u - .5) * .8))], 120);
    const f = ease(seg(t, .4, 4.6));
    stroke(c, sp, f, { color: (u) => `hsl(${(u * 360 + t * 90) % 360} 95% 55%)`, width: 11 });
    tip(c, at(sp, f));
    c.globalAlpha = 1;
  } };

  D.laser = { T: 7, draw(c, w, h, t) {
    page(c, w, h);
    const path = curve((u) => [w * (.2 + .6 * (.5 + .5 * Math.sin(u * 5.2 - 1))), h * (.3 + .45 * (.5 + .5 * Math.sin(u * 7.4)))], 160);
    const f = ease(seg(t, .3, 5.6));
    const n = Math.floor(f * (path.length - 1));
    for (let i = Math.max(0, n - 36); i <= n; i++) {
      const a = 1 - (n - i) / 36, p = path[i];
      c.save(); c.globalAlpha = a * .9; c.fillStyle = '#ff2a2a'; c.shadowColor = '#ff2a2a'; c.shadowBlur = 16;
      c.beginPath(); c.arc(p[0], p[1], 3 + a * 5, 0, TAU); c.fill(); c.restore();
    }
    if (f > 0 && f < 1) { const p = path[n]; c.save(); c.fillStyle = '#fff'; c.beginPath(); c.arc(p[0], p[1], 3.5, 0, TAU); c.fill(); c.restore(); }
  } };

  D.eraser = { T: 7, draw(c, w, h, t) {
    page(c, w, h);
    const strokes = [
      { pts: curve((u) => [w * (.14 + u * .3), h * (.27 + Math.sin(u * 9) * .03)], 40), col: '#ff3b30' },
      { pts: curve((u) => [w * (.2 + u * .5), h * (.5 + Math.sin(u * 7) * .04)], 40), col: '#2f6bff' },
      { pts: curve((u) => [w * (.5 + u * .3), h * (.72 - u * .1)], 30), col: '#34c759' },
    ];
    const times = [2.2, 3.4, 4.6];
    strokes.forEach((s, i) => { const k = clamp(1 - seg(t, times[i], times[i] + .25)); if (k > 0) { c.globalAlpha = k; stroke(c, s.pts, 1, { color: s.col, width: 5 }); c.globalAlpha = 1; } });
    const targets = [[.3, .27], [.45, .5], [.65, .67]];
    const u = seg(t, 1.2, 5.2) * (targets.length - 1) + 0, i = Math.min(targets.length - 2, Math.floor(u)), r = u - i;
    if (t > 1.2 && t < 5.6) {
      const p = [w * (targets[i][0] + (targets[i + 1][0] - targets[i][0]) * ease(r)), h * (targets[i][1] + (targets[i + 1][1] - targets[i][1]) * ease(r))];
      c.save(); c.strokeStyle = '#fff'; c.lineWidth = 2; c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 6; c.beginPath(); c.arc(p[0], p[1], 14, 0, TAU); c.stroke(); c.restore();
    }
  } };

  D.shapes = { T: 7.5, draw(c, w, h, t) {
    page(c, w, h);
    c.globalAlpha = fadeOut(t, this.T);
    const col = '#ff7a00';
    // rectángulo
    const R = [[.12, .24], [.4, .24], [.4, .46], [.12, .46], [.12, .24]].map(([x, y]) => [w * x, h * y]);
    stroke(c, curve((u) => { const s = u * 4, i = Math.min(3, Math.floor(s)), r = s - i; return [R[i][0] + (R[i + 1][0] - R[i][0]) * r, R[i][1] + (R[i + 1][1] - R[i][1]) * r]; }, 60), ease(seg(t, .3, 1.7)), { color: col, width: 4 });
    // elipse
    stroke(c, curve((u) => [w * .68 + Math.cos(u * TAU - 1.6) * w * .17, h * .36 + Math.sin(u * TAU - 1.6) * h * .15], 70), ease(seg(t, 1.9, 3.3)), { color: '#2f6bff', width: 4 });
    // flecha
    const a = [w * .2, h * .78], b = [w * .55, h * .62];
    const f = ease(seg(t, 3.5, 4.6));
    stroke(c, [a, [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]], 1, { color: '#34c759', width: 4 });
    if (f >= 1) { const ang = Math.atan2(b[1] - a[1], b[0] - a[0]), L = 22; stroke(c, [[b[0] - L * Math.cos(ang - .45), b[1] - L * Math.sin(ang - .45)], b, [b[0] - L * Math.cos(ang + .45), b[1] - L * Math.sin(ang + .45)]], 1, { color: '#34c759', width: 4 }); }
    // línea
    stroke(c, [[w * .62, h * .8], [w * (.62 + .26 * ease(seg(t, 4.9, 5.9))), h * .8]], 1, { color: '#af52de', width: 4 });
    c.globalAlpha = 1;
  } };

  const PAPERS = [['#fffdf5', 'none', '#222'], ['#fffdf5', 'grid', '#2f6bff'], ['#e6e9ee', 'lines', '#c0392b'], ['#1f3a2f', 'dots', '#ffe14d'], ['#0e2238', 'grid', '#19e6ff']];
  D.board = { T: 12.5, draw(c, w, h, t) {
    const idx = Math.min(PAPERS.length - 1, Math.floor(t / 2.5)), [bg, pat, ink] = PAPERS[idx], lt = t - idx * 2.5;
    const dark = idx >= 3, g = dark ? '255,255,255' : '40,60,110';
    c.fillStyle = bg; c.fillRect(0, 0, w, h);
    c.strokeStyle = `rgba(${g},.2)`; c.lineWidth = 1; c.fillStyle = `rgba(${g},.45)`;
    const s = Math.max(22, w / 18);
    if (pat === 'grid') { for (let x = 0; x < w; x += s) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } for (let y = 0; y < h; y += s) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } }
    if (pat === 'lines') { c.strokeStyle = `rgba(${g},.28)`; for (let y = s; y < h; y += s * 1.15) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } }
    if (pat === 'dots') for (let x = s / 2; x < w; x += s) for (let y = s / 2; y < h; y += s) { c.beginPath(); c.arc(x, y, 1.6, 0, TAU); c.fill(); }
    // un esquema dibujado a mano
    const box = (x, y, bw, bh) => { const R = [[x, y], [x + bw, y], [x + bw, y + bh], [x, y + bh], [x, y]].map(([a, b]) => [w * a, h * b]); return curve((u) => { const q = u * 4, i = Math.min(3, Math.floor(q)), r = q - i; return [R[i][0] + (R[i + 1][0] - R[i][0]) * r, R[i][1] + (R[i + 1][1] - R[i][1]) * r]; }, 40); };
    const st = { color: ink, width: 3.5 };
    stroke(c, box(.1, .22, .26, .2), ease(seg(lt, .1, .8)), st);
    stroke(c, box(.64, .22, .26, .2), ease(seg(lt, .6, 1.3)), st);
    stroke(c, [[w * .37, h * .32], [w * .35 + w * .27 * ease(seg(lt, 1.1, 1.6)), h * .32]], 1, st);
    stroke(c, curve((u) => [w * (.14 + u * .18), h * (.32 + Math.sin(u * 10) * .015)], 30), ease(seg(lt, .8, 1.2)), { color: ink, width: 2.5 });
    stroke(c, curve((u) => [w * (.68 + u * .18), h * (.32 + Math.sin(u * 10) * .015)], 30), ease(seg(lt, 1.2, 1.7)), { color: ink, width: 2.5 });
    stroke(c, curve((u) => [w * (.2 + u * .6), h * (.66 + Math.sin(u * 12) * .03)], 60), ease(seg(lt, 1.6, 2.4)), { color: ink, width: 3, alpha: .9 });
    // selector de papel
    PAPERS.forEach(([k], i) => { c.beginPath(); c.arc(w * .5 + (i - 2) * 26, h * .9, 9, 0, TAU); c.fillStyle = k; c.fill(); c.lineWidth = i === idx ? 3 : 1; c.strokeStyle = i === idx ? '#7c5cff' : 'rgba(128,128,128,.6)'; c.stroke(); });
  } };

  D.snip = { T: 7, draw(c, w, h, t) {
    page(c, w, h);
    const s = seg(t, 1.2, 3.6), e = ease(s), hover = t < 1.2;
    let r;
    if (hover) r = { x: w * .06, y: h * .15, w: w * .88, h: h * .8, win: true };
    else r = { x: w * .2, y: h * .3, w: w * .55 * e + 4, h: h * .4 * e + 4 };
    const done = t > 4.4;
    c.save(); c.fillStyle = 'rgba(8,8,16,.58)'; c.beginPath(); c.rect(0, 0, w, h); c.rect(r.x, r.y, r.w, r.h); c.fill('evenodd'); c.restore();
    c.save(); c.strokeStyle = '#fff'; c.lineWidth = 2; rr(c, r.x, r.y, r.w, r.h, 8); c.stroke(); c.restore();
    const label = hover ? 'Ventana detectada' : Math.round(r.w * 2.4) + ' × ' + Math.round(r.h * 2.4);
    c.save(); c.font = '600 ' + Math.max(11, w * .028) + 'px system-ui'; const tw = c.measureText(label).width + 22;
    c.fillStyle = 'rgba(18,18,26,.9)'; rr(c, r.x + r.w / 2 - tw / 2, r.y + r.h + 10, tw, 26, 13); c.fill();
    c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(label, r.x + r.w / 2, r.y + r.h + 23); c.restore();
    if (done) {   // miniatura que vuela a la esquina: copiado
      const k = ease(seg(t, 4.4, 5.2));
      c.save(); c.globalAlpha = 1 - seg(t, 6.2, 7); c.fillStyle = '#fff'; c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = 16;
      rr(c, w * (.2 + .7 * k), h * (.3 + .55 * k), w * (.55 - .3 * k), h * (.4 - .22 * k), 8); c.fill(); c.restore();
      if (k >= 1) { c.save(); c.globalAlpha = 1 - seg(t, 6.2, 7); c.fillStyle = '#34c759'; c.font = '700 ' + Math.max(12, w * .03) + 'px system-ui'; c.textAlign = 'center'; c.fillText('✓ Copiado y guardado', w * .5, h * .12); c.restore(); }
    }
    if (!done) { const p = hover ? [w * .4, h * .5] : [r.x + r.w, r.y + r.h]; c.save(); c.strokeStyle = '#fff'; c.lineWidth = 1.5; c.beginPath(); c.arc(p[0], p[1], 8, 0, TAU); c.stroke(); c.restore(); }
  } };

  D.blur = { T: 8, draw(c, w, h, t) {
    page(c, w, h);
    // datos "privados" que se van a ocultar (barras de otro color)
    c.fillStyle = '#e0526b';
    [[.12, .46, .40, .05], [.12, .545, .28, .05], [.12, .64, .50, .05]].forEach(([x, y, ww, hh]) => { rr(c, w * x, h * y, w * ww, h * hh, 4); c.fill(); });
    const zones = [[.09, .42, .50, .14, 1.0, 2.4], [.09, .61, .56, .10, 3.2, 4.4]];
    zones.forEach(([x, y, ww, hh, a, b]) => {
      const X = w * x, Y = h * y, W = w * ww, H = h * hh;
      if (t < a) return;
      const p = ease(seg(t, a, b));
      if (t < b) {   // mientras arrastra: cuadro punteado que crece
        const cw = W * p, ch = H * p;
        c.save(); c.setLineDash([6, 4]); c.strokeStyle = '#fff'; c.lineWidth = 2; rr(c, X, Y, cw, ch, 6); c.stroke(); c.restore();
        tip(c, [X + cw, Y + ch]);
      } else {       // suelta: la zona se vuelve borrón
        const k = ease(seg(t, b, b + .5)), S = Math.max(8, w * .022);
        c.save(); rr(c, X, Y, W, H, 6); c.clip();
        c.fillStyle = '#d9dcea'; c.fillRect(X, Y, W, H);
        for (let i = 0; i * S < W; i++) for (let j = 0; j * S < H; j++) {
          const v = Math.sin(i * 12.9 + j * 78.2) * 43758.5, r = v - Math.floor(v);
          c.globalAlpha = k; c.fillStyle = 'rgb(' + Math.round(150 + r * 70) + ',' + Math.round(140 + r * 60) + ',' + Math.round(175 + r * 50) + ')'; c.fillRect(X + i * S, Y + j * S, S + 1, S + 1);
        }
        c.restore();
      }
    });
    if (t > 5.2) { const k = ease(seg(t, 5.2, 6)), a = 1 - seg(t, 7.2, 8); c.save(); c.globalAlpha = k * a; c.fillStyle = '#34c759'; c.font = '700 ' + Math.max(12, w * .03) + 'px system-ui'; c.textAlign = 'center'; c.fillText('✓ Información oculta', w * .5, h * .12); c.restore(); }
  } };

  D.record = { T: 8, draw(c, w, h, t) {
    page(c, w, h);
    // marco de grabación
    c.save(); c.strokeStyle = '#ff3b30'; c.lineWidth = 2; c.setLineDash([10, 7]); rr(c, w * .06, h * .14, w * .88, h * .8, 10); c.stroke(); c.restore();
    // trazo en directo
    stroke(c, curve((u) => [w * (.16 + u * .42), h * (.48 + Math.sin(u * 8) * .03)], 50), ease(seg(t, 1.5, 4)), { color: '#ff3b30', width: 4 });
    // burbuja de cámara
    const cx = w * .8, cy = h * .72, R = h * .17;
    c.save(); c.shadowColor = 'rgba(124,92,255,.6)'; c.shadowBlur = 22;
    c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.fillStyle = '#2a2f55'; c.fill(); c.restore();
    c.save(); c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.clip();
    const g = c.createLinearGradient(0, cy - R, 0, cy + R); g.addColorStop(0, '#6b7bd6'); g.addColorStop(1, '#2a2f55'); c.fillStyle = g; c.fillRect(cx - R, cy - R, R * 2, R * 2);
    c.fillStyle = '#f2c9a5'; c.beginPath(); c.arc(cx, cy - R * .12, R * .36, 0, TAU); c.fill();
    c.fillStyle = '#23263d'; c.beginPath(); c.ellipse(cx, cy + R * .95, R * .75, R * .5, 0, 0, TAU); c.fill();
    c.restore();
    c.save(); c.lineWidth = 3; c.strokeStyle = '#fff'; c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.stroke(); c.restore();
    // indicador REC y tiempo
    const blink = Math.floor(t * 2) % 2 === 0, secs = Math.floor(t * 7.5);
    c.save(); c.fillStyle = 'rgba(18,18,26,.9)'; rr(c, w * .07, h * .17, w * .2, h * .07, 14); c.fill();
    c.fillStyle = blink ? '#ff3b30' : '#7a2a28'; c.beginPath(); c.arc(w * .095, h * .205, 6, 0, TAU); c.fill();
    c.fillStyle = '#fff'; c.font = '600 ' + Math.max(11, w * .03) + 'px system-ui'; c.textBaseline = 'middle';
    c.fillText('REC  ' + String(Math.floor(secs / 60)).padStart(2, '0') + ':' + String(secs % 60).padStart(2, '0'), w * .115, h * .207); c.restore();
    // medidor de voz
    c.save(); for (let i = 0; i < 5; i++) { const hh = (.3 + .7 * Math.abs(Math.sin(t * 6 + i * 1.3))) * h * .06; c.fillStyle = '#34c759'; rr(c, w * .27 + i * 7, h * .205 - hh / 2, 4, hh, 2); c.fill(); } c.restore();
  } };

  D.calc = { T: 8, draw(c, w, h, t) {
    c.fillStyle = '#eef0f6'; c.fillRect(0, 0, w, h);
    const cw = Math.min(w * .5, h * .78), ch = h * .86, x = (w - cw) / 2, y = (h - ch) / 2;
    c.save(); c.shadowColor = 'rgba(20,20,40,.35)'; c.shadowBlur = 24; rr(c, x, y, cw, ch, 20); c.fillStyle = '#16171f'; c.fill(); c.restore();
    c.fillStyle = '#23242f'; rr(c, x + 12, y + 12, cw - 24, ch * .22, 12); c.fill();
    const steps = [['0', ''], ['12', ''], ['12×', '12'], ['12×8', '12×8'], ['12×8', '96'], ['96+', '96'], ['96+4', '96+4'], ['96+4', '100'], ['100', '100']];
    const i = Math.min(steps.length - 1, Math.floor(t / .75));
    c.textAlign = 'right'; c.fillStyle = 'rgba(255,255,255,.5)'; c.font = '500 ' + ch * .05 + 'px system-ui'; c.fillText(steps[i][0], x + cw - 24, y + ch * .1);
    c.fillStyle = '#fff'; c.font = '700 ' + ch * .1 + 'px system-ui'; c.fillText(steps[i][1] || '0', x + cw - 24, y + ch * .2);
    const keys = ['C', '±', '%', '÷', '7', '8', '9', '×', '4', '5', '6', '−', '1', '2', '3', '+'];
    const gx = x + 12, gy = y + ch * .3, kw = (cw - 24 - 18) / 4, kh = (ch * .66 - 24) / 4;
    const hot = [['1', 12], ['2', 12], ['×', 12], ['8', 8], ['=', 8], ['+', 8], ['4', 8], ['=', 8]];
    const press = ['1', '2', '×', '8', '+', '4'][Math.min(5, Math.floor((t - .4) / 1.1))];
    keys.forEach((k, n) => {
      const kx = gx + (n % 4) * (kw + 6), ky = gy + Math.floor(n / 4) * (kh + 6), on = k === press && (t % 1.1) < .25 && t > .4 && t < 6.6;
      rr(c, kx, ky, kw, kh, 12); c.fillStyle = on ? '#7c5cff' : ['÷', '×', '−', '+'].includes(k) ? '#3a3c52' : '#2a2c3a'; c.fill();
      c.fillStyle = '#fff'; c.font = '600 ' + kh * .42 + 'px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(k, kx + kw / 2, ky + kh / 2);
    });
    c.textBaseline = 'alphabetic';
  } };

  // Hero: una "clase" con varias herramientas seguidas
  D.hero = { T: 10, draw(c, w, h, t) {
    page(c, w, h, { dark: true });
    c.globalAlpha = fadeOut(t, this.T, .7);
    // título subrayado en neón
    const ul = curve((u) => [w * (.075 + u * .36), h * (.255 + Math.sin(u * 22) * .006)], 50);
    const f1 = ease(seg(t, .5, 2));
    stroke(c, ul, f1, { color: 'rgba(25,230,255,.4)', width: 12, glow: '#19e6ff', blur: 24 });
    stroke(c, ul, f1, { color: '#bff9ff', width: 3.5 });
    // marcador sobre un párrafo
    const f2 = ease(seg(t, 2.4, 3.8));
    c.save(); c.globalAlpha *= .42; c.fillStyle = '#ffe14d'; c.fillRect(w * .1, h * lineY(1) - h * .028, w * .6 * f2, h * .055); c.restore();
    // círculo y flecha
    const ring = curve((u) => [w * .72 + Math.cos(u * TAU - 2) * w * .1, h * lineY(3) + Math.sin(u * TAU - 2) * h * .07], 60);
    stroke(c, ring, ease(seg(t, 4.2, 5.4)), { color: '#ff5470', width: 4 });
    const a = [w * .5, h * .78], b = [w * .66, h * (lineY(3) + .08)], f3 = ease(seg(t, 5.6, 6.4));
    stroke(c, [a, [a[0] + (b[0] - a[0]) * f3, a[1] + (b[1] - a[1]) * f3]], 1, { color: '#ff5470', width: 4 });
    if (f3 >= 1) { const ang = Math.atan2(b[1] - a[1], b[0] - a[0]); stroke(c, [[b[0] - 20 * Math.cos(ang - .45), b[1] - 20 * Math.sin(ang - .45)], b, [b[0] - 20 * Math.cos(ang + .45), b[1] - 20 * Math.sin(ang + .45)]], 1, { color: '#ff5470', width: 4 }); }
    // láser al final
    const lp = curve((u) => [w * (.3 + .4 * u), h * (.62 + Math.sin(u * 9) * .06)], 80), lf = ease(seg(t, 6.8, 9)), n = Math.floor(lf * 79);
    for (let i = Math.max(0, n - 24); i <= n && lf > 0 && lf < 1; i++) { const q = 1 - (n - i) / 24; c.save(); c.globalAlpha = q * .9; c.fillStyle = '#ff2a2a'; c.shadowColor = '#ff2a2a'; c.shadowBlur = 14; c.beginPath(); c.arc(lp[i][0], lp[i][1], 2 + q * 5, 0, TAU); c.fill(); c.restore(); }
    c.globalAlpha = 1;
  } };

  // ───── Motor: anima solo lo visible ─────
  function mount(cv) {
    let demo = D[cv.dataset.demo]; if (!demo) return;
    const c = cv.getContext('2d'); let w = 0, h = 0, vis = false, raf = 0, t0 = 0, reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    function size() {
      const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
      w = Math.max(10, r.width); h = Math.max(10, r.height);
      cv.width = Math.round(w * d); cv.height = Math.round(h * d); c.setTransform(d, 0, 0, d, 0, 0);
      paint(performance.now());
    }
    function paint(now) {
      const t = reduce ? demo.T * .62 : ((now - t0) / 1000) % demo.T;
      c.clearRect(0, 0, w, h); c.save(); demo.draw(c, w, h, t); c.restore();
    }
    function loop(now) { if (!vis) { raf = 0; return; } paint(now); raf = requestAnimationFrame(loop); }
    cv.addEventListener('setdemo', () => { const n = D[cv.dataset.demo]; if (!n) return; demo = n; t0 = performance.now(); if (reduce) paint(t0); else if (vis && !raf) raf = requestAnimationFrame(loop); });
    new ResizeObserver(size).observe(cv);
    new IntersectionObserver((es) => {
      vis = es[0].isIntersecting;
      if (vis && !raf && !reduce) { t0 = performance.now(); raf = requestAnimationFrame(loop); }
    }, { threshold: .2 }).observe(cv);
    size();
  }
  document.querySelectorAll('canvas[data-demo]').forEach(mount);
  window.__demos = D;
})();
