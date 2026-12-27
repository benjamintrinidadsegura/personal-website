# Books & Community V1 — review candidate

Prepared on 27 December 2026. **No Production deployment or push.**

## Baseline and preservation

The live `btshq.online` alias was read through the Vercel connector before implementation: deployment `dpl_8EAb7EL8359Ee8whg2rjnPNhPtgm`, READY, Production, Git `b949fe1a0ede4650d87c0c676137cc0e0c335b80`.

The requested root checkout is on older `main`, `8c08b45`, with substantial pre-existing uncommitted Discover/Writing work and a separate local Codex configuration change. It was preserved. The existing premium checkout at `.bts-engineering/premium-design/checkout` was already at the verified Production revision and had only pre-existing untracked Next-generated `AGENTS.md`/`CLAUDE.md`. That checkout and its existing dependency junction were reused on the new local branch `codex/btshq-books-community`; no new worktree or dependency tree was created. Those generated files are excluded from the candidate.

## Actual book data and provenance

The Founder explicitly confirmed the three published paperbacks, their author page and the three planned titles during this task. There is no inferred publication status.

| Title | Public status | ISBN-13 | Paperback pages | Official product/source |
| --- | --- | --- | --- | --- |
| HUMAN CONTEXT | Published | 9783695749881 | 254 | [BoD](https://buchshop.bod.de/human-context-benjamin-trinidad-segura-9783695749881) |
| HUMAN ENTER BUTTON | Published | 9783605046376 | 416 | [BoD](https://buchshop.bod.de/human-enter-button-benjamin-trinidad-segura-9783605046376) |
| Die Punkte dazwischen | Published | 9783696727765 | 226 | [BoD](https://buchshop.bod.de/die-punkte-dazwischen-benjamin-trinidad-segura-9783696727765) |
| HUMAN CONTRAST | Planned | — | — | Founder confirmation; no sales or sample link |
| HUMAN BALANCE | Planned | — | — | Founder confirmation; no sales or sample link |
| HUMAN PURPOSE | Planned | — | — | Founder confirmation; no sales or sample link |

Author: **Benjamin Trinidad Segura**. All three linked editions are German paperbacks published by **BoD – Books on Demand**. BoD gives **18 December 2026** for all three editions. The publisher is used as the primary source; a third-party catalog’s differing date for the novel was not adopted. Price is intentionally omitted so this static catalog does not promise current checkout prices.

The descriptions are short editorial paraphrases of the verified public publisher descriptions, translated for the website. They are not fabricated translated editions or excerpts from private manuscripts. Original titles and subtitles remain unchanged. HUMAN is an editorial catalog grouping; no publisher-certified sequence or volume numbers are asserted.

The Founder-provided [Amazon author page](https://www.amazon.de/stores/Benjamin-Trinidad-Segura/author/B0HXB1Q1CJ/allbooks) returned a technical error in the browser and is blocked to the web retrieval tool. It is included as the user-confirmed author destination, **not as a successfully fetched product source**. No Amazon ASIN or individual product URL was invented. The reachable official BoD product pages and public samples supply the functional external actions. Amazon-specific cover/product comparison remains a verification limit.

## Original cover assets

The exact three published covers were retrieved from the publisher’s product gallery, inspected visually and saved unchanged under `public/images/books/`. No cover was generated, reconstructed or substituted with artwork. They are local website assets; visitors do not load a third-party cover host. Total asset size: 84,254 bytes (82.3 KiB).

| Local asset | Publisher source |
| --- | --- |
| `human-context.webp` | [Original](https://images.bod.com/images/human-context-benjamin-trinidad-segura-9783695749881.jpg/500/500/HUMAN_CONTEXT.webp) |
| `human-enter-button.webp` | [Original](https://images.bod.com/images/human-enter-button-benjamin-trinidad-segura-9783605046376.jpg/500/500/Human_Enter_Button.webp) |
| `die-punkte-dazwischen.webp` | [Original](https://images.bod.com/images/die-punkte-dazwischen-benjamin-trinidad-segura-9783696727765.jpg/500/500/Die_Punkte_dazwischen.webp) |

The planned titles have no released covers or synopses. They use plain text rows, and their detail pages explicitly explain the missing approved materials. No fake cover is shown.

## Verified links

All three BoD product pages and three cover sources returned HTTP 200 on 27 December 2026. Each sample below is linked on its actual publisher product page and returned HTTP 200. Only the public sample destination was checked; no manuscript or sample pages were copied into the repository.

- [HUMAN CONTEXT — sample](https://www.bod.de/booksample?id=6896411&referrer=shop)
- [HUMAN ENTER BUTTON — sample](https://www.bod.de/booksample?id=6896540&referrer=shop)
- [Die Punkte dazwischen — sample](https://www.bod.de/booksample?id=6896628&referrer=shop)
- Direct contact uses the existing `siteConfig.email`, `mailto:goatrecrutainer@gmail.com`; no email was sent.
- Existing Writing continuation is `/writing`; no book-to-article relationship was invented.
- Official Discord invite: absent, explicitly confirmed by the Founder. See [server setup handoff](discord-onboarding.md).

## Product and engineering scope

`/books` and six `/books/[slug]` routes; two editorial categories; published/coming-soon/in-development/planned status model; genuine cover presentations, publisher samples and product links. The planned status is distinct from a promise of imminent publication. Seven complete UI and description locales: DE, EN, ES, TR, PL, EL, RU. All locales explain the German edition language.

Books is added to desktop/mobile navigation, footer, each existing home mode and the existing discovery index. Discovery and its expanded universe retain the actual publication labels and admit only registered public book detail routes. The existing search ranking algorithm is unchanged. AI-topic search now legitimately includes the verified HUMAN ENTER BUTTON record; its prior fixed-result test was updated accordingly.

The Community CTA appears on Community, home and contact, and is linked from the Community menu and footer. With no verified invite, only the working direct contact action appears. A future verified/approved invite activates two distinct actions and the appropriate localized join copy. There is no embed, OAuth, bot, API, automatic data sharing or additional service.

The original premium tokens/components are reused. CSS provides responsive cover presentation and progressive reveal; reduced-motion disables added motion. Existing Article/Video schemas and robots are unchanged. Book schema is emitted only for the three published, sourced editions; no offers, ratings, reviews or translated books are asserted. Canonical and hreflang use the existing metadata helpers; the sitemap adds seven routes × seven locales while preserving Writing’s existing fail-closed behavior.

No Supabase, RLS, Writing publication code, analytics/consent/ingestion, EchoWall data/moderation, auth/MFA, tool calculations, production secrets, dependency manifests or lockfiles were changed.

## Local review and evidence

Local review URL: `http://127.0.0.1:3197/books`; Community: `http://127.0.0.1:3197/community#connect`. This preview has no backend credentials and disables local measurement/submission flags. Existing data-dependent Writing, Reach and EchoWall states therefore do not prove live backend behavior.

Compact test/build/browser results and the exact candidate SHA are recorded in the accompanying local delivery report under `.bts-engineering/books-community/`. The optimized build uses the existing Webpack workflow, since this checkout already has an external dependency junction. Its native compiler package was missing a binary; the build explicitly uses the existing official version-matched 16.3.5 SWC binary from the root dependency tree. No package install, dependency edits or lockfile change is needed.

Validation: 182/182 focused tests pass across Books/Community, premium presentation/navigation, discovery, seven locales, Community preservation, Writing sitemap recovery, SEO and the existing analytics/privacy boundary. TypeScript passes. ESLint has no errors; its three pre-existing warnings are in unchanged admin Writing, language switcher and Life Vision files. The optimized Webpack production build passes. Browser evidence covers 84 route/locale/viewport cases: catalog at 320/768/1280/1440 px, all six detail pages at 390 px, and Community at 390/1440 px. No positive horizontal overflow or missing main heading was measured. Browser actions also verified mobile menu navigation, the Community submenu, the actual planned-book search result, ArrowDown focus and Enter navigation. The Book schema retains German as edition language in every locale. The detail route has an explicit static-parameter allowlist for the six public titles. An early response restricted to unknown public `/books/` paths supplies a real localized HTTP 404 before the shared layout can stream HTTP 200; it reuses existing error translations and leaves existing auth/analytics branches unchanged. Reduced-motion behavior is implemented through CSS media rules; no manual screen-reader, physical-device or runtime emulated reduced-motion certification is claimed.

Release requires Founder visual approval. Discord additionally requires the real official invite and destination verification. Amazon individual links can be added only after the product pages are accessible and checked.

## Storage closure

No new worktree, node_modules tree, Docker resources, migration, database copy or paid service was created. Original cover assets are product content and retained. The existing premium build cache remains regenerable and currently needed for local review. Compact logs/screenshots belong to this candidate; review temporary evidence after seven days of inactivity and the build cache after fourteen days of inactivity under the central Storage Policy. No automatic cleanup or historical deletion is authorized.

Final read-only volume observation: C: 365.47 GiB free (reserve 200); D: 100.49 GiB (reserve 50); G: 2,008.42 GiB (reserve 1,024). All reserves are met. Eight review JPEGs total less than 2 MiB; source cover assets total 82.3 KiB. An initial failed Next compiler fallback downloaded a version-matched 6.5 MiB SWC-WASM archive into the existing compiler cache; it was retained, not manually installed or deleted. The successful builds use the existing native compiler. No comparable pre-task build-cache allocation measurement exists, so exact cache growth is NOT_MEASURED.
