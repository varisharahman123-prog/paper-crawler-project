import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";

type Paper = {
  id: string;
  title: string;
  authors: string;
  summary: string;
  published: string;
};

type Position = {
  x: number;
  y: number;
  angle: number;
};

function SpiderWeb() {
  return (
    <svg className="spider-web" viewBox="0 0 160 160">
      <g fill="none" stroke="currentColor" strokeWidth="1.2">
        <path d="M80 0 V160 M0 80 H160 M23 23 L137 137 M137 23 L23 137" />
        <path d="M80 20 Q115 40 140 80 Q115 120 80 140 Q45 120 20 80 Q45 40 80 20Z" />
        <path d="M80 40 Q105 52 120 80 Q105 108 80 120 Q55 108 40 80 Q55 52 80 40Z" />
        <path d="M80 60 Q95 66 100 80 Q95 94 80 100 Q65 94 60 80 Q65 66 80 60Z" />
      </g>
    </svg>
  );
}

function SpiderBuddy({
  papers,
  hunting,
  selected,
}: {
  papers: Paper[];
  hunting: boolean;
  selected: Paper | null;
}) {
  const [position, setPosition] = useState<Position>({
    x: 35,
    y: 120,
    angle: 0,
  });

  const [webVisible, setWebVisible] = useState(false);
  const [drop, setDrop] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let timer: number | undefined;

    const wander = () => {
      if (cancelled) return;

      const cards = Array.from(
        document.querySelectorAll<HTMLElement>(".paper-card")
      );

      let x: number;
      let y: number;

      if (cards.length > 0) {
        const index = Math.floor(Math.random() * cards.length);
        const rect = cards[index].getBoundingClientRect();

        x = rect.left + Math.random() * Math.max(10, rect.width - 85);
        y = rect.top + Math.random() * Math.max(10, rect.height - 60);
      } else {
        x = Math.random() * Math.max(0, window.innerWidth - 90);
        y = 100 + Math.random() * Math.max(0, window.innerHeight - 180);
      }

      setPosition({
        x: Math.max(0, Math.min(window.innerWidth - 85, x)),
        y: Math.max(0, Math.min(window.innerHeight - 65, y)),
        angle: Math.random() > 0.5 ? 8 : -8,
      });

      setWebVisible(Math.random() > 0.55);
      setDrop(true);

      window.setTimeout(() => {
        if (!cancelled) setDrop(false);
      }, 1500);

      timer = window.setTimeout(wander, hunting ? 2200 : 4000);
    };

    wander();

    return () => {
      cancelled = true;
      if (timer) window.clearTimeout(timer);
    };
  }, [papers, hunting]);

  useEffect(() => {
    if (!selected) return;

    setWebVisible(true);
    const timer = window.setTimeout(() => setWebVisible(false), 3500);

    return () => window.clearTimeout(timer);
  }, [selected]);

  return (
    <div
      className={`spider-roamer ${drop ? "dropping" : ""}`}
      style={{
        left: position.x,
        top: position.y,
        transform: `rotate(${position.angle}deg)`,
      }}
    >
      {drop && <div className="silk-thread" />}

      {webVisible && (
        <div className="web-decoration">
          <SpiderWeb />
        </div>
      )}

      <svg
        viewBox="0 0 100 75"
        width="75"
        height="58"
        className="spider-svg"
        xmlns="http://www.w3.org/2000/svg"
      >
        <g className="legs-left">
          <path d="M39 31 L27 19 L10 12 L3 17" />
          <path d="M38 34 L23 29 L8 32 L2 39" />
          <path d="M39 38 L24 44 L10 54 L4 51" />
          <path d="M42 40 L31 53 L22 68 L15 69" />
        </g>

        <g className="legs-right">
          <path d="M61 31 L73 19 L90 12 L97 17" />
          <path d="M62 34 L77 29 L92 32 L98 39" />
          <path d="M61 38 L76 44 L90 54 L96 51" />
          <path d="M58 40 L69 53 L78 68 L85 69" />
        </g>

        <ellipse cx="56" cy="39" rx="15" ry="12" fill="#08090d" />
        <ellipse cx="39" cy="35" rx="9" ry="8" fill="#10131a" />
        <ellipse cx="59" cy="35" rx="5" ry="3" fill="#343944" opacity=".7" />
        <circle cx="35" cy="32" r="1.5" fill="#d6d8df" />
        <circle cx="42" cy="32" r="1.5" fill="#d6d8df" />
      </svg>
    </div>
  );
}

