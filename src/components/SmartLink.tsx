import { Link } from 'react-router-dom';
import { pageExists, useSite } from '../site';

/**
 * Agency-entered links: a page that exists inside the site, or a safe external
 * scheme. Anything else goes to `fallback`, or is not shown.
 */
export function SmartLink({
  to,
  fallback,
  className,
  children,
}: {
  to: string;
  fallback?: string;
  className?: string;
  children: React.ReactNode;
}) {
  const site = useSite();
  if (/^(https?:|mailto:|tel:)/i.test(to)) {
    return <a className={className} href={to} target="_blank" rel="noreferrer">{children}</a>;
  }
  const path = [to, fallback].find((p) => p && /^\/(?!\/)/.test(p) && pageExists(site, p));
  return path ? <Link className={className} to={path}>{children}</Link> : null;
}
