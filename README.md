# Más allá de la pantalla

**Un juego de LOTUS INNOVATION STUDIO.**

Juego de plataformas 2D narrativo en pixel art, hecho con Phaser 4, TypeScript y Vite.
Incluye la historia completa: prólogo, 9 capítulos, dos finales y epílogo, con cinemáticas ilustradas.

## Cómo jugar

```bash
npm install      # solo la primera vez
npm run dev      # abre http://localhost:5173
```

| Acción | Teclado | Mando |
|---|---|---|
| Moverse | Flechas o A / D | Stick o cruceta |
| Saltar (mantén para subir más) | Espacio, Z o ↑ | A |
| **Prestar atención** (mantener) | Shift o X | Gatillos o botones superiores |
| Hablar / interactuar | E | X o Y |
| Avanzar diálogo o cinemática | Espacio o Enter | A |
| Saltar una cinemática | mantener Esc | — |
| Pausa y modo de asistencia | Esc | Start |

## La historia jugable

| Paso | Contenido |
|---|---|
| Prólogo (cinemática) | La excursión, la lluvia, las botas rojas y Mateo |
| 1. Cinco minutos más | Casa, camino a la escuela, Tomás, la tarde con mamá |
| 2. La habitación sin tiempo | Leo conoce a Mía y aprende a **prestar atención** |
| 3. La Ciudad del Scroll | Anuncios que atraen y suelo que desaparece |
| 4. El Laberinto del Scroll | Caminos que cambian al salir de la vista; la ruta popular da vueltas |
| 5. El Mundo de los Recuerdos | Objetos que reconstruyen escenas; la fotografía «M. A.» |
| 6. El Mundo de las Notificaciones | Burbujas que empujan o sirven de plataforma; Mía y Daniel |
| 7. El Reino de las Vidas Perfectas | Espejos y suelos falsos; Leo recuerda el nombre de Mateo |
| 8. El Algoritmo | Persecución y prueba final de atención (sin golpearlo) |
| 9. La Habitación Vacía | Caminar, mirar la pantalla y elegir **Continuar** o **Apagar** |
| Final Continuar | Una sala que se repite y se apaga; se termina dejando de mirar (mantener Shift) |
| Final Apagar | Ayudar a mamá, escribirle a Tomás, Mía y la ciudad de cartón de Daniel |
| Epílogo | El parque: guardar el teléfono y platicar con Tomás |

El título ofrece **Continuar**, **Nueva partida**, **Elegir capítulo** (los ya alcanzados) y el **modo de asistencia**.

Atajos que solo funcionan con `npm run dev`:
- `?cap=laberinto` abre un capítulo, `?cap=laberinto&sala=sala2` una sala concreta.
- `?cine=prologo` reproduce una cinemática.
- Teclas **1–6** dentro del juego: saltar a otra sala del capítulo.

## Publicar (itch.io / GitHub Pages)

```bash
npm run build    # genera la carpeta dist/
```
- **itch.io:** comprime el contenido de `dist/` en un .zip y súbelo como proyecto HTML.
- **GitHub Pages:** publica la carpeta `dist/` (las rutas son relativas).

## Estructura

```
src/
  config.ts              resolución 320x180 y valores del movimiento y la cámara (para afinar)
  chapters/registry.ts   capítulos: color dominante, fondo, salas, si ya hay "prestar atención"
  systems/Flujo.ts       orden de la historia (cinemáticas, capítulos y las dos ramas finales)
  scenes/                Boot, Título, Juego, Diálogo, Cinemática, Pausa, Fin
  entities/              Leo, Mía, anuncios, plataformas, ola, fragmentos, mecánicas (cambiantes,
                         burbujas, espejos, recuerdos), decorados
  arte/                  Pincel (pixel art sin suavizado), personajes y retratos, escenarios
  systems/               controles, atención, guardado, sonido (jsfxr), fondos, fuente pixel, diálogos
public/assets/
  levels/<capítulo>/     mapas de Tiled (.tmj) + tileset temporal del capítulo
  dialogues/es/          diálogos y frases de cada capítulo (JSON)
  cinematicas/es.json    guion de todas las cinemáticas
  sfx/efectos.json       efectos de sonido (formato de sfxr.me)
tools/
  salas/<capítulo>/      bocetos de las salas
  ascii-a-tiled.mjs      convierte los bocetos en mapas .tmj  (npm run salas [capítulo])
```

### Cómo se arma una sala
Cada sala es un mapa de Tiled con una capa `suelo` (tiles sólidos), opcionalmente `falsas`
(suelo que solo lo parece) y una capa `objetos`. Los objetos tienen un tipo y propiedades:

- **Lugares**: `inicio`, `control`, `salida`, `bucle`
- **Mecánicas**: `plataforma_real`, `suelo_desvanece`, `anuncio`, `cambiante`, `burbuja`, `espejo`, `objeto` / `destino` / `reconstruye`, `zona_atencion`, `ola`, `puerta`
- **Historia**: `mia` (puntos de espera), `persona`, `interactuar`, `dialogo`, `evento`, `fragmento`, `susurro`, `texto`

Las propiedades de historia se ejecutan en orden: `bark` → `dialogo` → `cine` → `marca` → `rama` / `fin`.
Con `requiere` se condiciona algo a una marca (por ejemplo `requiere: 'regada>=3'`).

⚠️ `npm run salas` vuelve a generar los `.tmj` desde los bocetos. Si editas una sala en Tiled, deja de usar su boceto.

## Arte
Todo el arte es pixel art generado por código y sigue siendo **provisional**:
- sprites de juego en cuadrículas de letras (`src/systems/PixelArt.ts`);
- retratos, figuras y escenarios de las cinemáticas con un "pincel" sin suavizado (`src/arte/`), basados en las ilustraciones del tráiler.

Cuando exista arte final (Aseprite, LibreSprite o Piskel), basta con cargar imágenes con las mismas claves de textura.

## Créditos
Historia original, dirección, diseño, programación y arte: **LOTUS INNOVATION STUDIO**.
Hecho con Phaser 4, TypeScript y Vite. Efectos de sonido con jsfxr.
