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

export const PROFILE = {
  brand: "BFTawfik;",
  fullName: "Bishoy Farouk Tawfik",
  roleLine: "Senior Technical Lead · People Manager · DevOps SPOC",
  location: "Cairo, Egypt",
  email: "BFTawfik@gmail.com",
  emailHref: "mailto:bftawfik@gmail.com",
  phone: "+2 012 2763 3600",
  phoneHref: "tel:+201227633600",
  logoPath: "./img/logo/6-line-height.png",
  siteLabel: "bftawfik.github.io",
  resumeUrl: "https://bftawfik.github.io/docs/Bishoy_Farouk_Resume_2020_06_14.pdf",
  copyrightYear: 2026,
  codingSince: "2008",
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

export const PILLARS: readonly Pillar[] = [
  {
    id: "architecture",
    title: "Architecture & Delivery",
    description:
      "React, Next.js (SSR/SEO), TypeScript, Vue, Single-SPA micro-frontends, design systems, and pragmatic RFCs.",
    ctaLabel: "Systems & standards →",
    barColor: "#4893cc",
    accentVar: "var(--pf-accent-blue)",
    textClass: "text-blue",
    targetHash: "sec-experience",
  },
  {
    id: "people",
    title: "People Management",
    description:
      "1:1 coaching, hiring & onboarding, growth frameworks, constructive reviews, and cross-functional alignment.",
    ctaLabel: "Team leadership →",
    barColor: "#0284c7",
    accentVar: "var(--pf-accent-sky)",
    textClass: "text-sky",
    targetHash: "sec-people",
  },
  {
    id: "devops",
    title: "DevOps & Reliability (SPOC)",
    description:
      "CI/CD pipelines, release governance, environments, observability, and bridging engineering with infra/ops.",
    ctaLabel: "Delivery & DevOps →",
    barColor: "#f7a432",
    accentVar: "var(--pf-accent-amber)",
    textClass: "text-amber",
    targetHash: "sec-devops",
  },
];

export const FEATURED_PROJECTS: readonly FeaturedProject[] = [
  {
    id: "estatebook",
    title: "Estatebook",
    order: 22,
    categories: ["production", "typescript"],
    kind: "Production Platform",
    accent: { dark: "#38bdf8", light: "#0369a1" },
    imagePath: "./img/projects/estatebook/8-line-height.jpg",
    summary:
      "Real estate discovery platform built with Next.js App Router, SSR, SEO architecture, TanStack Query, and Zustand.",
    architecture:
      "Server-rendered App Router pages paired with client-side TanStack Query caching and Zustand state for search, filters, and property exploration. Structured for strong Core Web Vitals and organic SEO indexing.",
    leadership:
      "Editable scope: add [team size], [your role], [CI/CD & release setup], and [measurable SEO or conversion win].",
    tags: [
      "TypeScript",
      "Next.js",
      "App Router",
      "SSR",
      "SEO",
      "React Query",
      "Zustand",
      "Tailwind",
    ],
    links: {
      liveUrl: "https://www.estatebook.com/",
    },
  },
  {
    id: "digiperf",
    title: "PMI Digiperf",
    order: 21,
    categories: ["production", "typescript"],
    kind: "Enterprise Micro-Frontend",
    accent: { dark: "#6cb8f0", light: "#1d5f9e" },
    imagePath: "./img/projects/digiperf/8-line-height.jpg",
    summary:
      "Data-intensive enterprise application built as a Single-SPA React micro-frontend with React Query, React Table, Redux, and Formik.",
    architecture:
      "Composed as an independently deployable Single-SPA React micro-frontend handling high-density operational tables, server-state synchronization via React Query, Redux slices, and validated Formik workflows.",
    leadership:
      "Editable scope: add [squad/stakeholder coordination], [independent deploy cadence], and [reliability/MTTR impact].",
    tags: [
      "TypeScript",
      "React",
      "Single-SPA",
      "React Query",
      "React Table",
      "Redux",
      "Formik",
    ],
    links: {
      liveUrl: "https://app.pmidigiperf.com/",
    },
  },
  {
    id: "sallab",
    title: "El-Sallab",
    order: 20,
    categories: ["production"],
    kind: "E-Commerce Platform",
    accent: { dark: "#e11d24", light: "#c8181e" },
    imagePath: "./img/projects/sallab/8-line-height.jpg",
    summary:
      "Commercial storefront delivering structured product browsing and responsive shopping flows using React, React Router, and Sass.",
    architecture:
      "Modular React storefront organized around reusable catalog, search, and navigation components with Sass styling and Node.js-backed tooling.",
    leadership:
      "Editable scope: add [delivery ownership], [cross-team alignment with backend/design], and [release workflow].",
    tags: ["JavaScript", "React", "React Router", "Node.js", "Sass", "HTML5", "CSS"],
    links: {
      liveUrl: "https://www.azizsallab.com/",
    },
  },
  {
    id: "tseppas",
    title: "Tseppas Beta",
    order: 19,
    categories: ["production"],
    kind: "Retail Web App",
    accent: { dark: "#f7a432", light: "#b46409" },
    imagePath: "./img/projects/tseppas/8-line-height.jpg",
    summary:
      "Customer-facing retail beta experience built on React, React Router, and modular Sass styling.",
    architecture:
      "Componentized React SPA prepared for UAT staging environments and iterative retail rollout.",
    leadership:
      "Editable scope: add [UAT/release coordination], [QA feedback loop], and [deployment pipeline details].",
    tags: ["JavaScript", "React", "React Router", "Node.js", "Sass", "HTML5", "CSS"],
    links: {
      liveUrl: "https://uat.nasnav.org/tseppas-beta",
    },
  },
  {
    id: "kindagames",
    title: "Kinda Games",
    order: 18,
    categories: ["typescript", "games"],
    kind: "TypeScript Web App",
    accent: { dark: "#4893cc", light: "#1e6fa0" },
    imagePath: "./img/projects/kindagames/8-line-height.jpg",
    summary:
      "Typed React game portal exploring clean routing, component composition, and responsive Sass layout.",
    architecture:
      "Self-directed TypeScript + React codebase emphasizing strict props typing and reusable card/route patterns.",
    leadership:
      "Independent R&D project — used to test typed architecture patterns before adopting them across larger team repos.",
    tags: ["TypeScript", "React", "React Router", "Sass", "GitHub"],
    links: {
      githubUrl: "https://github.com/bftawfik/kinda-games",
    },
  },
  {
    id: "elegantgames",
    title: "Elegant Games",
    order: 17,
    categories: ["typescript", "games"],
    kind: "TypeScript Web App",
    accent: { dark: "#38bdf8", light: "#0369a1" },
    imagePath: "./img/projects/elegantgames/8-line-height.jpg",
    summary:
      "Companion TypeScript + React game showcase focused on clean UI presentation and client-side routing.",
    architecture:
      "Lightweight client-side SPA exploring clean SCSS organization, routing, and modular React composition.",
    leadership:
      "Independent R&D project exploring UI polish and TypeScript ergonomics.",
    tags: ["TypeScript", "React", "React Router", "Sass", "GitHub"],
    links: {
      githubUrl: "https://github.com/bftawfik/elegant-games",
    },
  },
];

export const ARCHIVE_PROJECTS: readonly ArchiveProject[] = [
  { id: "homeetal", title: "Homeetal", order: 17, kind: "Retail", color: "#2b7bc0", tags: ["React", "Sass"], links: {} },
  { id: "platino", title: "Platino", order: 16, kind: "Retail", color: "#0284c7", tags: ["React", "Sass"], links: {} },
  { id: "rasport", title: "Ra-Sport Beta", order: 15, kind: "Retail", color: "#2b7bc0", tags: ["React", "Sass"], links: {} },
  { id: "levis", title: "Levi's Storefront", order: 14, kind: "Retail", color: "#d41c22", tags: ["React", "Sass"], links: {} },
  {
    id: "bftawfikbot2",
    title: "Twitter Bot 2",
    order: 13,
    kind: "Node.js Bot",
    color: "#0284c7",
    tags: ["Node.js", "Twitter API"],
    links: {
      liveUrl: "https://twitter.com/2Bftawfik",
      githubUrl: "https://github.com/bftawfik/Twitter_Bot_Tutorial_Node.js_and_Processing",
    },
  },
  {
    id: "myportfolio-v1",
    title: "Portfolio v1 (Legacy)",
    order: 12,
    kind: "React 16",
    color: "#d41c22",
    tags: ["React", "Sass", "Firebase"],
    links: {
      liveUrl: "https://bftawfik.github.io",
      githubUrl: "https://github.com/bftawfik/myPortfolio",
    },
  },
  {
    id: "spacewar",
    title: "Space War Game",
    order: 10,
    kind: "HTML5 Game",
    color: "#e5921c",
    tags: ["Canvas", "JavaScript"],
    links: {
      liveUrl: "https://bftawfik.github.io/old-game-space-war/",
      githubUrl: "https://github.com/bftawfik/old-game-space-war",
    },
  },
  {
    id: "redridinghood",
    title: "Red Riding Hood Game",
    order: 9,
    kind: "HTML5 Game",
    color: "#e5921c",
    tags: ["Canvas", "JavaScript"],
    links: {
      liveUrl: "https://bftawfik.github.io/old-game-red-riding-hood/",
      githubUrl: "https://github.com/bftawfik/old-game-red-riding-hood",
    },
  },
  {
    id: "piratesescape",
    title: "Pirates Escape Game",
    order: 8,
    kind: "HTML5 Game",
    color: "#e5921c",
    tags: ["Canvas", "JavaScript"],
    links: {
      liveUrl: "https://bftawfik.github.io/old-game-pirates-escape/",
      githubUrl: "https://github.com/bftawfik/old-game-pirates-escape",
    },
  },
  {
    id: "mvctodos",
    title: "MVC Todos",
    order: 5,
    kind: "Web App",
    color: "#1d5f9e",
    tags: ["JavaScript", "HTML5"],
    links: {
      liveUrl: "https://bftawfik.github.io/mvcTodos/",
      githubUrl: "https://github.com/bftawfik/mvcTodos",
    },
  },
  {
    id: "memory-phaser",
    title: "Memory Game (Phaser.js)",
    order: 4,
    kind: "HTML5 Game",
    color: "#e5921c",
    tags: ["Phaser.js", "JavaScript"],
    links: {
      liveUrl: "https://bftawfik.github.io/old-game-memory/",
      githubUrl: "https://github.com/bftawfik/old-game-memory",
    },
  },
  {
    id: "canvasclock",
    title: "Canvas Clock",
    order: 1,
    kind: "Experiment",
    color: "#0284c7",
    tags: ["Canvas", "Pug", "Sass"],
    links: {
      liveUrl: "https://bftawfik.github.io/canvasClock/",
      githubUrl: "https://github.com/bftawfik/canvasClock",
    },
  },
];

export const PEOPLE_PRACTICES: readonly LeadershipItem[] = [
  {
    id: "coaching",
    title: "1:1s, Coaching & Growth",
    description:
      "Structured 1:1s, clear career goals, actionable feedback, and pairing senior growth paths with real technical ownership.",
    barColor: "#0284c7",
  },
  {
    id: "hiring",
    title: "Hiring & Onboarding",
    description:
      "Technical interviewing, practical evaluation rubrics, and fast 30/60/90-day onboarding that gets new hires shipping safely.",
    barColor: "#1d5f9e",
  },
  {
    id: "delivery",
    title: "Delivery & Unblocking",
    description:
      "Partnering with Product, Design, and QA on scoping, risk surfacing, sprint predictability, and dependency resolution.",
    barColor: "#4893cc",
  },
  {
    id: "culture",
    title: "Engineering Culture",
    description:
      "Blameless retrospectives, healthy code review norms, living documentation, and psychological safety to raise risks early.",
    barColor: "#e11d24",
  },
];

export const DEVOPS_PRACTICES: readonly LeadershipItem[] = [
  {
    id: "cicd",
    title: "CI/CD & Build Hygiene",
    description:
      "Designing reliable build, lint, test, and deployment pipelines (GitHub Actions / GitLab CI) with repeatable artifacts and clean versioning.",
    barColor: "#f7a432",
  },
  {
    id: "release",
    title: "Release Engineering",
    description:
      "Branching strategy, environment promotion (dev → UAT → prod), release checklists, and safe rollback procedures.",
    barColor: "#1d5f9e",
  },
  {
    id: "infra",
    title: "Infra & Security Bridge",
    description:
      "Coordinating secrets, access controls, dependency patching, environment configuration, and hosting migrations with infra/security teams.",
    barColor: "#0284c7",
  },
  {
    id: "observability",
    title: "Observability & Incidents",
    description:
      "Production triage coordination, root-cause follow-ups, runbooks, and turning recurring incidents into automated guardrails.",
    barColor: "#e11d24",
  },
];

export const EXPERIENCE_ROLES: readonly ExperienceRole[] = [
  {
    id: "tech-lead",
    role: "Senior Technical Lead · People Manager · DevOps SPOC",
    period: "[Year] – Present",
    context: "[Current Company] · Cairo, Egypt",
    dotColor: "#0284c7",
    bullets: [
      "Lead technical architecture and code quality across [N web platforms / repos].",
      "Manage and mentor [X engineers] — 1:1s, performance reviews, hiring, and career growth.",
      "Serve as DevOps SPOC owning CI/CD pipelines, release governance, and production readiness.",
    ],
  },
  {
    id: "senior-fe",
    role: "Senior Front-End Engineer",
    period: "[Years]",
    context: "Estatebook, PMI Digiperf & enterprise web apps",
    dotColor: "#4893cc",
    bullets: [
      "Built Next.js App Router SSR/SEO architecture (Estatebook) and Single-SPA micro-frontends (PMI Digiperf).",
      "Established TypeScript, TanStack Query, Zustand, and reusable UI library standards.",
    ],
  },
  {
    id: "fe-dev",
    role: "Front-End Developer",
    period: "Earlier Career (since 2008)",
    context: "E-commerce storefronts & interactive web builds",
    dotColor: "#f7a432",
    bullets: [
      "Shipped React/Sass retail experiences including El-Sallab, Tseppas, Homeetal, Platino, Ra-Sport, and Levi's.",
      "Built HTML5/Canvas/Phaser games, bots, and UI experiments exploring core browser fundamentals.",
    ],
  },
];

export const STACK_GROUPS: readonly StackGroup[] = [
  {
    id: "arch",
    title: "Architecture & Web",
    items: "React, Next.js (App Router, SSR/SEO), Vue, Single-SPA, PWAs, Design Systems",
    titleClass: "text-blue",
  },
  {
    id: "langs",
    title: "Languages & State",
    items: "TypeScript, JavaScript, TanStack Query, Zustand, Redux, Formik",
    titleClass: "text-sky",
  },
  {
    id: "ui",
    title: "UI & Styling",
    items: "Tailwind CSS, CSS Modules, Sass, Component Libraries, Accessibility",
    titleClass: "text-red",
  },
  {
    id: "devops",
    title: "DevOps & Delivery",
    items: "GitHub Actions, GitLab CI, Release Mgmt, Vite, Node.js, [Cloud/Docker]",
    titleClass: "text-amber",
  },
];

export const QUOTES: readonly Quote[] = [
  { id: "forbes", body: "Failure Is Success If We Learn From It.", owner: "Malcolm Forbes" },
  { id: "teaching", body: "Never Stop Learning, Because Life Never Stops Teaching.", owner: "" },
  { id: "mistakes", body: "You'll Never Learn If You Don't Make Mistakes.", owner: "" },
  { id: "angelou", body: "I've Learned That I Still Have A Lot To Learn.", owner: "Maya Angelou" },
  { id: "maxwell", body: "Sometimes You Win, Sometimes You Learn.", owner: "John C. Maxwell" },
  { id: "kiyosaki", body: "Don't Waste A Good Mistake. Learn From It.", owner: "Robert Kiyosaki" },
  {
    id: "gandhi",
    body: "Live As If You Were To Die Tomorrow. Learn As If You Were To Live Forever.",
    owner: "Mahatma Gandhi",
  },
];

export const CONTACT_LINKS: readonly ContactLink[] = [
  {
    id: "linkedin",
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/bftawfik",
    accentVar: "var(--pf-accent-blue)",
    external: true,
  },
  {
    id: "github",
    label: "GitHub",
    href: "https://github.com/bftawfik",
    accentVar: "var(--pf-accent-sky)",
    external: true,
  },
  {
    id: "twitter",
    label: "X / Twitter",
    href: "https://twitter.com/BFTawfik",
    accentVar: "var(--pf-accent-blue)",
    external: true,
  },
  {
    id: "codepen",
    label: "CodePen",
    href: "https://www.codepen.io/bftawfik",
    accentVar: "var(--pf-accent-red-text)",
    external: true,
  },
  {
    id: "freecodecamp",
    label: "freeCodeCamp",
    href: "https://www.freecodecamp.org/bftawfik",
    accentVar: "var(--pf-accent-green)",
    external: true,
  },
  {
    id: "phone",
    label: "Phone",
    href: PROFILE.phoneHref,
    accentVar: "var(--pf-accent-amber)",
    external: false,
    secondaryText: PROFILE.phone,
  },
];
