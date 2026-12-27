import {
  resolveBuildStatus,
  type RawWorkflowRun,
} from "../../src/fp/buildStatus.ts";

/**
 * Cloudflare Pages Function: GET /api/build-status?sha=<commitSha>
 *
 * Returns the live two-stage status for a published commit:
 * 1) GitHub Actions CI build & gh-pages push
 * 2) GitHub Pages "pages build and deployment" workflow
 *
 * Reuses the existing Cloudflare Pages environment variables:
 * - GITHUB_REPO         Required, e.g. "bftawfik/myPortfolio"
 * - GITHUB_TOKEN        Optional for public repos (used first; falls back to
 *                       unauthenticated read if the fine-grained PAT lacks Actions: Read)
 * - GITHUB_BRANCH       Default: "master"
 * - REQUIRE_CF_ACCESS   "true" (default) | "false"
 */

interface StatusEnv {
  readonly GITHUB_TOKEN?: string;
  readonly GITHUB_REPO?: string;
  readonly GITHUB_BRANCH?: string;
  readonly REQUIRE_CF_ACCESS?: string;
}

interface PagesContext {
  readonly request: Request;
  readonly env: StatusEnv;
}

const GITHUB_API_BASE = "https://api.github.com";

const jsonResponse = (body: unknown, status: number): Response =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
    },
  });

const fetchWorkflowRuns = (url: string, token?: string): Promise<Response> =>
  fetch(url, {
    headers: {
      Accept: "application/vnd.github+json",
      "User-Agent": "bftawfik-portfolio-admin",
      "X-GitHub-Api-Version": "2022-11-28",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });

export const onRequest = async ({
  request,
  env,
}: PagesContext): Promise<Response> => {
  if (request.method !== "GET") {
    return jsonResponse({ error: "Method not allowed" }, 405);
  }

  const requireAccess = env.REQUIRE_CF_ACCESS !== "false";
  const accessEmail = request.headers.get("Cf-Access-Authenticated-User-Email");
  if (requireAccess && !accessEmail) {
    return jsonResponse(
      { error: "Unauthorized: Cloudflare Access authentication required." },
      401,
    );
  }

  const repo = env.GITHUB_REPO;
  if (!repo || !/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(repo)) {
    return jsonResponse(
      { error: "Build status not configured. Set GITHUB_REPO in Cloudflare Pages." },
      503,
    );
  }

  const url = new URL(request.url);
  const rawSha = url.searchParams.get("sha")?.trim() ?? "";
  if (rawSha && !/^[0-9a-f]{7,40}$/i.test(rawSha)) {
    return jsonResponse({ error: "Invalid commit SHA parameter." }, 400);
  }

  const branch = env.GITHUB_BRANCH || "master";
  const runsUrl = `${GITHUB_API_BASE}/repos/${repo}/actions/runs?per_page=15`;

  try {
    let res = await fetchWorkflowRuns(runsUrl, env.GITHUB_TOKEN);
    // Fine-grained PATs created with only Contents: RW return 403 on /actions/runs;
    // retry without Authorization so public repos still report status seamlessly.
    if (res.status === 403 && env.GITHUB_TOKEN) {
      res = await fetchWorkflowRuns(runsUrl);
    }

    if (!res.ok) {
      return jsonResponse(
        { error: `Failed to read GitHub Actions status (${res.status}).` },
        502,
      );
    }

    const payload = (await res.json()) as {
      workflow_runs?: readonly RawWorkflowRun[];
    };
    const runs = Array.isArray(payload.workflow_runs)
      ? payload.workflow_runs
      : [];
    const status = resolveBuildStatus(runs, {
      repo,
      branch,
      sha: rawSha || null,
    });
    return jsonResponse(status, 200);
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Unexpected build status failure";
    return jsonResponse({ error: message }, 502);
  }
};
