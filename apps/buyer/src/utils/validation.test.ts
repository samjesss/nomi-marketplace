import { describe, expect, it } from 'vitest';

import {
  formatCardNumber,
  formatExpiry,
  formatNicaraguaPhone,
  isValidCardNumber,
  isValidCvv,
  isValidEmail,
  isValidFutureExpiry,
  isValidNicaraguaPhone,
} from './validation';

describe('Nicaragua contact validation', () => {
  it('normalizes local and country-code phone numbers', () => {
    expect(formatNicaraguaPhone('88881234')).toBe('8888 1234');
    expect(formatNicaraguaPhone('+505 8888-1234')).toBe('8888 1234');
    expect(isValidNicaraguaPhone('8888 1234')).toBe(true);
    expect(isValidNicaraguaPhone('1234')).toBe(false);
  });

  it('accepts plausible emails and rejects incomplete ones', () => {
    expect(isValidEmail('maria@correo.com')).toBe(true);
    expect(isValidEmail('maria@correo')).toBe(false);
  });
});

describe('mock payment validation', () => {
  it('formats and validates a Luhn-compatible card number', () => {
    expect(formatCardNumber('4242424242424242')).toBe('4242 4242 4242 4242');
    expect(isValidCardNumber('4242 4242 4242 4242')).toBe(true);
    expect(isValidCardNumber('4242 4242 4242 4241')).toBe(false);
  });

  it('validates expiry and CVV boundaries', () => {
    const now = new Date('2026-07-18T12:00:00-06:00');
    expect(formatExpiry('0829')).toBe('08/29');
    expect(isValidFutureExpiry('07/26', now)).toBe(true);
    expect(isValidFutureExpiry('06/26', now)).toBe(false);
    expect(isValidFutureExpiry('13/29', now)).toBe(false);
    expect(isValidCvv('123')).toBe(true);
    expect(isValidCvv('12')).toBe(false);
  });
});
