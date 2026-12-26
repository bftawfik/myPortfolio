import {
  appendItem,
  removeAt,
  replaceAt,
  type ContactLinkData,
} from "../../fp/portfolioSchema";
import { ColorField } from "../components/ColorField";

interface ContactsEditorProps {
  readonly items: readonly ContactLinkData[];
  readonly onChange: (next: readonly ContactLinkData[]) => void;
}

const createContact = (): ContactLinkData => ({
  id: `contact-${Date.now().toString(36)}`,
  label: "New Link",
  href: "https://",
  accent: "#4893cc",
  accentVar: "var(--pf-accent-blue)",
  external: true,
  secondaryText: "",
});

export const ContactsEditor = ({ items, onChange }: ContactsEditorProps) => {
  const patch = (index: number, partial: Partial<ContactLinkData>) =>
    onChange(replaceAt(items, index, (item) => ({ ...item, ...partial })));

  return (
    <section className="ad-card">
      <div className="ad-card-header">
        <div>
          <h2 className="ad-card-title">Contact Links</h2>
          <p className="ad-card-subtitle">
            Rendered in the global Contact band across all 3 pages.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-sm btn-primary"
          onClick={() => onChange(appendItem(items, createContact()))}
        >
          + Add Link
        </button>
      </div>

      <div className="ad-card-body">
        {items.map((item, index) => (
          <div key={item.id} className="ad-subcard">
            <div className="ad-subcard-head">
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <span
                  style={{
                    width: "9px",
                    height: "9px",
                    borderRadius: "50%",
                    backgroundColor: item.accent,
                  }}
                />
                <strong style={{ fontSize: "13.5px" }}>{item.label}</strong>
              </div>
              <button
                type="button"
                className="btn btn-sm ad-btn-danger"
                onClick={() => onChange(removeAt(items, index))}
              >
                Delete
              </button>
            </div>

            <div className="ad-field-grid-3">
              <label className="ad-field">
                <span className="ad-label">Label</span>
                <input
                  className="ad-input"
                  value={item.label}
                  onChange={(e) => patch(index, { label: e.target.value })}
                />
              </label>
              <label className="ad-field">
                <span className="ad-label">URL / href</span>
                <input
                  className="ad-input ad-mono"
                  value={item.href}
                  onChange={(e) => patch(index, { href: e.target.value })}
                />
              </label>
              <label className="ad-field">
                <span className="ad-label">Right Text (optional)</span>
                <input
                  className="ad-input"
                  placeholder="Defaults to ↗"
                  value={item.secondaryText}
                  onChange={(e) =>
                    patch(index, { secondaryText: e.target.value })
                  }
                />
              </label>
            </div>

            <div className="ad-field-grid">
              <ColorField
                label="Hover Accent"
                value={item.accent}
                onChange={(accent) => patch(index, { accent, accentVar: accent })}
              />
              <div className="ad-field" style={{ justifyContent: "flex-end" }}>
                <label className="ad-check-pill" style={{ width: "fit-content" }}>
                  <input
                    type="checkbox"
                    checked={item.external}
                    onChange={(e) =>
                      patch(index, { external: e.target.checked })
                    }
                  />
                  Open in new tab
                </label>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
