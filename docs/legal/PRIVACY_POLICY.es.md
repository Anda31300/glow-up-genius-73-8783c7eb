# Política de Privacidad — GlowRate

**Última actualización: 7 de julio de 2026**
**Versión: 1.6 — Procesamiento de pagos migrado a Stripe Managed Payments (Stripe = Merchant of Record, ventas «Sold through Link»)**

---

## 1. Identidad del Responsable del Tratamiento

GlowRate (en adelante «**el Servicio**») es publicado por:

- **Responsable del tratamiento**: Antoni D'Acampora (persona física)
- **Establecimiento**: Portugal
- **Email de privacidad**: `privacy@glowrate.io`

El responsable del tratamiento en el sentido del RGPD (Reglamento (UE) 2016/679) y de la **Lei n.º 58/2019, de 8 de agosto** (ley portuguesa de aplicación del RGPD) es el editor del Servicio.

---

## 2. Datos que recopilamos

### 2.1 Datos proporcionados directamente por usted
- **Correo electrónico**: necesario para la creación de cuenta (Supabase Auth).
- **Nombre de usuario**: elegido libremente.
- **Contraseña**: almacenada únicamente en forma de hash (bcrypt via Supabase Auth) — nunca en texto claro.
- **Fecha de nacimiento y país** (opcionales): utilizados para adaptar el contenido y verificar la mayoría de edad (16 años mínimo, conforme al Art. 8 RGPD).
- **Fotos que carga**: utilizadas exclusivamente para generar una mejora estética. Usted mantiene la propiedad de las fotos originales y sus versiones mejoradas (cf. artículo 7).

### 2.2 Datos generados automáticamente

- **Historial de retoques** (`history`): URL de la foto original, categoría/subcategoría, puntuación inicial, variantes generadas, puntuación final, explicaciones de IA y metadatos de puntuación. Las fotos originales cargadas y las imágenes generadas se almacenan en Supabase Storage; las entradas del historial en la base de datos de Supabase.
- **Browser fingerprint**: un hash derivado de elementos de su navegador (canvas, user-agent, resolución de pantalla, zona horaria) para limitar el abuso del nivel gratuito. Este identificador no es una cookie pero es rastreable — su activación está condicionada a su consentimiento (cf. artículo 8).
- **Dirección IP**: capturada por las Edge Functions de Supabase por razones de seguridad y registrada temporalmente.
- **Logs técnicos** (Sentry): trazas de error incluyendo la ruta de la solicitud y el user-agent (sin cuerpos de solicitud sensibles — PII scrubbing activo).
- **Controles de seguridad automatizados**: cada foto subida puede ser analizada automáticamente antes del procesamiento para verificar su conformidad con nuestras condiciones de uso — en particular la detección de imágenes que parezcan representar a personas menores de edad (menores de 18 años), que se bloquean antes de cualquier procesamiento. Este análisis produce una estimación categórica (franja de edad aparente); no crea ninguna plantilla biométrica, no identifica a nadie de forma única y no constituye una identificación biométrica.

### 2.3 Datos biométricos agregados y personajes múltiples (Character Lock — solo opt-in)

Si activa la función **Character Lock**, puede crear hasta **5 personajes distintos** (p.ej.: «Yo», «María», «Papá»). Cada personaje es un perfil biométrico independiente, gestionado y consentido por separado.

#### Marcadores biométricos agregados (por personaje, tabla `characters`)

**Todos categoriales — CERO embeddings ni plantillas biométricas reversibles.**

- Categoría de tono de piel (`detected_skin_tone`: «light», «medium», «dark»)
- Género detectado (`detected_gender`)
- Rango de edad detectado (`detected_age_group`)
- Puntuación de identidad promedio (`avg_identity_score`)
- Puntuación de confianza (`confidence_score`)
- Ventana deslizante de las últimas 5 detecciones (`recent_detections`) para el algoritmo de mayoría

**A partir de la versión 1.3 (Persona Sovereignty V32.8)** se persiste un perfil fenotípico categorial detallado por personaje (columna `markers_jsonb`):

