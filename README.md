# Diario de entrenamiento

Aplicación web instalable (PWA) para registrar entrenamientos de **fuerza**, **escaleras** y **running**.

Cinco pestañas: **Inicio** (tablero con la semana, el entreno sugerido y registro rápido), **Entrenar** (registro y modo entreno), **Ejercicios** (por zonas del cuerpo, con rutinas listas), **Historial** y **Progreso** (gráficos, récords, metas y prueba de RM).

- Semana en curso con metas semanales y racha.
- Registro de fuerza con series, repeticiones y kilos, ejercicios por tiempo (caminata del granjero, plancha…) y temporizador de descanso.
- Modo entreno: se marca cada repetición y cada serie mientras se entrena, con descanso automático y duración calculada.
- Máquina escaladora con escalones totales y duración, o caminadora con inclinación y duración (con la distancia calcula el desnivel y los escalones equivalentes).
- Running con distancia, tiempo y ritmo calculado.
- Calorías, FC media y FC máxima opcionales en cada sesión (del reloj o de apps como Strava o Adidas Running), también al importar CSV.
- Fichas de ejercicios con mancuernas, step, TRX y máquinas de abductores y aductores, con dibujos de la posición inicial y final, pasos y errores comunes, y rutinas de brazos y hombros, piernas y glúteos, y tríceps por niveles.
- En cada ficha, un mapa del cuerpo (frente y espalda) con los músculos principales y los que ayudan.
- En cada ficha: «Ver movimiento» (el dibujo se mueve de la posición inicial a la final, solo mientras se ve), «Añadir tu video» (se guarda solo en el dispositivo, en IndexedDB, y no entra en la copia) y «Ver en YouTube» (abre la búsqueda del ejercicio).
- Historial con filtros, búsqueda, edición y borrado con deshacer.
- Prueba de RM por ejercicio (peso y repeticiones hasta el fallo técnico) con peso y repeticiones ideales según el objetivo: fortalecer y tonificar, fuerza o resistencia.
- Progreso de 12 semanas, récords personales y evolución de cada ejercicio (1RM estimado).
- Importación del CSV de Strava (`activities.csv`) y de Garmin Connect.
- Conexión con Strava de solo lectura (en Progreso): actividades con fecha, tipo, duración, distancia, ritmo, desnivel, frecuencia cardiaca y calorías; totales por semana y por mes; «Actualizar» sin repetir actividades; sugerencias para metas y rutinas calculadas por la app, sin IA; «Desconectar» borra todo lo traído. Va aparte de las sesiones: se guarda en su propia clave, como mucho 7 días, y no entra en la copia de seguridad. El Client Secret vive solo en el Worker de Cloudflare (`strava-worker/`).
- Funciona sin conexión. Los datos se guardan solo en el dispositivo; la copia de seguridad (JSON) sirve para pasarlos a otro.

## Instalarla

- **iPhone:** abre la dirección en Safari, toca Compartir y luego «Añadir a pantalla de inicio».
- **Android / Chrome / Edge:** pulsa «Instalar» en el aviso de la app o en el menú del navegador.

## Publicar cambios

Son archivos estáticos (`index.html`, `privacidad.html`, `sw.js`, `manifest.webmanifest`, `icons/`, `strava/`). Al cambiar algo, sube el número de `V` en `sw.js` para que los dispositivos instalados reciban la versión nueva.

Al estrenar una versión, la app guarda antes una copia exacta de los datos del dispositivo (`diario-entreno-copia-previa`). Si falla al abrir, deja los datos como estaban, y en Historial › Copia de seguridad se puede volver a esa copia. Cambia `BUILD` (al principio del script de `index.html`) junto con `V` en `sw.js`.

Los botones y logotipos de `strava/` son los oficiales de Strava, sin modificar.
