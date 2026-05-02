export type ExtraServiceOption = {
  code: string;
  name: string;
  description: string;
  priceEgp: number;
};

export const EXTRA_SERVICE_OPTIONS: ExtraServiceOption[] = [
  {
    code: 'interior',
    name: 'Interior refresh',
    description: 'Vacuum, wipe-down, windows in.',
    priceEgp: 75,
  },
  {
    code: 'ceramic_spray',
    name: 'Ceramic spray',
    description: 'Short-term gloss & bead-up.',
    priceEgp: 120,
  },
  {
    code: 'engine_bay',
    name: 'Engine bay detail',
    description: 'Light degrease and dress plastics.',
    priceEgp: 90,
  },
  {
    code: 'leather_condition',
    name: 'Leather conditioner',
    description: 'Feed and protect leather seats.',
    priceEgp: 65,
  },
];
