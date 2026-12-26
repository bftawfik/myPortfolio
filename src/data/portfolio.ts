import rawPortfolio from "./portfolio.json";
import type {
  ArchiveProject,
  ContactLink,
  ExperienceRole,
  FeaturedProject,
  LeadershipItem,
  Pillar,
  ProjectFilter,
  Quote,
  StackGroup,
} from "../fp/portfolioDomain";
import type {
  PortfolioData,
  ProjectCategory,
} from "../fp/portfolioSchema";

export const PORTFOLIO_DATA = rawPortfolio as unknown as PortfolioData;

export const PROFILE = {
  ...PORTFOLIO_DATA.profile,
  emailHref: `mailto:${PORTFOLIO_DATA.profile.email.toLowerCase()}`,
  phoneHref: `tel:${PORTFOLIO_DATA.profile.phone.replace(/[^\d+]/g, "")}`,
} as const;

export const FILTER_OPTIONS: ReadonlyArray<{
  readonly id: ProjectFilter;
  readonly label: string;
}> = [
  { id: "all", label: "All" },
  { id: "production", label: "Production" },
  { id: "typescript", label: "TypeScript & React" },
  { id: "games", label: "Games & Labs" },
];

export const PILLARS: readonly Pillar[] = PORTFOLIO_DATA.pillars;

export const FEATURED_PROJECTS: readonly FeaturedProject[] =
  PORTFOLIO_DATA.featuredProjects.map((project) => ({
    id: project.id,
    title: project.title,
    order: project.order,
    categories: project.categories as readonly ProjectCategory[],
    kind: project.kind,
    accent: { dark: project.accentDark, light: project.accentLight },
    imagePath: project.imagePath,
    summary: project.summary,
    architecture: project.architecture,
    leadership: project.leadership,
    tags: project.tags,
    links: {
      ...(project.liveUrl ? { liveUrl: project.liveUrl } : {}),
      ...(project.githubUrl ? { githubUrl: project.githubUrl } : {}),
    },
  }));

export const ARCHIVE_PROJECTS: readonly ArchiveProject[] =
  PORTFOLIO_DATA.archiveProjects.map((project) => ({
    id: project.id,
    title: project.title,
    order: project.order,
    kind: project.kind,
    color: project.color,
    tags: project.tags,
    links: {
      ...(project.liveUrl ? { liveUrl: project.liveUrl } : {}),
      ...(project.githubUrl ? { githubUrl: project.githubUrl } : {}),
    },
  }));

export const LEADERSHIP = PORTFOLIO_DATA.leadership;

export const PEOPLE_PRACTICES: readonly LeadershipItem[] =
  PORTFOLIO_DATA.leadership.peoplePractices;

export const DEVOPS_PRACTICES: readonly LeadershipItem[] =
  PORTFOLIO_DATA.leadership.devopsPractices;

export const EXPERIENCE_ROLES: readonly ExperienceRole[] =
  PORTFOLIO_DATA.experience;

export const ABOUT = PORTFOLIO_DATA.about;

export const STACK_GROUPS: readonly StackGroup[] =
  PORTFOLIO_DATA.about.stackGroups;

export const QUOTES: readonly Quote[] = PORTFOLIO_DATA.quotes;

export const CONTACT_LINKS: readonly ContactLink[] =
  PORTFOLIO_DATA.contacts.map((item) => ({
    id: item.id,
    label: item.label,
    href: item.href,
    accentVar: item.accentVar,
    external: item.external,
    ...(item.secondaryText ? { secondaryText: item.secondaryText } : {}),
  }));
