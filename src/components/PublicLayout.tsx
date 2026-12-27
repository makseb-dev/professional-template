import { SiteHeader } from './SiteHeader';
import { SiteFooter } from './SiteFooter';
import { useI18n } from '../i18n';
import { isPremium, SiteContext } from '../site';
import { ActionBar, Footer, Header } from '../flagship/Layout';
import type { WebsiteData } from '../types';

export function PublicLayout({
  data,
  children,
}: {
  data: WebsiteData | null;
  children: React.ReactNode;
}) {
  const { locale, dir } = useI18n();
  return (
    <SiteContext.Provider value={data}>
      <div className="app site" lang={locale} dir={dir} data-template={data?.template?.templateId}>
        {!data || isPremium(data) ? (
          <>
            <SiteHeader data={data} />
            <main>{children}</main>
            <SiteFooter data={data} />
          </>
        ) : (
          <>
            <Header data={data} />
            <main>{children}</main>
            <Footer data={data} />
            <ActionBar data={data} />
          </>
        )}
      </div>
    </SiteContext.Provider>
  );
}
