export const digitsOnly = (value: string) => value.replace(/\D/g, '');

const nicaraguaPhoneDigits = (value: string) => {
  const digits = digitsOnly(value);
  return digits.length > 8 && digits.startsWith('505') ? digits.slice(3, 11) : digits.slice(0, 8);
};

export const formatNicaraguaPhone = (value: string) => {
  const digits = nicaraguaPhoneDigits(value);
  return digits.length > 4 ? `${digits.slice(0, 4)} ${digits.slice(4)}` : digits;
};

export const isValidNicaraguaPhone = (value: string) => nicaraguaPhoneDigits(value).length === 8;

export const isValidEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i.test(value.trim());

export const formatCardNumber = (value: string) => digitsOnly(value)
  .slice(0, 16)
  .replace(/(\d{4})(?=\d)/g, '$1 ');

export const isValidCardNumber = (value: string) => {
  const digits = digitsOnly(value);
  if (digits.length !== 16) return false;

  let sum = 0;
  let doubleDigit = false;
  for (let index = digits.length - 1; index >= 0; index -= 1) {
    let digit = Number(digits[index]);
    if (doubleDigit) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    doubleDigit = !doubleDigit;
  }
  return sum % 10 === 0;
};

export const formatExpiry = (value: string) => {
  const digits = digitsOnly(value).slice(0, 4);
  return digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
};

export const isValidFutureExpiry = (value: string, now = new Date()) => {
  const match = /^(\d{2})\/(\d{2})$/.exec(value);
  if (!match) return false;
  const month = Number(match[1]);
  const year = 2000 + Number(match[2]);
  if (month < 1 || month > 12) return false;
  return year > now.getFullYear() || (year === now.getFullYear() && month >= now.getMonth() + 1);
};

export const isValidCvv = (value: string) => /^\d{3,4}$/.test(digitsOnly(value));
