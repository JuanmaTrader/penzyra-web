// Chat de Penzyra. Derecha: asistente automatico (respuestas prediseñadas, sin IA ni coste por mensaje).
// Izquierda: formulario que envia un mensaje a soporte. Bilingue (sigue el idioma de la pagina).
(function () {
  'use strict';
  const ENDPOINT = 'https://penzyra-licencias.penzyra-licencias.workers.dev/contacto';
  const lang = () => (document.documentElement.lang === 'en' ? 'en' : 'es');
  const $ = (s, r) => (r || document).querySelector(s);
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const ICON = (p) => '<svg viewBox="0 0 24 24" aria-hidden="true">' + p + '</svg>';
  const SVG_X = ICON('<path d="M6 6l12 12M18 6L6 18"/>');
  const SVG_SEND = ICON('<path d="M4 12l16-8-6 16-3-7z"/>');
  const SVG_HELP = ICON('<circle cx="12" cy="12" r="9.5"/><path d="M9.2 9.3a2.9 2.9 0 015.6 1c0 1.9-2.8 2.3-2.8 4"/><path d="M12 17.6h.01"/>');
  const SVG_OK = ICON('<circle cx="12" cy="12" r="10"/><path d="M7.5 12.5l3 3 6-6.5"/>');
  const SVG_MAIL = ICON('<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3.5 7l8.5 6 8.5-6"/>');

  // ───────────────── Textos de la interfaz ─────────────────
  const UI = {
    es: {
      title: 'Penzyra', sub: 'Pregúntame lo que quieras sobre Penzyra',
      hello: '<p>Hola, soy <b>Penzyra</b>.</p><p>Te cuento todo sobre el programa: las herramientas, la prueba gratis, el pago y la licencia. Elige un tema o escribe tu pregunta.</p><p style="color:#a4a8c0;font-size:13px">Si no encuentro tu respuesta, puedes escribir a soporte.</p>',
      placeholder: 'Escribe tu pregunta…', send: 'Enviar', close: 'Cerrar', open: 'Abrir el asistente de Penzyra',
      tip: 'Hola, soy Penzyra. ¿Tienes dudas? Pregúntame.', helpTip: 'Escribe a soporte', helpLabel: 'Escribir a soporte',
      helpMsg: 'Claro. Escríbenos desde el botón y te respondemos por correo lo antes posible.', menu: 'Volver al menú', support: 'Escribir a soporte', more: 'Otras preguntas de este tema',
      pick: 'Elige una pregunta:', sorry: 'No encontré una respuesta clara a eso. Estas preguntas pueden ayudarte, o puedes escribir a soporte y te respondemos por correo:',
      thanks: 'De nada. ¿Algo más en lo que te ayude?', foot: 'Para algo personal, escribe a soporte con el botón de la izquierda.',
      fTitle: 'Escríbenos', fSub: 'Te respondemos por correo',
      fIntro: 'Cuéntanos tu duda o problema. Te contestamos al correo que escribas aquí.',
      fEmail: 'Tu correo', fEmail2: 'Confirma tu correo', fMsg: 'Tu mensaje', fSend: 'Enviar mensaje', fSending: 'Enviando…',
      fPriv: 'Usamos tu correo solo para responderte. <a href="privacidad.html">Privacidad</a>',
      eEmail: 'Escribe un correo válido.', eMatch: 'Los dos correos no coinciden.', eMsg: 'Cuéntanos un poco más (mínimo 10 letras).',
      eNet: 'No se pudo enviar. Revisa tu conexión e inténtalo de nuevo.', eRate: 'Demasiados envíos seguidos. Espera un minuto e inténtalo otra vez.', eGeneric: 'No se pudo enviar el mensaje. Inténtalo de nuevo en unos minutos.',
      okTitle: 'Mensaje enviado', okText: 'Te responderemos a <b>{email}</b>. Si no ves la respuesta, mira también la carpeta de correo no deseado.', again: 'Enviar otro mensaje',
    },
    en: {
      title: 'Penzyra', sub: 'Ask me anything about Penzyra',
      hello: '<p>Hi, I\'m <b>Penzyra</b>.</p><p>I can tell you about the program: the tools, the free trial, payment and your license. Pick a topic or type your question.</p><p style="color:#a4a8c0;font-size:13px">If I can\'t find your answer, you can write to support.</p>',
      placeholder: 'Type your question…', send: 'Send', close: 'Close', open: 'Open the Penzyra assistant',
      tip: 'Hi, I\'m Penzyra. Any questions? Ask me.', helpTip: 'Write to support', helpLabel: 'Write to support',
      helpMsg: 'Of course. Write to us with the button below and we will reply by email as soon as we can.', menu: 'Back to menu', support: 'Write to support', more: 'More questions on this topic',
      pick: 'Pick a question:', sorry: 'I couldn\'t find a clear answer to that. These questions may help, or you can write to support and we\'ll reply by email:',
      thanks: 'You\'re welcome. Anything else I can help with?', foot: 'For something personal, write to support with the button on the left.',
      fTitle: 'Write to us', fSub: 'We reply by email',
      fIntro: 'Tell us your question or problem. We\'ll reply to the email you write here.',
      fEmail: 'Your email', fEmail2: 'Confirm your email', fMsg: 'Your message', fSend: 'Send message', fSending: 'Sending…',
      fPriv: 'We only use your email to reply to you. <a href="privacidad.html">Privacy</a>',
      eEmail: 'Enter a valid email.', eMatch: 'The two emails don\'t match.', eMsg: 'Tell us a bit more (at least 10 characters).',
      eNet: 'Could not send. Check your connection and try again.', eRate: 'Too many messages in a row. Wait a minute and try again.', eGeneric: 'The message could not be sent. Please try again in a few minutes.',
      okTitle: 'Message sent', okText: 'We\'ll reply to <b>{email}</b>. If you don\'t see our reply, check your spam folder too.', again: 'Send another message',
    },
  };
  const U = (k) => UI[lang()][k];

  // ───────────────── Contenido ─────────────────
  // Marcado minimo: **negrita**, [texto](enlace), [[Atajo]] -> <kbd>, \n -> parrafo.
  const buyReady = () => !!Array.prototype.find.call(document.querySelectorAll('[data-buy]'), (b) => b.offsetWidth || b.offsetHeight);
  const q = (id, kw, labels, ans) => ({ id, kw, q: { es: labels[0], en: labels[1] }, es: ans.es, en: ans.en });   // q = pregunta visible; es/en = respuesta
  const T = (id, es, en, qs) => ({ id, es, en, qs });

  const TOPICS = [
    T('tools', 'Herramientas', 'Tools', [
      q('pen', 'pluma lapiz esfero pincel crayon estilografica dibujar tableta presion pen pencil brush draw ballpoint', ['Pluma', 'Pen'],
        { es: '**Pluma** [[Alt+Shift+1]]: escribe y dibuja como en papel. Hay cinco tipos: esfero, estilográfica, pincel, lápiz y crayón. Con una tableta, el trazo engorda o se adelgaza según la presión.', en: '**Pen** [[Alt+Shift+1]]: write and draw like on paper. Five kinds: ballpoint, fountain pen, brush, pencil and crayon. With a tablet the stroke gets thicker or thinner with pressure.' }),
      q('marker', 'marcador resaltar subrayar translucido cincel marker highlight underline chisel', ['Marcador', 'Marker'],
        { es: '**Marcador** [[Alt+Shift+2]]: una banda translúcida que deja ver el texto de debajo. Con la punta de cincel queda como un marcador de verdad.', en: '**Marker** [[Alt+Shift+2]]: a translucent band that lets the text underneath show through. With the chisel tip it looks like a real marker.' }),
      q('reader', 'resaltador lectura leer pdf pagina web libro texto lineas reading highlighter read page book text lines', ['Resaltador de lectura', 'Reading highlighter'],
        { es: '**Resaltador de lectura** [[Alt+Shift+3]]: sombrea solo el texto. Lees un PDF, una web o un libro en pantalla, Penzyra detecta las letras y la banda se ajusta a cada línea, saltándose márgenes e imágenes. Solo eliges el color.', en: '**Reading highlighter** [[Alt+Shift+3]]: shades only the text. Read a PDF, a web page or a book on screen and Penzyra detects the letters; the band fits each line and skips margins and images. You only pick the color.' }),
      q('neon', 'neon brillo luminoso oscuro glow bright dark code', ['Neón', 'Neon'],
        { es: '**Neón** [[Alt+Shift+4]]: un trazo luminoso que destaca incluso sobre pantallas oscuras, código o vídeo. Se ve bien a distancia en una videollamada.', en: '**Neon** [[Alt+Shift+4]]: a glowing stroke that stands out even on dark screens, code or video. It is easy to see from a distance in a video call.' }),
      q('rainbow', 'arcoiris colores rainbow colors', ['Arcoíris', 'Rainbow'],
        { es: '**Arcoíris** [[Alt+Shift+5]]: los colores fluyen a lo largo de la línea. Sirve para llamar la atención y dar un toque alegre en clases.', en: '**Rainbow** [[Alt+Shift+5]]: colors flow along the line. Good for grabbing attention and adding a cheerful touch in classes.' }),
      q('laser', 'laser puntero senalar apuntar estela pointer point trail', ['Láser', 'Laser'],
        { es: '**Láser** [[Alt+Shift+6]]: un punto rojo con estela que se apaga solo. Para guiar la mirada sin ensuciar la pantalla.', en: '**Laser** [[Alt+Shift+6]]: a red dot with a trail that fades by itself. Guides everyone\'s eyes without cluttering the screen.' }),
      q('eraser', 'borrador borrar goma quitar eraser erase delete rubber', ['Borrador', 'Eraser'],
        { es: '**Borrador** [[Alt+Shift+7]]: quita solo el trazo que tocas, sin estropear lo demás. Para borrar todo de una vez usa [[Alt+Shift+X]].', en: '**Eraser** [[Alt+Shift+7]]: removes only the stroke you touch, without ruining the rest. To clear everything at once use [[Alt+Shift+X]].' }),
      q('shapes', 'formas lineas flechas rectangulos elipses circulo shapes lines arrows rectangles ellipses circle', ['Formas', 'Shapes'],
        { es: '**Formas**: líneas, flechas, rectángulos y elipses, para dibujos limpios y rectos. Eliges la forma, arrastras y Penzyra la traza con el color que tengas activo.', en: '**Shapes**: lines, arrows, rectangles and ellipses for clean, straight drawings. Pick the shape, drag, and Penzyra draws it in the active color.' }),
      q('board', 'pizarra papel cuadros rayas puntos fondo whiteboard board paper grid lines dots background', ['Pizarra', 'Whiteboard'],
        { es: '**Pizarra**: con un clic aparece una pizarra en la pantalla donde estás. Eliges el color del papel (blanco, crema, grises, verde pizarra, azul o negro) y la trama: liso, cuadros, rayas o puntos.', en: '**Whiteboard**: one click brings up a board on the screen you are on. Pick the paper color (white, cream, grays, chalkboard green, blue or black) and the pattern: plain, grid, lines or dots.' }),
      q('snip', 'recorte recortar captura pantallazo screenshot snip crop capture ventana monitores', ['Recorte de pantalla', 'Screen snip'],
        { es: '**Recorte de pantalla** [[Alt+Shift+S]]: la pantalla se congela y Penzyra reconoce las ventanas. Un clic recorta una ventana entera, o arrastras para elegir la zona, incluso entre dos monitores. Las capturas se guardan en Imágenes > Penzyra.', en: '**Screen snip** [[Alt+Shift+S]]: the screen freezes and Penzyra recognizes the windows. One click snips a whole window, or drag to choose the area, even across two monitors. Captures are saved in Pictures > Penzyra.' }),
      q('blur', 'difuminar borron ocultar privado datos censurar tapar blur hide private mask censor redact', ['Difuminar', 'Blur'],
        { es: '**Difuminar** [[Alt+Shift+B]]: oculta datos privados difuminándolos (un correo, un número, un nombre, una clave) antes de compartir una captura. El efecto se aplica a la imagen misma: en el archivo guardado no se puede quitar ni leer lo que había debajo.', en: '**Blur** [[Alt+Shift+B]]: covers private information (an email, a number, a name, a password) before you share a screenshot. The blur is applied to the image itself: in the saved file what was underneath cannot be removed or read.' }),
      q('rec', 'grabadora grabar grabacion video camara voz microfono pantalla verde tiktok reels youtube record recorder recording webcam voice microphone green screen', ['Grabadora', 'Recorder'],
        { es: '**Grabadora** [[Alt+Shift+R]]: graba la zona que elijas con tu cámara en una burbuja y tu voz. Puedes dibujar mientras grabas y los trazos quedan en el vídeo. Hay diseño dividido (pantalla arriba, cámara abajo) y puedes quitar el fondo de la cámara con pantalla verde. Los vídeos se guardan en Vídeos > Penzyra (en Mac, Películas > Penzyra).', en: '**Recorder** [[Alt+Shift+R]]: records the area you choose with your camera in a bubble and your voice. You can draw while recording and your strokes stay in the video. There is a split layout (screen on top, camera below) and you can remove the camera background with a green screen. Videos are saved in Videos > Penzyra.' }),
      q('calc', 'calculadora calcular calculator calculate', ['Calculadora', 'Calculator'],
        { es: '**Calculadora**: se abre desde la propia barra, grande y centrada, y se pliega al hacer clic fuera. Sin buscar otra ventana en medio de una explicación.', en: '**Calculator**: opens from the bar itself, large and centered, and folds away when you click outside. No hunting for another window in the middle of an explanation.' }),
    ]),
    T('trial', 'Prueba gratis de 7 días', 'Free 7-day trial', [
      q('t1', 'prueba gratis 7 dias incluye incluida todo trial free includes include limites marca agua watermark limits', ['¿Qué incluye la prueba?', 'What does the trial include?'],
        { es: '**Todo**: las 13 herramientas, sin límites ni marcas de agua. No pedimos tarjeta. Los 7 días empiezan la primera vez que abres Penzyra.', en: '**Everything**: all 13 tools, no limits and no watermarks. We don\'t ask for a card. The 7 days start the first time you open Penzyra.' }),
      q('t2', 'termina acabo vence expira despues pasa fin end ends expires after what happens', ['¿Qué pasa cuando termina?', 'What happens when it ends?'],
        { es: 'Penzyra te avisa y deja de dibujar, recortar y grabar hasta que actives una licencia. Lo que ya guardaste (capturas y vídeos) sigue en tu computador. Para seguir, compras la licencia y pegas tu clave.', en: 'Penzyra lets you know and stops drawing, snipping and recording until you activate a license. What you already saved (captures and videos) stays on your computer. To continue, buy the license and paste your key.' }),
      q('t3', 'tarjeta cobro cobran gratis tarjeta credito card charge credit free', ['¿Necesito tarjeta para probar?', 'Do I need a card to try it?'],
        { es: 'No. Descargas, instalas y pruebas 7 días completos sin dar tarjeta ni crear cuenta.', en: 'No. Download, install and try it for 7 full days with no card and no account.' }),
      q('t4', 'empezar comenzar descargar bajar instalar start begin download install how', ['¿Cómo empiezo?', 'How do I start?'],
        { es: 'En la sección [Precio](#precio) pulsa **Probar gratis 7 días** en la tarjeta de Windows o en la de Mac. Se descarga el instalador; lo abres, sigues los pasos y listo. Se abre con el icono de Penzyra junto al reloj: pulsa [[Alt+Shift+D]] para empezar a dibujar.', en: 'In the [Pricing](#precio) section press **Try it free for 7 days** on the Windows or the Mac card. The installer downloads; open it, follow the steps and you are done. Penzyra sits by the clock as an icon: press [[Alt+Shift+D]] to start drawing.' }),
    ]),
    T('pay', 'Precio y pago', 'Price and payment', [
      q('p1', 'precio cuesta costo cuanto valor vale price cost how much', ['¿Cuánto cuesta?', 'How much does it cost?'],
        { es: () => (window.PZ_COP ? '**$' + window.PZ_COP + ' COP** (IVA incluido)' : '**US$ 24.99**') + ', un solo pago. Sin suscripción ni cuotas mensuales. Incluye todas las mejoras de la versión 1. Windows y Mac cuestan lo mismo, y cada uno lleva su propia licencia.', en: () => (window.PZ_COP ? '**$' + window.PZ_COP + ' COP** (VAT included)' : '**US$ 24.99**') + ', one single payment. No subscription and no monthly fees. All version 1 improvements are included. Windows and Mac cost the same, and each one has its own license.' }),
      q('p2', 'pagar compra comprar pago como metodos tarjeta paypal buy purchase pay payment how methods card', ['¿Cómo pago?', 'How do I pay?'],
        { es: () => buyReady() ? 'En la sección [Precio](#precio) pulsa **Comprar para Windows** o **Comprar para Mac**, según tu computador. El pago se abre en una ventana segura de Paddle, nuestra plataforma de pagos. Al terminar te llega tu clave por correo en unos minutos.' : 'La compra en línea se está activando. Mientras tanto puedes **probar los 7 días completos sin pagar**; cuando esté lista, aparecerá aquí el botón de compra. Si quieres que te avisemos, escríbenos.', en: () => buyReady() ? 'In the [Pricing](#precio) section press **Buy for Windows** or **Buy for Mac**, depending on your computer. Payment opens in a secure Paddle window, our payment platform. When it finishes, your key arrives by email within a few minutes.' : 'Online purchase is being activated. Meanwhile you can **try the full 7 days for free**; when it is ready, the buy button will appear here. If you want us to let you know, write to us.' }),
      q('p3', 'seguro seguridad confiable datos tarjeta paddle safe secure trust card data', ['¿Es seguro pagar?', 'Is it safe to pay?'],
        { es: 'El pago lo procesa **Paddle**, una plataforma de pagos especializada en software. Penzyra no ve ni guarda los datos de tu tarjeta. Lee sus [términos de compra](https://www.paddle.com/legal/buyer-terms) y su [privacidad](https://www.paddle.com/legal/privacy).', en: 'Payment is processed by **Paddle**, a payments platform specialized in software. Penzyra never sees or stores your card details. Read their [buyer terms](https://www.paddle.com/legal/buyer-terms) and [privacy policy](https://www.paddle.com/legal/privacy).' }),
      q('p4', 'reembolso devolucion devuelven dinero garantia refund money back guarantee return', ['¿Puedo pedir reembolso?', 'Can I get a refund?'],
        { es: 'Sí. Si compras y no te convence, te devolvemos el dinero **dentro de los 14 días** siguientes a la compra, sin tener que explicar el motivo. Más detalles en [Reembolsos](reembolso.html).', en: 'Yes. If you buy and it doesn\'t convince you, we refund your money **within 14 days** of purchase, no reason needed. More details in [Refunds](reembolso.html).' }),
      q('p5', 'impuestos iva factura recibo comprobante tax vat invoice receipt', ['¿Impuestos y factura?', 'Taxes and invoice?'],
        { es: 'En el pago verás el total con los impuestos de tu país, si aplican, y recibes el recibo por correo.', en: 'At checkout you see the total including taxes for your country, if any, and you get the receipt by email.' }),
      q('p6', 'suscripcion mensual mensualidad subscription monthly recurring', ['¿Es suscripción?', 'Is it a subscription?'],
        { es: 'No. Pagas **una sola vez** y la licencia es tuya. Solo una futura versión 2 con grandes cambios tendría un precio aparte, con descuento para ti.', en: 'No. You pay **once** and the license is yours. Only a future version 2 with big changes would have a separate price, with a discount for you.' }),
      q('p7', 'equipo empresa colegio varias licencias descuento team company school multiple licenses discount', ['¿Licencias para un equipo?', 'Licenses for a team?'],
        { es: 'La licencia es personal. Si necesitas licencias para un equipo, escríbenos y te hacemos un precio.', en: 'The license is personal. If you need licenses for a team, write to us and we\'ll quote you a price.' }),
    ]),
    T('dl', 'Descarga e instalación', 'Download and install', [
      q('d0', 'descargar descargo bajar bajo obtener conseguir instalar instalador instalo programa app aplicacion software download get install installer where link enlace boton exe', ['¿Cómo descargo Penzyra?', 'How do I download Penzyra?'],
        { es: 'En la sección [Precio](#precio) elige Windows o Mac y pulsa **Probar gratis 7 días**. Se descarga el instalador (**Penzyra-Setup.exe**) para Windows 10 u 11, o el de Mac ([guía para Mac](mac.html)). Ábrelo, sigue los pasos y Penzyra aparecerá junto al reloj. No hace falta tarjeta ni cuenta.', en: 'In the [Pricing](#precio) section choose Windows or Mac and press **Try it free for 7 days**. The installer (**Penzyra-Setup.exe**) for Windows 10 or 11 downloads, or the Mac one ([Mac guide](mac.html)). Open it, follow the steps and Penzyra will appear next to the clock. No card or account needed.' }),
      q('d1', 'requisitos windows version sistema compatible requirements system compatible', ['¿Qué necesito para usarlo?', 'What do I need to run it?'],
        { es: 'Un computador con **Windows 10 u 11**, o un Mac con **macOS 13 Ventura o posterior** (Apple Silicon o Intel).', en: 'A computer with **Windows 10 or 11**, or a Mac with **macOS 13 Ventura or later** (Apple Silicon or Intel).' }),
      q('d2', 'aviso advertencia smartscreen protegio pc virus malware firma editor desconocido peligroso warning blocked unknown publisher unsafe', ['Windows me muestra un aviso', 'Windows shows a warning'],
        { es: 'Es normal con programas nuevos: el instalador aún no tiene la firma digital que Windows reconoce, así que SmartScreen puede decir "Windows protegió su PC". Pulsa **Más información** y luego **Ejecutar de todas formas**. Penzyra no recoge datos: lo que dibujas y grabas se queda en tu computador. Estamos trabajando para que este aviso desaparezca.', en: 'This is normal with new programs: the installer doesn\'t yet have the digital signature Windows recognizes, so SmartScreen may say "Windows protected your PC". Click **More info** and then **Run anyway**. Penzyra collects no data: what you draw and record stays on your computer. We are working to make this warning go away.' }),
      q('d3', 'actualizar actualizacion actualizaciones nueva version update updates new version', ['¿Cómo se actualiza?', 'How does it update?'],
        { es: 'En Windows, Penzyra descarga sola las versiones nuevas y te avisa; tú decides cuándo reiniciar. En Mac te avisa y la descargas con un clic. Las de la versión 1 están incluidas.', en: 'On Windows, Penzyra downloads new versions by itself and lets you know; you decide when to restart. On Mac it lets you know and you download it with one click. Version 1 updates are included.' }),
      q('d4', 'desinstalar quitar eliminar borrar programa uninstall remove delete', ['¿Cómo lo desinstalo?', 'How do I uninstall it?'],
        { es: 'En Windows: **Configuración > Aplicaciones > Penzyra > Desinstalar**. En Mac: cierra Penzyra y arrástrala de Aplicaciones a la papelera. Tus capturas y vídeos guardados no se borran.', en: 'In Windows: **Settings > Apps > Penzyra > Uninstall**. On Mac: quit Penzyra and drag it from Applications to the Trash. Your saved captures and videos are not deleted.' }),
      q('d5', 'abrir iniciar bandeja icono reloj barra no aparece open start tray icon bar missing', ['No veo la barra, ¿cómo la abro?', 'I can\'t see the bar, how do I open it?'],
        { es: 'Penzyra vive junto al reloj: abajo en Windows, arriba en la barra de menús en Mac. Pulsa [[Alt+Shift+H]] para mostrar u ocultar la barra, o abre el menú de su icono (clic derecho en Windows, clic en Mac).', en: 'Penzyra lives next to the clock: at the bottom on Windows, at the top in the menu bar on Mac. Press [[Alt+Shift+H]] to show or hide the bar, or open its icon menu (right-click on Windows, click on Mac).' }),
    ]),
    T('mac', 'Penzyra para Mac', 'Penzyra for Mac', [
      q('c1', 'mac apple macos macbook imac mini compatible version ventura sonoma sequoia tahoe intel silicon m1 m2 m3 m4 viejo antiguo old works', ['¿Funciona en mi Mac?', 'Does it work on my Mac?'],
        { es: 'Sí, en **macOS 13 Ventura o posterior**, con Apple Silicon (M1, M2, M3…) o Intel. Para ver tu versión, abre el menú de la manzana > **Acerca de este Mac**. Con macOS 12 o anterior no funciona.', en: 'Yes, on **macOS 13 Ventura or later**, with Apple Silicon (M1, M2, M3…) or Intel. To see your version, open the Apple menu > **About This Mac**. It does not work on macOS 12 or earlier.' }),
      q('m1', 'mac macbook apple descargar instalar instalo dmg aplicaciones arrastrar download install drag applications', ['¿Cómo la instalo en Mac?', 'How do I install it on Mac?'],
        { es: 'Pulsa **Descargar para Mac** en la [guía para Mac](mac.html). Abre **Penzyra-Mac.dmg**, arrastra Penzyra a la carpeta **Aplicaciones** y ábrela desde ahí. La primera vez, macOS te pide confirmar que quieres abrirla.', en: 'Press **Download Penzyra for Mac** in the [Mac guide](mac.html). Open **Penzyra-Mac.dmg**, drag Penzyra to the **Applications** folder and open it from there. The first time, macOS asks you to confirm that you want to open it.' }),
      q('d6', 'mac apple macos deja abrir abre aviso bloquea bloqueada verificar comprobar malware danada seguridad desarrollador open opens warning blocked verify damaged security developer gatekeeper', ['El Mac no me deja abrirla', 'My Mac won\'t open it'],
        { es: 'Es el aviso normal de macOS con las apps que se descargan fuera de la App Store; Penzyra todavía no lleva el certificado de Apple.\n1. Pulsa **Listo** en el aviso. No la muevas a la papelera.\n2. Abre **Ajustes del Sistema > Privacidad y seguridad** y baja hasta **Seguridad**.\n3. Pulsa **Abrir igualmente** y confirma con tu contraseña o Touch ID.\nSe hace una vez por versión.', en: 'This is the normal macOS notice for apps downloaded outside the App Store; Penzyra does not carry Apple\'s certificate yet.\n1. Click **Done** on the notice. Do not move it to the Trash.\n2. Open **System Settings > Privacy & Security** and scroll down to **Security**.\n3. Click **Open Anyway** and confirm with your password or Touch ID.\nYou do it once per version.' }),
      q('m2', 'mac permiso permisos permitir accesibilidad grabacion pantalla permission permissions allow accessibility screen recording', ['¿Qué permisos pide en Mac?', 'Which permissions does it ask for on Mac?'],
        { es: 'Dibujar no necesita ninguno. Para lo demás, Penzyra te abre una ventana y te lleva a cada ajuste:\n**Grabación de pantalla**: para recortar, grabar y usar el resaltador de lectura.\n**Cámara y micrófono**: solo si quieres salir en tus grabaciones o que se oiga tu voz.\n**Accesibilidad**: opcional, para desplazar páginas con la rueda sin dejar de dibujar.', en: 'Drawing needs none. For the rest, Penzyra opens a window and takes you to each setting:\n**Screen Recording**: to snip, record and use the reading highlighter.\n**Camera and microphone**: only if you want to appear in your recordings or have your voice heard.\n**Accessibility**: optional, to scroll pages with the wheel while you keep drawing.' }),
      q('m3', 'mac permiso activado activo sigue recorta graba negro negra vacio reiniciar permission enabled still snip record black empty restart working', ['Di el permiso y sigue sin funcionar', 'I gave permission and it still doesn\'t work'],
        { es: 'macOS no aplica el permiso de Grabación de pantalla hasta que la app se reinicia. Abre el menú del icono de Penzyra, arriba a la derecha > **Permisos del Mac…** > **Reiniciar Penzyra**. Si acabas de instalar una versión nueva, macOS puede pedirte los permisos otra vez.', en: 'macOS does not apply the Screen Recording permission until the app restarts. Open the Penzyra icon menu at the top right > **Mac permissions…** > **Restart Penzyra**. If you just installed a new version, macOS may ask for the permissions again.' }),
      q('m4', 'mac dock icono menu lapiz encuentro veo aparece donde esta icon pencil find see where menubar', ['¿Dónde está Penzyra en el Mac?', 'Where is Penzyra on the Mac?'],
        { es: 'No aparece en el Dock: su icono, un lápiz, está arriba a la derecha, en la barra de menús. Pulsa [[⌃⇧H]] para mostrar u ocultar la barra de herramientas. Si no la encuentras, abre el menú del icono y elige **Restablecer barra**.', en: 'It does not appear in the Dock: its icon, a pencil, is at the top right, in the menu bar. Press [[⌃⇧H]] to show or hide the toolbar. If you can\'t find it, open the icon menu and choose **Reset bar**.' }),
      q('m5', 'mac atajos atajo teclado teclas control command option shortcuts shortcut keyboard keys', ['Atajos en Mac', 'Shortcuts on Mac'],
        { es: 'En Mac se usan **Control + Mayúsculas** en lugar de Alt + Shift:\n[[⌃⇧D]] dibujar o usar el ratón · [[⌃⇧H]] mostrar u ocultar la barra\n[[⌃⇧1]] a [[⌃⇧7]] pluma, marcador, resaltador de lectura, neón, arcoíris, láser y borrador\n[[⌃⇧Z]] deshacer · [[⌃⇧X]] borrar todo · [[⌃⇧C]] siguiente color\n[[⌃⇧S]] recortar · [[⌃⇧B]] difuminar · [[⌃⇧R]] grabar · [[⌃⇧Q]] salir', en: 'On Mac you use **Control + Shift** instead of Alt + Shift:\n[[⌃⇧D]] draw or use the mouse · [[⌃⇧H]] show or hide the bar\n[[⌃⇧1]] to [[⌃⇧7]] pen, marker, reading highlighter, neon, rainbow, laser and eraser\n[[⌃⇧Z]] undo · [[⌃⇧X]] clear all · [[⌃⇧C]] next color\n[[⌃⇧S]] snip · [[⌃⇧B]] blur · [[⌃⇧R]] record · [[⌃⇧Q]] quit' }),
      q('m6', 'mac windows licencia clave compre comprar pagar misma ambos dos sistemas license key bought buy same both systems', ['¿Mi licencia de Windows sirve en Mac?', 'Does my Windows license work on Mac?'],
        { es: 'No. Cada sistema tiene su propia licencia: la de Windows funciona en Windows y la de Mac en Mac. Cuestan lo mismo. En [Precio](#precio) elige **Comprar para Mac** y te llega tu clave por correo.', en: 'No. Each system has its own license: the Windows one works on Windows and the Mac one on Mac. They cost the same. In [Pricing](#precio) choose **Buy for Mac** and your key arrives by email.' }),
      q('m7', 'mac sonido audio musica interno sistema grabar sound music internal system record', ['¿Graba el sonido del Mac?', 'Does it record the Mac\'s sound?'],
        { es: 'Sí. En la grabadora activa **Sonido del Mac** y grabará la música, los vídeos y las alertas junto con tu voz. Si macOS no lo autoriza, Penzyra te dice qué permiso activar.', en: 'Yes. In the recorder turn on **Mac sound** and it will record music, videos and alerts along with your voice. If macOS does not allow it, Penzyra tells you which permission to turn on.' }),
      q('m8', 'mac actualizar actualizacion nueva update updates new', ['¿Cómo se actualiza en Mac?', 'How does it update on Mac?'],
        { es: 'Cuando hay una versión nueva, Penzyra te avisa y la descargas desde el menú de su icono. Arrástrala a **Aplicaciones** y acepta reemplazar la anterior. macOS puede pedirte otra vez la confirmación y los permisos. Tu licencia se conserva.', en: 'When there is a new version, Penzyra lets you know and you download it from its icon menu. Drag it to **Applications** and accept replacing the old one. macOS may ask for the confirmation and permissions again. Your license is kept.' }),
      q('m9', 'mac desinstalar quitar eliminar borrar uninstall remove delete', ['¿Cómo la desinstalo en Mac?', 'How do I uninstall it on Mac?'],
        { es: 'Abre el menú de su icono > **Salir** y arrastra Penzyra de **Aplicaciones** a la papelera. Tus capturas y vídeos guardados no se borran.', en: 'Open its icon menu > **Quit** and drag Penzyra from **Applications** to the Trash. Your saved captures and videos are not deleted.' }),
      q('m10', 'mac guarda guardan donde carpeta archivos peliculas saved save folder files movies', ['¿Dónde guarda mis archivos en Mac?', 'Where does it save my files on Mac?'],
        { es: 'Los vídeos en **Películas > Penzyra** y las capturas en **Imágenes > Penzyra**. Todo se queda en tu Mac.', en: 'Videos in **Movies > Penzyra** and captures in **Pictures > Penzyra**. Everything stays on your Mac.' }),
    ]),
    T('lic', 'Mi licencia', 'My license', [
      q('l1', 'recibo recibir clave licencia correo llega email receive key license arrives', ['¿Cómo recibo mi clave?', 'How do I get my key?'],
        { es: 'Al comprar, te llega por correo una clave que empieza por **PENZYRA-** en pocos minutos. Si no la ves, revisa la carpeta de correo no deseado; y si sigue sin aparecer, escríbenos con el correo de tu compra.', en: 'When you buy, you get an email within minutes with a key that starts with **PENZYRA-**. If you don\'t see it, check your spam folder; if it still doesn\'t show up, write to us with the email you bought with.' }),
      q('l2', 'activar pegar donde clave licencia activate paste where key license enter', ['¿Dónde pego la clave?', 'Where do I paste the key?'],
        { es: 'Abre el menú del icono de Penzyra junto al reloj (clic derecho en Windows, clic en Mac) > **Licencia…** > pega la clave > **Activar**.', en: 'Open the Penzyra icon menu next to the clock (right-click on Windows, click on Mac) > **License…** > paste the key > **Activate**.' }),
      q('l3', 'internet conexion offline linea sin conexion online connection', ['¿Funciona sin internet?', 'Does it work offline?'],
        { es: 'Sí. La clave se verifica en tu propio computador, así que Penzyra funciona sin conexión.', en: 'Yes. The key is verified on your own computer, so Penzyra works offline.' }),
      q('l4', 'perdi clave licencia recuperar reenviar lost key recover resend', ['Perdí mi clave', 'I lost my key'],
        { es: 'Escríbenos desde el botón de soporte con el correo de tu compra y te la reenviamos.', en: 'Write to us from the support button with the email you bought with and we\'ll resend it.' }),
      q('l5', 'computadores equipos pc varios instalar licencia personal devices computers install multiple', ['¿En cuántos computadores?', 'On how many computers?'],
        { es: 'La licencia es personal: puedes activarla en hasta 3 computadores tuyos del mismo sistema. La de Windows y la de Mac son distintas. Para un equipo de trabajo, escríbenos.', en: 'The license is personal: you can activate it on up to 3 of your own computers running the same system. The Windows and Mac ones are different. For a work team, write to us.' }),
    ]),
    T('rec', 'Grabadora y vídeos', 'Recorder and videos', [
      q('r1', 'formatos tiktok reels instagram youtube vertical horizontal formats', ['¿Qué formatos graba?', 'Which formats does it record?'],
        { es: 'La grabadora incluye formatos listos para **TikTok, Reels, Instagram y YouTube**, para que no tengas que recortar después.', en: 'The recorder includes ready-made formats for **TikTok, Reels, Instagram and YouTube**, so you don\'t have to crop afterwards.' }),
      q('r2', 'dibujar mientras grabo trazos video draw while recording strokes', ['¿Puedo dibujar mientras grabo?', 'Can I draw while recording?'],
        { es: 'Sí. Lo que dibujas mientras grabas queda en el vídeo.', en: 'Yes. Whatever you draw while recording stays in the video.' }),
      q('r3', 'donde guarda archivos videos carpeta ubicacion saved folder location files', ['¿Dónde se guardan mis vídeos?', 'Where are my videos saved?'],
        { es: 'Los vídeos en **Vídeos > Penzyra** (en Mac, **Películas > Penzyra**) y las capturas en **Imágenes > Penzyra**, en tu computador.', en: 'Videos in **Videos > Penzyra** (on Mac, **Movies > Penzyra**) and screenshots in **Pictures > Penzyra**, on your computer.' }),
      q('r4', 'camara microfono permiso privacidad webcam microphone permission privacy', ['¿Cuándo usa mi cámara y micrófono?', 'When does it use my camera and mic?'],
        { es: 'Solo cuando tú empiezas una grabación. Lo grabado se queda en tu computador y puedes quitar el permiso en la configuración de privacidad de tu sistema.', en: 'Only when you start a recording. What you record stays on your computer and you can revoke the permission in your system privacy settings.' }),
    ]),
    T('compat', 'Compatibilidad', 'Compatibility', [
      q('c2', 'zoom meet teams videollamada compartir pantalla reunion video call share screen meeting powerpoint', ['¿Se ve en Zoom, Meet y Teams?', 'Does it show in Zoom, Meet and Teams?'],
        { es: 'Si compartes toda tu pantalla, lo que dibujas se ve para todos, porque Penzyra dibuja directamente sobre ella.', en: 'If you share your whole screen, what you draw is visible to everyone, because Penzyra draws directly on it.' }),
      q('c3', 'tableta wacom huion xp-pen lapiz presion tablet pen pressure stylus', ['¿Funciona con mi tableta?', 'Does it work with my tablet?'],
        { es: 'Funciona con tabletas **Wacom**, con presión en el trazo. Si usas otra marca, como Huion o XP-Pen, y algo no te funciona, escríbenos.', en: 'It works with **Wacom** tablets, with pressure on the stroke. If you use another brand, such as Huion or XP-Pen, and something doesn\'t work, write to us.' }),
      q('c5', 'funciona works celular movil telefono tableta ipad android app iphone phone mobile tablet', ['¿Hay app para celular o tableta?', 'Is there an app for phones or tablets?'],
        { es: 'Hoy Penzyra es para **Windows 10 y 11** y para **Mac**, incluidas las tabletas con Windows como Surface. Una app para iPad y Android aún no existe; si te interesa, escríbenos y te avisamos cuando haya novedades.', en: 'Today Penzyra is for **Windows 10 and 11** and for **Mac**, including Windows tablets such as Surface. An iPad and Android app does not exist yet; if you are interested, write to us and we will let you know when there is news.' }),
      q('c4', 'monitores pantallas multiples varios dos monitors screens multiple dual', ['¿Y con varios monitores?', 'What about multiple monitors?'],
        { es: 'Sí, funciona con **3 o más monitores a la vez**, y el recorte puede abarcar dos pantallas.', en: 'Yes, it works with **3 or more monitors at once**, and snips can span two screens.' }),
    ]),
    T('priv', 'Privacidad', 'Privacy', [
      q('v1', 'privacidad datos recoge recolecta envia nube privado privacy data collect send cloud private', ['¿Recoge datos míos?', 'Does it collect my data?'],
        { es: '**No.** Penzyra no envía lo que dibujas, grabas ni capturas: todo se guarda en tu computador. Lee la [política de privacidad](privacidad.html).', en: '**No.** Penzyra doesn\'t send what you draw, record or capture: everything stays on your computer. Read the [privacy policy](privacidad.html).' }),
    ]),
    T('keys', 'Atajos de teclado', 'Keyboard shortcuts', [
      q('k1', 'atajos teclado teclas shortcuts keyboard keys hotkeys', ['Todos los atajos', 'All shortcuts'],
        { es: '[[Alt+Shift+D]] dibujar o usar el ratón\n[[Alt+Shift+H]] mostrar u ocultar la barra\n[[Alt+Shift+1]] a [[Alt+Shift+7]] pluma, marcador, resaltador de lectura, neón, arcoíris, láser y borrador\n[[Alt+Shift+Z]] deshacer · [[Alt+Shift+X]] borrar todo · [[Alt+Shift+C]] siguiente color\n[[Alt+Shift+S]] recortar · [[Alt+Shift+B]] difuminar · [[Alt+Shift+R]] grabar · [[Alt+Shift+Q]] salir', en: '[[Alt+Shift+D]] draw or use the mouse\n[[Alt+Shift+H]] show or hide the bar\n[[Alt+Shift+1]] to [[Alt+Shift+7]] pen, marker, reading highlighter, neon, rainbow, laser and eraser\n[[Alt+Shift+Z]] undo · [[Alt+Shift+X]] clear all · [[Alt+Shift+C]] next color\n[[Alt+Shift+S]] snip · [[Alt+Shift+B]] blur · [[Alt+Shift+R]] record · [[Alt+Shift+Q]] quit' }),
    ]),
  ];
  const ALL = []; TOPICS.forEach((t) => t.qs.forEach((x) => { x.topic = t.id; ALL.push(x); }));

  // ───────────────── Busqueda por palabras clave ─────────────────
  const norm = (s) => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9\s-]/g, ' ');
  const STOP = new Set('que como cual cuales para por con sin los las del una uno unos unas esta este esto ese esa mis tus hay mas muy pero the and for with how can what does you your are not any from this that have has was can app programa software quiero puedo necesito quisiera favor ayuda saber dime decir cosa'.split(' '));
  // Raiz aproximada: descargo, descargar, descargas, descargando -> 'desca'; precio/precios -> 'preci'
  const stem = (w) => (w.length > 5 ? w.slice(0, 5) : w.length === 5 ? w.slice(0, 4) : w);
  const SYN = { 'bajar': 'descargar', 'bajo': 'descargar', 'conseguir': 'descargar', 'obtener': 'descargar', 'costo': 'precio', 'valor': 'precio', 'plata': 'precio', 'dinero': 'precio', 'gratis': 'prueba', 'free': 'trial', 'compro': 'comprar', 'adquirir': 'comprar', 'ayuda': 'soporte', 'help': 'support', 'contacto': 'soporte', 'contact': 'support', 'virus': 'smartscreen', 'peligroso': 'smartscreen', 'bloqueado': 'smartscreen', 'error': 'smartscreen', 'celular': 'tableta', 'movil': 'tableta', 'ipad': 'tableta', 'android': 'tableta', 'phone': 'tablet', 'linux': 'mac', 'ordenador': 'windows', 'computador': 'windows', 'pc': 'windows', 'laptop': 'windows' };
  const toks = (s) => norm(s).split(/\s+/).filter((w) => w.length > 1 && !STOP.has(w)).map((w) => SYN[w] || w);
  ALL.forEach((x) => {
    x.kws = new Set(toks(x.kw).map(stem));
    x.titleToks = new Set(toks(x.q.es + ' ' + x.q.en).map(stem));
  });
  const BOOST = { c1: 1.5, d0: 1, p2: 1, p1: 1, c5: 1, t4: 0.5 };
  function search(text) {
    const ts = toks(text).map(stem); if (!ts.length) return [];
    const mac = /\b(mac|macos|macbook|imac|apple|dock|dmg)\b/.test(norm(text));   // el tema de Mac solo gana si preguntan por Mac
    return ALL.map((x) => {
      let s = 0;
      ts.forEach((w) => { if (x.kws.has(w)) s += 3; else if (x.titleToks.has(w)) s += 2.5; });
      return { x, s: s ? s + (BOOST[x.id] || 0) + (x.topic !== 'mac' ? 0 : mac ? 1 : -1.6) : 0 };
    }).filter((r) => r.s > 0).sort((a, b) => b.s - a.s);
  }

  // ───────────────── Construccion de la interfaz ─────────────────
  const root = el('div', 'pzc'); root.setAttribute('translate', 'no');
  const fab = el('button', 'pzc-fab'); fab.type = 'button'; fab.innerHTML = '<img src="assets/chat-icon.png" alt="" width="46" height="46"><span class="pzc-dot">1</span>';
  const tip = el('div', 'pzc-tip'); tip.setAttribute('role', 'status');
  const help = el('button', 'pzc-help'); help.type = 'button'; help.innerHTML = SVG_MAIL;
  const helpTip = el('div', 'pzc-help-tip');

  const bot = el('div', 'pzc-panel'); bot.id = 'pzcBot'; bot.setAttribute('role', 'dialog');
  const bHead = el('div', 'pzc-head'); bHead.innerHTML = '<img src="assets/chat-icon.png" alt="" width="38" height="38"><div><b></b><small></small></div>';
  const bClose = el('button', 'pzc-x'); bClose.type = 'button'; bClose.innerHTML = SVG_X; bHead.appendChild(bClose);
  const msgs = el('div', 'pzc-msgs'); msgs.setAttribute('aria-live', 'polite');
  const chips = el('div', 'pzc-chips');
  const inRow = el('form', 'pzc-input'); inRow.innerHTML = '<input type="text" maxlength="200" autocomplete="off"><button class="pzc-send" type="submit">' + SVG_SEND + '</button>';
  const foot = el('div', 'pzc-foot');
  msgs.appendChild(chips); bot.append(bHead, msgs, inRow, foot);

  const form = el('div', 'pzc-panel'); form.id = 'pzcForm'; form.setAttribute('role', 'dialog');
  const fHead = el('div', 'pzc-head'); fHead.innerHTML = '<span class="ic">' + SVG_MAIL + '</span><div><b></b><small></small></div>';
  const fClose = el('button', 'pzc-x'); fClose.type = 'button'; fClose.innerHTML = SVG_X; fHead.appendChild(fClose);
  const fBody = el('div', 'pzc-fbody');
  form.append(fHead, fBody);

  root.append(fab, tip, help, helpTip, bot, form);
  document.body.appendChild(root);

  // ───────────────── Utilidades del asistente ─────────────────
  const fmt = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\[\[(.+?)\]\]/g, (m, k) => '<kbd>' + (window.PZ_OS === 'mac' ? k.replace('Alt+Shift+', '⌃⇧') : k) + '</kbd>')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, (m, t, u) => '<a href="' + u + '"' + (/^#/.test(u) ? ' data-pzc-close' : ' target="_blank" rel="noopener"') + '>' + t + '</a>')
    .split('\n').map((l) => '<p>' + l + '</p>').join('');
  const val = (v) => (typeof v === 'function' ? v() : v);
  let busy = false;
  function scroll() { msgs.scrollTop = msgs.scrollHeight; }
  function say(html, who) { const m = el('div', 'pzc-m ' + who, html); msgs.insertBefore(m, chips); scroll(); return m; }
  function reply(html, then) {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) { say(html, 'bot'); if (then) then(); return; }
    busy = true; chips.classList.add('off');
    const plain = html.replace(/<[^>]+>/g, '').length;
    setTimeout(() => {                                   // 1) pausa breve tras tu mensaje, luego aparecen los puntitos
      const ty = el('div', 'pzc-typing', '<i></i><i></i><i></i>'); msgs.insertBefore(ty, chips); scroll();
      setTimeout(() => {                                 // 2) los puntitos se desvanecen y entra la respuesta
        ty.classList.add('out');
        setTimeout(() => {
          ty.remove(); say(html, 'bot');
          setTimeout(() => { busy = false; chips.classList.remove('off'); if (then) then(); }, 380);   // 3) las opciones llegan despues
        }, 260);
      }, 900 + Math.min(1100, plain * 6));
    }, 420);
  }
  function setChips(items) {
    chips.innerHTML = '';
    items.forEach((it) => {
      const b = el('button', 'pzc-chip' + (it.cls ? ' ' + it.cls : '')); b.type = 'button'; b.textContent = it.label;
      b.style.animationDelay = (chips.children.length * 70) + 'ms'; b.addEventListener('click', () => { if (!busy) it.run(); }); chips.appendChild(b);
    });
    scroll();
  }
  const supportChip = () => ({ label: U('support'), cls: 'cta', run: () => { closeBot(); openForm(); } });
  const menuChip = () => ({ label: U('menu'), cls: 'alt', run: showMenu });

  function showMenu() {
    setChips(TOPICS.map((t) => ({ label: t[lang()], run: () => { say(t[lang()], 'me'); showTopic(t); } })).concat([supportChip()]));
  }
  function showTopic(t) {
    reply('<p>' + U('pick') + '</p>', () => setChips(t.qs.map((x) => ({ label: x.q[lang()], run: () => answer(x, true) })).concat([menuChip()])));
  }
  function answer(x, echo) {
    if (echo) say(x.q[lang()], 'me');
    const body = fmt(val(x[lang()]));
    reply(body, () => {
      const t = TOPICS.find((tp) => tp.id === x.topic);
      const rel = t.qs.filter((o) => o !== x).slice(0, 4).map((o) => ({ label: o.q[lang()], run: () => answer(o, true) }));
      setChips(rel.concat([{ label: t[lang()] + ' ›', cls: 'alt', run: () => showTopic(t) }, menuChip(), supportChip()]));
    });
  }
  function ask(text) {
    const t = text.trim(); if (!t || busy) return;
    say(t.replace(/&/g, '&amp;').replace(/</g, '&lt;'), 'me');
    const n = norm(t).trim();
    if (/^(hola|buenas|buenos dias|buenas tardes|hello|hi|hey)\b/.test(n) && n.split(/\s+/).length <= 3) { reply(U('hello'), showMenu); return; }
    if (/^(gracias|muchas gracias|thanks|thank you|thx)\b/.test(n)) { reply('<p>' + U('thanks') + '</p>', showMenu); return; }
    const res = search(t);
    if (res.length && res[0].s >= 2.5 && (res.length === 1 || res[0].s > res[1].s)) { answer(res[0].x, false); return; }
    if (res.length && res[0].s >= 2.5) { const top = res.filter((r) => r.s === res[0].s).slice(0, 3); if (top.length === 1) { answer(top[0].x, false); return; } }
    const wantsHelp = /(soporte|support|ayuda|help|contact|humano|persona|human|agente|queja|problema|problem|reclam|hablar|speak|talk|escrib|write|email|correo)/.test(n);
    if (wantsHelp) { reply('<p>' + U('helpMsg') + '</p>', () => setChips([supportChip(), menuChip()])); return; }
    const sug = res.slice(0, 3).map((r) => ({ label: r.x.q[lang()], run: () => answer(r.x, true) }));
    reply('<p>' + U('sorry') + '</p>', () => setChips(sug.concat([supportChip(), menuChip()])));
  }
  function startChat() {
    msgs.innerHTML = ''; msgs.appendChild(chips); say(U('hello'), 'bot'); showMenu(); msgs.scrollTop = 0;
  }
  function paintBot() {
    $('b', bHead).textContent = U('title'); $('small', bHead).textContent = U('sub');
    bot.setAttribute('aria-label', U('title') + ' · ' + U('sub')); bClose.setAttribute('aria-label', U('close'));
    const inp = $('input', inRow); inp.placeholder = U('placeholder'); inp.setAttribute('aria-label', U('placeholder')); $('.pzc-send', inRow).setAttribute('aria-label', U('send'));
    foot.textContent = U('foot'); fab.setAttribute('aria-label', U('open')); fab.setAttribute('aria-expanded', bot.classList.contains('show') ? 'true' : 'false');
    tip.textContent = U('tip'); help.setAttribute('aria-label', U('helpLabel')); helpTip.textContent = U('helpTip');
    $('b', fHead).textContent = U('fTitle'); $('small', fHead).textContent = U('fSub'); form.setAttribute('aria-label', U('fTitle')); fClose.setAttribute('aria-label', U('close'));
  }

  // ───────────────── Abrir y cerrar ─────────────────
  let started = false;
  function openBot() {
    closeForm(); hideTip(); bot.classList.add('show'); fab.classList.add('open'); fab.setAttribute('aria-expanded', 'true');
    if (!started) { started = true; startChat(); }
    try { sessionStorage.setItem('pzc-seen', '1'); } catch (e) { }
    setTimeout(() => { if (!matchMedia('(max-width: 520px)').matches) $('input', inRow).focus(); }, 250);
  }
  function closeBot() { bot.classList.remove('show'); fab.classList.remove('open'); fab.setAttribute('aria-expanded', 'false'); }
  function openForm() { closeBot(); hideTip(); renderForm(); form.classList.add('show'); help.classList.add('open'); setTimeout(() => { const e = $('#pzcEmail'); if (e) e.focus(); }, 250); }
  function closeForm() { form.classList.remove('show'); help.classList.remove('open'); }
  function hideTip() { tip.classList.remove('show'); $('.pzc-dot', fab) && ($('.pzc-dot', fab).style.display = 'none'); }
  fab.addEventListener('click', () => (bot.classList.contains('show') ? closeBot() : openBot()));
  tip.addEventListener('click', openBot);
  help.addEventListener('click', () => (form.classList.contains('show') ? closeForm() : openForm()));
  bClose.addEventListener('click', closeBot); fClose.addEventListener('click', closeForm);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { if (bot.classList.contains('show')) { closeBot(); fab.focus(); } if (form.classList.contains('show')) { closeForm(); help.focus(); } } });
  msgs.addEventListener('click', (e) => { const a = e.target.closest('a[data-pzc-close]'); if (a) closeBot(); });
  inRow.addEventListener('submit', (e) => { e.preventDefault(); const i = $('input', inRow); const v = i.value; i.value = ''; ask(v); });

  // ───────────────── Formulario a soporte ─────────────────
  let openedAt = 0;
  function renderForm() {
    openedAt = Date.now();
    const u = UI[lang()];
    fBody.innerHTML = '<form class="pzc-form" novalidate>'
      + '<p>' + u.fIntro + '</p>'
      + '<div><label for="pzcEmail">' + u.fEmail + '</label><input id="pzcEmail" type="email" autocomplete="email" maxlength="120" required></div>'
      + '<div><label for="pzcEmail2">' + u.fEmail2 + '</label><input id="pzcEmail2" type="email" autocomplete="off" maxlength="120" required></div>'
      + '<div><label for="pzcMsg">' + u.fMsg + '</label><textarea id="pzcMsg" maxlength="2000" required></textarea><div class="cnt"><span id="pzcCnt">0</span>/2000</div></div>'
      + '<input class="hp" type="text" id="pzcHp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">'
      + '<p class="err" id="pzcErr" role="alert"></p>'
      + '<button class="go" type="submit">' + u.fSend + '</button>'
      + '<p class="priv">' + u.fPriv + '</p></form>';
    const f = $('form', fBody), em = $('#pzcEmail'), em2 = $('#pzcEmail2'), ms = $('#pzcMsg'), er = $('#pzcErr'), go = $('.go', f);
    ms.addEventListener('input', () => { $('#pzcCnt').textContent = ms.value.length; });
    [em, em2, ms].forEach((i) => i.addEventListener('input', () => { i.classList.remove('bad'); er.textContent = ''; }));
    const emailOk = (s) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s);
    f.addEventListener('submit', async (ev) => {
      ev.preventDefault(); if (go.disabled) return;
      const a = em.value.trim(), b = em2.value.trim(), m = ms.value.trim();
      if (!emailOk(a)) { em.classList.add('bad'); er.textContent = u.eEmail; em.focus(); return; }
      if (a.toLowerCase() !== b.toLowerCase()) { em2.classList.add('bad'); er.textContent = u.eMatch; em2.focus(); return; }
      if (m.length < 10) { ms.classList.add('bad'); er.textContent = u.eMsg; ms.focus(); return; }
      go.disabled = true; go.textContent = u.fSending; er.textContent = '';
      try {
        const r = await fetch(ENDPOINT, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: a, email2: b, message: m, lang: lang(), website: $('#pzcHp').value, t: Date.now() - openedAt }) });
        if (r.ok) { showOk(a); return; }
        er.textContent = r.status === 429 ? u.eRate : (r.status === 400 ? u.eMsg : u.eGeneric);
      } catch (e) { er.textContent = u.eNet; }
      go.disabled = false; go.textContent = u.fSend;
    });
  }
  function showOk(email) {
    const u = UI[lang()];
    fBody.innerHTML = '<div class="pzc-ok">' + SVG_OK + '<h4>' + u.okTitle + '</h4><p>' + u.okText.replace('{email}', email.replace(/&/g, '&amp;').replace(/</g, '&lt;')) + '</p><button class="go" type="button">' + u.again + '</button></div>';
    $('.go', fBody).addEventListener('click', renderForm);
  }

  // ───────────────── Idioma, invitacion y arranque ─────────────────
  paintBot();
  new MutationObserver(() => {
    paintBot();
    if (started) startChat();
    if (form.classList.contains('show') && $('#pzcEmail')) { const keep = [$('#pzcEmail').value, $('#pzcEmail2').value, $('#pzcMsg').value]; renderForm(); $('#pzcEmail').value = keep[0]; $('#pzcEmail2').value = keep[1]; $('#pzcMsg').value = keep[2]; $('#pzcCnt').textContent = keep[2].length; }
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });

  let seen = false; try { seen = sessionStorage.getItem('pzc-seen') === '1'; } catch (e) { }
  if (seen) hideTip();
  else {
    setTimeout(() => { if (!bot.classList.contains('show') && !form.classList.contains('show')) { tip.classList.add('show'); setTimeout(() => tip.classList.remove('show'), 9000); } }, 4500);
  }
  window.PenzyraChat = { open: openBot, openForm, search };   // utilidad para pruebas
})();
