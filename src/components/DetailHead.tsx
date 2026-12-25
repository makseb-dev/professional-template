import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Share2 } from 'lucide-react';
import { useI18n } from '../i18n';

/** Title, way back and share button at the top of every detail page. */
export function DetailHead({
  title, text, back, backLabel,
}: { title: string; text?: string; back: string; backLabel: string }) {
  const { t } = useI18n();
  const [copied, setCopied] = useState(false);
  const share = async () => {
    try {
      if (navigator.share) await navigator.share({ title, url: location.href });
      else {
        await navigator.clipboard.writeText(location.href);
        setCopied(true);
      }
    } catch {
      /* the visitor closed the share sheet */
    }
  };
  return (
    <div className="detail-head">
      <div className="detail-nav">
        <Link to={back}><ArrowLeft size={16} aria-hidden="true" /> {backLabel}</Link>
        <button type="button" className="link-btn" onClick={share}>
          <Share2 size={16} aria-hidden="true" /> {t(copied ? 'detail.copied' : 'detail.share')}
        </button>
      </div>
      <h1>{title}</h1>
      {text && <p className="lead">{text}</p>}
    </div>
  );
}
