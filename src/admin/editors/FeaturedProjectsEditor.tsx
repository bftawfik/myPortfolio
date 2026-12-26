import { useState } from "react";
import {
  moveItem,
  removeAt,
  replaceAt,
  type FeaturedProjectData,
  type ProjectCategory,
} from "../../fp/portfolioSchema";
import { ColorField } from "../components/ColorField";
import { TagInput } from "../components/TagInput";

interface FeaturedProjectsEditorProps {
  readonly items: readonly FeaturedProjectData[];
  readonly onChange: (next: readonly FeaturedProjectData[]) => void;
}

const CATEGORIES: readonly ProjectCategory[] = [
  "production",
  "typescript",
  "games",
];

const createProject = (): FeaturedProjectData => ({
  id: `project-${Date.now().toString(36)}`,
  title: "New Case Study",
  order: 25,
  kind: "Production Platform",
  categories: ["production"],
  accentDark: "#38bdf8",
  accentLight: "#0369a1",
  imagePath: "./img/projects/estatebook/8-line-height.jpg",
  liveUrl: "",
  githubUrl: "",
  summary: "[Short project overview]",
  architecture: "[Architecture & technical decisions]",
  leadership: "[Team size, delivery & DevOps notes]",
  tags: ["TypeScript", "React"],
});

