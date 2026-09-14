/**
 * Crawl limits shared by the crawler and the UI that describes it.
 *
 * Deliberately import-free, so a client component can read the page cap
 * without dragging scan-runner (and Puppeteer with it) into the browser
 * bundle. The progress panel used to hard-code its own copy of this number,
 * and kept saying 40 for a moment after the cap went to 100.
 */
export const MAX_PAGES = 100;
