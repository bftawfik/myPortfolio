import { moduloWrap, take } from "./composition";
import { fromNullable, getOrElse, mapOption } from "./option";

export type ThemeMode = "dark" | "light";

export type ProjectCategory = "production" | "typescript" | "games";

export type ProjectFilter = "all" | ProjectCategory;

export type CaseStudyTab = "overview" | "architecture" | "leadership";

export interface ThemeAccent {
  readonly dark: string;
  readonly light: string;
}

export interface ProjectLinks {
  readonly liveUrl?: string;
  readonly githubUrl?: string;
}

export interface FeaturedProject {
  readonly id: string;
  readonly title: string;
  readonly order: number;
  readonly categories: readonly ProjectCategory[];
  readonly kind: string;
  readonly accent: ThemeAccent;
  readonly imagePath: string;
  readonly summary: string;
  readonly architecture: string;
  readonly leadership: string;
  readonly tags: readonly string[];
  readonly links: ProjectLinks;
}

export interface ArchiveProject {
  readonly id: string;
  readonly title: string;
  readonly order: number;
  readonly kind: string;
  readonly color: string;
  readonly tags: readonly string[];
  readonly links: ProjectLinks;
}

export interface Quote {
  readonly id: string;
  readonly body: string;
  readonly owner: string;
}

export interface LeadershipItem {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly barColor: string;
}

export interface Pillar {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly ctaLabel: string;
  readonly barColor: string;
  readonly accentVar: string;
  readonly textClass: string;
  readonly targetHash: string;
}

export interface ExperienceRole {
  readonly id: string;
  readonly role: string;
  readonly period: string;
  readonly context: string;
  readonly dotColor: string;
  readonly bullets: readonly string[];
}

export interface StackGroup {
  readonly id: string;
  readonly title: string;
  readonly items: string;
  readonly titleClass: string;
}

export interface ContactLink {
  readonly id: string;
  readonly label: string;
  readonly href: string;
  readonly accentVar: string;
  readonly external: boolean;
  readonly secondaryText?: string;
}

export interface EditableSegment {
  readonly kind: "text" | "slot";
  readonly value: string;
}

/* ==================== Pure predicates & selectors ==================== */

export const isThemeMode = (value: unknown): value is ThemeMode =>
  value === "dark" || value === "light";

export const parseThemeMode = (raw: string | null | undefined): ThemeMode =>
  getOrElse(
    mapOption(fromNullable(raw), (v) => (isThemeMode(v) ? v : "dark")),
    "dark",
  );

export const toggleThemeMode = (current: ThemeMode): ThemeMode =>
  current === "dark" ? "light" : "dark";

const VALID_FILTERS: readonly ProjectFilter[] = [
  "all",
  "production",
  "typescript",
  "games",
];

export const parseProjectFilter = (
  raw: string | null | undefined,
): ProjectFilter => {
  const normalized = (raw ?? "").toLowerCase();
  return VALID_FILTERS.includes(normalized as ProjectFilter)
    ? (normalized as ProjectFilter)
    : "all";
};

export const matchesFilter =
  (filter: ProjectFilter) =>
  (project: FeaturedProject): boolean =>
    filter === "all" || project.categories.includes(filter);

export const sortByOrderDesc = <T extends { readonly order: number }>(
  items: readonly T[],
): readonly T[] => [...items].sort((a, b) => b.order - a.order);

export const filterProjects = (
  projects: readonly FeaturedProject[],
  filter: ProjectFilter,
): readonly FeaturedProject[] =>
  sortByOrderDesc(projects.filter(matchesFilter(filter)));

export const getFeaturedPreview = (
  projects: readonly FeaturedProject[],
  count: number,
): readonly FeaturedProject[] => take<FeaturedProject>(count)(sortByOrderDesc(projects));

export const countByFilter = (
  projects: readonly FeaturedProject[],
  filter: ProjectFilter,
): number => projects.filter(matchesFilter(filter)).length;

export const getProjectAccent = (
  project: FeaturedProject,
  theme: ThemeMode,
): string => (theme === "light" ? project.accent.light : project.accent.dark);

export const findProjectById = (
  projects: readonly FeaturedProject[],
  id: string | null,
): FeaturedProject | null =>
  id === null ? null : (projects.find((p) => p.id === id) ?? null);

export const getCaseStudyTabContent = (
  project: FeaturedProject,
  tab: CaseStudyTab,
): string => {
  switch (tab) {
    case "overview":
      return project.summary;
    case "architecture":
      return project.architecture;
    case "leadership":
      return project.leadership;
  }
};

export const nextQuoteIndex = (current: number, total: number): number =>
  moduloWrap(current + 1, total);

export const getQuoteAt = (
  quotes: readonly Quote[],
  index: number,
): Quote | null =>
  quotes.length === 0 ? null : (quotes[moduloWrap(index, quotes.length)] ?? null);

/**
 * Splits a string containing bracketed editable tokens like "[X+]" into an
 * immutable sequence of typed segments without using dangerouslySetInnerHTML.
 */
export const parseEditableSegments = (
  input: string,
): readonly EditableSegment[] => {
  const segments: EditableSegment[] = [];
  const pattern = /(\[[^\]]+\])/g;
  let lastIndex = 0;

  for (const match of input.matchAll(pattern)) {
    const start = match.index ?? 0;
    if (start > lastIndex) {
      segments.push({ kind: "text", value: input.slice(lastIndex, start) });
    }
    segments.push({ kind: "slot", value: match[0] });
    lastIndex = start + match[0].length;
  }

  if (lastIndex < input.length) {
    segments.push({ kind: "text", value: input.slice(lastIndex) });
  }

  return segments;
};

/* ==================== Pure state reducers ==================== */

export interface ModalState {
  readonly projectId: string | null;
  readonly activeTab: CaseStudyTab;
}

export type ModalAction =
  | { readonly type: "open"; readonly projectId: string }
  | { readonly type: "select_tab"; readonly tab: CaseStudyTab }
  | { readonly type: "close" };

export const initialModalState: ModalState = {
  projectId: null,
  activeTab: "overview",
};

export const modalReducer = (
  state: ModalState,
  action: ModalAction,
): ModalState => {
  switch (action.type) {
    case "open":
      return { projectId: action.projectId, activeTab: "overview" };
    case "select_tab":
      return state.projectId === null
        ? state
        : { ...state, activeTab: action.tab };
    case "close":
      return initialModalState;
  }
};
