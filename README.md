# NOMI Marketplace

Prototipo reutilizable del marketplace de Nicaragua. El primer frente implementado es la app compradora para iPhone, construida con Expo, React Native y TypeScript.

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

La versión base publicada es `prototype-v0.3.0`. Las mejoras posteriores se validan primero en una rama de trabajo antes de integrarse a `main`; el campo `version` no se cambia hasta aprobar una nueva candidata completa.

## Estructura

```text
apps/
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
- Expo Go en un iPhone para pruebas rápidas

## Ejecución

En esta computadora se puede abrir `INICIAR_NOMI.cmd` con doble clic. El archivo inicia el servidor y muestra el código QR para el iPhone.

Si la conexión por la red local falla, usar `INICIAR_NOMI_TUNEL.cmd`.

Para revisar el prototipo desde una computadora, abrir `INICIAR_NOMI_WEB.cmd`. La app se muestra centrada con el ancho aproximado de un iPhone; esta vista facilita las revisiones, pero el iPhone físico continúa siendo la referencia principal.

Alternativamente, desde una terminal configurada:

```bash
pnpm install
pnpm buyer
```

Escanear el código QR con Expo Go. En este prototipo cualquier envío de los formularios de acceso inicia una sesión simulada.

## Verificación

```bash
pnpm typecheck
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
