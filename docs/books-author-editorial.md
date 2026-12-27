# Books: editorial content, author identity and Amazon destinations

Base candidate: `05b8e79d8cc760d8de446afabe451ce12846d91c`. The Founder approved the Books visual direction. This update adds content and purchase actions within that design; it does not change its stylesheet, covers, other sections, publication rules, analytics, consent, authentication or backend configuration. No Production deployment is authorized.

## Content audit

All six existing details retain their original title, status and approved cover treatment across German, English, Spanish, Turkish, Polish, Greek and Russian. Published editions remain German; translated editorial pages do not imply translated editions.

| Page | Verified material and reader value | Remaining material |
| --- | --- | --- |
| HUMAN CONTEXT | Full title/subtitle, author, publication details, original cover, revised substantial description, perception/judgment/context themes, explicitly editorial reading questions, expectations, audience, recruiting background, official sample and BoD product | Individual Amazon product URL/ASIN unverified |
| HUMAN ENTER BUTTON | Full title/subtitle, author, publication details, original cover, substantial description about systems/autonomy/responsibility, 15 chapters and 17 illustrations as described by publisher, editorial questions, expectations, audience, verified author background, official sample and BoD product | Individual Amazon product URL/ASIN unverified |
| Die Punkte dazwischen | Full title/subtitle, author, publication details, original cover, philosophical novel's publicly described journey through Spain and family roots, six illustrations and 36 reflection questions, themes, editorial prompts, expectations, audience, publicly documented inspiration, official sample and BoD product | Individual Amazon product URL/ASIN unverified |
| HUMAN CONTRAST | Confirmed planned HUMAN-series title; author introduction and links to published work | Approved concept, description, cover, sample and publication details unavailable |
| HUMAN BALANCE | Confirmed planned HUMAN-series title; author introduction and links to published work | Approved concept, description, cover, sample and publication details unavailable |
| HUMAN PURPOSE | Confirmed planned HUMAN-series title; author introduction and links to published work | Approved concept, description, cover, sample and publication details unavailable |

The workspace's existing released catalog and public publisher descriptions/author biographies are the sources. No approved manuscript or planned-book concept was available in the released materials inspected. Missing material is visibly marked. No plot ending, completed chapter, review, endorsement, reader reaction or private author motivation is invented. BTSHQ reading prompts are labeled as editorial questions, not quotations or chapter headings. Descriptions are original editorial paraphrases of verified material.

## Purchase and source destinations

Founder-confirmed Amazon author profile, used for **all three published books**: [Benjamin Trinidad Segura on Amazon.de](https://www.amazon.de/stores/Benjamin-Trinidad-Segura/author/B0HXB1Q1CJ/allbooks).

Direct Amazon product links could not be independently verified: the research browser received Amazon's technical error page, web retrieval was blocked, and title/ISBN searches did not establish product URLs. No ISBN-derived ASIN or speculative `/dp/` URL was constructed. The primary action therefore says **“Auf Amazon ansehen”**, with a visible explanation that the destination is the author's storefront and readers choose the title there. Equivalent honest labels exist in all seven locales. It is not labeled as a direct product checkout. Planned-book cards/details have no purchase actions.

The original BoD product destinations remain the secondary purchase action on published cards and details. Their public descriptions and author biographies also supply the editorial source attribution:

| Book | Product/source | Reading sample |
| --- | --- | --- |
| HUMAN CONTEXT | [BoD, ISBN 9783695749881](https://buchshop.bod.de/human-context-benjamin-trinidad-segura-9783695749881) | [Official sample 6896411](https://www.bod.de/booksample?id=6896411&referrer=shop) |
| HUMAN ENTER BUTTON | [BoD, ISBN 9783605046376](https://buchshop.bod.de/human-enter-button-benjamin-trinidad-segura-9783605046376) | [Official sample 6896540](https://www.bod.de/booksample?id=6896540&referrer=shop) |
| Die Punkte dazwischen | [BoD, ISBN 9783696727765](https://buchshop.bod.de/die-punkte-dazwischen-benjamin-trinidad-segura-9783696727765) | [Official sample 6896628](https://www.bod.de/booksample?id=6896628&referrer=shop) |

All six BoD destinations returned HTTP 200 during this update. All external store and sample links use `target="_blank"` with `rel="noopener noreferrer"`. Published detail pages preserve the verified sample actions; approved cover assets are unchanged.

## Author experience and discovery

The index and each detail introduce Benjamin Trinidad Segura and GOATRECRUTAINER with contextual links to About, Writing and the existing GOATRECRUTAINER project. Published details resolve a related essay through the existing current-public-Writing reader, preserving its actual source language and publication availability:

- HUMAN CONTEXT: `/writing/ich-bin-mehr-als-mein-lebenslauf`
- HUMAN ENTER BUTTON: `/writing/wenn-unternehmen-ki-nutzen-durfen-aber-bewerber-nicht`
- Die Punkte dazwischen: `/writing/vielleicht-war-es-kein-verlust-vielleicht-war-es-eine-neue-richtung`

These three public essay titles and canonical destinations were checked on the live site. No article snapshot or publication override was added. If that reader is unavailable, the page honestly offers the Writing archive. The credential-free local preview exercises that recovery path; fixture tests verify current-public-only resolution and source-language links.

## Metadata and structured data

Each page has a distinct editorial title/description, author metadata, canonical URL, seven locale alternates and `x-default`. Published social previews use the approved book cover. JSON-LD is JSON-parseable and checked for expected Schema.org properties; this is not a claim of search-engine rich-result eligibility or rankings.

`Person` consistently uses the existing `/about#benjamin` identity, official name, GOATRECRUTAINER alternate name/brand, the Founder-confirmed Amazon author profile and existing personal LinkedIn profile. `Book.author` references that same Person identity. Only published books emit Book JSON-LD; it includes the genuine ISBN, German edition language, date, pages, cover and publisher. The Book's external identity remains its BoD product, never the Amazon author storefront. No offer, rating or review is fabricated.

The existing sitemap already includes the index and all six eligible book details in seven locales. Existing root indexing rules are preserved: a localhost preview is intentionally `noindex`; the canonical Production configuration permits indexing of public Books routes. No Books-specific robots exclusion was introduced.

## Verification and release boundary

Focused automated coverage includes content/source facts, all six statuses, seven locale copies, card/detail purchase safety, absence of planned-book purchase actions, unique metadata, canonical/hreflang, Person/Book relationships, current-public Writing resolution, sitemap coverage and existing discovery/design regressions. All **169 tests passed**. TypeScript and the optimized Next.js production build passed. ESLint passed with zero errors and three pre-existing warnings in unrelated files.

HTTP verification of the built server passed for **49 rendered routes** (index plus six details in seven locales): HTTP 200, distinct titles/descriptions, correct canonical and eight alternates, consistent author metadata, JSON-parsed Person/Book relationships, real ISBNs and German edition language, safe external actions and no planned-book purchase links. Local `noindex` behavior was verified. Sitemap tests verify all 49 Production-origin Books URLs and reciprocal alternates. Desktop editorial content and mobile card/detail purchase layout were inspected; the 390px mobile detail has no horizontal overflow. The local delivery report records logs and screenshot evidence.

Storage policy: reuse the existing isolated candidate checkout, dependency junction and build location; no dependency installation, package-manager change, historical deletion or new checkout. Local evidence remains under `.bts-engineering/books-author-expansion/`. Production remains unchanged pending Founder approval.
