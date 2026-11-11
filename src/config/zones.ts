/**
 * The clickable areas of the 3D shop.
 *
 * This file only describes *where* things are (footprint, marker, camera) and which
 * piece of content each area opens. Module copy lives in features.ts, so product
 * content can be rewritten without touching the 3D environment.
 *
 * Coordinates are metres. +X is to the right when facing the shop, +Z points out of
 * the shop towards the street, the shop floor is y = 0.
 */
export type Vec3 = [number, number, number];

export type ZoneId =
  | 'storefront'
  | 'display'
  | 'cashier'
  | 'customer'
  | 'prep'
  | 'storage'
  | 'office'
  | 'analytics';

export type Zone = {
  id: ZoneId;
  /** Name of the physical area, as shown on markers and in menus. */
  area: string;
  /** Shorter name for the markers on small screens, where the full names would overlap. */
  short?: string;
  /** Floor footprint: centre and size. Drives the hit area, the highlight frame and the 2D fallback plan. */
  rect: { x: number; z: number; w: number; d: number };
  /** Height of the invisible click volume. */
  height: number;
  /** Where the price-ticket marker sits. */
  marker: Vec3;
  /** Camera pose when the area is selected. The rig moves further back along this line if the area would not fit beside the panel. */
  camera: { position: Vec3; target: Vec3 };
  /** The area is seen from the street, so the roof and shopfront stay in place. */
  exterior?: boolean;
  /** Either a module from features.ts ... */
  featureId?: string;
  /** A second module that lives in the same area, offered as a link on the panel. */
  relatedFeatureId?: string;
  /** ... or a short guide that points at another section of the site. */
  guide?: {
    title: string;
    text: string;
    points: string[];
    cta: { label: string; section: 'features' | 'workflow' | 'reporting' };
  };
};

export const zones: Zone[] = [
  {
    id: 'storefront',
    area: 'Storefront',
    rect: { x: 0, z: 7.4, w: 15.4, d: 2 },
    height: 4.6,
    marker: [0, 4.9, 6.4],
    camera: { position: [5.2, 2.3, 16.2], target: [0, 2.3, 6] },
    exterior: true,
    guide: {
      title: 'The whole shop, one application',
      text: 'The storefront is the way in. Behind it, each area of the shop maps to one module, and all of them share the same records.',
      points: [
        'Seven modules covering products, sales, stock, restocking, customers, administration and reporting',
        'One set of records behind every screen',
        'Start anywhere: every area in this shop opens its module',
      ],
      cta: { label: 'See all seven modules', section: 'features' },
    },
  },
  {
    id: 'display',
    area: 'Meat display counter',
    short: 'Display',
    rect: { x: -2.6, z: 0.75, w: 7.4, d: 1.5 },
    height: 1.7,
    marker: [-2.6, 2.05, 0.75],
    camera: { position: [-1.6, 3.4, 6.4], target: [-2.6, 1.0, 0.5] },
    featureId: 'products',
  },
  {
    id: 'cashier',
    area: 'Cashier',
    rect: { x: 3.3, z: 0.75, w: 2.6, d: 1.5 },
    height: 1.8,
    marker: [3.3, 2.15, 0.75],
    camera: { position: [4.4, 2.9, 5.2], target: [3.2, 1.05, 0.5] },
    featureId: 'transactions',
  },
  {
    id: 'customer',
    area: 'Customer service area',
    short: 'Customers',
    rect: { x: 5.7, z: 3.9, w: 3.6, d: 3.2 },
    height: 1.6,
    marker: [5.7, 2.0, 3.9],
    camera: { position: [1.6, 3.4, 8.2], target: [5.8, 0.8, 3.7] },
    featureId: 'customers',
  },
  {
    id: 'prep',
    area: 'Preparation area',
    short: 'Prep',
    rect: { x: -0.9, z: -3.6, w: 4.6, d: 4.2 },
    height: 2,
    marker: [-0.9, 2.6, -3.6],
    camera: { position: [-0.2, 4.6, 2.9], target: [-0.9, 1.0, -3.9] },
    guide: {
      title: 'Where the work flows through',
      text: 'Stock comes in at the back, is prepared here and leaves over the counter. The application follows that same path.',
      points: [
        'A delivery becomes stock',
        'Stock becomes a product on the counter',
        'A sale reduces stock and lands in the reports',
      ],
      cta: { label: 'Follow the workflow', section: 'workflow' },
    },
  },
  {
    id: 'storage',
    area: 'Cold storage room',
    short: 'Cold room',
    rect: { x: -5.6, z: -3.6, w: 4.2, d: 4.2 },
    height: 2.4,
    marker: [-5.6, 2.9, -3.6],
    camera: { position: [-3.4, 4.3, 2.6], target: [-5.7, 1.1, -3.9] },
    featureId: 'inventory',
    relatedFeatureId: 'restock',
  },
  {
    id: 'office',
    area: 'Management office',
    short: 'Office',
    rect: { x: 3.2, z: -3.6, w: 3, d: 4.2 },
    height: 2,
    marker: [3.2, 2.6, -3.6],
    camera: { position: [2.3, 4.3, 2.2], target: [3.2, 0.9, -3.9] },
    featureId: 'administration',
  },
  {
    id: 'analytics',
    area: 'Analytics room',
    short: 'Analytics',
    rect: { x: 6.3, z: -3.6, w: 2.8, d: 4.2 },
    height: 2.4,
    marker: [6.3, 2.9, -3.6],
    camera: { position: [4.3, 3.5, 1.4], target: [6.4, 1.3, -4.4] },
    featureId: 'reporting',
  },
];

export const zoneById = Object.fromEntries(zones.map((z) => [z.id, z])) as Record<ZoneId, Zone>;

/** Overall building footprint, shared by the 3D shell and the 2D fallback plan. */
export const building = { width: 16, depth: 12, wallHeight: 3.4 } as const;
