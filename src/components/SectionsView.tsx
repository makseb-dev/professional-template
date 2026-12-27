import type { ReactNode } from 'react';
import { FLAGSHIP_RENDERERS } from '../flagship/Sections';
import { isPremium, useSite } from '../site';
import type { SectionContent, SectionEntry } from '../types';
import { isEnabled } from '../types';
import { SECTION_RENDERERS } from './SectionRenderers';

export const hasRenderer = (key: string) => key in SECTION_RENDERERS;

/** One section, drawn in the agency's design. */
export function SiteSection({ name, content, featured }: { name: string; content: SectionContent; featured?: boolean }) {
  const Renderer = (isPremium(useSite()) ? SECTION_RENDERERS : FLAGSHIP_RENDERERS)[name];
  return Renderer ? <Renderer content={content} featured={featured} /> : null;
}

export function renderHomeSections(sections: SectionEntry[]): ReactNode[] {
  return sections
    .filter((s) => isEnabled(s) && hasRenderer(s.sectionKey))
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((s) => <SiteSection key={s.sectionKey} name={s.sectionKey} content={s.content ?? {}} featured />);
}

export function getSection(
  sections: SectionEntry[] | undefined,
  key: string,
): SectionEntry | undefined {
  return sections?.find((s) => s.sectionKey === key && isEnabled(s));
}

export function PageHero({ title, text }: { title: string; text?: string }) {
  return (
    <section className="page-hero">
      <div className="container">
        <h1>{title}</h1>
        {text && <p>{text}</p>}
      </div>
    </section>
  );
}
