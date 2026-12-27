import { describe, expect, it } from "vitest";
import rawPortfolio from "../../data/portfolio.json";
import {
  appendItem,
  buildExportPayload,
  countEditableSlots,
  mergeById,
  mergePortfolioSections,
  moveItem,
  removeAt,
  replaceAt,
  serializeExport,
  stripEmptyFields,
  validatePartialPortfolio,
  validatePortfolioData,
  type PortfolioData,
} from "../portfolioSchema";

const validData = rawPortfolio as unknown as PortfolioData;

describe("portfolioSchema validation", () => {
  it("validates the repository src/data/portfolio.json strictly", () => {
    const result = validatePortfolioData(rawPortfolio, { strict: true });
    expect(result.ok).toBe(true);
  });

  it("rejects non-object roots and missing required sections", () => {
    expect(validatePortfolioData(null).ok).toBe(false);
    expect(validatePortfolioData([]).ok).toBe(false);

    const missing = validatePortfolioData({ profile: rawPortfolio.profile });
    expect(missing.ok).toBe(false);
    if (!missing.ok) {
      expect(missing.error.some((msg) => msg.includes("featuredProjects"))).toBe(
        true,
      );
    }
  });

  it("validates partial imports and catches mismatched section shapes", () => {
    const okPartial = validatePartialPortfolio({
      quotes: [{ id: "q1", body: "Hi", owner: "" }],
    });
    expect(okPartial.ok).toBe(true);
    if (okPartial.ok) {
      expect(okPartial.value.detectedSections).toEqual(["quotes"]);
    }

    expect(validatePartialPortfolio({ unknown: 1 }).ok).toBe(false);
    expect(validatePartialPortfolio({ quotes: "bad" }, true).ok).toBe(false);
    expect(validatePartialPortfolio({ profile: [] }, true).ok).toBe(false);
  });
});

describe("export and import transforms", () => {
  it("strips empty strings, null, and undefined recursively", () => {
    expect(
      stripEmptyFields({ a: "ok", b: "", c: null, d: undefined, nested: { x: "", y: 1 } }),
    ).toEqual({ a: "ok", nested: { y: 1 } });
  });

  it("builds selective export payloads with optional _meta and indentation", () => {
    const payload = buildExportPayload(validData, {
      sections: ["quotes"],
      indent: 2,
      includeMeta: true,
      stripEmpty: true,
      exportedAt: "2026-12-26T00:00:00.000Z",
    });

    expect(Object.keys(payload)).toEqual(["_meta", "quotes"]);
    expect(payload._meta).toEqual({
      schema: "bftawfik-portfolio-v2",
      version: 1,
      exportedAt: "2026-12-26T00:00:00.000Z",
      sections: ["quotes"],
    });

    const minified = serializeExport(validData, {
      sections: ["quotes"],
      indent: 0,
      includeMeta: false,
      stripEmpty: false,
    });
    expect(minified.includes("\n")).toBe(false);
  });

  it("merges arrays by id and objects immutably", () => {
    const existing = [
      { id: "a", title: "Old A", extra: 1 },
      { id: "b", title: "Old B", extra: 2 },
    ];
    const incoming = [
      { id: "b", title: "New B", extra: 2 },
      { id: "c", title: "New C", extra: 3 },
    ];

    expect(mergeById(existing, incoming)).toEqual([
      { id: "a", title: "Old A", extra: 1 },
      { id: "b", title: "New B", extra: 2 },
      { id: "c", title: "New C", extra: 3 },
    ]);
    expect(existing[1]?.title).toBe("Old B");

    const merged = mergePortfolioSections(
      validData,
      {
        quotes: [{ id: "forbes", body: "Updated quote", owner: "Malcolm Forbes" }],
      },
      ["quotes"],
      "merge",
    );
    expect(merged.quotes.find((q) => q.id === "forbes")?.body).toBe(
      "Updated quote",
    );
    expect(merged.quotes.length).toBe(validData.quotes.length);
    expect(validData.quotes.find((q) => q.id === "forbes")?.body).not.toBe(
      "Updated quote",
    );

    const replaced = mergePortfolioSections(
      validData,
      {
        quotes: [{ id: "only", body: "Only quote", owner: "" }],
      },
      ["quotes"],
      "replace",
    );
    expect(replaced.quotes).toHaveLength(1);
  });
});

describe("immutable collection helpers", () => {
  it("moves, replaces, removes, and appends without mutating source", () => {
    const src = ["a", "b", "c"];
    expect(moveItem(src, 0, 1)).toEqual(["b", "a", "c"]);
    expect(moveItem(src, 0, -1)).toBe(src);
    expect(replaceAt(src, 1, (x) => x.toUpperCase())).toEqual(["a", "B", "c"]);
    expect(removeAt(src, 1)).toEqual(["a", "c"]);
    expect(appendItem(src, "d")).toEqual(["a", "b", "c", "d"]);
    expect(src).toEqual(["a", "b", "c"]);
  });

  it("counts bracketed editable slots", () => {
    expect(countEditableSlots(validData)).toBeGreaterThan(0);
  });
});
