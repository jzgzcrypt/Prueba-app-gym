# Registro de cambios

Todo cambio que se haga en la app se anota aquí. Sin excepciones.

## Cómo se escribe una entrada

- Lo nuevo va **arriba**, bajo `## [Sin publicar]`. Al desplegar, esa sección
  se cierra con número de versión y fecha, y se abre una nueva vacía.
- Una línea por cambio, en lenguaje normal: **qué cambió y por qué**, no qué
  fichero se tocó. Dentro de seis meses el "por qué" es lo único que sirve.
- Categorías: `Añadido`, `Cambiado`, `Arreglado`, `Eliminado`, `Datos`.
- `Datos` es obligatorio siempre que cambie la forma de lo que se guarda:
  se anota la versión de esquema y la migración que la acompaña
  (ver `src/lib/storage/esquema.js`). Un cambio de datos sin migración escrita
  es un cambio que puede borrar años de historial.
- Versionado: `MAYOR.MENOR.PARCHE`. MAYOR cuando cambia el modelo de la app
  (p. ej. pasar de un bloque fijo a bloques encadenados), MENOR cuando se añade
  capacidad, PARCHE para arreglos.

---

## [Sin publicar]

### Añadido
- **Modo mantenimiento limpio hasta el 4 de enero (salvo tenis) + «Hoy me apetece entrenar».** Del 25 de diciembre al 3 de enero el plan queda limpio (sin pruebas ni exigencias, conservando el tenis del lunes). Si algún día te apetece entrenar, «Hoy me apetece entrenar» en HOY analiza tu última carrera, última fuerza (empuje/tirón) y molestias recientes, te deja afinar con 1 toque si hay duda (`Correr`/`Pesas`, `15m`/`30m`/`45m`, molestias) y te propone la sesión exacta para empezarla o marcarla al instante.
- **Mapa 2027 (Mandala Chart) en Progreso.** Cuadrícula 3×3 colapsable con tu objetivo central, el veredicto del coach y las 4 claves (`Cardio · 7K`, `Físico · Hombro`, `Panza · Comida`, `Cuello · Salud`) coloreadas según los datos reales («Vas bien» / «Ojo»); al tocar una clave se abre su bloque 3×3 con las 8 acciones que dependen de ti.
- **Modo fácil editable en Comida.** Desde «Editar» en Comida → Fácil puedes añadir o quitar tus propios platos por momento del día (y restaurar los iniciales), reflejándose también en HOY.
- **Versión mínima en días difíciles («No hoy / moverla»).** Antes de recolocar o dejar pasar una sesión de hoy, la app ofrece cuatro salidas de 10–15 min adaptadas al día y al bloqueo real: *Sin energía*, *15 min*, *Molestia* y *En casa*. Al pulsar «Hecha · cuenta el día», se marca la sesión y se deja constancia en sensaciones, sin culpa ni romper el hábito.
- **Modo fácil (piloto automático) en Comida y HOY.** Un selector `Normal / Fácil` arriba en Comida oculta el anillo de kcal, hidratos y grasa, y deja solo una meta (`Anclas de proteína X/2`), 2–3 opciones rápidas para el momento del día (desayuno, comida, merienda o cena) y una lista semanal «Básicos en casa» (tachable con `compraMarcada`). Cuando está activo, la fila Comida de HOY enseña las anclas y deja apuntar directamente con un toque sin cambiar de pantalla. Los apuntes siguen guardándose igual para no romper el motor ni el resumen semanal.
- **Registrar actividad no planificada** (una pachanga, una caminata, bici, pádel o cualquier actividad suelta). En HOY → Más → «Actividad extra», con botones de un toque y entrada rápida de nombre, duración e intensidad; se ve también en Semana y se borra al vaciar el día.

### Datos
- Campo nuevo opcional `pilotoOpciones` (`{ desayuno, comida, merienda, cena }` o `null`). Se guarda, se exporta y se importa. Sin migración: si no está, usa las opciones iniciales.
- Campo nuevo opcional `comidaFacil` (booleano). Se guarda, se exporta y se importa. Sin migración: si no está, vale `false`.
- Campo nuevo opcional `actividadesExtra` (`{ dayKey: [{ id, nombre, min, intensidad }] }`). Se guarda, se exporta y se importa. Sin migración: si no está, vale `{}`.

### Arreglado
- **Pausas y días festivos ahora se entienden, se pueden quitar y no penalizan.** En Semana → Pausa eliges el motivo (*Festivo*, *Viaje*, *Baja*, *Descanso*) y cada toque en un día activa o quita la pausa al instante (sin botón de guardar); en HOY tienes un botón directo «Festivo» junto a «No hoy / moverla». Los días pausados se atenúan en la barra semanal, no salen con ✕ de fallo, no cuentan como carreras pendientes en `Carreras X/3` ni penalizan en la constancia, y al día siguiente no preguntan «Ayer faltó…».
- **Semana: la barra de semanas abre en la semana activa.** Antes arrancaba desplazada a la izquierda (`S1`–`S2`) y había que hacer scroll para ver la semana en curso.
- **La copia no descargaba nada en algunos móviles.** Ahora prueba a compartir como .json; si el móvil no lo deja (Chrome en Android), como .txt; y si no, la descarga. La descarga ya no se cancela antes de empezar. Nuevo botón «Copiar», que deja la copia en el portapapeles para pegarla en un chat, y un aviso que dice qué ha pasado. Importar acepta .json y .txt.

### Cambiado
- **Caña en pesas desde la semana 3 hasta la 10 (menos la del 5 km).** Sesiones de 50 min. Pecho y espalda a 4×8-10, una segunda de pecho (aperturas) y de espalda (jalón y remo), y brazos los dos días (tríceps el miércoles, bíceps el viernes). La última serie, a 1 rep del fallo. De ~29 a ~43 series por semana. La pierna y el running no suben: compiten con correr y el riesgo es lesión.

### Cambiado
- **«¿Mover a otro día?» también hacia atrás, hasta hoy.** Antes solo ofrecía días posteriores a la sesión, y una sesión movida no se podía devolver. Ahora ofrece días desde hoy hasta 3 días después (como la propuesta de recolocar), libres o con su sesión dejada pasar, y siempre su día original para devolverla. Sale también en una sesión que llegó de otro día. Mueve con la misma regla que el arrastre de Semana.

### Cambiado
- **Tus salidas, todas.** Progreso → Running → «Tus salidas» enseñaba solo las 5 últimas carreras con GPS. Ahora, debajo, «Ver todas (N)» despliega el resto, también las de antes del plan, y cada una abre su mapa.

### Cambiado
- **Las bandas van por color, no por kg.** En los ejercicios con banda se elige el color (amarilla, roja, verde, azul o negra) tocando su círculo. La primera vez propone la roja; al llegar al tope de reps, «Sube a Verde»; en la negra solo suben las reps. Las series, los récords y el cierre lo dicen con el color («Verde × 15»).

### Datos
- Con banda, el «peso» guardado es el nivel del color (1 amarilla … 5 negra), en el mismo sitio que los kg. Sin migración: hasta hoy esos ejercicios no tenían peso apuntado.

### Añadido
- **«Cómo se hace» en cada ejercicio de fuerza.** Un botón bajo las series abre los pasos, qué sentir y el error típico, sacados del catálogo. Hay una prueba que vigila que todo ejercicio del plan tenga su ficha.
- **Semana marca lo que no se hizo:** una ✕ gris y el título tachado (dejado pasar, o día pasado sin hacer). Lo movido a otro día va sin círculo.

### Añadido
- **Semana: mantener pulsado un día y arrastrarlo a otro mueve esa tarea.** El día de destino conserva la suya y suma esta («+ Suave + progresivos»); el de origen queda libre. Llevarla de vuelta lo deshace. Un día recibe como mucho una. El tenis, lo hecho y lo pasado no se mueven. HOY y «Carreras» siguen el cambio.

### Cambiado: simple como Apple Notes
- Fuera taglines, texto de ayuda y etiquetas secundarias en HOY, Semana, Comida y Progreso. Cada fila dice qué es y su dato.
- HOY: «Carreras 0/3» en una línea; la carrera lleva su hora y su ritmo («17:30 · 6:40–7:00/km»). Lo de la ropa va en el aviso del calendario. «Más» en vez de «Notas, molestias, magia y guerrero».
- Progreso: las carreras viven solo en HOY. El objetivo es la meta, la fecha, los días y la barra. Sin la frase del coach, sin resúmenes en las secciones y sin subtítulos en «Coach» y «Ejercicios».
- Semana: cada día con su duración (si el título no la dice ya). Lo de comer más o menos vive en Comida.
- Comida: «Comer más/menos» arriba; sin frases de ayuda.
- Código: fuera imports, variables y un componente que no se usaban (53 → 35 avisos de ESLint).

### Arreglado
- Lo que faltó del bloque 1 ya no se propone encima del bloque 2: «Era del bloque 1: se queda ahí».

### Cambiado: Bloque 2, todo al servicio del 7K a 4:45
- Plan nuevo desde el lunes 2 de noviembre, hecho para el punto de partida real (una carrera suelta desde el 12 de octubre). 13 semanas: volver, base (3 km en S4), construir (5 km que decide en S8), específico (1, 2 y 3 km a 4:45) y recta final. El 7K, el domingo 31 de enero de 2027. Del 21 de septiembre al 1 de noviembre queda como historia.
- Martes, jueves y domingo se corre; miércoles y viernes, hombro de 30 min con pecho, espalda y la prevención dentro; sábado libre. No se quita ningún área: la cadera y la cadena posterior pasan a los días de hombro.
- La carga de running no sube más de un 15 % sobre la mejor semana anterior (hay prueba que lo vigila).
- El 5 km puede adelantar el 7K una semana (22:45 o menos), además de moverlo.
- Las semanas de vuelta del plan no se recortan otra vez por el parón.

### Añadido
- **Hoy no hay tenis / hoy tengo hueco.** En la fila del tenis (o en un día libre), la app elige qué carrera de los próximos 3 días traer a hoy, con las reglas de recolocar: nunca dos días duros seguidos, la tirada no antes de un día intenso, una prueba no se adelanta, y un suave antes que la calidad. Lo explica («Sin tenis hoy: corre hoy el suave del martes 3. El martes 3 queda libre…»), y con «Vale» se mueve. Se deshace como cualquier movida.
- Semana enseña lo movido: «Viene del martes», «Movida al lunes 2», «Dejada pasar». «Carreras esta semana» pone cada carrera en el día al que fue.
- **Los avisos siguen a la fecha.** Si el 5 km mueve o adelanta el 7K, HOY vuelve a enseñar la tarjeta de avisos («Tu 7K se ha movido al…») con las horas ya puestas. El calendario sale con las fechas nuevas y cancela los avisos viejos que ya no tocan. En iPhone puede duplicar en vez de actualizar: la tarjeta lo dice.
- **Carreras esta semana: X de 3**, arriba en HOY y en Progreso. Es lo que predice si llegas; la previsión pasa a segundo plano.
- **Las carreras son citas.** Eliges a qué hora sales el martes, el jueves y el domingo. El calendario del móvil avisa 15 min antes, y en HOY la fila de la carrera dice «Ropa puesta · móvil en la entrada · sales a las 17:30».
- **Repaso del domingo, 2 minutos**: carreras hechas, qué falló y qué cambias. Dentro sigue la pregunta de cómo te has sentido.

### Datos
- Campo nuevo opcional `horasCarrera` (`{ "1": "17:30", "3": "17:30", "6": "10:00" }`). Se guarda, se exporta y se importa. Sin migración: si no está, vale `null` (sin elegir).
- `semanaSentir` guarda además `fallo`, `cambio` y `carreras` en cada semana. Lo anterior se sigue leyendo igual.
- El historial de bloques cierra el bloque 1 el 1 de noviembre y abre el 2.

### Cambiado: la fecha del 7K la deciden los datos
- El plan va siempre en orden: lo que te saltas se pierde, sin repetir semanas, y la vuelta tras un parón ajusta la carga.
- La fecha del 7K la mueve la prueba de 5 km que decide (≤23:30 se mantiene; hasta 25:00, +4 semanas; más, +8). Hasta ahora ese resultado no se aplicaba. Ahora esas semanas se meten después de la prueba, repitiendo la semana de construcción, antes de la recta final.
- Contador de días, "Tu objetivo" ("Fecha movida N semanas: lo decidió tu 5 km"), previsión y textos usan la fecha que toque. Ya no hay fechas escritas a mano.
- Un 5 km corrido como suave (en la vuelta) no decide nada.
- Semana marca las semanas extra.

