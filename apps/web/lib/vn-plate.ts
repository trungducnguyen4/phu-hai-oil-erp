/**
 * Auto-format Vietnamese license plates while typing.
 * Examples:
 * - "59g213776" -> "59G2-137.76"
 * - "71c12345"  -> "71C-123.45"
 * - "71c1234"   -> "71C-1234"
 * - "51ld12345" -> "51LD-123.45"
 */
export function formatVnLicensePlate(input: string): string {
  const clean = (input || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 10);
  if (!clean) return "";

  // 2 digits + 2 letters series (e.g. 51LD-123.45, 71MD-1234)
  const twoLetterMatch = clean.match(/^(\d{2}[A-Z]{2})(\d*)$/);
  if (twoLetterMatch) {
    const [, prefix, digits] = twoLetterMatch;
    const d = digits.slice(0, 5);
    if (!d) return prefix;
    if (d.length === 5) return `${prefix}-${d.slice(0, 3)}.${d.slice(3)}`;
    return `${prefix}-${d}`;
  }

  // 2 digits + 1 letter + digits (car/truck 4–5 digits OR motorcycle 1 series digit + 5 digits)
  const oneLetterMatch = clean.match(/^(\d{2}[A-Z])(\d*)$/);
  if (oneLetterMatch) {
    const [, prefix, digits] = oneLetterMatch;
    if (!digits) return prefix;
    if (digits.length >= 6) {
      // e.g. 59G213776 -> 59G2-137.76
      const d = digits.slice(0, 6);
      return `${prefix}${d[0]}-${d.slice(1, 4)}.${d.slice(4, 6)}`;
    }
    if (digits.length === 5) {
      // e.g. 71C12345 -> 71C-123.45
      return `${prefix}-${digits.slice(0, 3)}.${digits.slice(3)}`;
    }
    // 1..4 digits (progressive typing or older 4-digit plate)
    return `${prefix}-${digits}`;
  }

  return clean;
}
