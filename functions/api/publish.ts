import { validatePortfolioData } from "../../src/fp/portfolioSchema.ts";

/**
 * Cloudflare Pages Function: POST /api/publish
 *
 * Publishes validated portfolio JSON back to GitHub using a server-side
 * fine-grained PAT (`GITHUB_TOKEN`). Meant to run behind Cloudflare Zero Trust
 * Access so only authenticated admins can reach it.
 *
 * Required environment secrets/vars in Cloudflare Pages:
 * - GITHUB_TOKEN        Fine-grained PAT (Contents: RW; Pull requests: RW if pr mode)
 * - GITHUB_REPO         e.g. "bftawfik/myPortfolio"
 *
 * Optional vars:
 * - GITHUB_BRANCH       Default: "master"
 * - PUBLISH_FILE_PATH   Default: "src/data/portfolio.json"
 * - PUBLISH_MODE        "commit" (default) | "pr"
 * - REQUIRE_CF_ACCESS   "true" (default) | "false"
 */

interface PublishEnv {
  readonly GITHUB_TOKEN?: string;
  readonly GITHUB_REPO?: string;
  readonly GITHUB_BRANCH?: string;
  readonly PUBLISH_FILE_PATH?: string;
  readonly PUBLISH_MODE?: string;
  readonly REQUIRE_CF_ACCESS?: string;
}

interface PagesContext {
  readonly request: Request;
  readonly env: PublishEnv;
}

const MAX_BODY_BYTES = 1024 * 1024;
const GITHUB_API_BASE = "https://api.github.com";

const jsonResponse = (body: unknown, status: number): Response =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });

const encodeUtf8Base64 = (input: string): string => {
  const bytes = new TextEncoder().encode(input);
  let binary = "";
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  return btoa(binary);
};

const githubRequest = (
  url: string,
  token: string,
  init: RequestInit = {},
): Promise<Response> =>
  fetch(url, {
    ...init,
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${token}`,
      "User-Agent": "bftawfik-portfolio-admin",
      "X-GitHub-Api-Version": "2022-11-28",
      "Content-Type": "application/json",
      ...(init.headers ?? {}),
    },
  });

export const onRequest = async ({
  request,
  env,
}: PagesContext): Promise<Response> => {
  if (request.method !== "POST") {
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

  const token = env.GITHUB_TOKEN;
  const repo = env.GITHUB_REPO;
  if (!token || !repo || !/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(repo)) {
    return jsonResponse(
      {
        error:
          "Publish endpoint not configured. Set GITHUB_TOKEN and GITHUB_REPO in Cloudflare Pages.",
      },
      503,
    );
  }

  const rawBody = await request.text();
  if (new TextEncoder().encode(rawBody).length > MAX_BODY_BYTES) {
    return jsonResponse({ error: "Payload too large (max 1 MB)." }, 413);
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawBody);
  } catch {
    return jsonResponse({ error: "Invalid JSON syntax." }, 400);
  }

  const validated = validatePortfolioData(parsed, { strict: true });
  if (!validated.ok) {
    return jsonResponse(
      {
        error: `Schema validation failed: ${validated.error[0] ?? "Invalid data"}`,
        details: validated.error,
      },
      422,
    );
  }

  const baseBranch = env.GITHUB_BRANCH || "master";
  const filePath = env.PUBLISH_FILE_PATH || "src/data/portfolio.json";
  const publishMode = env.PUBLISH_MODE === "pr" ? "pr" : "commit";
  const formattedJson = `${JSON.stringify(validated.value, null, 2)}\n`;
  const commitMessage = accessEmail
    ? `chore(content): update portfolio.json via admin (${accessEmail})`
    : "chore(content): update portfolio.json via admin";

  const getFileSha = async (branch: string): Promise<string | null> => {
    const res = await githubRequest(
      `${GITHUB_API_BASE}/repos/${repo}/contents/${filePath}?ref=${encodeURIComponent(branch)}`,
      token,
    );
    if (res.status === 404) return null;
    if (!res.ok) {
      throw new Error(`Failed to read current file metadata (${res.status})`);
    }
    const meta = (await res.json()) as { sha?: string };
    return meta.sha ?? null;
  };

  const commitFile = async (
    branch: string,
    sha: string | null,
  ): Promise<{ commitUrl?: string; commitSha?: string }> => {
    const payload: Record<string, unknown> = {
      message: commitMessage,
      content: encodeUtf8Base64(formattedJson),
      branch,
      ...(sha ? { sha } : {}),
    };
    const res = await githubRequest(
      `${GITHUB_API_BASE}/repos/${repo}/contents/${filePath}`,
      token,
      { method: "PUT", body: JSON.stringify(payload) },
    );
    if (!res.ok) {
      throw new Error(`GitHub commit failed (${res.status})`);
    }
    const data = (await res.json()) as {
      commit?: { html_url?: string; sha?: string };
    };
    return {
      ...(data.commit?.html_url ? { commitUrl: data.commit.html_url } : {}),
      ...(data.commit?.sha ? { commitSha: data.commit.sha } : {}),
    };
  };

  try {
    if (publishMode === "pr") {
      const refRes = await githubRequest(
        `${GITHUB_API_BASE}/repos/${repo}/git/ref/heads/${encodeURIComponent(baseBranch)}`,
        token,
      );
      if (!refRes.ok) {
        return jsonResponse(
          { error: `Failed to read branch "${baseBranch}" (${refRes.status})` },
          502,
        );
      }
      const refData = (await refRes.json()) as { object?: { sha?: string } };
      const baseSha = refData.object?.sha;
      if (!baseSha) {
        return jsonResponse({ error: "Base branch SHA missing." }, 502);
      }

      const stamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
      const prBranch = `content/update-${stamp}`;

      const createRefRes = await githubRequest(
        `${GITHUB_API_BASE}/repos/${repo}/git/refs`,
        token,
        {
          method: "POST",
          body: JSON.stringify({
            ref: `refs/heads/${prBranch}`,
            sha: baseSha,
          }),
        },
      );
      if (!createRefRes.ok) {
        return jsonResponse(
          { error: `Failed to create PR branch (${createRefRes.status})` },
          502,
        );
      }

      const fileSha = await getFileSha(prBranch);
      await commitFile(prBranch, fileSha);

      const prRes = await githubRequest(
        `${GITHUB_API_BASE}/repos/${repo}/pulls`,
        token,
        {
          method: "POST",
          body: JSON.stringify({
            title: "chore(content): update portfolio.json via admin",
            head: prBranch,
            base: baseBranch,
            body: "Content update published from the online portfolio admin dashboard.",
          }),
        },
      );
      if (!prRes.ok) {
        return jsonResponse(
          { error: `Failed to open Pull Request (${prRes.status})` },
          502,
        );
      }
      const prData = (await prRes.json()) as {
        html_url?: string;
        number?: number;
      };
      return jsonResponse(
        {
          ok: true,
          mode: "pr",
          branch: prBranch,
          prNumber: prData.number,
          url: prData.html_url,
        },
        200,
      );
    }

    const currentSha = await getFileSha(baseBranch);
    const result = await commitFile(baseBranch, currentSha);
    return jsonResponse(
      {
        ok: true,
        mode: "commit",
        repo,
        branch: baseBranch,
        ...(result.commitSha ? { commitSha: result.commitSha } : {}),
        ...(result.commitUrl ? { url: result.commitUrl } : {}),
      },
      200,
    );
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unexpected publish failure";
    return jsonResponse({ error: message }, 502);
  }
};
