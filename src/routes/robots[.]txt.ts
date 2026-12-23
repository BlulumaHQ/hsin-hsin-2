import { createFileRoute } from "@tanstack/react-router";
import { PREVIEW_MODE, SITE_URL } from "@/lib/site";

// AI crawler policy (Sony, Dec 2026):
// - Preview: block everything (search engines and all AI bots).
// - Live: block AI *training* crawlers only. AI *search* crawlers (OAI-SearchBot, ChatGPT-User,
//   PerplexityBot, Claude-SearchBot, Claude-User…) and Google/Bing stay allowed so the client
//   shows up in ChatGPT / Perplexity / Google AI answers. Never add search bots to this list.
const AI_TRAINING_BOTS = [
  "GPTBot", // OpenAI training
  "ClaudeBot", // Anthropic training
  "Google-Extended", // Gemini training (does not affect Google Search)
  "Applebot-Extended", // Apple AI training (does not affect Siri/Spotlight search)
  "CCBot", // Common Crawl (feeds most AI training sets)
  "meta-externalagent", // Meta AI training
  "Bytespider", // ByteDance
  "Amazonbot",
  "cohere-training-data-crawler",
];

function liveRobots(): string {
  const blocked = AI_TRAINING_BOTS.map((b) => `User-agent: ${b}\nDisallow: /\n`).join("\n");
  return `${blocked}\nUser-agent: *\nAllow: /\n\nSitemap: ${new URL("/sitemap.xml", SITE_URL)}\n`;
}

export const Route = createFileRoute("/robots.txt")({
  server: {
    handlers: {
      GET: () =>
        new Response(PREVIEW_MODE ? "User-agent: *\nDisallow: /\n" : liveRobots(), {
          headers: { "Content-Type": "text/plain" },
        }),
    },
  },
});
