import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { InsightView } from "@/components/insights/collector";
import { PostHogArticleView } from "@/components/analytics/posthog-provider";
import { posthogEnabled } from "@/lib/posthog/config";
import { legacyPageviewsEnabled } from "@/lib/analytics/pageview-source";
import { insightsCollectionEnabled } from "@/lib/insights/config";
import { ContentContinuation } from "@/components/content/content-continuation";

import { ArticleBody } from "@/components/writing/article-body";
import { WritingNewsletterStatus } from "@/components/admin/writing-newsletter-status";
import { NewsletterCta } from "@/components/newsletter/newsletter-cta";
import { Discussion } from "@/components/writing/comments/discussion";
import { WritingDocument } from "@/components/writing/writing-document";
import { ShareFormatSignal } from "@/components/writing/share/share-format-signal";
import { ShareArticleTrigger } from "@/components/writing/share/share-thought-trigger";
import { getWritingDictionary, localizeWritingTopic, writingTaxonomies } from "@/data/i18n/writing";
import { getWritingShareDictionary } from "@/data/i18n/writing-share";
import { siteConfig } from "@/data/site";
import { verifyAdminAuthorization } from "@/lib/admin/authorization";
import { getWritingDiscussionPageData } from "@/lib/comments/queries";
import { localeDetails } from "@/lib/i18n/config";
import { defaultSocialImage } from "@/lib/i18n/metadata";
import { getLocalizedPathname, localizeHref } from "@/lib/i18n/routing";
import { isNewsletterEditionId, parseWritingNewsletterPreparationStatus } from "@/lib/newsletter/preparation";
import { getLocale } from "@/lib/i18n/server";
import { absoluteSiteUrl, requireSiteUrl } from "@/lib/site-url";
import { getPublishedWritingPageArticle } from "@/lib/writing/queries";
import { legacyWritingBodyToShareBlocks, writingDocumentToShareBlocks } from "@/lib/writing/document";
import type { WritingShareContext, WritingShareSource } from "@/types/writing";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const locale = await getLocale();
  const article = await getPublishedWritingPageArticle((await params).slug, locale);
  if (!article) return {};
  const canonicalLocale = article.translationStatus === "fallback" ? article.sourceLanguage : article.language;
  const canonical = getLocalizedPathname(`/writing/${article.slug}`, canonicalLocale);
  const title = `${article.title} | Writing`;
  const languages: Record<string, string> = {
    "x-default": getLocalizedPathname(`/writing/${article.slug}`, article.sourceLanguage),
  };
  for (const targetLocale of article.availableLanguages) languages[targetLocale] = getLocalizedPathname(`/writing/${article.slug}`, targetLocale);
  return {
    title,
    description: article.excerpt,
    alternates: { canonical, languages },
    openGraph: { type: "article", locale: localeDetails[article.language].openGraphLocale, url: canonical, siteName: "btshq.online", title, description: article.excerpt, publishedTime: article.publishedAt, authors: [siteConfig.name], images: [defaultSocialImage] },
    twitter: { card: "summary_large_image", title, description: article.excerpt, images: [defaultSocialImage] },
    other: { "content-language": article.language, "ui-language": locale },
  };
}

