# Plan de Negocios Extenso
## NOMI Marketplace — Nicaragua

Versión 2.0 — Ampliación del plan de negocios original (v1.0, Hugo Mojica y Samuel Salmerón), incorporando el detalle operativo del manual de flujos y datos de mercado actualizados a 2026.

---

## 1. Resumen ejecutivo

NOMI es un marketplace nicaragüense (app móvil + panel web) que integra catálogo, pago protegido (retención tipo escrow) y logística propia con seguimiento GPS, dirigido a MIPYMEs sin canal de venta digital y a consumidores urbanos con acceso a internet. A diferencia de Facebook Marketplace o Encuentra24 —que son esencialmente vitrinas de anuncios sin pago ni envío integrados—, NOMI se responsabiliza de todo el ciclo: publicación, pago seguro y entrega rastreable. El diferenciador no es el catálogo en sí, sino la confianza operativa que hoy falta en el comercio electrónico nicaragüense.

---

## 2. Misión, visión y objetivo

**Misión:** facilitar el acceso al comercio electrónico para todos, con una plataforma intuitiva, segura y accesible que conecte compradores y vendedores con herramientas que generen confianza.

**Visión:** ser la plataforma de comercio electrónico más confiable y fácil de usar de Nicaragua, transformando la compra en línea en algo tan natural como ir al mercado local.

**Objetivo:** construir un marketplace intuitivo y seguro, con pagos flexibles y logística local confiable, que incremente la confianza en las transacciones digitales.

---

## 3. Descripción del producto

NOMI se compone de tres aplicaciones que operan como un solo sistema:

- **App Comprador (móvil):** navegación de catálogo, búsqueda, checkout con pago protegido, y seguimiento del pedido.
- **Panel Vendedor (web):** registro y verificación de identidad, gestión de inventario, imágenes y variantes de producto, y control de pedidos — deliberadamente en web y no en móvil, porque su complejidad (inventario, KYC, facturación) se maneja mejor en una pantalla grande.
- **App Rider (móvil):** aceptación de pedidos, navegación al punto de recolección, cobro (efectivo o verificación de pago con tarjeta), y billetera de comisiones.

El mecanismo central es la **retención de fondos (escrow):** cuando un comprador paga con tarjeta, el dinero entra a una cuenta puente de NOMI y se libera al vendedor solo cuando el comprador confirma la recepción del producto (o transcurre una ventana de tiempo sin disputa). Para pagos contra entrega, existe un tope de C$5,000 por pedido (≈ US$136 al tipo de cambio oficial de 2026 de C$36.6243 por dólar) por razones de seguridad del personal logístico.

---

## 4. Análisis del entorno y del mercado

### 4.1 Contexto digital de Nicaragua

Al iniciar 2025, Nicaragua tenía 4.47 millones de usuarios de internet, equivalentes a una penetración del 64.1% sobre una población de 6.96 millones de habitantes, de los cuales el 60.3% vive en zonas urbanas (DataReportal, Digital 2025: Nicaragua). El acceso es mayoritariamente móvil: se registran 125 conexiones celulares por cada 100 habitantes, lo que refleja el uso de múltiples líneas por persona más que una penetración individual amplia (U.S. Department of Commerce, Nicaragua eCommerce Country Commercial Guide).

Para el comercio electrónico específicamente, las proyecciones de mercado sitúan la penetración de usuarios de e-commerce en Nicaragua en 23.0% de la población en 2025, con una proyección de 23.9% hacia 2030, y un gasto promedio por usuario (ARPU) estimado en US$489 al año (Statista Market Insights, eCommerce Nicaragua). Tomando esa cifra como referencia ilustrativa —no como un estudio primario propio— el universo de usuarios de e-commerce en el país rondaría 1.6 millones de personas en 2025. Esta cifra debe tratarse como una estimación de mercado agregada, útil para dimensionar el tamaño de la oportunidad, pero conviene validarla con investigación de mercado propia antes de fijar metas de adquisición.

A nivel regional, América Latina crece en e-commerce a una tasa proyectada de 9.43% anual entre 2025 y 2029 (segunda región de mayor crecimiento a nivel global), aunque las compras en línea todavía representan solo 12–15% del gasto total, lo que sugiere que la región —y Nicaragua en particular, rezagada frente al promedio regional— tiene aún mucho margen de adopción por delante (Antom/Alipay, Latin America E-commerce & Payment Trends Report).

