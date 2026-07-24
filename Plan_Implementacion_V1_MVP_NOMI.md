# Plan de Implementación — Versión 1 (MVP)
## NOMI Marketplace

---

## 0. Alcance y supuesto de partida

El manual de flujos describe **tres frentes**: app compradora (móvil), panel de vendedor (web) y app de repartidor (móvil), pensados como productos separados pero interdependientes: sin un mínimo de panel de vendedor no hay catálogo, y sin un mínimo de app de rider no hay entrega.

**Supuesto de trabajo:** interpreto "primera versión de la app" como la **V1 de todo el ecosistema NOMI**, recortada al mínimo funcional en cada frente, no solo la app de comprador aislada. Si la intención era otra (por ejemplo, lanzar primero solo la app de comprador con catálogo pero sin checkout real), dímelo y ajusto el corte.

Todo lo que decidí **dejar fuera de esta V1** se nombra brevemente en la sección 9, pero se detalla —con justificación técnica— en el documento complementario `Plan_Extendido_Roadmap_NOMI.md`.

---

## 1. Arquitectura general

```mermaid
flowchart TB
    subgraph Clientes
        A[App Comprador - Mobile]
        B[Panel Vendedor - Web]
        C[App Rider - Mobile]
        D[Panel Admin Interno - Web]
    end

    subgraph Backend
        E[API Backend - NestJS]
        F[(PostgreSQL)]
        G[(Redis: cache + geolocalización)]
        H[Servicio de Notificaciones]
        I[Servicio de Pagos / Escrow]
        J[Almacenamiento de imágenes]
    end

    subgraph Externos
        K[Pasarela de pago]
        L[Google Maps API]
        M[Firebase Cloud Messaging]
    end

    A --> E
    B --> E
    C --> E
    D --> E
    E --> F
    E --> G
    E --> H
    E --> I
    E --> J
    I --> K
    E --> L
    H --> M
```

Los tres clientes hablan con un único backend (no microservicios desde el día uno: con el presupuesto y equipo de un MVP, un monolito modular bien organizado por dominios —catálogo, órdenes, pagos, logística, usuarios— es más rápido de construir y depurar).

---

## 2. Stack tecnológico recomendado

| Capa | Tecnología sugerida | Por qué |
|---|---|---|
| App Comprador + App Rider | React Native (Expo) | Un solo equipo/lenguaje para ambas apps móviles; comparten componentes (mapas, auth, notificaciones) |
| Panel Vendedor + Panel Admin | Next.js + Tailwind | Mismo lenguaje que el móvil (TypeScript), acelera contratación y reuso de lógica |
| Backend | Node.js + NestJS (TypeScript) | Arquitectura modular por dominio, tipado compartido con el frontend, buen soporte para colas/webhooks de pagos |
| Base de datos | PostgreSQL | Integridad relacional crítica para dinero (escrow, wallets, órdenes) |
| Cache / geolocalización en vivo | Redis | Pub/sub para ubicación del rider y estados de orden |
| Imágenes | Cloudinary o S3 + transformaciones | Recorte automático a cuadrado sin construir un servicio propio de procesamiento de imágenes |
| Notificaciones push | Firebase Cloud Messaging | Gratuito, estándar, evita construir infraestructura propia |
| Mapas | Google Maps SDK / Directions API | Estándar de facto; tiene costo por uso, considerarlo en gastos operativos recurrentes (ver documento extendido) |

**Nota sobre presupuesto:** el plan de negocios asigna \$5,000 a "desarrollo tecnológico". Para 3 apps + backend + integraciones de pago/mapas, ese monto es ajustado si cubre solo herramientas/licencias y no salarios. Evaluar usar un backend-as-a-service (ej. Supabase: Postgres + Auth + Storage + Realtime administrados) para reducir tiempo de construcción en el arranque, a cambio de algo de dependencia de proveedor. Detalle de esta disyuntiva en el documento extendido.

---

## 3. Modelo de datos (V1)

