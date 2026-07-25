# NOMI Marketplace

NOMI 0.4.0 es un prototipo reutilizable del marketplace de Nicaragua. Incluye un landing institucional en Next.js y la app compradora para iPhone, construida con Expo, React Native y TypeScript.

## Estado actual

La app usa datos simulados y no realiza pagos, autenticación, geolocalización ni entregas reales. La interfaz está preparada para reemplazar gradualmente esos adaptadores por servicios reales.

Flujos disponibles:

- onboarding y navegación como invitado;
- registro e inicio de sesión simulados;
- home, categorías, búsqueda y filtros rápidos;
- detalle de producto, variantes y favoritos;
- carrito agrupado por vendedor;
- checkout único que produce pedidos independientes;
- pago protegido y contra entrega simulados;
- confirmación, listado de pedidos y seguimiento;
- cuenta compradora y acceso separado al registro de vendedor;
- tiendas públicas con catálogo, métricas y seguimiento simulado;
- direcciones seleccionables y estimación de entrega por vendedor;
- notificaciones, favoritos, métodos de pago y opiniones verificadas;
- cancelaciones, devoluciones, daños y solicitudes de soporte simuladas;
- reglas diferenciadas para pago protegido y contra entrega.

La release `0.4.0` presenta el nuevo landing como puerta de entrada del producto y conserva la experiencia compradora refinada. NOMI sigue siendo un prototipo: las integraciones de negocio y los datos de la app buyer continúan siendo simulados.

## Novedades 0.4.0

- landing responsive con propuesta de valor, recorridos para compradores y vendedores, categorías locales, principios de confianza y FAQ;
- modal de registro de interés con validación local y navegación accesible;
- búsqueda, filtros, ofertas, transición Inicio → Buscar y defensas de datos reforzadas en la app buyer;
- assets de producto optimizados y una base de componentes más mantenible.

## Estructura

```text
apps/
  landing/                Sitio institucional y registro de interés (Next.js)
    src/
      app/                Rutas, layout, metadata y export estático
      components/         Secciones y componentes interactivos
      content/            Navegación y copy del sitio
  buyer/                  App móvil del comprador
    src/
      components/         Componentes reutilizables
      data/               Catálogo mock
      domain/             Reglas puras de compra y entrega
      navigation/         Navegación de stack y tabs
      screens/            Pantallas agrupadas por dominio
      store/              Estado temporal del prototipo
      motion.ts           Tokens y preferencia de movimiento reducido
      theme.ts             Tokens visuales
      types.ts             Contratos de datos y navegación
docs/
  ARCHITECTURE.md          Decisiones de producto y arquitectura
  BUYER_EXPERIENCE_RULES.md Reglas provisionales del comprador
```

Los futuros frentes `seller`, `rider` y `admin` se agregarán como aplicaciones hermanas dentro de `apps/`. La lógica y tipos verdaderamente compartidos pasarán a `packages/` cuando aparezca el segundo consumidor real; hacerlo antes añadiría abstracción sin beneficio.

## Requisitos

- Node.js 20.19 o posterior
- pnpm 10.14 o posterior
- Expo Go en un iPhone para pruebas rápidas de la app buyer
- un navegador moderno para revisar el landing

## Ejecución

En esta computadora se puede abrir `INICIAR_NOMI.cmd` con doble clic. El archivo inicia el servidor y muestra el código QR para el iPhone.

Si la conexión por la red local falla, usar `INICIAR_NOMI_TUNEL.cmd`.

Para revisar el prototipo desde una computadora, abrir `INICIAR_NOMI_WEB.cmd`. La app se muestra centrada con el ancho aproximado de un iPhone; esta vista facilita las revisiones, pero el iPhone físico continúa siendo la referencia principal.

Alternativamente, desde una terminal configurada:

```bash
pnpm install
pnpm landing
```

Para abrir la app buyer:

```bash
pnpm buyer
```

El landing queda disponible en `http://localhost:3000`. Para buyer, escanear el código QR con Expo Go. En este prototipo cualquier envío de los formularios de acceso inicia una sesión simulada.

## Verificación

```bash
pnpm --filter @nomi/landing typecheck
pnpm --filter @nomi/landing lint
pnpm --filter @nomi/landing test
pnpm build:landing
pnpm --filter @nomi/buyer typecheck
pnpm --filter @nomi/buyer test
pnpm build:buyer:web
pnpm --filter @nomi/buyer exec expo export --platform ios
```

## Convenciones

- El código y los nombres técnicos están en inglés; la interfaz está en español nicaragüense.
- Las cantidades monetarias se representan como números enteros de córdobas en el prototipo.
- Los componentes visuales consumen tokens de `theme.ts`; no deben introducir colores aislados sin justificar.
- Las animaciones consumen tokens de `motion.ts`, respetan la preferencia de movimiento reducido y deben comunicar una acción o cambio de estado.
- Una `purchase` representa el checkout del comprador. Cada vendedor genera un `order` separado y cada pedido tiene su propia `delivery`.
- Las integraciones externas deben introducirse detrás de adaptadores; las pantallas no deben depender directamente del proveedor de pagos, mapas o autenticación.

## Referencias de producto

- `NOMI - Mobile App (1).pdf`: referencia visual original.
- `Plan_Prototipo_Visual_NOMI.md`: alcance de la fase actual.
- `Plan_Implementacion_V1_MVP_NOMI.md`: transición al MVP real.
- `Plan_Extendido_Roadmap_NOMI.md`: evolución posterior.
- `Plan_de_Negocio_Extenso_NOMI.md`: estrategia y operación.
- `docs/BUYER_EXPERIENCE_RULES.md`: reglas provisionales de compra, entrega, pagos y reclamos del prototipo visual actual.
- `docs/CODEBASE_GUIDE.md`: mapa técnico y ruta para incorporar al futuro equipo.
- `docs/MOTION_GUIDELINES.md`: principios, inventario y criterios de aceptación del movimiento.