### Arreglado
- La vuelta tras un parón ya no se fija solo en el último hueco. También cuenta las carreras de las 4 semanas anteriores: cada semana sin correr cuenta como semana parada. Antes, una carrera suelta tras dos semanas paradas y luego 7 días sin correr daba "7 días, al 83 %" (tirada de 42 min). Ahora da "Pocas carreras en las últimas 4 semanas, salida 1 de 5, al 48 %" (24 min).
- Una sesión recortada ya no arrastra frases de la entera ("ya corres la distancia del objetivo").

### Cambiado: la app, más simple (audit como usuario)
- **4 pestañas en vez de 6: Hoy · Semana · Comida · Progreso.** Coach (previsión, plan, bitácora, ajustes y copia) y Ejercicios pasan a "Más", al final de Progreso, con un "‹ Progreso" para volver.
- **HOY:**
  - "Pierna 10 min" y "Medir" son filas de la lista; antes estaban escondidas.
  - Las notas y extras ya no repiten la sesión ni los cuadros de comida y cuello. Quedan el informe, la copia, magia y guerrero, molestias y nota.
  - El aviso del calendario vive en Ajustes.
- **Progreso, cada cosa una vez:** objetivo con su frase, ¿Avanzo?, próxima prueba, peso, constancia, detalle y Más. Se quitan la lista de objetivos repetida y el aviso naranja "Falta el jueves".
- **Sin culpa y sin sustos:**
  - Con solo series, el 7K dice "Primer dato fiable: 5 km, 15 Nov" en vez de "16:25 por detrás".
  - El veredicto va en neutro ("Lo que más pesa esta semana: el jueves").
  - La previsión del coach con series es una estimación, no un "por detrás".
- **Comida:**
  - El anillo con kcal y proteína; hidratos y grasa en una línea, sin las 4 barras repetidas.
  - El cuadre semanal en una línea, y sin contar como "comido de menos" un día apuntado a medias (menos del 60 %).
  - El peso se apunta desde HOY.
- **Semana:** "Comer más / Comer menos" en vez de "Comer / Recortar".

### Cambiado: HOY es una lista
- **HOY pasa a ser una lista con una fila por cosa del día:** la sesión, el cuello, pesarte y la comida. Se quitan "Ahora toca", la línea "Hoy:", "Después:", el banner azul y "Todo lo de hoy".
- **El círculo marca y desmarca:** un toque pone ✓ y otro lo quita. Lo marcado como "no" sale tachado con ↺, y un toque lo devuelve.
- **Tocar una fila la abre ahí mismo:**
  - **Sesión:** qué toca, ritmo esperado, Empezar y "No hoy / moverla".
  - **Cuello:** cómo se hace y las tres tomas.
  - **Peso:** el campo, quitarlo y "No hoy".
  - **Comida:** lleva a Nutrición.
- **Lo que toca ahora** va resaltado en azul.
- **La vuelta tras un parón** se ve en la línea de la sesión.
- **Días pasados:** la misma lista sustituye a "¿Qué hiciste este día?".
- **Lo demás del día** (mapa, notas, molestias, magia y guerrero, vaciar) queda en "Notas, molestias y extras".
- **"¿Avanzo?"** pasa a Progreso, arriba.
- **Peso:** se puede apuntar o quitar en cualquier día.

### Arreglado (revisión completa, tanda 4: nutrición y detalles)
- "1,050 kcal" pegado de la IA se lee como 1050 (antes, 1). "0,125" sigue siendo un decimal.
- Las comidas apuntadas con el formato antiguo suman sus kcal y macros, en la lista y en el cuadre semanal. Antes contaban 0 y el cuadre te subía hasta +300 kcal/día.
- Una sugerencia de dos comidas cuenta el uso de las dos.
- Editar números en Mis comidas: el campo se lee al salir de él, así que vaciarlo ya no pone 0 al momento y deja escribir "2,5".
- El texto del cuadre semanal ya no dice "hoy" cuando miras otro día o cuando hoy está protegido: "los N días que quedan".
- "Arroz al microondas" ya no se confunde con la línea de micros, y "sal" ya no se lee como sodio.
- "Salir" del entreno calla la voz, y el aviso de cambio de serie ya no se repite.
- El evento de calendario acaba en el último punto de la ruta, con las pausas dentro.

### Arreglado (revisión completa, tanda 3: el plan ajustado, igual en todas partes)
- Grave: una prueba o unas series que la vuelta tras un parón convierte en suave ya no se guardan como resultado. Se apuntan con "(suave)" y quien lee resultados (ritmo de las series, previsión, Coach) lo ignora. Antes ese ritmo frenaba todas las series siguientes.
- La pantalla de cierre usa el día ajustado (título, lo que apuntar, calendario), como el entreno y HOY. Si el día no existe, sale "Volver a hoy" en vez de una pantalla en blanco.
- "¿Ayer…?" y recolocar miran el día ajustado: durante una vuelta ya no te pide recolocar una "calidad" que era un suave.
- "Hoy" pasa al día nuevo si la app se queda abierta pasada la medianoche.

### Arreglado (revisión completa, tanda 2: sesiones movidas)
- "Ahora toca" y "Empezar" usan la sesión que de verdad toca hoy: una que llegó movida a hoy manda sobre la del día (antes "Empezar" abría la que había cedido el sitio). En "Hoy:" una sesión movida sale como "(movida)", no como hecha.
- Una sesión movida pasa por los mismos ajustes que el resto (prueba de 2 semanas y vuelta tras parón, por el día en que cae), también en el entreno.
- "Vaciar este día" y "Devolver a su día" deshacen el movimiento entero; antes dejaban la otra mitad colgando y un día podía quedarse vacío para siempre. Recolocar o dejar pasar una sesión ya movida limpia lo anterior. "Vaciar" también borra los "No la he hecho" del día.
- "¿Mover a otro día?" solo ofrece días de hoy a 7 días adelante, sin hacer, libres y sin otra sesión. Si no hay, lo dice.
- Una sesión recibida ayer y no hecha también se pregunta ("Ayer faltó…").
- Un día cuya sesión se movió muestra "La has movido al … · Deshacer" también fuera de hoy.
- Se quita la tarjeta vieja "Ayer tocaba un test…", que salía duplicada o desfasada.
- La fila de días marca ✓ donde se hizo la sesión, no en su día original.
- Lo movido o dejado pasar a propósito ya no cuenta como falta de constancia.

### Arreglado (revisión completa, tanda 1: que no se pierdan datos)
- Si lo guardado no se puede leer, ya no se sobrescribe con vacío: se aparta una copia (`programa7k:datos.roto-…`), la app no guarda encima y avisa.
- Correr sin GPS guarda el tiempo del cronómetro ("30 min") en vez de nada.
- Desde los estiramientos ya no se puede volver a la carrera si ya corriste: volver la reiniciaba y se perdía lo corrido.
- Las series guardan lo medido cada 2 s y al salir, no solo al cerrar un tramo.
- El confirmar de "Vaciar este día" ya no se arrastra a otro día al cambiar de día.
- Importar una copia sustituye todo (lo que no venga en ella queda vacío). Antes mezclaba con lo del móvil. Cargar e importar usan la misma lista de campos, y la copia lleva también la fecha del último backup y la fase del cuello.
- Comidas: se borra la que tocas (antes, en las antiguas, todas las del mismo alimento), y "Deshacer" devuelve solo esa, sin llevarse lo apuntado después.

### Cambiado
- Cuando "Ahora toca" es el cuello, sale plegado el ejercicio que te toca ("Activación visual · ver cómo se hace"): un toque abre los pasos y cómo debe sentirse. Antes solo decía "Después de la ducha" y había que buscarlo dentro de "Todo lo de hoy".

### Añadido
- **"Hoy:" arriba de "Ahora toca"** con todo lo del día y su estado: "Tenis ✓ · Cuello · Pesarte ✓ · Comida". En verde con ✓ lo hecho, tachado lo que dijiste que no, y en negrita lo de ahora. Al tocar una pieza se abre su sitio. Antes, con la sesión hecha, no se veía qué tocaba hoy.

### Añadido
- **Ritmo esperado junto al RPE**, en HOY ("Ritmo esperado: 7:01–7:21/km · de tus 2 últimos suaves") y en la pantalla de correr ("esfuerzo 3-4/10 · ritmo …"). De dónde sale:
  - **Series:** su ritmo, ajustado a la última prueba.
  - **Prueba:** el ritmo que va en línea con el objetivo.
  - **Suave o tirada:** la media de los 3 últimos suaves (libreta o GPS); si no hay, lo que sale de la última prueba; si tampoco, la prueba de partida.
  - **Ajustes:** con RPE 3 la franja es algo más lenta, y en vuelta tras un parón, +10 s.
  - **Sin ningún dato:** "a ritmo de poder hablar".

### Añadido
- **El plan se ajusta solo a lo que de verdad corres.** Es una capa encima del plan que se recalcula cada día con lo hecho (marcado o con GPS).
  - **Parón de 7 días o más:** vuelta progresiva. Hay una salida de vuelta por cada 5 días parado, entre 2 y 6. La primera va al 1 − 2,5 % por día parado (mínimo 40 %) y cada salida sube hasta el 100 %.
  - **En la vuelta:** en la primera mitad, las series pasan a suave + progresivos; en la segunda, hay menos repeticiones. Una prueba no se hace durante la vuelta.
  - **Constancia baja** (menos de la mitad de las salidas en 2 semanas): las series de la semana siguiente son más cortas y la tirada no crece.
  - **Dónde se ve:** en HOY, arriba, con el motivo; en la cuenta atrás de la carrera; y en Semana.
  - El día del objetivo no se toca.
  - Cuenta como hecha una carrera marcada, con GPS o apuntada en la libreta (lo copiado de Strava). Si no hay ninguna apuntada y el plan ya lleva 7 días o más, cuenta desde el inicio del plan y lo dice: "Si corriste, márcalo en su día y se recalcula".

### Añadido
- **"Añadir a mi calendario" al acabar la sesión**, como hace Runna con Strava pero sin servidor. Abre Google Calendar con el evento ya relleno: 🏃 o 🏋️ más el nombre de la sesión, la hora real (la del GPS si la hay) y el resumen. En running son distancia, tiempo, ritmo medio y cadencia; en fuerza, las series de cada ejercicio. Tú le das a Guardar y el botón pasa a "Añadido ✓".

### Arreglado
- Los días de fuerza, "Ahora toca" decía "Zapatillas puestas" con el icono de correr. Ahora dice "Primera serie" con la mancuerna: "Solo haz la primera serie: lo demás viene solo".
- "Ver magia y guerrero" parecía no hacer nada: abría los extras muy abajo sin mover la pantalla. Ahora baja hasta ellos con la magia abierta.

### Cambiado
- En un día pasado, marcar **No** en una sesión clave (tirada, calidad o prueba) ya no la pierde sin más: si aún cabe en los próximos días, sale la propuesta de hueco con "Vale", otras opciones o "Dejarla pasar". La fila muestra "Movida al martes 13".

### Añadido
- **Días pasados: "¿Qué hiciste este día?"**. Al abrir un día anterior sale arriba la sesión, el cuello (mañana, tarde, noche), pesarte y apuntar la comida, cada uno con "Hecho" o "No", más "Lo que falta, no lo hice" de un toque. La sesión marcada como No queda dejada pasar (y ya no te pregunta al día siguiente); el resto va a `noHechas`. En la fila de días, una sesión dejada pasar sale en gris.

### Arreglado
- La fila de días de arriba de HOY no te llevaba al día que tocabas: se quedaba en hoy, y después las flechas saltaban al principio del plan. Ahora va al día que tocas. Durante la prueba, el sábado sale como descanso.

