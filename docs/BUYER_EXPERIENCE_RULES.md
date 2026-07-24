# Reglas de experiencia compradora — prototipo visual actual

## Propósito y estado

Este documento traduce la experiencia visual del comprador a reglas comprensibles para diseño, programación, operaciones y administración. La aplicación continúa usando datos simulados: no procesa pagos, no crea pedidos reales y no calcula rutas geográficas.

Las cifras y plazos aquí descritos son hipótesis de prototipo. Antes del MVP deben validarse con NOMI Logística, finanzas, la pasarela de pago y asesoría legal en Nicaragua.

## Unidad de compra, pedido y entrega

- Una `purchase` es la compra completa que confirma el comprador.
- La compra puede contener productos de varios vendedores.
- Cada vendedor genera exactamente un `order` independiente.
- Cada pedido genera su propia `delivery`.
- El comprador puede ver un solo total y un solo momento de pago, pero confirmaciones, cancelaciones, reclamos y reembolsos se resuelven por pedido.

```text
purchase NOMI-2607
  payment
  order seller-A
    delivery-A
  order seller-B
    delivery-B
```

## Estados de un pedido

| Estado técnico propuesto | Etiqueta para el comprador | Acción posible |
| --- | --- | --- |
| `pending_seller` | Esperando confirmación | Cancelar o solicitar ayuda |
| `confirmed` | Disponibilidad confirmada | Ver fecha estimada |
| `pickup_scheduled` | Recolección programada | Ver detalles |
| `collected` | Recolectado por NOMI | Solicitar ayuda |
| `sorting` | En centro de clasificación | Solicitar ayuda |
| `in_transit` | En tránsito | Ver estimación |
| `last_mile` | En ruta hacia vos | Seguimiento GPS cuando exista |
| `delivered` | Entregado | Confirmar o reportar problema |
| `buyer_confirmed` | Entrega confirmada | Calificar producto y vendedor |
| `cancelled` | Cancelado | Ver reembolso |
| `disputed` | En revisión | Ver caso de soporte |

El seguimiento GPS se reserva para última milla. Los estados anteriores muestran eventos operativos, no una animación de preparación propia de comida o productos perecederos.

## Cálculo provisional de cada entrega

La interfaz usa `src/domain/commerce.ts` como única fuente del cálculo. Cada pedido recibe una cotización separada formada por:

| Variable | Regla simulada |
| --- | --- |
| Base operativa | C$38 por pedido |
| Recorrido | C$18 cercano, C$32 medio o C$52 extendido |
| Peso | C$10 por kilogramo iniciado después del primer kilogramo |
| Volumen | Incluido para pequeño, C$12 mediano, C$28 grande |
| Manejo frágil | C$18 si el pedido contiene al menos un artículo frágil |
| Unidades adicionales | C$4 por unidad después de la primera |

Mientras no existan mapas ni coordenadas, la distancia es una banda aproximada derivada de la zona logística del vendedor y la zona seleccionada por el comprador. El MVP deberá reemplazarla por datos reales sin cambiar las pantallas.

## Métodos de pago

### Pago protegido

- Admite todas las compras cubiertas por el marketplace.
- El comprador ve un pago, pero NOMI mantiene trazabilidad contable por pedido.
- La liberación al vendedor depende de la entrega y de las reglas definitivas de confirmación.
- Un reclamo pausa solamente el monto asociado al pedido afectado.
- El prototipo no captura ni almacena datos bancarios reales.

### Pago contra entrega

- En el prototipo se ofrece hasta C$5,000.
- No se ofrece en la zona de cobertura extendida.
- El cobro sucede durante la entrega y no existe custodia previa.
- En el MVP también podrá depender del perfil del comprador, categoría, riesgo, disponibilidad de cambio y capacidad de la ruta.
- Un reembolso posterior podría requerir transferencia u otro mecanismo, pendiente de definición.

## Cancelaciones

- Antes de la recolección: cancelación completa del pedido y reversión del pago si ya fue autorizado.
- Después de la recolección: soporte revisa si puede detenerse la ruta y cuáles costos operativos ya se generaron.
- Cancelar un pedido no cancela los pedidos de otros vendedores dentro de la misma compra.
- Si el vendedor no confirma disponibilidad dentro del plazo definido, el pedido se cancela y el monto correspondiente se reversa.

## Devoluciones, faltantes y daños

- La elegibilidad de una devolución depende de categoría, condición del producto y política publicada.
- Un faltante permite reposición o reembolso parcial sin afectar los demás artículos.
- Para daños, el comprador aporta fotos del producto, empaque y etiqueta.
- NOMI revisa evidencias del vendedor y registros de custodia de recolección, clasificación y entrega.
- El pago del pedido afectado permanece pausado durante la revisión.
- El plazo definitivo para reportar y la asignación contractual de responsabilidad siguen pendientes de validación legal y operativa.

## Comisión del marketplace

- La comisión se descuenta del pago al vendedor; no aparece como recargo separado para el comprador.
- El rango conversado es 20–25% y debe ser configurable por categoría, campaña o acuerdo comercial.
- Para planeación puede usarse 22.5% como escenario medio, pero el prototipo no liquida comisiones.
- Impuestos, retenciones, costo de pasarela y subsidios de envío deben registrarse por separado de la comisión.

## Criterios UX de aceptación

- Todo elemento con apariencia de botón debe producir respuesta inmediata.
- Toda pantalla secundaria debe ofrecer una salida clara hacia atrás.
- La dirección elegida debe ser visible antes de calcular o confirmar la compra.
- El carrito y checkout deben explicar por qué existen varios pedidos y entregas.
- Cambiar cantidades debe recalcular productos y entregas sin recargar la aplicación.
- Los estados vacíos deben ofrecer una acción útil.
- Ninguna tarjeta debe depender de que un título ocupe exactamente una o dos líneas.
- Tocar la barra de búsqueda en Inicio debe abrir Buscar con el campo enfocado; entrar desde el dock no debe abrir el teclado automáticamente.
- La tarjeta completa de una tienda debe abrir su escaparate. `Ver todas` debe llevar al directorio de tiendas por categorías.
- El panel de filtros debe seguir el gesto vertical, permitir posiciones expandida y reducida, y cerrarse con un arrastre descendente claro.
- La personalización del escaparate puede cambiar contenido y acentos aprobados, pero no las fuentes, controles o reglas de navegación de NOMI.
- Blinker se reserva para títulos expresivos; Inter se usa para el resto de la interfaz.
- El contenido debe continuar siendo legible en el ancho reducido de un iPhone y en la vista web de 430 px.

## Decisiones pendientes antes del MVP

1. Proveedor y estructura legal del pago protegido.
2. Plazo exacto de liberación y confirmación del comprador.
3. Cobertura, tarifas y niveles de servicio de NOMI Logística.
4. Categorías excluidas de contra entrega o devolución.
5. Plazos de cancelación, reclamo y reembolso.
6. Responsabilidad contractual por daño en cada punto de custodia.
7. Comisión final y tratamiento fiscal.
8. Requisitos de identidad para compradores y vendedores.
