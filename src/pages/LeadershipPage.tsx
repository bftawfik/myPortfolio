import { useState } from "react";
import { EditableText } from "../components/EditableText";
import { QuoteCard } from "../components/QuoteCard";
import {
  DEVOPS_PRACTICES,
  EXPERIENCE_ROLES,
  PEOPLE_PRACTICES,
  PROFILE,
  QUOTES,
  STACK_GROUPS,
} from "../data/portfolio";
import { nextQuoteIndex } from "../fp/portfolioDomain";

const SECTION_LINKS: ReadonlyArray<{
  readonly id: string;
  readonly label: string;
  readonly extraClass?: string;
}> = [
  { id: "sec-people", label: "People" },
  { id: "sec-devops", label: "DevOps SPOC", extraClass: "text-amber" },
  { id: "sec-experience", label: "Experience" },
  { id: "sec-about", label: "About & Stack" },
];

const scrollToSection = (id: string): void => {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
};

export const LeadershipPage = () => {
  const [quoteIdx, setQuoteIdx] = useState(0);

  return (
    <div className="fade-in">
      <section className="hero-atmosphere">
        <div className="container section-pad">
          <p className="eyebrow text-blue">Leadership Profile</p>
          <div className="section-head" style={{ marginBottom: 0 }}>
            <div style={{ maxWidth: "40rem", display: "flex", flexDirection: "column", gap: "0.75rem" }}>
              <h1 className="page-title">
                People, architecture &amp; reliable delivery
                <span className="text-sky">.</span>
              </h1>
              <p className="body-muted">
                Bridging hands-on technical leadership with engineering
                management and DevOps ownership — so teams ship predictably
                without sacrificing code quality or operational calm.
              </p>
            </div>

            <div className="filter-bar">
              {SECTION_LINKS.map((link) => (
                <button
                  key={link.id}
                  type="button"
                  className={`btn btn-sm btn-secondary ${link.extraClass ?? ""}`}
                  onClick={() => scrollToSection(link.id)}
                >
                  {link.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* People Management */}
      <section id="sec-people" className="section-bordered">
        <div className="container section-pad">
          <div className="split-12">
            <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
              <p className="eyebrow text-sky" style={{ marginBottom: 0 }}>
                People Management
              </p>
              <h2 className="section-title" style={{ fontSize: "1.5rem" }}>
                Growing strong, autonomous engineers
              </h2>
              <p className="body-muted">
                <EditableText text="Currently managing [X direct reports] across [squad / domain] with end-to-end delivery ownership." />
              </p>
            </div>

            <div className="grid-2">
              {PEOPLE_PRACTICES.map((item) => (
                <article key={item.id} className="surface-card info-card">
                  <div
                    className="accent-bar-sm"
                    style={{ backgroundColor: item.barColor }}
                    aria-hidden="true"
                  />
                  <h3 className="card-title">{item.title}</h3>
                  <p className="body-muted">{item.description}</p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* DevOps SPOC */}
      <section id="sec-devops" className="section-tint">
        <div className="container section-pad">
          <div className="split-12">
            <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
              <p className="eyebrow text-amber" style={{ marginBottom: 0 }}>
                DevOps SPOC
              </p>
              <h2 className="section-title" style={{ fontSize: "1.5rem" }}>
                Owning the path to production
              </h2>
              <p className="body-muted">
                Serving as the single point of contact between engineering
                squads, release operations, and infrastructure teams.
              </p>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.45rem",
                  paddingTop: "0.5rem",
                  fontSize: "0.75rem",
                  color: "var(--pf-muted)",
                }}
              >
                <p style={{ margin: 0 }}>
                  <EditableText text="Release cadence: [e.g. weekly / on-demand]" />
                </p>
                <p style={{ margin: 0 }}>
                  <EditableText text="Pipelines standardized: [N+ repos]" />
                </p>
                <p style={{ margin: 0 }}>
                  <EditableText text="Key win: [build/deploy time -X%]" />
                </p>
              </div>
            </div>

            <div className="grid-2">
              {DEVOPS_PRACTICES.map((item) => (
                <article key={item.id} className="surface-card info-card">
                  <div
                    className="accent-bar-sm"
                    style={{ backgroundColor: item.barColor }}
                    aria-hidden="true"
                  />
                  <h3 className="card-title">{item.title}</h3>
                  <p className="body-muted">{item.description}</p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Experience Timeline */}
      <section id="sec-experience" className="section-bordered">
        <div className="container section-pad">
          <div style={{ marginBottom: "2rem" }}>
            <p className="eyebrow text-blue">Career</p>
            <h2 className="section-title">Experience Timeline</h2>
            <p className="body-muted" style={{ fontSize: "0.75rem", marginTop: "0.35rem" }}>
              Company names and exact dates use editable placeholders so you can
              share only what&rsquo;s public.
            </p>
          </div>

          <div className="timeline">
            {EXPERIENCE_ROLES.map((item) => (
              <article key={item.id} className="timeline-item">
                <span
                  className="timeline-dot"
                  style={{ backgroundColor: item.dotColor }}
                  aria-hidden="true"
                />
                <div className="timeline-head">
                  <h3 className="card-title">{item.role}</h3>
                  <span
                    className="text-blue"
                    style={{
                      fontSize: "0.75rem",
                      fontFamily: "ui-monospace, SFMono-Regular, monospace",
                    }}
                  >
                    <EditableText text={item.period} />
                  </span>
                </div>
                <p
                  className="body-muted"
                  style={{ fontSize: "0.75rem", marginTop: "0.15rem" }}
                >
                  <EditableText text={item.context} />
                </p>
                <ul className="timeline-bullets">
                  {item.bullets.map((bullet) => (
                    <li key={bullet}>
                      <EditableText text={bullet} />
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* About, Stack & Quote */}
      <section id="sec-about" className="section-bordered">
        <div className="container section-pad">
          <div className="split-12 split-7-5">
            <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                <p className="eyebrow text-sky" style={{ marginBottom: 0 }}>
                  About &amp; Stack
                </p>
                <h2 className="section-title" style={{ fontSize: "1.5rem" }}>
                  Pragmatic engineering grounded in fundamentals
                </h2>
                <p className="body-muted">
                  Programming since {PROFILE.codingSince} taught me that
                  reliable systems come from clarity, not hype. I value
                  maintainable architecture, calm releases, honest
                  communication, and helping the people around me do their best
                  work.
                </p>
              </div>

              <div className="grid-2">
                {STACK_GROUPS.map((group) => (
                  <div key={group.id} className="surface-card info-card">
                    <p
                      className={group.titleClass}
                      style={{ margin: 0, fontSize: "0.75rem", fontWeight: 600 }}
                    >
                      {group.title}
                    </p>
                    <p className="body-muted" style={{ fontSize: "0.75rem" }}>
                      <EditableText text={group.items} />
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <QuoteCard
              quotes={QUOTES}
              index={quoteIdx}
              onNext={() =>
                setQuoteIdx((current) => nextQuoteIndex(current, QUOTES.length))
              }
            />
          </div>
        </div>
      </section>
    </div>
  );
};
