# Ampi: Ingeniería en Acción

Juego de plataformas y puzles en estilo 8 bits de INSEIN. El protagonista, **Ampi**, es una pinza amperimétrica que resuelve tres órdenes de trabajo de seguridad eléctrica y protección contra incendios. Está pensado para estudiantes universitarios y público no técnico.

## Cómo abrirlo

No necesita instalación ni conexión a internet.

- **Doble clic en `index.html`**: se abre en el navegador (Chrome, Edge o Firefox).
- Para publicarlo, basta con subir la carpeta completa a cualquier hosting estático (por ejemplo, Cloudflare Pages, como el juego anterior).

El progreso (estrellas y fichas de la bitácora) se guarda en el navegador (`localStorage`).

## Cómo se juega

| Tecla | Acción |
|---|---|
| ← → / A D | Moverse y empujar cajas |
| ↑ / W / Espacio | Saltar y subir escaleras |
| ↓ / S | Agacharse (respirar bajo el humo) y bajar escaleras |
| E | Interactuar: recoger, medir con la pinza, operar tableros y puertas |
| F | Usar la herramienta elegida (extintor, verificador) |
| 1-6 / Q | Elegir herramienta |
| O / B / Esc / M | Orden de trabajo / Bitácora / Pausa / Sonido |

En pantallas táctiles aparecen botones en pantalla (se juega en horizontal).

## Diseño

Cada nivel es una **orden de trabajo** con varias soluciones válidas. El informe final evalúa *cómo* se resolvió, no solo si se llegó a la salida, y muestra las otras formas de resolverlo.

- **Método de ingeniería**: Observa → Mide → Planifica → Ejecuta → Verifica.
- **Jerarquía de controles**: eliminar el peligro en la fuente vale más que esquivarlo; el EPP es la última barrera.
- **Fichas**: cada objeto, acción o error abre una ficha con su uso, su importancia, la norma de referencia y la institución que la emite. Todas quedan en la Bitácora.
- **Física del mundo real**: gravedad, cajas de madera (aislantes y combustibles) y metálicas (conductoras y pesadas), agua y metal que conducen, fuego que se propaga por material combustible, humo que sube, se acumula bajo el techo y baja, y calor sobre las llamas.

### Niveles

| Nivel | Tema | Puzle principal | Soluciones |
|---|---|---|---|
| 1. El taller | Seguridad eléctrica | Charco energizado por una extensión dañada. Los rótulos del tablero están cambiados. | Medir, cortar el interruptor correcto, bloquear (LOTO) y verificar (3★) · Rodear por arriba con casco (2★, el peligro queda) |
| 2. Las oficinas | Incendios | Regleta sobrecargada que incendia el archivo; un compañero no se enteró. | Alarma + cortar energía + agua · Alarma + CO₂ · Alarma + cerrar la puerta y evacuar agachado |
| 3. La planta | Integrado | La bomba contra incendios no tiene energía; derrame de aceite en llamas. | Polvo químico en el aceite, desenergizar, bloquear, verificar, instalar la barra de cobre, reenergizar, arrancar la bomba y verificar con la pinza |

Errores con consecuencia y ficha propia: agua sobre equipo energizado o sobre aceite, usar el ascensor, trabajar energizado (arco eléctrico), tocar metal energizado, no bloquear (un compañero reenergiza), pasar sobre el fuego, quedarse de pie en el humo.

## Música y animación

- **Música chiptune original** (`js/music.js`), sintetizada en vivo con Web Audio al estilo NES: pulso al 25 % (melodía), pulso al 12,5 % (arpegios), onda triangular (bajo) y ruido (batería). Un tema por pantalla: menú (Do mayor), «Danza del circuito» (nivel 1, Mi menor, rápido y saltarín), «Alarma en la oficina» (nivel 2, La menor, tenso) «Bomba al máximo» (nivel 3, Re menor, tema de jefe final con bajo ostinato) y «Misión cumplida» (informe y final, Sol mayor, himno luminoso).
- Los temas de nivel son un **homenaje a la música de Toby Fox en *Undertale***: toman la forma y la energía de «Spider Dance», «Megalovania» y «Hopes and Dreams» con melodías propias. El homenaje figura en «Acerca del juego».
- Cada tema es una lista de compases editable (`TRACKS`): 16 semicorcheas por compás, `.` prolonga y `-` es silencio.
- La música baja de volumen mientras hay una ficha abierta y se puede apagar desde la pausa. **M** silencia todo.
- **Animaciones**: Ampi respira, se estira al saltar y se aplasta al aterrizar (con polvo), extiende el brazo al empujar o descargar un extintor, trepa alternando brazos, levanta cada objeto que recoge y saca una chispa entre las mordazas al medir. Los NPC caminan con cuadros propios y mueven la boca al hablar.
- **Texto tipo RPG de 8 bits**: fichas, órdenes de trabajo, informes y globos de diálogo se escriben letra por letra. **E** completa el texto y una segunda **E** cierra.

## Estructura

```
index.html        Página única
css/style.css     Interfaz (menús, fichas, informes)
js/font.js        Fuente pixel 5x7 propia
js/sprites.js     Pixel art: paleta, Ampi, objetos y escenario
js/content.js     Fichas, instituciones y órdenes de trabajo (textos)
js/engine.js      Motor: física, fuego, humo, electricidad, interacción y render
js/levels.js      Los 3 niveles: mapa, entidades, guion y evaluación
js/ui.js          Pantallas, modales, bitácora, guardado y controles táctiles
js/music.js       Secuenciador chiptune y temas originales
js/main.js        Arranque, bucle de juego y efectos de sonido
assets/           Logo oficial de INSEIN
```

Sin dependencias ni paso de compilación: son scripts clásicos para que funcione con doble clic.

## Cómo agregar un nivel

1. Agrega su orden de trabajo en `LEVELS_INFO` (`js/content.js`).
2. Define el nivel en `js/levels.js` con `map` (rectángulos de tiles), `setup` (interruptores, circuitos y entidades), `objective`, `on` (eventos) y `evaluate` (informe), y súmalo a `G.LEVELS`.
3. Si aparece un objeto o concepto nuevo, agrega su ficha en `CARDS`.

Tiles: `#` sólido, `=` plataforma, `H` escalera, `w` agua, `o` aceite, `c` caja de cartón (sólida, combustible), `p` estante con papeles y `q` pallets (no sólidos, combustibles).

## Revisión del contenido

Las referencias normativas deben ser validadas por INSEIN antes de publicar. Ver [REVISION.md](REVISION.md).
