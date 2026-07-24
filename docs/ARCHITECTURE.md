# Arquitectura del prototipo comprador

## Objetivo

Validar la experiencia compradora en iPhone sin comprometer el futuro backend. El prototipo debe sentirse completo, pero nunca fingir que ejecuta pagos o logística reales.

## Lenguaje del dominio

- **Compra (`purchase`)**: operación general confirmada por el comprador. Puede incluir varios vendedores y un solo pago visible.
- **Pedido (`order`)**: subconjunto de la compra perteneciente a un único vendedor.
- **Entrega (`delivery`)**: traslado logístico de un pedido. En el MVP se asume una entrega por pedido.
- **Pago (`payment`)**: transacción asociada a la compra, con distribución contable posterior por pedido.

```text
purchase
  payment
  order seller-A
    delivery-A
  order seller-B
    delivery-B
```

El usuario puede cancelar, seguir, confirmar o reclamar cada pedido de forma independiente. Los reembolsos parciales deberán respetar esta misma separación cuando exista una pasarela real.

## Capas actuales

1. `screens`: composición de experiencias y estados de pantalla.
2. `components`: primitivas visuales y componentes de catálogo.
3. `store`: estado de sesión, carrito y favoritos en memoria.
4. `data`: repositorio mock de productos, vendedores y categorías.
5. `types`: contratos del dominio y de navegación.
6. `theme`: paleta, espaciado, radios y formatos compartidos.

## Próxima evolución

Antes del backend, el estado mock debe moverse a interfaces de repositorio asíncronas:

```ts
interface CatalogRepository {
  listProducts(filters?: ProductFilters): Promise<Product[]>;
  getProduct(id: string): Promise<Product>;
}
```

La implementación inicial leerá datos locales con latencia simulada. Posteriormente se reemplazará por HTTP sin cambiar las pantallas.

## Decisiones confirmadas

- Lanzamiento operativo inicial: Managua.
- Plataforma de prototipo: iPhone; diseño responsivo para otros tamaños.
- Invitados pueden explorar; deben identificarse al finalizar la compra.
- Una cuenta compradora puede iniciar un registro separado como vendedor.
- Moneda e interfaz: córdobas y español.
- Pasarela, custodia, disputas y responsabilidades por daños siguen pendientes de validación comercial y legal.
- NOMI Plus y cupones se mantienen fuera del prototipo inicial.
- La empresa hermana se representa provisionalmente como `NOMI Logística`.

## Identidad visual

La implementación conserva los rasgos reconocibles del Figma: verde petróleo, turquesa, blanco, degradados y geometría orgánica. Por decisión actual, la marca visible usa solamente el nombre `NOMI` como wordmark en Blinker; no se incluye un símbolo de caja. La guía formal de marca se producirá después de estabilizar el prototipo para documentar decisiones comprobadas y no supuestos tempranos.

Blinker se reserva para titulares, cifras y mensajes expresivos. Inter es la tipografía base para controles, formularios, navegación y textos informativos.

## Escaparates configurables

Cada vendedor contiene un objeto `storefront` que describe solamente opciones seguras de presentación: lema, categorías, colores aprobados, ícono y nombre de la colección destacada. La aplicación compradora usa esos datos para diferenciar las tiendas sin duplicar pantallas ni permitir que cambien la navegación principal.

La futura aplicación de vendedor editará esa configuración mediante plantillas de NOMI. NOMI continuará controlando tipografías, estructura, botones, accesibilidad, estados de compra y componentes de producto. No se plantea un constructor libre de páginas para la primera versión.

El directorio de tiendas agrupa vendedores por las categorías declaradas en `storefront.categoryIds`. Las tarjetas completas abren la tienda correspondiente; la acción `Ver todas` abre el directorio y nunca selecciona un vendedor por defecto.

## Reglas compradoras

Las reglas operativas simuladas del prototipo visual actual están documentadas en `docs/BUYER_EXPERIENCE_RULES.md`. Los cálculos visibles de entrega viven en `src/domain/commerce.ts` para evitar fórmulas duplicadas entre carrito, checkout y detalle. La orientación para extender el código está en `docs/CODEBASE_GUIDE.md` y el sistema de movimiento en `docs/MOTION_GUIDELINES.md`.
