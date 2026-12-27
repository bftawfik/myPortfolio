import {
  getCaseStudyTabContent,
  getProjectAccent,
  type CaseStudyTab,
  type FeaturedProject,
  type ThemeMode,
} from "../fp/portfolioDomain";
import { useEscapeKey } from "../hooks/useEscapeKey";
import { EditableText } from "./EditableText";

const MODAL_TABS: ReadonlyArray<{
  readonly id: CaseStudyTab;
  readonly label: string;
}> = [
  { id: "overview", label: "Overview" },
  { id: "architecture", label: "Architecture" },
  { id: "leadership", label: "Team & DevOps" },
];

interface CaseStudyModalProps {
  readonly project: FeaturedProject | null;
  readonly activeTab: CaseStudyTab;
  readonly theme: ThemeMode;
  readonly onSelectTab: (tab: CaseStudyTab) => void;
  readonly onClose: () => void;
}

export const CaseStudyModal = ({
  project,
  activeTab,
  theme,
  onSelectTab,
  onClose,
}: CaseStudyModalProps) => {
  useEscapeKey(project !== null, onClose);

  if (project === null) return null;

  const accent = getProjectAccent(project, theme);
  const content = getCaseStudyTabContent(project, activeTab);

  return (
    <div
      id="case-study-modal"
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="modal-panel">
        <div className="modal-art">
          <img
            src={project.imagePath}
            alt={`${project.title} screenshot`}
            className="project-thumb-img"
          />
        </div>

        <div className="modal-content">
          <div className="project-header-row">
            <div>
              <p
                style={{
                  margin: "0 0 0.25rem",
                  fontSize: "0.75rem",
                  fontWeight: 600,
                  textTransform: "uppercase",
                  letterSpacing: "0.08em",
                  color: accent,
                }}
              >
                {project.kind}
              </p>
              <h3
                id="modal-title"
                className="section-title"
                style={{ fontSize: "1.35rem" }}
              >
                {project.title}
              </h3>
            </div>
            <button
              id="modal-close-btn"
              type="button"
              className="btn btn-secondary modal-close"
              aria-label="Close modal"
              onClick={onClose}
            >
              ×
            </button>
          </div>

          <div
            className="modal-tabs"
            role="tablist"
            aria-label="Case study details"
          >
            {MODAL_TABS.map((tab) => (
              <button
                key={tab.id}
                id={`modal-tab-${tab.id}`}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                className="modal-tab"
                onClick={() => onSelectTab(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <p className="body-muted" style={{ minHeight: "4.5rem" }}>
            <EditableText text={content} />
          </p>

          <div className="tags-row">
            {project.tags.map((tag) => (
              <span key={tag} className="tag-chip">
                {tag}
              </span>
            ))}
          </div>

          {(project.links.liveUrl || project.links.githubUrl) && (
            <div className="modal-footer">
              {project.links.liveUrl && (
                <a
                  href={project.links.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-sm btn-primary"
                >
                  Open live site ↗
                </a>
              )}
              {project.links.githubUrl && (
                <a
                  href={project.links.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-sm btn-secondary"
                >
                  View on GitHub ↗
                </a>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
