# Plan Extendido — Contexto, Objetivos y Roadmap Completo
## NOMI Marketplace

Este documento acompaña a `Plan_Implementacion_V1_MVP_NOMI.md`. Ahí se detalla qué se construye primero y cómo; aquí se explica **por qué**, qué viene después, y qué ajustes sugiero al plan de negocios y al manual de flujos original.

---

## 1. Contexto del proyecto (resumen)

NOMI busca resolver un problema concreto del comercio electrónico en Nicaragua: los canales actuales (Facebook Marketplace, Encuentra24, tiendas locales aisladas) no ofrecen pagos protegidos ni logística integrada, dejando toda la fricción y el riesgo en manos del comprador y el vendedor. La propuesta de NOMI es una plataforma que integra catálogo, pago protegido (escrow) y logística propia (riders con tracking GPS) en una sola experiencia, dirigida principalmente a MIPYMEs sin canal de venta digital y a consumidores en zonas urbanas con acceso a internet.

El diferenciador central no es solo "tener una app de marketplace", sino **la confianza operativa**: dinero retenido hasta confirmar entrega, visibilidad del envío en tiempo real, y soporte al cliente disponible. Esto tiene implicaciones técnicas directas: el escrow y el tracking no son "features opcionales", son el producto. Por eso ambos se mantienen en la V1 (ver plan de implementación), aun simplificados en su ejecución técnica.

---

## 2. Objetivo del producto y KPIs propuestos

El plan de negocios no define métricas de éxito explícitas más allá del objetivo general. Propongo un set inicial para poder evaluar la V1 objetivamente:

| KPI | Por qué importa | Cuándo medirlo |
|---|---|---|
| Vendedores con KYC aprobado | Mide si el embudo de onboarding de vendedor funciona | Primeras 4–8 semanas post-lanzamiento |
| GMV (valor bruto transaccionado) | Salud general del marketplace | Mensual |
| Tasa de pedidos completados sin disputa | Mide si el escrow/logística generan confianza real | Mensual |
| Tiempo promedio de entrega vs. estimado | Valida la promesa de logística confiable | Continuo |
| Tasa de reincidencia de compra (30/60/90 días) | Retención, más barato que adquisición | Trimestral |
| % de pedidos en efectivo vs. tarjeta | Informa prioridad de integraciones de pago digital | Mensual |

---

## 3. Evolución arquitectónica post-MVP

La V1 toma decisiones deliberadamente simples para llegar rápido a producción. La evolución esperada:

- **Tracking:** de polling REST cada 15–30s → canal WebSocket con Redis pub/sub para actualización verdaderamente en tiempo real, una vez el volumen de pedidos simultáneos lo justifique.
- **Liquidación de fondos:** de proceso manual (admin ejecuta transferencias) → integración directa con la pasarela/banco para desembolsos automáticos según el ciclo de liquidación diario.
- **KYC:** de revisión manual por un admin → verificación asistida (validación de documento vía servicio externo, y opcionalmente verificación biométrica/liveness) para escalar sin crecer el equipo de revisión al mismo ritmo que los vendedores.
- **Moderación de catálogo:** de revisión solo en publicación inicial → moderación asistida (reglas automáticas + revisión humana solo en casos marcados) conforme crezca el volumen de productos.
- **Backend:** el monolito modular de la V1 puede dividirse en servicios independientes (pagos, logística, catálogo) si el equipo o el tráfico crecen lo suficiente para justificar esa complejidad operativa. No antes.

---

## 4. Roadmap de funcionalidades diferidas

### Fase 2 — Post-lanzamiento inmediato (primeros meses de operación)

- **Resolución de disputas completa:** chat comprador-vendedor-admin, subida de evidencia fotográfica, plazos formales de resolución, historial de disputas por vendedor (input para su reputación).
- **Pago automático a vendedores y riders:** integración con API bancaria o de la pasarela para liquidaciones sin intervención manual.
- **Vista previa de ficha de producto** antes de publicar.
- **Alertas de stock bajo** configurables por el vendedor.
- **Acciones masivas** (multi-selección) sobre productos en el panel de vendedor.
- **Historial de rendimiento / analítica** por producto y por vendedor (ventas del mes, calificación promedio).
- **Favoritos** como sección dedicada (hoy solo existe el ícono en la ficha de producto).
- **Búsquedas en tendencia / "más buscados"** con datos agregados reales (en V1 solo hay historial reciente del propio usuario).
- **Moderación en cada edición sustancial** de producto ya aprobado (en V1 solo se modera la primera publicación).
- **Reseñas escritas por el comprador** (en V1 las reseñas son de solo lectura; agregar el flujo de escritura post-entrega, con moderación básica de contenido).
- **Tracking en tiempo real vía WebSocket**, reemplazando el polling de la V1.