### 4.2 Barreras estructurales específicas de Nicaragua

Esto es relevante y no estaba considerado en el plan original: según la guía comercial del Departamento de Comercio de EE.UU. sobre e-commerce en Nicaragua, el país **no cuenta con un marco legal que regule específicamente las transacciones en línea**, y su sistema bancario es conservador y altamente concentrado, lo que limita las opciones de transacción electrónica. De forma concreta, los bancos comerciales locales llegan a solicitar depósitos de garantía de hasta US$10,000 para habilitar transacciones en línea a un comercio — una barrera que explica por qué muchos emprendedores nicaragüenses recurren a plataformas de pago intermediarias en vez de una cuenta de comercio bancaria directa. El poder adquisitivo relativamente bajo del consumidor promedio también limita la tenencia de tarjetas de crédito o débito, lo cual refuerza la importancia de mantener el pago contra entrega como opción real, no secundaria.

Esto tiene una implicación directa para NOMI: **el modelo de escrow probablemente deba apoyarse en una pasarela de pago ya regulada/afiliada bancariamente**, en vez de que NOMI intente gestionar directamente una cuenta de comercio con depósitos de garantía tan altos. Ver sección 6.3.

### 4.3 Segmentación y mercado objetivo

- Personas con acceso a internet en zonas comerciales urbanas (el 60.3% de la población nicaragüense que vive en zonas urbanas es el universo de partida más razonable para el lanzamiento)
- MIPYMEs sin plataforma de e-commerce propia
- Consumidores interesados en productos locales, con acceso limitado a grandes tiendas digitales internacionales

### 4.4 Tendencias relevantes

El comercio en línea en Nicaragua está en una fase temprana pero con impulso: la adopción de pagos móviles y las compras a través de redes sociales han hecho más accesible la compra en línea, especialmente entre consumidores más jóvenes, junto con un interés creciente en productos locales y artesanales (Statista Market Insights). A nivel regional, los pagos digitales (billeteras móviles, transferencias instantáneas) están desplazando al efectivo de forma acelerada — con el 62% de la población latinoamericana usando billeteras móviles frecuentemente según un estudio citado por PYMNTS/Galileo — aunque Nicaragua parte con más rezago que economías como Argentina o Panamá en ese aspecto específico.

---

## 5. Análisis de la competencia

### 5.1 Comparativo directo

| Dimensión | NOMI | Facebook Marketplace | Encuentra24 | Tiendas locales propias |
|---|---|---|---|---|
| Pago protegido (escrow) | Sí | No | No | Rara vez |
| Logística integrada con tracking | Sí | No | No | Variable, propia |
| Enfoque | Marketplace multi-categoría con transacción completa | Anuncios + chat, sin transacción | Clasificados (fuerte en vehículos/bienes raíces) | Catálogo propio de marca |
| Confianza de marca | Por construir | Alta (uso masivo) | Media | Alta pero limitada al negocio |
| Facilidad para publicar/comprar | Objetivo de diseño central | Alta | Media-baja | Depende de cada tienda |

### 5.2 Facebook Marketplace

Sigue siendo la primera opción de los consumidores nicaragüenses para buscar, cotizar y comprar en línea, pero no ofrece protección de pago ni una interfaz pensada para completar una transacción de extremo a extremo — es esencialmente un punto de contacto, no un checkout.

### 5.3 Encuentra24

Confirmado en una revisión reciente de su plataforma: Encuentra24 sigue activo en Nicaragua y continúa organizado principalmente alrededor de vehículos, bienes raíces y empleos, con una sección de "Marketplace" de productos generales que funciona como clasificados (contacto directo entre las partes), sin pago ni logística propia integrados. Esto confirma el diagnóstico original: su complejidad de uso y su enfoque en artículos de alto valor lo alejan del comprador que busca una compra simple y rápida de un producto cotidiano.

### 5.4 Un competidor no considerado en el plan original: apps de delivery

