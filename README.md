# ☀️ Calendario de Verano

Nuestro verano, día por día: del 21 al 31 de diciembre. 🔒 Se abre con clave.

## Cómo funciona la clave

Todo el contenido (los panoramas, los textos, las fotos y las canciones) está **cifrado**
en `contenido.js`. Sin la clave es solo un montón de letras al azar, aunque alguien
descargue los archivos o mire el código de la página.

Al poner la clave correcta, el navegador lo descifra ahí mismo y la recuerda en ese
dispositivo, para no pedirla en cada visita. No importan las mayúsculas ni las tildes.

## Qué hay en la carpeta

| Archivo | Para qué sirve |
|---|---|
| `index.html` | La página |
| `contenido.js` | 🔒 El contenido cifrado (no se edita a mano) |
| `candado.js` | La pantalla que pide la clave y abre el contenido |
| `app.js` | Lo que arma el calendario una vez abierto |
| `estilos.css` | Colores y diseño |

## Cambiar los panoramas

Los originales (`datos.js` y la carpeta `fotos`) **no se suben a GitHub**: se guardan
aparte, en una carpeta privada. Después de cambiarlos se vuelve a cifrar con:

```bash
CLAVE='la clave' swift herramientas/cifrar.swift privado calendario-de-verano/contenido.js
```

y se sube el nuevo `contenido.js`.

## Fotos

- Cada foto va en `privado/fotos` con el número del día: `21.jpg`, `22.jpg`… `31.jpg`.
- Mejor JPG de menos de 1 MB (las .HEIC del iPhone no se ven en todos los navegadores).
- Si un día todavía no tiene foto, se ve un dibujito en su lugar.

## Truquitos

- Para ver cómo se verá un día en particular: agrega `?hoy=2026-12-25` al final del link.
- El sobre con la carta aparece cada vez que se abre la página.
- Después de subir un cambio, GitHub tarda 1–2 minutos en publicarlo.
