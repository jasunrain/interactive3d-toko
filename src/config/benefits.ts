/**
 * Business value shown in the About / benefits section.
 * These describe direction, not measured results: no percentages or figures are
 * claimed. Add real, sourced numbers here only when you have them.
 */
export type BenefitVisual = 'efficiency' | 'visibility' | 'transactions' | 'central' | 'decisions';

export type Benefit = { id: string; title: string; text: string; visual: BenefitVisual };

export const benefits: Benefit[] = [
  {
    id: 'efficiency',
    title: 'Operational efficiency',
    text: 'Work that used to be scattered across notebooks, messages and memory lines up in one place.',
    visual: 'efficiency',
  },
  {
    id: 'visibility',
    title: 'Better inventory visibility',
    text: 'Stock levels are known without opening the cold room, and anything running low stands out.',
    visual: 'visibility',
  },
  {
    id: 'transactions',
    title: 'More organised transactions',
    text: 'Every sale is stored the same way, with its items, total and status, ready to be found again.',
    visual: 'transactions',
  },
  {
    id: 'central',
    title: 'Centralised information',
    text: 'Products, stock, customers and sales feed one set of records instead of five separate ones.',
    visual: 'central',
  },
  {
    id: 'decisions',
    title: 'Data-driven decisions',
    text: 'What to order, what to promote and when to staff up can be read from the figures.',
    visual: 'decisions',
  },
];
