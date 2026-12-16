# Historias de Usuario — Versión 2

Especificación de requisitos funcionales y de calidad de **Huertos.ec (Versión 2)** alineada a los estándares **ISO 25010** e **ISO 25019**.

- **Sección 1:** Historias funcionales base de Versión 1 enriquecidas con criterios de calidad.
- **Sección 2:** Historias funcionales nuevas e incorporadas en la versión 2.
- **Sección 3:** Historias de Usuario de Calidad transversales.
- **Sección 4:** Backlog fuera de alcance de Versión 2.

---

## 1. HISTORIAS DE USUARIO FUNCIONALES BASE (ACTUALIZADAS V2)

### HU-001: Registro e inicio de sesión del jugador

<table class="hu-table">
  <tbody>
    <tr>
      <td class="hu-col-nro">
        <p><strong>Nro:</strong> HU-001</p>
      </td>
      <td class="hu-col-titulo">
        <p><strong>Título: Registro e inicio de sesión del jugador</strong></p>
      </td>
      <td class="hu-col-meta">
        <p><strong>Prioridad:</strong> Alta</p>
        <p><strong>Estimación:</strong> 10 horas</p>
      </td>
    </tr>
    <tr>
      <td colspan="3">
        <p><strong>Historia de usuario:</strong></p>
        <p><strong>Como </strong>jugador <strong>quiero </strong>crear una cuenta con mis datos personales e iniciar sesión en el sistema, <strong>para </strong>entrar al juego empezando como Novato y acceder a los huertos comunitarios.</p>
      </td>
    </tr>
    <tr>
      <td colspan="3">
        <p><strong>Sabré que he terminado cuando se cumplan todos los criterios de aceptación a continuación:</strong></p>
        <ul>
          <li><strong>Registro correcto de un nuevo jugador: Dada </strong>una persona sin cuenta que llena el formulario con su nombre, apellido, nombre de usuario, fecha de nacimiento, género, una contraseña de mínimo 8 caracteres y marca los tres consentimientos obligatorios (términos y condiciones de uso, uso de datos personales y reglas de participación en el foro), <strong>cuando </strong>presiona el botón de registrarse <strong>entonces </strong>el sistema guarda el nuevo usuario con 0 puntos y rango Novato, registra sus aceptaciones, protege su contraseña y lo lleva a la pantalla de inicio de sesión. [ESCENARIO IDEAL]</li>
          <li><strong>Registro sin consentimientos obligatorios: Dada </strong>una persona que intenta registrarse sin aceptar los términos y condiciones de uso, el uso de datos personales o las reglas de participación en el foro, <strong>cuando </strong>presiona el botón de registrarse <strong>entonces </strong>el sistema bloquea la creación de la cuenta y señala claramente los consentimientos pendientes. [ESCENARIO EXCEPCIONAL O PROBLEMÁTICO]</li>
          <li><strong>Inicio de sesión correcto: Dada </strong>una cuenta de jugador ya registrada, <strong>cuando </strong>el usuario escribe su nombre de usuario y contraseña correctos y presiona iniciar sesión <strong>entonces </strong>el sistema inicia su sesión y lo lleva a la pantalla de selección de gremio (o directo al huerto si ya pertenece a uno). [ESCENARIO IDEAL]</li>
          <li><strong>Contraseña muy corta o nombre de usuario repetido: Dada </strong>una contraseña de menos de 8 caracteres o un nombre de usuario que ya está ocupado por otra persona, <strong>cuando </strong>el usuario intenta registrarse <strong>entonces </strong>el sistema no crea la cuenta y muestra un mensaje claro indicando qué dato debe corregir. [ESCENARIO EXCEPCIONAL O PROBLEMÁTICO]</li>
          <li><strong>Datos incorrectos al iniciar sesión: Dada </strong>una contraseña equivocada o un usuario que no existe, <strong>cuando </strong>el jugador intenta iniciar sesión <strong>entonces </strong>el sistema rechaza el ingreso con HTTP 401 y muestra el mensaje unificado <code>"Usuario o contraseña incorrectos."</code> sin revelar si el usuario existe o no. [ESCENARIO EXCEPCIONAL O PROBLEMÁTICO]</li>
          <li><strong>Protección de credenciales y sesiones persistentes:</strong> Las contraseñas se almacenan únicamente con hash criptográfico <code>bcrypt</code> (costo ≥ 12) y la sesión se persiste en PostgreSQL mediante cookies firmadas con <code>HttpOnly</code>, <code>SameSite=Lax</code> y <code>Secure</code> en producción. [CALIDAD - ISO 25010: Seguridad / Confidencialidad]</li>
          <li><strong>Mensajes completos sin pérdida de datos:</strong> Ante cualquier error de validación en el formulario de registro o login, el sistema indica con claridad el campo y la regla incumplida sin borrar los demás valores ya escritos. [CALIDAD - ISO 25010: Capacidad de interacción / Protección frente a errores]</li>
        </ul>
      </td>
    </tr>
    <tr>
      <td colspan="3">
        <p><strong>Tareas de implementación:</strong></p>
        <ul>
          <li>Diseñar las pantallas de Inicio de sesión y Registro en React (2 horas).</li>
          <li>Codificar el registro y el inicio de sesión en el servidor con sesiones persistentes en PostgreSQL y respuesta unificada en login fallido (3 horas).</li>
          <li>Incluir validaciones para exigir todos los campos, usuario único y contraseña de al menos 8 caracteres (2 horas).</li>
          <li>Probar el registro y el login con datos válidos e inválidos y verificar ausencia de enumeración de usuarios (2 horas).</li>
          <li>Depurar el código y corregir detalles visuales del formulario (1 hora).</li>
        </ul>
      </td>
    </tr>
  </tbody>
</table>

> **Nota (alcance V2 — recuperación de contraseña):** En esta versión todavía no se encuentra disponible la funcionalidad de recuperación de contraseña, ya que implementarla de forma segura requiere configurar un servicio de correo electrónico y un servidor SMTP, además de los flujos adicionales de emisión de tokens temporales de un solo uso, verificación por correo y restablecimiento seguro de credenciales (se contempla para una versión futura).

### HU-002: Creación y ubicación real del gremio

<table class="hu-table">
  <tbody>
    <tr>
      <td class="hu-col-nro">
        <p><strong>Nro:</strong> HU-002</p>
      </td>
      <td class="hu-col-titulo">
        <p><strong>Título: Creación y ubicación real del gremio</strong></p>
      </td>
      <td class="hu-col-meta">
        <p><strong>Prioridad:</strong> Alta</p>
        <p><strong>Estimación:</strong> 12 horas</p>
      </td>
    </tr>
    <tr>
      <td colspan="3">
        <p><strong>Historia de usuario:</strong></p>
        <p><strong>Como </strong>jugador que quiere fundar una comunidad <strong>quiero </strong>crear un gremio poniendo su nombre, descripción, tamaño en metros cuadrados, tipo de suelo, tipo de riego y su ubicación real en el mapa, <strong>para </strong>registrar el huerto de mi comunidad, quedar como Fundador y obtener un código para invitar a mis compañeros.</p>
      </td>
    </tr>
    <tr>
      <td colspan="3">
        <p><strong>Sabré que he terminado cuando se cumplan todos los criterios de aceptación a continuación:</strong></p>
        <ul>
          <li><strong>Creación correcta del gremio marcando su ubicación en el mapa: Dada </strong>una sesión iniciada en la pantalla de crear gremio donde el usuario llena el nombre, la descripción (máximo 120 caracteres), el área en m², el tipo de suelo, el tipo de riego y marca un punto en el mapa, <strong>cuando </strong>confirma la creación del gremio <strong>entonces </strong>el sistema guarda el gremio con su huerto y coordenadas reales, le asigna un código único de 6 dígitos, registra al usuario como Fundador y abre la pantalla del juego. [ESCENARIO IDEAL]</li>
          <li><strong>Datos incompletos o sin ubicación seleccionada en el mapa: Dada </strong>un formulario donde falta elegir el punto en el mapa, el área es menor o igual a cero, o la descripción pasa de 120 caracteres, <strong>cuando </strong>el usuario intenta crear el gremio <strong>entonces </strong>el sistema detiene el guardado y muestra un aviso indicando qué campo falta llenar o corregir. [ESCENARIO EXCEPCIONAL O PROBLEMÁTICO]</li>
          <li><strong>Validación íntegra cliente-servidor:</strong> El servidor valida que las coordenadas estén dentro de rangos válidos (latitud -90 a 90, longitud -180 a 180), que el área sea positiva y que el usuario no pertenezca ya a otro gremio (HTTP 409), devolviendo mensajes específicos por campo. [CALIDAD - ISO 25010: Capacidad de interacción / Protección frente a errores]</li>
          <li><strong>Tiempo de respuesta controlado y tolerancia en geocodificación:</strong> La creación del gremio responde en ≤ 1,5 s (p95) y, si falla el servicio externo de geocodificación inversa o elevación, guarda igualmente el gremio con las coordenadas sin bloquear al usuario. [CALIDAD - ISO 25010: Eficiencia de desempeño / Comportamiento temporal]</li>
        </ul>
      </td>
    </tr>
    <tr>
      <td colspan="3">
        <p><strong>Tareas de implementación:</strong></p>
        <ul>
          <li>Diseñar la pantalla de Crear Gremio e integrar el mapa interactivo para elegir la ubicación (3 horas).</li>
          <li>Codificar en el servidor el guardado del gremio, su huerto inicial y la asignación del rol de Fundador (4 horas).</li>
          <li>Incluir validaciones de campos obligatorios, área mayor a cero, coordenadas válidas y límite de 120 caracteres en la descripción (2 horas).</li>
          <li>Probar la creación de gremios eligiendo distintas ubicaciones del Ecuador en el mapa (2 horas).</li>
          <li>Depurar el código y la carga de los íconos del mapa (1 hora).</li>
        </ul>
      </td>
    </tr>
  </tbody>
</table>

### HU-003: Unirse a un gremio mediante código o código QR