export default async function WritingArticlePage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ newsletter?: string | string[]; newsletterEdition?: string | string[] }> }) {
  const locale = await getLocale();
  const article = await getPublishedWritingPageArticle((await params).slug, locale);
  if (!article) notFound();
  const query = await searchParams;
  const newsletterStatus = parseWritingNewsletterPreparationStatus(Array.isArray(query.newsletter) ? null : query.newsletter);
  const newsletterEditionCandidate = Array.isArray(query.newsletterEdition) ? null : query.newsletterEdition;
  const newsletterEditionId = isNewsletterEditionId(newsletterEditionCandidate) ? newsletterEditionCandidate : undefined;
  const [{ discussion, participation }, newsletterAdmin] = await Promise.all([
    getWritingDiscussionPageData(article.id),
    newsletterStatus ? verifyAdminAuthorization(true) : null,
  ]);
  const copy = getWritingDictionary(locale).article;
  const shareCopy = getWritingShareDictionary(locale);
  const dateFormatter = new Intl.DateTimeFormat(localeDetails[locale].htmlLang, { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Berlin" });
  const sourceDiffers = article.language !== locale;
  const taxonomy = writingTaxonomies[locale];
  const siteUrl = requireSiteUrl();
  const canonicalUrl = absoluteSiteUrl(getLocalizedPathname(`/writing/${article.slug}`, article.language), siteUrl);
  const shareContext: WritingShareContext = {
    articleId: article.id,
    articleSlug: article.slug,
    articleTitle: article.title,
    authorName: siteConfig.name,
    canonicalUrl,
    domain: siteConfig.domain,
    language: article.language,
    readingMinutes: article.readingMinutes,
  };
  const articleShareBlocks = article.bodyJson ? writingDocumentToShareBlocks(article.bodyJson) : legacyWritingBodyToShareBlocks(article.body);
  const articleShareSource: WritingShareSource = {
    ...shareContext,
    blocks: articleShareBlocks,
    kind: "article",
    text: articleShareBlocks.map(({ text }) => text).join("\n\n"),
  };
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        "@id": `${canonicalUrl}#article`,
        mainEntityOfPage: canonicalUrl,
        headline: article.title,
        description: article.excerpt,
        datePublished: article.publishedAt,
        inLanguage: article.language,
        author: { "@id": absoluteSiteUrl("/about#benjamin", siteUrl) },
        isPartOf: { "@id": absoluteSiteUrl("/#website", siteUrl) },
        articleSection: article.contentType,
        keywords: article.topics,
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${canonicalUrl}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Digital HQ", item: absoluteSiteUrl("/", siteUrl) },
          { "@type": "ListItem", position: 2, name: "Writing", item: absoluteSiteUrl(getLocalizedPathname("/writing", article.language), siteUrl) },
          { "@type": "ListItem", position: 3, name: article.title, item: canonicalUrl },
        ],
      },
    ],
  };

  return (
    <article className="relative overflow-hidden px-5 pb-24 pt-28 sm:px-8 sm:pt-36">
      {posthogEnabled() && <Suspense fallback={null}><PostHogArticleView contentId={"article:" + article.id} /></Suspense>}
      {legacyPageviewsEnabled() && insightsCollectionEnabled() && <Suspense fallback={null}><InsightView enabled name="article_view" contentId={"article:" + article.id} /></Suspense>}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</gu, "\\u003c") }} />
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-[58rem] bg-[radial-gradient(circle_at_72%_15%,rgba(53,208,229,0.16),transparent_30rem),radial-gradient(circle_at_18%_42%,rgba(255,122,0,0.07),transparent_22rem)]" />
      <div className="relative mx-auto max-w-[90rem]">
        <nav aria-label={copy.breadcrumb} className="font-mono text-xs text-slate-400"><ol className="flex flex-wrap items-center gap-2"><li><Link href={localizeHref("/", locale)} className="inline-flex min-h-11 items-center hover:text-white">Digital HQ</Link></li><li aria-hidden="true">/</li><li><Link href={localizeHref("/writing", locale)} className="inline-flex min-h-11 items-center hover:text-white">Writing</Link></li><li aria-hidden="true">/</li><li aria-current="page" className="max-w-full truncate text-[#35d0e5]" lang={sourceDiffers ? article.language : undefined}>{article.title}</li></ol></nav>
        {newsletterAdmin && newsletterStatus ? <WritingNewsletterStatus articleId={article.id} articleSlug={article.slug} editionId={newsletterEditionId} locale={locale} status={newsletterStatus} /> : null}
        {sourceDiffers ? <aside role="note" className="mt-8 border-l-2 border-[#ff9a3d] bg-[#ff9a3d]/[0.035] p-5 text-sm leading-6 text-slate-300"><p>{copy.sourceNotice}</p></aside> : null}
        <div lang={sourceDiffers ? article.language : undefined}>
          <header className="writing-article-hero border-b border-white/15 py-16 sm:py-24">
            <div lang={localeDetails[locale].htmlLang} className="flex flex-wrap gap-3 font-mono text-[0.7rem] font-black uppercase tracking-[0.2em] text-[#35d0e5]"><span>{taxonomy.contentTypes[article.contentType]}</span><span aria-hidden="true">&middot;</span><span>{article.language.toUpperCase()}</span><span aria-hidden="true">&middot;</span><span>{article.topics.map((topic) => localizeWritingTopic(topic, locale)).join(" / ")}</span></div>
            <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(17rem,0.34fr)] lg:items-end">
              <h1 className="max-w-5xl break-words text-[clamp(3rem,7vw,6.6rem)] font-black leading-[0.91] tracking-[-0.052em] text-white">{article.title}</h1>
              <div className="border-l-2 border-[#ff9a3d] pl-6">
                {article.deck ? <p className="text-xl font-bold leading-8 text-slate-200 sm:text-2xl sm:leading-9">{article.deck}</p> : null}
                <div lang={localeDetails[locale].htmlLang} className="mt-7 space-y-2 font-mono text-xs leading-5 text-slate-400"><p className="font-bold text-white">{siteConfig.name}</p><time dateTime={article.publishedAt}>{dateFormatter.format(new Date(article.publishedAt))}</time><p>{article.readingMinutes} {copy.minRead}</p></div>
              </div>
            </div>
          </header>
          <div className="article-reading-layout">
          <aside className="article-reading-rail"><a href="#article-reading">{copy.contentLabel} <span aria-hidden="true">↓</span></a><time dateTime={article.publishedAt}>{dateFormatter.format(new Date(article.publishedAt))}</time><p>{article.readingMinutes} {copy.minRead}</p></aside>
          <section id="article-reading" aria-label={copy.contentLabel} className="article-reading-paper mx-auto max-w-[68ch] py-16 sm:py-28">
            <aside lang={localeDetails[locale].htmlLang} className="writing-share-guide" aria-label={shareCopy.dialogTitle}>
              <div><p className="writing-share-guide-eyebrow">{shareCopy.articleTrigger}</p><p className="writing-share-guide-title">{shareCopy.dialogTitle}</p></div>
              <div className="writing-share-guide-actions"><ShareArticleTrigger copy={shareCopy} featured source={articleShareSource} /><ShareFormatSignal copy={shareCopy} detailed /></div>
            </aside>
            {article.bodyJson ? <WritingDocument document={article.bodyJson} shareContext={shareContext} shareCopy={shareCopy} /> : <ArticleBody body={article.body} shareContext={shareContext} shareCopy={shareCopy} />}
          </section>
          </div>
        </div>
        <Suspense fallback={null}><ContentContinuation source={{ kind: "writing", slug: article.slug }} locale={locale} article={article} /></Suspense>
        <NewsletterCta />
        <Discussion articleId={article.id} discussion={discussion} participation={participation} />
        <footer className="border-t border-white/15 py-14"><Link href={localizeHref("/writing", locale)} className="inline-flex min-h-11 items-center rounded-full border border-white/15 px-5 font-bold text-slate-200 hover:border-[#35d0e5]/50">{copy.back}</Link></footer>
      </div>
    </article>
  );
}
