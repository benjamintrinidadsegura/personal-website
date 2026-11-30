import test from "node:test";
import assert from "node:assert/strict";
import * as runtime from "react/jsx-runtime";
import { readFileSync } from "node:fs";
import { hookHarness } from "./helpers/hook-harness";
import { loadSource } from "./helpers/load-source";
import { createWelcomeGate, localWelcomeDay, welcomeStorageKey } from "../lib/home-welcome";
import * as consent from "../lib/posthog/consent";
import { posthogChoiceEvent } from "../lib/posthog/contract";
import { adaptiveHomeCopy } from "../data/i18n/adaptive-home";
import { locales } from "../lib/i18n/config";

const storage = () => {
  const data = new Map<string,string>();
  return {data, getItem:(key:string)=>data.get(key)??null, setItem:(key:string,value:string)=>{data.set(key,value);}, removeItem:(key:string)=>{data.delete(key);}};
};

for (const locale of locales) for (const allowed of [false,true]) {
  test(`${locale}: ${allowed ? "accept" : "decline"} follows welcome; other panels defer it; dismissal survives reload`, () => {
    const h=hookHarness(), gate=createWelcomeGate(), local=storage(), session=storage();
    let blocker: object|null=null, panelRefs=0, locks=0;
    class Element { isConnected=true; focus(){} }
    const previous=new Element();
    const doc={body:previous,activeElement:previous,querySelector:()=>blocker,getElementById:()=>null};
    const panel={open:false,contains:()=>false,showModal(){this.open=true;},close(){this.open=false;}};
    const win=new EventTarget() as EventTarget & {localStorage:typeof local;sessionStorage:typeof session;location:{hash:string}};
    Object.assign(win,{localStorage:local,sessionStorage:session,location:{hash:""}});
    const Welcome=loadSource<typeof import("../components/home/daily-welcome")>("components/home/daily-welcome.tsx",{
      "react/jsx-runtime":runtime,"react":{...h.hooks,useLayoutEffect:h.hooks.useEffect,useRef:(initial:unknown)=>{const ref=h.hooks.useRef(initial);if(panelRefs++===0)ref.current=panel;return ref;},useSyncExternalStore:(_:unknown,snapshot:()=>boolean)=>snapshot()},
      "next/link":{__esModule:true,default:"a"},"@/components/discovery/discovery-context":{useDiscovery:()=>({latestWriting:{slug:"published-article",language:locale,title:"Published fixture",excerpt:"Test only"}})},
      "@/components/i18n/locale-context":{useLocale:()=>locale},"@/components/quotes/quote-experience":{QuoteExperience:()=>null},
      "@/data/i18n/adaptive-home":{adaptiveHomeCopy},"@/lib/home-welcome":{welcomeGate:gate,localWelcomeDay},
      "@/lib/posthog/consent":consent,"@/lib/posthog/contract":{posthogChoiceEvent},
      "@/lib/i18n/routing":{localizeHref:(href:string)=>href},"@/lib/scroll-lock":{acquireScrollLock:()=>{locks++;return()=>{locks--;};}},"./daily-welcome.module.css":{__esModule:true,default:{}},
    },{window:win,document:doc,HTMLElement:Element,Event}).DailyWelcome;
    const render=()=>{panelRefs=0;return h.render(()=>Welcome({dateKey:"2026-11-30"}));};
    const first=render()!; assert.equal(first.type,"dialog","Welcome opens independently of an undecided consent choice");
    assert.equal(panel.open,true); assert.equal(locks,1);
    const links:string[]=[]; const collect=(node:unknown):void=>{if(Array.isArray(node)){node.forEach(collect);return;}if(node&&typeof node==="object"&&"props" in node){const item=node as {type:unknown;props:{href?:string;children?:unknown}};if(item.type==="a"&&item.props.href)links.push(item.props.href);collect(item.props.children);}};
    collect(first);assert.deepEqual(links,["/writing/published-article","/find-your-next-step","/life-alignment"]);
    assert.deepEqual(consent.readPageConsent(session),{reach:false,insights:false});
    assert.equal(consent.savePageConsent(session,allowed),true);
    blocker={}; assert.equal(render(),null,"Choice notice or another open panel still owns the screen");
    blocker=null; const tree=render()!; assert.equal(tree.type,"dialog"); assert.equal(panel.open,true); assert.equal(locks,1);
    blocker={}; assert.equal(render(),null); assert.equal(panel.open,false); assert.equal(locks,0);
    blocker=null; const again=render()!;
    let prevented=false;
    again.props.onCancel({target:panel,currentTarget:panel,defaultPrevented:false,preventDefault:()=>{prevented=true;}});
    assert.equal(prevented,true); assert.equal(render(),null); assert.equal(locks,0);
    assert.equal(createWelcomeGate().visible(()=>local,""),false,"Fresh page instance honors the existing dismissal date");
    assert.equal(local.data.size,1); assert.ok(local.getItem(welcomeStorageKey));
    assert.deepEqual(consent.readPageConsent(session),{reach:allowed,insights:allowed});
    h.unmount();
  });
}

test("homepage does not require consent for welcome; banner reserves the day before hydration",()=>{
  const page=readFileSync("app/page.tsx","utf8"), notice=readFileSync("components/analytics/posthog-consent-notice.tsx","utf8");
  assert.doesNotMatch(page,/analyticsChoiceRequired|posthogBrowserConfig/);
  assert.match(notice,/welcomeGate.visible/); assert.match(notice,/state === "deferred"/);
  assert.match(notice,/<section data-analytics-choice-open/);
  assert.doesNotMatch(notice,/showModal|aria-modal|acquireScrollLock/);
});
