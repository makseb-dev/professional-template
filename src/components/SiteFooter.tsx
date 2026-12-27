import type { WebsiteData } from '../types';
import { shownItems, str } from '../types';
import { useI18n } from '../i18n';
import { agencyContact, socialLinks, whatsappUrl } from '../site';
import { SmartLink } from './SmartLink';

export function SiteFooter({ data }: { data: WebsiteData | null }) {
  const { t } = useI18n();
  if (!data) return null;

  const content = data.sections.find((s) => s.sectionKey === 'footer')?.content ?? {};
  const contact = agencyContact(data);
  const wa = whatsappUrl(contact.whatsapp);
  const socials = socialLinks(data);

  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div>
          <p className="footer-name">{data.agency.name}</p>
          <p>{str(content, 'description')}</p>
        </div>
        <ul>
          {shownItems<{ label: string; url: string }>(content, 'quickLinks').map((l, i) => (
            <li key={i}><SmartLink to={str(l, 'url')}>{str(l, 'label')}</SmartLink></li>
          ))}
        </ul>
        <ul>
          {contact.phone && <li><a href={`tel:${contact.phone}`}>{contact.phone}</a></li>}
          {wa && <li><a href={wa} target="_blank" rel="noreferrer">WhatsApp</a></li>}
          {contact.email && <li><a href={`mailto:${contact.email}`}>{contact.email}</a></li>}
          {contact.address && <li>{contact.address}</li>}
        </ul>
        {socials.length > 0 && (
          <ul>
            {socials.map((s, i) => (
              <li key={i}>
                <SmartLink to={s.url}>
                  {s.name}
                </SmartLink>
              </li>
            ))}
          </ul>
        )}
      </div>
      <p className="container footer-bottom">
        © {new Date().getFullYear()} <bdi>{data.agency.name}</bdi>. {t('footer.rights')}
      </p>
    </footer>
  );
}
