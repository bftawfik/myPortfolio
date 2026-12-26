import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router";
import { ThemeSwitch } from "../components/ThemeSwitch";
import { PORTFOLIO_DATA } from "../data/portfolio";
import type { ThemeMode } from "../fp/portfolioDomain";
import {
  PORTFOLIO_SECTIONS,
  countEditableSlots,
  validatePortfolioData,
  type PortfolioData,
  type PortfolioSectionKey,
} from "../fp/portfolioSchema";
import "./admin.css";
import { JsonStudio } from "./components/JsonStudio";
import { AboutEditor } from "./editors/AboutEditor";
import { ArchiveEditor } from "./editors/ArchiveEditor";
import { ContactsEditor } from "./editors/ContactsEditor";
import { ExperienceEditor } from "./editors/ExperienceEditor";
import { FeaturedProjectsEditor } from "./editors/FeaturedProjectsEditor";
import { LeadershipEditor } from "./editors/LeadershipEditor";
import { PillarsEditor } from "./editors/PillarsEditor";
import { ProfileEditor } from "./editors/ProfileEditor";
import { QuotesEditor } from "./editors/QuotesEditor";

interface AdminPageProps {
  readonly theme: ThemeMode;
  readonly onThemeChange: (theme: ThemeMode) => void;
}

type AdminMode = "visual" | "json";

const sectionCount = (
  data: PortfolioData,
  key: PortfolioSectionKey,
): number => {
  switch (key) {
    case "profile":
      return 1;
    case "pillars":
      return data.pillars.length;
    case "featuredProjects":
      return data.featuredProjects.length;
    case "archiveProjects":
      return data.archiveProjects.length;
    case "leadership":
      return (
        data.leadership.peoplePractices.length +
        data.leadership.devopsPractices.length
      );
    case "experience":
      return data.experience.length;
    case "about":
      return data.about.stackGroups.length;
    case "quotes":
      return data.quotes.length;
    case "contacts":
      return data.contacts.length;
  }
};

