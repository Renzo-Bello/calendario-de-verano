/* ================================================================
   Candado 🔒: pide la clave y abre el contenido cifrado (contenido.js).
   PBKDF2-SHA256 + AES-256-GCM con Web Crypto. Sin la clave no se puede leer.
   La llave se recuerda en el dispositivo para no pedirla en cada visita.
   ================================================================ */
(() => {
  "use strict";

  const RECORDADA = "calendario-de-verano:llave";
  const candado = document.getElementById("candado");
  const form = document.getElementById("candadoForm");
  const input = document.getElementById("candadoClave");
  const boton = document.getElementById("candadoBoton");
  const error = document.getElementById("candadoError");

  const deBase64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  const aBase64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf)));
  // Igual que en cifrar.swift: sin espacios al borde, minúsculas y sin tildes.
  const normalizar = (s) => s.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

  async function derivarLlave(clave, c) {
    const base = await crypto.subtle.importKey(
      "raw", new TextEncoder().encode(normalizar(clave)), "PBKDF2", false, ["deriveKey"]
    );
    return crypto.subtle.deriveKey(
      { name: "PBKDF2", salt: deBase64(c.sal), iterations: c.iter, hash: "SHA-256" },
      base, { name: "AES-GCM", length: 256 }, true, ["decrypt"]
    );
  }

  async function abrir(llave, c) {
    const plano = await crypto.subtle.decrypt({ name: "AES-GCM", iv: deBase64(c.iv) }, llave, deBase64(c.datos));
    const carga = JSON.parse(new TextDecoder().decode(plano));
    // datos.js define CONFIG, DIAS y CANCIONES
    const datos = new Function(carga.datos + "\n;return { CONFIG, DIAS, CANCIONES };")();
    datos.FOTOS = carga.fotos || {};
    return datos;
  }

  function entrar(datos) {
    candado.classList.add("abierto");
    setTimeout(() => candado.remove(), 700);
    window.iniciarCalendario(datos);
  }

  async function probarRecordada(c) {
    try {
      const guardada = JSON.parse(localStorage.getItem(RECORDADA) || "null");
      if (!guardada || guardada.sal !== c.sal) return false;
      const llave = await crypto.subtle.importKey("raw", deBase64(guardada.k), "AES-GCM", false, ["decrypt"]);
      entrar(await abrir(llave, c));
      return true;
    } catch (e) {
      try { localStorage.removeItem(RECORDADA); } catch (_) { /* nada */ }
      return false;
    }
  }

  async function iniciar() {
    const c = window.CONTENIDO;
    if (!c || !window.crypto || !crypto.subtle) {
      error.textContent = "Este navegador no puede abrir el calendario 😢 Prueba con Chrome o Safari.";
      boton.disabled = true;
      return;
    }
    if (await probarRecordada(c)) return;

    candado.classList.add("listo");
    input.focus({ preventScroll: true });

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!input.value.trim()) return;
      error.textContent = "";
      boton.disabled = true;
      boton.textContent = "abriendo…";
      try {
        const llave = await derivarLlave(input.value, c);
        const datos = await abrir(llave, c);
        try {
          const crudo = await crypto.subtle.exportKey("raw", llave);
          localStorage.setItem(RECORDADA, JSON.stringify({ sal: c.sal, k: aBase64(crudo) }));
        } catch (_) { /* si no se puede recordar, igual entra */ }
        entrar(datos);
      } catch (err) {
        error.textContent = "Esa no es la clave 🙈";
        form.classList.remove("temblar");
        void form.offsetWidth;
        form.classList.add("temblar");
        input.select();
        boton.disabled = false;
        boton.textContent = "Abrir ✨";
      }
    });
  }

  iniciar();
})();
