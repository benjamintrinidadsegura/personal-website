export type VerifiedDiscordInvite = {
  url: string;
  serverName: "BTSHQ";
  verifiedOn: string;
  founderApproved: true;
};

/** Founder confirmed no official invite on 2026-12-27. No env-based activation. */
export const officialDiscordInvite: VerifiedDiscordInvite | null = null;

/** A checked server identity and explicit approval are required in addition to a URL. */
export function getDiscordInvite(invite: VerifiedDiscordInvite | null = officialDiscordInvite): string | null {
  if (!invite || invite.founderApproved !== true || invite.serverName !== "BTSHQ" || !/^\d{4}-\d{2}-\d{2}$/u.test(invite.verifiedOn)) return null;
  try {
    const url = new URL(invite.url);
    if (url.protocol !== "https:" || url.username || url.password || url.port || url.search || url.hash) return null;
    const path = url.hostname === "discord.gg" ? /^\/[A-Za-z0-9-]{2,100}$/u : url.hostname === "discord.com" ? /^\/invite\/[A-Za-z0-9-]{2,100}$/u : null;
    return path?.test(url.pathname) ? url.href : null;
  } catch { return null; }
}
