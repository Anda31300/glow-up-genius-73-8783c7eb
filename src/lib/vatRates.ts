// Standard VAT/GST rates for digital services, used ONLY to display an
// accurate tax-inclusive price per buyer country. Stripe Managed Payments
// computes the authoritative amount at checkout with the same rates — this
// table must track official rate changes (review yearly; last review 2026-07).
// Countries with sub-national rates (US, CA) are intentionally absent:
// display falls back to the base price + "taxes calculated at checkout".
const VAT_RATES: Record<string, number> = {
  // European Union
  AT: 0.20, BE: 0.21, BG: 0.20, HR: 0.25, CY: 0.19, CZ: 0.21, DK: 0.25,
  EE: 0.24, FI: 0.255, FR: 0.20, DE: 0.19, GR: 0.24, HU: 0.27, IE: 0.23,
  IT: 0.22, LV: 0.21, LT: 0.21, LU: 0.17, MT: 0.18, NL: 0.21, PL: 0.23,
  PT: 0.23, RO: 0.21, SE: 0.25, SI: 0.22, SK: 0.23, ES: 0.21,
  // Rest of Europe
  GB: 0.20, NO: 0.25, CH: 0.081, IS: 0.24,
  // Asia-Pacific & others (single national rate)
  AU: 0.10, NZ: 0.15, JP: 0.10, KR: 0.10, SG: 0.09, ZA: 0.15, TR: 0.20,
  IN: 0.18, MX: 0.16,
};

export function getVatRate(country: string | null | undefined): number | null {
  if (!country) return null;
  const rate = VAT_RATES[country.toUpperCase()];
  return typeof rate === 'number' ? rate : null;
}

// Gross (tax-inclusive) amount for display; returns the base unchanged when
// the buyer's rate is unknown (checkout then shows the authoritative total).
export function grossAmount(base: number, vatRate: number | null): number {
  if (vatRate == null) return base;
  return Math.round(base * (1 + vatRate) * 100) / 100;
}
