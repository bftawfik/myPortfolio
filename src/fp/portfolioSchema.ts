/**
 * Shared immutable JSON schema, Result type, validation, export/import
 * transforms, and pure collection helpers used by the public site,
 * dev-only /admin dashboard, Vite dev save plugin, and unit tests.
 */

export type Result<T, E = readonly string[]> =
  | { readonly ok: true; readonly value: T }
  | { readonly ok: false; readonly error: E };

export const ok = <T>(value: T): Result<T, never> => ({ ok: true, value });

export const err = <E>(error: E): Result<never, E> => ({ ok: false, error });

export type ProjectCategory = "production" | "typescript" | "games";

export interface ProfileData {
  readonly brand: string;
  readonly fullName: string;
  readonly roleLine: string;
  readonly heroHeadline: string;
  readonly heroSummary: string;
  readonly location: string;
  readonly email: string;
  readonly phone: string;
  readonly codingSince: string;
  readonly impactTeamMetric: string;
  readonly impactTeamLabel: string;
  readonly impactSystemsMetric: string;
  readonly impactSystemsLabel: string;
  readonly resumeUrl: string;
  readonly siteLabel: string;
  readonly logoPath: string;
  readonly copyrightYear: number;
}

export interface PillarData {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly ctaLabel: string;
  readonly barColor: string;
  readonly accentVar: string;
  readonly textClass: string;
  readonly targetHash: string;
}

export interface FeaturedProjectData {
  readonly id: string;
  readonly title: string;
  readonly order: number;
  readonly kind: string;
  readonly categories: readonly ProjectCategory[];
  readonly accentDark: string;
  readonly accentLight: string;
  readonly imagePath: string;
  readonly liveUrl: string;
  readonly githubUrl: string;
  readonly summary: string;
  readonly architecture: string;
  readonly leadership: string;
  readonly tags: readonly string[];
}

export interface ArchiveProjectData {
  readonly id: string;
  readonly title: string;
  readonly order: number;
  readonly kind: string;
  readonly color: string;
  readonly tags: readonly string[];
  readonly liveUrl: string;
  readonly githubUrl: string;
}

export interface PracticeData {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly barColor: string;
}

export interface LeadershipData {
  readonly peopleIntro: string;
  readonly peoplePractices: readonly PracticeData[];
  readonly devopsReleaseCadence: string;
  readonly devopsPipelines: string;
  readonly devopsKeyWin: string;
  readonly devopsPractices: readonly PracticeData[];
}

export interface ExperienceRoleData {
  readonly id: string;
  readonly role: string;
  readonly period: string;
  readonly context: string;
  readonly dotColor: string;
  readonly bullets: readonly string[];
}

export interface StackGroupData {
  readonly id: string;
  readonly title: string;
  readonly items: string;
  readonly titleClass: string;
}

export interface AboutData {
  readonly heading: string;
  readonly bio: string;
  readonly stackGroups: readonly StackGroupData[];
}

export interface QuoteData {
  readonly id: string;
  readonly body: string;
  readonly owner: string;
}

export interface ContactLinkData {
  readonly id: string;
  readonly label: string;
  readonly href: string;
  readonly accent: string;
  readonly accentVar: string;
  readonly external: boolean;
  readonly secondaryText: string;
}

export interface PortfolioData {
  readonly profile: ProfileData;
  readonly pillars: readonly PillarData[];
  readonly featuredProjects: readonly FeaturedProjectData[];
  readonly archiveProjects: readonly ArchiveProjectData[];
  readonly leadership: LeadershipData;
  readonly experience: readonly ExperienceRoleData[];
  readonly about: AboutData;
  readonly quotes: readonly QuoteData[];
  readonly contacts: readonly ContactLinkData[];
}

export type PortfolioSectionKey = keyof PortfolioData;

