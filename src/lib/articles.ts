import "server-only";
import fs from "node:fs";
import path from "node:path";
import { Marked, type Tokens } from "marked";

/**
 * Articles are Markdown files in /content/articles, one per article. The file
 * name is the URL: content/articles/the-web-is-for-everyone.md is served at
 * /articles/the-web-is-for-everyone. Publishing is a commit and a push, the
 * same as shipping code; there is no admin panel to secure or keep running.
 *
 * Each file opens with a small frontmatter block:
 *
 *   ---
 *   title: The web is for everyone
 *   description: One or two sentences for the article list and link previews.
 *   date: 2026-10-18
 *   tags: [Disability, The web]
 *   image: /articles/the-web-is-for-everyone.jpg
 *   imageAlt: A screen reader user at a laptop
 *   imageAuthor: Jane Doe
 *   imageLicense: CC BY-SA 4.0
 *   imageLicenseUrl: https://creativecommons.org/licenses/by-sa/4.0
 *   imageSource: https://commons.wikimedia.org/wiki/File:...
 *   draft: true
 *   ---
 *
 * `image` is optional: a picture to use as the article's thumbnail and
 * cover, either a path in /public or a full URL, with `imageAlt` describing
 * it. Photos under a Creative Commons licence must be credited: the
 * `imageAuthor`, `imageLicense`, `imageLicenseUrl` and `imageSource` lines
 * produce the credit shown under the cover. Without one, the article
 * gets a generated cover in the brand style (see ArticleCover).
 *
 * `draft: true` keeps an article off the live site while it is being written:
 * drafts show on a local `npm run dev` server, marked as drafts, and nowhere
 * in a production build.
 */

const ARTICLES_DIR = path.join(process.cwd(), "content", "articles");
const DEFAULT_AUTHOR = "Allcess";
const WORDS_PER_MINUTE = 220;

export interface ImageCredit {
  author: string;
  license?: string;
  licenseUrl?: string;
  /** Where the photo came from, e.g. its Wikimedia Commons page. */
  source?: string;
}

export interface ArticleMeta {
  slug: string;
  title: string;
  description: string;
  /** ISO date, YYYY-MM-DD. */
  date: string;
  updated?: string;
  author: string;
  tags: string[];
  image?: string;
  imageAlt?: string;
  /** Credit for a photo that needs one (Creative Commons licences do). */
  imageCredit?: ImageCredit;
  draft: boolean;
  readingMinutes: number;
}

export interface Article extends ArticleMeta {
  html: string;
}

const showDrafts = process.env.NODE_ENV !== "production";

/**
 * Frontmatter is a handful of `key: value` lines, so it is parsed here rather
 * than pulling in a YAML library: strings (quoted or not), `[a, b]` lists and
 * true/false. Anything fancier belongs in the article body.
 */
function parseFrontmatter(source: string): { data: Record<string, unknown>; body: string } {
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!match) return { data: {}, body: source };

  const data: Record<string, unknown> = {};
  for (const line of match[1].split(/\r?\n/)) {
    const pair = line.match(/^([A-Za-z][\w-]*):\s*(.*)$/);
    if (!pair) continue;
    const [, key, raw] = pair;
    const value = raw.trim();
    if (value.startsWith("[") && value.endsWith("]")) {
      data[key] = value
        .slice(1, -1)
        .split(",")
        .map((item) => unquote(item.trim()))
        .filter(Boolean);
    } else if (value === "true" || value === "false") {
      data[key] = value === "true";
    } else {
      data[key] = unquote(value);
    }
  }
  return { data, body: source.slice(match[0].length) };
}

function unquote(value: string): string {
  const quoted = value.match(/^(["'])([\s\S]*)\1$/);
  return quoted ? quoted[2] : value;
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/<[^>]+>/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

/**
 * One Markdown renderer for every article, so they all come out the same:
 * headings get ids (an article's sections can be linked to directly), and
 * links that leave the site say so to screen readers rather than only
 * showing an icon.
 */
function createRenderer(): Marked {
  const marked = new Marked({ gfm: true });
  marked.use({
    renderer: {
      heading({ tokens, depth }: Tokens.Heading) {
        const inner = this.parser.parseInline(tokens);
        // The page title is the article's only h1, so a `#` in the body is
        // demoted rather than producing a second one.
        const level = Math.max(depth, 2);
        return `<h${level} id="${slugify(inner)}">${inner}</h${level}>\n`;
      },
      link({ href, title, tokens }: Tokens.Link) {
        const inner = this.parser.parseInline(tokens);
        const external = /^https?:\/\//.test(href) && !href.includes("allcess.com");
        const titleAttr = title ? ` title="${title}"` : "";
        return external
          ? `<a href="${href}"${titleAttr} rel="noopener">${inner}<span class="sr-only"> (external site)</span></a>`
          : `<a href="${href}"${titleAttr}>${inner}</a>`;
      },
    },
  });
  return marked;
}

const renderer = createRenderer();

function readingMinutes(body: string): number {
  const words = body.replace(/[#>*_`[\]()-]/g, " ").split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE));
}

function readArticleFile(fileName: string): Article {
  const slug = fileName.replace(/\.md$/, "");
  const source = fs.readFileSync(path.join(ARTICLES_DIR, fileName), "utf8");
  const { data, body } = parseFrontmatter(source);

  const title = typeof data.title === "string" ? data.title : slug;
  return {
    slug,
    title,
    description: typeof data.description === "string" ? data.description : "",
    date: typeof data.date === "string" ? data.date : "1970-01-01",
    updated: typeof data.updated === "string" ? data.updated : undefined,
    author: typeof data.author === "string" ? data.author : DEFAULT_AUTHOR,
    tags: Array.isArray(data.tags) ? (data.tags as string[]) : [],
    image: typeof data.image === "string" ? data.image : undefined,
    imageAlt: typeof data.imageAlt === "string" ? data.imageAlt : undefined,
    imageCredit:
      typeof data.imageAuthor === "string"
        ? {
            author: data.imageAuthor,
            license: typeof data.imageLicense === "string" ? data.imageLicense : undefined,
            licenseUrl: typeof data.imageLicenseUrl === "string" ? data.imageLicenseUrl : undefined,
            source: typeof data.imageSource === "string" ? data.imageSource : undefined,
          }
        : undefined,
    draft: data.draft === true,
    readingMinutes: readingMinutes(body),
    html: renderer.parse(body, { async: false }) as string,
  };
}

function allArticleFiles(): string[] {
  if (!fs.existsSync(ARTICLES_DIR)) return [];
  return fs.readdirSync(ARTICLES_DIR).filter((f) => f.endsWith(".md") && !f.startsWith("_"));
}

/** Every visible article, newest first, without bodies. */
export function getArticles(): ArticleMeta[] {
  return allArticleFiles()
    .map(readArticleFile)
    .filter((a) => showDrafts || !a.draft)
    .sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title))
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    .map(({ html, ...meta }) => meta);
}

export function getArticle(slug: string): Article | null {
  if (!/^[a-z0-9-]+$/.test(slug)) return null;
  const file = `${slug}.md`;
  if (!allArticleFiles().includes(file)) return null;
  const article = readArticleFile(file);
  if (article.draft && !showDrafts) return null;
  return article;
}

/** "18 October 2026". Dates are calendar days, so no time zone applies. */
export function formatArticleDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}
