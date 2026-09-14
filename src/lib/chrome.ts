import type { LaunchOptions } from "puppeteer";

/**
 * One set of Chrome launch options for everything that starts a browser:
 * the crawler and the PDF report. They had drifted into two copies.
 *
 * - --no-sandbox / --disable-setuid-sandbox: container runtimes don't give
 *   Chrome the kernel features its sandbox needs. The Docker image runs the
 *   app as an unprivileged user to limit what a compromised renderer could
 *   reach instead.
 * - --disable-dev-shm-usage: containers ship a tiny /dev/shm (often 64MB),
 *   and Chrome keeps shared memory there. Once it fills, tabs crash with an
 *   unhelpful "Target closed" midway through a scan. This moves that to /tmp.
 */
export const CHROME_LAUNCH_OPTIONS: LaunchOptions = {
  headless: true,
  args: ["--no-sandbox", "--disable-setuid-sandbox", "--disable-dev-shm-usage"],
};
