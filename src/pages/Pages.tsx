import { useState } from 'react';
import type { WebsiteData } from '../types';
import { shownItems, str } from '../types';
import { getSection, PageHero, renderHomeSections, SiteSection } from '../components/SectionsView';
import { OfferCard } from '../components/SectionRenderers';
import { useI18n } from '../i18n';
import { byDeparture, hasFlight, isOfferActive, type RichOffer } from '../offer';
import { isPremium, useTitle } from '../site';
import { EnquiryBand } from '../flagship/Layout';
import { FlagshipOffers } from '../flagship/OffersPage';
import { NotFound } from './NotFound';

interface Props { data: WebsiteData | null }

export function Home({ data }: Props) {
  useTitle(data?.agency.name);
  const sections = data?.sections ?? [];
  return (
    <>
      {!isPremium(data) && !getSection(sections, 'hero') && <h1 className="sr-only">{data?.agency.name}</h1>}
      {renderHomeSections(sections)}
      {!isPremium(data) && !getSection(sections, 'contact') && <EnquiryBand />}
    </>
  );
}

/** An inner page: the first section gives the title, the others follow it. */
export function SectionPage({ data, keys }: Props & { keys: string[] }) {
  const main = getSection(data?.sections, keys[0]);
  const title = str(main?.content ?? {}, 'heading');
  useTitle(title, data?.agency.name);
  if (!main) return <NotFound />;
  return (
    <>
      <PageHero title={title} text={str(main.content, 'description')} />
      {keys.map((key) => {
        const section = getSection(data?.sections, key);
        return section && <SiteSection key={key} name={key} content={section.content} />;
      })}
    </>
  );
}

export function OffersPage({ data }: Props) {
  return data && !isPremium(data) ? <FlagshipOffers data={data} /> : <PremiumOffers data={data} />;
}

function PremiumOffers({ data }: Props) {
  const { t } = useI18n();
  const [flightsOnly, setFlightsOnly] = useState(false);
  const content = getSection(data?.sections, 'offers')?.content ?? {};
  const title = str(content, 'heading', t('nav.offers'));
  useTitle(title, data?.agency.name);
  const items = shownItems<RichOffer>(content, 'items').filter(isOfferActive).sort(byDeparture);
  const flights = items.filter(hasFlight);
  const shown = flightsOnly ? flights : items;
  return (
    <>
      <PageHero title={title} text={str(content, 'description')} />
      <section className="section section-offers">
        <div className="container">
          {flights.length > 0 && flights.length < items.length && (
            <div className="filters">
              {[false, true].map((only) => (
                <button
                  key={String(only)}
                  type="button"
                  className="filter"
                  aria-pressed={flightsOnly === only}
                  onClick={() => setFlightsOnly(only)}
                >
                  {t(only ? 'offers.flights' : 'offers.all')} ({only ? flights.length : items.length})
                </button>
              ))}
            </div>
          )}
          {shown.length === 0
            ? <p className="lead">{t('page.offers.empty')}</p>
            : <div className="offer-grid">{shown.map((o, i) => <OfferCard key={o.id || i} offer={o} />)}</div>}
        </div>
      </section>
    </>
  );
}