export const AdminPage = ({ theme, onThemeChange }: AdminPageProps) => {
  const [data, setData] = useState<PortfolioData>(PORTFOLIO_DATA);
  const [backup, setBackup] = useState<PortfolioData | null>(null);
  const [mode, setMode] = useState<AdminMode>("visual");
  const [activeSection, setActiveSection] =
    useState<PortfolioSectionKey>("profile");
  const [dirtyCount, setDirtyCount] = useState(0);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const notify = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 2600);
  }, []);

  useEffect(
    () => () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    },
    [],
  );

  const updateData = useCallback((next: PortfolioData) => {
    setData(next);
    setDirtyCount((count) => count + 1);
  }, []);

  const remainingSlots = useMemo(() => countEditableSlots(data), [data]);

  const handleSaveToFile = async () => {
    const validated = validatePortfolioData(data, { strict: true });
    if (!validated.ok) {
      notify(`Validation failed: ${validated.error[0] ?? "Invalid schema"}`);
      return;
    }

    setSaving(true);
    try {
      const response = await fetch("/__admin/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated.value, null, 2),
      });
      if (!response.ok) {
        const body = (await response.json().catch(() => ({}))) as {
          error?: string;
        };
        notify(body.error ?? `Save failed (${response.status})`);
        return;
      }
      setDirtyCount(0);
      notify("Saved directly to src/data/portfolio.json");
    } catch {
      notify("Save endpoint unavailable — use JSON Export to download.");
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    setBackup(data);
    setData(PORTFOLIO_DATA);
    setDirtyCount(0);
    notify("Reset to current portfolio.json");
  };

  const handleApplyImport = (next: PortfolioData, summary: string) => {
    setBackup(data);
    setData(next);
    setDirtyCount((count) => count + 1);
    notify(summary);
  };

  const handleUndo = () => {
    if (!backup) return;
    setData(backup);
    setBackup(null);
    setDirtyCount((count) => count + 1);
    notify("Restored previous snapshot");
  };

  return (
    <div className="ad-root">
      <div className="brand-bar" aria-hidden="true" />

      <header className="ad-topbar">
        <div className="ad-topbar-inner">
          <div className="ad-brand-group">
            <Link to="/" className="logo-link" aria-label="Back to portfolio">
              <img
                src={data.profile.logoPath}
                alt={`${data.profile.brand} logo`}
                className="logo-img"
                style={{ height: "28px" }}
              />
            </Link>
            <span className="ad-brand-tag">Dev-Only Admin</span>
          </div>

          <div className="ad-mode-switch" role="group" aria-label="Admin mode">
            <button
              id="admin-mode-visual"
              type="button"
              className="ad-mode-btn"
              aria-pressed={mode === "visual"}
              onClick={() => setMode("visual")}
            >
              Visual Editor
            </button>
            <button
              id="admin-mode-json"
              type="button"
              className="ad-mode-btn"
              aria-pressed={mode === "json"}
              onClick={() => setMode("json")}
            >
              JSON Import / Export
            </button>
          </div>

          <div className="ad-topbar-actions">
            <span
              className={`ad-status-pill ${dirtyCount > 0 ? "dirty" : "saved"}`}
            >
              <span className="ad-status-dot" />
              {dirtyCount > 0
                ? `${dirtyCount} unsaved change${dirtyCount === 1 ? "" : "s"}`
                : "Synced with JSON"}
            </span>
            <button
              id="admin-reset-btn"
              type="button"
              className="btn btn-sm btn-secondary"
              onClick={handleReset}
            >
              Reset
            </button>
            <button
              id="admin-save-btn"
              type="button"
              className="btn btn-sm btn-primary"
              disabled={saving}
              onClick={handleSaveToFile}
            >
              {saving ? "Saving…" : "Save to portfolio.json"}
            </button>
            <ThemeSwitch theme={theme} onChange={onThemeChange} />
          </div>
        </div>
      </header>

      <div className="ad-notice">
        <div className="ad-notice-inner">
          <span>
            This <span className="ad-mono">/admin</span> route only exists in{" "}
            <span className="ad-mono">npm run dev</span> and is stripped from
            production builds. Saving writes straight to{" "}
            <span className="ad-mono">src/data/portfolio.json</span>.
          </span>
          <Link to="/" className="link-action" style={{ fontSize: "12px" }}>
            ← View live site
          </Link>
        </div>
      </div>

      {mode === "visual" ? (
        <div className="ad-shell">
          <aside className="ad-sidebar" aria-label="Content sections">
            <div className="ad-sidebar-label">Site Content</div>
            {PORTFOLIO_SECTIONS.map((section) => (
              <button
                key={section.key}
                id={`admin-nav-${section.key}`}
                type="button"
                className="ad-nav-item"
                aria-current={
                  activeSection === section.key ? "page" : undefined
                }
                onClick={() => setActiveSection(section.key)}
              >
                <span>{section.label}</span>
                <span className="ad-nav-count">
                  {sectionCount(data, section.key)}
                </span>
              </button>
            ))}
            <div className="ad-sidebar-divider" />
            <button
              type="button"
              className="ad-nav-item"
              style={{ color: "var(--pf-accent-sky)" }}
              onClick={() => setMode("json")}
            >
              ⇄ JSON Import / Export
            </button>
            <div className="ad-sidebar-stat">
              <strong>
                {remainingSlots} editable slot
                {remainingSlots === 1 ? "" : "s"} left
              </strong>
              <div>
                Replace bracketed tokens like{" "}
                <span className="ad-mono">[X+]</span> before publishing.
              </div>
            </div>
          </aside>

          <main style={{ minWidth: 0 }}>
            <div className="ad-kpi-grid">
              <div className="ad-kpi">
                <div className="ad-kpi-label">Featured Case Studies</div>
                <div className="ad-kpi-value text-sky">
                  {data.featuredProjects.length}
                </div>
              </div>
              <div className="ad-kpi">
                <div className="ad-kpi-label">Archive Projects</div>
                <div className="ad-kpi-value">
                  {data.archiveProjects.length}
                </div>
              </div>
              <div className="ad-kpi">
                <div className="ad-kpi-label">Experience Roles</div>
                <div className="ad-kpi-value">{data.experience.length}</div>
              </div>
              <div className="ad-kpi">
                <div className="ad-kpi-label">Remaining [Slots]</div>
                <div className="ad-kpi-value text-amber">{remainingSlots}</div>
              </div>
            </div>

            {activeSection === "profile" && (
              <ProfileEditor
                value={data.profile}
                onChange={(profile) => updateData({ ...data, profile })}
              />
            )}
            {activeSection === "pillars" && (
              <PillarsEditor
                items={data.pillars}
                onChange={(pillars) => updateData({ ...data, pillars })}
              />
            )}
            {activeSection === "featuredProjects" && (
              <FeaturedProjectsEditor
                items={data.featuredProjects}
                onChange={(featuredProjects) =>
                  updateData({ ...data, featuredProjects })
                }
              />
            )}
            {activeSection === "archiveProjects" && (
              <ArchiveEditor
                items={data.archiveProjects}
                onChange={(archiveProjects) =>
                  updateData({ ...data, archiveProjects })
                }
              />
            )}
            {activeSection === "leadership" && (
              <LeadershipEditor
                value={data.leadership}
                onChange={(leadership) => updateData({ ...data, leadership })}
              />
            )}
            {activeSection === "experience" && (
              <ExperienceEditor
                items={data.experience}
                onChange={(experience) => updateData({ ...data, experience })}
              />
            )}
            {activeSection === "about" && (
              <AboutEditor
                value={data.about}
                onChange={(about) => updateData({ ...data, about })}
              />
            )}
            {activeSection === "quotes" && (
              <QuotesEditor
                items={data.quotes}
                onChange={(quotes) => updateData({ ...data, quotes })}
              />
            )}
            {activeSection === "contacts" && (
              <ContactsEditor
                items={data.contacts}
                onChange={(contacts) => updateData({ ...data, contacts })}
              />
            )}
          </main>
        </div>
      ) : (
        <main className="ad-shell-full">
          <JsonStudio
            data={data}
            canUndo={backup !== null}
            onApplyImport={handleApplyImport}
            onUndo={handleUndo}
            onNotify={notify}
          />
        </main>
      )}

      {toast && (
        <div className="toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}
    </div>
  );
};
