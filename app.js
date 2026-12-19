/* ================================================================
   Calendario de Verano — lógica de la página.
   El contenido (días, fotos, canciones) llega cifrado en contenido.js;
   candado.js lo abre con la clave y llama a iniciarCalendario(datos).
   ================================================================ */
window.iniciarCalendario = (datos) => {
  "use strict";

  const { CONFIG, DIAS, CANCIONES } = datos;
  const FOTOS = datos.FOTOS || {};
  // Las fotos vienen dentro del contenido cifrado; también se aceptan links http(s).
  const fotoDe = (ruta) => (ruta ? FOTOS[ruta] || (/^https?:/.test(ruta) ? ruta : null) : null);

  const NOMBRES_DIA = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
  const ACENTOS = {
    atardecer: "#f27a4b",
    playa: "#2b9cbf",
    casa: "#e0708f",
    navidad: "#d64545",
    ciudad: "#8a68cf",
    cerro: "#4a9a5a",
    sorpresa: "#e08a1e",
    noche: "#3d5a99",
    fiesta: "#b14fcb",
    cine: "#c0303f",
    incognito: "#6b6280",
  };
  const TONOS = ["#e8604f", "#d97f12", "#2b93b3", "#d45f86", "#8a68cf", "#4a9a5a"];

  const $ = (sel) => document.querySelector(sel);
  const crear = (tag, clase, texto) => {
    const el = document.createElement(tag);
    if (clase) el.className = clase;
    if (texto != null) el.textContent = texto;
    return el;
  };

  const ANIO = CONFIG.anio;
  const DIAS_ORDENADOS = [...DIAS].sort((a, b) => a.dia - b.dia);
  const fechaDe = (d) => new Date(ANIO, 11, d);
  const MS_DIA = 86400000;
  const diasEntre = (a, b) => Math.round((b - a) / MS_DIA);

  // "Hoy". Para probar otra fecha: index.html?hoy=2026-12-25
  const HOY = (() => {
    let p = null;
    try { p = new URLSearchParams(location.search).get("hoy"); } catch (e) { /* nada */ }
    const m = p && /^(\d{4})-(\d{2})-(\d{2})$/.exec(p);
    const h = m ? new Date(+m[1], +m[2] - 1, +m[3]) : new Date();
    h.setHours(0, 0, 0, 0);
    return h;
  })();

  const buscarEnSpotify = (texto) =>
    "https://open.spotify.com/search/" + encodeURIComponent(texto.replace(/·/g, " "));

  /* ---------------- Textos de la portada ---------------- */
  $("#para").textContent = `Para ${CONFIG.para} 💛`;
  $("#cartaParaMini").textContent = `Para ${CONFIG.para}`;
  $("#cartaPara").textContent = `Para ${CONFIG.para}`;
  $("#cartaMensaje").textContent = CONFIG.mensajeCarta;
  $("#cartaFechas").textContent = CONFIG.fechasCarta || "";
  if (fotoDe(CONFIG.fotoCarta)) $("#cartaFoto").src = fotoDe(CONFIG.fotoCarta);
  else $("#cartaCorazon").remove();
  $("#subtitulo").textContent = CONFIG.subtitulo;
  $("#firma").textContent = CONFIG.firma;
  $("#anioMes").textContent = ANIO;

  /* ---------------- Cuenta regresiva ---------------- */
  function renderCuenta() {
    const inicio = fechaDe(DIAS_ORDENADOS[0].dia);
    const fin = fechaDe(DIAS_ORDENADOS[DIAS_ORDENADOS.length - 1].dia);
    const cuenta = $("#cuenta");
    let pre, num, txt;

    if (HOY < inicio) {
      const faltan = diasEntre(HOY, inicio);
      if (faltan === 1) {
        pre = "¡Mañana empieza";
        num = "☀️";
        txt = "nuestro verano!";
      } else {
        pre = "Faltan";
        num = faltan;
        txt = "días para nuestro verano";
      }
    } else if (HOY <= fin) {
      pre = "Hoy es el día";
      num = diasEntre(inicio, HOY) + 1;
      txt = "de nuestro verano";
    } else {
      pre = "Diciembre ya fue nuestro";
      num = "❤️";
      txt = "y enero viene muy pronto…";
    }

    cuenta.replaceChildren(
      crear("span", "cuenta__pre", pre),
      crear("span", "cuenta__num", num),
      crear("span", "cuenta__txt", txt)
    );
  }

  /* ---------------- Calendario ---------------- */
  function renderCalendario() {
    const cal = $("#calendario");
    const indice = new Map(DIAS_ORDENADOS.map((d, i) => [d.dia, i]));
    const desfase = (new Date(ANIO, 11, 1).getDay() + 6) % 7; // semana parte el lunes
    const total = 31;
    let orden = 0;

    for (let i = 0; i < desfase; i++) cal.append(crear("div", "celda celda--vacia"));

    for (let d = 1; d <= total; d++) {
      const f = fechaDe(d);
      const esHoy = +f === +HOY;

      if (!indice.has(d)) {
        const celda = crear("div", "celda celda--fuera" + (esHoy ? " es-hoy" : ""));
        celda.append(crear("span", "celda__num", d));
        if (esHoy) celda.append(crear("span", "celda__hoy", "hoy"));
        cal.append(celda);
        continue;
      }

      const i = indice.get(d);
      const info = DIAS_ORDENADOS[i];
      const boton = crear("button", "dia");
      boton.type = "button";
      boton.style.setProperty("--acento", ACENTOS[info.escena] || "var(--coral)");
      boton.style.setProperty("--i", orden++);
      boton.setAttribute("aria-label", `${NOMBRES_DIA[f.getDay()]} ${d}: ${info.titulo}. Ver panorama`);
      if (info.especial) boton.classList.add("dia--especial");
      if (info.incognito) boton.classList.add("dia--incognito");
      if (f < HOY) boton.classList.add("dia--pasado");
      if (esHoy) boton.classList.add("dia--hoy");

      const fecha = crear("span", "dia__fecha");
      fecha.append(
        crear("span", "dia__semana", NOMBRES_DIA[f.getDay()]),
        crear("span", "dia__num", d)
      );
      boton.append(
        fecha,
        crear("span", "dia__emoji", info.emoji),
        crear("span", "dia__titulo", info.titulo),
        crear("span", "dia__ver", "ver panorama →")
      );

      if (esHoy) boton.append(crear("span", "dia__etiqueta", "¡hoy!"));
      else if (f < HOY) boton.append(crear("span", "dia__sello", "♥ vivido"));
      else if (info.especial) boton.append(crear("span", "dia__etiqueta", info.etiqueta || "especial"));

      boton.addEventListener("click", () => abrirModal(i, boton));
      cal.append(boton);
    }

    // Completa la última semana: un guiño a enero y el resto vacío
    const resto = (desfase + total) % 7;
    if (resto) {
      const enero = crear("div", "celda celda--fuera celda--enero");
      enero.append(
        crear("span", "celda__num", "1"),
        crear("span", "celda__hoy", "enero 🔒"),
        crear("span", "celda__pronto", "muy pronto…")
      );
      cal.append(enero);
      for (let i = resto + 1; i < 7; i++) cal.append(crear("div", "celda celda--vacia"));
    }
  }

  /* ---------------- Ventana del panorama ---------------- */
  const modal = $("#modal");
  const tarjeta = $("#tarjeta");
  const btnAnterior = $("#anterior");
  const btnSiguiente = $("#siguiente");
  let actual = -1;
  let ultimoFoco = null;
  let turnoFoto = 0;

  // La canción de la lista que corresponde a un día ("Título · Artista"), si tiene video
  function cancionDe(texto) {
    if (!texto) return null;
    return CANCIONES.find((c) => !c.misterio && c.youtube && texto === `${c.titulo} · ${c.artista}`) || null;
  }

  // Un enlace que hace sonar la canción en la radio (y, si algo falla, abre YouTube)
  function enlaceQueSuena(c, texto, clase = null) {
    const enlace = crear("a", clase, texto);
    enlace.href = `https://www.youtube.com/watch?v=${c.youtube}`;
    enlace.addEventListener("click", (e) => {
      e.preventDefault();
      radio.cambiar(c);
    });
    return enlace;
  }

  function abrirModal(i, origen) {
    ultimoFoco = origen || document.activeElement;
    modal.hidden = false;
    document.body.classList.add("sin-scroll");
    mostrar(i);
    $("#cerrar").focus();
  }

  function cerrarModal() {
    if (modal.hidden) return;
    modal.hidden = true;
    actual = -1;
    document.body.classList.remove("sin-scroll");
    if (ultimoFoco) ultimoFoco.focus();
  }

  function mostrar(i) {
    actual = Math.max(0, Math.min(DIAS_ORDENADOS.length - 1, i));
    const info = DIAS_ORDENADOS[actual];
    const f = fechaDe(info.dia);

    tarjeta.style.setProperty("--acento", ACENTOS[info.escena] || "var(--coral)");
    $("#modalFecha").textContent = `${NOMBRES_DIA[f.getDay()]} ${info.dia} de diciembre`;
    $("#modalTitulo").textContent = info.titulo;
    $("#modalDetalle").textContent = info.detalle || "";
    $("#modalPie").textContent = info.titulo;
    $("#modalContador").textContent = `${actual + 1} / ${DIAS_ORDENADOS.length}`;

    // Ticket con las entradas 🎟️
    const ticket = $("#modalEntradas");
    ticket.replaceChildren();
    if (info.entradas) {
      const e = info.entradas;
      const cantidad = e.cantidad || 1;
      const talon = crear("span", "ticket__talon");
      talon.append(
        crear("span", "ticket__cantidad", `×${cantidad}`),
        crear("span", "ticket__palabra", cantidad === 1 ? "entrada" : "entradas")
      );
      const cuerpo = crear("span", "ticket__cuerpo");
      cuerpo.append(crear("span", "ticket__etiqueta", "entradas para"));
      if (e.pelicula) cuerpo.append(crear("span", "ticket__pelicula", e.pelicula));
      const donde = [e.lugar, e.hora && `${e.hora} hrs`].filter(Boolean).join(" · ");
      if (donde) cuerpo.append(crear("span", "ticket__lugar", donde));
      ticket.append(talon, cuerpo);
    }
    ticket.hidden = !info.entradas;

    const cancion = $("#modalCancion");
    cancion.replaceChildren();
    const delDia = cancionDe(info.cancion);
    if (info.cancion) {
      cancion.append(crear("span", "modal__cancion-etiqueta", "♫ Sonará ese día"));
      if (delDia) {
        // Al abrir el día suena su canción en la radio de la página
        cancion.append(enlaceQueSuena(delDia, info.cancion));
        radio.cambiar(delDia);
      } else if (info.cancion.includes("·")) {
        const enlace = crear("a", null, info.cancion);
        enlace.href = buscarEnSpotify(info.cancion);
        enlace.target = "_blank";
        enlace.rel = "noopener";
        cancion.append(enlace);
      } else {
        cancion.append(crear("span", null, info.cancion));
      }
    }
    cancion.hidden = !info.cancion;

    cargarFoto(info);

    btnAnterior.disabled = actual === 0;
    btnSiguiente.disabled = actual === DIAS_ORDENADOS.length - 1;
    if (document.activeElement && document.activeElement.disabled) {
      (btnAnterior.disabled ? btnSiguiente : btnAnterior).focus();
    }

    // pequeña animación al cambiar de día
    tarjeta.classList.remove("cambio");
    void tarjeta.offsetWidth;
    tarjeta.classList.add("cambio");
  }

  function cargarFoto(info) {
    const marco = $("#modalFoto");
    const turno = ++turnoFoto;
    marco.className = `polaroid__foto escena escena--${info.escena || "atardecer"}`;
    marco.replaceChildren(crear("span", "escena__emoji", info.emoji));
    const src = fotoDe(info.foto);
    if (!src) return; // sin foto todavía: se queda el dibujo

    const img = new Image();
    img.alt = info.titulo;
    img.decoding = "async";
    img.onload = () => {
      if (turno !== turnoFoto) return; // ya se cambió de día
      marco.append(img);
      marco.classList.add("con-foto");
    };
    // Si la foto no existe, se queda el dibujo de la escena.
    img.src = src;
  }

  modal.addEventListener("click", (e) => {
    if (e.target.closest("[data-cerrar]")) cerrarModal();
  });
  btnAnterior.addEventListener("click", () => mostrar(actual - 1));
  btnSiguiente.addEventListener("click", () => mostrar(actual + 1));

  document.addEventListener("keydown", (e) => {
    if (modal.hidden) return;
    if (e.key === "Escape") cerrarModal();
    else if (e.key === "ArrowLeft" && actual > 0) mostrar(actual - 1);
    else if (e.key === "ArrowRight" && actual < DIAS_ORDENADOS.length - 1) mostrar(actual + 1);
    else if (e.key === "Tab") {
      const enfocables = [...tarjeta.querySelectorAll("button:not([disabled]), a[href]")];
      const primero = enfocables[0];
      const ultimo = enfocables[enfocables.length - 1];
      if (e.shiftKey && document.activeElement === primero) {
        e.preventDefault();
        ultimo.focus();
      } else if (!e.shiftKey && document.activeElement === ultimo) {
        e.preventDefault();
        primero.focus();
      }
    }
  });

  // Deslizar con el dedo para cambiar de día (celular)
  let toqueX = null;
  tarjeta.addEventListener("touchstart", (e) => { toqueX = e.touches[0].clientX; }, { passive: true });
  tarjeta.addEventListener("touchend", (e) => {
    if (toqueX == null) return;
    const dx = e.changedTouches[0].clientX - toqueX;
    toqueX = null;
    if (Math.abs(dx) < 60) return;
    if (dx < 0 && actual < DIAS_ORDENADOS.length - 1) mostrar(actual + 1);
    if (dx > 0 && actual > 0) mostrar(actual - 1);
  });

  /* ---------------- Pestañas de meses ---------------- */
  const pestañas = document.querySelectorAll(".mes");
  pestañas.forEach((pestaña) => {
    pestaña.addEventListener("click", () => {
      pestañas.forEach((p) => {
        const activa = p === pestaña;
        p.classList.toggle("activo", activa);
        p.setAttribute("aria-selected", String(activa));
        $("#panel-" + p.dataset.mes).hidden = !activa;
      });
    });
  });

  /* ---------------- Canciones ---------------- */
  function renderCanciones() {
    const lista = $("#canciones");
    CANCIONES.forEach((c, i) => {
      const li = crear("li");
      const numero = crear("span", "cancion__numero", `#${i + 1}`);
      numero.setAttribute("aria-hidden", "true");

      // Canción que todavía es misterio 🔒
      if (c.misterio) {
        const tarjeta = crear("div", "cancion cancion--misterio");
        tarjeta.setAttribute("aria-label", `Canción ${i + 1}: todavía es misterio`);
        const portada = crear("span", "cancion__portada cancion__portada--misterio");
        portada.append(crear("span", null, "?"));
        portada.setAttribute("aria-hidden", "true");
        const texto = crear("span", "cancion__texto");
        texto.append(
          crear("span", "cancion__titulo", "Canción misteriosa"),
          crear("span", "cancion__artista", "se revela pronto")
        );
        const candado = crear("span", "cancion__play", "🔒");
        candado.setAttribute("aria-hidden", "true");
        tarjeta.append(numero, portada, texto, candado);
        li.append(tarjeta);
        lista.append(li);
        return;
      }

      let enlace;
      if (c.youtube) {
        enlace = enlaceQueSuena(c, null, "cancion");
        enlace.setAttribute("aria-label", `${c.titulo} de ${c.artista}. Escuchar`);
      } else {
        enlace = crear("a", "cancion");
        enlace.href = buscarEnSpotify(`${c.titulo} ${c.artista}`);
        enlace.target = "_blank";
        enlace.rel = "noopener";
        enlace.setAttribute("aria-label", `${c.titulo} de ${c.artista}. Escuchar en Spotify`);
      }
      enlace.style.setProperty("--tono", TONOS[i % TONOS.length]);

      const portada = crear("span", "cancion__portada");
      portada.setAttribute("aria-hidden", "true");
      if (c.portada) {
        const img = new Image();
        img.alt = "";
        img.loading = "lazy";
        img.onerror = () => img.remove(); // si falla, queda el vinilo
        img.src = c.portada;
        portada.append(img);
      }

      const texto = crear("span", "cancion__texto");
      texto.append(
        crear("span", "cancion__titulo", c.titulo),
        crear("span", "cancion__artista", c.artista)
      );
      if (c.momento) texto.append(crear("span", "cancion__momento", c.momento));

      const play = crear("span", "cancion__play", "▶");
      play.setAttribute("aria-hidden", "true");

      enlace.append(numero, portada, texto, play);
      li.append(enlace);
      lista.append(li);
    });

    const m = /playlist\/([A-Za-z0-9]+)/.exec(CONFIG.spotifyPlaylist || "");
    if (m) {
      const iframe = document.createElement("iframe");
      iframe.src = `https://open.spotify.com/embed/playlist/${m[1]}`;
      iframe.title = "Playlist de nuestro verano";
      iframe.loading = "lazy";
      iframe.allow = "autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture";
      $("#spotify").append(iframe);
    }
  }

  /* ---------------- Música de fondo (YouTube) ---------------- */
  function crearRadio() {
    const conf = CONFIG.cancionFondo;
    const radio = $("#radio");
    const mini = $("#radioMini");
    const hero = $("#heroMusica");
    const nada = { tocar() {}, mostrar() {}, cambiar() {}, sonando: () => false };

    if (!conf || !conf.youtube) {
      radio.remove();
      mini.remove();
      hero.remove();
      return nada;
    }

    function ponerNombre(titulo, artista) {
      $("#radioTitulo").textContent = titulo;
      $("#radioArtista").textContent = artista;
      $("#radioMiniTexto").textContent = titulo;
      $("#heroMusicaTexto").textContent = `${titulo} · ${artista}`;
    }
    ponerNombre(conf.titulo, conf.artista);

    const boton = $("#radioBoton");
    let player = null;
    let listo = false;
    let pendiente = false;
    let sonando = false;
    let revision = null;
    let actualId = conf.youtube; // la canción que debería sonar
    let cargadoId = conf.youtube; // la que tiene cargada el reproductor
    let esperandoCue = false;

    function actualizar() {
      radio.classList.toggle("sonando", sonando);
      hero.classList.toggle("sonando", sonando);
      mini.classList.toggle("sonando", sonando);
      if (sonando) radio.classList.remove("toca");
      boton.textContent = sonando ? "❚❚" : "▶";
      boton.setAttribute("aria-label", sonando ? "Pausar" : "Reproducir");
    }

    function mostrar() {
      radio.classList.add("visible");
      mini.hidden = true;
    }

    function tocar() {
      mostrar();
      if (!listo) { pendiente = true; return; }
      pendiente = false;
      if (cargadoId !== actualId) {
        // Otra canción: se prepara (cue) y suena apenas esté lista.
        // (loadVideoById no arranca en algunos sitios después de haber sonado otra)
        cargadoId = actualId;
        esperandoCue = true;
        player.cueVideoById(actualId);
      } else {
        player.playVideo();
      }
      revisar();
    }

    // Algunos celulares no dejan que suene solo: entonces pedimos tocar el video.
    function revisar() {
      clearTimeout(revision);
      revision = setTimeout(() => { if (!sonando) radio.classList.add("toca"); }, 3000);
    }

    function pausar() {
      if (listo) player.pauseVideo();
    }

    // Cambia a otra canción ({ titulo, artista, youtube }) y la hace sonar
    function cambiar(c) {
      if (!c || !c.youtube) return;
      ponerNombre(c.titulo, c.artista);
      actualId = c.youtube;
      if (cargadoId === actualId && sonando) { mostrar(); return; } // ya está sonando
      tocar();
    }

    window.onYouTubeIframeAPIReady = () => {
      player = new YT.Player("radioVideo", {
        host: "https://www.youtube-nocookie.com",
        videoId: conf.youtube,
        width: "100%",
        height: "100%",
        playerVars: { playsinline: 1, rel: 0, modestbranding: 1 },
        events: {
          onReady: () => {
            listo = true;
            if (pendiente) tocar();
          },
          onStateChange: (e) => {
            if (e.data === YT.PlayerState.CUED && esperandoCue) { // la canción nueva está lista
              esperandoCue = false;
              player.playVideo();
              revisar();
              return;
            }
            if (e.data === YT.PlayerState.ENDED) { // vuelve a empezar
              player.seekTo(0);
              player.playVideo();
              return;
            }
            sonando = e.data === YT.PlayerState.PLAYING || e.data === YT.PlayerState.BUFFERING;
            actualizar();
          },
        },
      });
    };
    const script = document.createElement("script");
    script.src = "https://www.youtube.com/iframe_api";
    document.head.append(script);

    boton.addEventListener("click", () => (sonando ? pausar() : tocar()));
    hero.addEventListener("click", () => (sonando ? pausar() : tocar()));
    mini.addEventListener("click", tocar);
    $("#radioOcultar").addEventListener("click", () => {
      pausar();
      radio.classList.remove("visible", "toca");
      mini.hidden = false;
    });

    return { tocar, mostrar, cambiar, sonando: () => sonando };
  }

  /* ---------------- Sobre de bienvenida ---------------- */
  function iniciarSobre(radio) {
    // La carta aparece cada vez que se abre la página 💌
    const sobre = $("#sobre");
    document.body.classList.add("sin-scroll", "con-sobre");
    $("#sobreBoton").addEventListener("click", () => {
      if (sobre.classList.contains("abierto")) return;
      sobre.classList.add("abierto");
      radio.tocar(); // 🎵 empieza la canción de fondo
      setTimeout(() => sobre.classList.add("leyendo"), 1500);
      setTimeout(() => $("#entrar").focus({ preventScroll: true }), 2300);
    });
    $("#entrar").addEventListener("click", () => {
      sobre.classList.add("saliendo");
      document.body.classList.remove("sin-scroll", "con-sobre");
      setTimeout(() => sobre.remove(), 800);
    });
  }

  /* ---------------- Corazones y soles flotando ---------------- */
  function renderCielo() {
    const cielo = $("#cielo");
    const simbolos = ["♥", "✦", "☀", "✿"];
    for (let i = 0; i < 18; i++) {
      const s = crear("span", "flota", simbolos[i % simbolos.length]);
      s.style.left = (Math.random() * 100).toFixed(1) + "%";
      s.style.setProperty("--dur", (16 + Math.random() * 16).toFixed(1) + "s");
      s.style.setProperty("--delay", (-Math.random() * 32).toFixed(1) + "s");
      s.style.setProperty("--tam", (0.8 + Math.random() * 1.1).toFixed(2) + "rem");
      s.style.setProperty("--deriva", Math.round(Math.random() * 120 - 60) + "px");
      cielo.append(s);
    }
  }

  const radio = crearRadio(); // antes que todo: los días y las canciones la usan
  renderCuenta();
  renderCalendario();
  renderCanciones();
  renderCielo();
  iniciarSobre(radio);
};
