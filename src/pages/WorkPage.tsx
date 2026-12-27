import { useMemo, useReducer, useState } from "react";
import { useOutletContext, useSearchParams } from "react-router";
import { ArchiveList } from "../components/ArchiveList";
import { CaseStudyModal } from "../components/CaseStudyModal";
import type { LayoutOutletContext } from "../components/Layout";
import { ProjectCard } from "../components/ProjectCard";
import {
  ARCHIVE_PROJECTS,
  FEATURED_PROJECTS,
  FILTER_OPTIONS,
} from "../data/portfolio";
import {
  filterProjects,
  findProjectById,
  initialModalState,
  modalReducer,
  parseProjectFilter,
  sortByOrderDesc,
  type ProjectFilter,
} from "../fp/portfolioDomain";

const SORTED_ARCHIVE = sortByOrderDesc(ARCHIVE_PROJECTS);

export const WorkPage = () => {
  const { theme } = useOutletContext<LayoutOutletContext>();
  const [searchParams, setSearchParams] = useSearchParams();
  const [archiveExpanded, setArchiveExpanded] = useState(false);
  const [modalState, dispatchModal] = useReducer(
    modalReducer,
    initialModalState,
  );

  const activeFilter = parseProjectFilter(searchParams.get("category"));

  const visibleProjects = useMemo(
    () => filterProjects(FEATURED_PROJECTS, activeFilter),
    [activeFilter],
  );

  const selectedProject = findProjectById(
    FEATURED_PROJECTS,
    modalState.projectId,
  );

  const handleFilterChange = (filter: ProjectFilter) => {
    setSearchParams(filter === "all" ? {} : { category: filter });
  };

  return (
    <div className="fade-in">
      <section className="hero-atmosphere">
        <div className="container section-pad">
          <p className="eyebrow text-sky">Work &amp; Case Studies</p>
          <div className="section-head" style={{ marginBottom: 0 }}>
            <div style={{ maxWidth: "40rem", display: "flex", flexDirection: "column", gap: "0.75rem" }}>
              <h1 className="page-title">
                Systems shipped, end to end<span className="text-sky">.</span>
              </h1>
              <p className="body-muted">
                Click any project to inspect its{" "}
                <span className="text-strong">Overview</span>,{" "}
                <span className="text-blue">Architecture</span>, and{" "}
                <span className="text-amber">Team &amp; DevOps</span> notes.
              </p>
            </div>

            <div className="filter-bar" role="group" aria-label="Filter projects">
              {FILTER_OPTIONS.map((option) => (
                <button
                  key={option.id}
                  id={`filter-${option.id}`}
                  type="button"
                  data-filter={option.id}
                  aria-pressed={activeFilter === option.id}
                  className="filter-btn"
                  onClick={() => handleFilterChange(option.id)}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="section-bordered">
        <div className="container section-pad">
          <div className="grid-2">
            {visibleProjects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                theme={theme}
                onSelect={(projectId) =>
                  dispatchModal({ type: "open", projectId })
                }
              />
            ))}
          </div>

          <ArchiveList
            items={SORTED_ARCHIVE}
            expanded={archiveExpanded}
            onToggle={() => setArchiveExpanded((open) => !open)}
          />
        </div>
      </section>

      <CaseStudyModal
        project={selectedProject}
        activeTab={modalState.activeTab}
        theme={theme}
        onSelectTab={(tab) => dispatchModal({ type: "select_tab", tab })}
        onClose={() => dispatchModal({ type: "close" })}
      />
    </div>
  );
};
