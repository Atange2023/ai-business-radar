import { fallbackNews } from "../../lib/fallback-data";
import { normalizeNewsItem } from "../../lib/domain";

export async function GET() {
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const upstream = new URL("https://aihot.virxact.com/api/public/items");
  upstream.searchParams.set("mode", "selected");
  upstream.searchParams.set("since", since);
  upstream.searchParams.set("take", "50");

  try {
    const response = await fetch(upstream, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/124 Safari/537.36",
      },
      signal: AbortSignal.timeout(8000),
    });

    if (!response.ok) throw new Error("AI HOT unavailable");
    const payload = (await response.json()) as { items?: unknown[] };
    const items = (payload.items ?? [])
      .map(normalizeNewsItem)
      .filter((item) => item !== null);

    if (!items.length) throw new Error("AI HOT returned no selected items");

    return Response.json({
      items,
      fetchedAt: new Date().toISOString(),
      stale: false,
    });
  } catch {
    return Response.json({
      items: fallbackNews,
      fetchedAt: new Date().toISOString(),
      stale: true,
    });
  }
}