export const PORTFOLIO_SECTIONS: ReadonlyArray<{
  readonly key: PortfolioSectionKey;
  readonly label: string;
  readonly isArray: boolean;
}> = [
  { key: "profile", label: "Profile & Hero", isArray: false },
  { key: "pillars", label: "Pillars", isArray: true },
  { key: "featuredProjects", label: "Featured Work", isArray: true },
  { key: "archiveProjects", label: "Archive", isArray: true },
  { key: "leadership", label: "People & DevOps", isArray: false },
  { key: "experience", label: "Experience", isArray: true },
  { key: "about", label: "About & Stack", isArray: false },
  { key: "quotes", label: "Quotes", isArray: true },
  { key: "contacts", label: "Contacts", isArray: true },
];

const ARRAY_SECTION_KEYS: ReadonlySet<PortfolioSectionKey> = new Set(
  PORTFOLIO_SECTIONS.filter((s) => s.isArray).map((s) => s.key),
);

const VALID_SECTION_KEYS: ReadonlySet<string> = new Set(
  PORTFOLIO_SECTIONS.map((s) => s.key),
);

/* ==================== Type Guards ==================== */

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);

const isString = (v: unknown): v is string => typeof v === "string";

const isNumber = (v: unknown): v is number =>
  typeof v === "number" && Number.isFinite(v);

const isStringArray = (v: unknown): v is string[] =>
  Array.isArray(v) && v.every(isString);

const isProjectCategoryArray = (v: unknown): v is ProjectCategory[] =>
  Array.isArray(v) &&
  v.every((c) => c === "production" || c === "typescript" || c === "games");

/* ==================== Pure Schema Validation ==================== */

const checkStringFields = (
  obj: Record<string, unknown>,
  fields: readonly string[],
  prefix: string,
): string[] =>
  fields.flatMap((f) => (isString(obj[f]) ? [] : [`${prefix}.${f} must be a string`]));

const validateArrayItems = (
  arr: unknown,
  section: string,
  checkItem: (item: Record<string, unknown>, prefix: string) => string[],
): string[] => {
  if (!Array.isArray(arr)) return [`${section} must be an array`];
  return arr.flatMap((item, idx) =>
    isRecord(item)
      ? checkItem(item, `${section}[${idx}]`)
      : [`${section}[${idx}] must be an object`],
  );
};