```sql
-- Usuarios y autenticación
users (
  id UUID PK, name VARCHAR, email VARCHAR UNIQUE, phone VARCHAR,
  password_hash VARCHAR NULL, google_id VARCHAR NULL,
  role ENUM('buyer','seller_admin','rider','internal_admin'),
  terms_accepted_at TIMESTAMP, created_at TIMESTAMP
)

addresses (
  id UUID PK, user_id UUID FK -> users, label VARCHAR,
  line1 VARCHAR, neighborhood VARCHAR, reference VARCHAR,
  lat DECIMAL, lng DECIMAL, is_default BOOLEAN
)

-- Vendedores
sellers (
  id UUID PK, user_id UUID FK -> users, business_name VARCHAR,
  logo_url VARCHAR, description TEXT,
  kyc_type ENUM('natural','juridica'), kyc_status ENUM('pending','approved','rejected'),
  id_document_url VARCHAR, ruc VARCHAR NULL,
  warehouse_lat DECIMAL, warehouse_lng DECIMAL,
  bank_account_info JSONB, operating_hours JSONB,
  settlement_cycle VARCHAR DEFAULT 'daily'
)

seller_wallets (
  seller_id UUID PK FK -> sellers,
  available_balance DECIMAL DEFAULT 0, held_balance DECIMAL DEFAULT 0
)

-- Catálogo
categories (id UUID PK, name VARCHAR, parent_id UUID NULL, requires_variants BOOLEAN DEFAULT false)

products (
  id UUID PK, seller_id UUID FK -> sellers, category_id UUID FK -> categories,
  title VARCHAR, description TEXT, price DECIMAL,
  status ENUM('pending_review','active','paused','rejected'), created_at TIMESTAMP
)

product_variants (
  id UUID PK, product_id UUID FK -> products,
  color VARCHAR NULL, size VARCHAR NULL, stock_qty INT, sku VARCHAR
)

product_images (id UUID PK, product_id UUID FK -> products, url VARCHAR, position INT)

reviews (
  id UUID PK, product_id UUID FK -> products, user_id UUID FK -> users,
  order_id UUID FK -> orders, rating INT CHECK (rating BETWEEN 1 AND 5),
  comment TEXT, created_at TIMESTAMP
)

-- Carrito y órdenes
carts (id UUID PK, user_id UUID FK -> users)
cart_items (id UUID PK, cart_id UUID FK -> carts, variant_id UUID FK -> product_variants, qty INT)

orders (
  id UUID PK, buyer_id UUID FK -> users, seller_id UUID FK -> sellers,
  address_id UUID FK -> addresses,
  status ENUM('pending','accepted','rejected','in_transit','delivered','completed','cancelled','disputed'),
  payment_method ENUM('card','cash'),
  subtotal DECIMAL, shipping_cost DECIMAL, total DECIMAL,
  created_at TIMESTAMP, delivered_at TIMESTAMP NULL, auto_release_at TIMESTAMP NULL
)

order_items (id UUID PK, order_id UUID FK -> orders, variant_id UUID FK -> product_variants, qty INT, unit_price DECIMAL)

payments (
  id UUID PK, order_id UUID FK -> orders, method ENUM('card','cash'),
  status ENUM('authorized','captured','held','released','refunded','failed'),
  gateway_txn_id VARCHAR NULL, created_at TIMESTAMP
)

-- Logística / Rider
riders (
  id UUID PK, user_id UUID FK -> users, vehicle_type ENUM('motocicleta'),
  status ENUM('offline','available','busy'),
  current_lat DECIMAL, current_lng DECIMAL, kyc_status ENUM('pending','approved','rejected')
)

deliveries (
  id UUID PK, order_id UUID FK -> orders, rider_id UUID FK -> riders,
  status ENUM('assigned','picked_up','in_transit','delivered'),
  verification_code VARCHAR, picked_up_at TIMESTAMP NULL, delivered_at TIMESTAMP NULL
)

rider_wallets (
  rider_id UUID PK FK -> riders,
  cash_on_hand DECIMAL DEFAULT 0, cash_cap_limit DECIMAL DEFAULT 5000,
  commission_owed DECIMAL DEFAULT 0, debt_to_nomi DECIMAL DEFAULT 0,
  last_settlement_at TIMESTAMP
)

notifications (
  id UUID PK, user_id UUID FK -> users, type VARCHAR,
  payload JSONB, read_at TIMESTAMP NULL, created_at TIMESTAMP
)
```