Plataformas de entrega bajo demanda como Pedidos Ya han crecido de forma notable en Nicaragua, particularmente en Managua (U.S. Department of Commerce, Nicaragua eCommerce Country Commercial Guide). Aunque su enfoque es comida y no un marketplace de productos, es una señal de que el consumidor nicaragüense urbano **ya está habituado** a pedir con seguimiento en una app y pagar dentro de ella — reduce el trabajo de "educar" al mercado en ese comportamiento específico, aunque NOMI seguirá teniendo que educar sobre la parte de pago protegido entre desconocidos, que es un comportamiento distinto (comprar a otro particular/negocio pequeño, no a un restaurante establecido).

### 5.5 Ventaja competitiva

Al no limitarse a ofrecer solo un espacio de anuncios, sino integrar pago y logística directamente en la aplicación, NOMI puede diferenciar comisiones por categoría, tamaño y fragilidad del producto, ofreciendo tarifas más enfocadas al negocio del vendedor que una plataforma genérica de anuncios — y, sobre todo, ofrece algo que ninguno de los competidores directos analizados ofrece hoy en Nicaragua: protección real del dinero del comprador hasta la entrega confirmada.

---

## 6. Modelo de negocio

### 6.1 Fuentes de ingreso

- Comisión variable por venta, calculada según precio, tamaño y fragilidad del producto
- (Fase de crecimiento) Planes premium para vendedores: productos destacados, estadísticas, asistencia personalizada
- (Fase de crecimiento) Planes premium para compradores: envíos gratis, descuentos especiales
- (Fase de crecimiento) Espacios publicitarios dentro de la aplicación

### 6.2 Incentivos de lanzamiento

20 envíos sin comisión para vendedores nuevos y 3 envíos gratis para compradores nuevos, pensado para reducir la fricción de adopción inicial en ambos lados del marketplace (un mecanismo clásico de "arranque en frío" de plataformas de dos lados).

### 6.3 Alianzas estratégicas necesarias

El plan original menciona de forma general "negociar con pasarelas de pago nacionales o regionales." Con base en la revisión del ecosistema de pagos nicaragüense actual, las opciones concretas a evaluar son:

- **Smart Money / Poket (respaldadas por Banco LAFISE):** pasarelas locales con integración vía API, pensadas para comercios que venden principalmente dentro de Nicaragua, con depósito directo a cuentas locales.
- **PayPhone:** pasarela móvil que permite cobro con tarjeta vía botones, QR o enlaces de pago, con soporte de integración en Nicaragua.
- **Tigo Money:** billetera móvil con más de un millón de usuarios en la región, con pasarela para comercio electrónico que liquida a la cuenta bancaria del comercio en un plazo de 24 horas.
- **Opciones internacionales (Stripe, PayPal, Payoneer):** más conocidas y con mejor tasa de conversión técnica, pero sin retiro directo a bancos nicaragüenses — requieren un puente vía cuenta virtual en EE.UU. (Payoneer/Wise), lo que agrega fricción operativa para un negocio que necesita liquidar a vendedores locales todos los días.

Dado el ciclo de liquidación diario que NOMI ya se compromete a ofrecer a sus vendedores (ver manual de flujos, VEND-001), una pasarela con **liquidación local rápida** (Poket/Smart Money o Tigo Money) es probablemente más viable operativamente que depender de un puente internacional en esta etapa. Esta es una decisión que debe validarse directamente con cada proveedor (comisiones, tiempos reales de liquidación, límites de monto), no solo con lo disponible públicamente.

---

## 7. Operaciones

El ciclo operativo de NOMI conecta a los tres actores del sistema:

1. El comprador navega el catálogo y compra un producto (con pago protegido o contra entrega, según el monto).
2. El vendedor recibe la notificación, prepara el paquete y lo pone a disposición del rider en su punto de despacho.
3. El rider recoge el paquete (validado por QR o ID de orden), lo transporta y lo entrega, cobrando en efectivo si corresponde.
4. El comprador confirma la recepción (o transcurre la ventana automática), liberando el dinero retenido al vendedor.

Este ciclo, y las reglas de negocio que lo protegen (tope de efectivo, disputas, cancelaciones), están detalladas operativamente en el manual de flujos y traducidas a especificación técnica en `Plan_Implementacion_V1_MVP_NOMI.md`.

---

## 8. Estrategia de marketing y ventas

