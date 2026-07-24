# Plan de Prototipado Visual — Fase 0
## NOMI Marketplace: interfaces sin backend real

Este es un plan **previo** al `Plan_Implementacion_V1_MVP_NOMI.md`. El objetivo es poder tocar y probar las pantallas con usuarios reales antes de invertir tiempo/dinero en backend, pasarela de pago o integraciones. Nada de lo aquí construido se descarta: si se hace bien, la mayor parte del código pasa directo a la V1 real.

---

## 0. Objetivo de esta fase

Validar la experiencia de uso (¿se entiende el catálogo? ¿el checkout genera confianza? ¿publicar un producto se siente fácil para un vendedor no técnico?) **antes** de comprometer semanas de desarrollo en escrow, KYC o integración bancaria — que son las partes más caras y lentas de construir, y las que menos margen de error permiten cambiar después.

---

## 1. Dos caminos posibles

| | Opción A — Código real con datos falsos (recomendada) | Opción B — Prototipo en Figma |
|---|---|---|
| Qué es | Mismas apps reales (React Native/Expo, Next.js) pero sin llamadas a un backend: los datos vienen de archivos JSON locales | Pantallas diseñadas y enlazadas para simular navegación, sin una línea de código |
| Reutilización futura | Alta: la interfaz construida se conecta después a la API real, casi sin reescribir | Nula: se usa solo como referencia visual, se descarta al programar |
| Velocidad de iteración | Media (requiere un desarrollador front-end) | Muy alta (un diseñador puede cambiar flujos en minutos) |
| Cuándo conviene | Ya cuentan con al menos un desarrollador disponible desde ahora | Aún no han contratado a nadie de desarrollo y quieren validar la idea (con usuarios o incluso con inversionistas) antes de gastar en programación |

Mi recomendación: si el desarrollo va a empezar en las próximas semanas de cualquier forma, ir directo con la **Opción A** — el esfuerzo de maquetar en Figma y luego reconstruir todo en código es doble trabajo. Si todavía no hay nadie programando y quieren algo para mostrar antes de comprometer presupuesto, la Opción B es más rápida.

El resto de este plan asume la **Opción A**, por ser la que mejor conecta con el resto de la planificación técnica ya hecha.

---

## 2. Qué se simula (mock) por aplicación

### App Comprador
- Catálogo fijo: un archivo `products.json` con 20–30 productos de ejemplo (usar imágenes de stock/placeholder)
- Login: acepta cualquier combinación de correo/contraseña, o 2–3 usuarios de prueba predefinidos
- Carrito: vive solo en memoria de la app (React state), se pierde al cerrar la app — no hay persistencia real todavía
- Checkout: recorre todas las pantallas reales (dirección, resumen, método de pago) pero termina en una pantalla de "pago exitoso" sin cobrar nada
- Seguimiento de pedido: una animación de 3–4 estados predefinidos con temporizador (no hay GPS real ni backend detrás)

### Panel Vendedor (web)
- Alta de producto: el formulario funciona completo (validaciones incluidas), pero "guarda" en un arreglo local de la sesión del navegador, no en una base de datos
- KYC: acepta cualquier documento subido, sin cola de revisión real
- El inventario de este panel **no está sincronizado** con el catálogo que ve la app de comprador — son datos de prueba independientes en esta fase

### App Rider
- Pantalla de "pedido disponible" con datos ficticios de origen/destino/tarifa
- Mapa estático o con una ruta animada predefinida (no hay ubicación GPS real transmitida)
- Botones de "recolectado" / "entregado" que solo cambian un estado local

**Importante:** en esta fase las tres apps corren de forma aislada, cada una con sus propios datos de prueba. No hay sincronización entre comprador-vendedor-rider todavía — eso empieza a existir en la V1 real, cuando hay un backend detrás.

---

## 3. Pantallas a construir, priorizadas