export const validatePortfolioData = (
  raw: unknown,
  options: { readonly strict?: boolean } = {},
): Result<PortfolioData> => {
  const strict = options.strict ?? true;
  if (!isRecord(raw)) return err(["Root value must be a JSON object."]);

  const errors: string[] = [];

  for (const section of PORTFOLIO_SECTIONS) {
    if (!(section.key in raw)) {
      errors.push(`Missing required section "${section.key}".`);
    }
  }

  if (errors.length > 0 && !strict) return err(errors);

  if (isRecord(raw.profile)) {
    errors.push(
      ...checkStringFields(
        raw.profile,
        [
          "brand",
          "fullName",
          "roleLine",
          "heroHeadline",
          "heroSummary",
          "location",
          "email",
          "phone",
          "codingSince",
          "impactTeamMetric",
          "impactTeamLabel",
          "impactSystemsMetric",
          "impactSystemsLabel",
          "resumeUrl",
          "siteLabel",
          "logoPath",
        ],
        "profile",
      ),
    );
    if (!isNumber(raw.profile.copyrightYear)) {
      errors.push("profile.copyrightYear must be a finite number");
    }
  } else if ("profile" in raw) {
    errors.push("profile must be an object");
  }

  if ("pillars" in raw) {
    errors.push(
      ...validateArrayItems(raw.pillars, "pillars", (item, p) =>
        checkStringFields(
          item,
          ["id", "title", "description", "ctaLabel", "barColor", "accentVar", "textClass", "targetHash"],
          p,
        ),
      ),
    );
  }

  if ("featuredProjects" in raw) {
    errors.push(
      ...validateArrayItems(raw.featuredProjects, "featuredProjects", (item, p) => [
        ...checkStringFields(
          item,
          [
            "id",
            "title",
            "kind",
            "accentDark",
            "accentLight",
            "imagePath",
            "liveUrl",
            "githubUrl",
            "summary",
            "architecture",
            "leadership",
          ],
          p,
        ),
        ...(isNumber(item.order) ? [] : [`${p}.order must be a number`]),
        ...(isProjectCategoryArray(item.categories)
          ? []
          : [`${p}.categories must contain valid categories`]),
        ...(isStringArray(item.tags) ? [] : [`${p}.tags must be a string[]`]),
      ]),
    );
  }

  if ("archiveProjects" in raw) {
    errors.push(
      ...validateArrayItems(raw.archiveProjects, "archiveProjects", (item, p) => [
        ...checkStringFields(item, ["id", "title", "kind", "color", "liveUrl", "githubUrl"], p),
        ...(isNumber(item.order) ? [] : [`${p}.order must be a number`]),
        ...(isStringArray(item.tags) ? [] : [`${p}.tags must be a string[]`]),
      ]),
    );
  }

  if (isRecord(raw.leadership)) {
    errors.push(
      ...checkStringFields(
        raw.leadership,
        ["peopleIntro", "devopsReleaseCadence", "devopsPipelines", "devopsKeyWin"],
        "leadership",
      ),
      ...validateArrayItems(raw.leadership.peoplePractices, "leadership.peoplePractices", (item, p) =>
        checkStringFields(item, ["id", "title", "description", "barColor"], p),
      ),
      ...validateArrayItems(raw.leadership.devopsPractices, "leadership.devopsPractices", (item, p) =>
        checkStringFields(item, ["id", "title", "description", "barColor"], p),
      ),
    );
  } else if ("leadership" in raw) {
    errors.push("leadership must be an object");
  }

  if ("experience" in raw) {
    errors.push(
      ...validateArrayItems(raw.experience, "experience", (item, p) => [
        ...checkStringFields(item, ["id", "role", "period", "context", "dotColor"], p),
        ...(isStringArray(item.bullets) ? [] : [`${p}.bullets must be a string[]`]),
      ]),
    );
  }

  if (isRecord(raw.about)) {
    errors.push(
      ...checkStringFields(raw.about, ["heading", "bio"], "about"),
      ...validateArrayItems(raw.about.stackGroups, "about.stackGroups", (item, p) =>
        checkStringFields(item, ["id", "title", "items", "titleClass"], p),
      ),
    );
  } else if ("about" in raw) {
    errors.push("about must be an object");
  }

  if ("quotes" in raw) {
    errors.push(
      ...validateArrayItems(raw.quotes, "quotes", (item, p) =>
        checkStringFields(item, ["id", "body", "owner"], p),
      ),
    );
  }

  if ("contacts" in raw) {
    errors.push(
      ...validateArrayItems(raw.contacts, "contacts", (item, p) => [
        ...checkStringFields(item, ["id", "label", "href", "accent", "accentVar", "secondaryText"], p),
        ...(typeof item.external === "boolean"
          ? []
          : [`${p}.external must be a boolean`]),
      ]),
    );
  }

  return errors.length > 0 ? err(errors) : ok(raw as unknown as PortfolioData);
};

export interface PartialImportResult {
  readonly data: Partial<PortfolioData>;
  readonly detectedSections: readonly PortfolioSectionKey[];
}

export const validatePartialPortfolio = (
  raw: unknown,
  strict = true,
): Result<PartialImportResult> => {
  if (!isRecord(raw)) return err(["Root value must be a JSON object."]);

  const detected = Object.keys(raw).filter((k): k is PortfolioSectionKey =>
    VALID_SECTION_KEYS.has(k),
  );

  if (detected.length === 0) {
    return err([
      "No recognized portfolio sections found. Expected keys like profile, featuredProjects, leadership, etc.",
    ]);
  }

  if (strict) {
    const errors: string[] = [];
    for (const key of detected) {
      const value = raw[key];
      if (ARRAY_SECTION_KEYS.has(key) && !Array.isArray(value)) {
        errors.push(`"${key}" must be an array.`);
      } else if (!ARRAY_SECTION_KEYS.has(key) && !isRecord(value)) {
        errors.push(`"${key}" must be an object.`);
      }
    }
    if (errors.length > 0) return err(errors);
  }

  const data: Partial<PortfolioData> = {};
  for (const key of detected) {
    (data as Record<string, unknown>)[key] = raw[key];
  }

  return ok({ data, detectedSections: detected });
};

