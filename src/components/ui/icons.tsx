import type { SVGProps } from 'react';

const base = { width: 18, height: 18, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true } as const;

export const ShopIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base} {...p}><path d="M3 10l1.5-5h15L21 10" /><path d="M4 10v9h16v-9" /><path d="M3 10c0 1.4 1 2.4 2.25 2.4S7.5 11.4 7.5 10c0 1.4 1 2.4 2.25 2.4S12 11.4 12 10c0 1.4 1 2.4 2.25 2.4S16.5 11.4 16.5 10c0 1.4 1 2.4 2.25 2.4S21 11.4 21 10" /><path d="M10 19v-4h4v4" /></svg>
);
export const CloseIcon = (p: SVGProps<SVGSVGElement>) => (<svg {...base} {...p}><path d="M6 6l12 12M18 6L6 18" /></svg>);
export const MenuIcon = (p: SVGProps<SVGSVGElement>) => (<svg {...base} {...p}><path d="M4 8h16M4 16h16" /></svg>);
export const BackIcon = (p: SVGProps<SVGSVGElement>) => (<svg {...base} {...p}><path d="M15 6l-6 6 6 6" /></svg>);
export const NextIcon = (p: SVGProps<SVGSVGElement>) => (<svg {...base} {...p}><path d="M9 6l6 6-6 6" /></svg>);
export const DownIcon = (p: SVGProps<SVGSVGElement>) => (<svg {...base} {...p}><path d="M12 5v14M6 13l6 6 6-6" /></svg>);
export const PlayIcon = (p: SVGProps<SVGSVGElement>) => (<svg {...base} {...p} fill="currentColor" stroke="none"><path d="M8 5.5v13l11-6.5z" /></svg>);
export const CheckIcon = (p: SVGProps<SVGSVGElement>) => (<svg {...base} {...p}><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>);
export const ClockIcon = (p: SVGProps<SVGSVGElement>) => (<svg {...base} {...p}><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></svg>);
export const CrossIcon = (p: SVGProps<SVGSVGElement>) => (<svg {...base} {...p}><circle cx="12" cy="12" r="8.5" /><path d="M9 9l6 6M15 9l-6 6" /></svg>);
export const AlertIcon = (p: SVGProps<SVGSVGElement>) => (<svg {...base} {...p}><path d="M12 4l9 15.5H3z" /><path d="M12 10v4.5M12 17.2v.3" /></svg>);
export const UpIcon = (p: SVGProps<SVGSVGElement>) => (<svg {...base} {...p}><path d="M6 15l6-6 6 6" /></svg>);
export const DropIcon = (p: SVGProps<SVGSVGElement>) => (<svg {...base} {...p}><path d="M6 9l6 6 6-6" /></svg>);
export const PauseIcon = (p: SVGProps<SVGSVGElement>) => (<svg {...base} {...p} fill="currentColor" stroke="none"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" /></svg>);
