# Registro de Actividades de Tratamiento — GlowRate

**Artículo 30 RGPD + Lei n.º 58/2019 — Mantenido por el Responsable del Tratamiento**
**Última actualización: 7 de julio de 2026 | Versión 1.5 — Migración de pagos a Stripe Managed Payments (Stripe = Merchant of Record)**

---

## Identidad del Responsable del Tratamiento

- **Servicio**: GlowRate
- **Responsable del tratamiento**: Antoni D'Acampora (persona física)
- **Establecimiento**: Portugal
- **Contacto**: `privacy@glowrate.io`
- **DPD**: a designar si se alcanzan los umbrales del Art. 37 RGPD + Lei 58/2019 Art. 9. Mientras tanto, contacto vía `privacy@glowrate.io`.
- **Representante UE**: no requerido (el editor está establecido en la UE — Portugal)
- **Autoridad de control competente**: **CNPD** (Comissão Nacional de Proteção de Dados) — https://www.cnpd.pt/

---

## Tratamiento n.º 1 — Gestión de cuentas de usuario

| Campo | Valor |
|-------|-------|
| **Finalidad** | Creación de cuenta, autenticación, gestión del perfil de usuario |
| **Base legal** | Ejecución del contrato (Art. 6.1.b RGPD) |
| **Categorías de datos** | Email, contraseña (hasheada), nombre de usuario, idioma, fecha de nacimiento, país |
| **Categorías de personas** | Usuarios registrados |
| **Destinatarios** | Editor GlowRate (interno); Supabase Inc. (subprocesador de alojamiento) |
| **Transferencias fuera de la UE** | No (Supabase EU Frankfurt) |
| **Duración de conservación** | Mientras la cuenta esté activa; anonimización tras inactividad prolongada (recomendación EDPB ≈ 24-36 meses). |
| **Medidas de seguridad** | TLS 1.3, hash bcrypt, RLS PostgreSQL, JWT firmado |

---

## Tratamiento n.º 2 — Mejora de fotos por IA

| Campo | Valor |
|-------|-------|
| **Finalidad** | Generación de versiones mejoradas de fotos cargadas |
| **Base legal** | Ejecución del contrato (Art. 6.1.b RGPD) |
| **Categorías de datos** | Fotos cargadas, prompts generados, puntuaciones quantum |
| **Categorías de personas** | Usuarios registrados |
| **Destinatarios** | Google LLC (Gemini); Replicate Inc. (Nano Banana, FLUX); FAL Inc. fal.ai (fallback de generación); Supabase (Storage) |
| **Transferencias fuera de la UE** | Sí — EE.UU. (Google US, Replicate US, FAL US) |
| **Garantías de transferencia** | Cláusulas Contractuales Tipo (CCT 2021/914); Marco de Privacidad de Datos UE-EE.UU. cuando sea aplicable |
| **Duración de conservación** | Fotos originales: 90 días máx.; Fotos mejoradas: 365 días máx. (eliminación aplicada mediante controles técnicos de retención, que actualmente incluyen operaciones de limpieza controladas manualmente y auditadas, a la espera de la automatización completa); Historial: limpiezas automáticas anticipadas — sesiones sin resultado seleccionado tras 30 días, cuentas gratuitas/inactivas tras 180 días de inactividad, o preferencia del usuario `auto_delete_days` (medida de minimización, Art. 5.1.c); eliminación en cascada al borrar la cuenta. La eliminación se activa a nivel de aplicación; las copias de seguridad y reglas de ciclo de vida de Supabase pueden prolongar la retención a nivel de infraestructura. |
| **Medidas de seguridad** | TLS 1.3 en tránsito; cifrado en reposo Supabase; RLS en tabla `history`; sin reutilización para entrenamiento. **Retención aplicada mediante**: purga automática diaria del historial (pg_cron → `purge_expired_history`, con función de previsualización de solo lectura `purge_expired_history_preview`); limpieza de Storage en modo dry-run por defecto, ejecución destructiva únicamente manual bajo autorización fuerte (service-role + secreto) — **sin eliminación automatizada de Storage**; registro de auditoría de eliminaciones (`data_purge_audit`) con fines de rendición de cuentas (conservado 24 meses). |

---

## Tratamiento n.º 3 — Character Lock multi-personaje (marcadores biométricos + foto de referencia)

