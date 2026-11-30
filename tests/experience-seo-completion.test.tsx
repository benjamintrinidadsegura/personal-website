import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as runtime from "react/jsx-runtime";
import { loadSource } from "./helpers/load-source";
import { createWelcomeGate, localWelcomeDay } from "../lib/home-welcome";
import { verifiedVideoMetadata } from "../data/video-metadata";
import { publishedSpotlights } from "../data/spotlights";
import { ownerStories } from "../data/about";
import { locales } from "../lib/i18n/config";
import * as routing from "../lib/i18n/routing";
import * as consent from "../lib/posthog/consent";
import * as contract from "../lib/posthog/contract";
import * as routes from "../lib/cloudflare-web-analytics";
import { analyticsChoiceCopy } from "../data/i18n/analytics-choice";

test("daily priority is independent of consent and the compact notice resumes only after dismissal", () => {
  const values=new Map<string,string>(); const storage={getItem:(k:string)=>values.get(k)??null,setItem:(k:string,v:string)=>{values.set(k,v);},removeItem:(k:string)=>{values.delete(k);}};
  const gate=createWelcomeGate(); let dialog=false;
  const location={pathname:"/",hash:""};
  const notice=loadSource<typeof import("../components/analytics/posthog-consent-notice")>("components/analytics/posthog-consent-notice.tsx",{
    react:{useSyncExternalStore:(_:unknown,snapshot:()=>string)=>snapshot(),useState:(v:unknown)=>[v,()=>{}]},"react/jsx-runtime":runtime,"next/link":{__esModule:true,default:"a"},
    "next/navigation":{usePathname:()=>location.pathname,useSearchParams:()=>new URLSearchParams()},
    "@/lib/home-welcome":{welcomeGate:gate},"@/lib/i18n/routing":routing,"@/lib/cloudflare-web-analytics":routes,
    "@/data/i18n/analytics-choice":{analyticsChoiceCopy},"@/lib/posthog/contract":contract,"@/lib/posthog/consent":consent,"./posthog-provider":{},
  },{window:{location,localStorage:storage},document:{querySelector:()=>dialog?{}:null},navigator:{doNotTrack:"0"},sessionStorage:storage});
  assert.equal(notice.PostHogConsentNotice({locale:"de"}),null,"Reserve the quote before its dialog hydrates");
  dialog=true; assert.equal(notice.PostHogConsentNotice({locale:"de"}),null);
  gate.dismiss(()=>storage); assert.equal(notice.PostHogConsentNotice({locale:"de"}),null,"Open dialog still hides the banner");
  dialog=false; assert.ok(notice.PostHogConsentNotice({locale:"de"}));
  assert.deepEqual(consent.readPageConsent(storage),{reach:false,insights:false},"No inferred consent");
  assert.equal(gate.visible(()=>storage,""),false);
  const tomorrow=new Date();tomorrow.setDate(tomorrow.getDate()+1);
  assert.equal(gate.visible(()=>storage,"",tomorrow),true);assert.notEqual(localWelcomeDay(tomorrow),localWelcomeDay());
  location.pathname="/en/about";assert.ok(notice.PostHogConsentNotice({locale:"en"}));
});

test("the three daily recommendations keep their actual destinations and all seven localized controls",()=>{
  const source=readFileSync("components/home/daily-welcome.tsx","utf8");
  assert.match(source,/localizeHref\(`\/writing\/\$\{article.slug\}`, article.language\)/);
  for(const path of ["/find-your-next-step","/life-alignment"])assert.ok(source.includes('localizeHref("'+path+'", locale)'));
  assert.equal((source.match(/<li><Link/g)??[]).length,3);
  assert.match(source,/onCancel=/);assert.match(source,/copy.close/);assert.match(source,/copy.thanks/);
  assert.equal(locales.length,7);
});

test("all eight actual videos have verified required metadata, a real image variant and an embed URL",()=>{
  const entries=[...publishedSpotlights,...ownerStories];
  for(const item of entries){
    const metadata=verifiedVideoMetadata[item.video!.youtubeId]; assert.ok(metadata);
    assert.equal(metadata.uploadDate,item.publishedAt);
    assert.equal(new URL(metadata.thumbnailUrl).hostname,"i.ytimg.com");
    assert.ok(metadata.thumbnailUrl.includes('/'+item.video!.youtubeId+'/'));
    assert.equal(metadata.embedUrl,'https://www.youtube.com/embed/'+item.video!.youtubeId);
  }
  assert.equal(verifiedVideoMetadata.nkU5zmfXQKM.thumbnailUrl.endsWith('/hqdefault.jpg'),true,"Do not invent a nonexistent maxres image");
  const about=readFileSync("app/about/page.tsx","utf8"), people=readFileSync("app/people/[slug]/page.tsx","utf8");
  assert.match(about,/verifiedVideoMetadata\[story.video.youtubeId\]/);assert.match(about,/description: story.description/);
  assert.match(people,/verifiedVideoMetadata\[spotlight.video.youtubeId\]/);assert.doesNotMatch(people,/contentUrl: spotlight.video.url/);
  for(const entity of ['"ProfilePage"','"Person"','"BreadcrumbList"']){assert.ok(about.includes(entity));assert.ok(people.includes(entity));}
});