### "No la he hecho", a la vista
- En "Ahora toca", debajo de Empezar: **"No la he hecho / hoy no puedo"**. Antes ese botón quedaba escondido en "Todo lo de hoy". Una sesión clave abre la propuesta de hueco; un suave o la fuerza se dejan pasar o se mueven a otro día.
- Al día siguiente de un suave sin marcar: "¿Ayer hiciste el suave?" con "Sí, la hice" o "No, dejarla pasar". Antes solo preguntaba por las sesiones clave.
- Lo que hayas resuelto (dejada pasar o movida) sale arriba con "Deshacer", y "Ahora toca" pasa a lo siguiente.
- **Para todas las actividades**: cuello (mañana, tarde, noche), pesarte y apuntar la comida también tienen "No la he hecho". Se apunta sin reproche, "Ahora toca" pasa a lo siguiente y queda "Hoy no: … · Deshacer". El tenis tiene "No he ido / hoy no voy".
- La fuerza y el tenis también preguntan al día siguiente si los hiciste. La fuerza saltada busca un día libre (durante la prueba, el sábado); si no hay, se deja pasar con su motivo.

### Datos
- Nuevo campo opcional `noHechas` (`{ iso: [id] }`): lo de "Ahora toca" que dijiste que no hiciste. Se guarda, se exporta y se importa. No necesita migración.

### HOY reformulado y la prueba de 2 semanas (12-25 de octubre)
- HOY abre con **"Ahora toca"**: una sola cosa según la hora y lo que ya has hecho (por la mañana cuello y peso; desde las 16:00 "Zapatillas puestas" y la sesión; después de la ducha el cuello; de noche apuntar la comida y el cuello del final). Un toque para hacerla y "Después:" con las dos siguientes. Si se te pasó algo, sin reproche: sigue lo siguiente.
- Debajo, **"¿Avanzo?"**: el 7K, la panza, el hombro, el cuello y tú (días cumplidos esta semana: lo principal hecho y el cuello al menos una vez). El resto del día, plegado en "Todo lo de hoy".
- **Prueba de 2 semanas**, como capa encima del plan (no se borra nada): el sábado de pierna pasa a libre y lo esencial de la pierna va en 10 minutos detrás de los rodajes del martes y del domingo; el cuello cuenta como hecho con 1 toma; magia y guerrero son extras que no cuentan en contra.
- El domingo (o el lunes si se pasó), un toque: "¿Cómo te has sentido contigo esta semana?" de 1 a 5.
- El 26 de octubre, las 2 semanas de la prueba contra las 2 de antes (sesiones, cuello, días cumplidos, cómo te sentiste) y eliges: "Me quedo así" (sigue hasta el 6 de diciembre) o "Volver al plan anterior".
- Una sesión recolocada se puede empezar desde el día al que se movió.

### Me la he saltado: la app la recoloca
- Si ayer faltó una sesión clave (la tirada, la calidad o una prueba), HOY lo dice sola y propone el mejor hueco con su motivo: "Ayer faltó la tirada. Mejor el martes 13: la tirada ocupa el sitio del suave, que se queda fuera". Un toque en Vale, otras opciones o Dejarla pasar.
- En el día de una sesión clave, "¿No puedes hoy? Recolócala" hace lo mismo por adelantado.
- Reglas de entrenador: lo importante puede quitarle el sitio a un suave, a la fuerza o a un día libre (nunca a otra clave ni al tenis); nunca dos días intensos seguidos; la tirada no va justo antes de un día intenso; como mucho 3 días después, aunque sea ya la semana siguiente. Si no cabe, mejor dejarla pasar. Un suave saltado no se recupera.
- El día que cede su sitio lo dice ("Hoy el suave deja su sitio a la tirada") y todo se puede deshacer.

### Coach: estimación antes de la primera prueba
- Mientras no hay ninguna prueba, Coach da un rango orientativo sacado de tu ritmo suave (o de la partida): el 3 km entre X e Y (la línea es 14:30) y tu 7K de hoy. "Por qué" explica la cuenta. Desaparece en cuanto haces el 3 km.
- En Hitos, si la partida no está apuntada, "Apunta tu partida" abre ese día. Vale "25:03 · 3,45 km" o "7:16/km".

### Rumbo al 7K: pruebas guiadas
- Arreglado: en las pruebas (3 km, 5 km) la voz comparaba con tu ritmo suave y te habría dicho "suelta, hoy es para recuperar". Ahora compara con el ritmo de la prueba: 4:50/km en el 3 km (14:30 en línea), 4:42 en el 5 km que decide la fecha, 4:45 el día del objetivo.
- Antes de empezar, la estrategia ("En línea: 14:30. Sal a 4:55 el primer km, regular después y aprieta el último"), que la voz repite al arrancar. En el penúltimo km avisa "Último kilómetro: lo que quede"; al cruzar la distancia dice tu tiempo y si estás dentro de la línea. Pasada la prueba, la vuelta suave no se compara.
- En la pantalla de "Sesión hecha" de una prueba, la previsión del 6 de diciembre con ese resultado.
- La sesión, con la barra de arriba y los botones en el estilo nuevo; en las pruebas, "3 km a tope" en grande y la explicación debajo.

### Mis comidas, compacto
- Cada comida en una línea fina: nombre, "760 · P53" y la flecha para ver hidratos, grasa y vitaminas. El "+" la suma a hoy.
- Solo salen tus 5 más usadas; "Ver todas (N)" enseña el resto, con buscador si tienes más de 8.
- "Cargar de mi IA" pasa a un enlace pequeño al pie. La tarjeta ocupa menos de la mitad que antes.
- Las ideas de "Te quedan…" van plegadas en una sola línea; se despliegan solo si la tocas.

### Mis comidas, con todo
- Cada comida enseña kcal, proteína, hidratos y grasa. La flecha despliega los macros en cuadros y sus vitaminas (o "sin vitaminas todavía").
- Al editar y al crear una comida se cambian también hidratos y grasa.
- "Cargar comidas de mi IA": copias un mensaje, le cuentas a tu IA las comidas que tomas a menudo (o le mandas foto) y pegas su respuesta. Antes de guardar ves cada una marcada como "nueva" o "se completa": las nuevas se añaden a Mis comidas y las que ya tenías (mismo nombre) se rellenan con macros y vitaminas. El mensaje pide también completar las tuyas que aún no tienen vitaminas.

### Nutrición: cada comida de tu IA, con todos sus macros y vitaminas, y favoritas
- Tu IA devuelve una línea por comida (COMIDA | nombre | kcal | P | HC | G | fibra, hierro, calcio, vitamina D, B12, omega-3 y sodio). Al pegarla ves la lista antes de añadir, y cada comida queda apuntada aparte en ese día. Si tu IA solo da el total de vitaminas del día, se reparten entre las comidas según sus kcal.
- Al tocar una comida se despliegan sus macros y vitaminas.
- La estrella guarda la comida en Mis comidas (con sus vitaminas); otra vez, la quita. Mis comidas cuentan cuántas veces las usas.
- El mensaje para tu IA lleva tus comidas guardadas (las 25 más usadas) con sus números, para que las use tal cual cuando le digas su nombre y te proponga de ahí.
- Arreglado: la línea de vitaminas ya no se leía como si fuera una comida.
- Carpeta `iconos-referencia/` con los 7 dibujos actuales, para usarlos de referencia al generar los nuevos.

### Nutrición: la semana cuadra (IIFYM semanal)
- Si un día te pasas, lo que sobra se reparte entre los días que quedan hasta el domingo (hoy incluido); si te quedas corto, suben. El objetivo de hoy ya viene ajustado, en Nutrición y en HOY, y se explica: "Esta semana llevas +400 kcal: hoy y los 3 días que quedan, 100 menos cada día".
- Con cuidado: la proteína no se toca (sale de hidratos y grasa), como mucho ±300 kcal al día y nunca por debajo de 1.800, la víspera y el día de una prueba no se recortan, y menos de 150 kcal de saldo no mueve nada. Lo que no quepa se queda sin compensar, sin drama. Solo cuentan los días con algo apuntado.

### Nutrición: macros completos y vitaminas vía tu IA
- Arriba, además de kcal y proteína, barras de hidratos y grasa con lo que llevas y lo que toca.
- El mensaje para tu IA pide una segunda línea, MICROS DEL DÍA (fibra, hierro, calcio, vitamina D, B12, omega-3 y sodio). Al pegar la respuesta se guardan con la comida.
- Tarjeta "Vitaminas y minerales": hoy o la media de la semana, en % de lo recomendado para un hombre adulto (el sodio, en % del tope). Avisa si algo va bajo 3 de los últimos 5 días con dato, o si el sodio va alto, con una idea de comida. Solo sale los días que hay datos de tu IA: son estimaciones.

### La carrera, más clara: cuenta atrás, voz en cada km y medir cadencia
- Arriba, grande, lo que toca correr ("16 min corriendo muy suave, pudiendo hablar"); los 22 min son la sesión completa con calentamiento y estiramientos, y así se dice.
- En los rodajes por minutos el crono cuenta hacia atrás (16:00 → 0:00) con barra de progreso. Avisa con voz y vibración: mitad, último minuto, 3-2-1 y "¡Hecho! 16 minutos" con la pantalla en verde. Si sigues, cuenta "+0:20" y lo corrido vale igual. En los de km, "faltan X km".
- Al cerrar cada km, la voz dice el parcial y cómo vas: contra el ritmo del día (series, pruebas) o, en los suaves, contra tu suave de siempre (media de tus últimos rodajes suaves). Si vas mucho más rápido en un día suave, te pide soltar.
- Botón "Medir cadencia (1 min)": el sensor de movimiento del móvil cuenta tus pasos y la voz dice si estás en 170-180. Si el móvil no deja, a mano: 15 s contando las pisadas de un pie. Se guarda con la salida y sale al terminar.
- Voz sí/no también en los rodajes.
- GPS comprobado con Strava en una salida real: 2,40 km los dos (16:00 vs 16:08).

### Nuevo aspecto "Aire" (1/6): base y HOY
- Coach (opción B): una frase con cómo llegas al 6 de diciembre y la previsión de tu 7K (tu último dato contra lo que el plan espera a esas alturas, llevado al final), con la gráfica tú / plan. Debajo, cuatro pestañas: **Por qué** (de dónde sale la previsión, paso a paso), **Semana** (las sesiones de esta semana, con las clave marcadas), **Riesgos** (sesiones clave sin hacer, molestias, calidades falladas, previsión muy por detrás) e **Hitos** (las pruebas con su resultado o el tiempo que va en línea). En "Más" siguen hábitos y movilidad, el plan completo, la bitácora, el historial y los ajustes con la copia de seguridad.
- Progreso (opción A): arriba, la tarjeta oscura con tu objetivo (7 km a 4:45/km, días que faltan, día X de 77 con barra) y la frase del coach; la próxima prueba con el tiempo que va en línea con el objetivo (3 km: 14:30 o menos); el peso con su tendencia; la constancia de las 11 semanas en cuadrícula; y tus objetivos (7K, panza, hombro, cuello) en filas. Debajo, el detalle de siempre.
- Nutrición (opción C): anillo con las kcal que quedan, la proteína al lado y barras de lo que llevas. Se apunta de dos formas:
  - **Mis comidas**: tus comidas de siempre, de un toque. Vienen las de tu menú de casa (avena con whey, pollo con arroz…) y se editan, se borran o se crean.
  - **Pegar de mi IA**, para los días fuera de lo normal: copias un mensaje con el objetivo y lo que ya llevas, se lo cuentas a tu IA y pegas su respuesta; se suma su línea TOTAL.
  - **Te quedan…**: con lo que falta, las 1 o 2 de tus comidas que mejor cierran el día (sin pasarse y llegando a la proteína), sin repetir un momento que ya has comido. Un toque y quedan apuntadas.
  - Debajo: la semana en barras (verde en objetivo, naranja fuera), el peso con el ajuste de kcal de cada lunes, y la cintura con tu última foto.
