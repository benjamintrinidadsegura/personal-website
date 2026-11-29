"use client";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { stripLocalePrefix } from "@/lib/i18n/routing";

/** A presentation boundary only: no changes to auth, tools, consent or data. */
export function PublicDesignShell({children}:{children:ReactNode}) {
 const path=stripLocalePrefix(usePathname());
 const privateSurface=/^\/(?:admin|account|auth|api)(?:\/|$)/.test(path)||/^\/life-alignment\/(?:invite|session|sessions|partner\/shared-device)(?:\/|$)/.test(path);
 return <div className={privateSurface?undefined:"premium-public"}>{children}</div>;
}