<table class="hu-table">
  <tbody>
    <tr>
      <td class="hu-col-nro">
        <p><strong>Nro:</strong> HU-003</p>
      </td>
      <td class="hu-col-titulo">
        <p><strong>Título: Unirse a un gremio mediante código o código QR</strong></p>
      </td>
      <td class="hu-col-meta">
        <p><strong>Prioridad:</strong> Alta</p>
        <p><strong>Estimación:</strong> 8 horas</p>
      </td>
    </tr>
    <tr>
      <td colspan="3">
        <p><strong>Historia de usuario:</strong></p>
        <p><strong>Como </strong>jugador <strong>quiero </strong>unirme a un gremio ya creado escribiendo su código de 6 dígitos o escaneando su código QR, <strong>para </strong>entrar a la comunidad de mi barrio o grupo y participar en su huerto.</p>
      </td>
    </tr>
    <tr>
      <td colspan="3">
        <p><strong>Sabré que he terminado cuando se cumplan todos los criterios de aceptación a continuación:</strong></p>
        <ul>
          <li><strong>Ingreso correcto a un gremio con código válido: Dada </strong>una comunidad que ya existe y tiene un código de 6 dígitos vigente, <strong>cuando </strong>el jugador escribe ese código en la ventana 'Unirse a un gremio' o escanea el código QR <strong>entonces </strong>el sistema agrega al jugador como miembro del gremio y lo lleva directamente al huerto de esa comunidad. [ESCENARIO IDEAL]</li>
          <li><strong>Código de gremio inexistente, expirado o mal escrito: Dada </strong>una entrada con un código que no existe, expiró o no tiene 6 números, <strong>cuando </strong>el jugador intenta unirse al gremio <strong>entonces </strong>el sistema no lo une y muestra un mensaje informando el motivo exacto. [ESCENARIO EXCEPCIONAL O PROBLEMÁTICO]</li>
          <li><strong>Integridad transaccional de invitaciones:</strong> La validación del código, su fecha de expiración (7 días) y el alta en <code>miembro_gremio</code> se ejecutan en una transacción atómica en PostgreSQL, impidiendo duplicidad de membresía y uso de códigos vencidos. [CALIDAD - ISO 25010: Seguridad / Integridad]</li>
          <li><strong>Prevención de envíos incompletos:</strong> El botón «Unirme» permanece deshabilitado mientras el código no contenga exactamente 6 dígitos numéricos y el mensaje de error diferencia entre formato inválido e invitación inexistente o expirada. [CALIDAD - ISO 25010: Capacidad de interacción / Operabilidad]</li>
        </ul>
      </td>
    </tr>
    <tr>
      <td colspan="3">
        <p><strong>Tareas de implementación:</strong></p>
        <ul>
          <li>Diseñar las ventanas para unirse con código y para compartir el código QR de invitación (2 horas).</li>
          <li>Codificar las rutas del servidor para validar el código de 6 dígitos y agregar al usuario al gremio (3 horas).</li>
          <li>Incluir validaciones de formato del código y evitar que un usuario se duplique en el mismo gremio (1 hora).</li>
          <li>Probar la unión con códigos válidos, expirados e inexistentes (1 hora).</li>
          <li>Depurar el cambio de pantalla al entrar al gremio (1 hora).</li>
        </ul>
      </td>
    </tr>
  </tbody>
</table>

### HU-004: Consulta y filtrado del catálogo de plantas ecuatorianas

<table class="hu-table">
  <tbody>
    <tr>
      <td class="hu-col-nro">
        <p><strong>Nro:</strong> HU-004</p>
      </td>
      <td class="hu-col-titulo">
        <p><strong>Título: Consulta y filtrado del catálogo de plantas ecuatorianas</strong></p>
      </td>
      <td class="hu-col-meta">
        <p><strong>Prioridad:</strong> Media</p>
        <p><strong>Estimación:</strong> 8 horas</p>
      </td>
    </tr>
    <tr>
      <td colspan="3">
        <p><strong>Historia de usuario:</strong></p>
        <p><strong>Como </strong>jugador <strong>quiero </strong>buscar y filtrar el catálogo de plantas ecuatorianas por región, tipo, altura o nombre y ver su información de cuidado y uso medicinal, <strong>para </strong>saber qué suelo, clima, riego, abono y propiedades tiene cada planta antes de sembrarla.</p>
      </td>
    </tr>
    <tr>
      <td colspan="3">
        <p><strong>Sabré que he terminado cuando se cumplan todos los criterios de aceptación a continuación:</strong></p>
        <ul>
          <li><strong>Filtro de plantas y apertura de su ventana de información: Dada </strong>la pantalla del catálogo con plantas medicinales ecuatorianas, <strong>cuando </strong>el jugador filtra por región, tipo o altura, escribe el nombre de una planta y hace clic sobre ella <strong>entonces </strong>el sistema muestra solo las plantas que coinciden y abre una ventana con su nombre científico, región, altitud, fases, cuidados y usos medicinales. [ESCENARIO IDEAL]</li>
          <li><strong>Búsqueda de una planta que no está en el catálogo: Dada </strong>una palabra escrita en el buscador que no coincide con ninguna planta registrada, <strong>cuando </strong>el jugador realiza la búsqueda <strong>entonces </strong>la pantalla muestra un mensaje indicando que no se encontraron plantas con esos filtros y permite limpiarlos fácilmente. [ESCENARIO EXCEPCIONAL O PROBLEMÁTICO]</li>
          <li><strong>Respuesta ágil en consulta y filtrado:</strong> El endpoint <code>GET /api/plantas</code> responde en ≤ 1,5 s (p95) y la aplicación de cualquier combinación de filtros en el navegador actualiza las tarjetas en ≤ 300 ms. [CALIDAD - ISO 25010: Eficiencia de desempeño / Comportamiento temporal]</li>
          <li><strong>Reconocibilidad de la ficha botánica:</strong> Cada tarjeta y modal identifica de forma inmediata la región, el rango de altitud (m s. n. m.) y las pestañas <code>Fases</code>, <code>Cuidados</code> y <code>Uso medicinal</code>, con imágenes optimizadas (<code>loading="lazy"</code>) y texto alternativo accesible. [CALIDAD - ISO 25010: Capacidad de interacción / Reconocibilidad de la adecuación]</li>
        </ul>
      </td>
    </tr>
    <tr>
      <td colspan="3">
        <p><strong>Tareas de implementación:</strong></p>
        <ul>
          <li>Diseñar la pantalla del Catálogo de plantas, las tarjetas y la ventana de detalle de cada planta (2 horas).</li>
          <li>Codificar la consulta de plantas en el servidor y cargar los datos de plantas del Ecuador en la base de datos (3 horas).</li>
          <li>Incluir los filtros por nombre, tipo de cultivo, región y altura (1 hora).</li>
          <li>Probar los filtros y la visualización de datos de cada planta (1 hora).</li>
          <li>Depurar la carga de imágenes e íconos de las plantas (1 hora).</li>
        </ul>
      </td>
    </tr>
  </tbody>
</table>

### HU-005: Siembra y visualización del crecimiento de plantas en el huerto

<table class="hu-table">
  <tbody>
    <tr>
      <td class="hu-col-nro">
        <p><strong>Nro:</strong> HU-005</p>
      </td>
      <td class="hu-col-titulo">
        <p><strong>Título: Siembra y visualización del crecimiento de plantas en el huerto</strong></p>
      </td>
      <td class="hu-col-meta">
        <p><strong>Prioridad:</strong> Alta</p>
        <p><strong>Estimación:</strong> 12 horas</p>
      </td>
    </tr>
    <tr>
      <td colspan="3">
        <p><strong>Historia de usuario:</strong></p>
        <p><strong>Como </strong>jugador miembro de un gremio <strong>quiero </strong>elegir una planta y sembrarla en un espacio del huerto virtual para ver cómo va creciendo con los días, <strong>para </strong>llevar el control de lo que tenemos sembrado en el huerto de nuestro gremio.</p>
      </td>
    </tr>
    <tr>
      <td colspan="3">
        <p><strong>Sabré que he terminado cuando se cumplan todos los criterios de aceptación a continuación:</strong></p>
        <ul>
          <li><strong>Sembrar una planta en una posición del huerto: Dada </strong>la pantalla del huerto abierta con una parcela preparada y el selector de plantas activo, <strong>cuando </strong>el jugador escoge una planta, ingresa una cantidad válida dentro de la capacidad de la parcela, elige la parte a cosechar y confirma el ritual <strong>entonces </strong>el sistema dibuja la planta recién sembrada en esa parcela, guarda el cultivo y suma los puntos correspondientes. [ESCENARIO IDEAL]</li>
          <li><strong>Cambio de imagen de la planta según sus días de crecimiento: Dada </strong>una o más plantas ya sembradas en el huerto en diferentes fechas, <strong>cuando </strong>el jugador abre la pantalla del huerto <strong>entonces </strong>cada planta se muestra con el dibujo que corresponde a su etapa actual (fases 1 a 4 en parcela y fase 5 al cosechar). [ESCENARIO IDEAL]</li>
          <li><strong>Reflejo visual del tipo de huerto y tipo de cerca: Dada </strong>la configuración física registrada para el huerto del gremio (tipo de huerto y tipo de cerca), <strong>cuando </strong>se renderiza el huerto virtual <strong>entonces </strong>la escena refleja visualmente el tipo de huerto, el tipo de cerca y las plantas sembradas en sus parcelas. [ESCENARIO IDEAL]</li>
          <li><strong>Intento de sembrar sin preparación o cantidad fuera de rango: Dada </strong>una parcela sin preparar o una cantidad que excede el máximo permitido, <strong>cuando </strong>se intenta guardar la siembra <strong>entonces </strong>el sistema impide el registro y muestra un aviso claro explicando el requisito faltante. [ESCENARIO EXCEPCIONAL O PROBLEMÁTICO]</li>
          <li><strong>Exactitud de fases y capacidad:</strong> El cálculo de la fase visual según <code>ciclo_cultivo</code> y el límite máximo de plantas por área de parcela coincide al 100 % entre frontend y backend, verificado mediante pruebas automatizadas en <code>node:test</code>. [CALIDAD - ISO 25010: Adecuación funcional / Corrección funcional]</li>
          <li><strong>Idempotencia y control de pertenencia:</strong> La operación exige sesión activa y pertenencia al gremio (HTTP 403 para externos) y usa clave de idempotencia (<code>claveSolicitud</code>) para evitar cultivos o recompensas duplicadas ante doble clic o reintentos de red. [CALIDAD - ISO 25010: Seguridad / Integridad]</li>
        </ul>
      </td>
    </tr>
    <tr>
      <td colspan="3">
        <p><strong>Tareas de implementación:</strong></p>
        <ul>
          <li>Diseñar el terreno interactivo del huerto y las ventanas para elegir planta y cantidad (3 horas).</li>
          <li>Codificar las rutas para obtener los cultivos del huerto y guardar nuevas siembras con su posición e idempotencia (4 horas).</li>
          <li>Incluir validaciones de preparación de parcela, capacidad máxima y cálculo de etapa de crecimiento (2 horas).</li>
          <li>Probar la siembra en las parcelas del huerto verificando que aparezca el cultivo y los puntos en pantalla (2 horas).</li>
          <li>Depurar el cierre de la ventana de selección y la actualización del huerto (1 hora).</li>
        </ul>
      </td>
    </tr>
  </tbody>
</table>

### HU-006: Consulta del clima actual y la fase lunar en el huerto

