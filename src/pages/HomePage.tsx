import { useReducer, type CSSProperties } from "react";
import { Link, useOutletContext } from "react-router";
import { CaseStudyModal } from "../components/CaseStudyModal";
import type { LayoutOutletContext } from "../components/Layout";
import { ProjectCard } from "../components/ProjectCard";
import {
  ARCHIVE_PROJECTS,
  FEATURED_PROJECTS,
  PILLARS,
  PROFILE,
} from "../data/portfolio";
import {
  findProjectById,
  getFeaturedPreview,
  initialModalState,
  modalReducer,
} from "../fp/portfolioDomain";

const FLAGSHIP_PREVIEW = getFeaturedPreview(FEATURED_PROJECTS, 3);
const TOTAL_WORK_COUNT = FEATURED_PROJECTS.length + ARCHIVE_PROJECTS.length;

export const HomePage = () => {
  const { theme, onCopyEmail } = useOutletContext<LayoutOutletContext>();
  const [modalState, dispatchModal] = useReducer(
    modalReducer,
    initialModalState,
  );
  const selectedProject = findProjectById(
    FEATURED_PROJECTS,
    modalState.projectId,
  );

  return (
    <div className="fade-in">
      {/* Hero */}
      <section className="hero-atmosphere">
        <div className="container section-pad-lg">
          <div className="stack-lg">
            <p className="eyebrow text-blue">
              <span className="brand-rule" aria-hidden="true" />
              <span>{PROFILE.roleLine}</span>
            </p>

            <h1 className="hero-title">
              Leading web architecture,
              <br />
              engineering teams &amp; delivery
              <span className="text-sky">.</span>
            </h1>

            <p className="lead">
              I&rsquo;m <span className="text-strong">{PROFILE.fullName}</span>,
              based in {PROFILE.location}. Programming since{" "}
              {PROFILE.codingSince}, I own systems end to end — from{" "}
              <span className="text-blue">React/Next.js architecture</span> to{" "}
              <span className="text-sky">growing engineers</span> and{" "}
              <span className="text-amber">CI/CD release reliability</span>.
            </p>

            <div className="actions-row">
              <Link id="hero-explore-work" to="/work" className="btn btn-primary">
                Explore case studies
              </Link>
              <Link
                id="hero-leadership-link"
                to="/leadership"
                className="btn btn-secondary"
              >
                Leadership &amp; DevOps
              </Link>
              <button
                id="hero-copy-email"
                type="button"
                className="btn btn-ghost"
                onClick={onCopyEmail}
              >
                Copy email
              </button>
            </div>
          </div>

          <div className="impact-strip" aria-label="Impact snapshot">
            <div>
              <p className="impact-value">{PROFILE.codingSince}</p>
              <p className="impact-label">Programming &amp; web engineering since</p>
            </div>
            <div>
              <p className="impact-value">
                <span className="slot-chip slot-chip-lg">[X+]</span>
              </p>
              <p className="impact-label">Engineers managed &amp; mentored</p>
            </div>
            <div>
              <p className="impact-value">
                <span className="slot-chip slot-chip-lg">[N+]</span>
              </p>
              <p className="impact-label">Production apps &amp; pipelines owned</p>
            </div>
            <div>
              <p className="impact-value text-blue">3-in-1</p>
              <p className="impact-label">Architecture · People · DevOps SPOC</p>
            </div>
          </div>
        </div>
      </section>

      {/* Three Pillars */}
      <section className="section-bordered">
        <div className="container section-pad">
          <div className="section-head">
            <div>
              <p className="eyebrow text-blue">How I Lead</p>
              <h2 className="section-title">Three Pillars of Ownership</h2>
            </div>
            <Link to="/leadership" className="link-action">
              Read full leadership profile →
            </Link>
          </div>

          <div className="grid-3">
            {PILLARS.map((pillar) => (
              <Link
                key={pillar.id}
                to={`/leadership#${pillar.targetHash}`}
                className="surface-card pillar-card"
                style={{ "--accent": pillar.accentVar } as CSSProperties}
              >
                <div
                  className="accent-bar"
                  style={{ backgroundColor: pillar.barColor }}
                  aria-hidden="true"
                />
                <h3 className="card-title">{pillar.title}</h3>
                <p className="body-muted" style={{ flex: 1 }}>
                  {pillar.description}
                </p>
                <span
                  className={pillar.textClass}
                  style={{ fontSize: "0.75rem", fontWeight: 600 }}
                >
                  {pillar.ctaLabel}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Flagship Case Studies */}
      <section className="section-tint">
        <div className="container section-pad">
          <div className="section-head">
            <div>
              <p className="eyebrow text-sky">Featured Work</p>
              <h2 className="section-title">Flagship Case Studies</h2>
            </div>
            <Link to="/work" className="link-action">
              View all work &amp; archive ({TOTAL_WORK_COUNT}) →
            </Link>
          </div>

          <div className="grid-3">
            {FLAGSHIP_PREVIEW.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                theme={theme}
                compact
                onSelect={(projectId) =>
                  dispatchModal({ type: "open", projectId })
                }
              />
            ))}
          </div>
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