- Iconos: vuelven los dibujos de siempre de la app (correr, fuerza, cuello, guerrero, magia, movilidad, nutrición) dentro de su cuadro de color; los iconos de línea quedan solo donde no hay dibujo.
- Ejercicios (opción C): Fuerza/Movilidad en selector segmentado, buscador y chips por grupo (Todos, Pecho, Hombro…). Cada ejercicio es una tarjeta con su dibujo (o un play si tiene vídeo) y "Último: 14 kg × 12, 11, 10" con lo que apuntaste la última vez. "Añadir ejercicio propio" al final. El detalle muestra también la última vez.
- Semana (opción A): la semana en una tarjeta con los 7 días (día, icono del tipo de sesión, título, Comer/Recortar en color y check redondo; hoy resaltado en azul), selector de semanas segmentado y Pausa como enlace. Resumen y acumulado como filas con icono.
- Estilo elegido pantalla a pantalla: fondo gris muy claro, tarjetas blancas redondeadas con sombra suave, tipografía Inter, títulos grandes, azul para las acciones sin emoticonos. Barra inferior de cristal.
- HOY (opción B): la fecha y los días que faltan para el 7K, la semana en círculos (check en lo hecho, azul el día que miras), la sesión como tarjeta grande con el mapa de tu última salida, sus datos y "Empezar sesión", y los hábitos en 4 cuadros (comida, cuello, magia, guerrero) que se abren al tocarlos. Avisos, calendario y resumen semanal con el mismo estilo.

### Nutrición, lo mínimo: kcal y proteína de hoy, y tu peso
- Sin apuntar comidas ni IA: la pantalla dice qué toca hoy (COMER o RECORTAR, kcal y proteína en grande) y el peso de cada mañana.
- Las kcal de la semana se ajustan solo con el peso: cada lunes, con la recta de las dos últimas semanas (al menos 8 pesajes), si bajas más lento de 0,25 kg/sem se quitan 100 kcal/día; si bajas más rápido de 0,6, se suman 100. Tope ±300 y nunca por debajo de 1.800.
- Fuera el copiar y pegar con la IA, la lista de la compra y los menús de 2022 de la pantalla. Lo apuntado antes sigue guardado.

### Mapa: parciales de cada km en los rodajes
- En un rodaje continuo, al lado de cada marca de km sale el tiempo de ese km, y debajo del mapa la lista "Parciales" (km 1, km 2… y el trozo final si pasa de 100 m, con su ritmo). Tiempo en movimiento: las pausas no cuentan. En sesiones con series sigue el ritmo de cada tramo.

### Mapa: vuelven los tramos y el ritmo de cada uno
- Arreglado: en sesiones sin ritmo objetivo (fartlek, rodaje con caminatas) toda la ruta salía en naranja. Vuelve la recuperación en gris y lo corrido en naranja, con leyenda "corriendo · recuperación".
- En sesiones con recuperaciones, cada tramo corrido lleva su ritmo encima en el mapa, y debajo una lista "Tramos corriendo" con tiempo, metros y ritmo de cada uno (las pausas no cuentan).

### Mapa de la salida: Arena, con nombres pequeños
- Se queda el estilo Arena (tonos crema, parques verdes, agua azul, ruta naranja con sombra). Se quita Niebla y el selector provisional.
- Zoom ajustado a cada salida: la ruta llena el recuadro (antes, según la salida, quedaba hasta la mitad de pequeña) y los nombres salen al 60-95 % de su tamaño, legibles sin gritar. Nombres en gris arena algo más marcado.
- Los nombres del mapa salían enormes: ahora las teselas van "retina" (las del zoom siguiente a la mitad de tamaño), con el doble de detalle y los nombres a la mitad. Además, los nombres van en un gris arena claro: sirven para ubicar la zona sin quitar protagonismo a la ruta.

### Mapa de la salida: estilo Niebla (y Arena para comparar)
- Parques verdes, agua azul, edificios, calles y carreteras se distinguen en los dos estilos: cada tesela de OSM se repinta por tipo de cosa con la paleta del estilo, en vez de teñirlo todo de gris o sepia. Si el navegador no deja leer la tesela, se usa el filtro de antes.
- Provisional: bajo el mapa, un selector Niebla / Arena para compararlos con tus calles de verdad; se recuerda el elegido. Arena: callejero en tonos crema y ruta naranja con sombra suave.
- El callejero de OpenStreetMap se ve en gris claro, para que mande la ruta.
- La ruta va en curvas, sin ángulos: se redondean las esquinas sin salirse de la calle.
- Lleva un brillo suave y un degradado de amarillo a rojo del inicio al final de la salida (por distancia, así que se ve el avance también en un circuito). En días de series sigue coloreada por ritmo.
- Franja de datos translúcida y marcas de km en gris oscuro.

### Mapa de la salida: el elegido (C)
- Callejero de OpenStreetMap, como antes (los estilos de CARTO se quitan: ahora piden clave y no salían las calles).
- Ruta más gruesa con borde blanco, km marcados (según la distancia medida), flechas de sentido, salida verde y bandera de llegada.
- Distancia, tiempo y ritmo en una franja blanca encima del mapa; se quita la línea GPS repetida debajo.

### Arreglado — El mapa de las carreras ya hechas
- Al ir hacia atrás en HOY, las sesiones de running con GPS enseñan lo medido
  («GPS: 2,07 km · 14:46 · 7:08/km») y su mapa, con el botón GPX. Antes el
  mapa solo salía al terminar la sesión y en Progreso › Tus salidas.

### Añadido — Motor adaptativo (la idea de MacroFactor)
- **Tu gasto real, medido**: con tu peso de cada mañana (un toque en
  Nutrición) y lo que comes (los días cerrados con tu IA):
  gasto = media de lo comido − cambio de peso × 7700 kcal/kg, sobre las
  últimas 4 semanas. Con pocos datos manda la fórmula (Mifflin ×1,55); con 3
  semanas mandan tus datos.
- **Tendencia de peso** (media exponencial α = 0,1): un pico de agua de 1,5 kg
  apenas la mueve. El ritmo de bajada sale de una recta sobre los pesajes.
- **Ajuste cada lunes**: las kcal de la semana = gasto − 450 (~0,4 kg/semana;
  en S10-S11, mantenimiento). COMER y RECORTAR siguen separados 400 kcal y la
  media de la semana cuadra; proteína fija en 165 g. Topes: ±150 kcal/día por
  semana, nunca menos de 1.800 ni más del 25% de déficit. La semana no cambia
  al pesarte el lunes: usa datos hasta el domingo.
- **Neutro**: un día sin cerrar no cuenta (no se asume nada) y un exceso es un
  dato. Sin rojo. Nutrición dice «Tendencia 85,6 kg · −0,30 kg/sem · tu gasto
  real 2.625 kcal» y «Esta semana: COMER 2.410 · RECORTAR 2.010 (bajas algo
  más lento de lo previsto)». HOY y el mensaje a tu IA usan ya esas cifras.
- Progreso › Cuerpo: el peso con cada pesaje en tenue y la línea de tendencia.
- Precisión (simulada, gasto real conocido): error mediano 90 kcal con 3
  semanas de datos, 50 kcal con 4.

### Datos
- Nuevo campo opcional `pesosDiarios: { iso: kg }`. Esquema v4, sin
  migración. Entra en exportar/importar y en vaciar el día.

### Cambiado — Nutrición: tu IA lleva el día
- La app deja de contar comidas. Por la mañana, **«Mandar mi día a la IA»**
  abre el menú de compartir de Android: eliges Claude o ChatGPT y el mensaje
  va escrito con el objetivo de hoy (COMER/RECORTAR, kcal y macros) y las
  reglas. Durante el día le cuentas lo que comes; ella lleva la cuenta y te
  propone la cena. Cada respuesta acaba en `TOTAL DEL DÍA | kcal | P | HC | G`.
- **Cerrar el día sin copiar ni pegar**: en la IA, mantener pulsada su
  respuesta → Compartir → 7K (la app instalada recibe el texto). O pegarla.
  Se confirma «1980 / 2100 kcal» y queda una frase de coach, sin culpa.
- **Tu semana** en 7 puntos (verde a ±10%, ámbar fuera, hueco sin cerrar) y la
  proteína media. HOY dice «2100 kcal · 165 g» o «1980 / 2100 ✓».
- Lector general del total (línea con `|`, «**Total del día:** 2080 kcal · P
  160…», tablas, millares «2.010»); si no hay total, suma las líneas.

### Eliminado
- Las tarjetas de desayuno/comida/merienda/cena, la cantina, «Escribir»,
  «Con tu IA» con pegado por comida, «Pídele idea» y el plato a ojo de la
  pantalla (el dominio se queda, con sus tests). La compra y los menús de
  2022 siguen, plegados.

### Arreglado — La distancia del GPS se quedaba un 9% corta frente a Strava
- En W2d1 la app midió 2,07 km y Strava 2,28 km en la misma ruta. Ahora se
  mide como Strava: fixes con precisión de 20 m o mejor, sin saltos (más de
  40 km/h, o avanzar más de lo que permite la velocidad que mide el propio
  GPS), un punto cada 2 s o 5 m, y la **suma haversine de los puntos tal
  cual**. Antes se promediaban 5 fixes, se sumaba a trozos de 10 m y, con
  Doppler, se integraba la velocidad de Chrome, que llega suavizada y cuenta
  corto. Simplificar la ruta queda solo para dibujar (a 2 m).
- La velocidad del GPS ya solo se usa para el ritmo de ahora en pantalla.
- Simulador con el ruido de un móvil real (el chip ya filtra: deriva suave,
  apenas ruido de un fix a otro): ruta de 2 km con curvas a ±1,6% (p90),
  ±1,9% sin velocidad GPS; series de 400 m a ±3,6 s/km. Los escenarios de GPS
  "crudo" sin filtro de chip se quedan en la tabla como caso extremo.
- **Pantalla apagada**: la web no puede grabar con el móvil bloqueado (eso
  solo lo hace una app nativa). Si hay un hueco de más de 10 s, se une en
  recta y al terminar se dice cuánto se perdió.
- **GPX completo**: la traza entera de la última salida, sin simplificar,
  para compararla con Strava (`node scripts/comparar-gpx.mjs app.gpx strava.gpx`).

### Datos
- `gps[día].huecos` (segundos sin GPS). La traza completa de la última
  salida va aparte en `programa7k:ultima-traza`, fuera de la copia.

### Añadido — Pídele idea a tu IA para la merienda o la cena
- En Merienda y en Cena, **«💡 Pídele idea a tu IA»** copia un mensaje con lo
  que te queda del día (tipo de día, lo que llevas comido, kcal y macros
  objetivo; en la cena también el plato a ojo) y pide UNA propuesta fácil de
  casa en el formato de siempre. Si te la comes, pegas la respuesta con «Con
  tu IA» y queda apuntada. También «Abrir en Claude / ChatGPT» con el mensaje
  ya puesto.
- La merienda deja sitio a la cena: como mucho una cuarta parte de lo que
  queda (tope 300 kcal), con 15-30 g de proteína.

### Añadido — Apuntar comida con tu IA (copiar y pegar, sin API)
- En cada comida, **«Con tu IA»**: le dices (o le mandas foto de) lo que has
  comido a tu Claude o ChatGPT, copias su respuesta y la pegas. La IA entiende
  cualquier plato, marca o restaurante; la app solo lee números.
- La primera vez, **«Copiar instrucciones»** para un chat «Macros» que pide
  a la IA una línea por alimento: `Nombre | kcal | proteína | hidratos | grasa`.
- El lector (`pegar.js`) no tiene ni un nombre de alimento: lee cualquier
  formato razonable — el pedido, tablas markdown (con columnas en cualquier
  orden, por su cabecera), viñetas con etiquetas («70 kcal, 5 g proteína…»,
  «P 12 · C 1 · G 14»), comas decimales— e ignora cabeceras, filas de Total y
  el texto de cortesía. Si solo hay kcal, reparte los macros y lo dice.
- «Pegar la respuesta» lee el portapapeles; si Chrome no deja, se pega en el
  cuadro. «Abrir Claude / ChatGPT» abre tu IA.
- «Escribir» sin IA sigue como respaldo sin conexión.

### Arreglado — Al escribir lo comido, ya no pone cosas que no has escrito
- "Tostada de jamón" se leía como "Tostadas con aguacate" (tu desayuno de
  siempre, 400 kcal) porque bastaba con coincidir en una palabra. Las comidas
  de siempre ahora solo cuentan si las nombras enteras.
- Se enseña **lo que tú escribiste**; lo que se ha entendido va debajo, en
  pequeño ("≈ tomate + jamón serrano + pan de molde"). Y eso es lo que se guarda.
- Raciones realistas cuando no dices cuánto: el jamón de una tostada son dos
  lonchas (30 g), no 100 g; el tomate rallado 60 g; la leche de un café 150 ml.
- Nuevos: café, leche semidesnatada y entera, loncha.
- Ejemplo real: "café con leche semidesnatada + tostada de jamón con tomate"
  pasa de 724 kcal a 228.

