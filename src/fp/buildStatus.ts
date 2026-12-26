export interface RawWorkflowRun {
  readonly id?: number;
  readonly name?: string;
  readonly event?: string;
  readonly head_branch?: string;
  readonly head_sha?: string;
  readonly status?: string;
  readonly conclusion?: string | null;
  readonly html_url?: string;
  readonly created_at?: string;
  readonly updated_at?: string;
}

export interface WorkflowRunSummary {
  readonly id: number;
  readonly name: string;
  readonly status: string;
  readonly conclusion: string | null;
  readonly url: string;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export type BuildPhase =
  | "waiting"
  | "building"
  | "deploying"
  | "success"
  | "failed";

export interface BuildStatusResult {
  readonly ok: true;
  readonly repo: string;
  readonly branch: string;
  readonly sha: string | null;
  readonly phase: BuildPhase;
  readonly message: string;
  readonly liveUrl: string;
  readonly buildRun: WorkflowRunSummary | null;
  readonly deployRun: WorkflowRunSummary | null;
}

export const isTerminalBuildPhase = (phase: BuildPhase): boolean =>
  phase === "success" || phase === "failed";

export const isPagesDeployRun = (run: RawWorkflowRun): boolean =>
  run.name === "pages build and deployment" ||
  (run.event === "dynamic" && run.head_branch === "gh-pages");

export const deriveGitHubPagesUrl = (repo: string): string => {
  const [owner = "", name = ""] = repo.split("/");
  if (!owner || !name) return "";
  if (name.toLowerCase() === `${owner.toLowerCase()}.github.io`) {
    return `https://${owner.toLowerCase()}.github.io/`;
  }
  return `https://${owner.toLowerCase()}.github.io/${name}/`;
};

const toSummary = (run: RawWorkflowRun): WorkflowRunSummary | null => {
  if (typeof run.id !== "number" || !run.html_url || !run.created_at) {
    return null;
  }
  return {
    id: run.id,
    name: run.name ?? "Workflow",
    status: run.status ?? "queued",
    conclusion: run.conclusion ?? null,
    url: run.html_url,
    createdAt: run.created_at,
    updatedAt: run.updated_at ?? run.created_at,
  };
};

const parseTimeMs = (iso: string | undefined): number => {
  if (!iso) return 0;
  const parsed = Date.parse(iso);
  return Number.isNaN(parsed) ? 0 : parsed;
};

const shaMatches = (candidate: string | undefined, target: string): boolean => {
  if (!candidate) return false;
  return candidate.toLowerCase().startsWith(target.toLowerCase());
};

const isFailureConclusion = (conclusion: string | null): boolean =>
  conclusion !== null && conclusion !== "success" && conclusion !== "neutral" && conclusion !== "skipped";

const CLOCK_SKEW_BUFFER_MS = 5000;

export const resolveBuildStatus = (
  runs: readonly RawWorkflowRun[],
  options: {
    readonly repo: string;
    readonly branch: string;
    readonly sha: string | null;
  },
): BuildStatusResult => {
  const { repo, branch, sha } = options;
  const liveUrl = deriveGitHubPagesUrl(repo);

  const ciRuns = runs.filter(
    (run) => !isPagesDeployRun(run) && (!run.head_branch || run.head_branch === branch),
  );
  const rawBuild = sha
    ? ciRuns.find((run) => shaMatches(run.head_sha, sha))
    : ciRuns[0];
  const buildRun = rawBuild ? toSummary(rawBuild) : null;

  if (!buildRun) {
    return {
      ok: true,
      repo,
      branch,
      sha,
      phase: "waiting",
      message: "Waiting for GitHub Actions to start…",
      liveUrl,
      buildRun: null,
      deployRun: null,
    };
  }

  if (buildRun.status !== "completed") {
    return {
      ok: true,
      repo,
      branch,
      sha,
      phase: "building",
      message:
        buildRun.status === "queued"
          ? "Build queued on GitHub Actions…"
          : "Building, testing & linting…",
      liveUrl,
      buildRun,
      deployRun: null,
    };
  }

  if (isFailureConclusion(buildRun.conclusion)) {
    return {
      ok: true,
      repo,
      branch,
      sha,
      phase: "failed",
      message: `Build ${buildRun.conclusion ?? "failed"} — check logs.`,
      liveUrl,
      buildRun,
      deployRun: null,
    };
  }

  // Stage 2: wait for GitHub's Pages deploy workflow that follows the CI push to gh-pages
  const buildCreatedMs = parseTimeMs(buildRun.createdAt);
  const pagesCandidates = runs
    .filter(
      (run) =>
        isPagesDeployRun(run) &&
        parseTimeMs(run.created_at) >= buildCreatedMs - CLOCK_SKEW_BUFFER_MS,
    )
    .sort((a, b) => parseTimeMs(a.created_at) - parseTimeMs(b.created_at));
  const rawDeploy = pagesCandidates[0];
  const deployRun = rawDeploy ? toSummary(rawDeploy) : null;

  if (!deployRun) {
    return {
      ok: true,
      repo,
      branch,
      sha,
      phase: "deploying",
      message: "Build passed — waiting for GitHub Pages deploy…",
      liveUrl,
      buildRun,
      deployRun: null,
    };
  }

  if (deployRun.status !== "completed") {
    return {
      ok: true,
      repo,
      branch,
      sha,
      phase: "deploying",
      message:
        deployRun.status === "queued"
          ? "Queued for GitHub Pages deploy…"
          : "Deploying to GitHub Pages…",
      liveUrl,
      buildRun,
      deployRun,
    };
  }

  if (isFailureConclusion(deployRun.conclusion)) {
    return {
      ok: true,
      repo,
      branch,
      sha,
      phase: "failed",
      message: `Pages deploy ${deployRun.conclusion ?? "failed"} — check logs.`,
      liveUrl,
      buildRun,
      deployRun,
    };
  }

  return {
    ok: true,
    repo,
    branch,
    sha,
    phase: "success",
    message: "Build done — your site is live!",
    liveUrl,
    buildRun,
    deployRun,
  };
};

export const formatElapsed = (startedAtMs: number, nowMs: number): string => {
  const totalSeconds = Math.max(0, Math.floor((nowMs - startedAtMs) / 1000));
  if (totalSeconds < 60) return `${totalSeconds}s`;
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}m ${seconds}s`;
};
