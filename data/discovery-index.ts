import { publishedSpotlights, spotlightConfig } from "@/data/spotlights";
import { books } from "@/data/books";
import { booksCopy } from "@/data/i18n/books";
import { createBookDiscoveryItem } from "@/lib/books";
import { discoveryDimensionsByItemId } from "@/data/discovery-curation";
import { createAdditionalLifeAlignmentDiscoveryItems } from "@/data/i18n/discovery-life-alignment";
import { findYourNextStep, nextStepJourneys } from "@/data/find-your-next-step";
import { createHqPulseItems, hqPulseItems } from "@/data/hq-pulse";
import { interviewFormats } from "@/data/interviews";
import { lifeAlignment } from "@/data/life-alignment";
import { lifeVision } from "@/data/life-alignment-life-vision";
import { lifeAlignmentHub } from "@/data/life-alignment-modules";
import { partnerModule } from "@/data/life-alignment-partner";
import { projects } from "@/data/projects";
import type { HqPulseItem, ProjectArea, ProjectStatus } from "@/types/content";
import type { DiscoveryItem, DiscoveryStatus } from "@/types/discovery";
import type { PublicWritingSummary } from "@/types/writing";

function projectStatus(status: ProjectStatus): DiscoveryStatus {
  if (status === "Active" || status === "Active / Growing" || status === "Digital HQ") return "Live";
  if (status === "In Development" || status === "Rebuild") return "In Development";
  return "Coming Soon";
}

function areaStatus(status: ProjectArea["status"]): DiscoveryStatus {
  if (status === "Available") return "Live";
  if (status === "In development") return "In Development";
  return "Coming Soon";
}

const projectItems: DiscoveryItem[] = projects.flatMap((project) => {
  const projectItem: DiscoveryItem = {
    id: `project-${project.slug}`,
    group: "Projects",
    title: project.name,
    description: project.description,
    category: project.category,
    tags: [project.pitch, project.longName, project.positioning].filter((value): value is string => Boolean(value)),
    keywords: [
      project.vision,
      project.goal,
      ...(project.services ?? []),
      ...(project.industries ?? []),
      ...(project.plannedElements ?? []),
    ],
    status: projectStatus(project.status),
    href: `/projects/${project.slug}`,
  };

  const areaItems: DiscoveryItem[] = (project.areas ?? []).map((area) => ({
    id: `project-${project.slug}-area-${area.title.toLocaleLowerCase("de-DE").replace(/[^a-z0-9]+/gu, "-").replace(/^-|-$/gu, "")}`,
    group: "Projects",
    title: area.title,
    description: area.description ?? `Ein Bereich von ${project.name}.`,
    category: project.name,
    tags: [project.category, "Format"],
    keywords: [],
    status: areaStatus(area.status),
    ...(area.href ? { href: area.href } : {}),
  }));

  return [projectItem, ...areaItems];
});

export function createHqPulseDiscoveryItems(items: readonly HqPulseItem[]): DiscoveryItem[] {
  return items.map((item) => ({
  id: `pulse-${item.id}`,
  group: "Insights",
  title: item.title,
  description: item.summary,
  category: item.type,
  tags: [item.source],
  keywords: ["HQ Pulse", "Update"],
  status: "Live",
  href: item.href,
  }));
}

const pulseItems = createHqPulseDiscoveryItems(hqPulseItems);

const interviewDestinations: Record<(typeof interviewFormats)[number]["title"], Pick<DiscoveryItem, "status" | "href">> = {
  "Career Spotlight": { status: "Live", href: "/people" },
  "Service Spotlight": { status: "Live", href: "/people" },
  "Personal Conversations": { status: "Coming Soon" },
};

const interviewItems: DiscoveryItem[] = interviewFormats.map((format) => ({
  id: `interview-${format.title.toLocaleLowerCase("de-DE").replace(/\s+/gu, "-")}`,
  group: "Insights",
  title: format.title,
  description: format.description,
  category: "Interview",
  tags: format.focus.split(" · "),
  keywords: ["Gespräch", "Story", "GOATRECRUTAINER"],
  ...interviewDestinations[format.title],
}));

