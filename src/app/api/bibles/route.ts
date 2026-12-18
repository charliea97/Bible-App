import { connection } from "next/server";
import { listBibles, DEFAULT_BIBLE_ID } from "@/lib/bible";
import { handleError } from "@/lib/http";

export async function GET() {
  await connection(); // request-time; listBibles() itself is cached
  try {
    const bibles = await listBibles();
    return Response.json(
      { bibles, defaultId: DEFAULT_BIBLE_ID },
      { headers: { "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=604800" } },
    );
  } catch (e) {
    return handleError(e);
  }
}