<table class="hu-table">
  <tbody>
    <tr>
      <td class="hu-col-nro">
        <p><strong>Nro:</strong> HU-006</p>
      </td>
      <td class="hu-col-titulo">
        <p><strong>Título: Consulta del clima actual y la fase lunar en el huerto</strong></p>
      </td>
      <td class="hu-col-meta">
        <p><strong>Prioridad:</strong> Media</p>
        <p><strong>Estimación:</strong> 8 horas</p>
      </td>
    </tr>
    <tr>
      <td colspan="3">
        <p><strong>Historia de usuario:</strong></p>
        <p><strong>Como </strong>jugador <strong>quiero </strong>ver en la pantalla del huerto el clima actual de la ubicación de mi gremio y la fase de la luna del día, <strong>para </strong>saber si las condiciones del día son buenas para regar, sembrar o cosechar.</p>
      </td>
    </tr>
    <tr>
      <td colspan="3">
        <p><strong>Sabré que he terminado cuando se cumplan todos los criterios de aceptación a continuación:</strong></p>
        <ul>
          <li><strong>Mostrar el clima real y la fase lunar del día: Dada </strong>la ubicación en el mapa que tiene configurada el huerto del gremio, <strong>cuando </strong>el jugador entra a la pantalla del juego <strong>entonces </strong>el sistema muestra la temperatura y el estado del clima actual junto con la fase lunar del día (Luna Nueva, Creciente, Llena o Menguante) y un consejo de cultivo. [ESCENARIO IDEAL]</li>
          <li><strong>Fallo de internet al consultar el servicio del clima: Dada </strong>una caída temporal del servicio externo Open-Meteo o falta de conexión, <strong>cuando </strong>se abre la pantalla del huerto <strong>entonces </strong>el sistema muestra valores de respaldo sin trabarse y calcula localmente la fase de la luna. [ESCENARIO EXCEPCIONAL O PROBLEMÁTICO]</li>
          <li><strong>Tolerancia a fallos con timeout y caché:</strong> Las peticiones a Open-Meteo tienen timeout máximo de 5 s y caché en servidor de 5 minutos para no degradar el tiempo de carga del huerto ni inventar condiciones soleadas cuando el servicio falla. [CALIDAD - ISO 25010: Fiabilidad / Tolerancia a fallos]</li>
          <li><strong>Claridad de indicadores en escritorio y móvil:</strong> Los paneles de clima y luna presentan temperatura, humedad, probabilidad de lluvia, iluminación lunar y consejo de cultivo legibles sin desbordamiento en pantallas de escritorio, tableta y celular. [CALIDAD - ISO 25010: Capacidad de interacción / Reconocibilidad de la adecuación]</li>
        </ul>
      </td>
    </tr>
    <tr>
      <td colspan="3">
        <p><strong>Tareas de implementación:</strong></p>
        <ul>
          <li>Diseñar los cuadros informativos de clima y fase lunar dentro de la pantalla del huerto (2 horas).</li>
          <li>Codificar la consulta del clima según las coordenadas del huerto y el cálculo de la fase lunar según la fecha (3 horas).</li>
          <li>Incluir datos de respaldo y control de timeout en caso de fallo de Open-Meteo (1 hora).</li>
          <li>Probar que el clima y la fase lunar se muestren correctamente con huertos de distintas ciudades (1 hora).</li>
          <li>Depurar la visualización de íconos del clima y de la luna en escritorio y móvil (1 hora).</li>
        </ul>
      </td>
    </tr>
  </tbody>
</table>

### HU-007: Completar recordatorios, cosechar plantas y subir de rango con puntos

<table class="hu-table">
  <tbody>
    <tr>
      <td class="hu-col-nro">
        <p><strong>Nro:</strong> HU-007</p>
      </td>
      <td class="hu-col-titulo">
        <p><strong>Título: Completar recordatorios, cosechar plantas, sumar puntos y subir de rango</strong></p>
      </td>
      <td class="hu-col-meta">
        <p><strong>Prioridad:</strong> Alta</p>
        <p><strong>Estimación:</strong> 12 horas</p>
      </td>
    </tr>
    <tr>
      <td colspan="3">
        <p><strong>Historia de usuario:</strong></p>
        <p><strong>Como </strong>jugador <strong>quiero </strong>marcar como completados mis recordatorios de cuidado (como regar, abonar o deshierbar) y cosechar las plantas listas, <strong>para </strong>ganar puntos para mí y para mi gremio y ascender de rango automáticamente.</p>
      </td>
    </tr>
    <tr>
      <td colspan="3">
        <p><strong>Sabré que he terminado cuando se cumplan todos los criterios de aceptación a continuación:</strong></p>
        <ul>
          <li><strong>Suma de puntos al completar tareas o cosechar: Dada </strong>una tarea pendiente en la lista de recordatorios (preparación, siembra, cuidados de crecimiento, baño de las plantas, cosecha, limpieza, secado o empaquetado acorde al calendario lunar y conocimientos ancestrales) o una planta lista para cosechar, <strong>cuando </strong>el jugador completa el recordatorio o cosecha la planta <strong>entonces </strong>el sistema le suma los puntos ganados y actualiza el puntaje acumulado del gremio. [ESCENARIO IDEAL]</li>
          <li><strong>Ascenso automático de rango en tiempo real (V2): Dada </strong>una acreditación de puntos que hace que el jugador cruce un umbral de rango (Novato: 0–50, Aprendiz: 51–120, Oficial: 121–250, Maestro: &gt; 250), <strong>cuando </strong>se guarda la actividad completada <strong>entonces </strong>el sistema actualiza automáticamente el rango del jugador en la base de datos y lo refleja de inmediato en su perfil, en la placa del juego y en la tabla de miembros del gremio (corrigiendo la lectura de <code>rolGremio</code>). [ESCENARIO IDEAL]</li>
          <li><strong>Evitar puntos dobles si se intenta cosechar o completar dos veces lo mismo: Dada </strong>una planta que ya fue cosechada o un recordatorio que ya estaba completado, <strong>cuando </strong>el jugador intenta repetir la misma acción <strong>entonces </strong>el sistema no vuelve a sumar puntos ni permite completar dos veces la misma tarea. [ESCENARIO EXCEPCIONAL O PROBLEMÁTICO]</li>
          <li><strong>Integridad transaccional bajo concurrencia:</strong> La acreditación de puntos, la sincronización del gremio y el recalculo de rango se ejecutan dentro de transacciones atómicas y triggers inmutables en PostgreSQL, verificados con pruebas automatizadas que descartan duplicación de recompensas. [CALIDAD - ISO 25010: Seguridad / Integridad]</li>
        </ul>
      </td>
    </tr>
    <tr>
      <td colspan="3">
        <p><strong>Tareas de implementación:</strong></p>
        <ul>
          <li>Diseñar la lista de recordatorios con filtros y el botón de cosechar en el huerto (3 horas).</li>
          <li>Codificar las rutas para completar recordatorios, cosechar cultivos, sumar puntos y recalcular el rango automáticamente (4 horas).</li>
          <li>Corregir la visualización del rango real en la tabla de miembros de <code>Gremio.jsx</code> y validar bloqueos contra cobros dobles (2 horas).</li>
          <li>Probar la entrega de puntos, el ascenso de rango en los umbrales y el bloqueo de tareas repetidas (2 horas).</li>
          <li>Depurar la actualización inmediata de puntos y medalla en pantalla (1 hora).</li>
        </ul>
      </td>
    </tr>
  </tbody>
</table>

### HU-008: Ver perfil del jugador y editar descripción de habilidades

<table class="hu-table">
  <tbody>
    <tr>
      <td class="hu-col-nro">
        <p><strong>Nro:</strong> HU-008</p>
      </td>
      <td class="hu-col-titulo">
        <p><strong>Título: Ver perfil del jugador y editar descripción de habilidades</strong></p>
      </td>
      <td class="hu-col-meta">
        <p><strong>Prioridad:</strong> Media</p>
        <p><strong>Estimación:</strong> 6 horas</p>
      </td>
    </tr>
    <tr>
      <td colspan="3">
        <p><strong>Historia de usuario:</strong></p>
        <p><strong>Como </strong>jugador <strong>quiero </strong>abrir mi perfil para ver mi rango, mis puntos y escribir mis habilidades o conocimientos de agricultura, <strong>para </strong>que los demás miembros de mi gremio conozcan en qué tareas puedo ayudar mejor.</p>
      </td>
    </tr>
    <tr>
      <td colspan="3">
        <p><strong>Sabré que he terminado cuando se cumplan todos los criterios de aceptación a continuación:</strong></p>
        <ul>
          <li><strong>Guardar descripción de habilidades en el perfil: Dada </strong>la ventana de perfil abierta por el jugador que inició sesión, <strong>cuando </strong>escribe o modifica su descripción de habilidades y presiona guardar <strong>entonces </strong>el sistema guarda el texto en la base de datos y lo muestra actualizado junto con sus puntos y su medalla actual. [ESCENARIO IDEAL]</li>
          <li><strong>Texto demasiado largo o error al guardar: Dada </strong>una descripción que supera el límite permitido o un fallo de conexión al guardar, <strong>cuando </strong>el jugador intenta guardar los cambios <strong>entonces </strong>el sistema avisa del problema con un mensaje en pantalla sin borrar lo que el usuario había escrito. [ESCENARIO EXCEPCIONAL O PROBLEMÁTICO]</li>
          <li><strong>Aislamiento de datos del perfil:</strong> Las rutas <code>GET /api/perfil/:id</code> y <code>PUT /api/perfil/:id/descripcion</code> comprueban en servidor que el identificador pertenezca al usuario autenticado en sesión y rechazan cualquier intento sobre otro usuario con HTTP 403. [CALIDAD - ISO 25010: Seguridad / Confidencialidad e Integridad]</li>
          <li><strong>Guía de límite de caracteres:</strong> El campo editable muestra un contador visible en tiempo real y conserva el borrador del usuario si ocurre un fallo temporal de red. [CALIDAD - ISO 25010: Capacidad de interacción / Protección frente a errores]</li>
        </ul>
      </td>
    </tr>
    <tr>
      <td colspan="3">
        <p><strong>Tareas de implementación:</strong></p>
        <ul>
          <li>Diseñar la ventana de Perfil del jugador mostrando su medalla, puntos y cuadro de texto editable con contador (2 horas).</li>
          <li>Codificar las rutas para consultar los datos del perfil y actualizar la descripción del usuario (2 horas).</li>
          <li>Incluir validaciones de propiedad de sesión (HTTP 403) y límite de longitud (1 hora).</li>
          <li>Probar el guardado de la descripción, el bloqueo a perfiles ajenos y la visualización de puntos reales (1 hora).</li>
        </ul>
      </td>
    </tr>
  </tbody>
</table>

### HU-009: Ver miembros en línea y consultar el ranking de gremios

<table class="hu-table">
  <tbody>
    <tr>
      <td class="hu-col-nro">
        <p><strong>Nro:</strong> HU-009</p>
      </td>
      <td class="hu-col-titulo">
        <p><strong>Título: Ver miembros en línea y consultar el ranking de gremios</strong></p>
      </td>
      <td class="hu-col-meta">
        <p><strong>Prioridad:</strong> Alta</p>
        <p><strong>Estimación:</strong> 10 horas</p>
      </td>
    </tr>
    <tr>
      <td colspan="3">
        <p><strong>Historia de usuario:</strong></p>
        <p><strong>Como </strong>jugador miembro de un gremio <strong>quiero </strong>ver quiénes están en línea en mi gremio en este momento y consultar la tabla de ranking entre todos los gremios, <strong>para </strong>saber qué compañeros están conectados y comparar el puntaje acumulado de nuestro gremio frente a los demás.</p>
      </td>
    </tr>
    <tr>
      <td colspan="3">
        <p><strong>Sabré que he terminado cuando se cumplan todos los criterios de aceptación a continuación:</strong></p>
        <ul>
          <li><strong>Mostrar miembros en línea y actualizar cuando se desconectan: Dada </strong>la pestaña 'Miembros' dentro de la pantalla del gremio, <strong>cuando </strong>uno o varios compañeros tienen su sesión abierta y activa en los últimos 15 minutos <strong>entonces </strong>el sistema los muestra como 'En línea', actualiza la lista periódicamente y los pasa a desconectados cuando cierran sesión o llevan más de 15 minutos sin actividad. [ESCENARIO IDEAL]</li>
          <li><strong>Consultar la tabla de Ranking de gremios: Dada </strong>la pestaña 'Ranking de gremios' dentro de la pantalla del gremio, <strong>cuando </strong>el jugador abre la pestaña o presiona el botón 'Actualizar ranking' <strong>entonces </strong>el sistema muestra la tabla ordenada por puntaje con la posición, el nombre de cada gremio, sus puntos acumulados y sus miembros actuales. [ESCENARIO IDEAL]</li>
          <li><strong>Rechazo de presencia si el usuario no ha iniciado sesión: Dada </strong>una petición para actualizar el estado en línea desde un navegador sin sesión iniciada, <strong>cuando </strong>intenta reportar que está conectado <strong>entonces </strong>el servidor rechaza la petición con error 401 y no marca a nadie como conectado. [ESCENARIO EXCEPCIONAL O PROBLEMÁTICO]</li>
          <li><strong>Control de acceso y frescura de datos:</strong> La consulta del detalle de un gremio rechaza con HTTP 403 a usuarios que no pertenecen a él (salvo supervisores MSP por su ruta dedicada) y responde con cabecera <code>Cache-Control: no-store</code>. [CALIDAD - ISO 25010: Seguridad / Confidencialidad]</li>
          <li><strong>Eficiencia de consultas y escritura controlada:</strong> Los endpoints de ranking y miembros responden en ≤ 1,5 s (p95) y la presencia respeta el intervalo mínimo configurado para evitar escrituras redundantes en PostgreSQL. [CALIDAD - ISO 25010: Eficiencia de desempeño / Comportamiento temporal]</li>
        </ul>
      </td>
    </tr>
    <tr>
      <td colspan="3">
        <p><strong>Tareas de implementación:</strong></p>
        <ul>
          <li>Diseñar las pestañas de 'Miembros' y 'Ranking de gremios' en la pantalla del gremio con estados en línea (2 horas).</li>
          <li>Codificar el control de sesiones activas, el cierre de sesión y la consulta del ranking de gremios (4 horas).</li>
          <li>Incluir el tiempo límite de inactividad de sesión y el ordenamiento de miembros y gremios por puntos (2 horas).</li>
          <li>Probar con pruebas automatizadas el estado en línea con varias sesiones, el cierre de sesión y la tabla de ranking (2 horas).</li>
        </ul>
      </td>
    </tr>
  </tbody>
