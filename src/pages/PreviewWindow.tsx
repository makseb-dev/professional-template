import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye } from 'lucide-react';
import { localizeSite } from '../arabic';
import { I18nProvider, useI18n } from '../i18n';
import { useWebsite } from '../hooks/useWebsite';
import { PublicLayout } from '../components/PublicLayout';
import { Home } from './Pages';
import type { SectionEntry, WebsiteData } from '../types';

const PREVIEW_KEY = 'websitePreviewDraft';

type PreviewDraft = { sections: SectionEntry[] };

function readDraft(): PreviewDraft | null {
  try {
    const raw = localStorage.getItem(PREVIEW_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PreviewDraft;
    return Array.isArray(parsed?.sections) ? parsed : null;
  } catch {
    return null;
  }
}

export function PreviewWindow() {
  const { data, error } = useWebsite();
  const [draft, setDraft] = useState<PreviewDraft | null>(readDraft);

  useEffect(() => {
    const handler = (e: StorageEvent) => {
      if (e.key === PREVIEW_KEY) setDraft(readDraft());
    };
    window.addEventListener('storage', handler);
    return () => window.removeEventListener('storage', handler);
  }, []);

  if (error) return <main className="site site-message" role="alert"><h1>{error.message}</h1></main>;
  if (!data) return <div className="site-loading" aria-busy="true"><div className="skeleton" /></div>;

  // Without the agency id, forms in the preview cannot send real requests.
  const preview: WebsiteData = {
    ...data,
    agency: { ...data.agency, id: undefined },
    sections: draft?.sections.length ? draft.sections : data.sections,
  };
  return (
    <>
      <div className="preview-banner">
        <span className="preview-banner-text">
          <Eye size={15} /> Preview. Changes you have not saved yet are shown here and update as you edit.
        </span>
        <Link to="/admin/website-sections" className="preview-banner-link">Back to dashboard</Link>
      </div>
      <I18nProvider agency={data.agency}><PreviewSite data={preview} /></I18nProvider>
    </>
  );
}

function PreviewSite({ data }: { data: WebsiteData }) {
  const { locale } = useI18n();
  const site = localizeSite(data, locale);
  return <PublicLayout data={site}><Home data={site} /></PublicLayout>;
}