| Prioridad | App | Pantalla |
|---|---|---|
| Alta | Comprador | Onboarding + login/registro (mock) |
| Alta | Comprador | Home + categorías |
| Alta | Comprador | Búsqueda + filtros |
| Alta | Comprador | Ficha de producto |
| Alta | Comprador | Carrito |
| Alta | Comprador | Checkout (dirección, método de pago, resumen) |
| Alta | Comprador | Seguimiento de pedido (timeline + mapa simulado) |
| Media | Vendedor (web) | Registro + KYC (mock) |
| Media | Vendedor (web) | Alta de producto con imágenes y variantes |
| Media | Vendedor (web) | Lista de productos (activar/pausar) |
| Media | Rider | Disponibilidad + oferta de pedido |
| Media | Rider | Recolección + entrega |
| Baja (se puede omitir en esta fase) | Comprador | Recuperación de contraseña, historial de compras, cupones |
| Baja | Vendedor | Métricas de rendimiento, horarios de atención |

Las de prioridad "alta" son las que más impactan la confianza y la facilidad de uso — el corazón de la propuesta de valor de NOMI. Las de "baja" no aportan mucho a lo que se quiere validar con usuarios en esta fase y se pueden dejar para cuando se construya la versión real.

---

## 4. Ejemplo de datos de prueba (`products.json`)

```json
[
  {
    "id": "p001",
    "title": "Camisa de lino manga larga",
    "category": "Ropa",
    "price": 450,
    "variants": [
      { "color": "Azul", "size": "M", "stock": 8 },
      { "color": "Azul", "size": "L", "stock": 3 }
    ],
    "images": ["https://picsum.photos/seed/p001a/600/600"],
    "rating": 4.6,
    "seller": "Tienda El Hilo"
  }
]
```

Usar un generador de placeholders (como picsum.photos) para las imágenes evita perder tiempo consiguiendo fotos reales en esta fase.

---

## 5. Cómo probarlo con usuarios reales

- **App móvil (Expo Go):** se genera un link/QR que cualquier persona puede abrir en su propio teléfono sin necesidad de publicar la app en las tiendas ni compilar un instalable. Ideal para sesiones de prueba remotas o presenciales.
- **Panel web (Vercel/Netlify):** un deploy gratuito da un link de vista previa que se puede compartir directamente con vendedores piloto para que prueben el flujo de alta de producto.

---

## 6. Qué observar durante las pruebas

No se trata solo de "¿le gustó?" — conviene mirar puntualmente:

- ¿El usuario entiende, sin explicación, que su pago queda protegido hasta que confirme la entrega?
- ¿Encuentra un producto por categoría o por búsqueda sin ayuda?
- ¿El formulario de alta de producto se siente tedioso para alguien no técnico (pensando en el perfil MIPYME del plan de negocios)?
- ¿El checkout genera dudas o abandono en algún paso concreto?
- ¿El mapa de seguimiento transmite confianza aunque sea simulado?

Sugiero 5–8 entrevistas cortas con personas del público objetivo (consumidores urbanos y dueños de MIPYME) antes de pasar a construir el backend real — es la forma más barata de detectar problemas de UX.

---

## 7. Transición de este prototipo a la V1 real

Si se siguió la Opción A, el trabajo para pasar a la V1 (`Plan_Implementacion_V1_MVP_NOMI.md`) consiste en:

1. Aislar toda la lectura/escritura de datos falsos detrás de una capa de "API simulada" (funciones que hoy devuelven datos de un JSON con un pequeño retraso simulado, imitando una llamada real)
2. Reemplazar esa capa por llamadas HTTP reales al backend, sin tocar los componentes visuales
3. Conectar autenticación real (hoy es un login que acepta cualquier dato)
4. Conectar el mapa a la ubicación real del rider (hoy es una animación fija)
5. Conectar el checkout a la pasarela de pago real (hoy termina en una pantalla falsa de éxito)

Si la interfaz se construyó con esta separación clara desde el inicio, el paso de "bonito pero falso" a "funcional" es mayormente de fontanería (plumbing), no de rediseño.

---

## 8. Cronograma corto sugerido (2–3 semanas)

| Semana | Entregable |
|---|---|
| 1 | Pantallas de la app comprador (onboarding → checkout → seguimiento) con datos mock |
| 2 | Panel de vendedor (alta de producto) + pantallas clave de la app rider |
| 3 | Pruebas de usabilidad con 5–8 personas + ajustes de UI según hallazgos |
