# Términos de Servicio — GlowRate

**Última actualización: 7 de julio de 2026**
**Versión: 1.4 — Pago web migrado a Stripe Managed Payments (Stripe = Merchant of Record, ventas «Sold through Link»)**

---

## 1. Identidad del editor (Decreto-Lei n.º 7/2004, art. 4)

De conformidad con el **Decreto-Lei n.º 7/2004** (comercio electrónico en Portugal), el editor del Servicio es:

- **Operador del Servicio**: Antoni D'Acampora (persona física)
- **Establecimiento**: Portugal
- **Email de contacto**: `support@glowrate.io`
- **Email de privacidad**: `privacy@glowrate.io`

---

## 2. Objeto

Los presentes Términos de Servicio (en adelante «**TdS**») rigen el acceso y el uso del servicio **GlowRate** (en adelante «**el Servicio**»), publicado por Antoni D'Acampora. El Servicio permite la mejora estética de fotografías mediante inteligencia artificial.

El uso del Servicio implica la aceptación plena e incondicional de los presentes TdS y de la [Política de Privacidad](./PRIVACY_POLICY.es.md).

---

## 3. Acceso al Servicio

### 3.1 Requisitos de edad
El Servicio está reservado a personas de al menos **16 años** (RGPD Art. 8 + Lei 58/2019 Art. 16). Todo usuario menor debe obtener el acuerdo explícito de sus representantes legales.

### 3.2 Creación de cuenta
La creación de una cuenta requiere una dirección de correo electrónico válida y una contraseña de al menos 8 caracteres. El usuario garantiza la exactitud de la información proporcionada y se compromete a mantener la confidencialidad de su contraseña.

### 3.3 Nivel gratuito y abuso
GlowRate ofrece un número limitado de créditos gratuitos en el registro. Cualquier abuso comprobado (cuentas múltiples, evasión de fingerprint, scripts automatizados) conlleva la suspensión inmediata de la cuenta sin reembolso.

---

## 4. Sistema de créditos

### 4.1 Naturaleza jurídica
Los créditos de GlowRate son **unidades de servicio prepagadas**, no monetarias, no reembolsables excepto en casos legales (cf. artículo 7).

### 4.2 Adquisición de créditos
Los créditos pueden obtenerse:
- **Gratuitamente**: 12 créditos de inicio en el registro (asignación única)
- **Mediante tarjetas de regalo (gift cards)**: códigos válidos hasta la fecha de expiración indicada
- **Mediante códigos promocionales**: descuento en compras de créditos
- **A través de Stripe** (pago web seguro — Stripe Managed Payments): suscripciones y compras de créditos boost

Para las compras web, Stripe actúa como **Merchant of Record**: las compras aparecen como «Sold through Link» en el recibo y en su extracto bancario (LINK.COM*). Stripe cobra el pago, emite el recibo y la factura, calcula, recauda y remite el IVA aplicable, y procesa los reembolsos y contracargos relacionados con el pago. GlowRate sigue siendo el proveedor del Servicio y su interlocutor para su ejecución. Puede gestionar sus pedidos, suscripciones y métodos de pago a través del portal de cliente del Servicio o vía link.com.

### 4.3 Consumo
Cada operación consume un número de créditos mostrado antes de la confirmación. Las operaciones confirmadas son **definitivas** salvo en los casos de reembolso automático listados a continuación.

### 4.4 Política de restauración de créditos y reembolso
Los créditos se consumen cuando una solicitud de generación se procesa con éxito.

**Restauración automática de créditos** (solo fallos técnicos):
| Caso | Límite | Referencia técnica |
|------|--------|-------------------|
| Generación inicial sin ninguna variante utilizable entregada (fallo técnico) | Hasta 20 créditos | `refund_credits_sse_failure` |
| Refinamiento de pago sin resultado entregado | Importe exactamente debitado, hasta 80 créditos | `refund_credits_refinement` |
| Auto-Pilot: ahorros desencadenados por el sistema | Hasta 15 créditos | `refund_credits_autopilot` |

Los resultados generados por IA pueden variar. La insatisfacción relacionada con el estilo, la calidad, la semejanza o el resultado subjetivo **no** constituye un caso de restauración automática de créditos o reembolso.

Las operaciones que no consumen créditos, así como las cuentas de prueba o de administración, no dan lugar a ninguna restauración automática de créditos.

