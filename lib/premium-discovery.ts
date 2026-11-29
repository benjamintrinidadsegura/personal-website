import type { DiscoveryGroup, DiscoveryItem, DiscoveryMatch } from "@/types/discovery";

/** Filter presentation only: the existing engine owns relevance and order. */
export function premiumResults(items:DiscoveryItem[],matches:DiscoveryMatch[],query:string,group:DiscoveryGroup|null) {
 return (query.trim()?matches.map(match=>match.item):items).filter(item=>item.href&&(!group||item.group===group));
}
