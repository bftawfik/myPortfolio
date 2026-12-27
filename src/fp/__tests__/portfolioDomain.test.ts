import { describe, expect, it } from "vitest";
import { FEATURED_PROJECTS, QUOTES } from "../../data/portfolio";
import { joinClasses, moduloWrap, pipe, take } from "../composition";
import {
  flatMapOption,
  fromNullable,
  getOrElse,
  mapOption,
  none,
  some,
  tryCatchOption,
} from "../option";
import {
  countByFilter,
  filterProjects,
  findProjectById,
  getCaseStudyTabContent,
  getFeaturedPreview,
  getProjectAccent,
  getQuoteAt,
  initialModalState,
  modalReducer,
  nextQuoteIndex,
  parseEditableSegments,
  parseProjectFilter,
  parseThemeMode,
  sortByOrderDesc,
  toggleThemeMode,
} from "../portfolioDomain";

describe("composition helpers", () => {
  it("pipes values left-to-right", () => {
    const result = pipe(
      3,
      (n) => n + 2,
      (n) => n * 4,
      (n) => `val:${n}`,
    );
    expect(result).toBe("val:20");
  });

  it("joins truthy class names only", () => {
    expect(joinClasses("a", false, null, undefined, "b", "")).toBe("a b");
  });

  it("wraps indices safely with moduloWrap", () => {
    expect(moduloWrap(0, 5)).toBe(0);
    expect(moduloWrap(5, 5)).toBe(0);
    expect(moduloWrap(-1, 5)).toBe(4);
    expect(moduloWrap(2, 0)).toBe(0);
  });

  it("takes a bounded immutable prefix", () => {
    const input = [1, 2, 3, 4];
    expect(take<number>(2)(input)).toEqual([1, 2]);
    expect(take<number>(-1)(input)).toEqual([]);
    expect(input).toEqual([1, 2, 3, 4]);
  });
});

describe("option helpers", () => {
  it("maps and unwraps present values", () => {
    const opt = fromNullable("hello");
    expect(getOrElse(mapOption(opt, (s) => s.toUpperCase()), "fallback")).toBe(
      "HELLO",
    );
  });

  it("returns fallback for nullish or thrown values", () => {
    expect(getOrElse(fromNullable<string>(null), "fallback")).toBe("fallback");
    expect(getOrElse(mapOption(none<number>(), (x) => x + 1), 99)).toBe(99);
    expect(
      tryCatchOption(() => {
        throw new Error("boom");
      }),
    ).toEqual(none());
    expect(
      flatMapOption(some(2), (n) => (n > 0 ? some(n * 10) : none())),
    ).toEqual(some(20));
  });
});

describe("portfolioDomain pure functions", () => {
  it("parses and toggles theme modes safely", () => {
    expect(parseThemeMode("light")).toBe("light");
    expect(parseThemeMode("dark")).toBe("dark");
    expect(parseThemeMode("invalid")).toBe("dark");
    expect(parseThemeMode(null)).toBe("dark");
    expect(toggleThemeMode("dark")).toBe("light");
    expect(toggleThemeMode("light")).toBe("dark");
  });

  it("parses project filters with fallback to all", () => {
    expect(parseProjectFilter("PRODUCTION")).toBe("production");
    expect(parseProjectFilter("typescript")).toBe("typescript");
    expect(parseProjectFilter("games")).toBe("games");
    expect(parseProjectFilter("unknown")).toBe("all");
    expect(parseProjectFilter(undefined)).toBe("all");
  });

  it("filters and sorts projects without mutating input", () => {
    const originalIds = FEATURED_PROJECTS.map((p) => p.id);
    const games = filterProjects(FEATURED_PROJECTS, "games");

    expect(games.length).toBeGreaterThan(0);
    expect(games.every((p) => p.categories.includes("games"))).toBe(true);
    expect(FEATURED_PROJECTS.map((p) => p.id)).toEqual(originalIds);

    const sorted = sortByOrderDesc([
      { id: "a", order: 1 },
      { id: "b", order: 10 },
      { id: "c", order: 5 },
    ]);
    expect(sorted.map((x) => x.id)).toEqual(["b", "c", "a"]);
  });

  it("returns bounded preview and accurate filter counts", () => {
    expect(getFeaturedPreview(FEATURED_PROJECTS, 3)).toHaveLength(3);
    expect(countByFilter(FEATURED_PROJECTS, "all")).toBe(
      FEATURED_PROJECTS.length,
    );
    expect(countByFilter(FEATURED_PROJECTS, "production")).toBe(4);
  });

  it("resolves theme-specific accents and case study tab content", () => {
    const estatebook = findProjectById(FEATURED_PROJECTS, "estatebook");
    expect(estatebook).not.toBeNull();
    if (!estatebook) return;

    expect(getProjectAccent(estatebook, "dark")).toBe("#38bdf8");
    expect(getProjectAccent(estatebook, "light")).toBe("#0369a1");
    expect(getCaseStudyTabContent(estatebook, "overview")).toBe(
      estatebook.summary,
    );
    expect(getCaseStudyTabContent(estatebook, "architecture")).toBe(
      estatebook.architecture,
    );
    expect(getCaseStudyTabContent(estatebook, "leadership")).toBe(
      estatebook.leadership,
    );
  });

  it("cycles quote indices cleanly", () => {
    expect(nextQuoteIndex(0, QUOTES.length)).toBe(1);
    expect(nextQuoteIndex(QUOTES.length - 1, QUOTES.length)).toBe(0);
    expect(getQuoteAt(QUOTES, QUOTES.length)?.id).toBe(QUOTES[0]?.id);
    expect(getQuoteAt([], 0)).toBeNull();
  });

  it("parses bracketed editable slots into typed segments", () => {
    expect(parseEditableSegments("Managing [X+] across [N repos].")).toEqual([
      { kind: "text", value: "Managing " },
      { kind: "slot", value: "[X+]" },
      { kind: "text", value: " across " },
      { kind: "slot", value: "[N repos]" },
      { kind: "text", value: "." },
    ]);
    expect(parseEditableSegments("Plain text")).toEqual([
      { kind: "text", value: "Plain text" },
    ]);
  });

  it("handles modal state transitions purely via modalReducer", () => {
    expect(
      modalReducer(initialModalState, { type: "select_tab", tab: "leadership" }),
    ).toEqual(initialModalState);

    const opened = modalReducer(initialModalState, {
      type: "open",
      projectId: "estatebook",
    });
    expect(opened).toEqual({ projectId: "estatebook", activeTab: "overview" });

    const switched = modalReducer(opened, {
      type: "select_tab",
      tab: "architecture",
    });
    expect(switched).toEqual({
      projectId: "estatebook",
      activeTab: "architecture",
    });

    expect(modalReducer(switched, { type: "close" })).toEqual(initialModalState);
  });
});