- **Canales digitales:** Google Ads, Meta Ads, TikTok y optimización de búsqueda para posicionarse como primer resultado orgánico.
- **Contenido:** guías de compra, perfiles de vendedores destacados, tutoriales para vendedores que quieran afiliarse.
- **Recomendación adicional:** dado que Tigo es el operador móvil de mayor preferencia en Nicaragua (por encima de Claro, según encuestas de 2024), y que Tigo Money es también una opción de pasarela de pago candidata (sección 6.3), vale la pena explorar si existe una alianza combinada de marketing + pagos con el mismo actor — reduce el número de socios comerciales a negociar y podría abaratar costos de adquisición.
- **Reclutamiento de vendedores piloto:** aprovechar el programa de incentivos (20 envíos sin comisión) como gancho concreto en la campaña de pre-lanzamiento dirigida a MIPYMEs.

---

## 9. Plan financiero

### 9.1 Inversión inicial (según plan original)

| Concepto | Monto |
|---|---|
| Desarrollo tecnológico | US$5,000 |
| Marketing inicial | US$10,000 |
| Gastos operativos | US$12,000 |
| Otros | US$3,000 |
| **Total** | **US$30,000** |

### 9.2 Observación sobre este presupuesto

El monto de desarrollo tecnológico (US$5,000) es bajo frente al alcance descrito: tres aplicaciones (comprador móvil, panel vendedor web, rider móvil), un backend con lógica financiera (escrow, wallets, liquidaciones), e integraciones externas (pasarela de pago, mapas). Si ese monto corresponde solo a herramientas y licencias —y el equipo de desarrollo se cubre desde "gastos operativos"— es consistente; si se esperaba que cubriera también honorarios de desarrollo, vale la pena revisarlo antes de comprometer el cronograma de la Fase 2.

### 9.3 Costos recurrentes no reflejados en la tabla original

Los siguientes son gastos operativos continuos, no inversión única, y conviene incorporarlos a la proyección financiera:

- Comisión por transacción de la pasarela de pago (varía según proveedor; se negocia en la sección 6.3)
- Costo de uso de la API de mapas (geocodificación y cálculo de rutas)
- Almacenamiento y entrega de imágenes de producto (crece con el catálogo)
- Servicio de notificaciones push (bajo costo, pero no cero a escala)

### 9.4 Supuestos financieros pendientes de definir

El plan original no incluye una proyección de ingresos ni de punto de equilibrio. Antes de presentar el plan a inversionistas, conviene completar esta sección con: comisión promedio esperada por transacción, número de vendedores y pedidos mensuales objetivo para el primer año, y costo de adquisición de cliente (CAC) estimado a partir de la campaña de marketing planeada. No incluyo cifras inventadas aquí porque dependen de decisiones de pricing que el equipo aún no ha tomado (por ejemplo, el % de comisión exacto por categoría).

---

## 10. Estructura organizativa mínima sugerida

El plan original no detalla roles del equipo. Para operar el ciclo descrito en la sección 7 hacen falta, como mínimo:

- Desarrollo (frontend móvil/web + backend)
- Operaciones/logística (gestión de riders, liquidaciones diarias)
- Revisión de cumplimiento (KYC de vendedores y riders, moderación de catálogo) — puede ser una sola persona en el arranque
- Atención al cliente (mencionado como diferenciador en el plan original, pero sin equipo asignado explícitamente)
- Marketing/adquisición

---

## 11. Análisis de riesgos

| Riesgo | Categoría | Mitigación |
|---|---|---|
| Presupuesto técnico ajustado frente al alcance | Financiero | Revisar la partida de desarrollo tecnológico antes de fijar fechas de lanzamiento |
| Dependencia de una pasarela de pago aún no contratada | Operativo/crítico | Priorizar el cierre de esta alianza en la Fase 1 (Planificación), no en paralelo al desarrollo |
| Ausencia de marco legal específico para transacciones en línea en Nicaragua | Regulatorio | Buscar asesoría legal específica antes de operar el escrow; considerar que la pasarela regulada retenga los fondos en vez de NOMI directamente |
| Bajo uso de tarjetas de crédito/débito en el mercado local | Adopción | Mantener el pago contra entrega como opción de primer nivel, no secundaria, mientras la penetración de tarjetas siga siendo baja |
| Seguridad del repartidor al portar efectivo | Operativo | Tope por pedido (ya definido, C$5,000) + tope acumulado de efectivo en mano (agregado en el plan técnico) |
| Ausencia de proceso de disputas/reembolsos en el diseño original | Producto/confianza | Incorporado como mínimo indispensable en la V1 (ver plan técnico) |
| Escalabilidad de la revisión manual de vendedores (KYC) conforme crece el catálogo | Operativo, mediano plazo | Prever migración a verificación asistida en fase 2 |