const peopleItems: DiscoveryItem[] = publishedSpotlights
  .map((spotlight) => ({
    id: spotlight.id,
    group: "People",
    title: spotlight.fullName,
    description: spotlight.teaser,
    category: spotlight.format,
    tags: [spotlight.professionalContext, ...spotlight.discovery.tags],
    keywords: [spotlight.displayName, ...spotlight.discovery.keywords, "Interview"],
    status: "Live",
    href: `/people/${spotlight.slug}`,
  }));

const findYourNextStepItems: DiscoveryItem[] = [
  {
    id: findYourNextStep.id,
    group: "Tools",
    title: findYourNextStep.name,
    description: findYourNextStep.introduction,
    category: findYourNextStep.discovery.category,
    tags: [...findYourNextStep.discovery.tags],
    keywords: [...findYourNextStep.discovery.keywords],
    status: findYourNextStep.status,
    href: findYourNextStep.href,
  },
  ...nextStepJourneys.map((journey): DiscoveryItem => ({
    id: journey.id,
    group: "Tools",
    title: journey.discovery.title ?? journey.title,
    description: journey.description,
    category: journey.discovery.category,
    tags: [...journey.discovery.tags],
    keywords: [...journey.discovery.keywords],
    status: journey.status,
    href: journey.href,
  })),
];

const toolItems: DiscoveryItem[] = [
  {
    id: lifeAlignment.id,
    group: "Tools",
    title: lifeAlignment.name,
    description: lifeAlignmentHub.description,
    category: lifeAlignment.discovery.category,
    tags: ["ME", "WE", "WHERE I AM GOING", ...lifeAlignment.discovery.tags],
    keywords: ["Self", "Partner", "Relationship", "Life Vision", ...lifeAlignment.discovery.keywords],
    status: lifeAlignment.status,
    href: lifeAlignmentHub.href,
  },
  {
    id: "tool-life-alignment-self",
    group: "Tools",
    title: "Self / Persönliche Momentaufnahme",
    description: lifeAlignment.description,
    category: lifeAlignment.discovery.category,
    tags: [...lifeAlignment.discovery.tags, "ME"],
    keywords: [...lifeAlignment.discovery.keywords, "Self", "Momentaufnahme"],
    status: lifeAlignment.status,
    href: "/life-alignment/self",
  },
  {
    id: "tool-life-alignment-partner",
    group: "Tools",
    title: partnerModule.name,
    description: partnerModule.description,
    category: "Life Alignment Tool",
    tags: ["WE", "Beziehung", "Zwei Perspektiven", "Same-device"],
    keywords: ["Partner", "Relationship", "Erwartungen vergleichen", "Gesprächsbedarf"],
    status: "Beta",
    href: partnerModule.href,
  },
  {
    id: "tool-life-alignment-life-vision",
    group: "Tools",
    title: lifeVision.name,
    description: lifeVision.description,
    category: "Life Alignment Tool",
    tags: ["WHERE I AM GOING", "Zukunft", "Prioritäten", "Trade-offs"],
    keywords: ["Lebensvision", "Life Vision", "Zukünftige Richtung", "Mögliche Wege"],
    status: "Beta",
    href: lifeVision.href,
  },
  ...findYourNextStepItems,
  {
    id: "tool-personal-advantage",
    group: "Tools",
    title: "What's Your Unfair Advantage?",
    description: "Find the difficult-to-copy combination of how you think, what you can do, what you have lived through, what gives you energy and what other people rely on you for.",
    category: "Personal Advantage Mapping",
    tags: ["Deep assessment", "Advantage Map", "Combination", "Self-reflection"],
    keywords: ["Unfair Advantage", "Vorteilskombination", "strengths", "skills", "personal advantage", "hidden advantage", "advantage stack"],
    status: "Beta",
    href: "/tools/personal-advantage",
  },
  {
    id: "tool-money-profile",
    group: "Tools",
    title: "What's Your Money Profile?",
    description: "Understand what money means to you, how your baseline shifts under stress and which small behavioural structures may actually fit.",
    category: "Money Profile",
    tags: ["Deep assessment", "Money patterns", "Baseline vs stress", "Self-reflection"],
    keywords: ["Welcher Geldtyp", "Money Profile", "financial behaviour", "money meaning", "stress response", "money playbook"],
    status: "Beta",
    href: "/tools/money-profile",
  },
  {
    id: "tool-echowall",
    group: "Tools",
    title: "EchoWall",
    description: "Eine moderierte Community-Wand für Gedanken, Feedback, Reaktionen und Nachrichten.",
    category: "Community Tool",
    tags: ["Community", "Feedback", "Signals"],
    keywords: ["Echo", "Nachricht", "Wall"],
    status: "Beta",
    href: "/echowall",
  },
  ...createAdditionalLifeAlignmentDiscoveryItems(),
];