</table>

### HU-010: Edición de la descripción y anuncios del gremio por Oficiales y Maestros

<table class="hu-table">
  <tbody>
    <tr>
      <td class="hu-col-nro">
        <p><strong>Nro:</strong> HU-010</p>
      </td>
      <td class="hu-col-titulo">
        <p><strong>Título: Edición de la descripción y anuncios del gremio por Oficiales y Maestros</strong></p>
      </td>
      <td class="hu-col-meta">
        <p><strong>Prioridad:</strong> Alta</p>
        <p><strong>Estimación:</strong> 8 horas</p>
      </td>
    </tr>
    <tr>
      <td colspan="3">
        <p><strong>Historia de usuario:</strong></p>
        <p><strong>Como </strong>jugador con rango de Oficial o Maestro en el gremio <strong>quiero </strong>editar la descripción de mi gremio y publicar anuncios importantes para la comunidad, <strong>para </strong>avisar a mis compañeros sobre reuniones, mingas o cuidados urgentes del huerto.</p>
      </td>
    </tr>
    <tr>
      <td colspan="3">
        <p><strong>Sabré que he terminado cuando se cumplan todos los criterios de aceptación a continuación:</strong></p>
        <ul>
          <li><strong>Edición permitida para Oficial y Maestro: Dada </strong>la sesión de un jugador que tiene el rol de 'Oficial' o 'Maestro' dentro de ese gremio, <strong>cuando </strong>entra a la sección Comunidad, edita la descripción (hasta 120 caracteres) o el anuncio (hasta 160 caracteres) y presiona guardar <strong>entonces </strong>el servidor comprueba su rol en la base de datos, guarda los cambios y todos los miembros del gremio pueden leer el nuevo texto. [ESCENARIO IDEAL]</li>
          <li><strong>Bloqueo de edición para miembros con otro rol: Dada </strong>un jugador cuyo rol en el gremio es Novato, Aprendiz, Miembro o Fundador sin rango de Oficial/Maestro, <strong>cuando </strong>abre la pantalla del gremio o intenta enviar un cambio de descripción/anuncio al servidor <strong>entonces </strong>no se le muestra el botón de editar y, si envía la petición directamente, el servidor la rechaza con error 403 sin cambiar los textos. [ESCENARIO EXCEPCIONAL O PROBLEMÁTICO]</li>
          <li><strong>Control RBAC en servidor y trazabilidad:</strong> El permiso se valida exclusivamente en base de datos dentro de una transacción (<code>FOR SHARE</code>), ignorando cualquier rol manipulado en el cliente, y registra la actualización en <code>auditoria_acciones</code> con usuario y fecha/hora UTC. [CALIDAD - ISO 25010: Seguridad / Integridad y No repudio]</li>
          <li><strong>Prevención de desbordamiento de texto:</strong> Los campos de edición muestran contadores de caracteres (<code>120</code> y <code>160</code>) y confirmación visual inmediata al guardar o mensaje claro ante error. [CALIDAD - ISO 25010: Capacidad de interacción / Protección frente a errores]</li>
        </ul>
      </td>
    </tr>
    <tr>
      <td colspan="3">
        <p><strong>Tareas de implementación:</strong></p>
        <ul>
          <li>Diseñar la sección de descripción y anuncios en la pantalla del gremio mostrando el botón de editar solo a Oficiales y Maestros (2 horas).</li>
          <li>Codificar la ruta <code>PATCH /api/gremios/:id/perfil</code> verificando en la base de datos el rol real del usuario conectado y registrando auditoría (3 horas).</li>
          <li>Incluir validaciones de máximo 120 caracteres para la descripción y 160 caracteres para los anuncios (1 hora).</li>
          <li>Probar que Oficiales y Maestros puedan guardar cambios y que otros roles reciban rechazo 403 (2 horas).</li>
        </ul>
      </td>
    </tr>
  </tbody>
</table>

---

## 2. HISTORIAS DE USUARIO NUEVAS E INCORPORADAS EN LA VERSIÓN 2

### HU-011: Revisión de gremios y huertos por el personal del Ministerio (MSP)

