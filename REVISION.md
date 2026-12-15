# Revisión técnica del contenido

Las fichas están en `js/content.js` (`CARDS` e `INST`). Son textos de divulgación que simplifican conceptos técnicos. Antes de publicar, INSEIN debería validar cada referencia.

## Prioridad alta (marcadas `v: true` en el código)

| Ficha | Referencia citada | Qué validar |
|---|---|---|
| `careta` | NFPA 70E · ASTM F2178 | Que ASTM F2178 sea la norma adecuada para pantallas faciales con valor de arco |
| `fuga` | IEC 61008-1 · NB 777 | Exigencia de diferencial de 30 mA en la NB 777 y en qué circuitos |
| `caida_objetos` | ANSI/ISEA Z89.1 · DL 16998 | Cita de la Ley General de Higiene, Seguridad Ocupacional y Bienestar |
| `ascensor` | NFPA 101 · ASME A17.1 | Fuente de la señal «en caso de incendio no use el ascensor» |
| `regleta` | NFPA 70 · NB 777 | Si la NB 777 trata regletas y tomas múltiples |
| Institución `MTEPS` | Ministerio de Trabajo, Empleo y Previsión Social | Nombre vigente del ministerio |

## Resto de referencias citadas

| Ficha | Referencia |
|---|---|
| `casco` | ANSI/ISEA Z89.1, Clase E (ensayado a 20 000 V) |
| `lentes` | ANSI/ISEA Z87.1 |
| `guantes` | ASTM D120 / IEC 60903 (Clase 00 hasta 500 V CA; Clase 0 hasta 1000 V CA) |
| `ropa` | NFPA 70E · ASTM F1506 |
| `pinza` | IEC 61010-2-032 · CAT III / CAT IV (IEC 61010-1) |
| `detector` | NFPA 70E, Art. 120 · IEC 61243-3 |
| `candado`, `loto_npc`, `loto_ok`, `reenergizar` | OSHA 29 CFR 1910.147 · NFPA 70E, Art. 120 |
| `ext_agua`, `ext_co2`, `ext_pqs`, `clases_fuego`, `triangulo`, `agua_c`, `aceite_agua`, `reignicion` | NFPA 10 |
| `corriente_cero`, `verificacion` | NFPA 70E, Art. 120 |
| `rotulado` | NFPA 70E · NFPA 70 |
| `jerarquia` | ISO 45001 (8.1.2) · NIOSH |
| `choque` | IEC 60479-1 |
| `epp_tablero`, `arco`, `limite_arco` | NFPA 70E, Art. 130 · IEEE 1584 (1,2 cal/cm² para el límite de arco) |
| `humo` | NFPA (educación pública) · NFPA 101 |
| `alarma` | NFPA 72 |
| `puerta` | NFPA 80 · NFPA 101 |
| `emergencia_luz`, `evacuacion`, `calor` | NFPA 101 |
| `desarrollado` | NFPA 10 · NFPA 101 |
| `bomba_ci` | NFPA 20 · NFPA 70, Art. 695 · NFPA 25 |
| `rociadores` | NFPA 13 · NFPA 25 |
| `sin_presion`, `verif_pinza` | NFPA 20 · NFPA 25 |
| `metal` | NFPA 70E (distancias de aproximación) |

## Valores del juego que son ilustrativos

- Corrientes medidas: luces 1,8 A, fuga 0,3 A, portón 3,2 A (nivel 1); regleta 14,8 A (nivel 2); iluminación 18,2 A, compresor 31,5 A y bomba 38,5 A (nivel 3).
- Tensión del verificador: 220 V (red de Bolivia).
- Tiempos de propagación del fuego y del humo, y duración de los extintores: simplificados para el juego.

## Decisiones de diseño a confirmar

- En el nivel 1, operar el tablero exige guantes dieléctricos y lentes. En el nivel 3, cruzar el límite de arco exige ropa resistente al arco, careta, guantes y casco.
- En el nivel 2 se puede apagar la regleta con agua después de cortar la energía (pasa a ser fuego Clase A). Con CO₂ se apaga directamente, pero se reaviva una vez si el circuito sigue energizado.
- El «calzado de seguridad» no aparece como EPP para no repetir la discusión del proyecto anterior; se puede agregar.
