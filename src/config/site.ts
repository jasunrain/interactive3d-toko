/**
 * Central site content. Everything a visitor reads outside the feature modules
 * lives here, so copy can change without touching components or the 3D scene.
 */
export const site = {
  brand: 'The Digital Butchery',
  brandShort: 'DB',
  tagline: 'Butcher shop operations, in one application',

  /**
   * true  → the module descriptions, workflow and report figures are sample content
   *         written for this showcase, and the site says so on screen.
   * false → set this once the copy in src/config has been replaced with the real
   *         product documentation and the dashboard reads real data.
   */
  demoContent: true,

  /** Demo figures are formatted with this locale and currency. */
  locale: 'id-ID',
  currency: 'IDR',

  hero: {
    headline: 'More Than a Butcher Shop. A Smarter Way to Operate.',
    subheadline:
      'Discover an integrated application designed to simplify operations, manage business activities, and deliver actionable insights.',
    primaryCta: 'Explore the Experience',
    secondaryCta: 'Discover Our Platform',
  },

  explore: {
    title: 'Explore the store',
    intro: 'Each part of the shop stands for one part of the application. Pick an area to walk over to it.',
    back: 'Back to the full shop',
  },

  features: {
    title: 'What the application does',
    intro: 'Seven modules, each tied to the place in the shop where the work happens.',
  },

  workflow: {
    title: 'One delivery, followed from the back door to the report',
    intro: 'Every step updates the same records, so nothing has to be entered twice.',
  },

  reporting: {
    title: 'Reporting and analytics',
    intro: 'Filter by date and category. Every figure below recalculates from the same set of sample records.',
  },

  benefits: {
    title: 'What changes when the shop runs on one system',
  },

  cta: {
    headline: 'Transform Your Business Operations.',
    description:
      'Everything you need to manage, monitor, and understand your business in one integrated platform.',
    primary: 'Request a Demo',
    secondary: 'Contact Our Team',
  },

  contact: {
    /** Placeholder address. Replace before launch. */
    email: 'hello@example.com',
    /**
     * Optional URL that accepts a JSON POST of the contact form
     * ({ intent, name, email, business, message }). Leave empty and the form
     * prepares an email draft instead of sending anything.
     */
    endpoint: '',
  },

  nav: [
    { id: 'home', label: 'Home' },
    { id: 'explore', label: 'Explore Store' },
    { id: 'features', label: 'Features' },
    { id: 'workflow', label: 'Workflow' },
    { id: 'reporting', label: 'Reporting' },
    { id: 'about', label: 'About' },
    { id: 'contact', label: 'Contact' },
  ],
} as const;

export type SectionId = (typeof site.nav)[number]['id'];
