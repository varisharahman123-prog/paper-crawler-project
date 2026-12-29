import React, { useState } from "react";
import { createRoot } from "react-dom/client";

type Paper = {
  id: string;
  title: string;
  authors: string;
  summary: string;
  published: string;
};

const API_URL = "https://paper-crawler-964m.onrender.com";

function App() {
  const [query, setQuery] = useState("");
  const [papers, setPapers] = useState<Paper[]>([]);
  const [savedPapers, setSavedPapers] = useState<Paper[]>([]);
  const [selected, setSelected] = useState<Paper | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const [notes, setNotes] = useState<string[]>([]);
  const [showSaved, setShowSaved] = useState(false);

  async function searchPapers() {
    if (!query.trim()) {
      setError("Please enter a research topic.");
      return;
    }

    setLoading(true);
    setError("");
    setSelected(null);
    setShowSaved(false);

    try {
      const response = await fetch(
        `${API_URL}/api/search?q=${encodeURIComponent(query)}`
      );

      if (!response.ok) {
        throw new Error("Unable to fetch papers. Please try again.");
      }

      const data = await response.json();

      const results: Paper[] = Array.isArray(data)
        ? data
        : data.papers || data.results || [];

      setPapers(results);

      if (results.length === 0) {
        setError("No papers found. Try another search.");
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while searching."
      );
    } finally {
      setLoading(false);
    }
  }

  function savePaper(paper: Paper) {
    setSavedPapers((previous) => {
      if (previous.some((item) => item.id === paper.id)) {
        return previous;
      }
      return [...previous, paper];
    });
  }

  function addNote() {
    if (!note.trim()) return;
    setNotes((previous) => [...previous, note.trim()]);
    setNote("");
  }

  const styles = `
    * {
      box-sizing: border-box;
    }

    body {
      margin: 0;
      font-family: Arial, sans-serif;
      background: #10121c;
      color: #f4f4f8;
    }

    button, input, textarea {
      font: inherit;
    }

    button {
      cursor: pointer;
      border: none;
      border-radius: 9px;
      padding: 11px 17px;
      background: #8b75ff;
      color: white;
      font-weight: 600;
      transition: 0.2s;
    }

    button:hover {
      background: #7059e8;
      transform: translateY(-1px);
    }

    button:disabled {
      opacity: 0.6;
      cursor: wait;
    }

    .app {
      min-height: 100vh;
      overflow: hidden;
    }

    header {
      padding: 25px 7%;
      border-bottom: 1px solid #292b3a;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 15px;
      flex-wrap: wrap;
    }

    .logo {
      font-size: 25px;
      font-weight: 800;
      letter-spacing: -1px;
    }

    .logo span {
      color: #a18dff;
    }

    .header-actions {
      display: flex;
      gap: 10px;
      flex-wrap: wrap;
    }

    main {
      max-width: 1050px;
      margin: 55px auto;
      padding: 0 22px;
    }

    .hero {
      text-align: center;
      margin-bottom: 35px;
    }

    .hero h1 {
      font-size: clamp(32px, 6vw, 52px);
      margin-bottom: 12px;
    }

    .hero h1 span {
      color: #a18dff;
    }

    .muted {
      color: #a6a8b9;
      line-height: 1.6;
    }

    .search {
      display: flex;
      gap: 10px;
      max-width: 700px;
      margin: 25px auto;
    }

    .search input {
      flex: 1;
      min-width: 0;
      padding: 15px;
      border-radius: 10px;
      border: 1px solid #393b50;
      background: #1c1e2c;
      color: white;
      outline: none;
    }

    .search input:focus {
      border-color: #a18dff;
    }

    .crawl-message, .error {
      text-align: center;
      margin: 20px;
    }

    .error {
      color: #ff9292;
    }

    .results {
      display: grid;
      gap: 18px;
      margin-top: 35px;
    }

    .paper-card, .reader, .welcome {
      background: #1b1d2a;
      border: 1px solid #303245;
      border-radius: 15px;
      padding: 23px;
    }

    .paper-card h3 {
      margin-top: 0;
      line-height: 1.5;
    }

    .paper-card p {
      line-height: 1.6;
    }

    .paper-card small {
      color: #a6a8b9;
    }

    .actions {
      display: flex;
      gap: 10px;
      margin-top: 18px;
      flex-wrap: wrap;
    }

    .secondary {
      background: #303245;
    }

    .reader {
      margin-top: 30px;
    }

    .reader h2 {
      line-height: 1.4;
    }

    .reader p {
      line-height: 1.7;
    }

    .reader a {
      display: inline-block;
      color: #b7a8ff;
      margin: 12px 15px 12px 0;
    }

    textarea {
      display: block;
      width: 100%;
      min-height: 110px;
      margin: 15px 0;
      padding: 13px;
      border-radius: 10px;
      border: 1px solid #393b50;
      background: #11131e;
      color: white;
      resize: vertical;
    }

    .note {
      background: #282a3b;
      padding: 12px;
      border-radius: 8px;
      overflow-wrap: anywhere;
    }

    .welcome {
      text-align: center;
      padding: 45px 20px;
    }

    .big-icon {
      font-size: 45px;
      color: #a18dff;
    }

    .saved-panel {
      margin-top: 30px;
    }

    footer {
      text-align: center;
      padding: 30px;
      color: #a6a8b9;
      border-top: 1px solid #292b3a;
      margin-top: 70px;
    }

    .spider {
      position: fixed;
      z-index: 20;
      right: 28px;
      bottom: 25px;
      font-size: 38px;
      animation: spiderMove 5s ease-in-out infinite;
      pointer-events: none;
      filter: drop-shadow(0 0 10px #a18dff);
    }

    @keyframes spiderMove {
      0%, 100% { transform: translateY(0) rotate(-8deg); }
      25% { transform: translateY(-13px) rotate(8deg); }
      50% { transform: translateY(0) rotate(-8deg); }
      75% { transform: translateY(-8px) rotate(8deg); }
    }

    @media (max-width: 600px) {
      header {
        padding: 20px;
      }

      main {
        margin: 35px auto;
      }

      .search {
        flex-direction: column;
      }

      .search button {
        width: 100%;
      }

      .paper-card, .reader {
        padding: 17px;
      }
    }
  `;

  return (
    <div className="app">
      <style>{styles}</style>

      <header>
        <div className="logo">
          🕷️ Paper <span>Crawler</span>
        </div>

        <div className="header-actions">
          <button
            className="secondary"
            onClick={() => {
              setShowSaved(!showSaved);
              setSelected(null);
            }}
          >
            ☆ Saved Papers ({savedPapers.length})
          </button>
        </div>
      </header>

      <main>
        <section className="hero">
          <h1>
            Discover Research.
            <br />
            <span>One Paper at a Time.</span>
          </h1>

          <p className="muted">
            Find academic papers across science and technology.
          </p>

          <div className="search">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") searchPapers();
              }}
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
        </section>

        {showSaved ? (
          <section className="saved-panel">
            <h2>☆ Your Saved Papers</h2>

            {savedPapers.length === 0 ? (
              <div className="welcome">
                You haven't saved any papers yet.
              </div>
            ) : (
              <div className="results">
                {savedPapers.map((paper) => (
                  <article className="paper-card" key={paper.id}>
                    <h3>{paper.title}</h3>
                    <p className="muted">{paper.authors}</p>
                    <button onClick={() => {
                      setSelected(paper);
                      setShowSaved(false);
                    }}>
                      Read Paper
                    </button>
                  </article>
                ))}
              </div>
            )}
          </section>
        ) : selected ? (
          <section className="reader">
            <button
              className="secondary"
              onClick={() => {
                setSelected(null);
                setNotes([]);
              }}
            >
              ← Back to papers
            </button>

            <h2>{selected.title}</h2>
            <p className="muted">{selected.authors}</p>
            <p>{selected.summary}</p>

            <button onClick={() => savePaper(selected)}>
              ☆ Save Paper
            </button>

            <p>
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
            </p>

            <h3>Reading Notes</h3>

            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Write your research notes here..."
            />

            <button onClick={addNote}>Add Note</button>

            {notes.map((item, index) => (
              <p className="note" key={index}>
                {item}
              </p>
            ))}
          </section>
        ) : (
          <section className="results">
            {papers.length === 0 && !loading && !error && (
              <div className="welcome">
                <div className="big-icon">⌕</div>
                <h2>Your research journey starts here.</h2>
                <p className="muted">
                  Search arXiv to discover interesting research papers.
                </p>
              </div>
            )}

            {papers.map((paper) => (
              <article className="paper-card" key={paper.id}>
                <h3>{paper.title}</h3>
                <p className="muted">{paper.authors}</p>
                <p>{paper.summary.slice(0, 260)}...</p>
                <small>{paper.published}</small>

                <div className="actions">
                  <button onClick={() => setSelected(paper)}>
                    Read Paper
                  </button>

                  <button
                    className="secondary"
                    onClick={() => savePaper(paper)}
                  >
                    ☆ Save
                  </button>
                </div>
              </article>
            ))}
          </section>
        )}
      </main>

      <div className="spider" title="Spider Buddy">
        🕷️
      </div>

      <footer>
        Paper Crawler · Research made simpler 🕷️
      </footer>
    </div>
  );
}

createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);