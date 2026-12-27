import { getQuoteAt, type Quote } from "../fp/portfolioDomain";

interface QuoteCardProps {
  readonly quotes: readonly Quote[];
  readonly index: number;
  readonly onNext: () => void;
}

export const QuoteCard = ({ quotes, index, onNext }: QuoteCardProps) => {
  const quote = getQuoteAt(quotes, index);
  if (quote === null) return null;

  return (
    <aside className="surface-card quote-card" aria-label="Inspirational quote">
      <div className="quote-topbar" aria-hidden="true" />
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "0.5rem",
          paddingTop: "0.25rem",
        }}
      >
        <span
          className="text-blue"
          style={{
            fontSize: "0.75rem",
            fontWeight: 600,
            textTransform: "uppercase",
            letterSpacing: "0.08em",
          }}
        >
          Perspective
        </span>
        <button
          id="next-quote-btn"
          type="button"
          className="link-action"
          style={{ fontSize: "0.75rem", color: "var(--pf-muted)" }}
          onClick={onNext}
        >
          Next quote →
        </button>
      </div>
      <blockquote className="quote-text">“{quote.body}”</blockquote>
      {quote.owner && (
        <p
          className="text-sky"
          style={{ margin: 0, fontSize: "0.75rem", fontWeight: 500 }}
        >
          — {quote.owner}
        </p>
      )}
    </aside>
  );
};
