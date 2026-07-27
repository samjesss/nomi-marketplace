export type ProductSharePayload = {
  title: string;
  text: string;
};

export type ProductSharePlatform = 'web' | 'native';

export type ProductShareResult =
  | { status: 'shared'; content: 'text' | 'clipboard' }
  | { status: 'cancelled' }
  | { status: 'failed'; message: string };

type NativeShareResponse = { action?: string; dismissedAction?: boolean; message?: string; name?: string };
type ShareText = (payload: { title: string; text: string }) => Promise<NativeShareResponse | unknown>;
type WebShareApi = {
  share?: (data: { title: string; text: string }) => Promise<void>;
};

type ProductSharingDependencies = {
  web?: WebShareApi | null;
  clipboard?: { writeText: (text: string) => Promise<void> } | null;
  textShare?: ShareText;
};

export function createProductSharePayload({ title, priceLabel }: { title: string; priceLabel: string }): ProductSharePayload {
  return {
    title,
    text: `${title} en NOMI \u00B7 ${priceLabel}`,
  };
}

export function isShareCancelled(value: unknown): boolean {
  if (!value) return false;
  if (typeof value === 'object' && value !== null) {
    const candidate = value as NativeShareResponse;
    if (candidate.action === 'dismissedAction' || candidate.dismissedAction || candidate.name === 'AbortError') return true;
    value = candidate.message;
  }
  return typeof value === 'string' && /cancel|dismiss|abort|did not share|user did not share/i.test(value);
}

export function productShareFeedback(result: ProductShareResult): string | undefined {
  if (result.status === 'cancelled') return undefined;
  if (result.status === 'failed') return result.message;
  if (result.content === 'clipboard') return 'Copiamos el texto del producto al portapapeles.';
  return 'Texto del producto compartido.';
}

export async function shareProduct(
  payload: ProductSharePayload,
  platform: ProductSharePlatform,
  dependencies: ProductSharingDependencies = {},
): Promise<ProductShareResult> {
  return platform === 'web' ? shareOnWeb(payload, dependencies) : shareOnNative(payload, dependencies);
}

async function shareOnNative(payload: ProductSharePayload, dependencies: ProductSharingDependencies): Promise<ProductShareResult> {
  const shareText = dependencies.textShare;
  if (!shareText) return failedResult('El compartir nativo no est\u00E1 disponible en esta versi\u00F3n de la app.');

  try {
    const response = await shareText({ title: payload.title, text: payload.text });
    return isShareCancelled(response) ? { status: 'cancelled' } : { status: 'shared', content: 'text' };
  } catch (error) {
    return isShareCancelled(error) ? { status: 'cancelled' } : failedResult('No pudimos abrir el men\u00FA para compartir. Intent\u00E1 de nuevo.');
  }
}

async function shareOnWeb(payload: ProductSharePayload, dependencies: ProductSharingDependencies): Promise<ProductShareResult> {
  const web = dependencies.web === undefined ? getWebShareApi() : dependencies.web;
  if (web?.share) {
    try {
      await web.share({ title: payload.title, text: payload.text });
      return { status: 'shared', content: 'text' };
    } catch (error) {
      return isShareCancelled(error) ? { status: 'cancelled' } : failedResult('No pudimos abrir el men\u00FA para compartir. Intent\u00E1 de nuevo.');
    }
  }

  const clipboard = dependencies.clipboard === undefined ? getClipboard() : dependencies.clipboard;
  if (clipboard) {
    try {
      await clipboard.writeText(payload.text);
      return { status: 'shared', content: 'clipboard' };
    } catch (error) {
      return isShareCancelled(error) ? { status: 'cancelled' } : failedResult('No pudimos copiar el producto. Intent\u00E1 de nuevo.');
    }
  }

  return failedResult('No pudimos compartir ni copiar el producto. Intent\u00E1 de nuevo.');
}

function getWebShareApi(): WebShareApi | null {
  if (typeof navigator === 'undefined' || typeof navigator.share !== 'function') return null;
  return { share: (data) => navigator.share(data) };
}

function getClipboard(): ProductSharingDependencies['clipboard'] {
  if (typeof navigator === 'undefined' || !navigator.clipboard?.writeText) return null;
  return { writeText: (text) => navigator.clipboard.writeText(text) };
}

function failedResult(message: string): ProductShareResult {
  return { status: 'failed', message };
}
