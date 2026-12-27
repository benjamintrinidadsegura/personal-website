import { PremiumGlyph } from "@/components/ui/premium-glyph";
import { getDiscordInvite } from "@/data/community-connect";
import { communityConnectCopy, communityConnectActiveBody } from "@/data/i18n/community-connect";
import { siteConfig } from "@/data/site";
import type { Locale } from "@/lib/i18n/config";

export function CommunityConnect({ locale, compact = false }: { locale: Locale; compact?: boolean }) {
  const c = communityConnectCopy[locale];
  const invite = getDiscordInvite();
  return <section className={`community-connect${compact ? " community-connect-compact" : ""}`} aria-label={c.eyebrow} data-community-connect>
    <div className="community-connect-mark" aria-hidden="true"><svg viewBox="0 0 80 70" fill="none"><path d="M11 10h46a9 9 0 0 1 9 9v20a9 9 0 0 1-9 9H35L19 60V48h-8a9 9 0 0 1-9-9V19a9 9 0 0 1 9-9Z"/><circle cx="20" cy="29" r="3"/><circle cx="34" cy="29" r="3"/><circle cx="48" cy="29" r="3"/></svg></div>
    <div className="community-connect-copy"><p className="premium-eyebrow">{c.eyebrow}</p><h2>{c.title}</h2><p>{invite ? communityConnectActiveBody[locale] : c.body}</p>
      <div className="community-connect-actions">
        {invite && <a className="premium-button" href={invite} target="_blank" rel="noopener noreferrer" data-discord-join>{c.join}<PremiumGlyph kind="arrow" /></a>}
        <a className={`premium-button${invite ? " premium-button-outline" : ""}`} href={`mailto:${siteConfig.email}`}>{c.contact}<PremiumGlyph kind="arrow" /></a>
      </div>
      {!invite && <p className="community-connect-pending">{c.pending}</p>}
      {!compact && <p className="community-connect-privacy">{c.privacy}</p>}
    </div>
  </section>;
}
