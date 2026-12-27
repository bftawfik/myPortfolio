import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router";
import { ThemeSwitch } from "../components/ThemeSwitch";
import { PORTFOLIO_DATA } from "../data/portfolio";
import {
  deriveGitHubPagesUrl,
  isTerminalBuildPhase,
  type BuildStatusResult,
} from "../fp/buildStatus";
import { getOrElse, tryCatchOption } from "../fp/option";
import type { ThemeMode } from "../fp/portfolioDomain";
import {
  PORTFOLIO_SECTIONS,
  countEditableSlots,
  validatePortfolioData,
  type PortfolioData,
  type PortfolioSectionKey,
} from "../fp/portfolioSchema";
import "./admin.css";
import {
  BuildStatusBar,
  type TrackedBuild,
} from "./components/BuildStatusBar";
import { JsonStudio } from "./components/JsonStudio";
import { AboutEditor } from "./editors/AboutEditor";
import { ArchiveEditor } from "./editors/ArchiveEditor";
import { ContactsEditor } from "./editors/ContactsEditor";
import { ExperienceEditor } from "./editors/ExperienceEditor";
import { FeaturedProjectsEditor } from "./editors/FeaturedProjectsEditor";
import { HeaderFooterEditor } from "./editors/HeaderFooterEditor";
import { LeadershipEditor } from "./editors/LeadershipEditor";
import { PillarsEditor } from "./editors/PillarsEditor";
import { ProfileEditor } from "./editors/ProfileEditor";
import { QuotesEditor } from "./editors/QuotesEditor";

interface AdminPageProps {
  readonly theme: ThemeMode;
  readonly onThemeChange: (theme: ThemeMode) => void;
}

type AdminMode = "visual" | "json";
type AdminSectionKey = PortfolioSectionKey | "headerFooter";

const DRAFT_STORAGE_KEY = "bftawfik-admin-draft";
const BUILD_STORAGE_KEY = "bftawfik-admin-last-build";
const BUILD_POLL_INTERVAL_MS = 5000;
const BUILD_POLL_TIMEOUT_MS = 5 * 60 * 1000;
const IS_DEV = import.meta.env.DEV;
const SAVE_ENDPOINT = IS_DEV ? "/__admin/save" : "/api/publish";
const STATUS_ENDPOINT = "/api/build-status";
const DEFAULT_PUBLIC_SITE_URL =
  import.meta.env.VITE_PUBLIC_SITE_URL || "https://bftawfik.github.io/";

const readInitialData = (): { readonly data: PortfolioData; readonly hasDraft: boolean } => {
  const stored = getOrElse(
    tryCatchOption(() => {
      const raw = window.localStorage.getItem(DRAFT_STORAGE_KEY);
      if (!raw) return null;
      const parsed: unknown = JSON.parse(raw);
      const checked = validatePortfolioData(parsed, { strict: true });
      return checked.ok ? checked.value : null;
    }),
    null,
  );
  return stored ? { data: stored, hasDraft: true } : { data: PORTFOLIO_DATA, hasDraft: false };
};

