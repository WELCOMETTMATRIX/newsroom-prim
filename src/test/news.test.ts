import { describe, expect, it } from "vitest";
import { filterStories, safeStoryUrl, topicFor, type Story } from "../lib/news";
const stories: Story[] = [
  {
    id: "1",
    title: "Bitcoin ETF inflows rise",
    source: "CoinDesk",
    url: "https://www.coindesk.com/story",
    publishedAt: "2027-01-01T10:00:00Z",
  },
  {
    id: "2",
    title: "Ethereum researcher examines privacy",
    source: "Decrypt",
    url: "https://decrypt.co/story",
    publishedAt: "2027-01-01T10:00:00Z",
  },
];
describe("News filters", () => {
  it("filters by headline topic", () => {
    expect(filterStories(stories, "Bitcoin", "", "")).toEqual([stories[0]]);
  });
  it("searches headlines and sources without case sensitivity", () => {
    expect(filterStories(stories, "All news", "  decrypt ", "")).toEqual([stories[1]]);
  });
  it("combines source and topic filters", () => {
    expect(filterStories(stories, "Bitcoin", "", "Decrypt")).toEqual([]);
  });
  it("uses keyword labels rather than predictions", () => {
    expect(topicFor("Congress debates crypto regulation")).toBe("Regulation");
  });
  it("does not allow executable article links", () => {
    expect(safeStoryUrl("javascript:alert(1)")).toBeUndefined();
    expect(safeStoryUrl(stories[0]?.url ?? "")).toBe("https://www.coindesk.com/story");
  });
});
