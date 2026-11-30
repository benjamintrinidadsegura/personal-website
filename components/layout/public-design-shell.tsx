"use client";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { stripLocalePrefix } from "@/lib/i18n/routing";

/** A presentation boundary only: no changes to auth, tools, consent or data. */
export function PublicDesignShell({children}:{children:ReactNode}) {
 const path=stripLocalePrefix(usePathname());
 const privateSurface=/^\/(?:admin|account|auth|api)(?:\/|$)/.test(path)||/^\/life-alignment\/(?:invite|session|sessions|partner\/shared-device)(?:\/|$)/.test(path);
 const surface=path.startsWith("/writing")?"writing":path.startsWith("/people")?"people":path.startsWith("/projects")?"projects":/^\/(?:tools|life-alignment|find-your-next-step)(?:\/|$)/.test(path)?"tools":"general";
 return <div className={privateSurface?undefined:"premium-public"} data-public-surface={privateSurface?undefined:surface} data-public-page={privateSurface?undefined:path}>{children}</div>;
}
