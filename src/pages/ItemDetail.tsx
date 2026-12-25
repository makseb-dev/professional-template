import type { WebsiteData } from '../types';
import { shownItems, str } from '../types';
import { useI18n } from '../i18n';
import { formatDate, isOfferActive, itemSlug, type RichOffer } from '../offer';
import { getSection } from '../components/SectionsView';
import { DetailHead } from '../components/DetailHead';
import { RequestForm } from '../components/RequestForm';
import { OfferCard } from '../components/SectionRenderers';
import { useTitle } from '../site';
import { NotFound } from './NotFound';

const LISTS = { destinations: 'cards', packages: 'items', blog: 'items' } as const;

/** Detail page of a destination, a package or an article. */
export function ItemDetail({
  data, slug, kind,
}: { data: WebsiteData | null; slug: string; kind: keyof typeof LISTS }) {
  const { t, locale } = useI18n();
  const item = shownItems<Record<string, unknown>>(getSection(data?.sections, kind)?.content ?? {}, LISTS[kind])
    .find((it, i) => itemSlug(it, str(it, 'title'), i) === slug);
  useTitle(item && str(item, 'title'), data?.agency.name);

  if (!item) return <NotFound to={`/${kind}`} link={`nav.${kind}`} />;

  const place = str(item, 'destination', str(item, 'title')).toLowerCase();
  const offers = kind === 'blog' ? [] : shownItems<RichOffer>(getSection(data?.sections, 'offers')?.content ?? {}, 'items')
    .filter((o) => isOfferActive(o) && [str(o, 'destination'), str(o, 'country')].some((v) => v.toLowerCase() === place));
  const image = str(item, kind === 'blog' ? 'cover' : 'image');
  const text = str(item, kind === 'blog' ? 'content' : 'shortDescription');
  const features = Array.isArray(item.features) ? (item.features as string[]) : [];
  const meta = kind === 'blog'
    ? [formatDate(str(item, 'date'), locale), str(item, 'author')]
    : [str(item, 'duration'), str(item, 'price')];

  return (
    <article className="container detail">
      <DetailHead
        title={str(item, 'title')} text={meta.filter(Boolean).join(', ')}
        back={`/${kind}`} backLabel={t(`nav.${kind}`)}
      />
      {image && <img className="detail-photo" src={image} alt="" />}
      <div className={kind === 'blog' ? 'detail-text' : 'detail-grid'}>
        <div className="detail-main">
          {text && <p className="pre lead">{text}</p>}
          {features.length > 0 && <ul className="plain-list">{features.map((f, i) => <li key={i}>{f}</li>)}</ul>}
          {offers.length > 0 && (
            <section>
              <h2>{t('destination.related')}</h2>
              <div className="offer-grid">{offers.map((o, i) => <OfferCard key={o.id || i} offer={o} />)}</div>
            </section>
          )}
        </div>
        {kind !== 'blog' && (
          <aside className="request-panel">
            <h2>{t('request.askTitle')}</h2>
            <RequestForm key={slug} about={str(item, 'title')} />
          </aside>
        )}
      </div>
    </article>
  );
}