Los reembolsos en efectivo, los reembolsos de suscripción y las disputas de facturación excepcionales se examinarán caso por caso. Contacte support@glowrate.io para abrir una solicitud.

### 4.5 Validez de los créditos
Los créditos se dividen en tres categorías distintas con sus propias reglas de validez:

- **Créditos de inicio**: los 12 créditos otorgados a las nuevas cuentas gratuitas en el registro son una asignación única. No se renuevan automáticamente de forma semanal o mensual.
- **Créditos de suscripción**: los créditos incluidos en una suscripción activa están vinculados al derecho de la suscripción. Pueden restablecerse, expirar o quedar no disponibles cuando la suscripción finalice, se cancele o expire.
- **Créditos boost**: los créditos comprados por separado (paquetes boost) son distintos de los créditos de inicio y suscripción. Pueden permanecer disponibles después del fin de una suscripción, sujeto a las condiciones mostradas en el momento de la compra y los límites técnicos indicados en la aplicación.

Los correspondientes registros de transacciones financieras se conservan **10 años** (obligación contable portuguesa — Código IRC) — véase [Política de Privacidad](./PRIVACY_POLICY.es.md) artículo 5.

### 4.6 Cancelación de suscripción y reembolsos

Las suscripciones pueden cancelarse a través del flujo de cancelación disponible en el Servicio o mediante el proveedor de pago (checkout / portal del cliente). La cancelación detiene las renovaciones futuras, pero no da lugar automáticamente al reembolso del período de facturación ya iniciado, salvo que lo exija la ley aplicable o se indique expresamente en el momento del pago.

Cuando sea técnicamente compatible, las ventajas de la suscripción permanecen disponibles hasta el final del período de facturación pagado tras la cancelación, salvo suspensión de la cuenta por incumplimiento de estas condiciones. Los créditos de suscripción están vinculados al derecho de la suscripción activa y pueden reiniciarse, expirar o dejar de estar disponibles cuando la suscripción finaliza, se cancela, expira, se reembolsa o se termina (véase el artículo 4.5).

El tiempo de suscripción no utilizado, los créditos de suscripción no utilizados, la falta de uso del Servicio o la insatisfacción con los resultados generados por IA no dan derecho automáticamente a un reembolso en efectivo prorrateado.

Los cargos duplicados, cargos incorrectos, pagos fallidos capturados por error u otros errores de facturación pueden corregirse o reembolsarse tras la revisión del soporte. Las solicitudes excepcionales de reembolso de suscripción — incluida la indisponibilidad prolongada del Servicio que afecte materialmente a una suscripción de pago (véase el artículo 9) — se examinan caso por caso.

Si una cuenta es suspendida o cerrada por incumplimiento de estas condiciones, contenido prohibido, abuso, fraude, abuso de contracargos o elusión de los límites técnicos, no se debe ningún reembolso, salvo que la ley imperativa disponga lo contrario.

Los reembolsos, cuando se aprueban, se procesan a través del método de pago original / el proveedor de pago, cuando sea técnicamente posible.

Nada en este artículo limita los derechos imperativos del consumidor, incluidos los derechos de desistimiento descritos en el artículo 7.

---

## 5. Propiedad intelectual

### 5.1 Fotos originales
El usuario **conserva la totalidad de los derechos** sobre las fotos que carga. Al cargar, declara poseer todos los derechos necesarios (autor, personas fotografiadas, marcas visibles).

### 5.2 Fotos mejoradas
**Las imágenes generadas por el Servicio pertenecen íntegramente al usuario.** GlowRate concede al usuario una licencia mundial, perpetua, transferible y exclusiva sobre el resultado del retoque para cualquier uso personal o comercial.

### 5.3 Reutilización por parte de GlowRate
GlowRate **nunca reutiliza** fotos para entrenar sus modelos. Ninguna foto se hace pública a menos que el usuario envíe expresamente su contenido a la cola de moderación comunitaria (`moderation_queue`).

### 5.4 Marca GlowRate
El nombre «GlowRate», el logotipo, la identidad visual y los elementos gráficos asociados siguen siendo propiedad exclusiva del editor. Cualquier reproducción no autorizada está prohibida.

---

## 6. Compromisos del usuario