| Campo | Valor |
|-------|-------|
| **Finalidad** | Preservación de la identidad visual entre sesiones de retoque + generación de nuevas imágenes desde el perfil de un personaje (Magic Transform B.2) |
| **Base legal** | **Consentimiento explícito y específico por personaje** (Art. 6.1.a + Art. 9.2.a RGPD + Lei 58/2019 Art. 9 — dato sensible) |
| **Categorías de datos** | (1) Marcadores agregados por personaje: tono de piel, género, rango de edad, puntuación de identidad, ventana deslizante de las últimas 5 detecciones; (2) **Foto de referencia** por personaje (1 foto, auto/user override); (3) URL de referencia de estilo y prompt de texto (opcional) |
| **Dato sensible Art. 9** | **SÍ — doble sensibilidad**: el tono de piel puede revelar el origen étnico Y la foto de referencia es un dato biométrico en sentido estricto |
| **Categorías de personas** | Usuarios registrados que han activado explícitamente Character Lock para al menos un personaje (`gdpr_consent_given = true` en `characters`) |
| **Límite por usuario** | 5 personajes máximo |
| **Destinatarios** | Editor GlowRate (interno); Supabase (alojamiento BD + Storage cifrado); Google Gemini + Replicate + FAL Inc. (análisis + generación, foto de referencia transmitida via URL firmada durante la inferencia) |
| **Transferencias fuera de la UE** | Sí — la foto de referencia pasa por Google US (Gemini), Replicate US y FAL US durante las generaciones «desde personaje» y sinergia. Cubiertas por CCT 2021/914 + EU-US DPF |
| **Duración de conservación** | Mientras el personaje exista Y Character Lock esté activado para ese personaje; eliminación inmediata (Storage + BD en cascada) al revocar el consentimiento, eliminar el personaje o eliminar la cuenta |
| **Medidas de seguridad** | RLS estricta (`auth.uid() = user_id` en `characters` + RLS bucket Storage privado); **sin embedding facial** almacenado; URL firmada 1h para acceso a foto de referencia; consentimiento con marca de tiempo por personaje (`gdpr_consent_date`); modo de mayoría window=5; Anti-Drift Guard universal (cambio de género + salto de edad radical bloqueados) |
| **EIPD** | **Reforzada** — se recomienda EIPD formal antes de la producción pública por el almacenamiento de la foto de referencia (Art. 9 estricto). DPD obligatorio si scale > 1000 usuarios activos con Character Lock + foto de referencia (Lei 58/2019 Art. 9) |

---

## Tratamiento n.º 4 — Pago, suscripciones y facturación (Stripe)

| Campo | Valor |
|-------|-------|
| **Finalidad** | Compra de créditos y gestión de suscripciones a través de Stripe Managed Payments (Stripe = Merchant of Record, ventas «Sold through Link») |
| **Base legal** | Ejecución del contrato (Art. 6.1.b); Obligación legal (Art. 6.1.c) para conservación contable |
| **Categorías de datos** | Identificadores de pedido y suscripción Stripe, plan/variante, ciclo de facturación, estado, importe, divisa, fecha (sin número de tarjeta almacenado en GlowRate) |
| **Categorías de personas** | Usuarios que han realizado una compra o suscrito una suscripción |
| **Destinatarios** | Stripe (Stripe Payments Europe, Ltd — IE / Stripe, Inc. — US) — Merchant of Record vía Link: gestiona tarjetas, IVA (cálculo, recaudación, remisión), reembolsos, contracargos, actuando como responsable del tratamiento independiente; Autoridade Tributária e Aduaneira en caso de control |
| **Transferencias fuera de la UE** | Sí — Stripe, Inc. US (CCT 2021/914 + EU-US DPF) |
| **Duración de conservación** | **10 años** (obligación contable portuguesa — Código IRC + Decreto Regulamentar). Al borrar la cuenta: anonimización (enlace `user_id` eliminado) y conservación pseudoanonimizada para cumplir esta obligación legal (Art. 17.3.b RGPD). |
| **Medidas de seguridad** | PCI-DSS compliance en Stripe; sin datos de tarjeta almacenados en GlowRate; webhooks firmados Stripe (verificación de firma) |

---

## Tratamiento n.º 5 — Seguridad, anti-abuso, fingerprint

| Campo | Valor |
|-------|-------|
| **Finalidad** | Limitación del fraude del nivel gratuito, prevención de abusos |
| **Base legal** | Interés legítimo (Art. 6.1.f); Consentimiento (Art. 6.1.a) para el browser fingerprint |
| **Categorías de datos** | Dirección IP (transitoria), user-agent, browser fingerprint hasheado (canvas + UA + pantalla + zona horaria) |
| **Categorías de personas** | Todos los visitantes y usuarios |
| **Destinatarios** | Editor GlowRate; Sentry (logs) |
| **Transferencias fuera de la UE** | Sentry US (CCT) |
| **Duración de conservación** | IP: logs Edge Functions Supabase ~30 días; Fingerprint LocalStorage: máx. 13 meses |
| **Medidas de seguridad** | Hash djb2 del fingerprint (no reversible), scrubbing PII Sentry, header `X-Device-FP` solo en servidor |

---

## Tratamiento n.º 6 — Medición de audiencia (Analytics)

| Campo | Valor |
|-------|-------|
| **Finalidad** | Estadísticas de uso, mejora UX |
| **Base legal** | Consentimiento (Art. 6.1.a — Lei n.º 41/2004 Art. 5 + EDPB Guidelines 03/2022) |
| **Categorías de datos** | Eventos anonimizados (`glow_up_start`, `variant_selected`, `refine_clicked`), recorrido UI, duración de sesión |
| **Categorías de personas** | Usuarios que hayan consentido vía el banner de cookies |
| **Destinatarios** | Google Analytics 4 (Google LLC) |
| **Transferencias fuera de la UE** | Sí — EE.UU. (CCT + DPF) |
| **Duración de conservación** | 14 meses (parámetro GA4 por defecto) |
| **Medidas de seguridad** | Anonimización de IP activada; sin identificadores directos enviados; carga condicionada al consentimiento |

