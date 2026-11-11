import { site } from '@/config/site';

const money0 = new Intl.NumberFormat(site.locale, { style: 'currency', currency: site.currency, maximumFractionDigits: 0 });
const moneyCompact = new Intl.NumberFormat(site.locale, { style: 'currency', currency: site.currency, notation: 'compact', maximumFractionDigits: 1 });
const int = new Intl.NumberFormat(site.locale, { maximumFractionDigits: 0 });
const dec1 = new Intl.NumberFormat(site.locale, { maximumFractionDigits: 1 });
const compact = new Intl.NumberFormat(site.locale, { notation: 'compact', maximumFractionDigits: 1 });

export const fmt = {
  money: (n: number) => money0.format(n),
  moneyCompact: (n: number) => moneyCompact.format(n),
  int: (n: number) => int.format(n),
  dec1: (n: number) => dec1.format(n),
  compact: (n: number) => compact.format(n),
  kg: (n: number) => `${dec1.format(n)} kg`,
  percent: (n: number) => `${dec1.format(n)}%`,
  signedPercent: (n: number) => `${n > 0 ? '+' : n < 0 ? '−' : ''}${dec1.format(Math.abs(n))}%`,
};
