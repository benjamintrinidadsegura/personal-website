"use client";
import Image from "next/image";
import Link from "next/link";
import { useRef, useState, type KeyboardEvent } from "react";
import { useDiscovery } from "@/components/discovery/discovery-context";
import { useLocale } from "@/components/i18n/locale-context";
import { PremiumGlyph } from "@/components/ui/premium-glyph";
import { premiumCopy } from "@/data/i18n/premium";
import { adaptiveHomeCopy } from "@/data/i18n/adaptive-home";
import { getDiscoveryUiCopy } from "@/data/i18n/discovery";
import { getLocalizedPublishedSpotlights } from "@/data/i18n/people";
import { localizeHref } from "@/lib/i18n/routing";
import { premiumResults } from "@/lib/premium-discovery";
import type { DiscoveryGroup } from "@/types/discovery";

export function PremiumDiscover() {
 const locale=useLocale(),c=premiumCopy[locale],ui=getDiscoveryUiCopy(locale);
 const {query,setQuery,matches,items,writingStatus}=useDiscovery();
 const [group,setGroup]=useState<DiscoveryGroup|null>(null);
 const search=useRef<HTMLInputElement>(null),links=useRef<(HTMLAnchorElement|null)[]>([]);
 const person=getLocalizedPublishedSpotlights(locale)[0];
 const active=!!query.trim()||group!==null;
 // Presentation filters preserve the shared engine's ranked order; no new search/index.
 const results=premiumResults(items,matches,query,group);
 const visible=results.slice(0,4);
 function keys(e:KeyboardEvent<HTMLInputElement>) {
  if(e.key==="Escape"){setQuery("");setGroup(null);}
  if(active&&(e.key==="ArrowDown"||e.key==="Enter")&&visible.length){e.preventDefault();if(e.key==="Enter")links.current[0]?.click();else links.current[0]?.focus();}
 }
 return <section className="premium-hero" aria-labelledby="premium-title">
  <div className="premium-hero-copy">
   <p className="premium-eyebrow">{c.eyebrow}</p>
   <h1 id="premium-title">{c.title[0]}<br/><span>{c.title[1]}</span></h1>
   <p className="premium-intro">{c.intro}</p>
   <div className="premium-search"><PremiumGlyph kind="search"/><input ref={search} id="premium-search" type="search" autoComplete="off" spellCheck={false} value={query} onChange={e=>setQuery(e.target.value)} onKeyDown={keys} aria-label={ui.searchLabel} aria-controls="premium-results" aria-describedby="premium-search-help" placeholder={c.search}/>{query&&<button type="button" onClick={()=>{setQuery("");setGroup(null);search.current?.focus();}} aria-label={adaptiveHomeCopy[locale].reset}>×</button>}</div>
   <p id="premium-search-help" className="sr-only">{c.resultHint}</p>
   <div className="premium-filters" role="group" aria-label={ui.groups.Pages}>
    {([["Projects",c.projects,"folder"],["People",c.people,"people"],["Tools",c.tools,"layers"],["Insights",c.writing,"writing"],[null,c.all,"layers"]] as const).map(([value,label,icon])=><button key={value??"all"} type="button" aria-pressed={group===value} onClick={()=>setGroup(value)}><PremiumGlyph kind={icon}/>{label}</button>)}
   </div>
   <div className="premium-actions"><button type="button" className="premium-button" onClick={()=>search.current?.focus()}>{c.discover}<PremiumGlyph kind="arrow"/></button><Link className="premium-button premium-button-outline" href={localizeHref("/about",locale)}><span aria-hidden="true">▷</span>{c.how}</Link></div>
  </div>
  <div className="premium-stage" id="premium-results" data-search-active={active}>
   <svg className="premium-orbits" viewBox="0 0 650 410" fill="none" aria-hidden="true"><path d="M-100 310C120 20 350-50 610 270M-40 380C180 160 240-70 680 80"/><path d="M40 0C190 5 540 60 660 410"/></svg>
   {!active?<div className="premium-float-scene">
    <Link className="premium-float premium-float-writing" href={localizeHref("/writing",locale)}><b aria-hidden="true">“</b><span>{c.writing}</span></Link>
    {person?.cover&&<Link className="premium-float premium-float-person" href={localizeHref(`/people/${person.slug}`,locale)} aria-label={person.fullName}><svg viewBox="166 77 252 258" preserveAspectRatio="xMidYMid slice" role="img" aria-label={person.fullName}><image href={person.cover.src} x="0" y="0" width="1280" height="720"/></svg><span>{person.fullName}</span></Link>}
    <Link className="premium-float premium-float-project" href={localizeHref("/#building",locale)}><PremiumGlyph kind="folder"/><span>{c.projects}</span></Link>
    <Link className="premium-float premium-float-scene-card" href={localizeHref("/life-alignment",locale)} aria-label="Life Alignment"><Image src="/images/life-alignment/context-scenes/partner.webp" alt="" fill sizes="(min-width: 1000px) 290px, 50vw"/><span>Life Alignment</span></Link>
    <Link className="premium-float premium-float-tools" href={localizeHref("/find-your-next-step",locale)}><PremiumGlyph/><span>{c.tools}</span></Link>
   </div>:<div className="premium-results" aria-label={ui.resultsLabel}>
    <p className="premium-eyebrow" role="status">{ui.count(results.length)}</p>
    {visible.length?<ol>{visible.map((item,index)=><li key={item.id}><Link href={item.href!} ref={node=>{links.current[index]=node;}} onKeyDown={e=>{if(e.key==="Escape"){e.preventDefault();search.current?.focus();}if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();links.current[(index+(e.key==="ArrowDown"?1:-1)+visible.length)%visible.length]?.focus();}}}><span className="premium-result-icon"><PremiumGlyph kind={item.group==="Projects"?"folder":item.group==="People"?"people":item.group==="Insights"?"writing":"layers"}/></span><span><small>{ui.groups[item.group]} · {ui.statuses[item.status]}</small><strong lang={item.contentLanguage}>{item.title}</strong><span className="premium-result-description">{item.description}</span></span><PremiumGlyph kind="arrow"/></Link></li>)}</ol>:<div className="premium-empty"><PremiumGlyph kind="search"/><h2>{ui.noResults}</h2><p>{ui.noResultsFor(query)}</p></div>}
    {results.length>4&&<button type="button" className="premium-result-more" onClick={()=>{document.getElementById("premium-universe")?.setAttribute("open","");document.getElementById("premium-universe")?.scrollIntoView({block:"start"});}}>{ui.moreCount(results.length-4)} →</button>}
    {writingStatus==="unavailable"&&<p className="premium-source-note">{ui.groups.Insights}: {ui.unavailable}</p>}
   </div>}
  </div>
 </section>;
}
