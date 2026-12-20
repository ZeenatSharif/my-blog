
import { useEffect, useState } from "react";
import "./App.css";

const AUTH_URL = "https://my-blog-backend-beige.vercel.app/api/auth/login";
const API_URL = "https://my-blog-backend-beige.vercel.app/api/articles";
const categories = [
  "All",
  "Technology",
  "Lifestyle",
  "Education",
  "Creativity",
];

const emptyForm = {
  title: "",
  category: "Technology",
  excerpt: "",
  author: "",
  date: "",
  read: "5 min read",
  color: "purple",
  content: "",
};

function App() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [activeCategory, setActiveCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [selectedArticle, setSelectedArticle] = useState(null);

  const [showAdmin, setShowAdmin] = useState(false);
  const [adminToken, setAdminToken] = useState(
    () => localStorage.getItem("adminToken") || ""
  );
  const [adminPassword, setAdminPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);

  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(emptyForm);
  const [adminMessage, setAdminMessage] = useState("");

  // Fetch public articles
  async function fetchArticles() {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(API_URL);

      if (!response.ok) {
        throw new Error("Failed to load articles");
      }

      const data = await response.json();

      setArticles(
        data.map((article) => ({
          ...article,
          id: article._id,
        }))
      );
    } catch (err) {
      setError("Unable to load stories. Please try again later.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchArticles();
  }, []);

  // Admin login
  async function loginAdmin(event) {
    event.preventDefault();

    setLoginError("");
    setLoginLoading(true);

    try {
      const response = await fetch(AUTH_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          password: adminPassword,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Login failed");
      }

      localStorage.setItem("adminToken", result.token);
      setAdminToken(result.token);
      setAdminPassword("");
      setLoginError("");
      setAdminMessage("Admin login successful!");
    } catch (err) {
      setLoginError(err.message);
    } finally {
      setLoginLoading(false);
    }
  }

  // Logout admin
  function logoutAdmin() {
    localStorage.removeItem("adminToken");
    setAdminToken("");
    setAdminPassword("");
    setLoginError("");
    setAdminMessage("");
    resetForm();
  }

  // Handle expired token
  function expireAdminSession() {
    localStorage.removeItem("adminToken");
    setAdminToken("");
    setLoginError("Your session has expired. Please login again.");
  }

  // Search and category filtering
  const filteredArticles = articles.filter((article) => {
    const matchesCategory =
      activeCategory === "All" ||
      article.category === activeCategory;

    const matchesSearch =
      article.title.toLowerCase().includes(search.toLowerCase()) ||
      article.excerpt.toLowerCase().includes(search.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  function handleSubscribe(event) {
    event.preventDefault();

    if (!email.trim()) return;

    setSubscribed(true);
    setEmail("");
  }

  function openArticle(article) {
    setSelectedArticle(article);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function goBack() {
    setSelectedArticle(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function getArticleSymbol(index) {
    const symbols = ["✳", "◒", "✦", "⌘", "✺", "☼"];
    return symbols[index % symbols.length];
  }

  function handleInputChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  function resetForm() {
    setEditingId(null);
    setFormData({ ...emptyForm });
  }

  function openAdmin() {
    setShowAdmin(true);
    setSelectedArticle(null);
    resetForm();
    setAdminMessage("");
    setLoginError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function closeAdmin() {
    setShowAdmin(false);
    setSelectedArticle(null);
    resetForm();
    setAdminMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function editArticle(article) {
    setEditingId(article._id);

    setFormData({
      title: article.title || "",
      category: article.category || "Technology",
      excerpt: article.excerpt || "",
      author: article.author || "",
      date: article.date || "",
      read: article.read || "",
      color: article.color || "purple",
      content: Array.isArray(article.content)
        ? article.content.join("\n\n")
        : "",
    });

    setAdminMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // Add and update article
  async function saveArticle(event) {
    event.preventDefault();
    setAdminMessage("");

    const articleData = {
      ...formData,
      content: formData.content
        .split(/\n\s*\n/)
        .map((paragraph) => paragraph.trim())
        .filter(Boolean),
    };

    try {
      const response = await fetch(
        editingId ? `${API_URL}/${editingId}` : API_URL,
        {
          method: editingId ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${adminToken}`,
          },
          body: JSON.stringify(articleData),
        }
      );

      const result = await response.json();

      if (response.status === 401) {
        expireAdminSession();
        return;
      }

      if (!response.ok) {
        throw new Error(result.message || "Unable to save article");
      }

      setAdminMessage(
        editingId
          ? "Article updated successfully!"
          : "Article published successfully!"
      );

      resetForm();
      await fetchArticles();
    } catch (err) {
      setAdminMessage("Error: " + err.message);
    }
  }

  // Delete article
  async function deleteArticle(id) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this article?"
    );

    if (!confirmed) return;

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${adminToken}`,
        },
      });

      const result = await response.json();

      if (response.status === 401) {
        expireAdminSession();
        return;
      }

      if (!response.ok) {
        throw new Error(result.message || "Unable to delete article");
      }

      setArticles((previous) =>
        previous.filter((article) => article.id !== id)
      );

      if (selectedArticle?.id === id) {
        setSelectedArticle(null);
      }

      setAdminMessage("Article deleted successfully!");
    } catch (err) {
      setAdminMessage("Error: " + err.message);
    }
  }

  const adminStyles = {
    panel: {
      maxWidth: "1100px",
      margin: "0 auto",
      padding: "60px 24px 90px",
    },
    login: {
      maxWidth: "450px",
      margin: "60px auto",
      padding: "35px",
      border: "1px solid #ddd",
      borderRadius: "12px",
      background: "#fff",
    },
    form: {
      display: "flex",
      flexDirection: "column",
      gap: "15px",
      maxWidth: "750px",
      margin: "35px auto 60px",
    },
    field: {
      width: "100%",
      padding: "14px",
      border: "1px solid #ddd",
      borderRadius: "8px",
      background: "#fff",
      color: "#222",
      font: "inherit",
      boxSizing: "border-box",
    },
    item: {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      flexWrap: "wrap",
      gap: "15px",
      padding: "18px",
      border: "1px solid #ddd",
      borderRadius: "10px",
      marginBottom: "12px",
    },
    action: {
      padding: "10px 18px",
      border: "1px solid #222",
      borderRadius: "7px",
      background: "#fff",
      color: "#222",
      cursor: "pointer",
    },
  };

  return (
    <div className="site">
      <div className="top-strip">
        A space for ideas, stories and inspiration.
      </div>

      <header className="navbar">
        <a
          href="#home"
          className="logo"
          onClick={closeAdmin}
        >
          the daily<span>edit.</span>
        </a>

        <nav className="nav-links">
          <a href="#home" onClick={closeAdmin}>Home</a>
          <a href="#articles" onClick={closeAdmin}>Explore</a>
          <a href="#about" onClick={closeAdmin}>About</a>
          <a href="#newsletter" onClick={closeAdmin}>Newsletter</a>
        </nav>

        <button
          className="nav-button"
          onClick={showAdmin ? closeAdmin : openAdmin}
        >
          {showAdmin ? "View Blog" : "Admin Panel"}
        </button>
      </header>

      {showAdmin ? (
        <main style={adminStyles.panel}>
          {!adminToken ? (
            <div style={adminStyles.login}>
              <span className="eyebrow">ADMINISTRATOR ACCESS</span>

              <h2>Admin <em>Login.</em></h2>

              <p>
                Please enter your admin password to manage blog articles.
              </p>

              <form
                onSubmit={loginAdmin}
                style={adminStyles.form}
              >
                <input
                  type="password"
                  style={adminStyles.field}
                  placeholder="Enter admin password"
                  value={adminPassword}
                  onChange={(event) =>
                    setAdminPassword(event.target.value)
                  }
                  required
                  autoComplete="current-password"
                />

                <button
                  type="submit"
                  className="primary-button"
                  disabled={loginLoading}
                >
                  {loginLoading ? "Logging in..." : "Login as Admin"}
                </button>

                {loginError && (
                  <p role="alert" style={{ color: "#b42318" }}>
                    {loginError}
                  </p>
                )}
              </form>
            </div>
          ) : (
            <>
              <div className="section-heading">
                <div>
                  <span className="eyebrow">CONTENT MANAGEMENT</span>
                  <h2>Admin <em>Panel.</em></h2>
                </div>

                <button
                  type="button"
                  style={adminStyles.action}
                  onClick={logoutAdmin}
                >
                  Logout
                </button>
              </div>

              {adminMessage && (
                <p role="status">{adminMessage}</p>
              )}

              <form
                style={adminStyles.form}
                onSubmit={saveArticle}
              >
                <h3>
                  {editingId ? "Edit Article" : "Add New Article"}
                </h3>

                <input
                  style={adminStyles.field}
                  name="title"
                  placeholder="Article title"
                  value={formData.title}
                  onChange={handleInputChange}
                  required
                />

                <select
                  style={adminStyles.field}
                  name="category"
                  value={formData.category}
                  onChange={handleInputChange}
                >
                  {categories
                    .filter((category) => category !== "All")
                    .map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                </select>

                <textarea
                  style={adminStyles.field}
                  name="excerpt"
                  placeholder="Short article description"
                  value={formData.excerpt}
                  onChange={handleInputChange}
                  rows="3"
                  required
                />

                <input
                  style={adminStyles.field}
                  name="author"
                  placeholder="Author name"
                  value={formData.author}
                  onChange={handleInputChange}
                  required
                />

                <input
                  style={adminStyles.field}
                  name="date"
                  placeholder="Date (e.g. December 20, 2026)"
                  value={formData.date}
                  onChange={handleInputChange}
                  required
                />

                <input
                  style={adminStyles.field}
                  name="read"
                  placeholder="Reading time (e.g. 5 min read)"
                  value={formData.read}
                  onChange={handleInputChange}
                  required
                />

                <select
                  style={adminStyles.field}
                  name="color"
                  value={formData.color}
                  onChange={handleInputChange}
                >
                  {["purple", "orange", "green", "blue", "pink", "yellow"].map(
                    (color) => (
                      <option key={color} value={color}>
                        {color}
                      </option>
                    )
                  )}
                </select>

                <textarea
                  style={adminStyles.field}
                  name="content"
                  placeholder="Write article paragraphs. Leave a blank line between paragraphs."
                  value={formData.content}
                  onChange={handleInputChange}
                  rows="9"
                  required
                />

                <button type="submit" className="primary-button">
                  {editingId ? "Update Article" : "Publish Article"}
                </button>

                {editingId && (
                  <button
                    type="button"
                    style={adminStyles.action}
                    onClick={resetForm}
                  >
                    Cancel Edit
                  </button>
                )}

                {adminMessage && (
                  <p role="status">{adminMessage}</p>
                )}
              </form>

              <div>
                <h3>Manage Existing Articles</h3>

                {loading ? (
                  <p>Loading articles...</p>
                ) : articles.length === 0 ? (
                  <p>No articles available.</p>
                ) : (
                  articles.map((article) => (
                    <div
                      key={article.id}
                      style={adminStyles.item}
                    >
                      <div style={{ flex: "1 1 220px" }}>
                        <strong>{article.title}</strong>
                        <p>{article.category}</p>
                      </div>

                      <button
                        type="button"
                        style={adminStyles.action}
                        onClick={() => editArticle(article)}
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        style={{
                          ...adminStyles.action,
                          color: "#b42318",
                          borderColor: "#b42318",
                        }}
                        onClick={() => deleteArticle(article.id)}
                      >
                        Delete
                      </button>
                    </div>
                  ))
                )}
              </div>
            </>
          )}
        </main>
      ) : selectedArticle ? (
        <main className="article-detail">
          <button className="read-link back-button" onClick={goBack}>
            ← Back to all stories
          </button>

          <div className={`detail-art article-art ${selectedArticle.color}`}>
            <span className="art-category">
              {selectedArticle.category}
            </span>

            <span className="article-art-symbol">✳</span>

            <span className="art-index">
              {String(
                articles.findIndex(
                  (item) => item.id === selectedArticle.id
                ) + 1
              ).padStart(2, "0")}
            </span>
          </div>

          <div className="detail-content">
            <div className="article-meta">
              {selectedArticle.date} <span>·</span> {selectedArticle.read}
            </div>

            <h1>{selectedArticle.title}</h1>

            <p className="detail-excerpt">
              {selectedArticle.excerpt}
            </p>

            <div className="detail-author">
              Written by <strong>{selectedArticle.author}</strong>
            </div>

            <div className="detail-body">
              {selectedArticle.content.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>

            <button
              className="primary-button detail-back"
              onClick={goBack}
            >
              ← Explore more stories
            </button>
          </div>
        </main>
      ) : (
        <main>
          <section className="hero" id="home">
            <div className="hero-copy">
              <span className="eyebrow">
                THE DAILY EDIT · EST. 2026
              </span>

              <h1>
                Ideas worth<br />
                <em>thinking about.</em>
              </h1>

              <p>
                Thoughtful stories, fresh perspectives and inspiration
                for curious minds. Discover something new every day.
              </p>

              <a href="#articles" className="primary-button">
                Explore the stories <span>↗</span>
              </a>

              <div className="hero-note">
                <span className="note-line"></span>
                READ. REFLECT. REPEAT.
              </div>
            </div>

            <div className="hero-art">
              <div className="art-circle circle-one"></div>
              <div className="art-circle circle-two"></div>

              <div className="art-label">
                A LITTLE<br />
                INSPIRATION<br />
                EVERY DAY.
              </div>

              <div className="art-number">
                01 / {String(articles.length).padStart(2, "0")}
              </div>

              <div className="art-star">✳</div>
            </div>
          </section>

          <section className="intro-bar" id="about">
            <span>CURATED FOR CURIOUS MINDS</span>
            <p>Good ideas deserve a place to grow.</p>
            <span>EST. MMXXVI</span>
          </section>

          <section className="articles-section" id="articles">
            <div className="section-heading">
              <div>
                <span className="eyebrow">THE JOURNAL</span>
                <h2>Latest <em>stories.</em></h2>
              </div>

              <p>
                Ideas, perspectives and stories<br />
                to make you think.
              </p>
            </div>

            <div className="filter-row">
              <div className="categories">
                {categories.map((category) => (
                  <button
                    key={category}
                    className={
                      activeCategory === category
                        ? "category active"
                        : "category"
                    }
                    onClick={() => setActiveCategory(category)}
                  >
                    {category}
                  </button>
                ))}
              </div>

              <input
                className="search-input"
                type="search"
                placeholder="Search stories..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>

            {loading && (
              <div className="no-results">
                Loading stories...
              </div>
            )}

            {error && (
              <div className="no-results">
                {error}
              </div>
            )}

            {!loading && !error && (
              <>
                <div className="article-grid">
                  {filteredArticles.map((article, index) => (
                    <article
                      className="article-card"
                      key={article.id}
                    >
                      <div className={`article-art ${article.color}`}>
                        <span className="art-category">
                          {article.category}
                        </span>

                        <span className="article-art-symbol">
                          {getArticleSymbol(index)}
                        </span>

                        <span className="art-index">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                      </div>

                      <div className="article-content">
                        <div className="article-meta">
                          {article.date} <span>·</span> {article.read}
                        </div>

                        <h3>{article.title}</h3>

                        <p>{article.excerpt}</p>

                        <div className="article-bottom">
                          <span>By {article.author}</span>

                          <button
                            className="read-link"
                            onClick={() => openArticle(article)}
                          >
                            Read story ↗
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>

                {filteredArticles.length === 0 && (
                  <div className="no-results">
                    No stories found. Try another search or category.
                  </div>
                )}
              </>
            )}
          </section>

          <section className="about-banner">
            <span className="eyebrow">
              A NOTE FROM THE EDITORS
            </span>

            <h2>
              Curiosity makes<br />
              the world <em>interesting.</em>
            </h2>

            <p>
              We believe every story has something to teach us.
              This is a place to explore ideas, share perspectives
              and find inspiration in the everyday.
            </p>

            <a href="#newsletter" className="light-button">
              Stay connected ↗
            </a>

            <span className="banner-star">✳</span>
          </section>

          <section className="newsletter" id="newsletter">
            <div>
              <span className="eyebrow">THE WEEKLY EDIT</span>

              <h2>
                A little inspiration<br />
                in your <em>inbox.</em>
              </h2>

              <p>
                Get thoughtful stories and fresh ideas delivered to you.
              </p>
            </div>

            <form
              className="newsletter-form"
              onSubmit={handleSubscribe}
            >
              <label htmlFor="email">
                YOUR EMAIL ADDRESS
              </label>

              <div className="email-row">
                <input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                />

                <button type="submit">
                  Subscribe ↗
                </button>
              </div>

              {subscribed && (
                <p className="subscribe-success">
                  Thank you! Your subscription is noted.
                </p>
              )}

              <small>No spam. Just good reads.</small>
            </form>
          </section>
        </main>
      )}

      <footer className="footer">
        <a href="#home" className="logo" onClick={closeAdmin}>
          the daily<span>edit.</span>
        </a>

        <p>Ideas worth thinking about.</p>

        <span>
          © 2026 THE DAILY EDIT. ALL RIGHTS RESERVED.
        </span>
      </footer>
    </div>
  );
}

export default App;