---

## 4. Funcionalidades incluidas en la V1, por aplicación

### 4.1 App Comprador (móvil)

- Splash + carrusel de onboarding (versión simplificada, 3 pantallas máx.)
- Registro/login: email+contraseña, Google, y **recuperación de contraseña** (no estaba en el manual, es indispensable desde el día uno)
- Modo invitado con exploración y carrito local; la autenticación se exige al iniciar el checkout para conservar la intención de compra
- **Aceptación de Términos y Condiciones** en el registro (checkbox obligatorio, faltaba en el manual)
- Home: destacados + categorías (Ropa, Electrónico, Hogar, Belleza)
- Búsqueda con historial reciente + filtros (precio min/max, categoría, ofertas)
- Carrito con edición de cantidades
- Ficha de producto: carrusel de imágenes, variantes, precio, descripción, **calificación promedio y reseñas en modo lectura**
- Checkout: Pin GPS + dirección escrita, cálculo de envío, resumen de costos
- Pago con tarjeta (vía pasarela, escrow) y contra entrega (tope C$5,000)
- **Botón "Confirmar recepción"** en el pedido entregado (dispara liberación del escrow; el manual mencionaba la retención pero no el disparador del lado del comprador)
- **Cancelación de orden** mientras el estado sea "pendiente"/"aceptado" (antes de que el rider recoja)
- Estado del pedido: línea de tiempo + mapa con ubicación del rider (actualización cada 15–30s vía polling, no streaming en tiempo real — ver simplificación en sección 6)
- Perfil: historial de compras, direcciones, métodos de pago, acceso a "Registrar tu negocio"
- Notificaciones push de cambios de estado de orden

### 4.2 Panel Vendedor (web) — mínimo viable

- Registro con verificación de correo
- Perfil comercial: nombre, logo, descripción, dirección de bodega
- KYC: subida de documento (cédula o papelería legal + RUC) → cola de revisión **manual** por un admin interno (sin verificación automatizada en V1)
- Datos bancarios o wallet para pagos; si no tiene, solo puede recibir modalidad contra entrega
- Aceptación de política de retención (escrow)
- Horario de atención
- Alta de producto: título, descripción, precio, categoría, variantes (color/talla) con validación obligatoria en categorías que las requieren
- Carga de imágenes con recorte automático a cuadrado
- Control de stock por variante, con descuento automático al confirmarse una compra
- Publicación / pausa / eliminación de producto (acciones una por una, no en lote)
- **Rechazar pedido** si no hay forma de cumplirlo (dispara reembolso o liberación automática del escrow — no estaba en el manual y es necesario para manejar quiebres de stock)
- Notificación de nueva orden

### 4.3 App Rider (móvil)

- Toggle de disponibilidad
- Recepción de oferta de envío (origen, destino, tarifa) y aceptación
- Navegación al origen (puede delegarse a un deep link a Google Maps en vez de mapa propio, para ahorrar tiempo de desarrollo)
- Confirmación de recolección vía QR o ID de orden
- Entrega: código de verificación (pago con tarjeta) o cobro de efectivo (contra entrega)
- Billetera del rider: efectivo en mano, comisión, deuda con NOMI
- **Tope de efectivo en mano** (`cash_cap_limit`): si se supera, la app deja de asignar nuevos pedidos en efectivo hasta liquidar — es una adición de seguridad para el repartidor que el manual no contemplaba explícitamente, aunque ya reconoce el riesgo con el límite de C$5,000 por pedido
- Liquidación diaria (registrada por un admin interno en V1; sin integración bancaria automática todavía)

### 4.4 Panel Administrativo Interno (mínimo)

No estaba explícito en el manual, pero es indispensable para que la V1 funcione:

- Cola de revisión de KYC de vendedores y riders (aprobar/rechazar)
- Cola de moderación de productos nuevos (no de ediciones, para no frenar a los vendedores)
- Vista de disputas abiertas (ver sección 5) para resolución manual
- Registro de liquidaciones diarias a vendedores y riders

Para reducir costo de desarrollo, este panel puede construirse inicialmente sobre una herramienta low-code de administración de datos (tipo Retool/Forest Admin) en lugar de una interfaz a medida.

---