El usuario se compromete a no:
- Cargar contenido ilícito, difamatorio, pornográfico, pedopornográfico o que viole derechos de terceros
- Utilizar el Servicio para crear deepfakes dañinos o suplantar la identidad de terceros (cf. artículo 12)
- Intentar eludir los límites técnicos del Servicio (rate limits, fingerprint, RLS)
- Revender o redistribuir créditos o funcionalidades del Servicio
- Realizar ingeniería inversa o extracción masiva de datos

Cualquier infracción conlleva **suspensión inmediata** sin previo aviso.

---

## 7. Derecho de desistimiento (consumidores UE — Decreto-Lei n.º 24/2014)

### 7.1 Principio (Direito de Livre Resolução)
De conformidad con el **artículo 10 del Decreto-Lei n.º 24/2014, de 14 de febrero** (transposición portuguesa de la Directiva 2011/83/UE), el consumidor dispone de un **plazo de 14 días consecutivos** para ejercer su derecho de libre resolución (desistimiento) a partir de la fecha de celebración del contrato (compra de créditos, packs boost o suscripción a un plan elegible), sin necesidad de justificación.

### 7.2 Excepción (artículo 17 DL 24/2014)
No obstante, este derecho **no se aplica, o puede reducirse proporcionalmente**, en la medida en que créditos, créditos boost, ventajas de suscripción o servicios digitales ya hayan sido **proporcionados, utilizados o consumidos** durante el plazo de desistimiento, cuando el usuario haya dado su **acuerdo expreso previo** en soporte duradero para la ejecución inmediata del Servicio y reconocido que perdería su derecho de desistimiento en la medida de la prestación efectivamente proporcionada.

En el momento de la compra, se presentará una casilla de verificación separada:
> ☐ Solicito la ejecución inmediata del Servicio y reconozco que pierdo mi derecho de desistimiento por los créditos efectivamente consumidos (artículo 17 DL 24/2014).

### 7.3 Ejercicio
Para ejercer su derecho, el consumidor puede enviar un email a `support@glowrate.io` o utilizar el formulario dedicado en `Configuración > Ayuda`. El reembolso se efectuará en un plazo de 14 días desde la recepción de la solicitud, por el mismo medio de pago utilizado inicialmente (artículo 12 DL 24/2014).

---

## 8. Responsabilidad — IA & Alucinaciones

### 8.1 Naturaleza no determinista
GlowRate se basa en modelos de inteligencia artificial generativa (Google Gemini, modelos via Replicate). Estos modelos producen resultados **no deterministas**: la misma imagen fuente puede generar resultados diferentes en cada ejecución.

### 8.2 Límites de la IA
A pesar de nuestros esfuerzos (Quantum Scoring, Biometric Locks, Identity Pass), la IA puede:
- Producir artefactos visuales inesperados («alucinaciones»)
- No comprender ciertas instrucciones complejas
- Fallar con fotos muy degradadas (ruido, desenfoque extremo, sobrexposición)
- Modificar marginalmente la fidelidad de identidad (categoría «stylistic tolerance» en modo Creative)

### 8.3 Exoneración
GlowRate **no puede ser considerado responsable** de un resultado de IA considerado insatisfactorio. Los reembolsos automáticos (cf. artículo 4.4) cubren casos de **fallo técnico** (avería, error de API). La mera insatisfacción estética no da derecho a reembolso, salvo apreciación discrecional de nuestro soporte.

### 8.4 Responsabilidad del usuario
El usuario es **el único responsable** de:
- El uso que hace de las imágenes generadas
- El respeto de los derechos de terceros (modelos, marcas visibles, etc.)
- La conformidad del contenido con la legislación aplicable (en particular en materia de deepfakes)

---

## 9. Disponibilidad del Servicio

GlowRate se esfuerza por garantizar una disponibilidad 24/7 pero no garantiza una ausencia total de interrupciones (mantenimiento, fallo de terceros Gemini/Replicate, ataque DDoS). En caso de indisponibilidad prolongada (> 24h), los créditos consumidos durante ese período se reembolsan a petición.

---

## 10. Datos personales