### Fase 3 — Monetización y crecimiento (según el propio modelo de negocio)

- **Planes premium para vendedores:** productos destacados, estadísticas avanzadas, asistencia personalizada.
- **Planes premium para compradores:** envíos gratis, descuentos especiales.
- **Cupones** (ya aparecen mencionados en el perfil del comprador en el manual, pero sin motor de cupones detrás).
- **Espacios publicitarios** dentro de la aplicación.
- **Programa de incentivos de lanzamiento** (20 envíos sin comisión para vendedores nuevos, 3 envíos gratis para compradores nuevos): técnicamente esto es un contador simple de "créditos de envío" por usuario; es sencillo de construir, pero lo dejo fuera de la V1 "core" porque depende de que el motor de comisiones y envío esté ya estabilizado. Sugiero incluirlo justo antes del lanzamiento comercial (Fase 3 "Pre-lanzamiento" del cronograma original), no en el desarrollo inicial.

### Fase 4–6 — Expansión local y regional (según cronograma del plan de negocios)

- Extensión de cobertura logística a más zonas comerciales dentro de Nicaragua.
- Ingreso a nuevos países: esto implica revisar moneda, marco legal de pagos/escrow por país, traducción de contenido y posibles ajustes de la pasarela de pago (no todas operan igual en cada país).

---

## 5. Integraciones externas requeridas y alianzas pendientes

| Integración | Estado según el plan de negocios | Nota técnica |
|---|---|---|
| Pasarela de pago (nacional/regional) | Mencionada como "alianza estratégica" a negociar | Es la dependencia más crítica del proyecto: sin ella no hay pago con tarjeta ni escrow, es decir, no hay diferenciador central |
| Google Maps API | No mencionada explícitamente | Tiene costo por uso (geocodificación, rutas); presupuestarlo como gasto operativo recurrente, no como costo único de desarrollo |
| Firebase Cloud Messaging | No mencionada | Gratuita, baja fricción |
| Servicio de verificación KYC automatizada | No mencionada | Relevante recién en Fase 2, cuando el volumen de vendedores haga insostenible la revisión 100% manual |
| Almacenamiento/CDN de imágenes | No mencionada | Cloudinary o equivalente; costo recurrente por volumen de imágenes |

---

## 6. Riesgos y mitigaciones

| Riesgo | Impacto | Mitigación sugerida |
|---|---|---|
| Presupuesto de desarrollo tecnológico (\$5,000 según el plan de negocios) parece bajo frente al alcance (3 apps + backend + integraciones de pago y mapas) | Alto: puede forzar recortes de calidad o retrasos | Revisar si ese monto cubre solo herramientas/licencias (y el equipo se paga de "gastos operativos"), o si falta presupuestar desarrollo como tal |
| Dependencia de una pasarela de pago aún no negociada | Alto: bloquea el checkout con tarjeta y el escrow, que son el diferenciador del producto | Priorizar el cierre de esta alianza antes de comprometer fechas de lanzamiento; tener como plan de contingencia lanzar solo con pago contra entrega si la integración se atrasa |
| Custodia de fondos de terceros (escrow) sin marco legal/regulatorio explícito | Medio-alto: la actividad de retener dinero de compradores puede estar sujeta a regulación financiera en Nicaragua | Esto requiere asesoría legal específica (no puedo darla yo); una alternativa común en la industria es que el escrow lo mantenga técnicamente la pasarela de pago regulada, y NOMI solo instruya su liberación, en vez de custodiar los fondos directamente |
| Seguridad del repartidor al portar efectivo | Medio: ya reconocido parcialmente en el manual (tope de C$5,000 por pedido) | Se agregó en la V1 un tope acumulado de efectivo en mano (`cash_cap_limit`), no solo por pedido |
| Vacío de disputas/devoluciones en el diseño original | Alto: sin esto, el escrow puede quedar retenido indefinidamente o liberarse sin control | Se agregó un mecanismo mínimo de disputa en la V1; el flujo completo (chat, evidencia, SLA) queda para Fase 2 |
| Escalabilidad de la moderación 100% manual conforme crece el catálogo | Medio, a mediano plazo | Prevista la migración a moderación asistida en Fase 2 |

