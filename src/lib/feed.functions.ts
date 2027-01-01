import { createServerFn } from "@tanstack/react-start";
import { marketSchema, newsSchema } from "./news";

export const getFeed = createServerFn({ method: "GET" }).handler(async () => {
  const base = "https://trust-i-atlas.lovable.app/api/public/v1/";
  const [news, market] = await Promise.allSettled([
    fetch(`${base}news`, { signal: AbortSignal.timeout(10000) }).then(async (r) => {
      if (!r.ok) throw new Error("News unavailable");
      return newsSchema.parse(await r.json());
    }),
    fetch(`${base}market?limit=6`, { signal: AbortSignal.timeout(10000) }).then(async (r) => {
      if (!r.ok) throw new Error("Market unavailable");
      return marketSchema.parse(await r.json());
    }),
  ]);
  return {
    stories: news.status === "fulfilled" ? news.value.items : [],
    newsError: news.status === "rejected",
    market: market.status === "fulfilled" ? market.value.data : [],
    marketWarning:
      market.status === "fulfilled"
        ? (market.value.warning ?? "")
        : "Market data is temporarily unavailable.",
    fetchedAt: market.status === "fulfilled" ? market.value.fetchedAt : "",
  };
});