export const FeaturedProjectsEditor = ({
  items,
  onChange,
}: FeaturedProjectsEditorProps) => {
  const [query, setQuery] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(
    items[0]?.id ?? null,
  );

  const patch = (index: number, partial: Partial<FeaturedProjectData>) =>
    onChange(replaceAt(items, index, (item) => ({ ...item, ...partial })));

  const toggleCategory = (index: number, category: ProjectCategory) => {
    const current = items[index]?.categories ?? [];
    const next = current.includes(category)
      ? current.filter((c) => c !== category)
      : [...current, category];
    patch(index, { categories: next });
  };

  const normalized = query.trim().toLowerCase();
  const visible = items
    .map((project, index) => ({ project, index }))
    .filter(
      ({ project }) =>
        !normalized ||
        project.title.toLowerCase().includes(normalized) ||
        project.tags.join(" ").toLowerCase().includes(normalized),
    );

  return (
    <section className="ad-card">
      <div className="ad-card-header">
        <div>
          <h2 className="ad-card-title">Featured Case Studies</h2>
          <p className="ad-card-subtitle">
            Top 3 by order appear on Home; all appear on Work with tabbed Case
            Study modals.
          </p>
        </div>
        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
          <input
            type="search"
            className="ad-input"
            style={{ width: "190px", padding: "6px 10px" }}
            placeholder="Filter projects…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button
            type="button"
            className="btn btn-sm btn-primary"
            onClick={() => {
              const next = createProject();
              onChange([next, ...items]);
              setExpandedId(next.id);
            }}
          >
            + Add Case Study
          </button>
        </div>
      </div>

      <div className="ad-card-body">
        {visible.map(({ project, index }) => {
          const isOpen = expandedId === project.id;
          return (
            <div key={project.id} className="ad-project-row">
              <div
                className="ad-project-head"
                role="button"
                tabIndex={0}
                onClick={() => setExpandedId(isOpen ? null : project.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setExpandedId(isOpen ? null : project.id);
                  }
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "12px",
                    minWidth: 0,
                    flex: 1,
                  }}
                >
                  <img
                    src={project.imagePath}
                    alt=""
                    className="ad-mini-thumb"
                  />
                  <div style={{ minWidth: 0 }}>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                        flexWrap: "wrap",
                      }}
                    >
                      <strong style={{ fontSize: "14px" }}>
                        {project.title}
                      </strong>
                      <span
                        className="slot-chip"
                        style={{
                          borderStyle: "solid",
                          borderColor: project.accentDark,
                          color: project.accentDark,
                          background: "transparent",
                        }}
                      >
                        {project.kind}
                      </span>
                      <span
                        className="ad-mono"
                        style={{ fontSize: "11.5px", color: "var(--pf-muted)" }}
                      >
                        order {project.order}
                      </span>
                    </div>
                    <p
                      style={{
                        margin: "2px 0 0",
                        fontSize: "12px",
                        color: "var(--pf-muted)",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                        maxWidth: "500px",
                      }}
                    >
                      {project.summary}
                    </p>
                  </div>
                </div>

                <div
                  style={{ display: "flex", alignItems: "center", gap: "6px" }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    className="btn btn-secondary ad-btn-icon"
                    disabled={index === 0}
                    onClick={() => onChange(moveItem(items, index, -1))}
                    aria-label="Move project up"
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary ad-btn-icon"
                    disabled={index === items.length - 1}
                    onClick={() => onChange(moveItem(items, index, 1))}
                    aria-label="Move project down"
                  >
                    ↓
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm btn-secondary"
                    onClick={() => setExpandedId(isOpen ? null : project.id)}
                  >
                    {isOpen ? "Collapse" : "Edit"}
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

              {isOpen && (
                <div className="ad-project-body">
                  <div className="ad-field-grid-3">
                    <label className="ad-field">
                      <span className="ad-label">Title</span>
                      <input
                        className="ad-input"
                        value={project.title}
                        onChange={(e) => patch(index, { title: e.target.value })}
                      />
                    </label>
                    <label className="ad-field">
                      <span className="ad-label">Badge / Kind</span>
                      <input
                        className="ad-input"
                        value={project.kind}
                        onChange={(e) => patch(index, { kind: e.target.value })}
                      />
                    </label>
                    <label className="ad-field">
                      <span className="ad-label">Sort Order</span>
                      <input
                        type="number"
                        className="ad-input ad-mono"
                        value={project.order}
                        onChange={(e) =>
                          patch(index, { order: Number(e.target.value) || 0 })
                        }
                      />
                    </label>
                  </div>

                  <div className="ad-field-grid">
                    <label className="ad-field">
                      <span className="ad-label">Live URL</span>
                      <input
                        className="ad-input ad-mono"
                        placeholder="https://…"
                        value={project.liveUrl}
                        onChange={(e) =>
                          patch(index, { liveUrl: e.target.value })
                        }
                      />
                    </label>
                    <label className="ad-field">
                      <span className="ad-label">GitHub URL</span>
                      <input
                        className="ad-input ad-mono"
                        placeholder="https://github.com/…"
                        value={project.githubUrl}
                        onChange={(e) =>
                          patch(index, { githubUrl: e.target.value })
                        }
                      />
                    </label>
                    <label className="ad-field">
                      <span className="ad-label">Screenshot Path</span>
                      <input
                        className="ad-input ad-mono"
                        value={project.imagePath}
                        onChange={(e) =>
                          patch(index, { imagePath: e.target.value })
                        }
                      />
                    </label>
                    <div className="ad-field">
                      <span className="ad-label">Filter Categories</span>
                      <div
                        className="ad-check-row"
                        style={{ paddingTop: "3px" }}
                      >
                        {CATEGORIES.map((category) => (
                          <label key={category} className="ad-check-pill">
                            <input
                              type="checkbox"
                              checked={project.categories.includes(category)}
                              onChange={() => toggleCategory(index, category)}
                            />
                            {category}
                          </label>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="ad-field-grid">
                    <ColorField
                      label="Accent Color (Dark Mode)"
                      value={project.accentDark}
                      onChange={(accentDark) => patch(index, { accentDark })}
                    />
                    <ColorField
                      label="Accent Color (Light Mode)"
                      value={project.accentLight}
                      onChange={(accentLight) => patch(index, { accentLight })}
                    />
                  </div>

                  <label className="ad-field">
                    <span className="ad-label">Overview Tab Copy</span>
                    <textarea
                      className="ad-textarea"
                      value={project.summary}
                      onChange={(e) => patch(index, { summary: e.target.value })}
                    />
                  </label>
                  <label className="ad-field">
                    <span className="ad-label">Architecture Tab Copy</span>
                    <textarea
                      className="ad-textarea"
                      value={project.architecture}
                      onChange={(e) =>
                        patch(index, { architecture: e.target.value })
                      }
                    />
                  </label>
                  <label className="ad-field">
                    <span className="ad-label">
                      Team &amp; DevOps Tab Copy (supports [slots])
                    </span>
                    <textarea
                      className="ad-textarea"
                      value={project.leadership}
                      onChange={(e) =>
                        patch(index, { leadership: e.target.value })
                      }
                    />
                  </label>

                  <TagInput
                    label="Tags (press Enter or comma)"
                    tags={project.tags}
                    onChange={(tags) => patch(index, { tags })}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};