---

## 7. Correcciones y sugerencias sobre el plan de negocios

1. **Presupuesto técnico:** \$5,000 de "desarrollo tecnológico" es bajo para el alcance descrito (3 apps + backend + pagos + mapas + logística en tiempo real). Vale la pena revisar si esta cifra es solo para herramientas o si falta una línea separada para desarrollo/equipo.
2. **Costos recurrentes no reflejados:** comisiones de la pasarela de pago, costo de la API de mapas y almacenamiento de imágenes son gastos operativos continuos (no únicos); sugiero incorporarlos explícitamente en la proyección financiera, no solo en el bloque de inversión inicial.
3. **Política de disputas/reembolsos ausente:** dado que la misión del proyecto es "generar confianza" en las transacciones, la ausencia total de un proceso de disputas en el plan de negocios y en el manual de flujos es una brecha relevante; sugiero incorporarla como parte del pilar de "seguridad" que ya mencionan como diferenciador.
4. **SLA de revisión (KYC y moderación):** el manual habla de una "cola de revisión interna" sin definir tiempos; sugiero fijar un objetivo (ej. 24–48h) desde el plan de negocios, porque afecta directamente la velocidad de onboarding de vendedores nuevos, que es parte del cronograma de pre-lanzamiento.
5. **Cronograma y dependencias externas:** la integración de la pasarela de pago y, más adelante, servicios de KYC automatizado dependen de terceros y suelen tomar más tiempo del esperado (negociación comercial, certificación, pruebas). Sugiero dejar margen adicional en la Fase 2 ("Desarrollo") del cronograma específicamente para este ítem, en vez de tratarlo como una tarea de desarrollo más.

---

## 8. Modelo de datos extendido (entidades para fases futuras)

Estas entidades no están en la V1 pero conviene tenerlas en mente al diseñar el esquema inicial, para no reñir contra la base de datos más adelante:

```
disputes (
  id, order_id, opened_by, reason, evidence_urls[], status, resolution, resolved_at
)

coupons (
  id, code, discount_type, discount_value, valid_from, valid_to,
  usage_limit, applies_to (seller_id | global)
)

subscriptions (
  id, user_id, plan_type ('buyer_premium'|'seller_premium'),
  status, current_period_end
)

ad_placements (
  id, seller_id, product_id, placement_zone, start_date, end_date, budget
)

shipping_credits (
  id, user_id, credits_remaining, reason ('launch_incentive'), expires_at
)

notification_preferences (
  user_id, channel ('push'|'email'|'sms'), event_type, enabled
)
```

---

## 9. Cronograma extendido (sobre la base del cronograma del plan de negocios)

| Fase (plan de negocios) | Qué agrega esta versión técnica |
|---|---|
| Fase 1: Planificación | Cerrar la alianza con la pasarela de pago debería iniciar aquí, en paralelo a la definición de funcionalidades — es la dependencia de mayor plazo de todo el proyecto |
| Fase 2: Desarrollo | Ver el plan de sprints detallado en `Plan_Implementacion_V1_MVP_NOMI.md`, sección 10 |
| Fase 3: Pre-lanzamiento | Activar el programa de incentivos (envíos gratis) y reclutar el primer lote de vendedores piloto para probar el flujo de KYC manual end-to-end antes del lanzamiento nacional |
| Fase 4: Lanzamiento | Monitoreo activo de los KPIs propuestos en la sección 2, no solo de métricas técnicas de uptime |
| Fase 5: Expansión local | Empezar a evaluar la migración de moderación/KYC manual a asistida, según el volumen real observado |
| Fase 6: Expansión regional | Revisión legal y de producto por país (regulación de pagos/escrow, moneda, idioma) antes de replicar la V1 tal cual |