---

## 12. Cronograma

| Fase | Actividades clave | Fecha estimada | Nota añadida |
|---|---|---|---|
| Fase 1: Planificación | Definir funcionalidades clave, contratar equipo de desarrollo | Septiembre | Iniciar en paralelo la negociación con la pasarela de pago — es la dependencia de mayor plazo del proyecto |
| Fase 2: Desarrollo | Crear prototipo funcional, testeo interno | Noviembre | Ver plan de sprints detallado en el plan de implementación técnico |
| Fase 3: Pre-lanzamiento | Campaña de expectativa, reclutar primeros vendedores | Enero | Activar aquí el programa de incentivos (20 envíos gratis) |
| Fase 4: Lanzamiento | Activación nacional, monitoreo de métricas | Marzo | Monitorear los KPIs de la sección 13, no solo métricas técnicas |
| Fase 5: Expansión local | Extender cobertura a más zonas comerciales | Año 4 | Evaluar migración de KYC/moderación manual a asistida según volumen real |
| Fase 6: Expansión regional | Ingreso a nuevos países, traducción, alianzas | Años 5–7 | Revisar marco legal de pagos/escrow específico de cada país antes de replicar el modelo |

---

## 13. Métricas de éxito (KPIs propuestos)

| KPI | Por qué importa |
|---|---|
| Vendedores con KYC aprobado en los primeros 2 meses | Mide si el embudo de onboarding de vendedor funciona |
| GMV (valor bruto transaccionado) mensual | Salud general del marketplace |
| % de pedidos completados sin disputa | Mide si el escrow y la logística generan confianza real |
| Tiempo promedio de entrega vs. estimado | Valida la promesa central de logística confiable |
| Tasa de recompra a 30/60/90 días | Retención, más barata que adquisición constante |
| % de pedidos pagados con tarjeta vs. contra entrega | Informa qué tan rápido migra el mercado hacia el pago digital, y prioriza esfuerzos de adopción |

---

## 14. Fuentes consultadas

- DataReportal, *Digital 2025: Nicaragua* — https://datareportal.com/reports/digital-2025-nicaragua
- U.S. Department of Commerce, *Nicaragua — eCommerce Country Commercial Guide* — https://www.trade.gov/country-commercial-guides/nicaragua-ecommerce
- Statista Market Insights, *eCommerce — Nicaragua* — https://www.statista.com/outlook/emo/ecommerce/nicaragua
- Antom / Alipay, *Latin America E-commerce & Payment Trends Report* — https://knowledge.antom.com/latin-america-e-commerce-payment-trends-report-a-richer-e-commerce-opportunity-than-southeast-asia
- PYMNTS / Galileo, *Digital Payments Reshape Commerce Across Latin America* — https://www.pymnts.com/tracker_posts/digital-developments-charting-digital-payment-growth-in-latin-america/
- Grupo Zapata Digital, *Mejores pasarelas de pago en línea en Nicaragua 2025* — https://www.grupozapatadigital.com/pasarelas-pago-en-linea-nicaragua/
- Roderick Zapata, *Pasarelas de Pago en Nicaragua 2026* — https://www.roderickzapata.com/blog/pasarelas-pago-nicaragua-vender-online/
- Banco Central de Nicaragua, tipo de cambio oficial 2026 — https://www.bcn.gob.ni/node/10376
- Encuentra24 Nicaragua (revisión directa de la plataforma) — https://www.encuentra24.com/nicaragua-es/marketplace
- Estrategia & Negocios / Statista, *Top-of-mind mobile operators in Nicaragua* — https://www.statista.com/statistics/1218423/preferred-mobile-operators-in-nicaragu/

*Nota: las cifras de mercado citadas (penetración de e-commerce, ARPU, tamaño regional) provienen de modelos de estimación de firmas de datos de mercado, no de un estudio primario hecho para NOMI. Son útiles como referencia de orden de magnitud, pero antes de fijar metas comerciales o presentarlas a inversionistas conviene validarlas con datos propios (encuestas al público objetivo, pilotos reales).*
