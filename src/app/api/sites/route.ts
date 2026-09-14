import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { addSiteSchema, normalizeUrl } from "@/lib/validations";
import { isSafeToFetch } from "@/lib/url-safety";

// A safety cap, not a pricing tier — there's no billing yet, so this just
// keeps one account from queuing unbounded scans/Puppeteer processes.
const MAX_SITES_PER_USER = 20;

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const siteCount = await prisma.site.count({ where: { userId: session.user.id } });
  if (siteCount >= MAX_SITES_PER_USER) {
    return NextResponse.json(
      { error: `You've reached the limit of ${MAX_SITES_PER_USER} sites.` },
      { status: 403 }
    );
  }

  const json = await req.json().catch(() => null);
  const parsed = addSiteSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }

  let url: string;
  try {
    url = normalizeUrl(parsed.data.url);
  } catch {
    return NextResponse.json({ error: "Enter a valid URL" }, { status: 400 });
  }

  // Before the reachability probe, which is itself a request made from
  // inside our network.
  if (!(await isSafeToFetch(url))) {
    return NextResponse.json({ error: "That URL isn't allowed." }, { status: 400 });
  }

  const reachable = await isReachable(url);
  if (!reachable) {
    return NextResponse.json(
      {
        error:
          "We couldn't reach that URL. Check the address and make sure the site is publicly accessible.",
      },
      { status: 422 }
    );
  }

  try {
    const site = await prisma.site.create({
      data: { userId: session.user.id, url, name: parsed.data.name },
    });
    return NextResponse.json(site, { status: 201 });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      return NextResponse.json({ error: "You've already added this site." }, { status: 409 });
    }
    throw err;
  }
}

async function isReachable(url: string): Promise<boolean> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5_000);
  try {
    // Any HTTP response (even a 4xx/5xx) means the host is reachable — we're
    // only trying to rule out DNS failures, connection refusals, and
    // timeouts here, not judge the response itself.
    // "manual": a redirect is already proof the host answers, and following
    // it would let a public URL bounce this request to an internal address.
    await fetch(url, { method: "GET", redirect: "manual", signal: controller.signal });
    return true;
  } catch {
    return false;
  } finally {
    clearTimeout(timeout);
  }
}