function App() {
  const [query, setQuery] = useState("");
  const [papers, setPapers] = useState<Paper[]>([]);
  const [selected, setSelected] = useState<Paper | null>(null);
  const [saved, setSaved] = useState<Paper[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const [notes, setNotes] = useState<string[]>([]);
  const [hunting, setHunting] = useState(false);

  async function searchPapers() {
    if (!query.trim()) return;

    setLoading(true);
    setError("");
    setPapers([]);
    setSelected(null);
    setHunting(true);

    try {
      const response = await fetch(
        `http://localhost:8787/api/search?q=${encodeURIComponent(query.trim())}`
      );

      if (!response.ok) throw new Error("Search failed");

      const data = await response.json();

      const results: Paper[] = (data.papers || []).map((p: any) => ({
        id: String(p.id || "").split("/abs/").pop() || "",
        title: p.title || "Untitled",
        authors: Array.isArray(p.authors)
          ? p.authors.join(", ")
          : p.authors || "Unknown authors",
        summary: p.summary || "",
        published: p.published || "",
      }));

      setPapers(results);

      if (!results.length) {
        setError("No papers found. Try another search.");
      }
    } catch (err) {
      console.error(err);
      setError("Unable to connect to the Paper Crawler API.");
    } finally {
      setLoading(false);
      window.setTimeout(() => setHunting(false), 12000);
    }
  }

  function savePaper(paper: Paper) {
    setSaved((old) =>
      old.some((p) => p.id === paper.id) ? old : [...old, paper]
    );
  }

  function addNote() {
    if (note.trim()) {
      setNotes((old) => [...old, note.trim()]);
      setNote("");
    }
  }

  return (
    <div className="app">
      <SpiderBuddy
        papers={papers}
        hunting={hunting}
        selected={selected}
      />

      <header>
        <div className="brand">
          <span className="logo">P</span>
          <div>
            <h1>Paper Crawler</h1>
            <small>Explore. Read. Discover.</small>
          </div>
        </div>
        <span className="status">● SPIDER BUDDY ACTIVE</span>
      </header>

      <main>
        <aside>
          <h3>WORKSPACE</h3>
          <button onClick={() => setSelected(null)}>⌂ Discover Papers</button>
          <button onClick={() => setPapers(saved)}>
            ☆ Saved Papers ({saved.length})
          </button>
          <hr />
          <h3>ABOUT</h3>
          <p className="muted">
            Search academic research from arXiv and organize your reading.
          </p>
          <div className="buddy-card">
            <h3>🕷️ SPIDER BUDDY</h3>
            <p>Little legs, big research discoveries!</p>
            <span>● {hunting ? "Hunting for papers" : "Exploring..."}</span>
          </div>
        </aside>

        <section className="content">
          <h2>Discover Research</h2>
          <p className="muted">
            Find academic papers across science and technology.
          </p>

          <div className="search">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && searchPapers()}
              placeholder="Search AI, machine learning, robotics..."
            />
            <button onClick={searchPapers} disabled={loading}>
              {loading ? "Crawling..." : "Search"}
            </button>
          </div>

          {loading && (
            <p className="crawl-message">
              🕷️ Spider Buddy is crawling through arXiv...
            </p>
          )}

          {error && <p className="error">{error}</p>}

          {selected ? (
            <div className="reader">
              <button onClick={() => setSelected(null)}>← Back to papers</button>
              <h2>{selected.title}</h2>
              <p className="muted">{selected.authors}</p>
              <p>{selected.summary}</p>
              <button onClick={() => savePaper(selected)}>☆ Save Paper</button>

              <a
                href={`https://arxiv.org/abs/${selected.id}`}
                target="_blank"
                rel="noreferrer"
              >
                Open on arXiv ↗
              </a>

              <a
                href={`https://ar5iv.labs.arxiv.org/html/${selected.id}`}
                target="_blank"
                rel="noreferrer"
              >
                Read HTML Version ↗
              </a>

              <h3>Reading Notes</h3>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Write your research notes here..."
              />
              <button onClick={addNote}>Add Note</button>

              {notes.map((n: string , i: number)=>(
                <p className="note" key={i}>{n}</p>
              ))}
            </div>
          ) : (
            <div className="results">
              {papers.length === 0 && !loading && !error && (
                <div className="welcome">
                  <div className="big-icon">⌕</div>
                  <h2>Your research journey starts here.</h2>
                  <p>Search arXiv to discover interesting research papers.</p>
                </div>
              )}

            {papers.map((paper :Paper) =>
                <article className="paper-card" key={paper.id}>
                  <h3>{paper.title}</h3>
                  <p className="muted">{paper.authors}</p>
                  <p>{paper.summary.slice(0, 260)}...</p>
                  <small>{paper.published}</small>
                  <div className="actions">
                    <button onClick={() => setSelected(paper)}>Read Paper</button>
                    <button onClick={() => savePaper(paper)}>☆ Save</button>
                  </div>
                </article>                                                                                                                                   
              )}


            </div>
  )}   
        </section>
      </main>

      <footer>Paper Crawler · Research made simpler 🕷️</footer>
    </div>
  );
}

