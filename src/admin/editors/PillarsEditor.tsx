import {
  appendItem,
  moveItem,
  removeAt,
  replaceAt,
  type PillarData,
} from "../../fp/portfolioSchema";
import { ColorField } from "../components/ColorField";

interface PillarsEditorProps {
  readonly items: readonly PillarData[];
  readonly onChange: (next: readonly PillarData[]) => void;
}

const createPillar = (): PillarData => ({
  id: `pillar-${Date.now().toString(36)}`,
  title: "New Pillar",
  description: "[Describe this leadership pillar]",
  ctaLabel: "Learn more →",
  barColor: "#4893cc",
  accentVar: "var(--pf-accent-blue)",
  textClass: "text-blue",
  targetHash: "sec-people",
});

export const PillarsEditor = ({ items, onChange }: PillarsEditorProps) => {
  const patch = (index: number, partial: Partial<PillarData>) =>
    onChange(replaceAt(items, index, (item) => ({ ...item, ...partial })));

  return (
    <section className="ad-card">
      <div className="ad-card-header">
        <div>
          <h2 className="ad-card-title">Three Pillars of Ownership</h2>
          <p className="ad-card-subtitle">
            Shown directly under the Hero on the Home page.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-sm btn-primary"
          onClick={() => onChange(appendItem(items, createPillar()))}
        >
          + Add Pillar
        </button>
      </div>

      <div className="ad-card-body">
        {items.map((item, index) => (
          <div key={item.id} className="ad-subcard">
            <div className="ad-subcard-head">
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <span
                  style={{
                    width: "18px",
                    height: "5px",
                    borderRadius: "99px",
                    backgroundColor: item.barColor,
                  }}
                />
                <strong style={{ fontSize: "13.5px" }}>{item.title}</strong>
              </div>
              <div style={{ display: "flex", gap: "6px" }}>
                <button
                  type="button"
                  className="btn btn-secondary ad-btn-icon"
                  disabled={index === 0}
                  onClick={() => onChange(moveItem(items, index, -1))}
                  aria-label="Move pillar up"
                >
                  ↑
                </button>
                <button
                  type="button"
                  className="btn btn-secondary ad-btn-icon"
                  disabled={index === items.length - 1}
                  onClick={() => onChange(moveItem(items, index, 1))}
                  aria-label="Move pillar down"
                >
                  ↓
                </button>
                <button
                  type="button"
                  className="btn btn-sm ad-btn-danger"
                  onClick={() => onChange(removeAt(items, index))}
                >
                  Delete
                </button>
              </div>
            </div>

            <div className="ad-field-grid">
              <label className="ad-field">
                <span className="ad-label">Title</span>
                <input
                  className="ad-input"
                  value={item.title}
                  onChange={(e) => patch(index, { title: e.target.value })}
                />
              </label>
              <label className="ad-field">
                <span className="ad-label">CTA Label</span>
                <input
                  className="ad-input"
                  value={item.ctaLabel}
                  onChange={(e) => patch(index, { ctaLabel: e.target.value })}
                />
              </label>
              <label className="ad-field full">
                <span className="ad-label">Description</span>
                <textarea
                  className="ad-textarea"
                  value={item.description}
                  onChange={(e) => patch(index, { description: e.target.value })}
                />
              </label>
              <label className="ad-field">
                <span className="ad-label">Target Section Hash</span>
                <input
                  className="ad-input ad-mono"
                  value={item.targetHash}
                  onChange={(e) => patch(index, { targetHash: e.target.value })}
                />
              </label>
              <ColorField
                label="Accent Bar Color"
                value={item.barColor}
                onChange={(barColor) => patch(index, { barColor })}
              />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
