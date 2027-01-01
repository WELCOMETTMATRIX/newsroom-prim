import { z } from "zod";

export const newsSchema = z.object({
  items: z.array(
    z.object({
      id: z.string(),
      title: z.string(),
      url: z.string().url(),
      source: z.string(),
      publishedAt: z.string(),
    }),
  ),
});
export const marketSchema = z.object({
  data: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      symbol: z.string(),
      price: z.number(),
      change24h: z.number(),
      verified: z.boolean(),
    }),
  ),
  warning: z.string().optional(),
  fetchedAt: z.string(),
});
export type Story = z.infer<typeof newsSchema>["items"][number];
export const topics = [
  "All news",
  "Bitcoin",
  "Ethereum",
  "DeFi",
  "Altcoins",
  "Regulation",
  "AI & Web3",
];
export function topicFor(title: string): string {
  if (/bitcoin|\bbtc\b/i.test(title)) return "Bitcoin";
  if (/ethereum|\beth\b/i.test(title)) return "Ethereum";
  if (/regulat|congress|license|clarity|\bsec\b|mica|law/i.test(title)) return "Regulation";
  if (/\bai\b|quantum|web3/i.test(title)) return "AI & Web3";
  if (/defi|protocol|yield|lending/i.test(title)) return "DeFi";
  return "Altcoins";
}
export function filterStories(
  stories: Story[],
  topic: string,
  search: string,
  source: string,
): Story[] {
  return stories.filter(
    (story) =>
      (topic === "All news" || topicFor(story.title) === topic) &&
      (!source || story.source === source) &&
      `${story.title} ${story.source}`.toLowerCase().includes(search.toLowerCase().trim()),
  );
}
export function safeStoryUrl(url: string): string | undefined {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" ? parsed.href : undefined;
  } catch {
    return undefined;
  }
}