---

## Tratamiento n.º 7 — Logs técnicos y depuración

| Campo | Valor |
|-------|-------|
| **Finalidad** | Detección y corrección de incidentes técnicos |
| **Base legal** | Interés legítimo (Art. 6.1.f) |
| **Categorías de datos** | Stack traces, ruta de solicitud, user-agent, código de error (sin cuerpo de solicitud sensible) |
| **Categorías de personas** | Todos los usuarios en caso de error de aplicación |
| **Destinatarios** | Sentry (Functional Software, Inc.) |
| **Transferencias fuera de la UE** | Sí — EE.UU. (CCT) |
| **Duración de conservación** | 30 a 90 días (retención Sentry) |
| **Medidas de seguridad** | PII scrubbing activo (`beforeSend` filtra emails, tokens, IPs en claro) |

---

## Tratamiento n.º 8 — Moderación comunitaria (opt-in)

| Campo | Valor |
|-------|-------|
| **Finalidad** | Validación manual de contenidos enviados por usuarios |
| **Base legal** | Consentimiento (Art. 6.1.a) — envío voluntario a `moderation_queue` |
| **Categorías de datos** | Fotos enviadas, categoría, motivo de rechazo en su caso |
| **Destinatarios** | Moderadores (admin GlowRate) |
| **Transferencias fuera de la UE** | No |
| **Duración de conservación** | 30 días tras estado `approved`; inmediata si `rejected`; en cascada al borrar la cuenta |
| **Medidas de seguridad** | RLS usuario/admin; logs de moderación con marca de tiempo |

---

## Tratamiento n.º 9 — Filtrado de seguridad de contenidos (detección de imágenes de menores)

| Campo | Valor |
|-------|-------|
| **Finalidad** | Análisis automatizado de cada foto subida, antes del procesamiento, para aplicar la prohibición de imágenes que representen a menores (menos de 18 años), proteger a los menores y hacer cumplir las condiciones |
| **Base legal** | Interés legítimo (Art. 6.1.f — protección de menores, prevención de abusos); ejecución del contrato (Art. 6.1.b — aplicación de las condiciones) |
| **Categorías de datos** | Foto subida; resultado del análisis de seguridad (estimación categórica de franja de edad aparente). **Sin plantilla biométrica, sin identificación única de la persona — no se trata de una identificación biométrica** |
| **Categorías de personas** | Usuarios que suben fotos |
| **Destinatarios** | Google LLC (Gemini — análisis de visión); Supabase (infraestructura) |
| **Transferencias fuera de la UE** | Sí — Google US (CCT 2021/914 + EU-US DPF cuando sea aplicable) |
| **Duración de conservación** | El resultado del filtrado está vinculado al análisis correspondiente; no se constituye ningún perfil de seguridad dedicado. En el flujo normal, las imágenes bloqueadas antes del procesamiento no se conservan en el historial y no se debita ningún crédito |
| **Medidas de seguridad** | Bloqueo antes del procesamiento y antes del débito de créditos en el flujo normal; salvaguarda defensiva del lado del servidor en el momento de la generación; mensajes neutros presentados al usuario |

---

## Síntesis — Matriz de transferencias fuera de la UE

| Subprocesador | País | Datos | Garantía |
|---------------|------|-------|----------|
| Google LLC (Gemini) | US (+EU Vertex) | Fotos + metadatos | DPA Google + CCT 2021/914 + DPF |
| Replicate Inc. | US | Fotos + prompts | DPA Replicate + CCT |
| FAL Inc. (fal.ai) | US | Fotos (URL firmada temp.) + prompts | CCT aplicables |
| Stripe, Inc. (vía Stripe Payments Europe, Ltd — IE) | US | Identificadores suscripción/pedido + importe | Política privacidad Stripe + CCT + EU-US DPF + PCI-DSS |
| Sentry | US (opción EU) | Logs técnicos | DPA Sentry + CCT |
| Microsoft (GitHub) | US | Webhooks admin (sin PII de usuario) | DPA Microsoft + CCT |
| Supabase | EU (Frankfurt) | Todos los datos | DPA Supabase + alojamiento EU |

---

## Procedimiento en caso de violación de datos (Art. 33-34 RGPD + Lei 58/2019 Art. 26)

1. **Detección**: alertas Sentry + monitorización Supabase + notificación de usuario
2. **Evaluación**: equipo técnico en 12h para calificar el riesgo (bajo / medio / alto)
3. **Notificación CNPD**: en 72h si existe riesgo para derechos y libertades — formulario en línea https://www.cnpd.pt/comunicar-violacao/
4. **Notificación a usuarios**: sin demora si el riesgo es alto
5. **Documentación**: adición al registro interno de incidentes