const styles = `
* { box-sizing: border-box; }

body {
  margin: 0;
  font-family: Arial, sans-serif;
  background: #f5f6fa;
  color: #202638;
}

button { cursor: pointer; border: 0; }

header {
  background: #17233b;
  color: white;
  padding: 20px 5%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  min-height: 90px;
}

.brand { display: flex; gap: 12px; align-items: center; }
.logo {
  background: #7188ef;
  padding: 12px 17px;
  border-radius: 12px;
  font-size: 24px;
  font-weight: bold;
}

h1, h2, h3, p { margin-top: 0; }
h1 { margin-bottom: 4px; }
header small { color: #c5cee0; }
.status { font-size: 11px; color: #83e5ae; }

main {
  display: grid;
  grid-template-columns: 230px 1fr;
  min-height: 80vh;
}

aside {
  background: white;
  padding: 30px 20px;
  border-right: 1px solid #e4e7ef;
}

aside h3 { font-size: 12px; color: #8992a5; }
aside button {
  display: block;
  background: transparent;
  padding: 13px 8px;
  width: 100%;
  text-align: left;
  color: #38435b;
}

.content { padding: 40px; max-width: 1100px; width: 100%; }
.muted { color: #788397; line-height: 1.6; }
.search { display: flex; gap: 10px; margin: 25px 0; }

input, textarea {
  padding: 14px;
  border: 1px solid #dce1eb;
  border-radius: 9px;
  font: inherit;
  width: 100%;
}

.search button, .actions button, .reader button {
  background: #596fe0;
  color: white;
  padding: 12px 18px;
  border-radius: 8px;
}

article, .reader, .welcome {
  background: white;
  padding: 24px;
  margin: 16px 0;
  border: 1px solid #e8eaf0;
  border-radius: 12px;
}

article h3 { color: #394f9c; }
article p { line-height: 1.6; }
.actions { display: flex; gap: 10px; margin-top: 18px; }
.actions button:last-child {
  background: #edf0ff;
  color: #4356ad;
}

.welcome { text-align: center; padding: 65px 20px; }
.big-icon { font-size: 55px; color: #7188ef; }
.reader h2 { margin-top: 25px; }
.reader textarea { min-height: 100px; margin: 15px 0; }
.reader a { display: inline-block; margin: 15px; color: #5369ce; }
.note { background: #f0f3ff; padding: 12px; border-radius: 8px; }
.error { color: #c03939; }
.crawl-message { color: #596fe0; font-weight: bold; }

.buddy-card {
  margin-top: 30px;
  padding: 16px;
  border-radius: 12px;
  background: #17233b;
  color: white;
}
.buddy-card h3 { color: #c5b4ff; }
.buddy-card p { font-size: 13px; color: #d0d5e4; }
.buddy-card span { color: #83e5ae; font-size: 11px; }

/* Spider movement and web */
.spider-roamer {
  position: fixed;
  z-index: 20;
  width: 75px;
  height: 58px;
  pointer-events: none;
  transition: left 1.5s ease-in-out, top 1.5s ease-in-out, transform .8s ease;
}

.spider-svg {
  position: relative;
  z-index: 2;
  overflow: visible;
  filter: drop-shadow(0 5px 4px rgba(0,0,0,.45));
  animation: spider-bob .4s ease-in-out infinite alternate;
}

.spider-svg g {
  fill: none;
  stroke: #08090d;
  stroke-width: 3.2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.legs-left {
  transform-origin: 50px 35px;
  animation: legs-left .2s ease-in-out infinite alternate;
}
.legs-right {
  transform-origin: 50px 35px;
  animation: legs-right .2s ease-in-out infinite alternate;
}

.silk-thread {
  position: absolute;
  width: 1px;
  height: 65px;
  background: linear-gradient(#9da5b5, #444d5e);
  left: 37px;
  bottom: 48px;
  transform-origin: bottom;
  animation: silk-drop 1.5s ease-in-out;
}

.web-decoration {
  position: absolute;
  width: 105px;
  height: 105px;
  top: -65px;
  left: 30px;
  color: #8e9ab1;
  opacity: .7;
  animation: web-appear .8s ease-out;
  z-index: 1;
}

.spider-web { width: 100%; height: 100%; }

@keyframes spider-bob {
  from { transform: translateY(0) rotate(-2deg); }
  to { transform: translateY(3px) rotate(2deg); }
}
@keyframes legs-left {
  from { transform: rotate(-8deg); }
  to { transform: rotate(8deg); }
}
@keyframes legs-right {
  from { transform: rotate(8deg); }
  to { transform: rotate(-8deg); }
}
@keyframes silk-drop {
  from { height: 0; }
  to { height: 65px; }
}
@keyframes web-appear {
  from { opacity: 0; transform: scale(.3) rotate(-25deg); }
  to { opacity: .7; transform: scale(1) rotate(0); }
}

footer {
  text-align: center;
  padding: 20px;
  color: #8992a5;
}

@media(max-width:700px) {
  main { grid-template-columns: 1fr; }
  aside { border-right: 0; }
  .content { padding: 20px; }
  .search { flex-direction: column; }
  .status { display: none; }
}

@media(prefers-reduced-motion: reduce) {
  .spider-roamer, .spider-svg, .legs-left, .legs-right {
    animation: none;
    transition: none;
  }
}
`;

const styleElement = document.createElement("style");
styleElement.textContent = styles;
document.head.appendChild(styleElement);

const rootElement = document.getElementById("root");

if (rootElement) {
  createRoot(rootElement).render(<App />);
}
