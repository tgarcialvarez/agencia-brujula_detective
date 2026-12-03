# Agencia Brújula: tras la pista de NIEBLA

Juego de detectives geográfico para móvil (formato vertical). Persigue a los ladrones del sindicato NIEBLA
por 87 ciudades del mundo, interroga testigos, rellena el expediente y consigue la orden de arresto antes
del domingo a las 17:00.

Es un juego **original** inspirado en el género de persecución geográfica: nombre, personajes, textos,
arte e iconos son propios. No usa recursos del juego de 1991 (ni su marca, ni sus gráficos, música o textos),
porque esos siguen protegidos por derechos de autor.

## Cómo jugar ya

- **En el PC:** doble clic en `Jugar.bat` (o abre `index.html` con Chrome o Edge). Para verlo como en un móvil,
  pulsa F12 y activa la vista de dispositivo (Ctrl+Shift+M).
- **En el móvil:** sube la carpeta a cualquier hosting estático con https (GitHub Pages, Netlify, Cloudflare Pages).
  Al abrirla en el móvil, usa "Añadir a pantalla de inicio": se instala como app y funciona sin conexión.
- **Como app Android (APK):** con Node.js y Android Studio instalados, en una carpeta nueva:
  ```
  npm init -y
  npm i @capacitor/core @capacitor/cli @capacitor/android
  (copia aquí esta carpeta "movil" con el nombre "www")
  npx cap init "Agencia Brujula" com.tony.brujula --web-dir=www
  npx cap add android
  npx cap open android
  ```
  Android Studio genera el APK (Build > Build APK).

## Qué hay de nuevo respecto al original

- 87 ciudades en 87 países, una por país.
- Banderas, capitales, monedas y nombres vigentes en 2026. Ejemplos que se muestran como "Dato actualizado":
  Astaná (Kazajistán), Macedonia del Norte, Chequia, Türkiye, Kyiv, Sudán del Sur (2011),
  euro en Croacia (2023) y en Bulgaria (2026), Nusantara (Indonesia), capitales de Bolivia.
- Pistas de 6 tipos: monumentos, bandera (con imagen), moneda, idioma, región y capital.
- 12 sospechosos originales + la jefa, la Condesa Bruma (aparece en el rango más alto).
- 5 rangos; las rutas se alargan al ascender. Progreso y caso en curso se guardan solos.

## Archivos

| Archivo | Contenido |
|---|---|
| `index.html`, `css/`, `js/juego.js` | El juego |
| `js/datos.js` | Ciudades, pistas, monedas e idiomas (editable a mano) |
| `js/personajes.js` | Sospechosos, rasgos y frases de testigos |
| `js/mapa.js` | Contorno del mapa mundial |
| `banderas/` | Banderas SVG actuales |
| `manifest.webmanifest`, `sw.js`, `iconos/` | Instalación como app y modo sin conexión |

Para añadir una ciudad, copia una entrada de `js/datos.js`, cambia sus datos, añade su bandera en `banderas/`
y súmala a la lista de `sw.js`.

## Fuentes y licencias

- Datos de países: paquete `world-countries` 5.1.0 (mledoze/countries, licencia ODbL), revisado y corregido a mano.
- Banderas: `flag-icons` 7.6.0 (licencia MIT).
- Mapa: Natural Earth 1:110m (dominio público), vía `world-atlas`.
- Textos, personajes, avatares e iconos: creados para este juego.

Los textos de licencia están en `licencias/`.