- **Fenotipo facial (12 dimensiones)**: forma del rostro, frente, cejas, ojos, nariz, labios, pómulos, mentón, mandíbula, piel (Fitzpatrick I-VI + ITA + subtono), cabello, vello facial
- **Antropometría cefalométrica (6-8 índices categoriales)**: tercios faciales, índice bigonial, DIP relativa, inclinación del canto, índice nasal, plano mandibular — siempre en valores categoriales (nunca coordenadas en píxeles)
- **Marcas distintivas (max. 10 entradas)**: lunares, pecas, cicatrices, marcas de nacimiento, vitíligo, tatuajes, piercings — cada una con tipo + posición relativa + tamaño
- **Morfología corporal**: somatotipo Sheldon, proporción hombros/caderas, complexión general

> Estos datos son completamente **categoriales y pseudoanonimizados** (sin coordenadas en píxeles ni embedding 512D). Permiten al motor de generación respetar su identidad de forma forense sin permitir nunca un reconocimiento biométrico automático.

#### Minimización de datos soft-cap (RGPD Art. 5(1)(c))

**Garantía procedimental V32.8**: el sistema **deja automáticamente de recopilar nuevos datos** cuando su personaje alcanza **20 fotos analizadas** (`SATURATION_PHOTOS = 20`).

#### Huella estética por personaje (Style Matrix — no biométrica)

Cada personaje puede dotarse opcionalmente de una **huella estética modular** (columna `style_matrix`), distinta de su identidad biométrica — no es un dato biométrico:

- Estética general (URL de referencia + prompt de texto)
- Estilo artístico
- Ropa preferida, arquitectura/decoración/maquillaje
- **Anclas positivas** (máx. 10 etiquetas, elementos requeridos)
- **Anclas negativas** (máx. 10 etiquetas, elementos prohibidos)

> ⚠️ **Solo modo creativo**: estas preferencias estilísticas se inyectan **estrictamente y únicamente** en el modo «Magic Transform» (Creative). El modo «Studio Restore» (Faithful) es hermético a estos ajustes.

#### Foto de referencia (1 por personaje, opcional)

A partir de la versión 1.2, **una foto de referencia por personaje** se almacena en el Storage cifrado de Supabase cuando activa la función **«Generación desde un personaje»**. La foto se accede exclusivamente mediante una URL firmada válida por 1 hora y se elimina inmediatamente al borrar el personaje o la cuenta.

#### Lo que seguimos sin almacenar
- ❌ Ningún **embedding facial** (vector biométrico 512D)
- ❌ Ninguna **plantilla biométrica** que permita el reconocimiento facial automático
- ❌ Ninguna foto de otras personas que puedan aparecer en sus cargas

> ⚠️ **Aviso importante (Art. 9 RGPD + Lei n.º 58/2019 Art. 9)**: la categoría de tono de piel puede, según las autoridades europeas de protección de datos, revelar el origen étnico. La foto de referencia constituye también un **dato biométrico** en sentido estricto. Por tanto, el conjunto se trata como **dato de categoría especial** del Art. 9 RGPD. Su tratamiento solo es posible con su **consentimiento explícito y específico**.

#### Sus derechos por personaje
- **Renombrar / Restablecer / Eliminar**: desde `Configuración > Personajes`
- **Eliminación de un personaje**: purga la foto de referencia del Storage + todos los marcadores + detecciones
- **Retirada global del consentimiento**: desactivar Character Lock → todos los personajes quedan en modo lectura

### 2.4 Datos de pago (Stripe — pago web seguro)

Los pagos y suscripciones se procesan a través de **Stripe** (Stripe Payments Europe, Ltd), en el marco del programa **Stripe Managed Payments**: Stripe actúa como **Merchant of Record** y las compras aparecen como «Sold through Link» (su extracto bancario muestra LINK.COM*). Stripe gestiona los datos bancarios, la facturación, el IVA (cálculo, recaudación y remisión), los reembolsos, los contracargos y la seguridad de los pagos de acuerdo con sus propias condiciones y política de privacidad. GlowRate no recopila ni almacena directamente sus datos bancarios completos.

GlowRate puede recibir y almacenar metadatos de suscripción y transacción transmitidos por Stripe vía webhook, incluyendo: identificadores de pedido y suscripción, plan/variante, ciclo de facturación, estado de suscripción, importe, divisa, fecha — conservados hasta **10 años** por obligaciones contables portuguesas (Código IRC + Decreto Regulamentar). Para el procesamiento de pagos realizado como Merchant of Record, Stripe actúa como responsable del tratamiento independiente. Puede gestionar sus pedidos, suscripciones y métodos de pago en cualquier momento a través de link.com. Política de privacidad de Stripe: https://stripe.com/privacy

