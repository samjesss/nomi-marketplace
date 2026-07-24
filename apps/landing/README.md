# Landing de NOMI

Web institucional estática construida con Next.js, TypeScript y CSS Modules. No usa backend, base de datos,
analítica ni cookies de seguimiento.

## Desarrollo local

En Windows PowerShell, si aparece que `pnpm` no se reconoce, instalalo una sola vez desde la terminal:

```powershell
npm.cmd install --global pnpm@10.14.0
```

Cerrá y volvé a abrir la terminal después de la instalación. Luego comprobá que esté disponible:

```powershell
pnpm --version
```

Desde la raíz del repositorio:

```bash
pnpm landing
```

Para comprobar la versión publicable:

```bash
pnpm --filter @nomi/landing typecheck
pnpm --filter @nomi/landing lint
pnpm --filter @nomi/landing test
pnpm build:landing
```

El build estático queda en `apps/landing/out`.

## Configuración

Copiá `.env.example` como `.env.local` y completá únicamente valores reales. Los datos empresariales y redes que
queden vacíos no se muestran.

Mientras la app no esté publicada, mantené:

```env
NEXT_PUBLIC_BUYER_MODE=prototype
NEXT_PUBLIC_SELLER_MODE=prototype
```

Cuando existan los destinos de producción:

```env
NEXT_PUBLIC_BUYER_MODE=stores
NEXT_PUBLIC_BUYER_APP_STORE_URL=https://...
NEXT_PUBLIC_BUYER_PLAY_STORE_URL=https://...
NEXT_PUBLIC_SELLER_MODE=url
NEXT_PUBLIC_SELLER_URL=https://vendedores.tu-dominio.com
```

Los dos enlaces de tiendas deben existir para activar los botones de descarga. Si falta alguno, la landing conserva
automáticamente el modo prototipo. El portal vendedor funciona de la misma forma: requiere el modo `url` y una URL
real.

## Qué significa usar Next.js aquí

Next.js es la estructura sobre React que organiza las páginas, la navegación, los metadatos y el proceso de build. En
este proyecto se usa para generar archivos estáticos: el navegador recibe HTML, CSS y JavaScript normales, sin que NOMI
necesite un servidor permanente. No reemplaza ni transforma la app Expo; ambas comparten marca y contenido, pero son
productos separados y pueden evolucionar de forma independiente.