## 5. Reglas de negocio críticas a codificar

1. Tope de C$5,000 para pago contra entrega; por encima, solo tarjeta.
2. El escrow se libera cuando: (a) el comprador presiona "Confirmar recepción", o (b) transcurre una ventana automática (ej. 72h desde `delivered_at`) sin que el comprador haya abierto una disputa.
3. **Disputa mínima:** el comprador puede marcar "no recibido / producto dañado" antes de que se cumpla el auto-release; esto congela la liberación y lo manda a la cola de admin. (Sin este mecanismo, el dinero queda retenido indefinidamente si el comprador nunca confirma, o se libera sin control si solo se usa el temporizador — el manual no cubre este caso).
4. Cancelación de orden solo permitida en estado "pendiente"/"aceptado"; una vez el rider marca "recolectado" ya no es cancelable desde la app.
5. Si el vendedor rechaza el pedido, se libera/reembolsa automáticamente sin intervención del comprador.
6. Descuento de stock ocurre al confirmarse el pago (no al añadir al carrito), para evitar bloqueos de inventario por carritos abandonados.
7. Un producto en categoría con `requires_variants = true` no puede publicarse sin al menos una combinación de color+talla con stock.
8. `cash_on_hand` del rider no puede superar `cash_cap_limit`; al llegar al tope, la app deja de ofrecer nuevos pedidos en efectivo (sí puede seguir con pedidos pagados con tarjeta).

---

## 6. Flujo de pago y escrow (V1)

```mermaid
sequenceDiagram
    participant Comprador
    participant App
    participant Backend
    participant Pasarela
    participant Vendedor

    Comprador->>App: Confirma compra (tarjeta)
    App->>Backend: POST /orders
    Backend->>Pasarela: Autoriza y captura el pago
    Pasarela-->>Backend: Pago aprobado
    Backend->>Backend: Marca payment.status = held
    Backend-->>Vendedor: Notifica nueva orden
    Backend-->>Comprador: Orden confirmada
    Note over Backend: Saldo retenido hasta confirmación del comprador,<br/>ventana de auto-liberación, o apertura de disputa
```

**Dependencia crítica:** esta V1 requiere tener ya negociada una pasarela de pago (el plan de negocios lo marca como "alianza estratégica" pendiente). Sin esa alianza cerrada, el pago con tarjeta y el escrow no pueden implementarse — es una ruta crítica del proyecto, no solo un detalle técnico.

**Simplificación de tracking en vivo:** en vez de streaming continuo por WebSocket (más caro de operar y de depurar en un MVP), la ubicación del rider se actualiza por polling cada 15–30 segundos vía un endpoint REST. Esto mantiene la promesa de valor ("ver dónde va mi pedido") sin la complejidad de infraestructura en tiempo real desde el día uno.

---

## 7. API — endpoints esenciales

```
Auth
  POST /auth/register
  POST /auth/login
  POST /auth/google
  POST /auth/forgot-password
  POST /auth/reset-password

Catálogo
  GET  /categories
  GET  /products
  GET  /products/:id
  GET  /products/search?q=&min_price=&max_price=&category=

Carrito
  GET    /cart
  POST   /cart/items
  PATCH  /cart/items/:id
  DELETE /cart/items/:id

Órdenes / Checkout
  POST   /orders
  GET    /orders/:id
  GET    /orders            (historial del comprador)
  POST   /orders/:id/cancel
  POST   /orders/:id/confirm-receipt
  POST   /orders/:id/dispute

Pagos
  POST /payments/card
  POST /payments/webhook     (callback de la pasarela)

Vendedor (web)
  POST  /seller/register
  POST  /seller/kyc
  POST  /seller/products
  PATCH /seller/products/:id
  POST  /seller/products/:id/images
  GET   /seller/orders
  POST  /seller/orders/:id/reject

Rider
  PATCH /rider/availability
  GET   /rider/offers
  POST  /rider/offers/:id/accept
  POST  /rider/deliveries/:id/pickup-confirm
  POST  /rider/deliveries/:id/deliver-confirm
  GET   /rider/wallet

Admin interno
  GET  /admin/kyc-queue
  POST /admin/kyc/:id/approve
  GET  /admin/moderation-queue
  POST /admin/moderation/:id/approve
  GET  /admin/disputes
  POST /admin/disputes/:id/resolve
```

