/**
 * Egypt (+20): domestic numbers often include a national trunk `0` (e.g. 010…).
 * E.164 must omit that zero after the country code (`+2010…`, not `+20010…`).
 */
export function stripEgyptTrunkAfterCountryCode(e164: string): string {
  if (!e164.startsWith('+20')) return e164;
  const rest = e164.slice(3).replace(/^0+/, '');
  return rest.length > 0 ? `+20${rest}` : e164;
}

/** Mobile NSN after +20: 10 digits, first digit 1 (e.g. 1012345678). */
export function isValidEgyptianMobileE164(phone: string): boolean {
  const trimmed = phone.trim().replace(/\s/g, '');
  const withPlus = trimmed.startsWith('+')
    ? trimmed
    : trimmed.length > 0
      ? `+${trimmed.replace(/\D/g, '')}`
      : '';
  if (!withPlus) return false;
  const normalized = stripEgyptTrunkAfterCountryCode(withPlus);
  if (!normalized.startsWith('+20')) return false;
  const nsn = normalized.slice(3);
  return /^\d{10}$/.test(nsn) && nsn.startsWith('1');
}
