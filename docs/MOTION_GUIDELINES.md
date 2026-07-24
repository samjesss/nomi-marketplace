# Sistema de movimiento de NOMI

## Intención

El movimiento de NOMI debe sentirse preciso, cálido y confiable. No existe para decorar cada cambio: confirma acciones, explica jerarquía espacial o enfoca un momento importante. Una interacción cotidiana nunca debe esperar a que termine una animación.

## Fuente única

Los valores compartidos viven en `apps/buyer/src/motion.ts`:

- `press`: respuesta táctil inmediata;
- `fast`: cierres y correcciones cortas;
- `standard`: paneles y cambios habituales;
- `emphasized`: entradas que necesitan mayor presencia;
- `spring.press`: botones y tarjetas;
- `spring.settle`: contenido que llega a su posición;
- `spring.expressive`: celebraciones excepcionales.

Las coreografías exclusivas pueden tener constantes locales con nombres, como `orderSuccessMotion`. No deben distribuir números anónimos por el JSX.

## Inventario actual

| Experiencia | Propósito | Comportamiento |
| --- | --- | --- |
| Botones y tarjetas | Confirmar contacto | Escala mínima y retorno rápido |
| Inicio | Dar jerarquía al primer contenido | Una sola entrada corta por montaje |
| Carrusel | Mostrar variedad | Desplazamiento lento, se pausa al interactuar |
| Skeletons | Comunicar espera | Pulso sutil, nunca brillo agresivo |
| Búsqueda y filtros | Mantener contexto espacial | Fondo atenuado y panel ligado al gesto |
| Aviso de carrito | Confirmar una acción reversible | Entrada breve y acceso directo al carrito |
| Notificación simulada | Presentar un evento externo | Entrada vertical, cierre automático o gesto ascendente |
| Compra confirmada | Marcar un hito | Una celebración única antes del resumen |
| Navegación | Explicar profundidad | Lateral para detalle; inferior para tareas modales |

## Movimiento reducido

La aplicación consulta la preferencia del sistema. En ese modo:

- el carrusel no avanza automáticamente;
- el onboarding elimina el flotado continuo y cambia de contenido sin desplazamiento;
- modales y navegación pueden aparecer sin transición;
- la confirmación de compra muestra directamente la información;
- skeletons mantienen una opacidad estable.

El contenido y las acciones deben ser idénticos con o sin movimiento.

## Criterios de aceptación

- El movimiento responde a una acción o explica un cambio de estado.
- No hay rebotes en paneles utilitarios ni movimientos simultáneos que compitan.
- Los gestos tienen umbral por distancia y velocidad, y vuelven limpiamente si no se completan.
- Ninguna animación bloquea volver, cerrar o continuar.
- El estado final queda claro aun si todos los fotogramas intermedios se omiten.
- No se agregan bucles automáticos fuera de cargas, onboarding o contenido promocional controlable.
- Toda nueva duración común se añade a `motion.ts` antes de repetirse en varias pantallas.
