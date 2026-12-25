import { Link } from 'react-router-dom';

/** Agency-entered links: inside the site, or a safe external scheme. Anything else is ignored. */
export function SmartLink({
  to,
  className,
  children,
}: {
  to: string;
  className?: string;
  children: React.ReactNode;
}) {
  if (/^\/(?!\/)/.test(to)) return <Link className={className} to={to}>{children}</Link>;
  if (/^(https?:|mailto:|tel:)/i.test(to)) {
    return <a className={className} href={to} target="_blank" rel="noreferrer">{children}</a>;
  }
  return null;
}