const readInitialBuild = (): TrackedBuild | null => {
  if (IS_DEV) return null;
  return getOrElse(
    tryCatchOption(() => {
      const raw = window.localStorage.getItem(BUILD_STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as Partial<TrackedBuild>;
      if (
        typeof parsed.sha !== "string" ||
        typeof parsed.startedAt !== "number" ||
        typeof parsed.phase !== "string"
      ) {
        return null;
      }
      return parsed as TrackedBuild;
    }),
    null,
  );
};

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
  const [initial] = useState(readInitialData);
  const [data, setData] = useState<PortfolioData>(initial.data);
  const [backup, setBackup] = useState<PortfolioData | null>(null);
  const [mode, setMode] = useState<AdminMode>("visual");
  const [activeSection, setActiveSection] =
    useState<AdminSectionKey>("profile");
  const [dirtyCount, setDirtyCount] = useState(initial.hasDraft ? 1 : 0);
  const [saving, setSaving] = useState(false);
  const [lastPublishUrl, setLastPublishUrl] = useState<string | null>(null);
  const [trackedBuild, setTrackedBuild] = useState<TrackedBuild | null>(
    readInitialBuild,
  );
  const [detectedLiveUrl, setDetectedLiveUrl] = useState<string | null>(null);
  const [checkingBuild, setCheckingBuild] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const originalTitleRef = useRef<string>(document.title);
  const pollEpochRef = useRef(0);

  const publicSiteUrl =
    import.meta.env.VITE_PUBLIC_SITE_URL ||
    trackedBuild?.liveUrl ||
    detectedLiveUrl ||
    DEFAULT_PUBLIC_SITE_URL;

  useEffect(() => {
    if (IS_DEV || import.meta.env.VITE_PUBLIC_SITE_URL || trackedBuild?.liveUrl) {
      return;
    }
    let cancelled = false;
    void fetch(STATUS_ENDPOINT, { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((payload: Partial<BuildStatusResult> | null) => {
        if (!cancelled && payload?.liveUrl) {
          setDetectedLiveUrl(payload.liveUrl);
        }
      })
      .catch(() => {
        // Fallback DEFAULT_PUBLIC_SITE_URL remains active.
      });
    return () => {
      cancelled = true;
    };
  }, [trackedBuild?.liveUrl]);

  const notify = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 3200);
  }, []);

  useEffect(() => {
    const baseTitle = originalTitleRef.current;
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
      document.title = baseTitle;
    };
  }, []);

  const persistBuild = useCallback((next: TrackedBuild | null) => {
    setTrackedBuild(next);
    tryCatchOption(() => {
      if (next) {
        window.localStorage.setItem(BUILD_STORAGE_KEY, JSON.stringify(next));
      } else {
        window.localStorage.removeItem(BUILD_STORAGE_KEY);
      }
    });
  }, []);

  const checkBuildStatus = useCallback(
    async (target: TrackedBuild, epoch: number) => {
      setCheckingBuild(true);
      try {
        const res = await fetch(
          `${STATUS_ENDPOINT}?sha=${encodeURIComponent(target.sha)}`,
          { cache: "no-store" },
        );
        if (epoch !== pollEpochRef.current || !res.ok) return;
        const payload = (await res.json()) as Partial<BuildStatusResult>;
        if (!payload.ok || !payload.phase || !payload.message) return;

        const completedAt = isTerminalBuildPhase(payload.phase)
          ? Date.now()
          : null;
        const runUrl =
          payload.deployRun?.url ?? payload.buildRun?.url ?? target.runUrl;
        const next: TrackedBuild = {
          sha: target.sha,
          url: target.url,
          startedAt: target.startedAt,
          phase: payload.phase,
          message: payload.message,
          liveUrl: payload.liveUrl || target.liveUrl,
          runUrl,
          completedAt,
        };
        persistBuild(next);

        if (payload.phase === "success" && target.phase !== "success") {
          document.title = "✓ Live — Portfolio Admin";
          notify("Build done — your site is live!");
        } else if (payload.phase === "failed" && target.phase !== "failed") {
          document.title = "✕ Failed — Portfolio Admin";
          notify(payload.message);
        } else if (!isTerminalBuildPhase(payload.phase)) {
          document.title = "Building… — Portfolio Admin";
        }
      } catch {
        // Keep current status; next poll or manual Check retries cleanly.
      } finally {
        if (epoch === pollEpochRef.current) {
          setCheckingBuild(false);
        }
      }
    },
    [notify, persistBuild],
  );

  const trackedBuildRef = useRef<TrackedBuild | null>(trackedBuild);
  useEffect(() => {
    trackedBuildRef.current = trackedBuild;
  }, [trackedBuild]);

  const trackedSha = trackedBuild?.sha ?? null;
  const trackedStartedAt = trackedBuild?.startedAt ?? 0;
  const isPollingActive =
    !IS_DEV &&
    trackedBuild !== null &&
    !isTerminalBuildPhase(trackedBuild.phase);

  useEffect(() => {
    if (!isPollingActive || !trackedSha) {
      return;
    }

    const epoch = pollEpochRef.current + 1;
    pollEpochRef.current = epoch;

    const tickTimer = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);

    const immediateTimer = window.setTimeout(() => {
      if (trackedBuildRef.current) {
        void checkBuildStatus(trackedBuildRef.current, epoch);
      }
    }, 0);

    const pollTimer = window.setInterval(() => {
      if (Date.now() - trackedStartedAt > BUILD_POLL_TIMEOUT_MS) {
        window.clearInterval(pollTimer);
        return;
      }
      if (trackedBuildRef.current) {
        void checkBuildStatus(trackedBuildRef.current, epoch);
      }
    }, BUILD_POLL_INTERVAL_MS);

    return () => {
      window.clearInterval(tickTimer);
      window.clearTimeout(immediateTimer);
      window.clearInterval(pollTimer);
    };
  }, [isPollingActive, trackedSha, trackedStartedAt, checkBuildStatus]);

  const handleManualStatusCheck = () => {
    if (!trackedBuild) return;
    const epoch = pollEpochRef.current + 1;
    pollEpochRef.current = epoch;
    void checkBuildStatus(trackedBuild, epoch);
  };

  const handleDismissBuild = () => {
    pollEpochRef.current += 1;
    document.title = originalTitleRef.current;
    persistBuild(null);
  };

  const updateData = useCallback((next: PortfolioData) => {
    setData(next);
    setDirtyCount((count) => count + 1);
  }, []);

  const remainingSlots = useMemo(() => countEditableSlots(data), [data]);

  const handleSaveDraft = () => {
    tryCatchOption(() => {
      window.localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(data));
    });
    notify("Draft saved to browser localStorage");
  };

  const handlePublishOrSave = async () => {
    const validated = validatePortfolioData(data, { strict: true });
    if (!validated.ok) {
      notify(`Validation failed: ${validated.error[0] ?? "Invalid schema"}`);
      return;
    }

    setSaving(true);
    setLastPublishUrl(null);
    try {
      const response = await fetch(SAVE_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated.value, null, 2),
      });
      const contentType = response.headers.get("content-type") ?? "";
      const body = contentType.includes("application/json")
        ? ((await response.json().catch(() => ({}))) as {
            error?: string;
            url?: string;
            mode?: string;
            commitSha?: string;
            repo?: string;
          })
        : {};

      if (!response.ok) {
        if (response.status === 404 || response.status === 405) {
          handleSaveDraft();
          notify(
            "No publish API on this host — saved draft locally. Use JSON Export to download.",
          );
          return;
        }
        notify(body.error ?? `Publish failed (${response.status})`);
        return;
      }

      tryCatchOption(() => {
        window.localStorage.removeItem(DRAFT_STORAGE_KEY);
      });
      setDirtyCount(0);
      if (body.url) setLastPublishUrl(body.url);

      if (!IS_DEV && body.mode !== "pr" && body.commitSha) {
        const startedAt = Date.now();
        setNowMs(startedAt);
        document.title = "Building… — Portfolio Admin";
        persistBuild({
          sha: body.commitSha,
          url: body.url ?? null,
          startedAt,
          phase: "waiting",
          message: "Waiting for GitHub Actions to start…",
          liveUrl: body.repo ? deriveGitHubPagesUrl(body.repo) : "",
          runUrl: null,
          completedAt: null,
        });
      }

      notify(
        IS_DEV
          ? "Saved directly to src/data/portfolio.json"
          : body.mode === "pr"
            ? "Opened Pull Request on GitHub!"
            : "Published — tracking build status below!",
      );
    } catch {
      handleSaveDraft();
      notify(
        "Publish endpoint unavailable — saved draft locally. Use JSON Export.",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    setBackup(data);
    setData(PORTFOLIO_DATA);
    tryCatchOption(() => {
      window.localStorage.removeItem(DRAFT_STORAGE_KEY);
    });
    setDirtyCount(0);
    setLastPublishUrl(null);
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
            {IS_DEV ? (
              <Link to="/" className="logo-link" aria-label="Back to portfolio">
                <img
                  src={data.profile.logoPath}
                  alt={`${data.profile.brand} logo`}
                  className="logo-img"
                  style={{ height: "28px" }}
                />
              </Link>
            ) : (
              <a
                href={publicSiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="logo-link"
                aria-label="Open live portfolio"
              >
                <img
                  src={data.profile.logoPath}
                  alt={`${data.profile.brand} logo`}
                  className="logo-img"
                  style={{ height: "28px" }}
                />
              </a>
            )}
            <span className="ad-brand-tag">
              {IS_DEV ? "Dev Admin" : "Online Admin"}
            </span>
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
            {!IS_DEV && (
              <button
                id="admin-draft-btn"
                type="button"
                className="btn btn-sm btn-secondary"
                onClick={handleSaveDraft}
              >
                Save Draft
              </button>
            )}
            <button
              id="admin-save-btn"
              type="button"
              className="btn btn-sm btn-primary"
              disabled={saving}
              onClick={handlePublishOrSave}
            >
              {saving
                ? IS_DEV
                  ? "Saving…"
                  : "Publishing…"
                : IS_DEV
                  ? "Save to portfolio.json"
                  : "Publish to GitHub"}
            </button>
            <ThemeSwitch theme={theme} onChange={onThemeChange} />
          </div>
        </div>
      </header>

      <div className="ad-notice">
        <div className="ad-notice-inner">
          <span>
            {IS_DEV ? (
              <>
                Local dev mode — saving writes straight to{" "}
                <span className="ad-mono">src/data/portfolio.json</span>.
              </>
            ) : (
              <>
                Online mode —{" "}
                <strong>Publish to GitHub</strong> calls{" "}
                <span className="ad-mono">POST /api/publish</span> (Cloudflare
                Pages Function behind Access), or use{" "}
                <strong>Save Draft</strong> &amp;{" "}
                <strong>JSON Import / Export</strong>.
              </>
            )}
            {lastPublishUrl && (
              <>
                {" "}
                ·{" "}
                <a
                  href={lastPublishUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sky"
                  style={{ textDecoration: "underline" }}
                >
                  View on GitHub ↗
                </a>
              </>
            )}
          </span>
          {IS_DEV ? (
            <Link to="/" className="link-action" style={{ fontSize: "12px" }}>
              ← View live site
            </Link>
          ) : (
            <a
              href={publicSiteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="link-action"
              style={{ fontSize: "12px" }}
            >
              View live site ↗
            </a>
          )}
        </div>
      </div>

      {!IS_DEV && trackedBuild && (
        <BuildStatusBar
          build={trackedBuild}
          nowMs={nowMs}
          checking={checkingBuild}
          onRefresh={handleManualStatusCheck}
          onDismiss={handleDismissBuild}
        />
      )}

      {mode === "visual" ? (
        <div className="ad-shell">
          <aside className="ad-sidebar" aria-label="Content sections">
            <div className="ad-sidebar-label">Site Content</div>
            {PORTFOLIO_SECTIONS.map((section) => (
              <Fragment key={section.key}>
                <button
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
                {section.key === "profile" && (
                  <button
                    id="admin-nav-headerFooter"
                    type="button"
                    className="ad-nav-item"
                    aria-current={
                      activeSection === "headerFooter" ? "page" : undefined
                    }
                    onClick={() => setActiveSection("headerFooter")}
                  >
                    <span>Header &amp; Footer</span>
                    <span className="ad-nav-count">2</span>
                  </button>
                )}
              </Fragment>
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
            {activeSection === "headerFooter" && (
              <HeaderFooterEditor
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

      <footer className="ad-footer">
        <div className="ad-footer-inner">
          <div className="ad-footer-left">
            <img
              src={data.profile.logoPath}
              alt={data.profile.brand}
              style={{ height: "20px", borderRadius: "3px" }}
            />
            <span>
              &copy; {data.profile.copyrightYear} {data.profile.fullName}
            </span>
            <span className="ad-brand-tag">
              {IS_DEV ? "Dev Admin" : "Online Admin"}
            </span>
          </div>
          <div className="ad-footer-right">
            <span className="ad-mono">{data.profile.siteLabel}</span>
            <span>·</span>
            {IS_DEV ? (
              <Link to="/" className="link-action" style={{ fontSize: "12px" }}>
                ← View live site
              </Link>
            ) : (
              <a
                href={publicSiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="link-action"
                style={{ fontSize: "12px" }}
              >
                View live site ↗
              </a>
            )}
          </div>
        </div>
      </footer>

      {toast && (
        <div className="toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}
    </div>
  );
};
