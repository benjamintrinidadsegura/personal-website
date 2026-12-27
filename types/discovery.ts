export type DiscoveryGroup = "Projects" | "Insights" | "Tools" | "People" | "Pages";

export type DiscoveryStatus = "Live" | "Beta" | "In Development" | "Coming Soon" | "Published" | "Planned";

/**
 * Public intent/goals/problems/useCases metadata is searched; habitats and
 * personality remain reserved and do not influence public retrieval.
 */
export interface DiscoveryDimensions {
  intent?: string[];
  goals?: string[];
  problems?: string[];
  useCases?: string[];
  habitats?: string[];
  personality?: string[];
}

export interface DiscoveryItem {
  id: string;
  group: DiscoveryGroup;
  title: string;
  description: string;
  category: string;
  tags: string[];
  keywords: string[];
  productAliases?: string[];
  status: DiscoveryStatus;
  /** Only set when the destination is known to exist. */
  href?: string;
  /** Actual public Writing language, including a verified source-language fallback. */
  contentLanguage?: import("@/lib/i18n/config").Locale;
  dimensions?: DiscoveryDimensions;
}

export type ActiveDiscoveryDimension = "intent" | "goals" | "problems" | "useCases";

export type DiscoveryMatchSource =
  | "title"
  | "category"
  | "group"
  | "tag"
  | "keyword"
  | ActiveDiscoveryDimension
  | "description";

export type DiscoveryMatchKind = "direct" | "synonym" | "relationship" | "typo";

export type DiscoveryReasonLabel = "Passt zu" | "Gefunden über" | "Relevant für";

export interface DiscoveryMatchReason {
  source: DiscoveryMatchSource;
  /** The complete, original value of the field that matched. */
  value: string;
  /** The query, synonym, or relationship term found in the source value. */
  matchedTerm: string;
  kind: DiscoveryMatchKind;
  label: DiscoveryReasonLabel;
  /** Short, engine-owned copy that presentation components may render directly. */
  displayValue: string;
}

export interface DiscoveryMatch {
  presentation?: "match" | "suggestion" | "related";
  item: DiscoveryItem;
  score: number;
  reasons: DiscoveryMatchReason[];
}

export interface DiscoverySynonymAlias {
  value: string;
  match: "token" | "phrase" | "whole-query";
}

export interface DiscoverySynonymGroup {
  id: string;
  canonical: string;
  aliases: DiscoverySynonymAlias[];
}

export interface DiscoveryRelationship {
  id: string;
  query: string;
  terms: string[];
}

export interface GuidedDiscoveryPrompt {
  id: string;
  label: string;
  query: string;
}

export interface AdaptiveDiscoveryGroup {
  group: DiscoveryGroup;
  matches: DiscoveryMatch[];
  remainingCount: number;
}

export interface AdaptiveDiscoveryView {
  topMatch: DiscoveryMatch | null;
  groups: AdaptiveDiscoveryGroup[];
}
