import type { Dictionary } from '../arabic';

/** One Arabic field under each original text. Empty ones show the original on the website. */
export function ArabicFields({
  texts, value, onChange,
}: { texts: string[]; value: Dictionary; onChange: (next: Dictionary) => void }) {
  const missing = texts.filter((s) => !value[s]?.trim()).length;
  return (
    <>
      <p className="muted">
        {missing === 0
          ? 'Everything is translated.'
          : `${missing} of ${texts.length} not translated. Visitors reading in Arabic see the original text there.`}
      </p>
      {texts.map((source) => (
        <label className="field" key={source}>
          <span>{source}</span>
          <textarea
            dir="rtl"
            lang="ar"
            rows={Math.min(5, Math.ceil(source.length / 60))}
            value={value[source] ?? ''}
            onChange={(e) => onChange({ ...value, [source]: e.target.value })}
          />
        </label>
      ))}
    </>
  );
}
