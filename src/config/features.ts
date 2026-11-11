/**
 * Application modules shown across the site (3D panels, feature chapters, menus).
 *
 * ─────────────────────────────────────────────────────────────────────────────
 * MOSTLY SAMPLE CONTENT. The only product documentation found for this build was
 * the SAW study (see restock.ts), so the "Restock Recommendation" module follows
 * that study and is marked with `source`. Every other module follows the generic
 * mapping from the brief and describes itself in neutral terms. Replace those
 * entries with the real product's wording, then set `demoContent: false` in site.ts.
 * Nothing else needs to change: the 3D shop, panels and feature chapters all read
 * from this file.
 * ─────────────────────────────────────────────────────────────────────────────
 */
import type { ZoneId } from './zones';
import { restockSource } from './restock';

export type MockKind = 'products' | 'pos' | 'inventory' | 'restock' | 'customers' | 'admin' | 'reports';

export type Feature = {
  id: string;
  /** Area of the 3D shop that represents this module. */
  zone: ZoneId;
  name: string;
  /** One sentence used on the 3D panel and in menus. */
  summary: string;
  /** The business problem, written the way a shop owner would say it. */
  problem: string;
  howItWorks: string;
  capabilities: string[];
  benefits: string[];
  /** A short example of the module in use, in order. */
  workflow: string[];
  /** Real screenshots, if you have them: paths under /public, e.g. 'screens/products.png'. */
  screenshots?: { src: string; alt: string }[];
  /** Which illustrative UI mockup to draw while there are no screenshots. */
  mock: MockKind;
  /** Set when the copy comes from real documentation: a short label shown instead of the "Sample content" tag. */
  source?: string;
};

