/** Gated-community options for “Select compound” (create account + future booking). */
export const COMPOUND_OPTIONS = [
  'Oakridge Estates',
  'Palm View Residences',
  'Marina Heights',
  'Green Valley Compound',
  'Sunset Ridge',
] as const;

export type CompoundOption = (typeof COMPOUND_OPTIONS)[number];
