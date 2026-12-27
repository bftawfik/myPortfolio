import {
  appendItem,
  removeAt,
  replaceAt,
  type QuoteData,
} from "../../fp/portfolioSchema";

interface QuotesEditorProps {
  readonly items: readonly QuoteData[];
  readonly onChange: (next: readonly QuoteData[]) => void;
}

const createQuote = (): QuoteData => ({
  id: `quote-${Date.now().toString(36)}`,
  body: "Add your inspirational quote here.",
  owner: "",
});

export const QuotesEditor = ({ items, onChange }: QuotesEditorProps) => (
  <section className="ad-card">
    <div className="ad-card-header">
      <div>
        <h2 className="ad-card-title">Perspective Quotes</h2>
        <p className="ad-card-subtitle">
          Powers the interactive quote rotator on the Leadership page.
        </p>
      </div>
      <button
        type="button"
        className="btn btn-sm btn-primary"
        onClick={() => onChange(appendItem(items, createQuote()))}
      >
        + Add Quote
      </button>
    </div>

    <div className="ad-card-body">
      {items.map((quote, index) => (
        <div key={quote.id} className="ad-subcard">
          <div className="ad-subcard-head">
            <span
              className="ad-mono"
              style={{ fontSize: "12px", color: "var(--pf-muted)" }}
            >
              Quote #{index + 1}
            </span>
            <button
              type="button"
              className="btn btn-sm ad-btn-danger"
              onClick={() => onChange(removeAt(items, index))}
            >
              Delete
            </button>
          </div>
          <div className="ad-field-grid">
            <label className="ad-field full">
              <span className="ad-label">Quote Text</span>
              <input
                className="ad-input"
                value={quote.body}
                onChange={(e) =>
                  onChange(
                    replaceAt(items, index, (cur) => ({
                      ...cur,
                      body: e.target.value,
                    })),
                  )
                }
              />
            </label>
            <label className="ad-field">
              <span className="ad-label">Author (optional)</span>
              <input
                className="ad-input"
                placeholder="Leave blank if unattributed"
                value={quote.owner}
                onChange={(e) =>
                  onChange(
                    replaceAt(items, index, (cur) => ({
                      ...cur,
                      owner: e.target.value,
                    })),
                  )
                }
              />
            </label>
          </div>
        </div>
      ))}
    </div>
  </section>
);
