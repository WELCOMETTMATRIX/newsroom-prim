import { createFileRoute } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import {
  ArrowUpRight,
  ArrowRight,
  Search,
  Bookmark,
  Newspaper,
  BarChart3,
  Radio,
  ChevronRight,
  RefreshCw,
  Globe,
  ShieldCheck,
  X,
  Pause,
  Play,
  Menu,
} from "lucide-react";
import { z } from "zod";
import { getFeed } from "@/lib/feed.functions";
import { filterStories, topicFor, topics, safeStoryUrl, type Story } from "@/lib/news";
import bitcoin from "@/assets/bitcoin.asset.json";
import ethereum from "@/assets/ethereum.asset.json";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const feedOptions = queryOptions({
  queryKey: ["prism-feed"],
  queryFn: () => getFeed(),
  staleTime: 60000,
});
export const Route = createFileRoute("/")({
  validateSearch: z.object({
    topic: z.string().optional(),
    q: z.string().optional(),
    source: z.string().optional(),
    view: z.string().optional(),
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(feedOptions),
  head: () => ({
    meta: [
      { title: "PRISM News — A clearer view of crypto" },
      {
        name: "description",
        content:
          "Your crypto news, in focus. Explore source-attributed headlines, Bitcoin, Ethereum, DeFi and market updates powered by PRISM.",
      },
      { property: "og:title", content: "PRISM News — A clearer view of crypto" },
      {
        property: "og:description",
        content: "The stories shaping crypto, from the sources that matter.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  errorComponent: () => (
    <div className="error-screen">
      <h1>The newsroom is temporarily unavailable</h1>
      <a href="/">Try again</a>
    </div>
  ),
  notFoundComponent: () => <div className="error-screen">Page not found</div>,
  component: Newsroom,
});
function imageFor(story: Story) {
  return topicFor(story.title) === "Ethereum" || topicFor(story.title) === "AI & Web3"
    ? ethereum.url
    : bitcoin.url;
}
function published(story: Story) {
  const date = new Date(story.publishedAt);
  return Number.isNaN(date.getTime())
    ? "Publication time unavailable"
    : date.toLocaleString("en-US", {
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
        timeZone: "UTC",
      }) + " UTC";
}
function Source({ name }: { name: string }) {
  return (
    <span className="source-name">
      <span
        className={`source-dot ${name === "CoinDesk" ? "coindesk" : name === "Decrypt" ? "decrypt" : ""}`}
      />
      {name}
    </span>
  );
}
function StoryCard({ story, saved, onSave }: { story: Story; saved: boolean; onSave: () => void }) {
  return (
    <article className="story-card">
      <a
        className="story-image"
        href={safeStoryUrl(story.url)}
        target="_blank"
        rel="noopener noreferrer"
      >
        <img
          src={imageFor(story)}
          alt={`${topicFor(story.title)} editorial illustration`}
          loading="lazy"
        />
        <span className="image-topic">{topicFor(story.title)}</span>
      </a>
      <div className="story-body">
        <div className="story-meta">
          <Source name={story.source} />
          <button
            className={`icon-button ${saved ? "is-saved" : ""}`}
            aria-label={`${saved ? "Unsave" : "Save"} ${story.title}`}
            onClick={onSave}
          >
            <Bookmark size={16} fill={saved ? "currentColor" : "none"} />
          </button>
        </div>
        <a
          className="story-title"
          href={safeStoryUrl(story.url)}
          target="_blank"
          rel="noopener noreferrer"
        >
          <h3>{story.title}</h3>
        </a>
        <div className="story-bottom">
          <span>{published(story)}</span>
          <ArrowUpRight size={16} />
        </div>
      </div>
    </article>
  );
}
function Newsroom() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const [saved, setSaved] = useState<string[]>([]);
  const [paused, setPaused] = useState(true);
  const [ready, setReady] = useState(false);
  const [menu, setMenu] = useState(false);
  const [limit, setLimit] = useState(9);
  useEffect(() => {
    setReady(true);
    setPaused(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);
  const { data, refetch, isFetching } = useSuspenseQuery({
    ...feedOptions,
    refetchInterval: paused ? false : 120000,
    refetchIntervalInBackground: false,
  });
  const topic = topics.includes(search.topic ?? "") ? (search.topic ?? "All news") : "All news";
  const update = (values: {
    topic?: string | undefined;
    q?: string | undefined;
    source?: string | undefined;
    view?: string | undefined;
  }) => {
    setLimit(9);
    void navigate({ to: ".", search: (prev) => ({ ...prev, ...values }) });
  };
  const toggleSave = (id: string) =>
    setSaved((prev) => (prev.includes(id) ? prev.filter((value) => value !== id) : [...prev, id]));
  const lead = data.stories.find((story) => topicFor(story.title) === "Bitcoin") ?? data.stories[0];
  const secondary = data.stories.find((story) => topicFor(story.title) === "Ethereum");
  const filtered = filterStories(data.stories, topic, search.q ?? "", search.source ?? "").filter(
    (story) => search.view !== "saved" || saved.includes(story.id),
  );
  const featured = !search.q && topic === "All news" && !search.source && search.view !== "saved";
  return (
    <div className="app-shell">
      <aside className={`sidebar ${menu ? "mobile-open" : ""}`}>
        <a className="brand" href="/">
          <span className="prism-mark">△</span>
          <span>
            PRISM<span className="brand-sub">NEWS</span>
          </span>
        </a>
        <button
          className="mobile-close icon-button"
          aria-label="Close navigation"
          onClick={() => setMenu(false)}
        >
          <X />
        </button>
        <div className="sidebar-label">YOUR DAILY EDGE</div>
        <nav aria-label="Main navigation">
          <button
            className={search.view !== "saved" ? "nav-item active" : "nav-item"}
            onClick={() => {
              update({ view: undefined, topic: undefined, source: undefined, q: undefined });
              setMenu(false);
            }}
          >
            <Newspaper size={18} />
            News feed
            <span className="nav-indicator" />
          </button>
          <a
            className="nav-item"
            href="https://trust-i-atlas.lovable.app/"
            target="_blank"
            rel="noopener noreferrer"
          >
            <BarChart3 size={18} />
            Markets
            <ArrowUpRight size={13} />
          </a>
          <button
            className={search.view === "saved" ? "nav-item active" : "nav-item"}
            onClick={() => {
              update({ view: "saved" });
              setMenu(false);
            }}
          >
            <Bookmark size={18} />
            Saved stories<span className="saved-count">{saved.length}</span>
          </button>
        </nav>
        <div className="sidebar-label topic-label">EXPLORE TOPICS</div>
        <nav aria-label="Explore topics">
          {topics.slice(1).map((item, i) => (
            <button
              key={item}
              className={`topic-nav ${topic === item ? "selected" : ""}`}
              onClick={() => {
                update({ topic: item, view: undefined });
                setMenu(false);
              }}
            >
              <span className={`topic-dot dot-${i}`} />
              {item}
              <ChevronRight size={13} />
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="engine-card">
            <ShieldCheck size={23} />
            <strong>Clarity. Not noise.</strong>
            <p>
              Powered by the PRISM engine.
              <br />
              Original sources. Real data.
            </p>
            <a href="https://trust-i-atlas.lovable.app/" target="_blank" rel="noopener noreferrer">
              Explore PRISM <ArrowUpRight size={13} />
            </a>
          </div>
          <span className="sidebar-footer">
            <span className="live-dot" />
            Independent perspective
          </span>
        </div>
      </aside>
      <div className="main-shell">
        <header className="topbar">
          <div className="breadcrumb">
            <button
              className="mobile-toggle icon-button"
              aria-label="Open navigation"
              onClick={() => setMenu(true)}
            >
              <Menu size={20} />
            </button>
            <Globe size={15} />
            <span>The crypto newsroom</span>
          </div>
          <div className="header-right">
            <span className="date-label">
              {data.fetchedAt
                ? new Date(data.fetchedAt).toLocaleDateString("en-US", {
                    weekday: "short",
                    month: "short",
                    day: "numeric",
                    timeZone: "UTC",
                  })
                : "PRISM News"}
            </span>
            <span className="header-divider" />
            <span className="live-label">
              <span className="live-dot" />
              {paused ? "FEED PAUSED" : "LIVE FEED"}
            </span>
          </div>
        </header>
        <div className="ticker" aria-label="Market prices">
          {data.market.length ? (
            data.market.map((token) => (
              <div className="ticker-token" key={token.id}>
                <span className={`coin-icon ${token.symbol.toLowerCase()}`}>
                  {token.symbol === "BTC" ? "₿" : token.symbol === "ETH" ? "◆" : token.symbol[0]}
                </span>
                <strong>{token.symbol}</strong>
                <span>
                  $
                  {token.price.toLocaleString("en-US", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </span>
                <span className={token.change24h >= 0 ? "positive" : "negative"}>
                  {token.change24h >= 0 ? "+" : ""}
                  {token.change24h.toFixed(2)}%
                </span>
              </div>
            ))
          ) : (
            <span>Market prices temporarily unavailable</span>
          )}
        </div>
        <main>
          <div className="page-heading">
            <div className="eyebrow">
              <span className="tiny-line" />
              INFORMATION IS YOUR ADVANTAGE
            </div>
            <div className="heading-row">
              <div>
                <h1>
                  Your crypto. <span>In focus.</span>
                </h1>
                <p>The stories shaping the market. The sources that matter.</p>
              </div>
              <button
                className="refresh-button"
                onClick={() => void refetch()}
                disabled={isFetching}
              >
                <RefreshCw size={15} className={isFetching ? "spinning" : ""} />
                {isFetching ? "Updating" : "Refresh feed"}
              </button>
            </div>
          </div>
          {featured && lead && (
            <section className="featured-grid" aria-label="Featured stories">
              <a
                className="lead-story"
                href={safeStoryUrl(lead.url)}
                target="_blank"
                rel="noopener noreferrer"
              >
                <img
                  src={bitcoin.url}
                  alt="Gold Bitcoin coin on dark stone, editorial illustration"
                  fetchPriority="high"
                />
                <div className="lead-shade" />
                <span className="top-story-label">
                  <span className="live-dot" />
                  IN THE SPOTLIGHT
                </span>
                <div className="lead-content">
                  <span className="pill">{topicFor(lead.title)}</span>
                  <h2>{lead.title}</h2>
                  <div className="lead-footer">
                    <Source name={lead.source} />
                    <span>{published(lead)}</span>
                    <span className="circle-arrow">
                      <ArrowUpRight size={19} />
                    </span>
                  </div>
                </div>
              </a>
              <div className="feature-side">
                {secondary && (
                  <a
                    className="secondary-story"
                    href={safeStoryUrl(secondary.url)}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <img
                      src={ethereum.url}
                      alt="Illuminated Ethereum glass sculpture, editorial illustration"
                      fetchPriority="high"
                    />
                    <div className="lead-shade" />
                    <div className="secondary-content">
                      <span className="pill">Ethereum</span>
                      <h2>{secondary.title}</h2>
                      <div className="secondary-meta">
                        <Source name={secondary.source} />
                        <ArrowUpRight size={17} />
                      </div>
                    </div>
                  </a>
                )}
                <div className="editorial-note">
                  <span className="note-icon">
                    <Radio size={19} />
                  </span>
                  <div>
                    <span className="eyebrow">SIGNAL OVER NOISE</span>
                    <h3>A wider lens on crypto.</h3>
                    <p>
                      Three trusted publications.
                      <br />
                      One place to stay informed.
                    </p>
                  </div>
                  <ArrowUpRight size={18} />
                </div>
              </div>
            </section>
          )}
          <div className="content-grid">
            <section className="news-section">
              <div className="section-heading">
                <h2>
                  {search.view === "saved" ? "Saved stories" : "Latest news"}
                  <span className="count-badge">{filtered.length}</span>
                </h2>
                <div className="feed-controls">
                  {ready && (
                    <button
                      className="icon-button"
                      aria-label={paused ? "Resume live updates" : "Pause live updates"}
                      onClick={() => setPaused((prev) => !prev)}
                    >
                      {paused ? <Play size={14} /> : <Pause size={14} />}
                    </button>
                  )}
                  <span className="small-muted">
                    {paused ? "Updates paused" : "Updates every 2 min"}
                  </span>
                </div>
              </div>
              <div className="topic-tabs" aria-label="Filter news by topic">
                {topics.map((item) => (
                  <button
                    key={item}
                    className={topic === item ? "topic-tab current" : "topic-tab"}
                    onClick={() => update({ topic: item === "All news" ? undefined : item })}
                  >
                    {item}
                  </button>
                ))}
              </div>
              <div className="filter-row">
                <div className="search-field">
                  <Search size={16} />
                  <input
                    aria-label="Search news"
                    placeholder="Search stories, topics, or sources..."
                    value={search.q ?? ""}
                    onChange={(event) => update({ q: event.target.value || undefined })}
                  />
                  {search.q && (
                    <button
                      className="icon-button"
                      aria-label="Clear search"
                      onClick={() => update({ q: undefined })}
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>
                <Select
                  value={search.source ?? "all"}
                  onValueChange={(value) => update({ source: value === "all" ? undefined : value })}
                >
                  <SelectTrigger className="source-select" aria-label="Filter by source">
                    <SelectValue placeholder="All sources" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All sources</SelectItem>
                    {["CoinDesk", "Cointelegraph", "Decrypt"].map((source) => (
                      <SelectItem key={source} value={source}>
                        {source}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              {data.newsError && (
                <div role="alert" className="empty-state">
                  <Radio />
                  <h3>The news feed is taking a break.</h3>
                  <p>PRISM is temporarily unavailable. Try refreshing in a moment.</p>
                </div>
              )}
              {!data.newsError && filtered.length === 0 && (
                <div className="empty-state">
                  <Bookmark />
                  <h3>
                    {search.view === "saved"
                      ? "Your reading list starts here."
                      : "No stories found."}
                  </h3>
                  <p>
                    {search.view === "saved"
                      ? "Bookmark a story to save it for this visit."
                      : "Try another topic, source, or search."}
                  </p>
                  <button
                    onClick={() =>
                      update({ q: undefined, topic: undefined, source: undefined, view: undefined })
                    }
                  >
                    Back to all news <ArrowRight size={15} />
                  </button>
                </div>
              )}
              <div className="stories-grid">
                {filtered.slice(0, limit).map((story) => (
                  <StoryCard
                    key={story.id}
                    story={story}
                    saved={saved.includes(story.id)}
                    onSave={() => toggleSave(story.id)}
                  />
                ))}
              </div>
              {filtered.length > limit && (
                <button className="load-more" onClick={() => setLimit((prev) => prev + 9)}>
                  More stories <ArrowRight size={16} />
                </button>
              )}
              <p className="session-note">
                Bookmarks are saved for this visit. Images are editorial illustrations.
              </p>
            </section>
            <aside className="right-rail">
              <section className="rail-card">
                <div className="rail-title">
                  <h2>On the radar</h2>
                  <span className="live-dot" />
                </div>
                <span className="rail-subtitle">STORIES WORTH YOUR ATTENTION</span>
                {data.stories.slice(0, 4).map((story, i) => (
                  <a
                    className="radar-story"
                    href={safeStoryUrl(story.url)}
                    key={story.id}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <span className="radar-number">0{i + 1}</span>
                    <div>
                      <h3>{story.title}</h3>
                      <Source name={story.source} />
                    </div>
                  </a>
                ))}
              </section>
              <section className="rail-card sources-card">
                <div className="rail-title">
                  <h2>From the source</h2>
                  <ShieldCheck size={16} />
                </div>
                <p>Original reporting. Always attributed.</p>
                {["CoinDesk", "Cointelegraph", "Decrypt"].map((source) => (
                  <button
                    key={source}
                    className="source-row"
                    onClick={() => update({ source, view: undefined })}
                  >
                    <Source name={source} />
                    <ArrowUpRight size={15} />
                  </button>
                ))}
                <div className="sources-footnote">
                  Headlines link directly to the original publication.
                </div>
              </section>
              <div className="market-note">
                <ShieldCheck size={16} />
                <p>
                  {data.marketWarning || "Market prices supplied by PRISM."}{" "}
                  {data.market.some((token) => !token.verified)
                    ? "Displayed quotes are unverified."
                    : ""}
                </p>
              </div>
              <div className="rail-bottom">
                <span className="prism-mark small">△</span>
                <span>A clearer view of crypto.</span>
              </div>
            </aside>
          </div>
          <footer className="page-footer">
            <span>
              © {data.fetchedAt ? new Date(data.fetchedAt).getUTCFullYear() : "2027"} PRISM News
            </span>
            <span>Stay informed. Think independently.</span>
            <span>Not financial advice.</span>
          </footer>
        </main>
      </div>
    </div>
  );
}
