/** Public pages. A page backed by a section is hidden when that section is off or empty. */
export const NAV_LINKS: { to: string; key: string; section?: string; list?: string }[] = [
  { to: '/offers', key: 'nav.offers' },
  { to: '/destinations', key: 'nav.destinations', section: 'destinations', list: 'cards' },
  { to: '/packages', key: 'nav.packages', section: 'packages', list: 'items' },
  { to: '/gallery', key: 'nav.gallery', section: 'gallery', list: 'images' },
  { to: '/blog', key: 'nav.blog', section: 'blog', list: 'items' },
  { to: '/about', key: 'nav.about', section: 'about' },
  { to: '/support', key: 'nav.support', section: 'contact' },
];

export const PREMIUM_TEMPLATE = 'template_03';
