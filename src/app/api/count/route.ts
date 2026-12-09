import { cacheLife } from "next/cache";
import { NextResponse } from "next/server";
import { countRows } from "@/lib/appsScript";

/** Public counter, cached for 5 minutes on the server and the CDN. */
async function cachedCount(): Promise<number | null> {
  "use cache";
  cacheLife({ stale: 300, revalidate: 300, expire: 3600 });
  return countRows();
}

export async function GET() {
  const count = await cachedCount();
  return NextResponse.json(
    { count },
    { headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600" } },
  );
}