const pageItems: DiscoveryItem[] = [
  { id: "page-books", group: "Pages", title: booksCopy.de.nav, description: booksCopy.de.description, category: booksCopy.de.nav, tags: ["Books", "HUMAN", "Romane"], keywords: ["Bücher", "Libros", "Kitaplar", "Książki", "Βιβλία", "Книги", "Benjamin Trinidad Segura"], status: "Live", href: "/books" },
  { id: "page-home", group: "Pages", title: "Digital HQ", description: "Das zentrale Zuhause von Benjamin Trinidad Segura.", category: "Page", tags: ["Home", "btshq.online"], keywords: ["Startseite", "Übersicht"], status: "Live", href: "/#home" },
  { id: "page-projects", group: "Pages", title: "Currently Building", description: "Alle Projekte und Ideen des wachsenden Ökosystems.", category: "Page", tags: ["Projects", "Portfolio"], keywords: ["Building", "Projekte"], status: "Live", href: "/#building" },
  { id: "page-writing", group: "Pages", title: "Writing", description: "Field Notes über Arbeit, Identität, Mut und Entwicklung.", category: "Page", tags: ["Insights", "Artikel"], keywords: ["Texte", "Magazin"], status: "Live", href: "/writing" },
  { id: "page-quote", group: "Pages", title: "Zitat des Tages", description: "Ein kuratierter täglicher Gedanke mit weiteren Zitaten und BTS Share Cards.", category: "Page", tags: ["Einblicke", "Zitat", "Share Cards"], keywords: ["Zitat des Tages", "Gedanke", "Weiteres Zitat", "Teilen"], status: "Live", href: "/#quote" },
  { id: "page-interviews", group: "Pages", title: "People / Spotlight", description: spotlightConfig.description, category: "Page", tags: ["Insights", "Human Archive"], keywords: ["Gespräche", "Menschen", "Interviews"], status: "Live", href: "/people" },
  { id: "page-community", group: "Pages", title: "Community", description: "BTSHQ Community: EchoWall, globale Reichweite und kuratierte Beziehungen.", category: "Page", tags: ["Community", "Begegnungen", "Connections"], keywords: ["Comunidad", "Topluluk", "Społeczność", "Κοινότητα", "Сообщество"], status: "Live", href: "/community" },
  { id: "page-global-reach", group: "Pages", title: "Global Reach", description: "Aggregierte Seitenaufrufe und internationale Reichweite nach Land.", category: "Page", tags: ["Reach", "Länder", "Page views"], keywords: ["alcance global", "küresel erişim", "globalny zasięg", "παγκόσμια απήχηση", "глобальный охват"], status: "Live", href: "/global-reach" },
  { id: "page-world-map", group: "Pages", title: "World Map", description: "Eine kuratierte Karte veröffentlichter Gespräche und öffentlicher Beziehungen.", category: "Page", tags: ["People", "Context", "Map"], keywords: ["Weltkarte", "Orte", "Interviews", "Beziehungen", "Entdeckung"], status: "Live", href: "/world" },
  { id: "page-brain-manual", group: "Pages", title: "How my brain works + Quirks, Patterns, Abilities", description: "Benjamin's long-form personal operating manual: 33 connected thinking, building and human-context patterns, including their strengths and trade-offs.", category: "About / Long-form", tags: ["Brain Manual", "Patterns", "Aegis", "Personal operating manual"], keywords: ["How Benjamin thinks", "Quirks", "Systems Thinking", "Quick Context Switching"], status: "Live", href: "/about/how-my-brain-works" },
  { id: "page-nerd-corner", group: "Pages", title: "Nerd Corner", description: "Eine kuratierte persönliche Auswahl aus Serien, Filmen, Musik, Büchern und Games.", category: "About / Curated Taste", tags: ["Nerd Corner", "Taste", "Personal"], keywords: ["Serien", "Filme", "Anime", "Musik", "Bücher", "Games", "Streamory"], status: "Live", href: "/about/nerd-corner" },
  { id: "page-pulse", group: "Pages", title: "HQ Pulse", description: "Menschlicher Fokus und belegbare öffentliche Entwicklungen im Digital HQ.", category: "Page", tags: ["Insights", "Updates"], keywords: ["Aktuell", "Pulse", "Open Loops"], status: "Live", href: "/#pulse" },
  { id: "page-about", group: "Pages", title: "Benjamin Trinidad Segura — About & Work", description: "Wie Benjamin Recruiting, Talent Acquisition, Storytelling und Product Thinking verbindet, um fehlenden menschlichen Kontext sichtbar zu machen.", category: "ProfilePage", tags: ["Benjamin Trinidad Segura", "Personal Positioning", "Human Context"], keywords: ["GOATRECRUTAINER", "RateCom", "Recruiting", "Talent Acquisition", "Product Thinking", "AI-assisted reflection", "Community", "Discovery"], status: "Live", href: "/about" },
  { id: "page-contact", group: "Pages", title: "Contact & Social", description: "Kontakt, Projekte und verifizierte Social-Profile von Benjamin und GOATRECRUTAINER.", category: "Page", tags: ["Partners", "Kontakt", "Social"], keywords: ["Collaborations", "Recruiting", "LinkedIn", "TikTok", "Instagram", "YouTube", "Termin buchen"], status: "Live", href: "/#contact" },
  { id: "page-career-spotlight", group: "Pages", title: "Career & Service Spotlight Archive", description: spotlightConfig.description, category: "Page", tags: ["Career Spotlight", "Service Spotlight", "People"], keywords: ["GOATRECRUTAINER", "Interviews"], status: "Live", href: "/people" },
];