/* ==================== Pure Export / Import Transforms ==================== */

export interface ExportOptions {
  readonly sections: readonly PortfolioSectionKey[];
  readonly indent: 0 | 2 | 4;
  readonly includeMeta: boolean;
  readonly stripEmpty: boolean;
  readonly exportedAt?: string;
}

export const stripEmptyFields = (value: unknown): unknown => {
  if (Array.isArray(value)) return value.map(stripEmptyFields);
  if (isRecord(value)) {
    return Object.entries(value).reduce<Record<string, unknown>>(
      (acc, [k, v]) => {
        if (v === "" || v === null || v === undefined) return acc;
        acc[k] = stripEmptyFields(v);
        return acc;
      },
      {},
    );
  }
  return value;
};

export const buildExportPayload = (
  data: PortfolioData,
  options: ExportOptions,
): Record<string, unknown> => {
  const meta = options.includeMeta
    ? {
        _meta: {
          schema: "bftawfik-portfolio-v2",
          version: 1,
          exportedAt: options.exportedAt ?? new Date().toISOString(),
          sections: [...options.sections],
        },
      }
    : {};

  return options.sections.reduce<Record<string, unknown>>(
    (acc, key) => {
      const value = options.stripEmpty ? stripEmptyFields(data[key]) : data[key];
      acc[key] = value;
      return acc;
    },
    { ...meta },
  );
};

export const serializeExport = (
  data: PortfolioData,
  options: ExportOptions,
): string =>
  JSON.stringify(
    buildExportPayload(data, options),
    null,
    options.indent === 0 ? undefined : options.indent,
  );

export type ImportStrategy = "replace" | "merge";

export const mergeById = <T extends { readonly id: string }>(
  existing: readonly T[],
  incoming: readonly T[],
): readonly T[] =>
  incoming.reduce<readonly T[]>((acc, item) => {
    const idx = acc.findIndex((candidate) => candidate.id === item.id);
    if (idx >= 0) {
      return acc.map((cur, i) => (i === idx ? { ...cur, ...item } : cur));
    }
    return [...acc, item];
  }, existing);

export const mergePortfolioSections = (
  current: PortfolioData,
  incoming: Partial<PortfolioData>,
  sections: readonly PortfolioSectionKey[],
  strategy: ImportStrategy,
): PortfolioData => {
  const next: Record<string, unknown> = { ...current };

  for (const key of sections) {
    if (!(key in incoming)) continue;
    const incomingValue = incoming[key];
    if (strategy === "merge") {
      if (Array.isArray(current[key]) && Array.isArray(incomingValue)) {
        next[key] = mergeById(
          current[key] as ReadonlyArray<{ readonly id: string }>,
          incomingValue as ReadonlyArray<{ readonly id: string }>,
        );
      } else if (isRecord(current[key]) && isRecord(incomingValue)) {
        next[key] = { ...current[key], ...incomingValue };
      } else {
        next[key] = incomingValue;
      }
    } else {
      next[key] = incomingValue;
    }
  }

  return next as unknown as PortfolioData;
};

/* ==================== Immutable Collection & Metrics Helpers ==================== */

export const moveItem = <T>(
  items: readonly T[],
  index: number,
  delta: number,
): readonly T[] => {
  const target = index + delta;
  if (target < 0 || target >= items.length) return items;
  const copy = [...items];
  const [moved] = copy.splice(index, 1);
  if (moved === undefined) return items;
  copy.splice(target, 0, moved);
  return copy;
};

export const replaceAt = <T>(
  items: readonly T[],
  index: number,
  updater: (item: T) => T,
): readonly T[] =>
  items.map((item, i) => (i === index ? updater(item) : item));

export const removeAt = <T>(
  items: readonly T[],
  index: number,
): readonly T[] => items.filter((_, i) => i !== index);

export const appendItem = <T>(items: readonly T[], item: T): readonly T[] => [
  ...items,
  item,
];

export const countEditableSlots = (data: PortfolioData): number => {
  const serialized = JSON.stringify(data);
  const matches = serialized.match(/\[[^[\]"]{1,45}\]/g);
  return matches ? matches.length : 0;
};
