import type { ArchiveProject } from "../fp/portfolioDomain";

interface ArchiveListProps {
  readonly items: readonly ArchiveProject[];
  readonly expanded: boolean;
  readonly onToggle: () => void;
}

export const ArchiveList = ({
  items,
  expanded,
  onToggle,
}: ArchiveListProps) => (
  <div className="archive-section">
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "1rem",
      }}
    >
      <div>
        <h2 className="card-title">Earlier Projects &amp; Experiments</h2>
        <p className="body-muted" style={{ fontSize: "0.75rem", marginTop: "0.2rem" }}>
          Retail storefronts, Node.js bots, and HTML5/Canvas/Phaser games (2017–2022) —
          tucked here to keep flagship systems front and center.
        </p>
      </div>
      <button
        id="toggle-archive-btn"
        type="button"
        className="btn btn-sm btn-secondary"
        aria-expanded={expanded}
        onClick={onToggle}
      >
        {expanded ? "Hide archive" : `Show archive (${items.length})`}
      </button>
    </div>

    {expanded && (
      <div id="archive-list" className="archive-list">
        {items.map((item) => {
          const hasLinks = Boolean(item.links.liveUrl || item.links.githubUrl);
          return (
            <div key={item.id} className="archive-item">
              <div className="archive-left">
                <span
                  className="archive-dot"
                  style={{ backgroundColor: item.color }}
                  aria-hidden="true"
                />
                <span className="text-strong" style={{ fontWeight: 500 }}>
                  {item.title}
                </span>
                <span className="body-muted" style={{ fontSize: "0.75rem" }}>
                  {item.kind}
                </span>
                <span className="archive-tags">{item.tags.join(" · ")}</span>
              </div>

              <div className="archive-links">
                {item.links.liveUrl && (
                  <a
                    href={item.links.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Live
                  </a>
                )}
                {item.links.githubUrl && (
                  <a
                    href={item.links.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Code
                  </a>
                )}
                {!hasLinks && <span>Screenshot only</span>}
              </div>
            </div>
          );
        })}
      </div>
    )}
  </div>
);
