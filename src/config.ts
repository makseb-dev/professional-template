/** Public pages. A page backed by a section is hidden when that section is off or empty. */
export const NAV_LINKS: {
  to: string; key: string; section?: string; list?: string;
  /** Each item of the list has its own page. */
  detail?: boolean;
}[] = [
  { to: '/offers', key: 'nav.offers', detail: true },
  { to: '/destinations', key: 'nav.destinations', section: 'destinations', list: 'cards', detail: true },
  { to: '/packages', key: 'nav.packages', section: 'packages', list: 'items', detail: true },
  { to: '/gallery', key: 'nav.gallery', section: 'gallery', list: 'images' },
  { to: '/blog', key: 'nav.blog', section: 'blog', list: 'items', detail: true },
  { to: '/about', key: 'nav.about', section: 'about' },
  { to: '/support', key: 'nav.support', section: 'contact' },
];

export const PREMIUM_TEMPLATE = 'template_03';
