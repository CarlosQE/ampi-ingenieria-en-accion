// Contenido educativo: fichas, instituciones y órdenes de trabajo.
// Las referencias normativas marcadas con v:true deben ser validadas por INSEIN (ver REVISION.md).
(function () {
  const CATS = {
    EPP: { n: 'Equipo de protección personal', c: '#78be44' },
    HERRAMIENTA: { n: 'Herramienta', c: '#4a90c0' },
    INCENDIOS: { n: 'Protección contra incendios', c: '#ff5a4e' },
    MATERIALES: { n: 'Materiales', c: '#d9823b' },
    CONCEPTO: { n: 'Concepto de ingeniería', c: '#ffc72c' },
    RIESGO: { n: 'Riesgo', c: '#ff8c1a' },
  };

  // a = primer bloque, b = segundo bloque. Etiquetas según categoría.
  const CARDS = {
    // ---- EPP ----
    casco: {
      cat: 'EPP', t: 'Casco dieléctrico Clase E', icon: 'casco',
      a: 'Protege la cabeza de golpes y de la caída de objetos. La Clase E además aísla frente a contactos eléctricos accidentales.',
      b: 'Las lesiones en la cabeza suelen ser graves e irreversibles. Un objeto pequeño que cae desde una estantería puede causar un accidente serio.',
      norma: 'ANSI/ISEA Z89.1, Clase E (ensayado a 20 000 V).', inst: ['ANSI', 'ISEA'],
    },
    lentes: {
      cat: 'EPP', t: 'Lentes de seguridad', icon: 'lentes',
      a: 'Protegen los ojos de partículas, chispas y salpicaduras.',
      b: 'Al operar un tablero puede saltar una chispa o un fragmento. Los ojos no se regeneran: un segundo sin protección puede costar la vista.',
      norma: 'ANSI/ISEA Z87.1, protección ocular y facial.', inst: ['ANSI', 'ISEA'],
    },
    guantes: {
      cat: 'EPP', t: 'Guantes dieléctricos', icon: 'guantes',
      a: 'Guantes de goma aislante para trabajar cerca de partes energizadas. Se usan con protectores de cuero encima.',
      b: 'Las manos son el primer punto de contacto con la electricidad. Antes de cada uso se inspeccionan inflándolos, para detectar poros o cortes.',
      norma: 'ASTM D120 / IEC 60903 (Clase 00: hasta 500 V CA; Clase 0: hasta 1000 V CA).', inst: ['ASTM', 'IEC'],
    },
    ropa: {
      cat: 'EPP', t: 'Ropa resistente al arco (ignífuga)', icon: 'ropa',
      a: 'Ropa que no se enciende ni se derrite ante un arco eléctrico. Su protección se mide en cal/cm² (valor de arco, ATPV).',
      b: 'La ropa común puede encenderse o derretirse sobre la piel y agravar mucho las quemaduras, incluso después de que el arco terminó.',
      norma: 'NFPA 70E (categorías de EPP) · ASTM F1506.', inst: ['NFPA', 'ASTM'],
    },
    careta: {
      cat: 'EPP', t: 'Careta para arco eléctrico', icon: 'careta',
      a: 'Pantalla con valor de arco que protege cara y cuello del calor y la luz intensa de un arco eléctrico.',
      b: 'Un arco alcanza en milisegundos temperaturas mayores que las de la superficie del Sol. La cara y los ojos son lo más expuesto al operar un tablero.',
      norma: 'NFPA 70E · ASTM F2178.', inst: ['NFPA', 'ASTM'], v: true,
    },
    // ---- Herramientas ----
    pinza: {
      cat: 'HERRAMIENTA', t: 'Pinza amperimétrica (¡soy yo, Ampi!)', icon: 'pinza',
      a: 'Mide la corriente de un conductor sin tocarlo ni cortarlo: abraza UN solo conductor y lee el campo magnético que produce la corriente.',
      b: 'Sirve para diagnosticar sobrecargas y saber qué circuito alimenta a qué equipo. Si abrazas la ida y la vuelta juntas, los campos se anulan y marca 0.',
      norma: 'IEC 61010-2-032 · Categorías de medición CAT III y CAT IV (IEC 61010-1).', inst: ['IEC'],
    },
    detector: {
      cat: 'HERRAMIENTA', t: 'Verificador de ausencia de tensión', icon: 'detector',
      a: 'Comprueba si un conductor tiene tensión. Se prueba antes y después en una fuente conocida (prueba viva–muerta–viva).',
      b: 'Apagar un interruptor no garantiza nada: el rótulo puede estar mal o puede haber otra fuente. Solo la verificación con un instrumento adecuado confirma que se puede trabajar.',
      norma: 'NFPA 70E, Art. 120 · IEC 61243-3.', inst: ['NFPA', 'IEC'],
    },
    candado: {
      cat: 'HERRAMIENTA', t: 'Candado y tarjeta de bloqueo (LOTO)', icon: 'candado',
      a: 'Mantiene un interruptor en posición abierta y avisa quién está trabajando. Solo quien lo colocó puede retirarlo.',
      b: 'Muchos accidentes ocurren cuando alguien vuelve a energizar un equipo sin saber que otra persona trabaja en él.',
      norma: 'OSHA 29 CFR 1910.147 · NFPA 70E, Art. 120.', inst: ['OSHA', 'NFPA'],
    },
    ext_agua: {
      cat: 'INCENDIOS', t: 'Extintor de agua (Clase A)', icon: 'ext_agua',
      a: 'Para sólidos comunes: madera, papel, cartón y telas. Apaga enfriando el material.',
      b: '¡Nunca sobre equipos energizados (el agua conduce) ni sobre aceites o combustibles (esparce el fuego)!',
      norma: 'NFPA 10, extintores portátiles.', inst: ['NFPA'],
    },
    ext_co2: {
      cat: 'INCENDIOS', t: 'Extintor de CO₂ (Clases B y C)', icon: 'ext_co2',
      a: 'Desplaza el oxígeno. Es ideal para equipos eléctricos y líquidos inflamables: no conduce y no deja residuos.',
      b: 'En sólidos (Clase A) es poco efectivo y el fuego puede reavivarse. En espacios cerrados también reduce el oxígeno para las personas.',
      norma: 'NFPA 10.', inst: ['NFPA'],
    },
    ext_pqs: {
      cat: 'INCENDIOS', t: 'Extintor de polvo químico seco ABC', icon: 'ext_pqs',
      a: 'Polvo (fosfato monoamónico) que interrumpe la reacción química del fuego. Sirve para Clases A, B y C.',
      b: 'Es muy versátil, pero su residuo es corrosivo para equipos electrónicos y al descargarlo reduce la visibilidad.',
      norma: 'NFPA 10.', inst: ['NFPA'],
    },
    barra_cobre: {
      cat: 'MATERIALES', t: 'Barra de cobre', icon: 'barra_cobre',
      a: 'El cobre es un excelente conductor: sus electrones libres dejan pasar la corriente con muy poca resistencia. Por eso se usa en barras y cables.',
      b: 'Instalar una barra en un circuito energizado puede provocar un arco eléctrico. Primero se desenergiza, se bloquea y se verifica.',
      norma: 'Principio físico · NFPA 70E, Art. 120.', inst: ['NFPA'],
    },
    tablon: {
      cat: 'MATERIALES', t: 'Tablón de madera', icon: 'tablon',
      a: 'La madera seca es aislante: casi no deja pasar la corriente.',
      b: 'Pero es combustible. Cada material tiene propiedades distintas, y elegir el adecuado para cada situación es parte de la ingeniería.',
      norma: 'Principio físico.', inst: [],
    },
    // ---- Conceptos y riesgos ----
    corriente_cero: {
      cat: 'CONCEPTO', t: '0 A no significa «sin tensión»', icon: 'pinza',
      a: 'La pinza mide corriente, y la corriente solo circula si hay algo funcionando (una carga). Un cable puede marcar 0 A y seguir energizado a 220 V.',
      b: 'Para saber si hay tensión se usa un verificador de tensión. La pinza diagnostica; el verificador confirma.',
      norma: 'NFPA 70E, Art. 120 (verificación de ausencia de tensión).', inst: ['NFPA'],
    },
    fuga: {
      cat: 'CONCEPTO', t: 'Corriente de fuga', icon: 'pinza',
      a: 'Este circuito no alimenta ningún equipo y aun así circula corriente: se está escapando a tierra a través del agua.',
      b: 'Un interruptor diferencial de 30 mA detecta fugas así y corta en milisegundos para proteger a las personas. Esta fuga es de 300 mA: ¡10 veces más!',
      norma: 'IEC 61008-1 (interruptores diferenciales) · NB 777.', inst: ['IEC', 'IBNORCA'], v: true,
    },
    rotulado: {
      cat: 'RIESGO', t: 'Rótulos desactualizados', icon: 'pinza',
      a: 'El interruptor que apagaste no era el del circuito que creías: el rótulo estaba equivocado.',
      b: 'Rótulos y planos se desactualizan con cada modificación. Por eso el circuito se identifica midiendo y siguiendo el cableado, y después se verifica.',
      norma: 'NFPA 70E (identificación de fuentes de energía) · NFPA 70.', inst: ['NFPA'],
    },
    loto_npc: {
      cat: 'RIESGO', t: '¿Por qué bloquear y etiquetar?', icon: 'candado',
      a: 'Un compañero vio el interruptor apagado y lo volvió a encender, sin saber que alguien estaba trabajando.',
      b: 'El candado impide físicamente la reconexión y la tarjeta dice quién trabaja y por qué. Esto les pasa a personas reales.',
      norma: 'OSHA 29 CFR 1910.147.', inst: ['OSHA'],
    },
    loto_ok: {
      cat: 'CONCEPTO', t: 'El bloqueo funcionó', icon: 'candado',
      a: 'Tu compañero vio el candado y la tarjeta, y no tocó el interruptor.',
      b: 'El bloqueo protege incluso de las buenas intenciones. Un procedimiento bien hecho no depende de la suerte.',
      norma: 'OSHA 29 CFR 1910.147 · NFPA 70E, Art. 120.', inst: ['OSHA', 'NFPA'],
    },
    jerarquia: {
      cat: 'CONCEPTO', t: 'Jerarquía de controles', icon: 'pinza',
      a: 'Eliminación → Sustitución → Controles de ingeniería → Controles administrativos → EPP. Las medidas de arriba son más efectivas que las de abajo.',
      b: 'Esquivar un peligro no lo elimina: queda ahí para el siguiente. Cortar la energía en la fuente sí lo elimina. El EPP es la última barrera, no la primera.',
      norma: 'ISO 45001 (8.1.2) · NIOSH.', inst: ['ISO', 'NIOSH'],
    },
    choque: {
      cat: 'RIESGO', t: 'Choque eléctrico', icon: 'pinza',
      a: 'Tu cuerpo cerró el circuito entre la parte energizada y tierra.',
      b: 'Bastan unas decenas de miliamperios para afectar el corazón. Nunca toques agua ni objetos que puedan estar energizados.',
      norma: 'IEC 60479-1 (efectos de la corriente en el cuerpo humano).', inst: ['IEC'],
    },
    verificacion: {
      cat: 'CONCEPTO', t: 'Verificar antes de tocar', icon: 'detector',
      a: 'Comprobaste con un instrumento que no hay tensión.',
      b: 'Es el paso que separa «creo que está apagado» de «sé que está apagado». En ingeniería, las suposiciones se verifican.',
      norma: 'NFPA 70E, Art. 120.', inst: ['NFPA'],
    },
    caida_objetos: {
      cat: 'RIESGO', t: 'Caída de objetos', icon: 'casco',
      a: 'Una herramienta cayó desde la estantería superior.',
      b: 'Por eso existen zonas señalizadas de uso obligatorio de casco. La señalización solo funciona si se respeta.',
      norma: 'ANSI/ISEA Z89.1 · Ley General de Higiene, Seguridad Ocupacional y Bienestar (DL 16998).', inst: ['ANSI', 'MTEPS'], v: true,
    },
    epp_tablero: {
      cat: 'CONCEPTO', t: 'EPP antes de operar un tablero', icon: 'guantes',
      a: 'Operar un tablero expone a chispas y, en el peor caso, a un arco eléctrico.',
      b: 'El EPP no reemplaza al procedimiento, pero es la última barrera si algo falla. Primero se identifica qué EPP exige la tarea.',
      norma: 'NFPA 70E, Art. 130.', inst: ['NFPA'],
    },
    triangulo: {
      cat: 'CONCEPTO', t: 'Triángulo del fuego', icon: 'ext_pqs',
      a: 'El fuego necesita calor, combustible y oxígeno, más una reacción en cadena. Si quitas uno, el fuego se apaga.',
      b: 'Cada agente ataca un lado distinto: el agua enfría, el CO₂ desplaza el oxígeno y el polvo químico corta la reacción.',
      norma: 'NFPA 10 · Ciencia del fuego.', inst: ['NFPA'],
    },
    clases_fuego: {
      cat: 'CONCEPTO', t: 'Clases de fuego', icon: 'ext_agua',
      a: 'A: sólidos (madera, papel). B: líquidos inflamables (aceite, gasolina). C: equipos eléctricos energizados. D: metales. K: aceites de cocina.',
      b: 'Usar el agente equivocado puede empeorar el fuego o electrocutarte. La pregunta clave: ¿qué se está quemando?',
      norma: 'NFPA 10.', inst: ['NFPA'],
    },
    humo: {
      cat: 'RIESGO', t: 'El humo es más peligroso que el fuego', icon: 'pinza',
      a: 'La mayoría de las muertes en incendios se deben a la inhalación de humo y gases tóxicos, como el monóxido de carbono, no a las quemaduras.',
      b: 'El humo caliente sube, se acumula en el techo y luego baja. Desplázate agachado (↓): el aire más limpio está cerca del piso.',
      norma: 'NFPA (educación pública) · NFPA 101.', inst: ['NFPA'],
    },
    alarma: {
      cat: 'INCENDIOS', t: 'Pulsador manual de alarma', icon: 'alarma',
      a: 'Activaste la alarma de incendio.',
      b: 'Avisar es lo primero: la alarma alerta a todo el edificio al mismo tiempo, algo que una persona sola no podría hacer.',
      norma: 'NFPA 72, código de alarmas de incendio.', inst: ['NFPA'],
    },
    ascensor: {
      cat: 'RIESGO', t: 'Nunca uses el ascensor en un incendio', icon: 'pinza',
      a: 'El ascensor se detuvo entre pisos y el humo entró en la cabina.',
      b: 'Un ascensor puede quedarse sin energía o abrir sus puertas en el piso del incendio. Usa siempre las escaleras.',
      norma: 'NFPA 101 · ASME A17.1 (señal «en caso de incendio no use el ascensor»).', inst: ['NFPA', 'ASME'], v: true,
    },
    puerta: {
      cat: 'INCENDIOS', t: 'Cierra la puerta', icon: 'puerta',
      a: 'Cerraste la puerta del cuarto en llamas.',
      b: 'Una puerta cerrada frena el avance del humo y del fuego y gana minutos valiosos para evacuar. Las puertas cortafuego deben permanecer cerradas.',
      norma: 'NFPA 80 · NFPA 101.', inst: ['NFPA'],
    },
    agua_c: {
      cat: 'RIESGO', t: 'Agua sobre un equipo energizado', icon: 'ext_agua',
      a: 'El chorro de agua condujo la corriente hasta ti.',
      b: 'El agua común conduce la electricidad. En fuegos eléctricos usa CO₂ o polvo químico, o corta primero la energía.',
      norma: 'NFPA 10.', inst: ['NFPA'],
    },
    corte_energia: {
      cat: 'CONCEPTO', t: 'Primero, corta la energía', icon: 'guantes',
      a: 'Al cortar el circuito, el fuego eléctrico se convirtió en un fuego común (Clase A).',
      b: 'Eliminar la fuente de ignición es atacar la causa y no solo el síntoma. Ahora el agua ya no te electrocuta.',
      norma: 'NFPA 10 · NFPA 70E.', inst: ['NFPA'],
    },
    reignicion: {
      cat: 'RIESGO', t: '¡Se reavivó!', icon: 'ext_co2',
      a: 'La falla eléctrica sigue activa y volvió a encender el material.',
      b: 'Mientras el circuito siga energizado, la causa del fuego sigue presente. Corta la energía.',
      norma: 'NFPA 10.', inst: ['NFPA'],
    },
    regleta: {
      cat: 'RIESGO', t: 'Regletas sobrecargadas', icon: 'regleta',
      a: 'Este incendio empezó en una regleta (toma múltiple) con demasiados equipos conectados.',
      b: 'Conectar regletas en cascada, o equipos de alto consumo, sobrecalienta contactos y cables. Es una causa frecuente de incendios en oficinas.',
      norma: 'NFPA 70 · NB 777.', inst: ['NFPA', 'IBNORCA'], v: true,
    },
    desarrollado: {
      cat: 'RIESGO', t: 'Incendio fuera de control', icon: 'pinza',
      a: 'El fuego creció demasiado para un extintor portátil.',
      b: 'Los extintores son para fuegos que recién empiezan. Si el fuego se propaga o supera tu altura: evacúa, cierra puertas y deja el combate a los bomberos.',
      norma: 'NFPA 10 · NFPA 101.', inst: ['NFPA'],
    },
    emergencia_luz: {
      cat: 'INCENDIOS', t: 'Iluminación de emergencia', icon: 'pinza',
      a: 'Al cortar la iluminación se encendieron las luces de emergencia.',
      b: 'Las rutas de evacuación deben seguir iluminadas aunque falle la energía normal.',
      norma: 'NFPA 101.', inst: ['NFPA'],
    },
    evacuacion: {
      cat: 'INCENDIOS', t: 'Ruta de evacuación', icon: 'pinza',
      a: 'Seguiste la señalización hasta la salida.',
      b: 'Conocer de antemano las rutas y el punto de encuentro ahorra segundos que salvan vidas.',
      norma: 'NFPA 101, Código de Seguridad Humana.', inst: ['NFPA'],
    },
    aceite_agua: {
      cat: 'RIESGO', t: 'Agua sobre aceite en llamas', icon: 'ext_agua',
      a: 'El agua se hundió bajo el aceite caliente, hirvió de golpe y lanzó aceite encendido.',
      b: 'Los fuegos de líquidos inflamables (Clase B) se combaten con polvo químico, CO₂ o espuma, nunca con agua.',
      norma: 'NFPA 10.', inst: ['NFPA'],
    },
    calor: {
      cat: 'RIESGO', t: 'El calor y el humo suben', icon: 'pinza',
      a: 'Pasar por encima de un incendio te expuso al calor y al humo acumulados.',
      b: 'Sobre un fuego la temperatura es mucho mayor que a nivel del piso. Rodearlo por arriba no es una ruta segura.',
      norma: 'NFPA 101.', inst: ['NFPA'],
    },
    arco: {
      cat: 'RIESGO', t: 'Arco eléctrico', icon: 'careta',
      a: 'Intentaste instalar la barra con el circuito energizado y se formó un arco.',
      b: 'Un arco libera en milisegundos calor intenso, luz, metal fundido y una onda de presión. Tu EPP evitó lo peor, pero la regla número uno es trabajar desenergizado.',
      norma: 'NFPA 70E, Art. 130 · IEEE 1584 (cálculo de energía incidente).', inst: ['NFPA', 'IEEE'],
    },
    limite_arco: {
      cat: 'CONCEPTO', t: 'Límite de protección contra arco', icon: 'careta',
      a: 'Esta zona señalizada solo se cruza con EPP para arco eléctrico: ropa resistente al arco, careta, guantes y casco.',
      b: 'El límite marca la distancia a la que un arco podría causar quemaduras de segundo grado (1,2 cal/cm²).',
      norma: 'NFPA 70E, Art. 130.', inst: ['NFPA'],
    },
    metal: {
      cat: 'RIESGO', t: 'El metal conduce', icon: 'barra_cobre',
      a: 'La caja metálica tocó partes energizadas y quedó energizada.',
      b: 'Los metales conducen la electricidad. Cerca de partes energizadas, cualquier objeto metálico se vuelve un peligro.',
      norma: 'NFPA 70E (distancias de aproximación).', inst: ['NFPA'],
    },
    madera_aislante: {
      cat: 'MATERIALES', t: 'La madera no cierra el circuito', icon: 'tablon',
      a: 'Colocaste el tablón, pero la madera es aislante: el circuito sigue abierto y la bomba no recibe energía.',
      b: 'Para cerrar un circuito hace falta un conductor; para aislarte, un aislante. Material correcto, lugar correcto.',
      norma: 'Principio físico.', inst: [],
    },
    bomba_ci: {
      cat: 'INCENDIOS', t: 'Bomba contra incendios', icon: 'bomba',
      a: 'La bomba presuriza la red de agua contra incendios que alimenta a rociadores y gabinetes.',
      b: 'Su alimentación eléctrica debe ser muy confiable: si la bomba no arranca, los rociadores no tienen presión.',
      norma: 'NFPA 20 · NFPA 70, Art. 695 · NFPA 25 (mantenimiento).', inst: ['NFPA'],
    },
    rociadores: {
      cat: 'INCENDIOS', t: 'Rociadores automáticos', icon: 'rociador',
      a: 'Cada rociador se activa solo cuando el calor rompe su ampolla, no todos a la vez como en las películas.',
      b: 'Controlan el incendio desde sus primeros minutos y son uno de los sistemas más efectivos para proteger vidas y bienes.',
      norma: 'NFPA 13 · NFPA 25.', inst: ['NFPA'],
    },
    sin_presion: {
      cat: 'CONCEPTO', t: 'Sin presión no hay agua', icon: 'rociador',
      a: 'El rociador se abrió por el calor, pero apenas gotea: la bomba está detenida.',
      b: 'Un sistema contra incendios es una cadena: detección, energía, bomba, tuberías y rociadores. Si falla un eslabón, falla todo.',
      norma: 'NFPA 20 · NFPA 25.', inst: ['NFPA'],
    },
    verif_pinza: {
      cat: 'CONCEPTO', t: 'Verificar que la solución funciona', icon: 'pinza',
      a: 'La pinza marca 38,5 A: el motor de la bomba consume corriente, es decir, está funcionando.',
      b: 'Verificar no es solo antes de trabajar: también después, para confirmar que la solución realmente funciona.',
      norma: 'NFPA 25 (pruebas de funcionamiento).', inst: ['NFPA'],
    },
    reenergizar: {
      cat: 'CONCEPTO', t: 'Reenergizar con seguridad', icon: 'candado',
      a: 'Antes de reconectar: retira herramientas y materiales, avisa al personal y retira tu candado.',
      b: 'El procedimiento termina cuando el sistema vuelve a operar de forma segura, no cuando se terminó de reparar.',
      norma: 'OSHA 29 CFR 1910.147.', inst: ['OSHA'],
    },
  };

  const INST = {
    NFPA: { n: 'NFPA', full: 'National Fire Protection Association (EE. UU.)', d: 'Publica más de 300 códigos y normas de incendios y electricidad usados en todo el mundo, como NFPA 70 (NEC), NFPA 70E, NFPA 10, NFPA 13, NFPA 20, NFPA 72 y NFPA 101.' },
    OSHA: { n: 'OSHA', full: 'Occupational Safety and Health Administration (EE. UU.)', d: 'Agencia del Departamento de Trabajo de EE. UU. que dicta y fiscaliza normas de seguridad laboral, como la 29 CFR 1910.147 de control de energías peligrosas.' },
    ANSI: { n: 'ANSI', full: 'American National Standards Institute', d: 'Coordina el sistema de normas voluntarias de EE. UU. y aprueba normas como Z87.1 (protección ocular) y Z89.1 (cascos).' },
    ISEA: { n: 'ISEA', full: 'International Safety Equipment Association', d: 'Asociación de fabricantes de equipos de protección que elabora, junto con ANSI, normas de EPP.' },
    ASTM: { n: 'ASTM', full: 'ASTM International', d: 'Desarrolla normas de materiales y métodos de ensayo: guantes dieléctricos (D120), ropa resistente al arco (F1506) y calzado de seguridad (F2413), entre otras.' },
    IEC: { n: 'IEC', full: 'Comisión Electrotécnica Internacional', d: 'Organismo internacional de normas eléctricas y electrónicas: instrumentos de medición (IEC 61010), guantes (IEC 60903), diferenciales (IEC 61008) e instalaciones (IEC 60364).' },
    ISO: { n: 'ISO', full: 'Organización Internacional de Normalización', d: 'Publica normas internacionales de gestión, como ISO 45001 de sistemas de gestión de seguridad y salud en el trabajo.' },
    IBNORCA: { n: 'IBNORCA', full: 'Instituto Boliviano de Normalización y Calidad', d: 'Organismo nacional de normalización de Bolivia. Publica las Normas Bolivianas (NB), como la NB 777 de instalaciones eléctricas interiores en baja tensión.' },
    NIOSH: { n: 'NIOSH', full: 'National Institute for Occupational Safety and Health (EE. UU.)', d: 'Instituto de investigación en seguridad y salud laboral que difunde la jerarquía de controles.' },
    IEEE: { n: 'IEEE', full: 'Institute of Electrical and Electronics Engineers', d: 'Asociación profesional que publica normas técnicas, como IEEE 1584 para calcular la energía de un arco eléctrico.' },
    ASME: { n: 'ASME', full: 'American Society of Mechanical Engineers', d: 'Publica normas de ingeniería mecánica, entre ellas la ASME A17.1 de seguridad de ascensores.' },
    MTEPS: { n: 'Ministerio de Trabajo', full: 'Ministerio de Trabajo, Empleo y Previsión Social (Bolivia)', d: 'Fiscaliza en Bolivia el cumplimiento de la Ley General de Higiene, Seguridad Ocupacional y Bienestar (DL 16998).', v: true },
  };

  const LEVELS_INFO = [
    {
      n: 1, name: 'El taller', code: 'OT-001', tema: 'Seguridad eléctrica',
      sit: 'Una extensión dañada quedó tirada en un charco, justo en el paso hacia el portón de salida. El charco está energizado y nadie puede pasar.',
      obj: 'Elimina el peligro de forma segura y sal por el portón.',
      rec: 'EPP en el casillero · Tablero de 3 circuitos · Verificador de tensión · Candado de bloqueo · Tu pinza.',
      tip: 'El tablero se rotuló hace años. No confíes solo en las etiquetas: mide con tu pinza y sigue los cables de colores.',
    },
    {
      n: 2, name: 'Las oficinas', code: 'OT-002', tema: 'Protección contra incendios',
      sit: '¡Huele a quemado! En la sala de archivo una regleta sobrecargada empezó a echar chispas. En la oficina oeste hay un compañero trabajando que no se dio cuenta.',
      obj: 'Da la alarma, controla el fuego solo si es seguro hacerlo y evacúa por la salida de planta baja.',
      rec: 'EPP en tu escritorio · Extintores · Pulsador de alarma · Tablero del piso · Escaleras.',
      tip: 'Antes de usar un extintor pregúntate: ¿qué se está quemando? ¿hay electricidad? El humo sube: agáchate (↓) para respirar mejor.',
    },
    {
      n: 3, name: 'La planta', code: 'OT-003', tema: 'Ingeniería integrada',
      sit: 'Se incendió el almacén de pallets. Los rociadores no tienen presión: la bomba contra incendios quedó sin energía porque falta un puente de barra en el tablero. Además, un derrame de aceite arde en el pasillo.',
      obj: 'Llega a la sala eléctrica, restablece la alimentación de la bomba con un procedimiento seguro, arráncala y sal por el almacén.',
      rec: 'EPP para arco eléctrico · Extintores · Verificador · Candado · Materiales en la sala eléctrica.',
      tip: 'Material correcto en el lugar correcto: ¿qué conduce? ¿qué se quema? Y ante todo: desenergizar, bloquear, verificar.',
    },
  ];

  G.C = { CARDS, INST, CATS, LEVELS_INFO };
})();