---

## 3. Finalidades del tratamiento

| Finalidad | Base legal (Art. 6 RGPD) |
|-----------|--------------------------|
| Creación y gestión de cuenta | Ejecución del contrato (Art. 6.1.b) |
| Mejora de fotos mediante IA | Ejecución del contrato (Art. 6.1.b) |
| Almacenamiento del historial de retoques | Ejecución del contrato (Art. 6.1.b) |
| Character Lock — marcadores biométricos | Consentimiento explícito (Art. 6.1.a + Art. 9.2.a + Lei 58/2019 Art. 9) |
| Seguridad, anti-abuso, fingerprint | Interés legítimo (Art. 6.1.f) — limitar el fraude del nivel gratuito |
| Filtrado de seguridad de contenidos (detección de imágenes de menores, bloqueo antes del procesamiento) | Interés legítimo (Art. 6.1.f — protección de menores) + ejecución del contrato (Art. 6.1.b — aplicación de las condiciones) |
| Pago (Stripe) | Ejecución del contrato (Art. 6.1.b) |
| Estadísticas de uso (Analytics) | Consentimiento (Art. 6.1.a) — desactivable via banner de cookies |
| Logs y depuración (Sentry) | Interés legítimo (Art. 6.1.f) |
| Obligaciones contables | Obligación legal (Art. 6.1.c) — Código IRC + Lei 58/2019 |

---

## 4. Destinatarios y subprocesadores (Art. 28 RGPD)

Sus datos se transfieren a los siguientes destinatarios, amparados por acuerdos de tratamiento (DPA) o actuando como responsables del tratamiento independientes (el caso de Stripe para el pago como Merchant of Record):

| Subprocesador | Función | Ubicación | Datos afectados | Garantías |
|---------------|---------|-----------|-----------------|-----------|
| **Supabase** | Alojamiento BD + Storage + Auth + Edge Functions | UE (Fráncfort) | Todos los datos | DPA Supabase + alojamiento UE |
| **Google Gemini** (Google LLC / Google Cloud) | Análisis visión IA + puntuación + generación de prompts | EE.UU. + UE (Vertex según región) | Fotos cargadas + metadatos técnicos | DPA Google Cloud + Cláusulas Contractuales Tipo (CCT 2021/914) |
| **Replicate Inc.** | Generación de imágenes via Nano Banana, FLUX 2 Max, FLUX Fill | EE.UU. | Fotos cargadas + prompts generados | DPA Replicate + CCT |
| **FAL Inc. (fal.ai)** | Generación de imágenes fallback (Nano Banana, Flux, Kontext) | EE.UU. | Fotos cargadas (via URL firmada temporal) + prompts | Procesado para inferencia IA; retención del proveedor sujeta a condiciones/DPA de FAL |
| **Stripe** (Stripe Payments Europe, Ltd — Irlanda / Stripe, Inc. — EE.UU.) | Pago web, suscripciones, facturación, IVA, reembolsos (Merchant of Record — compras «Sold through Link») | Irlanda + EE.UU. | Metadatos de suscripción/pedido vía webhook | Política de privacidad Stripe + CCT + EU-US DPF + PCI-DSS |
| **Sentry (Functional Software, Inc.)** | Registro de errores | EE.UU. (opción EU disponible) | Stack traces + metadatos técnicos (PII scrubbing activo) | DPA Sentry + CCT |
| **GitHub** (Microsoft Corp.) | Webhooks de versionado (solo admin) | EE.UU. | Sin PII de usuario | DPA Microsoft + CCT |

