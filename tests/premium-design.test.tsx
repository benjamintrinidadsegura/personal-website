import test from "node:test";
import assert from "node:assert/strict";
import { renderToStaticMarkup } from "react-dom/server";
import { premiumCopy,premiumNav } from "../data/i18n/premium";
import { PremiumEditorial } from "../components/home/premium-editorial";
import { premiumResults } from "../lib/premium-discovery";
import { discoverItems } from "../lib/discovery";
import { localizeDiscoveryItems } from "../data/i18n/discovery";
import { discoveryIndex } from "../data/discovery-index";
import { locales } from "../lib/i18n/config";
import { getLocalizedProjects } from "../data/i18n/projects";
import { localizeHref } from "../lib/i18n/routing";
import * as jsx from "react/jsx-runtime";
import { loadSource } from "./helpers/load-source";

for(const locale of locales){
 test(`${locale}: real ranked search preserves engine order and category filtering`,()=>{
  const items=localizeDiscoveryItems(discoveryIndex,locale);
  const matches=discoverItems(items,"Life Alignment");
  assert.ok(matches.length);
  assert.deepEqual(premiumResults(items,matches,"Life Alignment",null),matches.map(m=>m.item).filter(i=>i.href));
  assert.ok(premiumResults(items,matches,"Life Alignment",null)[0].href?.includes("life-alignment"));
  for(const group of ["Projects","People","Tools","Insights"] as const) assert.deepEqual(premiumResults(items,matches,"Life Alignment",group),matches.map(m=>m.item).filter(i=>i.href&&i.group===group));
  assert.equal(premiumResults(items,discoverItems(items,"zzzzqvvnomatch"),"zzzzqvvnomatch",null).length,0);
 });
 test(`${locale}: editorial project cards use real localized destinations and names`,()=>{
  const html=renderToStaticMarkup(<PremiumEditorial locale={locale} writingFeature={<article data-published-slot>Verified published slot</article>}/>);
  const copy=premiumCopy[locale];
  for(const text of [copy.title[0],copy.title[1],premiumNav[locale].join,copy.search])assert.ok(text.length);
  assert.ok(html.includes(copy.projectTitle[0]));
  assert.ok(html.includes('data-published-slot'));
  assert.equal((html.match(/class="premium-feature-card"/g)||[]).length,2);
  for(const project of getLocalizedProjects(locale).slice(0,3)){
   assert.ok(html.includes(project.name));assert.ok(html.includes(`href="${localizeHref(`/projects/${project.slug}`,locale)}"`));
  }
  assert.ok(!html.includes("Writing Lab"));
 });
}
for(const path of ["/admin/insights","/account/login","/en/admin","/life-alignment/session/private","/tr/life-alignment/partner/shared-device"]){
 test(`private route keeps its existing design boundary: ${path}`,()=>{
  const {PublicDesignShell}=loadSource<typeof import("../components/layout/public-design-shell")>("components/layout/public-design-shell.tsx",{"react/jsx-runtime":jsx,"next/navigation":{usePathname:()=>path},"@/lib/i18n/routing":{stripLocalePrefix:(p:string)=>p.replace(/^\/(en|tr)(?=\/|$)/,"")}});
  assert.equal(renderToStaticMarkup(<PublicDesignShell><p>Private UI</p></PublicDesignShell>),"<div><p>Private UI</p></div>");
 });
}
