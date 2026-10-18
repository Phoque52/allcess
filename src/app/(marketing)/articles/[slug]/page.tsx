import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { ArticleCover } from "@/components/articles/ArticleCover";
import { CtaBand } from "@/components/marketing/CtaBand";
import { formatArticleDate, getArticle, getArticles, type ImageCredit } from "@/lib/articles";
import { btnPrimary } from "@/lib/styles";

// Every article is known at build time, so each one is a static page, and an
// unknown slug is a 404 rather than a server render.
export const dynamicParams = false;

export function generateStaticParams() {
  return getArticles().map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) return {};
  return {
    title: article.title,
    description: article.description,
    authors: [{ name: article.author }],
    openGraph: {
      type: "article",
      title: article.title,
      description: article.description,
      publishedTime: article.date,
      modifiedTime: article.updated ?? article.date,
      authors: [article.author],
      tags: article.tags,
      ...(article.image ? { images: [{ url: article.image, alt: article.imageAlt }] } : {}),
    },
  };
}

/**
 * "Photo: Jane Doe, CC BY-SA 4.0, via Wikimedia Commons": the author, the
 * licence and the source, which is what Creative Commons licences require.
 */
function PhotoCredit({ credit }: { credit: ImageCredit }) {
  const linkClass = "underline underline-offset-2 transition-colors hover:text-ink";
  return (
    <figcaption className="mt-3 text-sm text-ink/60">
      Photo: {credit.author}
      {credit.license && (
        <>
          ,{" "}
          {credit.licenseUrl ? (
            <a href={credit.licenseUrl} rel="noopener license" className={linkClass}>
              {credit.license}
            </a>
          ) : (
            credit.license
          )}
        </>
      )}
      {credit.source && (
        <>
          , via{" "}
          <a href={credit.source} rel="noopener" className={linkClass}>
            {credit.source.includes("wikimedia.org") ? "Wikimedia Commons" : "source"}
          </a>
        </>
      )}
    </figcaption>
  );
}

function MetaItem({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-sm text-ink/60">{label}</dt>
      <dd className="mt-1 text-sm font-medium text-ink">{children}</dd>
    </div>
  );
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) notFound();

  return (
    <>
      {/* Everything sits on the site's left edge, the same line as the logo
          and every other page's headings. The reading column is capped at
          44rem; the details go in a sidebar beside it on wide screens and
          under the title on narrow ones. */}
      <article className="mx-auto max-w-page px-6 pb-20 pt-12 md:pb-24 lg:px-8">
        <Link
          href="/articles"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-ink/60 transition-colors hover:text-ink"
        >
          <ArrowLeft size={15} aria-hidden="true" />
          All articles
        </Link>

        <header className="mt-10 max-w-[44rem]">
          <h1 className="text-balance text-4xl font-semibold text-ink md:text-5xl">
            {article.title}
          </h1>
          {article.description && (
            <p className="mt-6 text-xl leading-8 text-ink/70">{article.description}</p>
          )}
        </header>

        <div className="mt-10 grid gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,44rem)_1fr]">
          {/* First in the source, so on a phone the details sit under the
              title; from lg it moves into the second column, beside the text. */}
          <aside className="lg:col-start-2 lg:row-start-1">
            <div className="lg:sticky lg:top-24">
              <dl className="grid grid-cols-2 gap-x-6 gap-y-5 border-y border-line py-6 sm:grid-cols-4 lg:grid-cols-1 lg:border-y-0 lg:border-l lg:py-0 lg:pl-8">
                <MetaItem label="Written by">{article.author}</MetaItem>
                <MetaItem label="Published">
                  <time dateTime={article.date}>{formatArticleDate(article.date)}</time>
                </MetaItem>
                <MetaItem label="Reading time">{article.readingMinutes} minutes</MetaItem>
                {article.tags.length > 0 && (
                  <MetaItem label="Topics">{article.tags.join(", ")}</MetaItem>
                )}
              </dl>

              <div className="mt-8 hidden rounded-lg border border-line bg-surface p-6 shadow-sm lg:ml-8 lg:block">
                <p className="text-base font-semibold text-ink">Check your own store</p>
                <p className="mt-2 text-sm leading-6 text-ink/70">
                  Allcess crawls your storefront and turns what it finds into a work list,
                  grouped by fix.
                </p>
                <Link href="/signup" className={`mt-5 w-full ${btnPrimary}`}>
                  Scan my store
                </Link>
              </div>
            </div>
          </aside>
          <div className="min-w-0 lg:col-start-1 lg:row-start-1">
            <figure>
              <ArticleCover
                slug={article.slug}
                image={article.image}
                imageAlt={article.imageAlt}
                priority
              />
              {article.imageCredit && <PhotoCredit credit={article.imageCredit} />}
            </figure>

            <div
              className="article-body mt-12"
              // Rendered from Markdown files in this repository at build time,
              // never from anything a visitor can submit.
              dangerouslySetInnerHTML={{ __html: article.html }}
            />

            {article.updated && (
              <p className="mt-12 text-sm text-ink/60">
                Last updated{" "}
                <time dateTime={article.updated}>{formatArticleDate(article.updated)}</time>
              </p>
            )}
          </div>

        </div>
      </article>

      <CtaBand />
    </>
  );
}