export const features: Feature[] = [
  {
    id: 'products',
    zone: 'display',
    name: 'Product Management',
    summary: 'One catalogue of every cut on the counter, with its category, unit and price.',
    problem: 'The price on the ticket, the price at the till and the price in the spreadsheet drift apart.',
    howItWorks:
      'Each product is recorded once. The counter, the till and the reports all read that same record, so a change made in one place shows up everywhere.',
    capabilities: [
      'Product catalogue grouped by category',
      'Price and selling unit for each product',
      'Availability status for each product',
      'Search and filter across the catalogue',
    ],
    benefits: [
      'One price everywhere it appears',
      'Changes take effect without re-typing',
      'New staff can find any product quickly',
    ],
    workflow: ['Add the product', 'Set its category, unit and price', 'Mark it available', 'It appears at the till'],
    mock: 'products',
  },
  {
    id: 'transactions',
    zone: 'cashier',
    name: 'Transaction Management',
    summary: 'Every sale recorded at the till, with its items, total and status.',
    problem: 'Sales written on paper or keyed in later are easy to lose and hard to check.',
    howItWorks:
      'The cashier builds the sale from the product catalogue. When it is completed the transaction is stored with its items, total and status, and stock is adjusted.',
    capabilities: [
      'Record a sale from the product catalogue',
      'Completed, pending and cancelled statuses',
      'Transaction history with search',
      'Item-level detail for each transaction',
    ],
    benefits: [
      'Every sale is accounted for',
      'Disputes are settled from the record',
      'End-of-day totals need no manual count',
    ],
    workflow: ['Start a transaction', 'Add items by weight or piece', 'Take payment', 'Transaction is saved and stock adjusted'],
    mock: 'pos',
  },
  {
    id: 'inventory',
    zone: 'storage',
    name: 'Inventory Management',
    summary: 'What is in the cold room right now, what is running low and what it is worth.',
    problem: 'Nobody knows how much is left until someone opens the cold room door.',
    howItWorks:
      'Deliveries add to stock and sales take away from it. The application keeps the running balance for each product and flags anything below its reorder level.',
    capabilities: [
      'Current stock for each product',
      'Low-stock flags against a reorder level',
      'Stock movement history, in and out',
      'Inventory valuation',
    ],
    benefits: [
      'Reorder before a product runs out',
      'Less waste from over-ordering',
      'Stock value known at any time',
    ],
    workflow: ['Record a delivery', 'Stock levels update', 'Sales deduct stock', 'Low-stock products are flagged'],
    mock: 'inventory',
  },
  {
    id: 'restock',
    zone: 'storage',
    name: 'Restock Recommendation',
    summary: 'A ranked list of which products to reorder first, scored with Simple Additive Weighting.',
    problem: 'Reordering is decided by hand, so some products run short while others pile up.',
    howItWorks:
      'Each product is rated on five criteria from the sales records: sales volume, revenue, profit margin, till transactions, and shrinkage. The ratings are normalised, multiplied by the weights the owner has set, and added into one preference score. The highest score is restocked first.',
    capabilities: [
      'Five criteria, weighted 30, 25, 20, 15 and 10 percent',
      'Rating scales that turn raw figures into a score from 1 to 5',
      'Normalised decision matrix with benefit and cost criteria',
      'Preference score and ranking for every product',
    ],
    benefits: [
      'Restock priorities follow the same rule every time',
      'Fewer shortages and less overstock',
      'The owner can see why a product ranks where it does',
    ],
    workflow: ['Sales data is collected', 'Each product is rated on the five criteria', 'Ratings are normalised and weighted', 'Products are ranked for restocking'],
    mock: 'restock',
    source: restockSource.label,
  },
  {
    id: 'customers',
    zone: 'customer',
    name: 'Customer Management',
    summary: 'A record of the people the shop serves and what they buy.',
    problem: 'Regulars are known by face, not by record, so that knowledge leaves with the staff.',
    howItWorks:
      'Customer details are stored once and linked to their transactions, so anyone serving can see who the customer is and what they bought before.',
    capabilities: [
      'Customer records with contact details',
      'Purchase history for each customer',
      'Notes on preferences and standing orders',
      'Search by name or phone number',
    ],
    benefits: [
      'Service stays consistent whoever is serving',
      'Standing orders are not forgotten',
      'Customer information is kept in one place',
    ],
    workflow: ['Add the customer', 'Link them to a sale', 'History builds with each visit', 'Look them up next time'],
    mock: 'customers',
  },
  {
    id: 'administration',
    zone: 'office',
    name: 'Administration & User Management',
    summary: 'Who can use the application and what each person is allowed to do.',
    problem: 'Everyone shares one login, so there is no telling who changed a price or cancelled a sale.',
    howItWorks:
      'Each member of staff has an account with a role. The role decides which modules and actions are available, and changes are recorded against the account that made them.',
    capabilities: [
      'Individual user accounts',
      'Roles and permissions by module',
      'Activity log of changes',
      'Business settings in one place',
    ],
    benefits: [
      'Staff see only what their job needs',
      'Changes can be traced to a person',
      'Onboarding and offboarding take minutes',
    ],
    workflow: ['Create the account', 'Assign a role', 'Staff sign in with their own login', 'Actions are logged'],
    mock: 'admin',
  },
  {
    id: 'reporting',
    zone: 'analytics',
    name: 'Reporting & Analytics',
    summary: 'Sales, stock, products, transactions and operations, summarised from the same records.',
    problem: 'Decisions are made from memory because pulling the numbers together takes too long.',
    howItWorks:
      'Because sales, stock and products live in one application, reports are built from records that already exist. Pick a period and a category and the figures recalculate.',
    capabilities: [
      'Sales performance and revenue trends',
      'Inventory monitoring and valuation',
      'Best-selling and slow-moving products',
      'Transaction and operational reports',
    ],
    benefits: [
      'Answers without a spreadsheet',
      'Trends are visible before they become problems',
      'Everyone looks at the same figures',
    ],
    workflow: ['Open a report', 'Choose the period', 'Filter by category', 'Read the result'],
    mock: 'reports',
  },
];

export const featureById = Object.fromEntries(features.map((f) => [f.id, f])) as Record<string, Feature>;
