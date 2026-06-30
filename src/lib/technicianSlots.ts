import type { Language } from '@/lib/translations';

export type TechnicianSlug = 'sculptor' | 'colorist' | 'optician' | 'restorer' | 'eclairagiste';

/** Extends TechnicianSlug with 'auto' for the slot picker. 'auto' is a UI-only value — backend B2 resolves it. */
export type TechnicianSelectionSlug = TechnicianSlug | 'auto';

export interface TechnicianSlot {
  slotIndex: number;
  technician: TechnicianSelectionSlug;
}

export const TECHNICIAN_TO_INDEX: Record<TechnicianSlug, number> = {
  sculptor: 0,
  colorist: 1,
  optician: 2,
  restorer: 3,
  eclairagiste: 4,
};

export const DEFAULT_SLOT_TECHNICIANS: TechnicianSlug[] = ['sculptor', 'colorist', 'optician', 'restorer'];

/** Localized technician name per language. Used in slot picker pills and variant card headers. */
export const TECHNICIAN_LABELS: Record<TechnicianSlug, Record<Language, string>> = {
  sculptor: { fr: 'Le Sculpteur',    en: 'Sculptor',   de: 'Bildhauer',   es: 'Escultor',    it: 'Scultore',    pt: 'Escultor'    },
  colorist: { fr: 'Le Coloriste',    en: 'Colorist',   de: 'Kolorist',    es: 'Colorista',   it: 'Colorista',   pt: 'Colorista'   },
  optician: { fr: "L'Opticien",      en: 'Optician',   de: 'Optiker',     es: 'Óptico',      it: 'Ottico',      pt: 'Óptico'      },
  restorer:     { fr: 'Le Restaurateur', en: 'Restorer',    de: 'Restaurator',  es: 'Restaurador',  it: 'Restauratore', pt: 'Restaurador'  },
  eclairagiste: { fr: "L'Éclairagiste", en: 'The Luminist', de: 'Der Luminist',  es: 'El Luminista', it: 'Il Luminista',  pt: 'O Luminista'  },
};

/** Localized "Technician" category label used as prefix in variant card headers. */
export const TECHNICIAN_CATEGORY_LABEL: Record<Language, string> = {
  fr: 'Technicien',
  en: 'Technician',
  de: 'Techniker',
  es: 'Técnico',
  it: 'Tecnico',
  pt: 'Técnico',
};

/** Canonical slug map for V1–V4 positions (non-slot-picker Faithful mode default). */
export const SLOT_POSITION_TO_TECHNICIAN: Record<string, TechnicianSlug> = {
  V1: 'sculptor',
  V2: 'colorist',
  V3: 'optician',
  V4: 'restorer',
};

export function buildDefaultSlots(count: number): TechnicianSlot[] {
  return DEFAULT_SLOT_TECHNICIANS.slice(0, Math.max(1, Math.min(4, count))).map(
    (technician, slotIndex) => ({ slotIndex, technician })
  );
}

/** B3: frontend gate for Auto Technician slot option. Backend gate is ENABLE_AUTO_TECHNICIAN (independent). */
export const ENABLE_AUTO_TECHNICIAN_UI: boolean =
  import.meta.env.VITE_ENABLE_AUTO_TECHNICIAN === 'true';

/** Resolve the technician slug from SSE variant settings.
 * Tries selectedTechnician first (slot picker), then falls back to V1–V4 position. */
export function resolveTechnicianSlug(
  selectedTechnician: string | undefined,
  signatureBlendSlot: string | undefined,
): TechnicianSlug | undefined {
  if (selectedTechnician && selectedTechnician in TECHNICIAN_TO_INDEX) {
    return selectedTechnician as TechnicianSlug;
  }
  if (signatureBlendSlot && signatureBlendSlot in SLOT_POSITION_TO_TECHNICIAN) {
    return SLOT_POSITION_TO_TECHNICIAN[signatureBlendSlot];
  }
  return undefined;
}