---

## 8. Correcciones y adiciones hechas al manual original

| # | Punto | Cambio |
|---|---|---|
| 1 | Recuperación de contraseña | No existía en el flujo NAV-001; se agrega como parte básica de auth |
| 2 | Aceptación de T&C | No estaba explícita en el registro; se agrega checkbox obligatorio |
| 3 | Confirmación de recepción | El manual describe el escrow pero no quién ni cómo dispara la liberación; se agrega botón explícito + ventana automática |
| 4 | Disputas mínimas | No existía ningún mecanismo de "no recibí mi pedido"; sin esto el dinero puede quedar retenido para siempre o liberarse indebidamente |
| 5 | Cancelación de orden | No estaba contemplada; se agrega ventana de cancelación pre-recolección |
| 6 | Rechazo de pedido por el vendedor | No estaba contemplado qué pasa si el vendedor no puede cumplir; se agrega con reembolso automático |
| 7 | Tope de efectivo del rider | El manual reconoce el riesgo de seguridad (de ahí el límite de C$5,000 por pedido) pero no limita cuánto efectivo acumulado puede portar un rider; se agrega `cash_cap_limit` |
| 8 | Revisión solo en publicación, no en cada edición | VEND-002 sugería re-revisión en "cualquier cambio sustancial"; se simplifica a revisión solo en la primera publicación para no frenar operación del vendedor (el resto de mejoras de moderación quedan para fase 2) |

---

## 9. Fuera de alcance en esta V1 (nombrado, no detallado aquí)

Ver `Plan_Extendido_Roadmap_NOMI.md` para el detalle técnico y de negocio de cada uno:

- Alertas de stock bajo
- Vista previa de ficha de producto antes de publicar
- Acciones masivas (multi-selección) sobre productos
- Historial de rendimiento / analítica por producto
- Resolución de disputas con chat, evidencia fotográfica y flujo automatizado
- Pago automático a vendedores/riders vía integración bancaria (en V1 es manual)
- Verificación de identidad (KYC) automatizada/biométrica
- Favoritos como sección dedicada, búsquedas en tendencia
- Tracking por WebSocket en tiempo real (reemplazo del polling)
- Cupones, planes premium, espacios publicitarios
- Expansión de categorías, localización, expansión regional

---

## 10. Plan de sprints sugerido (~10–12 semanas, alineado a la Fase 2 "Desarrollo" del cronograma del plan de negocios)

| Sprint | Semanas | Entregable principal |
|---|---|---|
| 1 | 1–2 | Backend base: auth, modelo de datos, categorías, CRUD de productos |
| 2 | 3–4 | App comprador: onboarding, home, búsqueda, ficha de producto (sin checkout) |
| 3 | 5–6 | Panel vendedor: registro, KYC manual, alta de producto e imágenes |
| 4 | 7–8 | Checkout: dirección, cálculo de envío, integración de pasarela de pago (card + escrow), pago contra entrega |
| 5 | 9–10 | App rider: disponibilidad, aceptación, recolección/entrega, wallet con tope de efectivo |
| 6 | 11–12 | Panel admin interno, tracking del pedido (timeline + mapa), disputas mínimas, pruebas end-to-end, endurecimiento de reglas de negocio |

---

## 11. Checklist de lanzamiento (Definition of Done V1)

- [ ] Pasarela de pago negociada e integrada en ambiente de producción
- [ ] Flujo completo comprador→vendedor→rider probado con dinero real de prueba (sandbox)
- [ ] Reglas de escrow (liberación, disputa, auto-release) verificadas con casos límite
- [ ] Tope de C$5,000 aplicado correctamente en checkout
- [ ] Tope de efectivo del rider bloqueando nuevas asignaciones al alcanzarse
- [ ] KYC de al menos un lote de vendedores piloto aprobado manualmente
- [ ] Notificaciones push funcionando en los tres eventos clave: nueva orden, cambio de estado, entrega
- [ ] Política de privacidad y T&C publicados y enlazados en el registro
- [ ] Plan de soporte/servicio al cliente operativo para el lanzamiento (mencionado en el plan de negocios como diferenciador)
