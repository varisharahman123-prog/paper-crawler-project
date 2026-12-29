import express from "express";
import { load } from "cheerio";

const app = express();
const PORT = Number(process.env.PORT) || 8787;

app.use(express.json());

// Allow local development and the deployed Vercel frontend.
const allowedOrigins = [
  "http://localhost:5173",
  process.env.FRONTEND_URL,
].filter(Boolean);

app.use((req, res, next) => {
  const origin = req.headers.origin;

  if (origin && allowedOrigins.includes(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
  }

  res.setHeader("Vary", "Origin");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.sendStatus(204);
  }

  next();
});

app.get("/api/health", (_req, res) => {
  res.json({ ok: true });
});

app.get("/api/search", async (req, res) => {
  try {
    const q = String(req.query.q ?? "").trim();

    if (!q) {
      return res.status(400).json({
        error: "Search query is required",
      });
    }

    const url = new URL("https://export.arxiv.org/api/query");
    url.searchParams.set("search_query", `all:${q}`);
    url.searchParams.set("start", "0");
    url.searchParams.set("max_results", "12");

    const response = await fetch(url, {
      signal: AbortSignal.timeout(20000),
    });

    if (!response.ok) {
      return res.status(502).json({
        error: "arXiv could not be reached",
      });
    }

    const xml = await response.text();
    const $ = load(xml, { xmlMode: true });

    const papers = $("entry").map((_i, entry) => {
      const item = $(entry);

      return {
        title: item.find("title").first().text().trim(),
        id: item.find("id").first().text().trim(),
        summary: item.find("summary").first().text().trim(),
        published: item.find("published").first().text().trim().slice(0, 10),
        authors: item.find("author name").map((_j, author) =>
          $(author).text().trim()
        ).get(),
      };
    }).get();

    res.json({ papers });
  } catch (error) {
    console.error("arXiv search error:", error);

    res.status(500).json({
      error: "Unable to connect to arXiv",
    });
  }
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Paper Crawler API running on port ${PORT}`);
});