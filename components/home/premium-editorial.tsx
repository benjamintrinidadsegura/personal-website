import Link from "next/link";
import type { ReactNode } from "react";
import { PremiumGlyph } from "@/components/ui/premium-glyph";
import { premiumCopy } from "@/data/i18n/premium";
import { adaptiveHomeCopy } from "@/data/i18n/adaptive-home";
import { getLocalizedProjects } from "@/data/i18n/projects";
import { getLocalizedPublishedSpotlights } from "@/data/i18n/people";
import { localizeHref } from "@/lib/i18n/routing";
import type { Locale } from "@/lib/i18n/config";

export function PremiumEditorial({locale,writingFeature}:{locale:Locale;writingFeature:ReactNode}) {
 const c=premiumCopy[locale],person=getLocalizedPublishedSpotlights(locale)[0],projects=getLocalizedProjects(locale).slice(0,3);
 return <>
  <section className="premium-featured" aria-label={c.featured}>
   <div className="premium-feature-writing">{writingFeature}</div>
   {person&&<article className="premium-feature-card"><p className="premium-eyebrow">{c.community}</p><div className="premium-person-summary">{person.cover&&<svg viewBox="166 77 252 258" aria-hidden="true"><image href={person.cover.src} x="0" y="0" width="1280" height="720"/></svg>}<div><h2>{person.fullName}</h2><p>{person.teaser}</p></div></div><Link href={localizeHref(`/people/${person.slug}`,locale)}>{c.people}<PremiumGlyph kind="arrow"/></Link></article>}
   <article className="premium-feature-card"><p className="premium-eyebrow">{c.toolSpotlight}</p><div className="premium-tool-summary"><span className="premium-tool-emblem"><PremiumGlyph/></span><div><h2>Life Alignment <small>Beta</small></h2><p>{adaptiveHomeCopy[locale].alignment}</p></div></div><Link href={localizeHref("/life-alignment",locale)}>{c.tools}<PremiumGlyph kind="arrow"/></Link></article>
  </section>
  <section className="premium-project-section" aria-labelledby="premium-project-title">
   <div className="premium-project-inner"><div><p className="premium-eyebrow">{c.projectEyebrow}</p><h2 id="premium-project-title">{c.projectTitle[0]}<br/><span>{c.projectTitle[1]}</span></h2></div><div className="premium-project-intro"><p>{c.projectBody}</p><Link className="premium-button premium-button-dark" href={localizeHref("/#building",locale)}>{c.projectCta}<PremiumGlyph kind="arrow"/></Link></div><div className="premium-project-stack">{projects.map(p=><Link key={p.slug} href={localizeHref(`/projects/${p.slug}`,locale)}><PremiumGlyph kind="folder"/><strong>{p.name}</strong><span>{p.category}</span></Link>)}</div></div>
  </section>
 </>;
}
