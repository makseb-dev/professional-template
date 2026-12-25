import { SiteHeader } from './SiteHeader';
import { SiteFooter } from './SiteFooter';
import { SiteContext } from '../site';
import type { WebsiteData } from '../types';

export function PublicLayout({
  data,
  children,
}: {
  data: WebsiteData | null;
  children: React.ReactNode;
}) {
  return (
    <SiteContext.Provider value={data}>
      <div className="app site" data-template={data?.template?.templateId}>
        <SiteHeader data={data} />
        <main>{children}</main>
        <SiteFooter data={data} />
      </div>
    </SiteContext.Provider>
  );
}