const baseDiscoveryIndex: DiscoveryItem[] = [
  ...books.map((book) => createBookDiscoveryItem(book, "de")),
  ...projectItems,
  ...pulseItems,
  ...interviewItems,
  ...peopleItems,
  ...toolItems,
  ...pageItems,
];

export const discoveryIndex: DiscoveryItem[] = baseDiscoveryIndex.map((item) => {
  const dimensions = discoveryDimensionsByItemId[item.id];
  return dimensions ? { ...item, dimensions } : item;
});

export function createPublishedWritingDiscoveryItems(articles: PublicWritingSummary[]): DiscoveryItem[] {
  return articles.map((article) => ({
    id: `writing-${article.id}`,
    group: "Insights",
    title: article.title,
    description: article.excerpt,
    category: article.contentType === "essay" ? "Writing / Essay" : "Writing / Note",
    tags: ["Writing", ...article.topics],
    keywords: [article.deck, "Artikel", "Gedanken"].filter(Boolean),
    status: "Live",
    href: `/writing/${article.slug}`,
    contentLanguage: article.language,
  }));
}

/** The same verified records feed live search and Pulse; no article fallback on failure. */
export function createDiscoveryItemsWithWriting(articles: PublicWritingSummary[]): DiscoveryItem[] {
  return [
    ...discoveryIndex.filter((item) => !item.id.startsWith("pulse-") && !/^writing-\d+$/u.test(item.id)),
    ...createPublishedWritingDiscoveryItems(articles),
    ...createHqPulseDiscoveryItems(createHqPulseItems({ publishedWriting: articles })),
  ];
}
