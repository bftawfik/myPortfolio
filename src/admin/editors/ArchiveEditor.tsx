import { useState } from "react";
import {
  removeAt,
  replaceAt,
  type ArchiveProjectData,
} from "../../fp/portfolioSchema";
import { ColorField } from "../components/ColorField";
import { TagInput } from "../components/TagInput";

interface ArchiveEditorProps {
  readonly items: readonly ArchiveProjectData[];
  readonly onChange: (next: readonly ArchiveProjectData[]) => void;
}

const createArchiveItem = (): ArchiveProjectData => ({
  id: `archive-${Date.now().toString(36)}`,
  title: "New Archive Item",
  order: 1,
  kind: "Experiment",
  color: "#4893cc",
  tags: ["JavaScript"],
  liveUrl: "",
  githubUrl: "",
});

export const ArchiveEditor = ({ items, onChange }: ArchiveEditorProps) => {
  const [query, setQuery] = useState("");
  const patch = (index: number, partial: Partial<ArchiveProjectData>) =>
    onChange(replaceAt(items, index, (item) => ({ ...item, ...partial })));

  const normalized = query.trim().toLowerCase();
  const visible = items
    .map((item, index) => ({ item, index }))
    .filter(
      ({ item }) =>
        !normalized ||
        item.title.toLowerCase().includes(normalized) ||
        item.kind.toLowerCase().includes(normalized),
    );

  return (
    <section className="ad-card">
      <div className="ad-card-header">
        <div>
          <h2 className="ad-card-title">Archive Projects &amp; Experiments</h2>
          <p className="ad-card-subtitle">
            Shown in the collapsible Archive drawer on the Work page.
          </p>
        </div>
        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
          <input
            type="search"
            className="ad-input"
            style={{ width: "190px", padding: "6px 10px" }}
            placeholder="Filter archive…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button
            type="button"
            className="btn btn-sm btn-primary"
            onClick={() => onChange([createArchiveItem(), ...items])}
          >
            + Add Item
          </button>
        </div>
      </div>

      <div className="ad-card-body">
        {visible.map(({ item, index }) => (
          <div key={item.id} className="ad-subcard">
            <div className="ad-subcard-head">
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <span
                  style={{
                    width: "9px",
                    height: "9px",
                    borderRadius: "50%",
                    backgroundColor: item.color,
                  }}
                />
                <strong style={{ fontSize: "13.5px" }}>{item.title}</strong>
                <span style={{ fontSize: "12px", color: "var(--pf-muted)" }}>
                  {item.kind}
                </span>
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
                <span className="ad-label">Title</span>
                <input
                  className="ad-input"
                  value={item.title}
                  onChange={(e) => patch(index, { title: e.target.value })}
                />
              </label>
              <label className="ad-field">
                <span className="ad-label">Kind</span>
                <input
                  className="ad-input"
                  value={item.kind}
                  onChange={(e) => patch(index, { kind: e.target.value })}
                />
              </label>
              <ColorField
                label="Dot Color"
                value={item.color}
                onChange={(color) => patch(index, { color })}
              />
            </div>

            <div className="ad-field-grid">
              <label className="ad-field">
                <span className="ad-label">Live URL</span>
                <input
                  className="ad-input ad-mono"
                  placeholder="Optional"
                  value={item.liveUrl}
                  onChange={(e) => patch(index, { liveUrl: e.target.value })}
                />
              </label>
              <label className="ad-field">
                <span className="ad-label">GitHub URL</span>
                <input
                  className="ad-input ad-mono"
                  placeholder="Optional"
                  value={item.githubUrl}
                  onChange={(e) => patch(index, { githubUrl: e.target.value })}
                />
              </label>
            </div>

            <TagInput
              label="Tags"
              tags={item.tags}
              onChange={(tags) => patch(index, { tags })}
            />
          </div>
        ))}
      </div>
    </section>
  );
};
