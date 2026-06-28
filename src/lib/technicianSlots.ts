export type TechnicianSlug = 'sculptor' | 'colorist' | 'optician' | 'restorer';

export interface TechnicianSlot {
  slotIndex: number;
  technician: TechnicianSlug;
}

export const TECHNICIAN_TO_INDEX: Record<TechnicianSlug, number> = {
  sculptor: 0,
  colorist: 1,
  optician: 2,
  restorer: 3,
};

export const DEFAULT_SLOT_TECHNICIANS: TechnicianSlug[] = ['sculptor', 'colorist', 'optician', 'restorer'];

export const TECHNICIAN_LABELS: Record<TechnicianSlug, { fr: string; en: string }> = {
  sculptor:  { fr: 'Sculpteur',   en: 'Sculptor'   },
  colorist:  { fr: 'Coloriste',   en: 'Colorist'   },
  optician:  { fr: 'Opticien',    en: 'Optician'   },
  restorer:  { fr: 'Restaurateur', en: 'Restorer'  },
};

export function buildDefaultSlots(count: number): TechnicianSlot[] {
  return DEFAULT_SLOT_TECHNICIANS.slice(0, Math.max(1, Math.min(4, count))).map(
    (technician, slotIndex) => ({ slotIndex, technician })
  );
}
