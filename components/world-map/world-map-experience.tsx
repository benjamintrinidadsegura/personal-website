"use client";

import Image from "next/image";
import Link from "next/link";
import { CommunityNav } from "@/components/community/community-nav";
import { Fragment, useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from "react";

import { useLocale, useLocalizedHref } from "@/components/i18n/locale-context";
import { livingWorldCopy } from "@/data/i18n/living-world";
import { getWorldMapDictionary } from "@/data/i18n/world-map";
import {
  aggregateWorldMapCountries,
  bindWorldMapWheelZoom,
  calculateWorldMapProgress,
  centerWorldMapPoint,
  clampWorldMapOffset,
  clampWorldMapZoom,
  getWorldMapZoomLevel,
  matchesWorldMapFilters,
  relationshipKinds,
  WORLD_MAP_MAX_ZOOM,
  zoomWorldMapAt,
} from "@/lib/world-map";
import type {
  ProjectedWorldMapConnection,
  WorldMapFilter,
  WorldMapGeometry,
  WorldMapLocation,
  WorldMapRelationshipKind,
  WorldMapStage,
} from "@/types/world-map";

const relationshipFilters: readonly WorldMapRelationshipKind[] = ["interviewed", "team-up", "partner", "investor", "advertising-partner"];
const relationshipFilterOrder: readonly WorldMapRelationshipKind[] = [...relationshipFilters, "other"];
const categoryTone: Record<WorldMapRelationshipKind, string> = {
  interviewed: "border-[#35d0e5] bg-[#35d0e5] text-[#041018]",
  "team-up": "border-emerald-300 bg-emerald-300 text-[#04140d]",
  partner: "border-[#9bdff1] bg-[#9bdff1] text-[#041018]",
  investor: "border-blue-200 bg-[#1d4ed8] text-white",
  "advertising-partner": "border-fuchsia-300 bg-fuchsia-300 text-[#17061c]",
  other: "border-slate-200 bg-slate-200 text-[#071824]",
};
const categoryOutline: Record<WorldMapRelationshipKind, string> = {
  interviewed: "border-[#35d0e5]/50 text-[#8eeaf5]",
  "team-up": "border-emerald-300/50 text-emerald-200",
  partner: "border-[#9bdff1]/50 text-[#b9e8f5]",
  investor: "border-blue-300/60 text-blue-200",
  "advertising-partner": "border-fuchsia-300/50 text-fuchsia-200",
  other: "border-slate-300/50 text-slate-200",
};
const categoryGlyph: Record<WorldMapRelationshipKind, string> = {
  interviewed: "I",
  "team-up": "T",
  partner: "P",
  investor: "V",
  "advertising-partner": "A",
  other: "O",
};

function locationLabel(location: WorldMapLocation, copy: ReturnType<typeof getWorldMapDictionary>) {
  const country = copy.locations.countries[location.countryId];
  const city = location.cityId === "bremen"
    ? copy.locations.cities.bremen
    : location.cityId === "hamburg"
      ? copy.locations.cities.hamburg
      : location.cityId === "blieskastel"
        ? copy.locations.cities.blieskastel
      : null;
  const region = location.regionId === "siberia"
    ? copy.locations.regions.siberia
    : location.regionId === "frankfurt-rhine-main"
      ? copy.locations.regions["frankfurt-rhine-main"]
      : location.regionId === "wuerzburg-region"
        ? copy.locations.regions["wuerzburg-region"]
        : null;
  return city || region ? `${city ?? region}, ${country}` : country;
}

function placeLabel(location: WorldMapLocation, copy: ReturnType<typeof getWorldMapDictionary>) {
  if (location.cityId === "bremen") return copy.locations.cities.bremen;
  if (location.cityId === "hamburg") return copy.locations.cities.hamburg;
  if (location.cityId === "blieskastel") return copy.locations.cities.blieskastel;
  if (location.regionId === "frankfurt-rhine-main") return copy.locations.regions["frankfurt-rhine-main"];
  if (location.regionId === "wuerzburg-region") return copy.locations.regions["wuerzburg-region"];
  return copy.locations.countries[location.countryId];
}

const placeCalloutOffset: Record<string, { x: number; y: number }> = {
  "city-bremen-de": { x: -62, y: -58 },
  "city-hamburg-de": { x: 62, y: -58 },
  "city-blieskastel-de": { x: 0, y: 70 },
  "region-frankfurt-rhine-main-de": { x: -74, y: 12 },
  "region-wuerzburg-de": { x: 74, y: 28 },
};

const countryLabelOffset: Record<string, { x: number; y: number }> = {
  DE: { x: -16, y: 18 },
  EG: { x: 20, y: 20 },
  RU: { x: 0, y: 0 },
};

const placeLabelOffset: Record<string, { x: number; y: number }> = {
  "city-bremen-de": { x: -92, y: -58 },
  "city-hamburg-de": { x: 76, y: -56 },
  "city-blieskastel-de": { x: 88, y: 38 },
  "region-frankfurt-rhine-main-de": { x: -80, y: 24 },
  "region-wuerzburg-de": { x: 72, y: 76 },
};

const mapLabelTextShadow = "-1px -1px 0 #031019, 1px -1px 0 #031019, -1px 1px 0 #031019, 1px 1px 0 #031019, 0 2px 6px #031019";

// Offsets separate 44px controls in screen space. Leaders preserve the actual
// projected geography instead of implying that the displaced control is a place.
function MapPinAnchor({ point, offset, geometry, zoom }: {
  point: { x: number; y: number };
  offset: { x: number; y: number };
  geometry: Pick<WorldMapGeometry, "width" | "height">;
  zoom: number;
}) {
  return <svg aria-hidden="true" data-map-pin-anchor width="1" height="1" className="pointer-events-none absolute overflow-visible" style={{ left: `${point.x / geometry.width * 100}%`, top: `${point.y / geometry.height * 100}%` }}>
    <line x1="0" y1="0" x2={offset.x / zoom} y2={offset.y / zoom} stroke="#9bdff1" strokeOpacity="0.55" strokeWidth={1 / zoom} />
    <circle cx="0" cy="0" r={2 / zoom} fill="#9bdff1" />
  </svg>;
}

function stageFill(stage: WorldMapStage | undefined) {
  if (stage === "growing") return "rgba(72,145,222,.48)";
  if (stage === "presence") return "rgba(53,208,229,.38)";
  if (stage === "discovered") return "rgba(53,208,229,.22)";
  return "#0c2a35";
}

function FilterIcon({ kind }: { kind: WorldMapRelationshipKind }) {
  const shape = kind === "interviewed"
    ? "rounded-full"
    : kind === "partner"
      ? "rotate-45 rounded-[0.2rem]"
      : kind === "team-up"
        ? "[clip-path:polygon(25%_0,75%_0,100%_50%,75%_100%,25%_100%,0_50%)]"
        : kind === "advertising-partner"
          ? "rounded-full px-1"
          : "rounded-[0.1rem] ring-1 ring-inset ring-white/40";
  return (
    <span aria-hidden="true" className={`grid h-5 min-w-5 shrink-0 place-items-center border text-[9px] font-black ${categoryTone[kind]} ${shape}`}>
      <span className={kind === "partner" ? "-rotate-45" : ""}>{categoryGlyph[kind]}</span>
    </span>
  );
}

export function ContextCard({
  connection,
  compact = false,
  onClose,
  onSelect,
  peers,
}: {
  connection: ProjectedWorldMapConnection | null;
  compact?: boolean;
  onClose?: () => void;
  onSelect: (id: string) => void;
  peers: readonly ProjectedWorldMapConnection[];
}) {
  const locale = useLocale();
  const href = useLocalizedHref();
  const copy = getWorldMapDictionary(locale);

  if (!connection) {
    return (
      <aside aria-live="polite" aria-labelledby="context-card-title" className="min-h-80 rounded-[1.75rem] border border-white/10 bg-[#071824]/88 p-6 sm:p-8">
        <p className="font-mono text-[10px] font-black uppercase tracking-[0.22em] text-[#35d0e5]">{copy.context.eyebrow}</p>
        <h2 id="context-card-title" className="mt-5 text-3xl font-black text-white">{copy.context.emptyTitle}</h2>
        <p className="mt-4 leading-7 text-slate-400">{copy.context.emptyBody}</p>
      </aside>
    );
  }

  const kinds = relationshipKinds(connection);
  return (
    <aside aria-live="polite" aria-labelledby="context-card-title" className={`living-panel overflow-hidden shadow-2xl shadow-black/20 ${compact ? "world-map-context-card-compact" : ""}`}>
      {!compact && connection.entity.image ? (
        <div className="relative h-36 overflow-hidden border-b border-white/10 sm:h-44 lg:h-36">
          <Image src={connection.entity.image.src} alt={connection.entity.image.alt} fill sizes="(max-width: 1024px) 100vw, 30vw" className="object-cover" />
          <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#071824] via-transparent to-transparent" />
        </div>
      ) : !compact ? (
        <div aria-hidden="true" className="grid h-24 place-items-center border-b border-white/10 bg-[radial-gradient(circle_at_center,rgba(53,208,229,0.18),transparent_65%)] font-mono text-4xl font-black text-[#35d0e5]/35">
          {connection.entity.name.split(" ").map((part) => part[0]).join("").slice(0, 2)}
        </div>
      ) : null}
      <div className={compact ? "world-map-context-header" : "flex items-start justify-between gap-4 px-6 pt-6 sm:px-8"}>
          <p className="font-mono text-[10px] font-black uppercase tracking-[0.22em] text-[#35d0e5]">{copy.context.eyebrow} <span aria-hidden="true">·</span> {copy.selectedPin}</p>
          {onClose ? <button type="button" onClick={onClose} aria-label={copy.context.close} className="grid size-11 shrink-0 place-items-center rounded-full border border-white/15 text-xl text-white hover:border-[#35d0e5] focus-visible:outline-2 focus-visible:outline-[#35d0e5]">×</button> : null}
        </div>
      <div className={compact ? "world-map-context-body" : "p-6 sm:p-8"}>
        <div className="flex flex-wrap items-center gap-4">
          {compact && connection.entity.image ? (
            <Image src={connection.entity.image.src} alt={connection.entity.image.alt} width={96} height={54} className="aspect-video rounded-md object-cover" />
          ) : null}
          <h2 id="context-card-title" tabIndex={-1} className="text-3xl leading-tight text-white">{connection.entity.name}</h2>
        </div>
        {connection.currentLocation.context === "public-professional-context" || connection.currentLocation.context === "business-context" ? (
          <p className="mt-3 inline-flex min-h-8 items-center rounded-full border border-amber-300/40 bg-amber-300/[0.06] px-3 font-mono text-[9px] font-black uppercase tracking-[0.12em] text-amber-200">
            {connection.currentLocation.context === "business-context" ? copy.context.businessContext : copy.context.publicProfessionalContext}
          </p>
        ) : null}

        {peers.length > 1 ? (
          <div className="mt-6 border-t border-white/10 pt-5">
            <p className="font-mono text-[10px] uppercase tracking-[0.17em] living-muted">{copy.entriesAtLocation}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {peers.map((peer) => (
                <button key={peer.id} type="button" onClick={() => onSelect(peer.id)} aria-pressed={peer.id === connection.id} className="min-h-11 rounded-full border border-white/15 px-4 text-sm font-bold text-white focus-visible:outline-2 focus-visible:outline-[#35d0e5] aria-pressed:border-[#35d0e5]">
                  {peer.entity.name}
                </button>
              ))}
            </div>
          </div>
        ) : null}

        <dl className="mt-7 grid gap-6 border-t border-white/10 pt-6 sm:grid-cols-2 lg:grid-cols-1">
          <div>
            <dt className="font-mono text-[10px] uppercase tracking-[0.17em] living-muted">{connection.currentLocation.context === "business-context" ? copy.context.businessContext : copy.context.current}</dt>
            <dd className="mt-2 font-black text-white">{locationLabel(connection.currentLocation, copy)}</dd>
            <dd className="mt-2 text-xs leading-5 living-muted">{copy.context.provenance[connection.currentLocation.provenance]}</dd>
            <dd className="mt-1 text-xs leading-5 living-muted">{copy.context.representativePoint}</dd>
          </div>
          {connection.origin ? (
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-[0.17em] living-muted">{copy.context.origin}</dt>
              <dd className="mt-2 font-black text-white">{locationLabel(connection.origin, copy)}</dd>
              <dd className="mt-2 text-xs leading-5 living-muted">{copy.context.provenance[connection.origin.provenance]}</dd>
            </div>
          ) : null}
          <div className="sm:col-span-2 lg:col-span-1">
            <dt className="font-mono text-[10px] uppercase tracking-[0.17em] living-muted">{copy.context.connectedThrough}</dt>
            <dd className="mt-3 grid gap-3">
              {kinds.map((kind) => (
                <span key={kind} className="flex items-start gap-3 text-sm leading-6 text-slate-300">
                  <FilterIcon kind={kind} />
                  <span><strong className="text-white">{copy.categories[kind].short}</strong> — {copy.categories[kind].description}</span>
                </span>
              ))}
            </dd>
          </div>
          <div className="sm:col-span-2 lg:col-span-1">
            <dt className="font-mono text-[10px] uppercase tracking-[0.17em] living-muted">{copy.context.why}</dt>
            <dd className="mt-2 leading-7 text-slate-300">{connection.entity.description}</dd>
          </div>
        </dl>

        <div className="mt-7 border-t border-white/10 pt-6">
          <p className="font-mono text-[10px] uppercase tracking-[0.17em] living-muted">{copy.context.related}</p>
          <div className="mt-3 grid gap-2">
            {connection.contentLinks.map((link) => link.external ? (
              <a key={link.id} href={link.href} target="_blank" rel="noopener noreferrer" aria-label={`${copy.context.openExternal}: ${link.label}`} className="flex min-h-11 items-center justify-between gap-4 rounded-xl border border-white/10 px-4 py-3 text-sm font-bold text-slate-200 hover:border-[#35d0e5]/50 focus-visible:outline-2 focus-visible:outline-[#35d0e5]">
                <span>{link.label}</span><span aria-hidden="true" className="text-[#35d0e5]">↗</span>
              </a>
            ) : (
              <Link key={link.id} href={href(link.href)} aria-label={`${copy.context.openStory}: ${link.label}`} className="flex min-h-11 items-center justify-between gap-4 rounded-xl border border-white/10 px-4 py-3 text-sm font-bold text-slate-200 hover:border-[#35d0e5]/50 focus-visible:outline-2 focus-visible:outline-[#35d0e5]">
                <span>{link.label}</span><span aria-hidden="true" className="text-[#35d0e5]">→</span>
              </Link>
            ))}
          </div>
        </div>

        {connection.publicContacts.length > 0 ? (
          <div className="mt-7 border-t border-white/10 pt-6">
            <p className="font-mono text-[10px] uppercase tracking-[0.17em] living-muted">{copy.context.contact}</p>
            <div className="mt-3 flex flex-wrap gap-2">{connection.publicContacts.map((contact) => <a key={contact.id} href={contact.href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center rounded-full border border-white/15 px-4 font-bold text-white">{contact.label} ↗</a>)}</div>
          </div>
        ) : null}
      </div>
    </aside>
  );
}

export function WorldMapExperience({ geometry, children }: { geometry: WorldMapGeometry; children?: ReactNode }) {
  const locale = useLocale();
  const href = useLocalizedHref();
  const copy = getWorldMapDictionary(locale);
  const [filters, setFilters] = useState<WorldMapRelationshipKind[]>([]);
  const journeyCopy = livingWorldCopy[locale];
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [mapInteractionActive, setMapInteractionActive] = useState(false);
  const drag = useRef<{ pointerId: number; x: number; y: number; ox: number; oy: number } | null>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const pinch = useRef<{ distance: number; zoom: number; offset: { x: number; y: number } } | null>(null);
  const mapViewport = useRef<HTMLDivElement | null>(null);
  const detailOpener = useRef<HTMLElement | null>(null);

  const matchingConnections = useMemo(() => geometry.connections.filter((connection) => matchesWorldMapFilters(connection, filters)), [filters, geometry.connections]);
  const availableRelationshipFilters = useMemo(() => relationshipFilterOrder.filter((kind) => geometry.connections.some((connection) => connection.relationships.some((relationship) => relationship.kind === kind))), [geometry.connections]);
  const quickFilters: readonly WorldMapFilter[] = ["all", ...availableRelationshipFilters];
  const progress = useMemo(() => calculateWorldMapProgress(matchingConnections), [matchingConnections]);
  const countryProgress = useMemo(() => aggregateWorldMapCountries(matchingConnections, "all"), [matchingConnections]);
  const zoomLevel = getWorldMapZoomLevel(zoom);
  const selected = geometry.connections.find(({ id }) => id === selectedId && matchingConnections.some((entry) => entry.id === id)) ?? null;
  const selectedPeers = selected ? matchingConnections.filter(({ currentLocation }) => currentLocation.id === selected.currentLocation.id) : [];

  const locationGroups = useMemo(() => {
    const groups = new Map<string, ProjectedWorldMapConnection[]>();
    for (const connection of matchingConnections) {
      groups.set(connection.currentLocation.id, [...(groups.get(connection.currentLocation.id) ?? []), connection]);
    }
    return [...groups.values()];
  }, [matchingConnections]);

  const viewportSize = useCallback(() => {
    const rect = mapViewport.current?.getBoundingClientRect();
    return rect ? { width: Math.max(rect.width, 1), height: Math.max(rect.height, 1) } : null;
  }, []);

  const setMapZoom = useCallback((next: number, nextOrigin = { x: 50, y: 50 }) => {
    const bounded = clampWorldMapZoom(next);
    const size = viewportSize();
    if (size) setOffset((current) => zoomWorldMapAt(current, zoom, bounded, nextOrigin, size));
    setZoom(bounded);
    if (bounded === 1) {
      setOffset({ x: 0, y: 0 });
    }
  }, [viewportSize, zoom]);

  useEffect(() => {
    const viewport = mapViewport.current;
    if (!viewport) return;
    return bindWorldMapWheelZoom(viewport, ({ delta, origin: nextOrigin }) => {
      if (window.matchMedia("(pointer: coarse)").matches) return false;
      const nextZoom = clampWorldMapZoom(zoom + delta);
      if (nextZoom !== zoom) setMapZoom(nextZoom, nextOrigin);
      return true;
    });
  }, [setMapZoom, zoom]);

  const selectConnection = useCallback((connection: ProjectedWorldMapConnection, recenter = false, size?: { width: number; height: number }) => {
    setSelectedId(connection.id);
    if (recenter || zoom < 1.45) {
      const nextZoom = Math.max(2.05, zoom);
      setZoom(nextZoom);
      if (size) setOffset(centerWorldMapPoint(connection.point, geometry, size, nextZoom));
    }
  }, [geometry, zoom]);

  const closeDetail = useCallback(() => {
    setSelectedId(null);
    window.requestAnimationFrame(() => {
      const opener = detailOpener.current;
      if (opener?.isConnected) opener.focus();
      else mapViewport.current?.focus();
      detailOpener.current = null;
    });
  }, []);

  const moveMap = useCallback((next: { x: number; y: number }) => {
    const size = viewportSize();
    setOffset(size ? clampWorldMapOffset(next, size, zoom) : next);
  }, [viewportSize, zoom]);

  const resetMap = () => {
    setSelectedId(null);
    setMapInteractionActive(false);
    setZoom(1);
    setOffset({ x: 0, y: 0 });
  };

  const chooseFilter = (next: WorldMapFilter) => {
    setFilters((current) => next === "all" ? [] : current.includes(next) ? current.filter((kind) => kind !== next) : [...current, next]);
    setSelectedId(null);
  };

  const openDetail = useCallback((id: string, opener: HTMLElement) => {
    const connection = matchingConnections.find((entry) => entry.id === id);
    if (!connection) return;
    detailOpener.current = opener;
    selectConnection(connection, true, viewportSize() ?? undefined);
    window.requestAnimationFrame(() => {
      const viewport = mapViewport.current;
      const heading = viewport?.querySelector<HTMLElement>("#context-card-title");
      if (!viewport || !heading) return;
      if (!viewport.contains(opener)) {
        viewport.scrollIntoView({
          behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
          block: "center",
        });
      }
      heading.focus({ preventScroll: true });
    });
  }, [matchingConnections, selectConnection, viewportSize]);

  const openPin = (event: MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    openDetail(event.currentTarget.value, event.currentTarget);
  };

  const progressStats = [
    [progress.uniqueRelationships, copy.progress.relationships],
    [progress.uniqueEntities, copy.progress.people],
    [progress.discoveredCities, copy.progress.cities],
    [progress.discoveredCountries, copy.progress.countries],
    [progress.continentsWithPresence, copy.progress.continents],
    [progress.categoryCount, copy.progress.diversity],
  ] as const;

  const semanticTrail = [
    copy.semantic.world,
    ...(zoomLevel !== "world" ? selected ? [copy.locations.continents[selected.currentLocation.continentId], copy.locations.countries[selected.currentLocation.countryId]] : [copy.semantic.country] : []),
    ...(zoomLevel === "city" ? [selected ? placeLabel(selected.currentLocation, copy) : copy.semantic.city] : []),
  ].join(" → ");

  return (
    <div className="living-world living-map relative overflow-hidden px-4 pb-24 pt-28 sm:px-8 sm:pt-36">
      <div className="relative mx-auto max-w-[90rem]">
        <nav aria-label={copy.breadcrumb} className="font-mono text-xs text-slate-400"><ol className="flex items-center gap-2"><li><Link href={href("/")} className="inline-flex min-h-11 items-center hover:text-white">Digital HQ</Link></li><li aria-hidden="true">/</li><li aria-current="page" className="text-[#35d0e5]">{copy.breadcrumb}</li></ol></nav>

        <CommunityNav locale={locale} current="/world" /><header className="world-atlas-opening grid min-w-0 gap-3 border-b border-white/15 py-2 lg:grid-cols-[1fr_0.8fr] lg:items-end">
          <div><p className="font-mono text-xs font-black uppercase tracking-[0.28em] text-[#35d0e5]">Connection Map · {copy.eyebrow}</p><h1 className="living-title mt-2 max-w-5xl text-[clamp(2rem,4vw,3.55rem)] tracking-[-0.055em]">{copy.title}</h1></div>
          <div className="border-l-2 border-[#9bdff1] pl-6 sm:pl-8"><p className="text-base font-bold leading-6 text-white sm:text-lg">{copy.subtitle}</p><p className="mt-2 text-sm leading-6 living-muted">{copy.privacyNote}</p></div>
        </header>

        <section aria-labelledby="map-title" className="pb-14 pt-3 sm:pb-20">
          <div className="min-w-0">
            <div className="min-w-0">
              <div className="flex flex-col gap-3 border-b border-white/10 pb-3 xl:flex-row xl:items-end xl:justify-between">
                <div><h2 id="map-title" className="text-xl font-black text-white sm:text-2xl">{copy.mapTitle}</h2><p id="map-instructions" className="mt-3 max-w-3xl text-sm leading-6 text-slate-400">{copy.mapInstructions}</p><p role="status" className="mt-3 font-mono text-[10px] font-black uppercase tracking-[0.16em] text-[#35d0e5]">{copy.semantic.view}: {semanticTrail}</p></div>
                <div className="flex flex-wrap gap-2" aria-label={copy.mapTitle}>
                  <button type="button" onClick={() => { setMapInteractionActive(true); setMapZoom(zoom + 0.5); }} disabled={zoom >= WORLD_MAP_MAX_ZOOM} aria-label={copy.zoomIn} className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-white/15 text-xl font-black text-white hover:border-[#35d0e5] focus-visible:outline-2 focus-visible:outline-[#35d0e5] disabled:opacity-30">+</button>
                  <button type="button" onClick={() => setMapZoom(zoom - 0.5)} disabled={zoom <= 1} aria-label={copy.zoomOut} className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-white/15 text-xl font-black text-white hover:border-[#35d0e5] focus-visible:outline-2 focus-visible:outline-[#35d0e5] disabled:opacity-30">−</button>
                  <button type="button" onClick={resetMap} className="min-h-11 rounded-full border border-white/15 px-4 font-mono text-[10px] font-black uppercase tracking-[0.12em] text-slate-300 hover:border-[#35d0e5] focus-visible:outline-2 focus-visible:outline-[#35d0e5]">{copy.resetMap}</button>
                </div>
              </div>

              <section aria-labelledby="filter-title" className="living-panel world-map-filter-bar mt-3">
                <h3 id="filter-title" className="text-xl text-white">{copy.filtersTitle}</h3>
                <p className="mt-1 text-sm leading-5 text-slate-300">{copy.filtersDescription}</p>
                {availableRelationshipFilters.length > 0 ? <><p id="map-filter-help" className="mt-2 text-sm living-muted">{journeyCopy.filtersHelp}</p><label className="mt-2 flex max-w-sm flex-wrap items-center gap-2 text-sm text-slate-200">{copy.categorySelect}<select aria-describedby="map-filter-help" value={filters.length === 1 ? filters[0] : filters.length ? "combined" : "all"} onChange={(event) => { setFilters(event.target.value === "all" ? [] : [event.target.value as WorldMapRelationshipKind]); setSelectedId(null); }} className="min-h-12 min-w-0 rounded-xl border border-white/25 bg-[#081b2d] px-3 text-white"><option value="all">{copy.all}</option>{filters.length > 1 ? <option value="combined" disabled>{journeyCopy.combinedFilters}</option> : null}{availableRelationshipFilters.map((kind) => <option key={kind} value={kind}>{copy.categories[kind].label}</option>)}</select></label></> : null}
                <div className="mt-3 flex flex-wrap gap-2">
                  {quickFilters.map((item) => (
                    <button key={item} type="button" aria-pressed={item === "all" ? filters.length === 0 : filters.includes(item)} onClick={() => chooseFilter(item)}
                      className="world-map-filter inline-flex min-h-11 items-center gap-2 rounded-full border border-white/20 px-4 text-sm font-bold text-slate-100">
                      {item === "all" ? copy.all : <><FilterIcon kind={item} />{copy.categories[item].label}</>}
                    </button>
                  ))}
                </div>
                <p role="status" className="living-meta mt-3 text-xs">{matchingConnections.length} / {geometry.connections.length} {copy.semantic.aggregate}</p>
              </section>
              <a href="#map-list-title" className="living-link mt-3">{copy.list.title}<span aria-hidden="true">↓</span></a>
              <div className="world-map-stage mt-2">
                <div className="mb-3 grid gap-2 lg:hidden">
                  <p role="status" className="font-mono text-[10px] font-black uppercase tracking-[0.13em] text-slate-400">{mapInteractionActive ? copy.releaseMap : copy.activateMap}</p>
                  <button type="button" data-map-interaction-toggle aria-pressed={mapInteractionActive} onClick={() => setMapInteractionActive((active) => !active)} className="min-h-11 w-full rounded-full border border-[#35d0e5]/50 px-4 py-2 text-xs font-black leading-5 text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#35d0e5]">{mapInteractionActive ? copy.releaseMap : copy.activateMap}</button>
                </div>
                <div
                  ref={mapViewport}
                  role="group"
                  tabIndex={0}
                  aria-label={copy.mapAria}
                  aria-describedby="map-instructions"
                  data-map-interaction={mapInteractionActive ? "active" : "passive"}
                  data-map-selection={selected ? "selected" : "empty"}
                  className={`world-map-viewport relative w-full overflow-hidden rounded-[1rem] border border-white/10 bg-[radial-gradient(circle_at_50%_45%,rgba(53,208,229,0.07),transparent_60%)] cursor-grab focus-visible:outline-2 focus-visible:outline-[#35d0e5] active:cursor-grabbing ${mapInteractionActive ? "touch-none" : "touch-pan-y"}`}
                  onKeyDown={(event) => {
                    const step = 28;
                    if (event.key === "Escape") { if (selected) closeDetail(); else setMapInteractionActive(false); event.preventDefault(); return; }
                    if (event.target !== event.currentTarget) return;
                    if (event.key === "Home") { resetMap(); event.preventDefault(); return; }
                    if (event.key === "+" || event.key === "=") { setMapInteractionActive(true); setMapZoom(zoom + 0.5); }
                    else if (event.key === "-") setMapZoom(zoom - 0.5);
                    else if (event.key === "ArrowLeft" && zoom > 1) moveMap({ ...offset, x: offset.x + step });
                    else if (event.key === "ArrowRight" && zoom > 1) moveMap({ ...offset, x: offset.x - step });
                    else if (event.key === "ArrowUp" && zoom > 1) moveMap({ ...offset, y: offset.y + step });
                    else if (event.key === "ArrowDown" && zoom > 1) moveMap({ ...offset, y: offset.y - step });
                    else return;
                    event.preventDefault();
                  }}
                  onPointerDown={(event) => {
                    if ((event.target as HTMLElement).closest("button") || (event.pointerType === "touch" && !mapInteractionActive)) return;
                    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
                    if (pointers.current.size === 2) {
                      const [first, second] = [...pointers.current.values()];
                      pinch.current = { distance: Math.hypot(second.x - first.x, second.y - first.y), zoom, offset };
                      drag.current = null;
                    } else {
                      drag.current = { pointerId: event.pointerId, x: event.clientX, y: event.clientY, ox: offset.x, oy: offset.y };
                    }
                    setDragging(true);
                    event.currentTarget.setPointerCapture(event.pointerId);
                  }}
                  onPointerMove={(event) => {
                    if (pointers.current.has(event.pointerId)) pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
                    if (pinch.current && pointers.current.size >= 2) {
                      const [first, second] = [...pointers.current.values()];
                      const distance = Math.hypot(second.x - first.x, second.y - first.y);
                      const rect = mapViewport.current?.getBoundingClientRect();
                      if (!rect) return;
                      const nextZoom = clampWorldMapZoom(pinch.current.zoom * (distance / Math.max(pinch.current.distance, 1)));
                      const nextOrigin = { x: (((first.x + second.x) / 2 - rect.left) / rect.width) * 100, y: (((first.y + second.y) / 2 - rect.top) / rect.height) * 100 };
                      setZoom(nextZoom);
                      setOffset(zoomWorldMapAt(pinch.current.offset, pinch.current.zoom, nextZoom, nextOrigin, { width: rect.width, height: rect.height }));
                      setDragging(true);
                      return;
                    }
                    if (!drag.current || drag.current.pointerId !== event.pointerId) return;
                    moveMap({ x: drag.current.ox + event.clientX - drag.current.x, y: drag.current.oy + event.clientY - drag.current.y });
                  }}
                  onPointerUp={(event) => { pointers.current.delete(event.pointerId); if (pointers.current.size < 2) pinch.current = null; if (drag.current?.pointerId === event.pointerId) drag.current = null; setDragging(false); }}
                  onPointerCancel={(event) => { pointers.current.delete(event.pointerId); pinch.current = null; drag.current = null; setDragging(false); }}
                >
                  {!selected && zoom === 1 ? <div className="pointer-events-none absolute bottom-3 left-3 z-20 rounded-full border border-[#35d0e5]/35 bg-[#04141f]/90 px-3 py-2 font-mono text-[9px] font-black uppercase tracking-[0.12em] text-[#9debf4] shadow-xl">{copy.activateMap}</div> : null}
                  <div data-map-transform className={`absolute inset-0 ${dragging ? "transition-none" : "transition-transform duration-200 ease-out motion-reduce:transition-none"}`} style={{ transform: `translate3d(${offset.x}px, ${offset.y}px, 0) scale(${zoom})`, transformOrigin: "50% 50%" }}>
                    <div className="world-map-plane" style={{ "--map-ratio": geometry.width / geometry.height } as CSSProperties}>
                      <svg viewBox={`0 0 ${geometry.width} ${geometry.height}`} role="img" aria-label={copy.mapAria} className="absolute inset-0 h-full w-full">
                        <path d={geometry.spherePath} fill="#061923" stroke="rgba(148,163,184,.16)" strokeWidth="1" />
                        <path d={geometry.landPath} fill="#15374a" stroke="rgba(89,201,220,.45)" strokeWidth="1" />
                        {geometry.countries.map((country) => {
                          const summary = countryProgress.find(({ id }) => id === country.id);
                          return <path key={country.id} d={country.path} fill={stageFill(summary?.stage)} stroke={summary ? "rgba(142,234,245,.9)" : "rgba(148,163,184,.18)"} strokeWidth={summary ? 1.8 : 0.8} vectorEffect="non-scaling-stroke" className="transition-colors motion-reduce:transition-none" />;
                        })}
                        <path d={geometry.borderPath} fill="none" stroke="#5c859c" strokeWidth=".85" vectorEffect="non-scaling-stroke" />
                      </svg>

                      <div aria-hidden="true" data-map-country-labels className="absolute inset-0 z-[8]">
                        {geometry.countries.map((country) => {
                          const baseOffset = countryLabelOffset[country.id] ?? { x: 0, y: 0 };
                          const labelOffset = zoom >= 1.6
                            ? country.id === "DE"
                              ? { x: 0, y: 126 }
                              : country.id === "RU"
                                ? { x: 0, y: 32 }
                                : baseOffset
                            : baseOffset;
                          return (
                            <span
                              key={country.id}
                              data-map-country-label={country.id}
                              className="world-map-country-label"
                              style={{
                                position: "absolute",
                                left: `calc(${(country.point.x / geometry.width) * 100}% + ${labelOffset.x / zoom}px)`,
                                top: `calc(${(country.point.y / geometry.height) * 100}% + ${labelOffset.y / zoom}px)`,
                                transform: `translate(-50%, -50%) scale(${1 / zoom})`,
                                transformOrigin: "center",
                                pointerEvents: "none",
                                color: "#8da3b1",
                                fontFamily: 'ui-monospace, SFMono-Regular, Consolas, "Liberation Mono", monospace',
                                fontSize: "10px",
                                fontWeight: 850,
                                lineHeight: 1,
                                letterSpacing: ".12em",
                                textTransform: "uppercase",
                                textShadow: mapLabelTextShadow,
                                whiteSpace: "nowrap",
                              }}
                            >
                              {copy.locations.countries[country.id]}
                            </span>
                          );
                        })}
                      </div>
                      {zoom >= 1.6 ? (
                        <div aria-hidden="true" data-map-place-labels data-label-zoom={zoomLevel} className="absolute inset-0 z-10">
                          {locationGroups.map((group) => {
                            const connection = group[0];
                            const location = connection.currentLocation;
                            if (!location.cityId && !location.regionId) return null;
                            const labelOffset = placeLabelOffset[location.id] ?? { x: 0, y: 22 };
                            return (
                              <span
                                key={location.id}
                                data-map-place-label={location.id}
                                className="world-map-place-label"
                                style={{
                                  position: "absolute",
                                  left: `calc(${(connection.point.x / geometry.width) * 100}% + ${labelOffset.x / zoom}px)`,
                                  top: `calc(${(connection.point.y / geometry.height) * 100}% + ${labelOffset.y / zoom}px)`,
                                  transform: `translate(-50%, -50%) scale(${1 / zoom})`,
                                  transformOrigin: "center",
                                  pointerEvents: "none",
                                  border: "1px solid rgba(142, 234, 245, .16)",
                                  borderRadius: "999px",
                                  background: "rgba(3, 16, 25, .82)",
                                  color: "#d5e5eb",
                                  fontSize: "11px",
                                  fontWeight: 850,
                                  lineHeight: 1,
                                  letterSpacing: ".025em",
                                  padding: ".22rem .38rem",
                                  textShadow: mapLabelTextShadow,
                                  whiteSpace: "nowrap",
                                }}
                              >
                                {placeLabel(location, copy)}
                              </span>
                            );
                          })}
                        </div>
                      ) : null}

                      {zoom < 1.75 ? locationGroups.map((group) => {
                        const point = group[0].point;
                        const label = locationLabel(group[0].currentLocation, copy);
                        const shortLabel = placeLabel(group[0].currentLocation, copy);
                        const callout = placeCalloutOffset[group[0].currentLocation.id] ?? { x: 0, y: 0 };
                        return (
                          <Fragment key={group[0].currentLocation.id}>
                          <MapPinAnchor point={point} offset={callout} geometry={geometry} zoom={zoom} />
                          <button key={group[0].currentLocation.id} type="button" value={group[0].id} onClick={openPin} aria-controls={selected ? "world-map-context" : undefined} aria-pressed={selected?.currentLocation.id === group[0].currentLocation.id} aria-label={`${label}; ${group.length} ${copy.entriesAtLocation}`} className="world-map-pin world-map-pin-cluster" style={{ left: `calc(${(point.x / geometry.width) * 100}% + ${callout.x / zoom}px)`, top: `calc(${(point.y / geometry.height) * 100}% + ${callout.y / zoom}px)`, transform: `scale(${1 / zoom}) translate(-50%, -50%)` }}>
                            <span aria-hidden="true">{group.length}</span>
                            <span className="world-map-pin-tooltip">{shortLabel}</span>
                          </button>
                          </Fragment>
                        );
                      }) : null}

                      {zoom >= 1.75 ? locationGroups.flatMap((group) => group.map((connection, index) => {
                        const kinds = relationshipKinds(connection);
                        const primary = kinds[0];
                        const angle = (index / Math.max(group.length, 1)) * Math.PI * 2;
                        const spread = group.length > 1 ? 25 : 0;
                        const callout = placeCalloutOffset[connection.currentLocation.id] ?? { x: 0, y: 0 };
                        const offset = { x: callout.x + Math.cos(angle) * spread, y: callout.y + Math.sin(angle) * spread };
                        return (
                          <Fragment key={connection.id}>
                          <MapPinAnchor point={connection.point} offset={offset} geometry={geometry} zoom={zoom} />
                          <button key={connection.id} type="button" value={connection.id} onClick={openPin} aria-controls={selected ? "world-map-context" : undefined} aria-pressed={selected?.id === connection.id} aria-label={`${selected?.id === connection.id ? `${copy.selectedPin}: ` : ""}${copy.pinFor} ${connection.entity.name}, ${locationLabel(connection.currentLocation, copy)}; ${kinds.map((kind) => copy.categories[kind].label).join(", ")}`} className={`world-map-pin ${categoryTone[primary]} ${primary === "interviewed" || primary === "advertising-partner" ? "rounded-full" : primary === "partner" ? "rotate-45 rounded-[0.3rem]" : primary === "team-up" ? "rounded-xl" : "rounded-[0.1rem]"}`} style={{ left: `calc(${(connection.point.x / geometry.width) * 100}% + ${offset.x / zoom}px)`, top: `calc(${(connection.point.y / geometry.height) * 100}% + ${offset.y / zoom}px)`, transform: `scale(${1 / zoom}) translate(-50%, -50%)` }}>
                            <span className={primary === "partner" ? "-rotate-45" : ""}>{selected?.id === connection.id ? "✓" : categoryGlyph[primary]}</span>
                            <span className={`world-map-pin-tooltip ${primary === "partner" ? "-rotate-45" : ""}`}>{connection.entity.name}</span>
                          </button>
                          </Fragment>
                        );
                      })) : null}
                    </div>
                  </div>
                  {selected ? (
                    <div id="world-map-context" data-map-selection="selected" className="world-map-detail living-enter" onPointerDown={(event) => event.stopPropagation()}>
                      <ContextCard
                        compact
                        connection={selected}
                        peers={selectedPeers}
                        onClose={closeDetail}
                        onSelect={(id) => {
                          const connection = geometry.connections.find((entry) => entry.id === id);
                          if (connection) selectConnection(connection);
                        }}
                      />
                    </div>
                  ) : null}
                </div>
              </div>

            </div>

          </div>
        </section>

        <section aria-labelledby="progress-title" className="border-y border-white/15 py-16 sm:py-20">
          <div className="grid min-w-0 grid-cols-1 gap-10 lg:grid-cols-[0.7fr_1.3fr]">
            <div><p className="font-mono text-xs font-black uppercase tracking-[0.2em] text-[#9bdff1]">{copy.progress.eyebrow}</p><h2 id="progress-title" className="mt-5 text-4xl font-black leading-none text-white sm:text-6xl">{copy.progress.title}</h2><p className="mt-6 leading-7 text-slate-400">{copy.progress.description}</p><p className="mt-5 border-l-2 border-[#35d0e5] pl-4 text-sm leading-6 text-slate-300">{copy.progress.legend}</p></div>
            <div><dl className="grid grid-cols-2 border-l border-t border-white/10 sm:grid-cols-3">{progressStats.map(([value, label]) => <div key={label} className="min-h-36 border-b border-r border-white/10 p-5 sm:p-6"><dt className="font-mono text-[10px] uppercase tracking-[0.14em] living-muted">{label}</dt><dd className="mt-6 text-4xl font-black text-white">{value}</dd></div>)}</dl><p className="mt-5 text-sm leading-6 living-muted">{copy.progress.sparse}</p></div>
          </div>
        </section>

        <section aria-labelledby="map-list-title" className="py-16 sm:py-20">
          <div className="grid min-w-0 grid-cols-1 gap-9 lg:grid-cols-[0.42fr_1fr]">
            <div><h2 id="map-list-title" tabIndex={-1} className="mt-5 text-4xl font-black text-white sm:text-5xl">{copy.list.title}</h2><p className="mt-5 leading-7 text-slate-400">{copy.list.description}</p></div>
            <div>
              {matchingConnections.length === 0 ? <p role="status" className="mb-5 rounded-xl border border-[#9bdff1]/30 bg-[#9bdff1]/[0.04] p-5 text-sm font-bold text-slate-200">{copy.list.empty}</p> : null}
              <ul className="border-t border-white/15">{geometry.connections.map((connection) => { const active = matchesWorldMapFilters(connection, filters); const kinds = relationshipKinds(connection); return <li key={connection.id} className={`grid gap-4 border-b border-white/10 py-5 transition sm:grid-cols-[1fr_auto] sm:items-center motion-reduce:transition-none ${active ? "" : "bg-white/[0.025]"}`}><div><p className="text-xl font-black text-white">{connection.entity.name}</p><p className="mt-1 text-sm text-slate-400">{locationLabel(connection.currentLocation, copy)}</p>{connection.origin ? <p className="mt-1 text-xs living-muted">{copy.context.origin}: {locationLabel(connection.origin, copy)}</p> : null}<div className="mt-3 flex flex-wrap gap-2">{kinds.map((kind) => <span key={kind} className={`inline-flex items-center gap-2 rounded-full border px-2.5 py-1 font-mono text-[9px] font-black uppercase tracking-[0.12em] ${categoryOutline[kind]}`}><FilterIcon kind={kind} />{copy.categories[kind].short}</span>)}</div></div><button type="button" disabled={!active} onClick={(event) => openDetail(connection.id, event.currentTarget)} className="min-h-11 rounded-full border border-white/15 px-5 text-sm font-black text-white hover:border-[#35d0e5] focus-visible:outline-2 focus-visible:outline-[#35d0e5] disabled:cursor-not-allowed">{active ? copy.list.open : copy.list.receded}</button><Link className="living-link sm:col-span-2" href={href(connection.entity.sourceHref)}>{copy.context.openStory}<span aria-hidden="true">↗</span></Link></li>; })}</ul>
            </div>
          </div>
        </section>

        <p className="mb-6 max-w-3xl text-sm leading-6 living-muted">{copy.introduction}</p>{children}

        <section aria-labelledby="map-cta-title" className="living-panel p-7 sm:p-12 lg:p-16">
          <div className="grid min-w-0 grid-cols-1 gap-10 lg:grid-cols-[1fr_0.78fr] lg:items-end">
            <div><p className="font-mono text-xs font-black uppercase tracking-[0.22em] text-[#9bdff1]">{copy.cta.eyebrow}</p><h2 id="map-cta-title" className="mt-5 max-w-4xl text-4xl font-black leading-none text-white sm:text-6xl">{copy.cta.title}</h2><p className="mt-6 max-w-3xl text-lg leading-8 text-slate-300">{copy.cta.description}</p><p className="mt-5 max-w-3xl text-sm leading-6 living-muted">{copy.cta.boundary}</p></div>
            <div><p className="font-mono text-[10px] uppercase tracking-[0.17em] living-muted">{copy.cta.pathwaysLabel}</p><div className="mt-4 grid grid-cols-1 gap-2 min-[420px]:grid-cols-2">{[copy.cta.interview, copy.cta.collaborate, copy.cta.build, copy.cta.partner].map((label) => <Link key={label} href={href("/#contact")} className="flex min-h-14 items-center justify-between gap-3 rounded-xl border border-white/10 px-4 text-sm font-black text-slate-200 hover:border-[#35d0e5] focus-visible:outline-2 focus-visible:outline-[#35d0e5]"><span>{label}</span><span aria-hidden="true" className="text-[#35d0e5]">→</span></Link>)}<Link href={href("/#contact")} className="flex min-h-14 items-center justify-between gap-3 rounded-xl border border-[#9bdff1]/50 bg-[#9bdff1]/[0.05] px-4 text-sm font-black text-white hover:border-[#9bdff1] focus-visible:outline-2 focus-visible:outline-[#9bdff1] min-[420px]:col-span-2"><span><strong>{copy.cta.somethingElse}</strong><small className="mt-1 block font-normal leading-5 text-slate-400">{copy.cta.somethingElseHint}</small></span><span aria-hidden="true" className="text-[#9bdff1]">→</span></Link></div><Link href={href("/#contact")} className="living-action mt-5 inline-flex min-h-12 w-full items-center justify-center rounded-full bg-[#35d0e5] px-6 py-3 font-black text-[#041018] hover:bg-[#73e3f1] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#35d0e5]">{copy.cta.action} →</Link></div>
          </div>
        </section>
      </div>
    </div>
  );
}
