import { useSearchParams } from 'react-router-dom';
import type { WebsiteData } from '../types';
import { str } from '../types';
import { useI18n } from '../i18n';
import { searchOffers } from '../offer';
import { activeOffers, useTitle } from '../site';
import { getSection, PageHero } from '../components/SectionsView';
import { RequestForm } from '../components/RequestForm';
import { Finder } from './Departures';
import { NoOffers } from './Sections';
import { Ticket } from './Ticket';

export function FlagshipOffers({ data }: { data: WebsiteData }) {
  const { t } = useI18n();
  const [params] = useSearchParams();
  const content = getSection(data.sections, 'offers')?.content ?? {};
  const title = str(content, 'heading', t('nav.offers'));
  useTitle(title, data.agency.name);
  const offers = activeOffers(data);
  const shown = searchOffers(offers, params);
  return (
    <>
      <PageHero title={title} text={str(content, 'description')} />
      <div className="finder-strip"><div className="container"><Finder /></div></div>
      <section className="part part-offers">
        <div className="container">
          {shown.length > 0
            ? <ul className="tickets">{shown.map((o, i) => <li key={o.id || i}><Ticket offer={o} /></li>)}</ul>
            : offers.length > 0
              ? <p className="story-text" role="status">{t('offers.noMatch')}</p>
              : <NoOffers><div className="sheet"><RequestForm /></div></NoOffers>}
        </div>
      </section>
    </>
  );
}
