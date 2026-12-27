import { formatElapsed, isTerminalBuildPhase, type BuildPhase } from "../../fp/buildStatus";

export interface TrackedBuild {
  readonly sha: string;
  readonly url: string | null;
  readonly startedAt: number;
  readonly phase: BuildPhase;
  readonly message: string;
  readonly liveUrl: string;
  readonly runUrl: string | null;
  readonly completedAt: number | null;
}

interface BuildStatusBarProps {
  readonly build: TrackedBuild;
  readonly nowMs: number;
  readonly checking: boolean;
  readonly onRefresh: () => void;
  readonly onDismiss: () => void;
}

const PHASE_LABEL: Record<BuildPhase, string> = {
  waiting: "Queued",
  building: "Step 1/2 · Building",
  deploying: "Step 2/2 · Deploying",
  success: "Live",
  failed: "Failed",
};

export const BuildStatusBar = ({
  build,
  nowMs,
  checking,
  onRefresh,
  onDismiss,
}: BuildStatusBarProps) => {
  const terminal = isTerminalBuildPhase(build.phase);
  const elapsed = formatElapsed(build.startedAt, build.completedAt ?? nowMs);

  return (
    <div
      className={`ad-build-bar is-${build.phase}`}
      role="status"
      aria-live="polite"
    >
      <div className="ad-build-bar-inner">
        <div className="ad-build-bar-main">
          <span className="ad-build-dot" aria-hidden="true" />
          <span className="ad-build-badge">{PHASE_LABEL[build.phase]}</span>
          <span className="ad-build-message">{build.message}</span>
          <span className="ad-build-elapsed ad-mono">{elapsed}</span>
        </div>

        <div className="ad-build-actions">
          {build.liveUrl && build.phase === "success" && (
            <a
              href={build.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-sm btn-primary"
            >
              Open live site ↗
            </a>
          )}
          {build.runUrl && (
            <a
              href={build.runUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="ad-build-link"
            >
              Logs ↗
            </a>
          )}
          {build.url && (
            <a
              href={build.url}
              target="_blank"
              rel="noopener noreferrer"
              className="ad-build-link"
            >
              Commit ↗
            </a>
          )}
          {!terminal && (
            <button
              type="button"
              className="btn btn-sm btn-secondary"
              disabled={checking}
              onClick={onRefresh}
            >
              {checking ? "Checking…" : "Check"}
            </button>
          )}
          <button
            type="button"
            className="ad-build-dismiss"
            aria-label="Dismiss build status"
            onClick={onDismiss}
          >
            ×
          </button>
        </div>
      </div>
    </div>
  );
};
