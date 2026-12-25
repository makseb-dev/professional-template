import type { ReactNode } from 'react';
import type { SectionEntry } from '../types';
import { isEnabled } from '../types';
import { SECTION_RENDERERS } from './SectionRenderers';

export function renderHomeSections(sections: SectionEntry[]): ReactNode[] {
  return sections
    .filter((s) => isEnabled(s) && SECTION_RENDERERS[s.sectionKey])
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((s) => {
      const Renderer = SECTION_RENDERERS[s.sectionKey];
      return <Renderer key={s.sectionKey} content={s.content ?? {}} featured />;
    });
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
