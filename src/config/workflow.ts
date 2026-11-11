/**
 * The business workflow shown in the Workflow section.
 * SAMPLE CONTENT: the sequence comes from the project brief; the detail lines are
 * placeholders. Replace with the documented workflow of the real application.
 */
import type { ZoneId } from './zones';

export type WorkflowStep = {
  id: string;
  title: string;
  detail: string;
  /** Where in the shop this step happens. */
  zone: ZoneId;
  /** What the application records at this step. */
  record: string;
};

export const workflowSteps: WorkflowStep[] = [
  {
    id: 'received',
    title: 'Product received',
    detail: 'A delivery arrives at the back door and is checked in against what was ordered.',
    zone: 'storage',
    record: 'Delivery recorded',
  },
  {
    id: 'inventory',
    title: 'Inventory updated',
    detail: 'The received quantity is added to the stock balance for each product.',
    zone: 'storage',
    record: 'Stock balance increased',
  },
  {
    id: 'available',
    title: 'Product available',
    detail: 'The product is prepared, priced and marked as available for sale.',
    zone: 'display',
    record: 'Product marked available',
  },
  {
    id: 'transaction',
    title: 'Customer transaction',
    detail: 'The cashier adds the items a customer asks for and completes the sale.',
    zone: 'cashier',
    record: 'Transaction created',
  },
  {
    id: 'deducted',
    title: 'Stock deducted',
    detail: 'The quantity sold comes off the stock balance as the sale is completed.',
    zone: 'storage',
    record: 'Stock balance reduced',
  },
  {
    id: 'recorded',
    title: 'Sales recorded',
    detail: 'The sale is stored with its items, total and status in the transaction history.',
    zone: 'office',
    record: 'Sale added to history',
  },
  {
    id: 'report',
    title: 'Report generated',
    detail: 'Sales, stock and product reports now include the sale, with nothing re-entered.',
    zone: 'analytics',
    record: 'Reports refreshed',
  },
];
