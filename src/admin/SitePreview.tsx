import { renderHomeSections } from '../components/SectionsView';
import type { SectionEntry } from '../types';
import { PreviewPane } from './PreviewPane';

export function SitePreview({ sections }: { sections: SectionEntry[] }) {
  return (
    <PreviewPane sectionKey="site-preview" label="Home page preview" externalHref="/">
      {renderHomeSections(sections)}
    </PreviewPane>
  );
}
