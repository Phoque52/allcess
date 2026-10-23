import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ArticleCover } from "@/components/articles/ArticleCover";
import { Reveal } from "@/components/motion/Reveal";
import { Section, SectionLabel, AccentHeading } from "@/components/marketing/Section";
import { CtaBand } from "@/components/marketing/CtaBand";
import { formatArticleDate, getArticles } from "@/lib/articles";

export const metadata = {
  title: "Articles",
  description:
    "Writing on disability, the web, and what it takes for an online store to work for everyone who visits it.",
};

export default function ArticlesPage() {
  const articles = getArticles();

  return (
    <>
      <Section bordered={false}>
        <Reveal>
          <SectionLabel>Articles</SectionLabel>
          <AccentHeading as="h1" className="mt-5">
            Disability, the web, and the stores on it
          </AccentHeading>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-ink/70">
            Writing on who gets shut out of the internet, why it happens, and what a small
            online store can do about it.
          </p>
        </Reveal>
      </Section>

      <Section tinted>
        {articles.length === 0 ? (
          <p className="text-ink/70">The first articles are on their way.</p>
        ) : (
          /* One row per article: the cover on the left, the text beside it,
             every title on the same edge so the list scans top to bottom. */
          <ol className="space-y-12">
            {articles.map((article) => (
              <li key={article.slug}>
                <Link
                  href={`/articles/${article.slug}`}
                  className="group grid items-center gap-6 md:grid-cols-[22rem_1fr] md:gap-10"
                >
                  <ArticleCover
                    slug={article.slug}
                    image={article.image}
                    sizes="(min-width: 768px) 22rem, 100vw"
                    // No alt here: the link already says what it leads to,
                    // and a description would be read out a second time.
                    className="transition-colors duration-150 group-hover:border-line-strong"
                  />
                  <div className="max-w-2xl">
                    <p className="text-sm text-ink/60">
                      <time dateTime={article.date}>{formatArticleDate(article.date)}</time>
                      <span aria-hidden="true"> · </span>
                      {article.readingMinutes} min read
                    </p>
                    <h2 className="mt-3 text-2xl font-semibold text-ink transition-colors group-hover:text-rust-deep">
                      {article.title}
                    </h2>
                    {article.description && (
                      <p className="mt-3 text-base leading-7 text-ink/70">{article.description}</p>
                    )}
                    <p className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-rust-deep">
                      Read the article
                      <ArrowRight
                        size={15}
                        aria-hidden="true"
                        className="transition-transform duration-150 group-hover:translate-x-0.5"
                      />
                    </p>
                  </div>
                </Link>
              </li>
            ))}
          </ol>
        )}
      </Section>

      <CtaBand />
    </>
  );
}
