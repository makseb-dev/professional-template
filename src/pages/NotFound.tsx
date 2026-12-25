import { Link } from 'react-router-dom';
import { useI18n } from '../i18n';

export function NotFound({
  title = 'notFound.title', text = 'notFound.text', to = '/', link = 'nav.home',
}: { title?: string; text?: string; to?: string; link?: string }) {
  const { t } = useI18n();
  return (
    <section className="section not-found">
      <div className="container">
        <h1>{t(title)}</h1>
        <p className="lead">{t(text)}</p>
        <Link to={to} className="btn btn-primary">{t(link)}</Link>
      </div>
    </section>
  );
}