El tratamiento de datos personales se rige por la [Política de Privacidad](./PRIVACY_POLICY.es.md), conforme al **RGPD** y a la **Lei n.º 58/2019**. En particular:
- El usuario puede **eliminar su cuenta en cualquier momento** desde `Perfil > Eliminar mi cuenta` (efecto inmediato sobre la cuenta, el perfil, las fotos Storage — incluidas las imágenes asociadas al historial, en la medida en que sea técnicamente posible — y los marcadores biométricos).
- Para las cuentas gratuitas o inactivas, el historial de retoques puede eliminarse automáticamente tras **180 días de inactividad**, y las sesiones sin resultado seleccionado tras **30 días** — véase la [Política de Privacidad](./PRIVACY_POLICY.es.md) artículo 5.
- Los **registros de transacciones financieras** son **anonimizados** (identificador de usuario eliminado) y conservados 10 años para la obligación contable portuguesa (Código IRC).
- El tratamiento de marcadores biométricos («Character Lock») es **estrictamente opt-in** y revocable en cualquier momento.

---

## 11. Modificaciones de los TdS

GlowRate se reserva el derecho de modificar los presentes TdS. Cualquier modificación material se notificará por email con un preaviso de **30 días**. El usuario tiene entonces derecho a cancelar su cuenta sin costes si rechaza las nuevas condiciones.

---

## 12. Contenido IA & deepfakes (Art. 50 Reglamento IA 2024)

De conformidad con el Reglamento (UE) 2024/1689 («Reglamento IA»):
- Las imágenes generadas por GlowRate constituyen **contenido generado por inteligencia artificial**
- Cuando el modelo fuente aplica una marca (watermark, SynthID Google), GlowRate preserva dicha marca
- El usuario se prohíbe utilizar el Servicio para crear imágenes engañosas que representen a personas reales sin su consentimiento

---

## 12.1 Política de moderación de contenido

### Contenidos estrictamente prohibidos

GlowRate prohíbe categóricamente:

**Menores (personas menores de 18 años)**
- Cargar o generar imágenes de menores con fines de mejora estética o modificación
- Utilizar el Servicio para procesar cualquier contenido que implique a una persona cuya edad estimada sea inferior a 18 años
- En caso de detección de un rostro menor, la generación se rechaza automáticamente
- Esta verificación se basa en un análisis automatizado de la imagen antes del procesamiento (estimación de una franja de edad aparente — sin identificación biométrica, sin identificación única de la persona); cuando una imagen se bloquea antes del procesamiento en el flujo normal, no se debita ningún crédito

**Personalidades públicas y celebridades**
- Crear imágenes no consentidas de personalidades públicas, políticos, artistas o celebridades
- Generar deepfakes con fines de suplantación de identidad, difamación o manipulación política
- Utilizar imágenes de terceros sin su consentimiento explícito

**Contenido íntimo no consentido (NCII)**
- Crear imágenes íntimas o sexualizadas no consentidas de personas reales
- Modificar fotos para representar a personas en situaciones sexuales sin su consentimiento

### Denuncias

Para denunciar contenido inapropiado:
- **In-app**: botón 🚩 disponible desde los resultados de generación
- **Email**: `support@glowrate.io` — plazo de gestión: 48 horas hábiles
- **Urgencia** (CSAM): denuncia inmediata a las autoridades competentes (INHOPE red internacional)

GlowRate se reserva el derecho de suspender inmediatamente cualquier cuenta en infracción, sin previo aviso ni reembolso.

---

## 13. Ley aplicable y jurisdicción

Los presentes TdS se rigen por el **derecho portugués** (Direito português). Cualquier litigio está sometido al **Tribunal Judicial da Comarca de Lisboa** (Portugal), sin perjuicio de las disposiciones imperativas aplicables a los consumidores (que pueden recurrir a los tribunales de su domicilio, de conformidad con el Reglamento Bruselas I bis 1215/2012).

### 13.1 Mediación y arbitraje de consumo
Antes de cualquier litigio, las partes se comprometen a buscar una solución amistosa. El consumidor también puede recurrir a un mecanismo alternativo de resolución de litigios (artículo 18 DL 24/2014 + Lei n.º 144/2015):

- **CIAB** — Centro de Informação, Mediação e Arbitragem de Conflitos de Consumo: https://www.ciab.pt/
- **CNIACC** — Centro Nacional de Informação e Arbitragem de Conflitos de Consumo: https://www.cniacc.pt/
- **Plataforma europea de resolución de litigios en línea** (RLL): https://ec.europa.eu/consumers/odr/

---

## 14. Contacto

- **Soporte**: `support@glowrate.io`
- **Privacidad / RGPD**: `privacy@glowrate.io`
- **Aviso legal e identidad del editor**: pie de página de la aplicación + sección 1 anterior
