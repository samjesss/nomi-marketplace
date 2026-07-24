# Guía de la codebase compradora

## Propósito

Esta aplicación es un prototipo visual ejecutable. Valida la experiencia compradora y las reglas principales del dominio, pero todavía no es un cliente conectado a producción. El código debe permitir reemplazar datos simulados por servicios reales sin rediseñar las pantallas desde cero.

## Recorrido técnico

1. `App.tsx` carga fuentes, proveedores, navegación y la notificación simulada.
2. `navigation/AppNavigator.tsx` separa el stack principal de las cinco pestañas.
3. `screens/` compone cada flujo visible.
4. `components/` contiene primitivas reutilizables y piezas de catálogo.
5. `store/AppContext.tsx` mantiene únicamente el estado temporal del prototipo, incluidas las compras completadas durante la sesión y el perfil editable.
6. `domain/commerce.ts` contiene reglas puras de agrupación y entrega.
7. `data/` funciona como repositorio local mientras no exista API.

Las fotografías locales del catálogo viven en `apps/buyer/assets/products/` y se resuelven desde `data/productImages.ts`. `ProductVisual` conserva el visual gráfico por categoría como fallback si un asset falta o no puede cargarse; los campos `Product.image` siguen conteniendo URLs placeholder para una futura fuente remota.

## Límites importantes

- `purchase`, `order` y `delivery` son entidades distintas. Una compra puede producir varios pedidos; cada pedido pertenece a un vendedor y tiene una entrega.
- Las pantallas no deben duplicar cálculos de entrega. Deben usar `domain/commerce.ts`.
- `theme.ts` concentra color, tipografía, espacio, radios y moneda.
- `motion.ts` concentra movimiento compartido y la preferencia del sistema.
- La caché de `store/searchSession.ts` es deliberadamente temporal; no representa almacenamiento de cuenta.
- `CartScreen` es la pestaña con dock. `CartStackScreen` es la presentación abierta desde un producto. Comparten `CartContent`, pero no deben volver a inferirse mediante `canGoBack()`.

## Cómo añadir una pantalla

1. Definir sus parámetros en `types.ts`.
2. Crear una exportación nombrada en `screens/`.
3. Registrarla en `AppNavigator.tsx` con una transición coherente.
4. Usar `Screen`, `PageHeader`, `Button`, `Field` y demás primitivas antes de crear controles nuevos.
5. Declarar `accessibilityRole`, etiqueta y estado en cada interacción.
6. Ejecutar TypeScript y una exportación web antes de compartirla.

## Rendimiento actual

- Los productos, vendedores y categorías mock tienen índices por ID para evitar búsquedas lineales repetidas.
- El formateador monetario se crea una sola vez.
- Los filtros y resultados se derivan con `useMemo`; el texto de sugerencias tiene una pequeña espera para no procesar cada pulsación inmediatamente.
- Las colecciones visibles son pequeñas. Cuando el catálogo sea real, las cuadrículas dentro de `ScrollView` deberán migrar a listas virtualizadas con paginación del servidor.

## Ruta obligatoria antes del MVP real

1. Introducir repositorios asíncronos para catálogo, cuenta, carrito, pagos y pedidos.
2. Dividir `AppContext` por dominios o adoptar una solución con selectores; hoy cualquier cambio del contexto puede actualizar consumidores no relacionados.
3. Sustituir la caché de búsqueda y el estado de sesión por persistencia segura según la cuenta.
4. Añadir consultas paginadas, estados de error, reintentos y cancelación de solicitudes.
5. Incorporar pruebas unitarias para `domain/` y `utils/`, pruebas de flujos críticos y CI.
6. Añadir observabilidad, analítica con consentimiento y un límite de errores conectado a monitoreo.
7. Modelar dinero en unidades menores y contratos de API versionados antes de procesar pagos reales.

Estas tareas no se simulan dentro del prototipo porque crear abstracciones sin proveedor, API ni segundo consumidor produciría una arquitectura ficticia.

## Verificación local

```bash
pnpm typecheck
pnpm test
pnpm --filter @nomi/buyer exec expo install --check
pnpm --filter @nomi/buyer exec expo export --platform web
```

La revisión final de iOS debe hacerse en Expo Go o en una compilación preview; la web ayuda a inspeccionar composición, pero no sustituye gestos, teclado, áreas seguras ni rendimiento nativo.
