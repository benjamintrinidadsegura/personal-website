# BTSHQ Discord — Founder handoff

Status: prepared, **not live**. On 27 December 2026 the Founder confirmed that no official invitation link is available. The website displays the working direct email contact and an honest preparation notice. It has no disabled, invented or broken Discord button.

## Server identity

**Name:** BTSHQ

**Description:** A place for ideas, thoughtful conversation, practical help and collaboration around Benjamin Trinidad Segura’s books, writing and projects. Bring your perspective; leave room for someone else’s.

Use the existing approved BTSHQ avatar. Do not copy a third-party server, introduce paid features or imply that the website signs anyone into Discord.

## Welcome message

Willkommen bei BTSHQ. Schön, dass du da bist.

Hast du eine Idee, möchtest du unterstützen, brauchst du Hilfe oder willst du einfach reden? Stell dich in #general vor, wenn du magst. Ein kurzer Satz reicht; deinen echten Namen, Arbeitgeber oder Wohnort musst du nicht teilen. Für Ideen gibt es #ideas-and-projects, für Fragen #feedback-and-help und für konkrete Zusammenarbeit #collaboration. Bitte lies zuerst die kurzen Regeln hier. Du kannst Benjamin auch über den auf BTSHQ veröffentlichten Kontakt direkt erreichen.

Welcome to BTSHQ. Bring an idea, a question or simply yourself. Introductions are optional. Write in a language you are comfortable with, and give others room to ask for clarification. You do not have to share personal details to participate.

## Short rules

1. Treat people with respect. No harassment, discrimination, threats or personal attacks; disagreement with an idea is welcome.
2. Share only information you are entitled to share. Do not post private messages, personal details, unpublished manuscripts or confidential work without consent.
3. No spam, scams, unsolicited advertising, malicious links or unwanted direct messages. Ask before promoting a project.
4. Ask before giving detailed personal advice. This community does not promise professional services or immediate help.
5. Keep conversations in the relevant channel and use threads for longer discussions. Contact a moderator privately about a concern; do not quote sensitive content into public channels.
6. Moderators may remove content and restrict participation when necessary. Explain decisions privately where possible and allow an appeal to the Founder.

## Five initial text channels

| Channel | Purpose | Access |
| --- | --- | --- |
| #welcome-and-rules | Welcome, rules, official BTSHQ links and where to ask for help. | Everyone reads; only Founder/moderators post. |
| #general | Introductions, books, writing and everyday conversation. | Members read/post; introductions optional. |
| #ideas-and-projects | Explore ideas, show context and ask for feedback. | Members read/post; use one thread per idea. |
| #feedback-and-help | Questions, constructive feedback and practical support. | Members read/post; no confidential or account data. |
| #collaboration | Specific collaboration proposals with clear scope and expectations. | Members read/post; no unsolicited recruiting or mass mentions. |

Start without extra channel categories, voice rooms, bots, OAuth or APIs. Add complexity only when actual use requires it.

## Minimal roles and permissions

- **Founder:** server ownership and invitation management; enable account MFA. Keep Administrator restricted to the owner.
- **Moderator:** only the permissions needed to manage messages/threads, time out members and handle moderation. Kick/ban only for explicitly trusted moderators. Require MFA for moderation actions when supported.
- **Member / @everyone:** read history and send messages in the four discussion channels. No Administrator, role/server/webhook management, broad mentions, event management or invite creation. No member-created invite links for V1.
- Deny sending messages and creating threads in #welcome-and-rules at the channel level. Check the effective permissions with a normal member before inviting people.
- Leave file uploads and embedded links off initially if moderation capacity is limited. Enable narrowly after checking actual needs. No integration can access BTSHQ user profiles or private website data.

## Moderation and spam controls

Use Discord’s native verification/safety features and AutoMod for mention spam and obvious abuse. Start with a short slowmode in discussion channels and increase it only during spam. Enable rules screening where available. Review public invitation settings, notifications and unwanted-DM guidance with the Founder. Assign a real responsible moderator before opening the server. Keep an appropriate private moderation record; do not copy private reports into BTSHQ analytics or public pages.

## Invitation activation checklist

1. Founder creates or identifies the real BTSHQ server, publishes the rules and checks permissions with a member account.
2. Founder creates the intended public invite and confirms ownership of the destination. Prefer a stable invite with an intentional expiry/use limit; retain a way to revoke it.
3. Open that exact invite in a signed-out browser and verify that it resolves to **BTSHQ**, with the intended avatar and server identity. A valid URL pattern alone is not verification.
4. Record the exact URL, server name, verification date and explicit Founder approval in `data/community-connect.ts`. Set `officialDiscordInvite` to the verified record. Do not use an environment variable or guessed invite.
5. Run the focused Books/Community tests; inspect the active CTA in all seven locales, keyboard navigation and a mobile viewport. The join action must be a real external link and the direct email action must remain visible.
6. Publish only after the separate website release approval. Until then, the current website remains in preparation mode. If an invite is revoked, reset the record to `null` and remove the join CTA.

No website account is created, linked or sent to Discord. Discord is an external service chosen by the visitor. The direct email alternative remains available.