### Transferencias fuera de la UE
Las transferencias a EE.UU. (Google, Replicate, FAL, Stripe, Sentry, GitHub) se rigen por las **Cláusulas Contractuales Tipo** (Decisión de la Comisión (UE) 2021/914) y, en su caso, por el **Marco de Privacidad de Datos UE-EE.UU.** (https://www.dataprivacyframework.gov/).

---

## 5. Plazos de conservación

| Dato | Duración |
|------|----------|
| Cuenta (`auth.users` + `profiles`) | Mientras la cuenta esté activa. Anonimización tras inactividad prolongada — recomendación EDPB ≈ 24-36 meses. |
| Fotos originales (Storage) | Máximo 90 días tras el último uso, salvo conservación explícita. |
| Fotos mejoradas (Storage) | 365 días como máximo, salvo exportación por el usuario. La eliminación se aplica mediante controles técnicos de retención, que pueden incluir operaciones de limpieza controladas manualmente y registradas con fines de conformidad. |
| Historial de retoques (`history`) | Mientras la cuenta esté activa, con limpiezas automáticas anticipadas: las sesiones sin resultado seleccionado se eliminan tras 30 días; el historial de cuentas gratuitas/inactivas se elimina tras 180 días de inactividad; o antes, según su preferencia de eliminación automática si la ha configurado. Eliminación en cascada al borrar la cuenta, en la medida en que sea técnicamente posible. |
| Marcadores biométricos (`characters`) | Mientras Character Lock esté activo para ese personaje. Eliminación inmediata al retirar el consentimiento, eliminar el personaje o eliminar la cuenta. |
| **Foto de referencia del personaje** (Supabase Storage) | Mientras exista el personaje. Eliminación inmediata en cascada al eliminar el personaje o la cuenta. |
| **Créditos utilizables** | **24 meses** desde la compra (cf. TdS artículo 3.5). |
| **Registros de transacciones financieras** (`credit_transactions`: importe, fecha, identificadores de pedido/suscripción Stripe) | **10 años** — obligación contable portuguesa (Código IRC). Al eliminar su cuenta, estos registros son **anonimizados** y conservados en forma pseudoanonimizada para cumplir esta obligación legal (Art. 17.3.b RGPD). |
| Logs técnicos Sentry | 30 a 90 días (retención Sentry). |
| Browser fingerprint (lado cliente) | Máximo 13 meses (recomendación EDPB armonizada). |
| Registros internos de auditoría de eliminación y retención (auditoría de purgas) | 24 meses — utilizados con fines de conformidad, seguridad y rendición de cuentas; pueden contener su identificador de usuario. |

> **Excepciones de conservación**: algunos datos pueden conservarse más allá de los plazos indicados cuando sea necesario para la prevención del fraude, la seguridad del Servicio, la gestión de litigios o el cumplimiento de obligaciones legales (en particular contables — véanse las líneas correspondientes de la tabla).

---

## 6. Seguridad (Art. 32 RGPD)

- **Cifrado**: TLS 1.3 en tránsito; cifrado en reposo gestionado por Supabase.
- **Autenticación**: hashing de contraseñas bcrypt + JWT firmado para las sesiones.
- **Aislamiento**: Row-Level Security (RLS) en el 100 % de las tablas con datos personales.
- **Atomicidad financiera**: operaciones de créditos protegidas por `SELECT FOR UPDATE` (anti-doble débito).
- **Control de acceso**: solo los administradores (`role = 'admin'`) acceden a las tablas de administración.
- **Supervisión**: circuit breakers y logs Sentry sin captura de PII de usuario.

---

## 7. Propiedad de las imágenes

- Las **fotos originales que carga** siguen siendo de su entera propiedad.
- Las **fotos mejoradas generadas por el Servicio** son también de su propiedad: usted obtiene una licencia mundial, perpetua, transferible y exclusiva sobre el resultado del retoque para uso personal o comercial.
- GlowRate **nunca reutiliza** sus fotos para entrenar sus modelos ni las muestra públicamente, salvo consentimiento explícito a través de la cola de moderación.

---

## 8. Cookies y rastreadores (ePrivacy + Lei n.º 41/2004)

GlowRate utiliza los siguientes tipos de rastreadores:

| Tipo | Ejemplos | ¿Consentimiento requerido? |
|------|----------|---------------------------|
| **Estrictamente necesarios** | Sesión, preferencias de idioma, carrito de créditos | No (exento ePrivacy) |
| **Medición de audiencia** | Analytics (Google Analytics 4) | **Sí** |
| **Identificador de seguimiento no cookie** | Browser fingerprint (canvas + UA + pantalla + zona horaria, hasheado) | **Sí** |
| **Tercero de pago** | Cookies de Stripe (Checkout / Link) en la página de pago alojada | **Sí** (incluido en el consentimiento de pago) |

Puede en cualquier momento:
- Aceptar o rechazar todos o parte de los rastreadores a través del **banner de cookies** mostrado en su primera visita
- Modificar su elección desde el enlace «Gestionar cookies» en el pie de página

El consentimiento se almacena en el LocalStorage de su navegador (clave `glowrate_cookie_consent`).

---

## 9. Sus derechos (Art. 15 a 22 RGPD + Lei 58/2019)

En cualquier momento, desde su cuenta o por email a `privacy@glowrate.io`, puede:

| Derecho | Cómo ejercerlo |
|---------|----------------|
| **Acceso** (Art. 15) | Perfil + Historial visibles directamente en la aplicación |
| **Rectificación** (Art. 16) | Modificar su perfil en `Configuración` |
| **Supresión / Derecho al olvido** (Art. 17) | Botón «Eliminar mi cuenta y mis datos» en `Perfil` — eliminación inmediata de: cuenta, perfil, fotos Storage, marcadores biométricos, historial. Los **registros de transacciones financieras** son **anonimizados** y conservados 10 años por obligación contable portuguesa (Art. 17.3.b RGPD). La eliminación de una entrada individual del historial también elimina, en la medida en que sea técnicamente posible, las imágenes almacenadas asociadas. |
| **Limitación** (Art. 18) | Previa solicitud a `privacy@glowrate.io` |
| **Portabilidad** (Art. 20) | Exportación ZIP (fotos) + JSON (datos) previa solicitud a `privacy@glowrate.io` |
| **Oposición** (Art. 21) | Desactivar analytics via banner de cookies + desactivar Character Lock en `Configuración` |
| **Retirada del consentimiento** (Art. 7.3) | Banner de cookies + desactivar Character Lock + eliminación de cuenta |
| **Reclamación ante la autoridad de control** | **CNPD** — https://www.cnpd.pt/ — puede presentar una reclamación en cualquier momento. Los residentes de otros Estados miembros UE también pueden contactar su autoridad nacional (mecanismo de ventanilla única, Art. 56 RGPD). |

**Plazo de respuesta**: máximo 1 mes (Art. 12.3 RGPD).

---

## 10. Menores

El Servicio está prohibido para menores de 16 años (Art. 8 RGPD + Lei 58/2019 Art. 16). Si detectamos que una cuenta pertenece a un menor de 16 años sin consentimiento parental, la cuenta será suspendida y los datos eliminados (transacciones financieras anonimizadas).

---

## 11. Transparencia sobre la IA generativa (Reglamento IA 2024)

GlowRate utiliza modelos de inteligencia artificial generativa (Google Gemini, modelos via Replicate, FAL Inc.). De conformidad con el artículo 50 del Reglamento (UE) 2024/1689 (Reglamento IA):
- Las imágenes generadas por GlowRate son **contenido generado por IA** y pueden contener marcado técnico (marca de agua / metadatos SynthID) cuando el modelo fuente los genera.
- La IA puede producir resultados inesperados o imperfectos. GlowRate no puede ser considerado responsable de un resultado de IA considerado insatisfactorio — vea los Términos de Servicio.

---

## 12. Delegado de Protección de Datos (DPD)

El Delegado de Protección de Datos (DPD) será designado en cuanto se alcancen los umbrales previstos en el **Art. 37 RGPD** y la **Lei n.º 58/2019** (en particular en caso de tratamiento biométrico sistemático a gran escala). Hasta entonces, cualquier solicitud relativa a la protección de datos puede dirigirse a `privacy@glowrate.io`.

---

## 13. Usuarios internacionales

GlowRate se edita desde Portugal y cumple con el **RGPD (UE)** y la **Lei n.º 58/2019**. El Servicio es accesible en todo el mundo.

- **Residentes UE**: sus datos gozan plenamente de las garantías del RGPD. **La autoridad principal es la CNPD (Portugal)** en virtud del mecanismo de ventanilla única (Art. 56 RGPD).
- **Residentes del Reino Unido**: sus datos están protegidos de manera equivalente por el **UK GDPR**. Puede ejercer sus derechos a través de la **Information Commissioner's Office (ICO)** — https://ico.org.uk/.
- **Residentes de California (EE.UU.)**: se beneficia de los derechos adicionales del **California Consumer Privacy Act (CCPA)**. Envíe su solicitud CCPA a `privacy@glowrate.io` con el asunto «CCPA Request».
- **Otros residentes**: sus datos son tratados según los estándares del RGPD a título de protección voluntaria.

---

## 14. Modificaciones de esta política

Cualquier cambio material será notificado por email a los usuarios activos al menos 30 días antes de su entrada en vigor. La versión actual siempre está accesible desde el pie de página del Servicio.

---

*GlowRate — Política de Privacidad v1.4 — 13 de junio de 2026*
