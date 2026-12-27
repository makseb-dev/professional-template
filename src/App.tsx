import { useMemo } from 'react';
import { Navigate, Route, Routes, useParams } from 'react-router-dom';
import { PublicLayout } from './components/PublicLayout';
import { ScrollToTop } from './components/ScrollToTop';
import { useWebsite } from './hooks/useWebsite';
import { localizeSite } from './arabic';
import { I18nProvider, useI18n } from './i18n';
import { Home, OffersPage, SectionPage } from './pages/Pages';
import { OfferDetail } from './pages/OfferDetail';
import { ItemDetail } from './pages/ItemDetail';
import { NotFound } from './pages/NotFound';
import { PreviewWindow } from './pages/PreviewWindow';
import { AdminLayout } from './admin/AdminLayout';
import { Bookings } from './admin/Bookings';
import { Overview } from './admin/Overview';
import { SectionEditor } from './admin/SectionEditor';
import { WebsiteSections } from './admin/WebsiteSections';
import { OffersEditor } from './admin/OffersEditor';
import { Login } from './admin/Login';
import type { WebsiteData } from './types';

type Page = (props: { data: WebsiteData; slug: string }) => React.ReactNode;

function Public({ page }: { page: Page }) {
  const { data, loading, error, reload } = useWebsite();
  const { slug = '' } = useParams();
  const { t, locale, dir } = useI18n();

  if (error) {
    const missing = (error as Error & { status?: number }).status === 404;
    return (
      <main className="site site-message" lang={locale} dir={dir} role="alert">
        <h1>{t(missing ? 'site.unavailable' : 'site.error')}</h1>
        <p>{t(missing ? 'site.unavailableText' : 'site.errorText')}</p>
        {!missing && <button type="button" className="btn btn-primary" onClick={reload}>{t('site.retry')}</button>}
      </main>
    );
  }
  if (loading || !data) return <div className="site-loading" aria-busy="true"><div className="skeleton" /></div>;
  return <I18nProvider agency={data.agency}><Site data={data} page={page} slug={slug} /></I18nProvider>;
}

function Site({ data, page, slug }: { data: WebsiteData; page: Page; slug: string }) {
  const { locale } = useI18n();
  const site = useMemo(() => localizeSite(data, locale), [data, locale]);
  return <PublicLayout data={site}>{page({ data: site, slug })}</PublicLayout>;
}

const PAGES: Record<string, Page> = {
  '/': ({ data }) => <Home data={data} />,
  '/offers': ({ data }) => <OffersPage data={data} />,
  '/offers/:slug': (p) => <OfferDetail key={p.slug} {...p} />,
  '/destinations': ({ data }) => <SectionPage data={data} keys={['destinations']} />,
  '/destinations/:slug': (p) => <ItemDetail {...p} kind="destinations" />,
  '/packages': ({ data }) => <SectionPage data={data} keys={['packages']} />,
  '/packages/:slug': (p) => <ItemDetail {...p} kind="packages" />,
  '/gallery': ({ data }) => <SectionPage data={data} keys={['gallery']} />,
  '/blog': ({ data }) => <SectionPage data={data} keys={['blog']} />,
  '/blog/:slug': (p) => <ItemDetail {...p} kind="blog" />,
  '/about': ({ data }) => <SectionPage data={data} keys={['about', 'team', 'statistics', 'partners']} />,
  '/support': ({ data }) => <SectionPage data={data} keys={['contact', 'faq']} />,
  '*': () => <NotFound />,
};

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        {Object.entries(PAGES).map(([path, page]) => (
          <Route key={path} path={path} element={<Public page={page} />} />
        ))}
        <Route path="/preview" element={<PreviewWindow />} />
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Overview />} />
          <Route path="bookings" element={<Bookings />} />
          <Route path="offers" element={<OffersEditor />} />
          <Route path="website-sections" element={<WebsiteSections />} />
          <Route path="sections/:templateSectionId" element={<SectionEditor />} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Route>
        <Route path="/admin/login" element={<Login />} />
      </Routes>
    </>
  );
}