<table class="hu-table">
  <tbody>
    <tr>
      <td class="hu-col-nro">
        <p><strong>Nro:</strong> HU-011</p>
      </td>
      <td class="hu-col-titulo">
        <p><strong>Título: Revisión de gremios y huertos por el personal del Ministerio (MSP)</strong></p>
      </td>
      <td class="hu-col-meta">
        <p><strong>Prioridad:</strong> Alta</p>
        <p><strong>Estimación:</strong> 10 horas</p>
      </td>
    </tr>
    <tr>
      <td colspan="3">
        <p><strong>Historia de usuario:</strong></p>
        <p><strong>Como </strong>personal del Ministerio de Salud Pública (supervisor MSP) <strong>quiero </strong>iniciar sesión con una cuenta de supervisor para consultar cualquier gremio y ver sus miembros, sus rangos, su huerto y las actividades realizadas, <strong>para </strong>supervisar el avance de los huertos comunitarios sin participar ni alterar el juego como jugador.</p>
      </td>
    </tr>
    <tr>
      <td colspan="3">
        <p><strong>Sabré que he terminado cuando se cumplan todos los criterios de aceptación a continuación:</strong></p>
        <ul>
          <li><strong>Consulta de datos de una comunidad en modo supervisor: Dada </strong>una cuenta registrada en <code>usuario_ministerio</code> (creada únicamente mediante seed/script administrativo, nunca por registro público), <strong>cuando </strong>inicia sesión y selecciona un gremio de la lista <strong>entonces </strong>el sistema le muestra el listado de gremios, sus miembros, rangos, puntos, cultivos y cumplimiento de saberes ancestrales en modo de solo revisión, sin botones para jugar o sembrar. [ESCENARIO IDEAL]</li>
          <li><strong>Bloqueo de la vista y API del Ministerio para cuentas de jugadores: Dada </strong>una sesión normal de un jugador o una petición sin sesión, <strong>cuando </strong>intenta abrir la vista del supervisor o consumir cualquier endpoint <code>/api/msp/*</code> <strong>entonces </strong>el servidor rechaza la petición con HTTP 401/403 y el frontend redirige al jugador a su pantalla normal de juego. [ESCENARIO EXCEPCIONAL O PROBLEMÁTICO]</li>
          <li><strong>Segregación estricta de roles en backend:</strong> El middleware de autorización MSP consulta la sesión y verifica el rol ministerial en servidor antes de entregar datos de cualquier gremio, verificado con pruebas automatizadas y colección Postman. [CALIDAD - ISO 25010: Seguridad / Confidencialidad e Integridad]</li>
          <li><strong>Claridad de perfil activo en interfaz:</strong> La vista del supervisor muestra un encabezado distintivo «Panel de Supervisión MSP (Solo lectura)» que diferencia inequívocamente este perfil del modo jugador tanto en escritorio como en móvil. [CALIDAD - ISO 25010: Capacidad de interacción / Reconocibilidad de la adecuación]</li>
        </ul>
      </td>
    </tr>
    <tr>
      <td colspan="3">
        <p><strong>Tareas de implementación:</strong></p>
        <ul>
          <li>Diseñar el panel de supervisión de gremios y huertos para el usuario del MSP (3 horas).</li>
          <li>Codificar autenticación diferenciada, middleware de rol MSP y endpoints <code>/api/msp/*</code> de solo lectura (3 horas).</li>
          <li>Crear migración y script semilla para cuentas MSP sin exposición en registro público (2 horas).</li>
          <li>Probar el ingreso como personal del MSP y el bloqueo HTTP 401/403 para jugadores y usuarios anónimos (2 horas).</li>
        </ul>
      </td>
    </tr>
  </tbody>
</table>

### HU-012: Registro y actualización de los datos físicos del huerto real por el Ministerio (MSP)

<table class="hu-table">
  <tbody>
    <tr>
      <td class="hu-col-nro">
        <p><strong>Nro:</strong> HU-012</p>
      </td>
      <td class="hu-col-titulo">
        <p><strong>Título: Registro y actualización de los datos físicos del huerto real por el Ministerio</strong></p>
      </td>
      <td class="hu-col-meta">
        <p><strong>Prioridad:</strong> Alta</p>
        <p><strong>Estimación:</strong> 12 horas</p>
      </td>
    </tr>
    <tr>
      <td colspan="3">
        <p><strong>Historia de usuario:</strong></p>
        <p><strong>Como </strong>personal del Ministerio de Salud Pública <strong>quiero </strong>registrar y actualizar los datos técnicos reales del huerto cuando visito una comunidad (diseño del huerto, tipo de cerca, área, suelo, riego, abono y altitud), <strong>para </strong>dejar constancia oficial verificada de cómo está construido el huerto en territorio.</p>
      </td>
    </tr>
    <tr>
      <td colspan="3">
        <p><strong>Sabré que he terminado cuando se cumplan todos los criterios de aceptación a continuación:</strong></p>
        <ul>
          <li><strong>Guardado de los datos físicos del huerto tras una visita: Dada </strong>una sesión activa de supervisor MSP sobre un gremio seleccionado, <strong>cuando </strong>llena el formulario eligiendo diseño del huerto, tipo de cerca, área, suelo, riego, abono y observaciones técnicas y presiona guardar <strong>entonces </strong>el sistema actualiza la ficha técnica verificada del huerto junto con la fecha de revisión. [ESCENARIO IDEAL]</li>
          <li><strong>Formulario con datos físicos incompletos o inválidos: Dada </strong>una ficha donde falta un catálogo obligatorio o el área es menor o igual a cero, <strong>cuando </strong>el supervisor intenta guardar los datos <strong>entonces </strong>el sistema rechaza la operación y muestra mensajes claros señalando cada campo a corregir. [ESCENARIO EXCEPCIONAL O PROBLEMÁTICO]</li>
          <li><strong>Registro inmutable de no repudio:</strong> Cada guardado o modificación de la ficha física inserta un evento en la tabla <code>auditoria_acciones</code> (ID del supervisor MSP, rol, ID del huerto, acción, marca de tiempo UTC y resumen de cambios), sin posibilidad de alteración desde la aplicación. [CALIDAD - ISO 25010: Seguridad / No repudio e Integridad]</li>
          <li><strong>Validación completa y feedback inmediato:</strong> El formulario valida campos obligatorios y valores positivos en cliente y servidor y responde en ≤ 1,5 s (p95) preservando los datos ingresados ante cualquier error. [CALIDAD - ISO 25010: Capacidad de interacción / Protección frente a errores]</li>
        </ul>
      </td>
    </tr>
    <tr>
      <td colspan="3">
        <p><strong>Tareas de implementación:</strong></p>
        <ul>
          <li>Diseñar el formulario técnico de ficha física del huerto dentro del panel MSP (3 horas).</li>
          <li>Codificar el endpoint transaccional que actualiza diseño, cerca, suelo, riego, abono y registra el evento en <code>auditoria_acciones</code> (4 horas).</li>
          <li>Incluir validaciones de catálogos existentes, área positiva y control de rol MSP (2 horas).</li>
          <li>Probar registro, actualización, mensajes de error y trazabilidad en auditoría (3 horas).</li>
        </ul>
      </td>
    </tr>
  </tbody>
</table>

### HU-014: Subir fotos de respaldo al realizar actividades del huerto

<table class="hu-table">
  <tbody>
    <tr>
      <td class="hu-col-nro">
        <p><strong>Nro:</strong> HU-014</p>
      </td>
      <td class="hu-col-titulo">
        <p><strong>Título: Subir fotos de respaldo al realizar actividades del huerto</strong></p>
      </td>
      <td class="hu-col-meta">
        <p><strong>Prioridad:</strong> Media <em>(Punto de control: 10 dic)</em></p>
        <p><strong>Estimación:</strong> 10 horas</p>
      </td>
    </tr>
    <tr>
      <td colspan="3">
        <p><strong>Historia de usuario:</strong></p>
        <p><strong>Como </strong>jugador <strong>quiero </strong>subir fotos de respaldo en las actividades del huerto (como preparar la tierra, sembrar, colocar señalética o cosechar), <strong>para </strong>demostrar el trabajo realizado en el huerto real y enviarlo a revisión del Ministerio.</p>
      </td>
    </tr>
    <tr>
      <td colspan="3">
        <p><strong>Sabré que he terminado cuando se cumplan todos los criterios de aceptación a continuación:</strong></p>
        <ul>
          <li><strong>Subida completa de evidencia fotográfica: Dada </strong>una actividad del huerto habilitada para evidencia, <strong>cuando </strong>el jugador adjunta la(s) fotografía(s) requeridas y confirma el envío <strong>entonces </strong>el sistema almacena las imágenes en Supabase Storage, registra la referencia en la base de datos y deja la entrega en estado 'Pendiente de revisión' para el MSP. [ESCENARIO IDEAL]</li>
          <li><strong>Archivo inválido o evidencia incompleta: Dada </strong>una entrega sin imagen o con un archivo que no es imagen válida o supera el tamaño permitido, <strong>cuando </strong>el jugador intenta enviarla <strong>entonces </strong>el sistema bloquea el envío e informa claramente el formato y peso permitidos. [ESCENARIO EXCEPCIONAL O PROBLEMÁTICO]</li>
          <li><strong>Validación de archivos en servidor:</strong> El backend verifica tipo MIME permitido (<code>image/jpeg</code>, <code>image/png</code>, <code>image/webp</code>), tamaño máximo de 5 MB por archivo y pertenencia al gremio antes de subir a Supabase Storage. [CALIDAD - ISO 25010: Seguridad / Integridad]</li>
          <li><strong>Previsualización y retroalimentación de carga:</strong> La interfaz muestra vista previa de la foto seleccionada, indicador de progreso durante la subida y mensaje claro de confirmación o error sin perder el contexto. [CALIDAD - ISO 25010: Capacidad de interacción / Protección frente a errores]</li>
        </ul>
      </td>
    </tr>
    <tr>
      <td colspan="3">
        <p><strong>Tareas de implementación:</strong></p>
        <ul>
          <li>Diseñar el componente para seleccionar, previsualizar y enviar fotos de respaldo de actividades (3 horas).</li>
          <li>Codificar la carga validada a Supabase Storage y su registro en base de datos (3 horas).</li>
          <li>Incluir validaciones de formato MIME, peso máximo (5 MB) y membresía (2 horas).</li>
          <li>Probar la subida exitosa y el rechazo de archivos inválidos o pesados (2 horas).</li>
        </ul>
      </td>
    </tr>
  </tbody>
</table>

### HU-015: Revisión y aprobación de la actividad mediante fotos por parte del Ministerio

<table class="hu-table">
  <tbody>
    <tr>
      <td class="hu-col-nro">
        <p><strong>Nro:</strong> HU-015</p>
      </td>
      <td class="hu-col-titulo">
        <p><strong>Título: Revisión y aprobación de la actividad mediante fotos por parte del Ministerio</strong></p>
      </td>
      <td class="hu-col-meta">
        <p><strong>Prioridad:</strong> Media <em>(Punto de control: 10 dic)</em></p>
        <p><strong>Estimación:</strong> 10 horas</p>
      </td>
    </tr>
    <tr>
      <td colspan="3">
        <p><strong>Historia de usuario:</strong></p>
        <p><strong>Como </strong>personal del Ministerio de Salud Pública <strong>quiero </strong>revisar las fotos de respaldo enviadas por los gremios y aprobar o rechazar la evidencia, <strong>para </strong>validar el trabajo real en el huerto, registrar la decisión en auditoría (sin acreditar puntos adicionales al aprobar la foto) y dar retroalimentación cuando falte corregir algo.</p>
      </td>
    </tr>
    <tr>
      <td colspan="3">
        <p><strong>Sabré que he terminado cuando se cumplan todos los criterios de aceptación a continuación:</strong></p>
        <ul>
          <li><strong>Aprobar evidencia fotográfica: Dada </strong>una entrega fotográfica de una tarea en estado 'Pendiente de revisión', <strong>cuando </strong>el supervisor MSP revisa la evidencia y aprueba la foto <strong>entonces </strong>al aprobar la foto, el sistema cambia el estado de la evidencia a Aprobada y registra la decisión en auditoría (sin acreditar puntos adicionales). [ESCENARIO IDEAL]</li>
          <li><strong>Rechazar fotos que no cumplen con la actividad: Dada </strong>una evidencia borrosa o que no corresponde a la actividad, <strong>cuando </strong>el supervisor MSP selecciona rechazar y escribe el motivo obligatorio <strong>entonces </strong>el sistema marca la evidencia como Rechazada, registra la decisión en auditoría y muestra el comentario al gremio para que vuelva a subir la evidencia. [ESCENARIO EXCEPCIONAL O PROBLEMÁTICO]</li>
          <li><strong>No repudio e idempotencia de decisiones MSP:</strong> Toda aprobación o rechazo se ejecuta en transacción atómica impidiendo aprobar dos veces la misma entrega (HTTP 409) y registra un evento inmutable en <code>auditoria_acciones</code> (supervisor MSP, decisión, motivo y fecha/hora UTC). [CALIDAD - ISO 25010: Seguridad / Integridad y No repudio]</li>
          <li><strong>Carga optimizada de evidencias:</strong> La bandeja de revisión carga miniaturas con <code>loading="lazy"</code> y la acción de aprobar/rechazar responde en ≤ 1,5 s (p95). [CALIDAD - ISO 25010: Eficiencia de desempeño / Comportamiento temporal]</li>
        </ul>
      </td>
    </tr>
    <tr>
      <td colspan="3">
        <p><strong>Tareas de implementación:</strong></p>
        <ul>
          <li>Diseñar la bandeja de revisión fotográfica del MSP con botones de aprobar y rechazar con comentario (3 horas).</li>
          <li>Codificar la resolución transaccional de entregas (estado Aprobada/Rechazada) y registro en <code>auditoria_acciones</code> (4 horas).</li>
          <li>Validar motivo obligatorio al rechazar y bloqueo contra doble aprobación (1 hora).</li>
          <li>Probar aprobación, rechazo con motivo y control de acceso MSP (2 horas).</li>
        </ul>
      </td>
    </tr>
  </tbody>
</table>

### HU-016: Consulta de usos medicinales, preparación y contraindicaciones de las plantas

<table class="hu-table">
  <tbody>
    <tr>
      <td class="hu-col-nro">
        <p><strong>Nro:</strong> HU-016</p>
      </td>
      <td class="hu-col-titulo">
        <p><strong>Título: Consulta de usos medicinales, preparación y contraindicaciones de las plantas</strong></p>
      </td>
      <td class="hu-col-meta">
        <p><strong>Prioridad:</strong> Alta</p>
        <p><strong>Estimación:</strong> 10 horas</p>
      </td>
    </tr>
    <tr>
      <td colspan="3">
        <p><strong>Historia de usuario:</strong></p>
        <p><strong>Como </strong>jugador <strong>quiero </strong>consultar en la ficha de cada planta sus usos medicinales (partes utilizadas, forma de preparación, indicaciones, contraindicaciones y cualidad caliente o fría), <strong>para </strong>saber cómo aprovecharla de forma segura y fiel a los lineamientos del Ministerio de Salud Pública.</p>
      </td>
    </tr>
    <tr>
      <td colspan="3">
        <p><strong>Sabré que he terminado cuando se cumplan todos los criterios de aceptación a continuación:</strong></p>
        <ul>
          <li><strong>Visualización completa de la pestaña «Uso medicinal»: Dada </strong>una planta del catálogo con información medicinal cargada desde los Lineamientos MSP (2017), <strong>cuando </strong>el usuario abre su ficha en <code>ModalPlanta.jsx</code> y selecciona la pestaña «Uso medicinal» <strong>entonces </strong>el sistema muestra las partes usadas (hojas, tallos, flores, raíz, etc.), la forma de preparación (infusión, cocción, emplasto, etc.), las indicaciones terapéuticas, la cualidad andina (caliente/fría) y la fuente MSP. [ESCENARIO IDEAL]</li>
          <li><strong>Planta sin dosificación detallada en el documento MSP: Dada </strong>una planta cuya receta específica no consta en el Anexo 2.1 del MSP, <strong>cuando </strong>el usuario abre la pestaña «Uso medicinal» <strong>entonces </strong>el sistema muestra su clasificación por utilidad y cualidad según el Anexo 5/3 sin inventar dosis ni recetas no respaldadas. [ESCENARIO EXCEPCIONAL O PROBLEMÁTICO]</li>
          <li><strong>Visibilidad obligatoria de contraindicaciones y aviso médico:</strong> Toda ficha medicinal despliega de forma destacada las contraindicaciones de la planta (cuando apliquen) y un aviso permanente indicando que la información es orientativa y no sustituye valoración médica profesional. [CALIDAD - ISO 25010: Protección (Safety) / Advertencia de peligro]</li>
          <li><strong>Fidelidad y cobertura del catálogo:</strong> El 100 % de las 29 plantas activas del catálogo cuenta con datos medicinales validados contra el documento oficial del MSP, expuestos mediante <code>GET /api/plantas</code> y <code>GET /api/plantas/:id</code>. [CALIDAD - ISO 25010: Adecuación funcional / Corrección y Completitud funcional]</li>
        </ul>
      </td>
    </tr>
    <tr>
      <td colspan="3">
        <p><strong>Tareas de implementación:</strong></p>
        <ul>
          <li>Curar el dataset medicinal de las 29 plantas a partir del PDF Lineamientos MSP 2017 (3 horas).</li>
          <li>Crear migración SQL <code>007</code> agregando el campo <code>uso_medicinal</code> (JSONB) y exponerlo en <code>plantResponse()</code> (3 horas).</li>
          <li>Diseñar e implementar la pestaña «Uso medicinal» con insignia caliente/fría, contraindicaciones y aviso médico en <code>ModalPlanta.jsx</code> (3 horas).</li>
          <li>Probar la visualización y verificación de contraindicaciones en escritorio y móvil (1 hora).</li>
        </ul>
      </td>
    </tr>
  </tbody>
</table>

### HU-017: Filtrado de plantas por región y piso altitudinal

<table class="hu-table">
  <tbody>
    <tr>
      <td class="hu-col-nro">
        <p><strong>Nro:</strong> HU-017</p>
      </td>
      <td class="hu-col-titulo">
        <p><strong>Título: Filtrado de plantas por región y piso altitudinal</strong></p>
      </td>
      <td class="hu-col-meta">
        <p><strong>Prioridad:</strong> Alta</p>
        <p><strong>Estimación:</strong> 8 horas</p>
      </td>
    </tr>
    <tr>
      <td colspan="3">
        <p><strong>Historia de usuario:</strong></p>
        <p><strong>Como </strong>jugador <strong>quiero </strong>filtrar las plantas por región del Ecuador y por rango de altura (m s. n. m.) tanto en el catálogo como al elegir una planta para sembrar, <strong>para </strong>identificar rápidamente qué especies se adaptan mejor a la ubicación de mi huerto.</p>
      </td>
    </tr>
    <tr>
      <td colspan="3">
        <p><strong>Sabré que he terminado cuando se cumplan todos los criterios de aceptación a continuación:</strong></p>
        <ul>
          <li><strong>Filtrado combinado en catálogo y selector de siembra: Dada </strong>la pantalla de <code>Catalogo.jsx</code> o el modal <code>ModalSeleccionPlanta.jsx</code>, <strong>cuando </strong>el usuario selecciona una región (Costa, Sierra, Amazonía) y/o un piso altitudinal (ej. 0–1000 m, 1000–2200 m, 2200–3200 m, &gt; 3200 m) o activa «Compatibles con mi huerto» <strong>entonces </strong>el sistema muestra únicamente las plantas cuyo rango <code>[altitudMinima, altitudMaxima]</code> y región coinciden con el criterio. [ESCENARIO IDEAL]</li>
          <li><strong>Combinación de filtros sin coincidencias: Dada </strong>una combinación de región, altura y nombre que no coincide con ninguna especie, <strong>cuando </strong>se aplica el filtro <strong>entonces </strong>el sistema muestra un mensaje informativo y un botón de un clic para restablecer todos los filtros. [ESCENARIO EXCEPCIONAL O PROBLEMÁTICO]</li>
          <li><strong>Latencia imperceptible de filtrado:</strong> La actualización de resultados al cambiar región, altura o búsqueda de texto se completa en ≤ 300 ms en el navegador y el cálculo de intersección de rangos altitudinales está cubierto por pruebas unitarias. [CALIDAD - ISO 25010: Eficiencia de desempeño / Comportamiento temporal]</li>
          <li><strong>Exposición clara de altitud óptima:</strong> Cada planta muestra de forma legible su rango en metros sobre el nivel del mar (ej. <code>1000 – 3100 m s. n. m.</code>) en su tarjeta y ficha para facilitar la decisión del jugador. [CALIDAD - ISO 25010: Capacidad de interacción / Reconocibilidad de la adecuación]</li>
        </ul>
      </td>
    </tr>
    <tr>
      <td colspan="3">
        <p><strong>Tareas de implementación:</strong></p>
        <ul>
          <li>Exponer <code>altitudMinima</code> y <code>altitudMaxima</code> en <code>plantResponse()</code> del backend (1 hora).</li>
          <li>Agregar el filtro por altura (y botón «Compatibles con mi huerto») en <code>Catalogo.jsx</code> y los filtros de región/altura en <code>ModalSeleccionPlanta.jsx</code> (4 horas).</li>
          <li>Mostrar el rango de altitud en las tarjetas y fichas de planta (1 hora).</li>
          <li>Probar combinaciones de filtros y estados vacíos con pruebas unitarias y manuales (2 horas).</li>
        </ul>
      </td>
    </tr>
  </tbody>
</table>

### HU-018: Verificación y advertencia de altitud del huerto al sembrar

<table class="hu-table">
  <tbody>
    <tr>
      <td class="hu-col-nro">
        <p><strong>Nro:</strong> HU-018</p>
      </td>
      <td class="hu-col-titulo">
        <p><strong>Título: Verificación y advertencia de altitud del huerto al sembrar</strong></p>
      </td>
      <td class="hu-col-meta">
        <p><strong>Prioridad:</strong> Alta</p>
        <p><strong>Estimación:</strong> 10 horas</p>
      </td>
    </tr>
    <tr>
      <td colspan="3">
        <p><strong>Historia de usuario:</strong></p>
        <p><strong>Como </strong>jugador <strong>quiero </strong>que el sistema conozca la altitud real de mi huerto y me avise si intento sembrar una planta fuera de su rango de altura recomendado, <strong>para </strong>tomar decisiones informadas y evitar que el cultivo no se desarrolle adecuadamente.</p>
      </td>
    </tr>
    <tr>
      <td colspan="3">
        <p><strong>Sabré que he terminado cuando se cumplan todos los criterios de aceptación a continuación:</strong></p>
        <ul>
          <li><strong>Registro automático de la altitud del huerto: Dada </strong>la creación de un gremio con coordenadas válidas en el mapa, <strong>cuando </strong>se guarda el gremio <strong>entonces </strong>el sistema consulta la elevación en Open-Meteo (<code>elevation</code>) y guarda <code>altitud_msnm</code> en la base de datos (y la muestra en la información del huerto). [ESCENARIO IDEAL]</li>
          <li><strong>Advertencia no bloqueante al sembrar fuera de rango: Dada </strong>un huerto con altitud conocida (ej. 2850 m s. n. m.) donde el jugador intenta sembrar una planta con rango incompatible (ej. Achiote: 0–1400 m s. n. m.), <strong>cuando </strong>abre <code>ModalCantidadSiembra.jsx</code> y confirma la siembra <strong>entonces </strong>el sistema muestra una advertencia clara explicando la diferencia de altitud y exige confirmación explícita (o permite cancelar y elegir otra planta). [ESCENARIO IDEAL]</li>
          <li><strong>Indisponibilidad de la API de elevación: Dada </strong>una falla o timeout de Open-Meteo al consultar la elevación, <strong>cuando </strong>se crea el gremio o se intenta sembrar en un huerto sin altitud registrada <strong>entonces </strong>el sistema no bloquea la creación ni la siembra y omite la advertencia sin mostrar errores rotos. [ESCENARIO EXCEPCIONAL O PROBLEMÁTICO]</li>
          <li><strong>Prevención de errores del usuario y advertencia oportuna:</strong> El mensaje de alerta detalla numéricamente la altitud del huerto frente al rango óptimo de la planta y ofrece dos acciones claras («Elegir otra planta» y «Sembrar de todas formas»), evitando siembras accidentales. [CALIDAD - ISO 25010: Capacidad de interacción / Protección frente a errores y Protección (Safety) / Advertencia de peligro]</li>
          <li><strong>Precisión del comparador de altitud:</strong> La lógica de verificación de compatibilidad altitudinal cubre valores límite exactos (<code>altitud === minima</code> o <code>altitud === maxima</code> son compatibles) y cuenta con pruebas unitarias en <code>node:test</code>. [CALIDAD - ISO 25010: Adecuación funcional / Corrección funcional]</li>
        </ul>
      </td>
    </tr>
    <tr>
      <td colspan="3">
        <p><strong>Tareas de implementación:</strong></p>
        <ul>
          <li>Agregar columna <code>altitud_msnm</code> en migración <code>007</code> y poblar gremios existentes con script seguro (2 horas).</li>
          <li>Integrar consulta de <code>elevation</code> en Open-Meteo al crear gremio con timeout y manejo de fallo no bloqueante (3 horas).</li>
          <li>Implementar el comparador de altitud y la alerta de confirmación explícita en <code>ModalCantidadSiembra.jsx</code> (3 horas).</li>
          <li>Escribir pruebas unitarias de valores límite y probar el flujo completo con plantas compatibles e incompatibles (2 horas).</li>
        </ul>
      </td>
    </tr>
  </tbody>
</table>

### HU-019: Lista de chequeo de uso de saberes ancestrales del huerto

<table class="hu-table">
  <tbody>
    <tr>
      <td class="hu-col-nro">
        <p><strong>Nro:</strong> HU-019</p>
      </td>
      <td class="hu-col-titulo">
        <p><strong>Título: Lista de chequeo de uso de saberes ancestrales del huerto</strong></p>
      </td>
      <td class="hu-col-meta">
        <p><strong>Prioridad:</strong> Alta</p>
        <p><strong>Estimación:</strong> 10 horas</p>
      </td>
    </tr>
    <tr>
      <td colspan="3">
        <p><strong>Historia de usuario:</strong></p>
        <p><strong>Como </strong>jugador miembro de un gremio <strong>quiero </strong>visualizar y registrar una lista de chequeo del cumplimiento de saberes ancestrales en el huerto, <strong>para </strong>verificar que aplicamos las prácticas interculturales definidas por el Ministerio de Salud Pública en todo el ciclo de cultivo.</p>
      </td>
    </tr>
    <tr>
      <td colspan="3">
        <p><strong>Sabré que he terminado cuando se cumplan todos los criterios de aceptación a continuación:</strong></p>
        <ul>
          <li><strong>Consulta y registro del checklist de saberes ancestrales: Dada </strong>una sesión activa en el huerto de un gremio, <strong>cuando </strong>el jugador abre la sección de «Saberes ancestrales» (integrada al panel de actividades) <strong>entonces </strong>visualiza el listado estructurado según los Lineamientos MSP cubriendo preparación en luna oscura, siembra en cuarto creciente/llena, cuidados y baño de las plantas, rituales de siembra y cosecha, asociación de cultivos sin fumigación química, señalética con nombre local/kichwa y color cálido-frío, limpieza y secado a la sombra sin lavado post-cosecha, y empaquetado/etiquetado con caducidad de 6 o 12 meses según región, junto con el porcentaje de cumplimiento y la visualización de las fuentes de información MSP (2017). [ESCENARIO IDEAL]</li>
          <li><strong>Visualización por el supervisor MSP: Dada </strong>una sesión de supervisor MSP revisando un gremio, <strong>cuando </strong>abre el detalle del huerto <strong>entonces </strong>puede ver el estado y porcentaje de la lista de chequeo de saberes ancestrales en modo solo lectura. [ESCENARIO IDEAL]</li>
          <li><strong>Intento de edición no autorizada o sin sesión: Dada </strong>una petición sin sesión o de un usuario ajeno al gremio intentando marcar ítems del checklist, <strong>cuando </strong>se envía al servidor <strong>entonces </strong>el backend la rechaza con HTTP 401/403 sin modificar los datos. [ESCENARIO EXCEPCIONAL O PROBLEMÁTICO]</li>
          <li><strong>Pertinencia cultural y trazabilidad:</strong> Cada ítem del checklist está vinculado a su fase y referencia de los Lineamientos MSP (2017) y guarda quién y cuándo lo confirmó, asegurando consistencia con las tareas del huerto. [CALIDAD - ISO 25010: Adecuación funcional / Pertinencia funcional y Seguridad / Integridad]</li>
          <li><strong>Claridad visual del progreso:</strong> La lista muestra estado cumplido/pendiente con barra o porcentaje de avance comprensible en menos de 30 segundos para usuarios nuevos en escritorio y celular. [CALIDAD - ISO 25010: Capacidad de interacción / Reconocibilidad de la adecuación]</li>
        </ul>
      </td>
    </tr>
    <tr>
      <td colspan="3">
        <p><strong>Tareas de implementación:</strong></p>
        <ul>
          <li>Definir los ítems oficiales del checklist a partir de las Fases I–IV del PDF MSP (2 horas).</li>
          <li>Implementar persistencia y endpoints reutilizando el módulo de checklist existente con validación de membresía (3 horas).</li>
          <li>Diseñar e implementar la vista de «Saberes ancestrales» con porcentaje de avance para jugadores y vista de solo lectura para MSP (3 horas).</li>
          <li>Probar el marcado, persistencia, cálculo de porcentaje y permisos (2 horas).</li>
        </ul>
      </td>
    </tr>
  </tbody>
</table>

### HU-021: Mapa interactivo del Ecuador con los huertos y gremios registrados

<table class="hu-table">
  <tbody>
    <tr>
      <td class="hu-col-nro">
        <p><strong>Nro:</strong> HU-021</p>
      </td>
      <td class="hu-col-titulo">
        <p><strong>Título: Mapa interactivo del Ecuador con los huertos y gremios registrados</strong></p>
      </td>
      <td class="hu-col-meta">
        <p><strong>Prioridad:</strong> Alta</p>
        <p><strong>Estimación:</strong> 10 horas</p>
      </td>
    </tr>
    <tr>
      <td colspan="3">
        <p><strong>Historia de usuario:</strong></p>
        <p><strong>Como </strong>jugador o personal del Ministerio de Salud Pública <strong>quiero </strong>acceder a una pestaña con el mapa interactivo del Ecuador donde se muestren todos los gremios y huertos registrados con posibilidad de hacer zoom y consultar su información resumida, <strong>para </strong>ubicar geográficamente los huertos medicinales comunitarios activos en el país.</p>
      </td>
    </tr>
    <tr>
      <td colspan="3">
        <p><strong>Sabré que he terminado cuando se cumplan todos los criterios de aceptación a continuación:</strong></p>
        <ul>
          <li><strong>Visualización de todos los huertos sobre el mapa del Ecuador: Dada </strong>una sesión activa en la pestaña del mapa nacional, <strong>cuando </strong>el usuario abre la vista <strong>entonces </strong>el sistema despliega el mapa interactivo del Ecuador usando Leaflet y OpenStreetMap con un marcador en las coordenadas reales de cada gremio registrado y permite hacer zoom y desplazamiento libremente. [ESCENARIO IDEAL]</li>
          <li><strong>Consulta resumida al seleccionar un marcador: Dada </strong>la vista del mapa con marcadores visibles, <strong>cuando </strong>el usuario hace clic sobre el pin de un gremio <strong>entonces </strong>se muestra una tarjeta emergente con el nombre del gremio, su ubicación aproximada, su altitud en m s. n. m., sus puntos acumulados y el número de cultivos activos. [ESCENARIO IDEAL]</li>
          <li><strong>Gremios sin coordenadas válidas o falla de carga de mosaicos del mapa: Dada </strong>una falla temporal de red al cargar las capas de OpenStreetMap o un gremio antiguo sin coordenadas, <strong>cuando </strong>se abre el mapa <strong>entonces </strong>el sistema omite marcadores inválidos sin romper la vista y muestra un aviso claro de recuperación si los mosaicos no cargan. [ESCENARIO EXCEPCIONAL O PROBLEMÁTICO]</li>
          <li><strong>Adaptabilidad y respuesta ágil del mapa:</strong> El mapa nacional carga los marcadores desde la API en ≤ 1,5 s y es totalmente operable mediante gestos táctiles en celular y tableta y con ratón en escritorio. [CALIDAD - ISO 25010: Portabilidad / Adaptabilidad y Eficiencia de rendimiento]</li>
        </ul>
      </td>
    </tr>
    <tr>
      <td colspan="3">
        <p><strong>Tareas de implementación:</strong></p>
        <ul>
          <li>Diseñar la pestaña del mapa nacional del Ecuador con marcadores y tarjeta resumen por gremio (2 horas).</li>
          <li>Exponer endpoint de consulta de ubicaciones públicas de gremios (nombre, latitud, longitud, altitud, puntos y cultivos) en el backend (2 horas).</li>
          <li>Implementar la vista interactiva con React-Leaflet, zoom, centrado en Ecuador y popups informativos (4 horas).</li>
          <li>Probar visualización, zoom, selección de pines y comportamiento ante fallos de red en escritorio y móvil (2 horas).</li>
        </ul>
      </td>
    </tr>
  </tbody>
</table>

---

## 3. HISTORIAS DE USUARIO DE CALIDAD TRANSVERSALES (ISO 25010 e ISO 25019)


### HUC-001: Fiabilidad y eficiencia de rendimiento

<table class="hu-table">
  <tbody>
    <tr>
      <td class="hu-col-nro">
        <p><strong>Nro:</strong> HUC-001</p>
      </td>
      <td class="hu-col-titulo">
        <p><strong>Título: Fiabilidad y eficiencia de rendimiento (ISO 25010)</strong></p>
      </td>
      <td class="hu-col-meta">
        <p><strong>Prioridad:</strong> Alta (Fiabilidad 12 %, Eficiencia 4 %)</p>
        <p><strong>Característica:</strong> Fiabilidad y Eficiencia de rendimiento</p>
      </td>
    </tr>
    <tr>
      <td colspan="3">
        <p><strong>Historia de calidad:</strong></p>
        <p><strong>Como </strong>usuario general del huerto virtual <strong>quiero </strong>que la aplicación esté disponible sin caídas, libre de fallos críticos y responda con agilidad en sus pantallas y consultas, <strong>para </strong>completar mis actividades del huerto sin interrupciones ni bloqueos.</p>
      </td>
    </tr>
    <tr>
      <td colspan="3">
        <p><strong>Criterios de aceptación verificables:</strong></p>
        <ul>
          <li><strong>Ausencia de fallos y cobertura de pruebas:</strong> La suite automatizada del backend y frontend pasa al 100 % en CI y los casos ejecutados en Qase reportan 0 fallos críticos abiertos antes de la entrega. [Fiabilidad / Ausencia de fallos]</li>
          <li><strong>Disponibilidad y tolerancia a fallos externos:</strong> La aplicación desplegada permanece en línea durante toda la evaluación, bloquea operaciones repetidas que dupliquen puntos y continúa operando sin caídas si falla el servicio de clima o elevación. [Fiabilidad / Disponibilidad y Tolerancia a fallos]</li>
          <li><strong>Tiempo de respuesta de API REST y filtros:</strong> Bajo prueba de carga en Apache JMeter de 10 a 25 usuarios concurrentes sobre <code>/api/plantas</code>, <code>/api/gremios</code>, <code>/api/huertos/:id</code> y <code>/api/msp/*</code>, el percentil 95 del tiempo de respuesta es ≤ 1,5 s con 0 % de errores HTTP 5xx, y los filtros de catálogo en cliente responden en ≤ 300 ms. [Eficiencia de rendimiento / Comportamiento temporal]</li>
          <li><strong>Rendimiento web medido:</strong> El producto desplegado cuenta con reportes documentados de PageSpeed Insights en escritorio y móvil, aplicando imágenes optimizadas, carga diferida <code>loading="lazy"</code> y compilación de producción Vite. [Eficiencia de rendimiento / Utilización de recursos]</li>
        </ul>
      </td>
    </tr>
  </tbody>
</table>

### HUC-002: Seguridad — Confidencialidad, integridad y autenticidad

<table class="hu-table">
  <tbody>
    <tr>
      <td class="hu-col-nro">
        <p><strong>Nro:</strong> HUC-002</p>
      </td>
      <td class="hu-col-titulo">
        <p><strong>Título: Seguridad — Confidencialidad, integridad y autenticidad (ISO 25010)</strong></p>
      </td>
      <td class="hu-col-meta">
        <p><strong>Prioridad:</strong> Alta (20 %)</p>
        <p><strong>Característica:</strong> Seguridad</p>
      </td>
    </tr>
    <tr>
      <td colspan="3">
        <p><strong>Historia de calidad:</strong></p>
        <p><strong>Como </strong>usuario general del huerto virtual <strong>quiero </strong>que las cuentas, sesiones, permisos por rol y acciones críticas estén protegidos, autenticados y auditados en el servidor, <strong>para </strong>evitar accesos indebidos, suplantación, manipulación de puntos o pérdida de trazabilidad institucional.</p>
      </td>
    </tr>
    <tr>
      <td colspan="3">
        <p><strong>Criterios de aceptación verificables:</strong></p>
        <ul>
          <li><strong>Confidencialidad de credenciales y sesiones:</strong> El 100 % de las contraseñas se guarda con <code>bcrypt</code>, el login responde un mensaje único sin enumeración de usuarios, las sesiones persisten en PostgreSQL con cookies <code>HttpOnly</code>, <code>SameSite=Lax</code> y <code>Secure</code> en producción, y ningún secreto o variable <code>.env</code> existe en el repositorio ni en el frontend. [Confidencialidad]</li>
          <li><strong>Autenticidad y segregación de cuentas:</strong> El sistema autentica de forma diferenciada a jugadores y supervisores MSP, impide crear cuentas MSP desde el registro público y valida sesiones activas persistentes en cada solicitud privada. [Autenticidad]</li>
          <li><strong>Integridad y control de acceso por rol:</strong> El 100 % de los endpoints privados valida sesión y rol en el servidor con <code>HTTP 401</code> sin sesión y <code>HTTP 403</code> para roles no autorizados, verificado mediante pruebas automatizadas y colección Postman. [Integridad]</li>
          <li><strong>No repudio, responsabilidad y análisis estático:</strong> Toda operación crítica escribe un registro inmutable en <code>auditoria_acciones</code> con usuario, rol, acción, entidad y fecha UTC, y SonarCloud reporta 0 vulnerabilidades abiertas con calificación de Seguridad <code>A</code>. [No repudio / Responsabilidad / Integridad]</li>
        </ul>
      </td>
    </tr>
  </tbody>
</table>

### HUC-003: Capacidad de interacción y flexibilidad

<table class="hu-table">
  <tbody>
    <tr>
      <td class="hu-col-nro">
        <p><strong>Nro:</strong> HUC-003</p>
      </td>
      <td class="hu-col-titulo">
        <p><strong>Título: Capacidad de interacción y flexibilidad (ISO 25010)</strong></p>
      </td>
      <td class="hu-col-meta">
        <p><strong>Prioridad:</strong> Alta (Usabilidad 20 %, Portabilidad y Flexibilidad 10 %)</p>
        <p><strong>Característica:</strong> Usabilidad y Portabilidad</p>
      </td>
    </tr>
    <tr>
      <td colspan="3">
        <p><strong>Historia de calidad:</strong></p>
        <p><strong>Como </strong>usuario general del huerto virtual <strong>quiero </strong>contar con una interfaz clara, inclusiva, motivadora, adaptable a distintos dispositivos y capaz de escalar con más usuarios, <strong>para </strong>operar el sistema sin capacitación previa ni bloqueos visuales.</p>
      </td>
    </tr>
    <tr>
      <td colspan="3">
        <p><strong>Criterios de aceptación verificables:</strong></p>
        <ul>
          <li><strong>Facilidad de operación y protección contra errores:</strong> El 100 % de los formularios muestra mensajes claros en español con roles ARIA, valida entradas antes de guardar, incluye consentimientos obligatorios en registro y presenta fuentes de información visibles de MSP y Open-Meteo sin enlaces rotos (verificados mediante pruebas funcionales y auditoría PageSpeed / Lighthouse). [Facilidad de operación / Protección contra errores de usuario]</li>
          <li><strong>Involucramiento del usuario:</strong> La interfaz integra mecánicas activas de gamificación con puntos, ascensos de rango, rankings de gremios, mapa nacional de huertos y seguimiento visual de saberes ancestrales. [Involucramiento del usuario]</li>
          <li><strong>Inclusividad verificada:</strong> El reporte de PageSpeed Insights alcanza un puntaje de <em>Accessibility</em> ≥ 85 en escritorio y móvil, verificando contraste, etiquetas de formulario, textos alternativos y lenguaje comprensible. [Inclusividad]</li>
          <li><strong>Adaptabilidad y escalabilidad:</strong> Todos los flujos principales funcionan sin desbordamiento horizontal en computador, laptop, tableta y celular y en Chrome, Edge y Firefox, mientras el backend sin estado en memoria y PostgreSQL sostienen de 10 a 25 usuarios concurrentes en JMeter con 0 % de errores 5xx. [Adaptabilidad / Escalabilidad]</li>
        </ul>
      </td>
    </tr>
  </tbody>
</table>

### HUC-004: Mantenibilidad y calidad interna del código

<table class="hu-table">
  <tbody>
    <tr>
      <td class="hu-col-nro">
        <p><strong>Nro:</strong> HUC-004</p>
      </td>
      <td class="hu-col-titulo">
        <p><strong>Título: Mantenibilidad y calidad interna del código (ISO 25010)</strong></p>
      </td>
      <td class="hu-col-meta">
        <p><strong>Prioridad:</strong> Alta (12 %)</p>
        <p><strong>Característica:</strong> Mantenibilidad</p>
      </td>
    </tr>
    <tr>
      <td colspan="3">
        <p><strong>Historia de calidad:</strong></p>
        <p><strong>Como </strong>desarrollador <strong>quiero </strong>que el código sea modular, fácil de analizar, fácil de modificar y completamente comprobable mediante pruebas automatizadas en integración continua, <strong>para </strong>facilitar futuras evoluciones con bajo riesgo de introducir defectos.</p>
      </td>
    </tr>
    <tr>
      <td colspan="3">
        <p><strong>Criterios de aceptación verificables:</strong></p>
        <ul>
          <li><strong>Modularidad y reusabilidad:</strong> El proyecto mantiene una separación clara en rutas, controladores, servicios y componentes reutilizables, verificada en revisión de PR y análisis de SonarCloud. [Modularidad / Reusabilidad]</li>
          <li><strong>Fácil de analizar y fácil de modificar:</strong> El Quality Gate de SonarCloud aprueba con 0 bugs críticos, duplicación ≤ 3 % y complejidad ciclomática controlada, y ESLint ejecuta con 0 errores y nombres consistentes. [Fácil de analizar / Fácil de modificar]</li>
          <li><strong>Capacidad para ser probado:</strong> El workflow <code>.github/workflows/ci.yml</code> ejecuta en verde en cada Pull Request las pruebas <code>node:test</code> del backend y frontend, lint, compilación Vite y compilación MkDocs, con los casos registrados en Qase. [Capacidad para ser probado]</li>
        </ul>
      </td>
    </tr>
  </tbody>
</table>

### HUC-005: Calidad en uso — Efectividad, eficiencia, satisfacción, libertad de riesgo y cobertura de contexto

<table class="hu-table">
  <tbody>
    <tr>
      <td class="hu-col-nro">
        <p><strong>Nro:</strong> HUC-005</p>
      </td>
      <td class="hu-col-titulo">
        <p><strong>Título: Calidad en uso — Efectividad, eficiencia, satisfacción, libertad de riesgo y cobertura de contexto (ISO 25019)</strong></p>
      </td>
      <td class="hu-col-meta">
        <p><strong>Prioridad:</strong> Alta (ISO 25019)</p>
        <p><strong>Norma:</strong> ISO 25019</p>
      </td>
    </tr>
    <tr>
      <td colspan="3">
        <p><strong>Historia de calidad:</strong></p>
        <p><strong>Como </strong>usuario general del huerto virtual <strong>quiero </strong>poder completar los objetivos principales de Huertos.ec con rapidez, seguridad y satisfacción desde distintos dispositivos, <strong>para </strong>que la herramienta sea verdaderamente útil en el cuidado de huertos medicinales.</p>
      </td>
    </tr>
    <tr>
      <td colspan="3">
        <p><strong>Criterios de aceptación verificables:</strong></p>
        <ul>
          <li><strong>Efectividad en prueba con usuarios reales (30 %):</strong> En una sesión guiada con 3 a 5 usuarios externos ejecutando 4 tareas clave (consultar uso medicinal y contraindicaciones, sembrar reaccionando a la alerta de altitud, usar el checklist de saberes ancestrales y supervisar un huerto como MSP), la tasa de tareas completadas sin asistencia es ≥ 85 % y las tareas con error son ≤ 15 %. [Efectividad]</li>
          <li><strong>Satisfacción percibida (25 %):</strong> Al finalizar la sesión, el cuestionario de 10 ítems obtiene ≥ 80 % de respuestas satisfactorias sin quejas bloqueantes. [Satisfacción]</li>
          <li><strong>Libertad de riesgo en salud y seguridad (20 %):</strong> El 100 % de los participantes identifica correctamente las contraindicaciones de las plantas medicinales y el aviso de no sustitución médica con 0 incidentes de riesgo. [Libertad de riesgo]</li>
          <li><strong>Eficiencia en ejecución de tareas (15 %):</strong> El tiempo promedio de ejecución por tarea se mantiene cercano al tiempo de referencia de un usuario experto. [Eficiencia]</li>
          <li><strong>Cobertura de contexto (10 %):</strong> Las pruebas cubren al menos dos dispositivos reales (computador y celular o tableta) y ambos perfiles de usuario (jugador y supervisor MSP) con 0 contextos inaceptables. [Cobertura de contexto]</li>
        </ul>
      </td>
    </tr>
  </tbody>
</table>

---

### HISTORIAS DE USUARIO FUERA DE ALCANCE EN LA VERSION 2

  Las siguientes historias se tomarán en cuenta para la V3.

  ### HU-013: Registro y actualización del inventario de la bodega del gremio *(Could / Backlog V3)*

  <table class="hu-table">
    <tbody>
      <tr>
        <td class="hu-col-nro">
          <p><strong>Nro:</strong> HU-013</p>
        </td>
        <td class="hu-col-titulo">
          <p><strong>Título: Registro y actualización del inventario de la bodega del gremio</strong></p>
        </td>
        <td class="hu-col-meta">
          <p><strong>Prioridad:</strong> Baja (Backlog V3)</p>
          <p><strong>Estimación:</strong> 10 horas</p>
        </td>
      </tr>
      <tr>
        <td colspan="3">
          <p><strong>Historia de usuario:</strong></p>
          <p><strong>Como </strong>personal del Ministerio (en la primera visita) y Maestro u Oficial del gremio (en las siguientes actualizaciones) <strong>quiero </strong>registrar y actualizar lo que hay en la bodega de la comunidad (herramientas, semillas o plántulas y abonos), <strong>para </strong>saber con qué materiales cuenta el gremio para trabajar en su huerto.</p>
        </td>
      </tr>
      <tr>
        <td colspan="3">
          <p><strong>Sabré que he terminado cuando se cumplan todos los criterios de aceptación a continuación:</strong></p>
          <ul>
            <li><strong>Registro inicial por el Ministerio y actualización por el Maestro u Oficiales: Dada </strong>una comunidad donde el agente del Ministerio llena por primera vez el inventario de herramientas, semillas y abono, <strong>cuando </strong>más adelante el Maestro o un Oficial del gremio actualiza las cantidades disponibles <strong>entonces </strong>el sistema guarda el nuevo inventario indicando quién hizo el cambio y la fecha. [ESCENARIO IDEAL]</li>
            <li><strong>Intento de editar la bodega antes de la primera visita del Ministerio o con números negativos: Dada </strong>una bodega que todavía no ha sido inaugurada por el Ministerio o un intento de poner cantidades menores a cero, <strong>cuando </strong>un usuario intenta guardar cambios <strong>entonces </strong>el sistema rechaza el guardado y explica el motivo. [ESCENARIO EXCEPCIONAL O PROBLEMÁTICO]</li>
          </ul>
        </td>
      </tr>
    </tbody>
  </table>

  ### HU-020: Foro diferenciador de saberes ancestrales con Asistente IA *(Backlog V3)*

  <table class="hu-table">
    <tbody>
      <tr>
        <td class="hu-col-nro">
          <p><strong>Nro:</strong> HU-020</p>
        </td>
        <td class="hu-col-titulo">
          <p><strong>Título: Foro diferenciador de saberes ancestrales con Asistente IA basado en Lineamientos MSP</strong></p>
        </td>
        <td class="hu-col-meta">
          <p><strong>Prioridad:</strong> Planificada para V3</p>
          <p><strong>Estimación:</strong> 16 horas</p>
        </td>
      </tr>
      <tr>
        <td colspan="3">
          <p><strong>Historia de usuario:</strong></p>
          <p><strong>Como </strong>jugador interesado en la medicina ancestral <strong>quiero </strong>consultar dudas sobre el uso de plantas a un asistente de IA respaldado únicamente en los Lineamientos del MSP y, si requiero mayor contraste comunitario, publicar la consulta en un foro para recibir respuestas de otros usuarios, <strong>para </strong>fomentar el diálogo de saberes de forma segura y verificada.</p>
          <p><em>Nota de alcance V2:</em> Esta historia queda reservada para la Versión 3. En la Versión 2 el botón «Foro» se oculta del menú lateral de <code>Juego.jsx</code> para mantener consistencia operativa.</p>
        </td>
      </tr>
      <tr>
        <td colspan="3">
          <p><strong>Criterios de aceptación planificados para V3:</strong></p>
          <ul>
            <li><strong>Consulta al asistente IA con respaldo MSP:</strong> El asistente responde desde el backend citando la sección/anexo del documento MSP, incluyendo contraindicaciones y aviso médico, y reconoce explícitamente cuando la consulta no consta en el documento. [ESCENARIO IDEAL]</li>
            <li><strong>Publicación en foro comunitario y respuesta automática:</strong> El usuario puede publicar su duda como hilo comunitario para recibir aportes de otros miembros y el sistema adjunta una respuesta automática inicial etiquetada como Asistente IA (MSP). [ESCENARIO IDEAL]</li>
            <li><strong>Protección de claves y tiempos de respuesta IA:</strong> La clave del proveedor de IA reside exclusivamente en el servidor, el asistente muestra estado de carga inmediato con timeout controlado a 15 s y sanitiza entradas contra inyección. [CALIDAD - ISO 25010: Seguridad / Eficiencia / Safety]</li>
          </ul>
        </td>
      </tr>
    </tbody>
  </table>