### Cambiado — Nutrición es IIFYM: dices lo que comes y la cena se cuadra sola
- **Fuera el menú de 6 comidas pesado al gramo.** Ahora: Desayuno, Comida y
  Merienda se apuntan como caigan —«lo de siempre» de un toque, escrito en tus
  palabras («macarrones con tomate», «pizza 800 kcal») o señalando en la
  cantina con poco/normal/mucho— y la **Cena cuadra el día**.
- **La cena, a ojo**: lo que queda del día en manos — 🖐 palmas de proteína,
  ✊ puños de hidrato, 🥦 puños de verdura, 👍 pulgares de grasa (método de
  Precision Nutrition). «Ver en gramos» para quien quiera. Proteína primero,
  verdura siempre, el hidrato es la palanca y la grasa cierra. Si el día ya va
  lleno: «proteína y verdura, mañana normal», sin culpa.
- **«Cené esto»**: un toque y el día queda apuntado (en la prueba: 2088/2100
  kcal y 167/165 g de proteína en un día de RECORTAR con cantina).
- **En HOY**, la tarjeta de comida dice ya la cena: «Cena: 2 palmas · 1 puño ·
  2 puños · ½ pulgar».
- La compra, los menús de 2022, pasos y trucos siguen, plegados abajo.
- Lo guardado no cambia: mismos apuntes en `comidasLog`; «lo de siempre» es
  una preferencia del móvil (`programa7k:siempre`).

### Cambiado — GPS: listo antes de salir, avisos claros y nada se pierde
- **El GPS empieza a buscar al abrir la sesión**, no al pulsar EMPEZAR: sale
  "GPS listo · ±5 m" y los primeros metros ya cuentan bien.
- **Ubicación aproximada detectada**: si Android solo da a Chrome la
  aproximada (fixes de 1-3 km), la app dice dónde activar «Usar ubicación
  precisa», en vez de "buscando señal" para siempre.
- **Permiso denegado**: dice cómo darlo (candado → Permisos → Ubicación).
- **SALIR a mitad de carrera ya no tira lo corrido**: los km, el tiempo y la
  ruta se guardan (sin dar la sesión por hecha).
- Medido: una hora de carrera cuesta ~50 ms de cálculo en total y la ruta
  guardada ~8 KB.

### Añadido — El mapa de cada salida (OpenStreetMap)
- **Al terminar una sesión con GPS, la ruta en el mapa**, coloreada por ritmo:
  verde a tu ritmo objetivo o más rápido, amarillo algo más lento, gris la
  recuperación entre series. Salida y llegada marcadas.
- **En Progreso › Running, "Tus salidas"**: las 5 últimas; al tocar una, su mapa.
- **Botón GPX**: la ruta para abrirla en Google Earth o subirla a Strava.
- Mapa de OpenStreetMap sin librerías ni claves (teselas + la ruta en SVG).
  Sin cobertura no salen las calles, pero la ruta sí.

### Datos
- `gps[día].ruta = { t0, p: [[lat, lon, s, v×10, k] | null] }` y `gps[día].obj`
  (ritmo objetivo del día). Ruta simplificada (Douglas-Peucker a 3 m): unos
  1-6 KB por salida. Si el total pasara de ~1,5 MB se quitan las rutas más
  viejas. Esquema v4, sin migración.

### Añadido — Ritmo con GPS dentro de la app (sin Strava)
- **En las series, el ritmo de ahora en grande** (verde si vas en el
  objetivo, ámbar si te sales), los metros de la serie y, al acabar cada una,
  su ritmo. Al terminar, la media va sola a la libreta: un toque menos.
- **En rodajes, tiradas y pruebas, crono + km + ritmo ahora y medio.** En las
  pruebas de 3 y 5 km, al llegar a la distancia se para el reloj de la prueba
  (vibra) y ese tiempo es el que se apunta.
- **Cómo mide**: con la velocidad Doppler del GPS (`coords.speed`, lo que
  usan Strava y los relojes) integrada en el tiempo; si el móvil no la da,
  con la posición limpia de saltos y promediada. Cada serie se corta en el
  instante exacto, no en el último fix.
- **Precisión medida con un simulador** (`node scripts/sim-gps.mjs`: ruta con
  giros, deriva, ruido, saltos de 20-60 m y fixes perdidos). Con Doppler:
  series de 400 m a ±2,4 s/km (antes ±8-23) y distancia al 0,2-0,7% en 1-7 km
  incluso con mala señal. Sin Doppler: ±8-22 s/km en series cortas y 0,5-1,8%
  en 7 km; la app avisa de que es aproximado. Sumar los fixes tal cual infla
  la distancia un 25-180%. Se probó un filtro de Kalman para la posición y
  salía peor con los saltos de ciudad: se descartó.
- Sin voz nueva: el temporizador dice los tramos como antes. Con la pantalla
  bloqueada Chrome no da GPS: móvil en la mano o en el brazo.

### Datos
- Nuevo campo opcional `gps` por día: `{ m, seg, series }` (sin coordenadas).
  Esquema v4, sin migración. Entra en exportar/importar y en vaciar el día.

### Cambiado — Progreso es ahora el parte del coach
- **Arriba, lo que miraría un coach, sin hacer scroll**: una frase de
  veredicto ("Vas bien…", "Esta semana falta el jueves…"), la tira de
  constancia del bloque entero (11 semanas × 7 días), tus 4 objetivos en una
  fila cada uno (7K, panza, hombro, cuello) con valor y tendencia, o qué hacer
  si aún no hay dato, y la próxima prueba y medición.
- **Alarmas solo si las hay (máx. 3), cada una con su acción**: falta la sesión
  clave de la semana, molestia de 3/5 o más en los últimos 7 días, ejercicio
  estancado, cintura que no baja en 3 semanas.
- **El detalle, plegado**: Running, Cuerpo, Fuerza y Tus meses; se abre al
  tocar su fila o el objetivo, y la app recuerda cuál tenías abierto.
- Fuera "Últimos ritmos", la tarjeta de estética suelta y los párrafos de las
  pruebas. El resumen para Claude queda como enlace pequeño al final. No cambia
  nada de lo guardado.

