import { describe, expect, it } from "vitest";
import {
  deriveGitHubPagesUrl,
  formatElapsed,
  resolveBuildStatus,
  type RawWorkflowRun,
} from "../buildStatus";

const baseOpts = {
  repo: "bftawfik/myPortfolio-v2-test",
  branch: "master",
  sha: "026e4dc1234567890abcdef1234567890abcdef1",
};

const makeCiRun = (overrides: Partial<RawWorkflowRun> = {}): RawWorkflowRun => ({
  id: 100,
  name: "Build, Test & GitHub Pages Deploy",
  event: "push",
  head_branch: "master",
  head_sha: baseOpts.sha,
  status: "completed",
  conclusion: "success",
  html_url: "https://github.com/bftawfik/myPortfolio-v2-test/actions/runs/100",
  created_at: "2026-12-26T20:58:27Z",
  updated_at: "2026-12-26T20:59:00Z",
  ...overrides,
});

const makePagesRun = (
  overrides: Partial<RawWorkflowRun> = {},
): RawWorkflowRun => ({
  id: 200,
  name: "pages build and deployment",
  event: "dynamic",
  head_branch: "gh-pages",
  head_sha: "d7882a6d26659acf8cf6bb4e309a3d3a4c832064",
  status: "completed",
  conclusion: "success",
  html_url: "https://github.com/bftawfik/myPortfolio-v2-test/actions/runs/200",
  created_at: "2026-12-26T20:58:59Z",
  updated_at: "2026-12-26T20:59:41Z",
  ...overrides,
});

describe("deriveGitHubPagesUrl", () => {
  it("builds project site URL", () => {
    expect(deriveGitHubPagesUrl("bftawfik/myPortfolio-v2-test")).toBe(
      "https://bftawfik.github.io/myPortfolio-v2-test/",
    );
  });

  it("builds root user site URL for <owner>.github.io", () => {
    expect(deriveGitHubPagesUrl("bftawfik/bftawfik.github.io")).toBe(
      "https://bftawfik.github.io/",
    );
  });
});

describe("formatElapsed", () => {
  it("formats seconds and minutes cleanly", () => {
    expect(formatElapsed(1000, 26_400)).toBe("25s");
    expect(formatElapsed(0, 74_000)).toBe("1m 14s");
    expect(formatElapsed(5000, 1000)).toBe("0s");
  });
});

describe("resolveBuildStatus", () => {
  it("returns waiting when commit run has not appeared yet", () => {
    const result = resolveBuildStatus(
      [makeCiRun({ head_sha: "other00000000000000000000000000000000000" })],
      baseOpts,
    );
    expect(result.phase).toBe("waiting");
    expect(result.buildRun).toBeNull();
    expect(result.deployRun).toBeNull();
  });

  it("returns building while CI run is queued or in progress", () => {
    const queued = resolveBuildStatus([makeCiRun({ status: "queued", conclusion: null })], baseOpts);
    expect(queued.phase).toBe("building");
    expect(queued.message).toContain("queued");

    const running = resolveBuildStatus(
      [makeCiRun({ status: "in_progress", conclusion: null })],
      baseOpts,
    );
    expect(running.phase).toBe("building");
    expect(running.message).toContain("Building");
  });

  it("returns failed immediately when CI build fails", () => {
    const result = resolveBuildStatus(
      [makeCiRun({ status: "completed", conclusion: "failure" })],
      baseOpts,
    );
    expect(result.phase).toBe("failed");
    expect(result.message).toContain("failure");
  });

  it("returns deploying after CI succeeds while waiting for Pages deploy", () => {
    // Only an older pages run exists before this CI run started
    const olderPages = makePagesRun({
      id: 150,
      created_at: "2026-12-26T20:57:10Z",
    });
    const result = resolveBuildStatus([olderPages, makeCiRun()], baseOpts);
    expect(result.phase).toBe("deploying");
    expect(result.deployRun).toBeNull();
  });

  it("returns deploying while Pages deploy is in progress", () => {
    const result = resolveBuildStatus(
      [makePagesRun({ status: "in_progress", conclusion: null }), makeCiRun()],
      baseOpts,
    );
    expect(result.phase).toBe("deploying");
    expect(result.deployRun?.id).toBe(200);
  });

  it("returns success only after both CI build and Pages deploy succeed", () => {
    const result = resolveBuildStatus([makePagesRun(), makeCiRun()], baseOpts);
    expect(result.phase).toBe("success");
    expect(result.message).toBe("Build done — your site is live!");
    expect(result.liveUrl).toBe(
      "https://bftawfik.github.io/myPortfolio-v2-test/",
    );
  });

  it("returns failed when Pages deploy fails", () => {
    const result = resolveBuildStatus(
      [makePagesRun({ conclusion: "cancelled" }), makeCiRun()],
      baseOpts,
    );
    expect(result.phase).toBe("failed");
    expect(result.message).toContain("Pages deploy");
  });
});
