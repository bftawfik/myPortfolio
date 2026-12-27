import type { CSSProperties } from "react";
import { joinClasses, take } from "../fp/composition";
import {
  getProjectAccent,
  type FeaturedProject,
  type ThemeMode,
} from "../fp/portfolioDomain";

interface ProjectCardProps {
  readonly project: FeaturedProject;
  readonly theme: ThemeMode;
  readonly compact?: boolean;
  readonly onSelect: (projectId: string) => void;
}

export const ProjectCard = ({
  project,
  theme,
  compact = false,
  onSelect,
}: ProjectCardProps) => {
  const accent = getProjectAccent(project, theme);
  const maxVisibleTags = compact ? 3 : 4;
  const visibleTags = take<string>(maxVisibleTags)(project.tags);
  const hiddenCount = project.tags.length - visibleTags.length;

  return (
    <button
      id={`project-card-${project.id}`}
      type="button"
      className="surface-card project-card"
      style={{ "--card-accent": accent } as CSSProperties}
      onClick={() => onSelect(project.id)}
    >
      <div
        className={joinClasses(
          "project-thumb",
          compact && "project-thumb-compact",
        )}
      >
        <img
          src={project.imagePath}
          alt={`${project.title} screenshot`}
          className="project-thumb-img"
          loading="lazy"
        />
        <span
          className="project-badge"
          style={{ color: accent, border: `1px solid ${accent}` }}
        >
          {project.kind}
        </span>
      </div>

      <div className="project-body">
        <div className="project-header-row">
          <h3
            className={joinClasses(
              "project-title",
              compact && "project-title-compact",
            )}
          >
            {project.title}
          </h3>
          <span className="project-cta" style={{ color: accent }}>
            Case study →
          </span>
        </div>

        <p className="body-muted" style={{ flex: 1 }}>
          {project.summary}
        </p>

        <div className="tags-row">
          {visibleTags.map((tag) => (
            <span key={tag} className="tag-chip">
              {tag}
            </span>
          ))}
          {hiddenCount > 0 && (
            <span
              style={{
                fontSize: "0.75rem",
                fontWeight: 500,
                color: accent,
                padding: "0.125rem 0.25rem",
              }}
            >
              +{hiddenCount}
            </span>
          )}
        </div>
      </div>
    </button>
  );
};
