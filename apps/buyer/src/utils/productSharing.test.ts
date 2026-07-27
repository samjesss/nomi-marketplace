import { describe, expect, it, vi } from 'vitest';

import {
  createProductSharePayload,
  isShareCancelled,
  productShareFeedback,
  shareProduct,
} from './productSharing';

describe('product sharing', () => {
  const payload = createProductSharePayload({ priceLabel: 'C$ 850', title: 'Camisa de lino' });

  it('builds a text-only payload without an image', () => {
    expect(payload).toEqual({
      text: 'Camisa de lino en NOMI \u00B7 C$ 850',
      title: 'Camisa de lino',
    });
    expect(payload).not.toHaveProperty('imageSource');
  });

  it('shares native text only', async () => {
    const textShare = vi.fn().mockResolvedValue({ action: 'sharedAction' });

    const result = await shareProduct(payload, 'native', { textShare });

    expect(result).toEqual({ content: 'text', status: 'shared' });
    expect(textShare).toHaveBeenCalledOnce();
    expect(textShare).toHaveBeenCalledWith({ title: payload.title, text: payload.text });
  });

  it('treats the iOS dismissedAction response as cancellation', async () => {
    const textShare = vi.fn().mockResolvedValue({ action: 'dismissedAction' });

    const result = await shareProduct(payload, 'native', { textShare });

    expect(result).toEqual({ status: 'cancelled' });
    expect(productShareFeedback(result)).toBeUndefined();
  });

  it('returns visible feedback for native sharing errors', async () => {
    const result = await shareProduct(payload, 'native', {
      textShare: vi.fn().mockRejectedValue(new Error('native failure')),
    });

    expect(result).toMatchObject({ status: 'failed' });
    expect(productShareFeedback(result)).toContain('No pudimos');
    expect(isShareCancelled({ name: 'AbortError' })).toBe(true);
    expect(isShareCancelled(new Error('network failure'))).toBe(false);
  });

  it('uses navigator.share for web text when available', async () => {
    const share = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal('navigator', { share });

    try {
      const result = await shareProduct(payload, 'web');

      expect(result).toEqual({ content: 'text', status: 'shared' });
      expect(share).toHaveBeenCalledWith({ title: payload.title, text: payload.text });
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('uses the clipboard when navigator.share is unavailable', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal('navigator', { clipboard: { writeText } });

    try {
      const result = await shareProduct(payload, 'web');

      expect(result).toEqual({ content: 'clipboard', status: 'shared' });
      expect(writeText).toHaveBeenCalledWith(payload.text);
      expect(productShareFeedback(result)).toContain('portapapeles');
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