### Añadido — Tu mes: el informe mensual (idea de TrueLift)
- **Una pantalla oscura, tarjeta a tarjeta, con los números en grande**:
  sesiones hechas (con barras por running, fuerza y tenis), minutos corriendo y
  tus mejores series, series y kilos movidos, récords, el hombro (laterales al
  empezar → al acabar el mes), la cintura, tú contra el plan y una frase de
  cierre que nunca culpa ("Mes redondo: el hombro ha subido 2 kg", o "Noviembre
  empieza de cero").
- **Solo salen las tarjetas con datos**: nunca un "0" triste. El mes en curso
  se puede ver "hasta hoy".
- **COMPARTIR** genera una imagen vertical (formato historia) con las cifras
  del mes, para WhatsApp o Instagram.
- En HOY, los 5 primeros días de cada mes: "Tu mes está listo". En Progreso,
  "Tus meses" con todos los del bloque.

### Datos
- Las medidas nuevas guardan también `iso` (la fecha completa), para saber a
  qué mes pertenecen. Campo opcional, sin migración: las antiguas ("24 sept")
  se leen con el año del bloque.

### Añadido — El peso de cada serie, decidido y explicado (idea de TrueLift)
- **Antes de cada ejercicio, la app decide y dice por qué**: "HOY: Sube a
  10 kg × 12 · La última vez: 8 kg × 15, 15, 15. Llegaste al tope en todas",
  "Mantén 8 kg × 15 · sube cuando llegues a 15 en todas", o "Baja a 8 kg" si
  la mayoría no llegó al mínimo. Ya viene puesto en la serie: aceptarlo es
  pulsar ✓.
- **Doble progresión**: se sube cuando se llega al tope del rango en todas
  las series, y se vuelve al mínimo. Sin carga (búlgara, plancha…) progresan
  las reps. Sin reps apuntadas la última vez, mantiene y pide apuntarlas.
- **Escalones reales del gimnasio**: mancuernas de 2 en 2 kg, barra de 2,5 en
  2,5, poleas de 1 en 1. También en los − / +.

### Añadido — Tú contra el plan
- **Una línea en HOY responde "¿voy según plan?"**: "25 s por delante del
  plan", "1:10 por detrás" o "Justo en el plan". Antes de tener datos dice
  cuándo llega el primero. Tocándola se abre la gráfica.
- **La gráfica en Progreso**: tu 7K equivalente semana a semana contra el que
  el plan espera a esas alturas, hasta 33:15. Arriba es más rápido. Las
  pruebas son puntos rellenos (el dato bueno); las series, huecos (una
  estimación que las pruebas confirman). Tocando un punto dice de dónde sale.
- **La línea del plan sale de sus propios umbrales**, no de una curva
  inventada: el 3 km de S4 en línea (14:30), el 5 km de S8 que mantiene la
  fecha (23:30) y el objetivo, pasados a 7K.

### Añadido — La app abre sin cobertura
- **En muchos gimnasios no hay señal, y sin ella la app no abría.** Ahora se
  guarda en el móvil desde la primera visita (service worker, `public/sw.js`):
  sin red abre igual, con el día de hoy y todo lo apuntado. Con red, siempre
  carga la última versión.

### Añadido — El plan en el calendario del móvil, con aviso
- **Cada sesión del bloque como evento, con aviso 30 min antes; el tenis a las
  20:00 con aviso 45 min antes; nada en los descansos.** Suena aunque la app
  esté cerrada: es la alarma contra el sofá sin necesidad de un servidor de
  notificaciones.
- Se elige la hora de entreno (17:00, 18:00 o 19:00) y en el iPhone se abre la
  lista de eventos con «Añadir todo». Tarjeta en HOY hasta que se añade (o
  "Ahora no"), y siempre disponible en Coach → Ajustes. Lo sirve `/plan.ics`.

### Añadido — Semanas cumplidas
- **La cabecera de HOY cuenta las semanas seguidas con el jueves y el domingo
  de running hechos**, las dos sesiones que construyen el 7K. Un martes o una
  fuerza perdida no rompe la cuenta, y la semana en curso no la corta hasta
  que termina: constancia sin castigar un mal día.

### Arreglado
- El texto de la copia de seguridad hablaba de "este artifact publicado", de
  la versión antigua. Ahora dice la verdad: todo se guarda solo, pero
  únicamente en este móvil.

### Cambiado — Ningún botón invita a saltarse el calentamiento
- **Al calentar o estirar, si no marcabas cada ejercicio, el botón decía
  "SALTAR" en gris.** Ahora dice siempre lo que viene ("YA ESTOY CALIENTE · A
  LA SESIÓN", "TERMINAR") y marcar cada ejercicio es opcional.
- **Queda escrita la regla que manda sobre todas**: cómodo, y que nada invite a
  escaquearse (`docs/EL-OBJETIVO.md`, regla 13).

### Cambiado — La movilidad va dentro de cada sesión, nada suelto para casa
- **Lo que queda "para casa" no se hace; lo que va pegado a una sesión, sí.**
  Los días de descanso ya no piden movilidad: descansar también es el plan.
- **Los cuatro patrones de movilidad se reparten en el gimnasio**: hombro con
  el empuje (miércoles), columna con el tirón (viernes), y cadera y cadena
  posterior con la pierna (sábado). Antes rotaban por día de la semana y el
  del lunes, día de tenis sin sesión, no se hacía nunca.
- **El calentamiento de running es el que pide el plan**: 15 min de trote
  suave, cossack dinámico, tobillo, skips (S4-S9) y 3 progresivos al final; y
  10 min suaves, gemelo y cintilla al acabar. Antes enseñaba movilidad de
  gimnasio (foam roller incluido) a quien corre en la calle.
- **Las activaciones, los progresivos sueltos y la prueba de partida llevan un
  calentamiento corto**: el largo era más largo que la propia sesión. El día D
  calienta 10 min, como dice el plan.
- **El tenis tiene su bloque "Antes y después del tenis"**, en la pista.
- La sentadilla ATG y el cossack de los sábados de S1-S2 ya no se repiten: van
  en el calentamiento (patrón de cadera).

### Añadido — Récords y resumen de la semana
- **Récords de fuerza**: superar tu mejor peso, o tus mejores reps con ese
  peso, sale como "NUEVO RÉCORD" al terminar la sesión y queda en Progreso →
  Tus récords. La primera vez que haces un ejercicio no cuenta: no hay con qué
  comparar.
- **Resumen de la semana en HOY** de lunes a miércoles: sesiones hechas,
  minutos corriendo, series, récords y el ritmo de las series. Se comparte con
  un toque.

### Añadido — Las series de running se ajustan a tus pruebas
- **Si la última prueba dice que aún no llegas al ritmo del plan, las series
  se corren al que te toca hoy**: los 400 m al ritmo de tu 3 km menos 5 s, las
  de 800 m o más a tu ritmo de 5 km equivalente. Solo se ajusta hacia abajo:
  acelerar lo decide la siguiente prueba, no una cuenta. El día D no se toca.
- Se avisa en HOY y en la sesión ("Hoy, las series a 5:20/km · ajustado a tu
  prueba de 3 km"), cada serie del temporizador dura lo que se tarda en correr
  sus metros a ese ritmo, y el ritmo apuntado se compara con el ajustado.

### Añadido — Voz en las series
- **El temporizador habla**: "Serie 3 de 5. A 4 45. ¡Ya!", "Recupera, trote
  suave. 2 minutos", "Mitad de la serie" en las largas y "Terminado" al final.
  Se apaga con un toque y la app lo recuerda. La pantalla dice "SERIE 3 DE 5 ·
  A 4:45/KM" en vez de "RAPIDO".

### Arreglado
- **La app llegaba con el día del despliegue** y React tenía que repintarla
  (error #418), con un instante del día equivocado. Ahora se pinta solo en el
  móvil, con la fecha de hoy.

### Cambiado — Apuntar una serie es un toque, como en la libreta
- **Antes cada serie era casilla pequeña, campo que empezaba en 0 y OK, y solo
  se apuntaba el peso.** Ahora cada serie viene rellena con lo que toca —la
  serie anterior de hoy, o esa serie la última vez, o lo que pide el plan—, con
  − / + para peso y repeticiones y un botón grande "✓ HECHA · 9 kg × 13". Si
  repites lo de la última vez, es un solo toque.
- **Se apuntan las repeticiones.** Las laterales progresan por reps tanto como
  por peso, y sin ellas la libreta se quedaba a medias.
- **"La última vez" arriba de cada ejercicio, serie a serie** (8 kg × 14, 13,
  12), con la consigna: una rep más o un poco más de peso.
- **Descanso entre series** con cuenta atrás: 2 min en press, remo y
  dominadas; 90 s en aislamiento; 60 s en core y peso corporal. Vibra al
  acabar.
- **El cierre de la sesión cuenta como progreso el mismo peso con más reps**, y
  enseña las series completas de hoy y de la última vez.
- Una serie hecha se toca para corregirla.

### Arreglado
- "Vaciar el día" no borraba el progreso de las series de fuerza.

### Datos
- Campo nuevo `workoutReps`, con la misma forma que `workoutWeights`
  (`{ fecha: { ejercicio: { serie: reps } } }`). Es opcional: los días
  guardados antes no lo tienen y se leen como repeticiones sin apuntar. No
  cambia la versión del esquema (sigue en v4) ni hace falta migración. Entra en
  el guardado, la copia, la importación y "vaciar el día".

### Añadido — La libreta: cada sesión termina comparándose con la anterior
- **Al terminar una sesión de fuerza sale una página con cada ejercicio contra
  la última vez:** "Laterales polea 9 kg · antes 8 kg · +1 kg". Antes marcabas
  el check y no pasaba nada.
- **Al terminar una de running se apunta el dato ahí mismo** y se lee: las
  series contra el ritmo que pedían y contra la sesión anterior; las pruebas
  (3 km de S4, 5 km de S8, el día D) convertidas en tu 7K equivalente y en si
  vas en línea con el 6 de diciembre o cuánto se alarga el bloque.
- **HOY pide el dato que toca**: el tiempo total en las pruebas, el ritmo medio
  en las series, y lo lee al guardarlo.

### Añadido — Progreso responde a las dos preguntas
- **"¿Vamos a llegar?"**: las cuatro pruebas del bloque, con lo que dijo cada
  una y la próxima.
- **"Estética"**: cintura y cuánto ha bajado, hombro ÷ cintura, el peso de las
  laterales desde el primer día, las fotos, y cuándo toca medir. Si aún no hay
  ninguna medida, pide el punto de partida ya. Un botón abre la medición con
  foto.
- Una foto sola ya se puede guardar como medición.

### Añadido — La copia de la semana
- **Cada 7 días, HOY avisa y la copia se guarda con un toque.** En el móvil se
  comparte, para guardarla en Archivos o iCloud, que es donde sobrevive a un
  cambio de teléfono.

### Arreglado
- La gráfica de ritmo del Coach no leía las pruebas, que se apuntan en tiempo
  total.

### Arreglado — Una foto de progreso dejaba de guardar todo lo demás
- **Todo lo que apuntas se guarda en un solo bloque del navegador, que admite
  unos 5 MB, y una foto del móvil tal cual ocupa 3-7 MB.** Con la primera foto
  el bloque dejaba de caber y no se guardaba nada más, sin avisar.
- **Ahora la foto se reduce antes de guardarla** a ~800 px de alto: de 9,5 MB
  a menos de 250 KB. Para comparar el cuerpo cada dos semanas sobra.
- **Si un guardado falla, se avisa en todas las pantallas**, no solo dentro de
  Coach → Ajustes.

### Cambiado — El plan del 7K, revisado como entrenador
- **Tres pruebas para saber de dónde partes.** El domingo de S1, cuánto
  aguantas corriendo seguido; el jueves de S4, 3 km a tope; el domingo de S8,
  5 km a tope. Antes los ritmos se suponían sobre un punto de partida que
  nadie había medido.
- **El 5 km de S8 decide la fecha.** 23:30 o menos, el objetivo se queda el
  6 de diciembre. Si no, se alarga el bloque: se mueve la fecha, no se baja el
  ritmo.
- **Los jueves, series al ritmo objetivo que se alargan** (800 m, 1 km, 2 km,
  3 km), en vez de tempos más lentos y un salto de golpe a 4:45 en S9.
- **La carga máxima pasa a S9 y el taper es de verdad.** Antes S10, a diez días
  del objetivo, era la semana con más running.
- **La tirada larga llega a 55-60 min** en S7 y S9: con tres carreras a la semana,
  el volumen sale de ahí.
- **El reparto del día D cuadra**: km 1 a 4:48, km 2-6 a 4:45, km 7 a tope. El
  anterior pedía los dos últimos km a 4:22.
- **Fuerza:** S5 ya no duplica el volumen la semana que entra el ritmo; el
  hombro sigue hasta S10; mínimo fijo de pecho y espalda; nada a fallo salvo
  la última serie, porque al fallo el trapecio carga el cuello.
- **Prevención todas las semanas hasta S10:** gemelo a una pierna, glúteo
  medio y plancha lateral. Antes la cadera desaparecía justo en S6. Entran la
  sentadilla búlgara y los pogo jumps.
- **Hombro con volumen para crecer:** 11 series de laterales por semana en
  S2-S7 (tres de ellas al final del sábado) y 10 en S8-S9. Con 8 se mantenía
  pero apenas crecía, y las laterales no le quitan nada al 7K.
- **Cuello:** face pull y rotación externa dos veces por semana; dominadas sin
  llegar al límite.
- **Comida:** se come la víspera del test de 5 km y del objetivo, y S10-S11 van
  sin déficit.
- **Coach > Plan:** las fases describen el plan que se sigue (antes, uno
  antiguo) y hay reglas para cuando la semana no sale: qué hacer si pierdes el
  jueves, si enfermas o si vas cansado.

### Arreglado — Fechas y curva de ritmo
- La curva de ritmo esperado del Coach iba desplazada una semana.
- La bienvenida y el README decían 15 de noviembre; el bloque acaba el 6 de
  diciembre.

### Arreglado — Una sesión marcada sin querer se puede desmarcar
- **Antes, marcar un running o una fuerza como hecha no tenía vuelta atrás:**
  el botón desaparecía y solo quedaba "SESIÓN COMPLETADA". Un toque sin querer
  y ese día ya no se podía repetir ni registrar bien.
- **Ahora, debajo del completado, sale "Me equivoqué — desmarcar para
  repetirla".** Quita solo el check: el ritmo, las sensaciones y las series
  apuntadas se quedan, porque nada se borra.

### Añadido — La lista de la compra de la semana, sacada de tu menú
- **No es una lista escrita a mano: sale del menú.** Se cuentan los días de
  COMER y RECORTAR que tiene la semana, se multiplica por lo que lleva cada
  comida y se suma. Si editaste tu menú —quitaste el desayuno, bajaste la
  avena—, la lista lo sabe.
- **Dice dos cosas distintas, porque en el supermercado hay dos preguntas
  distintas:** lo que sí o sí, y lo que depende. Si no hay salmón hay merluza,
  y entonces no son 800 g sino 1,8 kg — con **su** cantidad ya calculada, para
  no hacer la cuenta delante del mostrador.
- **Y un tercer bloque, «mirar en casa»:** sal, café, especias, vinagre,
  creatina, bebidas sin azúcar. Cosas que igual hacen falta y igual no. Salen
  siempre y **sin cantidad a propósito** — solo tú sabes si se te ha acabado
  la sal.
- Las cantidades se dicen **como se piden en la tienda**: 1,2 kg, 1 docena,
  3 botes, 3 yogures, 4 l. Nadie pide 173 g de pollo. Se redondea siempre
  hacia arriba y con un 10% de margen: quedarse corto un jueves cuesta más que
  el gramo de más.
- Ordenada por **secciones del supermercado**, en el orden en que se recorre.
  Se tacha tocando, y lo tachado se guarda por semana: el lunes la lista vuelve
  a estar entera. Y hay un botón para **copiarla en texto** y mandársela a
  quien haga la compra.
- **Lo que comes fuera no se compra.** De lunes a viernes comes en la cantina,
  así que esa comida no entra en el carro — pero **sigue contando para tus
  macros**, por eso la apuntas. Son dos cosas distintas: confundirlas rompería
  una de las dos (o comprarías de más todas las semanas, o el día dejaría de
  cuadrar). Se marca por día de la semana, no por tipo de día, porque el lunes
  es día de COMER igual que el domingo y el domingo sí comes en casa.
- No se ofrecen cambios que nadie haría: la whey del batido no se sustituye
  por pollo, ni los 2 kg de queso batido de la precama. Llenar la lista de
  alternativas de relleno hace desconfiar de las que sí son buenas.

### Cambiado — La magia pasa a funcionar como las cartas de estudio
- **Se avanza dominando, no esperando.** Antes el truco que tocaba lo decidía
  el número de semana del bloque de running: si dominabas *The Glide* el
  martes, te lo seguía poniendo seis días más, y si no lo dominabas te pasaba
  al siguiente igual. El calendario mandaba sobre ti, que es justo al revés de
  como se aprende algo. Ahora le das caña a **uno**, y cuando lo dominas el
  siguiente ocupa su sitio ese mismo día.
- **Lo dominado vuelve cada X días para que no se caiga**, y cada vez tarda
  más: 2 → 5 → 12 → 30 → 60 → 90. Repasar algo justo cuando estás a punto de
  olvidarlo fija mucho más que repasarlo cuando aún lo tienes fresco; por eso
  los intervalos crecen. Tu atención sigue en el nuevo.
- **Cada repaso se responde en un toque**: *Sale* (sube un escalón), *A
  medias* (se queda) o *No sale* (vuelve al principio). Tres fallos seguidos y
  deja de ser un repaso: vuelve a ser el truco al que darle caña, porque
  repasar algo que no te sale no es repasar.
- Un repaso atrasado **no se pierde**: si no abres la app en tres días, sigue
  ahí esperándote.
- El catálogo deja de tener trucos «bloqueados por semana»: dice en qué estás,
  qué tienes en la cola y **cuándo vuelve cada uno**.

### Arreglado — Terminar el onboarding borraba todo lo guardado
- Al terminar la pantalla de bienvenida se escribía un objeto mínimo —solo la
  versión y una marca— **en lugar de** lo que hubiera guardado, no encima. Si
  el onboarding volvía a salir por cualquier motivo (una lectura fallida, un
  almacenamiento que tarda en responder), terminarlo se llevaba por delante
  meses de registro. Ahora ese guardado conserva todo lo anterior: **un
  guardado nunca puede tener menos datos que el que ya había.**
- Y la marca de onboarding entra en el guardado normal, que hasta ahora se la
  llevaba por delante en el primer autoguardado.

### Datos
- Nuevo campo `compraMarcada` (`{ "2026-09-21:pollo": true }` — lo tachado de
  la compra, con la semana en la clave para que cada lunes empiece limpia).
  No sube la versión de esquema: es un campo nuevo y opcional.
- Nuevo campo `magiaRepaso` (`{ truco_id: { escalon, proximo, ultimo, aciertos,
  fallos } }`) y **versión de esquema 4**, con su migración: lo que tuvieras
  marcado como dominado en `magiaProgress` entra en la cola de repaso, repartido
  a razón de uno por día para no soltarte diez repasos de golpe el primer día.
  `magiaProgress` se conserva intacto — una migración no borra lo que había.

### Añadido — Sigues tu menú, apuntas lo que has comido, y las cantidades se recalculan
- **El día es tu menú, no una lista de sugerencias.** Desayuno, almuerzo,
  comida, post-entreno, cena y precama, con la misma forma que los programas
  de 2022 y los alimentos que tienes en casa. Hay dos menús porque hay dos
  tipos de día, igual que entonces.
- **Apuntas lo que has comido y lo que queda se recalcula.** Cada comida se
  marca de dos formas: *me lo he comido* tal cual, o *he comido otra cosa*.
  En cuanto apuntas, los gramos de las comidas que faltan se ajustan para que
  el día siga sumando lo que tiene que sumar, y se marca en verde o en ámbar
  lo que ha subido o bajado respecto al plan.
- **Escribes lo que has comido y ya está.** Nada de elegir de una lista: la
  lista nunca tiene lo que has comido, y buscar en ella cuesta más que
  escribirlo. Escribes *«macarrones con tomate 450 kcal / filete de ternera /
  un panecillo»* y se apunta. Si usas una app que hace una foto y te da las
  calorías, esto es donde copias ese número.
- **Manda lo que escribes.** Si pones calorías, ese es el número y no se
  discute. Las tablas de alimentos y de cantina dejan de ser pantallas y pasan
  a ser vocabulario: sirven para reconocer «pollo» o «lentejas» y poner los
  macros cuando tú no los das.
- **Se enseña lo entendido antes de apuntarlo**, con el número editable y de
  dónde sale: *tus números*, *calculado* o *estimado con tus calorías*. Un
  contador en el que no puedes ver ni corregir lo que ha entendido es un
  contador en el que dejas de creer a la semana.
- Entiende gramos y unidades (*200 g de pollo*, *2 huevos*, *1 yogur*), varias
  cosas en una frase (*merluza con patatas* cuenta las dos), y macros sueltos
  (*30 p, 90 c, 35 g de grasa*). Y **si no entiende algo, lo dice** en vez de
  colar un cero.
- **La verdura y la fruta no se tocan nunca.** Son volumen y saciedad;
  moverlas no arregla el día y quita justo lo que sacia. Se mueve el
  carbohidrato, que es la palanca, y la proteína solo lo justo para llegar.
- **Si no cabe el menú entero, se quita lo prescindible en vez de encoger
  todo.** Es lo que harías tú: antes saltarse el almuerzo que cenar 20 g de
  pasta. Se quita lo que peor proteína da por caloría —el queso batido de la
  precama son 20 g por 118 kcal, así que es lo último que se toca— y nunca el
  desayuno, la comida ni la cena.
- **Intercambiar alimentos, calculado en vez de a ojo.** "Hoy no hay salmón,
  hay merluza": se toca el ingrediente, se elige el cambio y la cantidad se
  recalcula igualando el macro que define a ese grupo. Es la tabla de
  equivalencias del dietista, con una calculadora detrás.
- **La despensa como datos** (45 alimentos) sacada de tus propios menús de
  2022, con los pesos en crudo o cocido según se pesa de verdad en una cocina.
- **La tira de comida de HOY está viva:** en cuanto apuntas algo deja de
  repetir la regla y dice lo que llevas y lo que queda, y se toca para ir
  directo al menú.

### Añadido — La dieta la editas tú
- **El menú de partida es mío; el que usas es tuyo.** Cada comida tiene
  *Editar*: cambias los gramos de cada alimento, quitas lo que no comes,
  añades lo que sí, o quitas la comida entera del menú. Si no desayunas, no
  desayunas — y el resto del día carga con esas calorías solo.
- Se puede **añadir una comida que no estaba** en ese tipo de día (un
  post-entreno en un día de recortar, por ejemplo) y cae en su sitio del día,
  no al final.
- Las ediciones son **por tipo de día, no por fecha**: quitar el desayuno lo
  quita de todos los días de COMER, que es lo que significa cambiar la dieta.
  Saltárselo hoy es otra cosa y se hace apuntando el día. La pantalla lo dice.
- **Nada se borra.** Una edición es una capa encima del menú de partida, así
  que *Volver al original* y *Volver al menú de partida* siempre funcionan, y
  lo que has quitado aparece abajo con un botón para devolverlo.

### Cambiado — las calorías del día, con las cuentas a la vista
- Había dos cifras que no cuadraban: las **2.081 / 1.814 kcal** del dietista de
  2022 (un cuerpo que levantaba pesas y no corría) y las **2.800 / 2.350** que
  estimé yo (que no dejaban déficit). Ahora son **2.500 los días de COMER y
  2.100 los de RECORTAR**, y el porqué está escrito entero en
  `src/domain/nutricion/dias.js` para que se pueda discutir en vez de creerse:
  media semanal ~2.220 kcal, unas 400 por debajo del gasto, ~0,4 kg de grasa
  por semana sin tocar el rendimiento del 7K.
- La proteína es la misma los dos días (165 g) porque no se negocia: es lo
  único que protege el hombro mientras se pierde grasa.

### Arreglado
- **La caña descuadraba el día en silencio.** Declaraba 130 kcal y sus macros
  sumaban 48: el alcohol no es proteína, ni hidrato, ni grasa, pero sus
  calorías cuentan igual. Ahora se anotan como hidrato —lo que hace cualquier
  contador de macros— y hay una prueba que comprueba que las calorías de cada
  plato cuadran con sus macros.

### Datos
- Nuevos campos `comidasLog` (`{ fecha: [apunte] }`, donde cada apunte es
  `{comida, origen, id, gramos|ración}`), `cambiosMenu`
  (`{ fecha: { "cena:salmon": "merluza" } }`) y `menuEditado`
  (`{ tipoDía: { comidaId: ingredientes | null } }` — tu dieta editada, donde
  `null` es una comida que has quitado). **No suben la versión de
  esquema**: son campos nuevos y opcionales que por defecto son `{}`, no un
  cambio de forma de nada ya guardado, así que no hay migración que escribir.
  Entran en el guardado automático y en exportar/importar. `comidasLog` y
  `cambiosMenu` entran además en "vaciar este día"; `menuEditado` no, porque
  es tu dieta y no un registro del día.

### Añadido — Nutrición deja de ser una página muerta
- **Los dos programas nutricionales de 2022**, con sus menús completos por
  tipo de día, macros, equivalencias, protocolo de comida libre, trucos del
  día a día y el objetivo de pasos. Antes la pantalla eran 41 líneas estáticas
  que decían "proteína 150-170 g" y nada más.
- Están como **referencia, no como prescripción**, y la pantalla lo dice: los
  escribió un dietista para el cuerpo de 2022.
- Y lo relevante: **esos programas ya separaban día de entreno y día de
  descanso**, que es exactamente la regla de este bloque. La idea no es nueva.

### Cambiado — el resto de pestañas
- **Barra de navegación coherente.** Tres pestañas pintaban un cuadrado vacío
  y tres usaban ilustraciones de otra parte de la app — dos de ellas,
  Progreso y Cuello, eran literalmente el mismo dibujo de una columna
  vertebral. Ahora son seis iconos de trazo hechos para leerse a 21 px.
- **Coach deja de abrir con ceros en rojo.** El día 1 mostraba un `0%` enorme
  de adherencia global y cuatro barras de hábito a `0%`. Eso no mide nada: solo
  confirma que no has empezado. Por debajo de 3 días se enseña un guion y una
  línea que explica cuándo tendrá sentido el número.
- **Semana enseña qué toca comer cada día.** Es el dato que hace falta para
  planificar la compra, y estaba solo en HOY, un día cada vez.

### Cambiado — la pantalla de HOY, reordenada
- **El botón de empezar la sesión estaba en la posición 11.** Antes de llegar
  a él había logo, barra de progreso, una frase, tres contadores, el navegador
  de día, los puntos de la semana, la comida y tres hábitos: **dos pantallas de
  scroll** hasta lo único que hay que hacer. A las 16:00, decidiendo si te
  tumbas, eso juega en contra. Ahora la sesión va justo debajo de la fecha.
- **Arriba va el objetivo, no un reproche.** Donde había una frase que regañaba
  —"Hoy toca. No hay debate."— y tres contadores que en el día 1 marcaban
  4 / 0 / 0, ahora está lo que de verdad empuja: **7km @ 4:45/km, domingo 6 de
  diciembre, 76 días**. Lo primero que veías al abrir la app era que no habías
  hecho nada; ahora es por qué lo estás haciendo.
- La frase se queda, pero como línea discreta bajo la sesión en vez de ser el
  bloque tipográfico más grande de la pantalla.
- **Los hábitos bajan debajo de la sesión** y dejan de competir con ella.
- **Fuera los fondos de color de las tarjetas.** El propio sistema de diseño lo
  dice: *"el color de categoría va en bordes e iconos, nunca en el fondo de la
  tarjeta"*. Había cuatro tarjetas de colores pastel, y el resultado era que
  magia (10 min) pesaba visualmente igual que la sesión (35 min). Ahora todas
  son blancas con un filo de color a la izquierda.

### Arreglado
- **La app reventaba al pasar de día.** `bloques.jsx` usaba `claveDia` sin
  importarlo: *"claveDia is not defined"*, pantalla en blanco en cuanto tocabas
  la flecha de siguiente día. Se coló al reescribir el bloque de mover sesión.
- **Y lo que importa: ahora ese fallo no puede volver a desplegarse.** Un
  import que falta **no rompe el build** —webpack lo deja pasar y revienta en
  el navegador, en el momento en que el usuario toca ese componente— y los
  tests tampoco lo ven, porque no montan componentes. Se activa la regla
  `no-undef` en ESLint, que es lo único que lo detecta antes de subirlo.
- Verificado recorriendo los 14 primeros días del bloque en un navegador de
  verdad: cero errores.

---

## [Sin publicar — plan]

### Cambiado — el plan, revisado y aprobado el 21 de septiembre
- **La rampa baja de 2 semanas a 1.** Vuelve de un parón, no empieza de cero:
  dos semanas idénticas de correr/caminar no aportan carga y desmotivan justo
  cuando más falta hace engancharse. Sube algo el riesgo de lesión —la forma
  vuelve antes que los tendones— y se asume a propósito.
- **Aparece el puente que faltaba: S10, 6 km a 4:50-4:55.** El plan anterior
  pedía 7 km a un ritmo sostenido solo 3 km, y un 40% más largo que el mayor
  esfuerzo a ritmo. La semana que libera la rampa lo paga. La progresión queda
  3 → 4 → 5 km → test → 3 km a ritmo → 6 km → el día.
- **El taper se queda en una semana.** Dos, para un objetivo de 33 minutos,
  es desentrenar.

### Añadido — la comida y la estética, que no existían
- **La regla de comida, por día.** *Los días que corres fuerte, comes; los días
  que no, recortas.* Sale en HOY con las kcal y la proteína del día. No es
  fuerza de voluntad: la grasa alimenta el trote suave pero no 4:45/km, que
  tira de glucógeno — así que las sesiones que construyen el objetivo van con
  el depósito lleno y el déficit se concentra donde no hace falta.
- **Ancho de hombro** como medida, y **el ratio hombro ÷ cintura** como
  indicador de estética. Sube por los dos lados a la vez y no miente con
  recomposición, que es el caso: se puede perder grasa y ganar músculo con la
  báscula casi quieta. (El "hombro" que ya existía es el test de movilidad.)

### Arreglado — la rehabilitación del cuello se reiniciaba sola
- **El cuello deja de depender del número de semana del bloque.** Reiniciar el
  bloque reiniciaba la rehabilitación: tres meses después del accidente tocaba
  otra vez la fase aguda, y habría vuelto a pasar en diciembre con el Bloque 2.
  Ahora avanza por **días practicados de verdad** —1-14, 15-42, 43+— con ajuste
  manual por encima para lo que diga el fisio. Fallar una semana ya no adelanta
  de fase.
- La tirada larga del domingo salía como día de recorte: la regla miraba un
  índice que solo existía en la lista plana, no en los días del plan. Lo
  encontraron los tests nuevos.

### Cambiado
- **El registro pasa a ir por fecha real, no por "semana-día del bloque".**
  Antes la clave era `"1-3"` (semana 1, jueves). Eso tenía dos problemas
  graves: el 20 de septiembre no existía —solo existía "semana 1, día 3", así
  que un día fuera del bloque no tenía dónde vivir y no podía haber diario— y,
  peor, al empezar el Bloque 2 la numeración vuelve a 1 y `"1-3"` habría
  escrito **encima** del Bloque 1. Era pérdida de historial con fecha de
  caducidad: el 7 de diciembre.
- El formato de la clave lo decide ahora un único sitio (`claveDia` en el
  calendario), para que no vuelva a estar repartido por veinte ficheros.

### Arreglado
- **Mover una sesión mueve la sesión.** Hasta ahora era un post-it: se
  guardaba "movida al jueves" en el día de origen y nadie lo leía nunca. El
  jueves no se enteraba, la sesión no aparecía en ninguna parte — y era la
  única herramienta que había para reaccionar a un día fallado. Ahora el
  traslado es real: el día de origen se queda vacío y el de destino muestra la
  sesión, con su contenido y su botón de marcar.
- El traslado no deja amontonar dos sesiones en un mismo día ni encadenar
  traslados: juntar dos sesiones en un día es justo lo que hace que no se haga
  ninguna.

### Datos
- **Versión de esquema 3.** Todas las claves de día pasan a fecha ISO
  (`"2026-09-24"`), conservando los sufijos (`"2026-09-24-m"`). La bitácora
  semanal pasa al lunes de su semana, y los rangos en pausa se reindexan
  también.
- La migración saca la fecha de inicio del propio historial guardado siempre
  que puede, así que **una copia importada de la versión antigua cae en sus
  fechas de verdad** —su bloque empezaba el 31 de agosto— y no tres semanas
  desplazada.
- La migración **no importa la fecha de inicio del plan a propósito**: una
  migración es un documento histórico y tiene que dar siempre el mismo
  resultado, aunque mañana se mueva el bloque de fecha.

### Añadido
- **Guardado a prueba de cierre.** Hasta ahora el guardado esperaba medio
  segundo para agrupar cambios seguidos, y no había nada que guardase al
  cerrar: marcar algo y cerrar la app de inmediato —un gesto normal con el
  móvil en la mano— podía perder ese cambio. Ahora se guarda también cuando la
  app pasa a segundo plano y cuando se descarga la página. Coach → Ajustes
  muestra además **la hora del último guardado**, para no tener que fiarse.
- **Vaciar un día.** Marcar el día equivocado era fácil y no tenía arreglo: el
  deshacer general dura 6 segundos y va por acción suelta, así que un error
  detectado al día siguiente se quedaba para siempre. Ahora, desde HOY, se
  puede borrar de una vez todo lo registrado en ese día —marcas, pesos, ritmo
  y sensaciones— con confirmación que dice cuántos registros se van, y con
  deshacer. El botón solo aparece si hay algo que vaciar.
- El borrado se escribe como función pura fuera de los componentes
  (`lib/estado/limpiar-dia.js`) y con ocho tests propios: es lo más delicado
  que hace la app, porque borra datos del usuario. Uno de esos tests cubre el
  fallo que lo habría hecho peligroso — comparar claves por prefijo haría que
  vaciar la semana 1 se llevase por delante la 11.

---

## [1.2.0] — 2026-09-20

Copia de seguridad avisada, revisión semanal en tres preguntas, y los primeros
tests del dominio, que encontraron un fallo de merge en producción.

### Añadido
- **Aviso de copia de seguridad.** Coach → Ajustes avisa cuando hace 7 días o
  más de la última copia, o cuando no hay ninguna. Los datos viven solo en este
  navegador: hasta que haya cuenta y base de datos, la copia es lo único que
  separa "he perdido el móvil" de "he perdido el bloque".
- **Revisión semanal guiada.** La bitácora deja de ser un campo de texto libre
  y pasa a tres preguntas separadas: qué pasó, por qué, y qué ajusto. Al lado
  se muestran los datos reales de esa semana (running, fuerza, tenis, hábitos,
  ritmos y dolores registrados), para responder mirando lo que pasó y no lo que
  uno recuerda. Las tres preguntas salen de las dos entradas de bitácora que de
  verdad sirvieron: separaban exactamente eso.

### Arreglado
- **Recuperada la reformulación del bloque**, que el merge de la PR #10 dejó
  fuera: GitHub la mergeó con un head desactualizado. Producción tenía la
  versión parcheada — el lunes era tenis en las 11 semanas, pero de S6 a S9 la
  sesión de calidad seguía cayendo el martes, justo después del tenis. Lo
  detectaron los tests del dominio al ejecutarse por primera vez.

### Añadido (2)
- **Tests del dominio** (`npm test`, sin dependencias nuevas). Cubren las
  invariantes del bloque —11 semanas de lunes a domingo, ningún plan pisando un
  compromiso, el día después del tenis sin intensidad, la calidad tres días
  después, máximo un día de pierna— y la migración del esquema. No protegen
  código: protegen años de historial.
- El dominio pasa a usar imports relativos en vez del alias `@/`, así que es un
  módulo ES corriente que puede cargar cualquier herramienta y no solo el
  bundler de Next. Es lo que permite que los tests lo importen directamente.

### Datos
- **Versión de esquema 2.** `weeklyLog` pasa de `string` a
  `{ paso, porque, ajuste }`. La migración conserva el texto anterior entero en
  `paso`: no se reparte a ojo entre los tres campos, porque eso sería inventar
  lo que no se escribió. Probada contra seis formas de datos guardados,
  incluidas las que no llevaban versión.
- Se guarda la fecha de la última copia descargada (`ultimoBackup`).

---

## [1.1.0] — 2026-09-20

El Bloque 1 se reformula entero para arrancar el 21 de septiembre, con el tenis
de los lunes dentro desde el día uno. Desplegado en producción.

### Arreglado
- **Next.js actualizado a 15.5.25.** Vercel rechazaba el despliegue con
  `VULNERABLE_NEXTJS_VERSION` (CVE-2025-66478): la 15.4.6 está bloqueada en
  la plataforma. Se sube al último parche de la línea 15.x, sin salto de
  versión mayor.
- **Los lunes son tenis, en las 11 semanas.** El plan solo lo recogía en las
  semanas 3, 4 y 5: las semanas 1 y 2 se escribieron antes de que el tenis
  fuera un compromiso fijo, y a las semanas 6 a 9 nunca se les aplicó el
  ajuste, así que seguían poniendo sesión de Empuje el lunes por la tarde.

### Añadido
- **Compromisos fijos** (`src/domain/compromisos.js`), una figura nueva del
  dominio: algo que ocurre siempre el mismo día de la semana, sea cual sea el
  bloque. El tenis del lunes es el primero. Se escribe una vez y el calendario
  lo superpone sobre todas las semanas, de este bloque y de los que vengan.
- **Aviso de colisión**: si un plan programa una sesión encima de un compromiso
  fijo, el calendario lo detecta y lo saca por consola en desarrollo. Es
  exactamente el fallo que tenía el plan de origen, y ahora no puede pasar sin
  que se vea.
- La app se puede instalar en el móvil: manifiesto, iconos propios generados a
  partir del logo, y apertura a pantalla completa sin barra de navegador.
- `docs/MEJORAS.md`: mejoras propuestas, cada una con la pregunta concreta que
  responde. Si una mejora no tiene su pregunta, no entra en la lista.

### Cambiado
- **El bloque arranca el lunes 21 de septiembre de 2026** y termina el domingo
  6 de diciembre. Antes empezaba el 31 de agosto.
- **Las fechas dejan de estar escritas a mano.** El plan ya no contiene ni una
  sola fecha: define 11 semanas de 7 días y el calendario las ata a fechas
  reales a partir de `FECHA_INICIO`. Mover el bloque entero es cambiar una
  constante, en vez de reescribir 77 días y 11 rangos.
- Sesiones recolocadas para dejar el lunes libre:
  - S1: el Empuje + Tirón del lunes pasa al miércoles, que estaba en descanso.
  - S2: el Empuje del lunes pasa al viernes, que estaba en descanso.
  - S6-S9: el Empuje del lunes se funde en el día de Tirón del miércoles, que
    pasa a ser Tirón + Empuje. No había día libre donde moverlo.
  - S10-S11: el lunes era descanso de taper; ahora lo ocupa el tenis.

### Datos
- **El historial arranca vacío.** Se quitan los datos semilla que traía el
  sistema de las semanas ya vividas: sesiones marcadas, ritmos, sensaciones y
  la bitácora de las semanas 1 y 2. El bloque empieza de cero.
- El historial de bloques toma sus fechas del calendario, así que se mueve solo
  si se mueve `FECHA_INICIO`.

---

## [1.0.0] — 2026-09-20

Primera versión real. Se sustituye por completo la app anterior por el sistema
que ya se estaba usando a diario, y se deja montada la estructura sobre la que
se va a construir a partir de ahora.

### Añadido
- Capa de persistencia con adaptador intercambiable (`src/lib/storage/`). La app
  ya no sabe dónde se guardan sus datos, así que el día que haya cuenta y base
  de datos no hay que tocar ninguna pantalla.
- Versionado y migración del estado guardado (`esquema.js`). Desde hoy, cambiar
  la forma de los datos no puede perder lo ya registrado.
- `docs/ARQUITECTURA.md`, `docs/ROADMAP.md` y `docs/DECISIONES.md`: cómo está
  montada la app, hacia dónde va y por qué se decidió cada cosa.
- Este registro de cambios.

### Cambiado
- La app pasa a ser el sistema completo de entrenamiento, salud y habilidades
  (running, fuerza, cuello, movilidad, técnica, magia, guerrero, nutrición,
  coach y progreso), no solo un panel de gimnasio.
- El fichero único de 4.654 líneas se reparte en tres capas separadas: dominio
  (los datos del plan, sin React), diseño (los tokens) y features (la UI).
  Ninguna capa de abajo conoce a la de arriba.
- El plan del Bloque 1 (Base 7K, 31 ago – 15 nov 2026) vive aislado en
  `src/domain/plan/bloque-1-base-7k.js`, listo para dejar de ser código y
  pasar a ser dato en la Fase 3.
- Los estilos salen de `src/design/tokens.js` en lugar de 643 líneas de CSS
  suelto. Un solo sitio donde cambiar color, espaciado o tipografía.

### Eliminado
- El panel anterior: `page.tsx` de 4.553 líneas con 72 estados locales.
- El mesociclo genérico de 6 semanas (`mesocicloUtils.ts`), que no corresponde
  al plan que se sigue de verdad.
- Las páginas y ficheros de prueba que estaban publicados: `test-db`,
  `test-simple`, `api/test-db` y `test-modals.html`.
- El esquema SQL y los scripts de base de datos anteriores: sus tablas
  (cardio, neat, dieta) venían de otra app y no describen este plan. La base
  de datos se rehace en la Fase 2 a partir del modelo real.
- Dependencias que ya no se usan: Tailwind, Chart.js, lucide-react, dotenv y
  el cliente de Neon. Las gráficas son SVG propio; Neon vuelve en la Fase 2.

### Datos
- Se fija la **versión de esquema 1** como punto de partida. Todo lo guardado
  lleva a partir de ahora su `version`, y `migrar()` se aplica tanto al cargar
  como al importar un backup.
- La persistencia pasa de `window.storage` (que solo existía dentro de un
  artifact de Claude) a `localStorage` a través del adaptador. Los datos ya
  registrados se traen con **Exportar** en la app antigua e **Importar** en la
  nueva, desde Coach → Ajustes.
