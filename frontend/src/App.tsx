
import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  ArrowRight, ArrowUpRight, Check, ChevronDown, CircleHelp,
  Command, Filter, LayoutDashboard, Menu, MessageSquare,
  Plus, Search, Sparkles, Trash2, X, Zap, Clock3,
  TrendingUp, CheckCircle2, Activity, Bot, Pencil,
  MessageCircle, ShieldCheck
} from "lucide-react";
import "./App.css";

const API = "https://feedbackops.onrender.com";

type Feedback = {
  id: number;
  customer_name: string;
  message: string;
  category: string;
  priority: string;
  status: string;
  created_at?: string;
};

const initialForm = {
  customer_name: "",
  message: "",
  category: "Product",
  priority: "Medium"
};

function App() {
  const [feedback, setFeedback] = useState<Feedback[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState<Feedback | null>(null);
  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const [mobileMenu, setMobileMenu] = useState(false);

  async function loadFeedback() {
    try {
      setError("");
      const response = await fetch(`${API}/api/feedback`);
      if (!response.ok) throw new Error("Could not load feedback");
      const data = await response.json();
      setFeedback(data);
    } catch {
      setError("Cannot connect to the backend. Check that FastAPI is running on port 8000.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadFeedback();
    const interval = window.setInterval(loadFeedback, 15000);
    return () => window.clearInterval(interval);
  }, []);

  const stats = useMemo(() => ({
    total: feedback.length,
    open: feedback.filter(f => f.status === "Open").length,
    progress: feedback.filter(f => f.status === "In Progress").length,
    resolved: feedback.filter(f => f.status === "Resolved").length
  }), [feedback]);

  const filtered = useMemo(() => feedback.filter(item => {
    const term = search.toLowerCase();
    const matchesSearch =
      item.customer_name.toLowerCase().includes(term) ||
      item.message.toLowerCase().includes(term) ||
      item.category.toLowerCase().includes(term);
    const matchesFilter = filter === "All" || item.status === filter;
    return matchesSearch && matchesFilter;
  }), [feedback, search, filter]);

  function showNotice(message: string) {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 3000);
  }

  function openCreate() {
    setEditing(null);
    setForm(initialForm);
    setModal(true);
  }

  function openEdit(item: Feedback) {
    setEditing(item);
    setForm({
      customer_name: item.customer_name,
      message: item.message,
      category: item.category,
      priority: item.priority
    });
    setModal(true);
  }

  async function saveFeedback(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const response = await fetch(
        editing
          ? `${API}/api/feedback/${editing.id}`
          : `${API}/api/feedback`,
        {
          method: editing ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form)
        }
      );

      if (!response.ok) throw new Error("Save failed");
      await loadFeedback();
      setModal(false);
      showNotice(editing ? "Feedback updated successfully" : "Feedback added successfully");
    } catch {
      showNotice("Could not save. Check the backend.");
    } finally {
      setSaving(false);
    }
  }

  async function changeStatus(item: Feedback, status: string) {
    try {
      const response = await fetch(`${API}/api/feedback/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status })
      });
      if (!response.ok) throw new Error();
      await loadFeedback();
      showNotice("Status updated");
    } catch {
      showNotice("Status update failed");
    }
  }

  async function deleteFeedback(id: number) {
    if (!window.confirm("Delete this feedback permanently?")) return;
    try {
      const response = await fetch(`${API}/api/feedback/${id}`, {
        method: "DELETE"
      });
      if (!response.ok) throw new Error();
      await loadFeedback();
      showNotice("Feedback deleted");
    } catch {
      showNotice("Delete failed");
    }
  }

  const examples = [
    "Our invoice download is not working.",
    "The onboarding process was very smooth!",
    "Please add a dark mode option.",
    "Customer support responded quickly."
  ];

  return (
    <div className="site-shell">
      <nav className="navbar">
        <a className="brand" href="#home">
          <span className="brand-icon"><Command size={21}/></span>
          Feedback<span>Ops</span>
        </a>

        <div className={`nav-links ${mobileMenu ? "nav-open" : ""}`}>
          <a href="#features" onClick={() => setMobileMenu(false)}>Features</a>
          <a href="#how-it-works" onClick={() => setMobileMenu(false)}>How it works</a>
          <a href="#dashboard" onClick={() => setMobileMenu(false)}>Dashboard</a>
          <a href="#pricing" onClick={() => setMobileMenu(false)}>Pricing</a>
        </div>

        <div className="nav-actions">
          <a href="#dashboard" className="nav-login">Open app</a>
          <a href="#dashboard" className="button button-primary nav-cta">
            Get started <ArrowUpRight size={16}/>
          </a>
        </div>
        <button className="mobile-menu" onClick={() => setMobileMenu(!mobileMenu)} aria-label="Toggle navigation">
          <Menu/>
        </button>
      </nav>

      <main>
        <section className="hero" id="home">
          <div className="hero-glow glow-one"/>
          <div className="hero-glow glow-two"/>

          <motion.div
            className="hero-copy"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="eyebrow">
              <Sparkles size={14}/> THE SMARTER WAY TO LISTEN
            </div>
            <h1>
              Turn every<br/>
              customer voice<br/>
              into <span className="gradient-text">action.</span>
            </h1>
            <p className="hero-description">
              Stop losing valuable feedback in endless conversations.
              Organize insights, prioritize what matters and turn
              customer voices into meaningful progress.
            </p>
            <div className="hero-actions">
              <a href="#dashboard" className="button button-primary">
                Explore FeedbackOps <ArrowRight size={17}/>
              </a>
              <a href="#how-it-works" className="button button-secondary">
                See how it works
              </a>
            </div>
            <div className="hero-trust">
              <span><CheckCircle2 size={15}/> Simple workflow</span>
              <span><CheckCircle2 size={15}/> Clear priorities</span>
              <span><CheckCircle2 size={15}/> Built for teams</span>
            </div>
          </motion.div>

          <div className="hero-visual">
            <motion.div
              className="floating-card card-main"
              initial={{ opacity: 0, scale: 0.92, y: 25 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ delay: 0.25, duration: 0.8 }}
            >
              <div className="mock-top">
                <span className="mock-dot"/>
                <span className="mock-dot"/>
                <span className="mock-dot"/>
                <span className="mock-title">Feedback overview</span>
                <span className="mock-live">● LIVE</span>
              </div>
              <div className="mock-heading">Your customer pulse</div>
              <div className="mock-stats">
                <div><span>Total feedback</span><strong>128</strong><small>Across all channels</small></div>
                <div><span>Resolved</span><strong>86</strong><small className="green">↑ Progress</small></div>
              </div>
              <div className="mock-chart">
                {[38, 55, 42, 72, 52, 88, 65, 96, 72, 82, 60, 100].map((h, i) =>
                  <motion.div
                    key={i}
                    className="chart-bar"
                    initial={{ height: 0 }}
                    animate={{ height: `${h}%` }}
                    transition={{ delay: 0.5 + i * 0.04, duration: 0.65 }}
                  />
                )}
              </div>
              <div className="mock-bottom">
                <span><i className="legend-purple"/> Feedback received</span>
                <span>Last 12 weeks</span>
              </div>
            </motion.div>

            <motion.div
              className="floating-card mini-card mini-one"
              animate={{ y: [0, -12, 0], rotate: [0, 1.5, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
            >
              <div className="mini-icon purple-bg"><MessageCircle size={17}/></div>
              <div><strong>New feedback</strong><span>Invoice download issue</span></div>
              <span className="priority-dot"/>
            </motion.div>

            <motion.div
              className="floating-card mini-card mini-two"
              animate={{ y: [0, 10, 0], rotate: [0, -1.5, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            >
              <div className="mini-icon blue-bg"><Check size={17}/></div>
              <div><strong>Issue resolved</strong><span>Customer experience improved</span></div>
            </motion.div>

            <motion.div
              className="floating-card mini-card mini-three"
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 4.5, repeat: Infinity }}
            >
              <Sparkles size={18} color="#8B5CF6"/>
              <strong>One clear workflow.</strong>
            </motion.div>
          </div>
        </section>

        <section className="marquee-section">
          <p>REAL FEEDBACK. CLEAR PRIORITIES. BETTER EXPERIENCES.</p>
          <div className="marquee-track">
            {[0, 1].map(row => (
              <div className="marquee-row" key={row}>
                {[...examples, ...examples].map((item, i) => (
                  <div className="marquee-item" key={`${row}-${i}`}>
                    <span className="marquee-star">✳</span> {item}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </section>

        <section className="features section-pad" id="features">
          <div className="section-heading">
            <div className="eyebrow"><Zap size={14}/> BUILT FOR CLARITY</div>
            <h2>Feedback is only valuable<br/>when you <span className="gradient-text">act on it.</span></h2>
            <p>Bring customer insights into one organized place and give every issue a clear next step.</p>
          </div>

          <div className="feature-grid">
            <motion.article className="feature-card lavender-card" whileHover={{ y: -7 }}>
              <div className="feature-icon"><MessageSquare/></div>
              <span className="feature-number">01</span>
              <h3>Capture every voice</h3>
              <p>Bring customer feedback together instead of letting important messages get lost.</p>
              <div className="feature-visual capture-visual">
                <span>“The invoice isn't downloading.”</span>
                <span>“Could you add a new feature?”</span>
                <span>“Love the new update!”</span>
              </div>
            </motion.article>

            <motion.article className="feature-card blue-card" whileHover={{ y: -7 }}>
              <div className="feature-icon"><Activity/></div>
              <span className="feature-number">02</span>
              <h3>Prioritize what matters</h3>
              <p>Organize feedback by category, urgency and status so teams know what to work on.</p>
              <div className="feature-visual priority-visual">
                <span><i className="high-dot"/> High priority</span>
                <span><i className="medium-dot"/> Medium priority</span>
                <span><i className="low-dot"/> Low priority</span>
              </div>
            </motion.article>

            <motion.article className="feature-card peach-card" whileHover={{ y: -7 }}>
              <div className="feature-icon"><TrendingUp/></div>
              <span className="feature-number">03</span>
              <h3>Turn insights into action</h3>
              <p>Track every issue from open to resolved and make progress visible.</p>
              <div className="feature-visual progress-visual">
                <span><CheckCircle2 size={15}/> Feedback received</span>
                <span><CheckCircle2 size={15}/> Action assigned</span>
                <span><CheckCircle2 size={15}/> Issue resolved</span>
              </div>
            </motion.article>
          </div>
        </section>

        <section className="workflow-section section-pad" id="how-it-works">
          <div className="workflow-copy">
            <div className="eyebrow"><Bot size={15}/> CLAUDE + FEEDBACKOPS</div>
            <h2>From a simple request<br/>to a <span className="gradient-text">real result.</span></h2>
            <p>Use your own Claude account to create and organize feedback through connected MCP tools. FeedbackOps stores and manages the records, even after your conversation ends.</p>
            <a href="#dashboard" className="text-link">Explore the live application <ArrowRight size={16}/></a>
          </div>
          <div className="workflow-visual">
            <motion.div className="workflow-step" animate={{ y: [0, -5, 0] }} transition={{ duration: 4, repeat: Infinity }}>
              <div className="workflow-icon claude-icon"><Sparkles/></div>
              <div><small>STEP 01</small><strong>Ask Claude</strong><span>"Add high-priority feedback"</span></div>
            </motion.div>
            <div className="workflow-connector"><span/></div>
            <motion.div className="workflow-step" animate={{ y: [0, 5, 0] }} transition={{ duration: 4, repeat: Infinity, delay: 0.5 }}>
              <div className="workflow-icon mcp-icon"><Zap/></div>
              <div><small>STEP 02</small><strong>MCP connects</strong><span>Claude calls your app's tools</span></div>
            </motion.div>
            <div className="workflow-connector"><span/></div>
            <motion.div className="workflow-step" animate={{ y: [0, -5, 0] }} transition={{ duration: 4, repeat: Infinity, delay: 1 }}>
              <div className="workflow-icon app-icon"><LayoutDashboard/></div>
              <div><small>STEP 03</small><strong>FeedbackOps saves it</strong><span>View, edit and track the record</span></div>
            </motion.div>
          </div>
        </section>

        <section className="dashboard-section section-pad" id="dashboard">
          <div className="dashboard-intro">
            <div>
              <div className="eyebrow"><LayoutDashboard size={14}/> YOUR WORKSPACE</div>
              <h2>Meet your feedback hub.</h2>
              <p>Manage actual customer feedback from your connected database.</p>
            </div>
            <button className="button button-primary" onClick={openCreate}>
              <Plus size={17}/> Add feedback
            </button>
          </div>

          {error && (
            <div className="error-banner">
              <CircleHelp size={18}/> {error}
              <button onClick={loadFeedback}>Retry</button>
            </div>
          )}

          <div className="stats-grid">
            <div className="stat-card">
              <span className="stat-icon purple-bg"><MessageSquare/></span>
              <span className="stat-label">Total feedback</span>
              <strong>{stats.total}</strong>
              <small>Records in your workspace</small>
            </div>
            <div className="stat-card">
              <span className="stat-icon amber-bg"><Clock3/></span>
              <span className="stat-label">Open</span>
              <strong>{stats.open}</strong>
              <small>Awaiting action</small>
            </div>
            <div className="stat-card">
              <span className="stat-icon blue-bg"><Activity/></span>
              <span className="stat-label">In progress</span>
              <strong>{stats.progress}</strong>
              <small>Currently being handled</small>
            </div>
            <div className="stat-card">
              <span className="stat-icon green-bg"><CheckCircle2/></span>
              <span className="stat-label">Resolved</span>
              <strong>{stats.resolved}</strong>
              <small>Successfully addressed</small>
            </div>
          </div>

          <div className="table-panel">
            <div className="table-heading">
              <div><h3>Customer feedback</h3><p>Every voice, organized in one place.</p></div>
              <div className="table-controls">
                <label className="search-box">
                  <Search size={16}/>
                  <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search feedback..."/>
                </label>
                <label className="filter-box">
                  <Filter size={15}/>
                  <select value={filter} onChange={e => setFilter(e.target.value)}>
                    <option>All</option>
                    <option>Open</option>
                    <option>In Progress</option>
                    <option>Resolved</option>
                  </select>
                </label>
              </div>
            </div>

            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Customer & feedback</th>
                    <th>Category</th>
                    <th>Priority</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr><td colSpan={5} className="empty-cell">Loading feedback...</td></tr>
                  ) : filtered.length === 0 ? (
                    <tr><td colSpan={5} className="empty-cell">
                      {search || filter !== "All" ? "No matching feedback found." : "No feedback yet. Add your first customer feedback!"}
                    </td></tr>
                  ) : filtered.map(item => (
                    <tr key={item.id}>
                      <td>
                        <div className="customer-cell">
                          <div className="avatar">{item.customer_name.charAt(0).toUpperCase()}</div>
                          <div><strong>{item.customer_name}</strong><span>{item.message}</span></div>
                        </div>
                      </td>
                      <td>{item.category}</td>
                      <td><span className={`priority-pill ${item.priority.toLowerCase()}`}>{item.priority}</span></td>
                      <td>
                        <select
                          className={`status-select ${item.status.toLowerCase().replace(" ", "-")}`}
                          value={item.status}
                          onChange={e => changeStatus(item, e.target.value)}
                        >
                          <option>Open</option>
                          <option>In Progress</option>
                          <option>Resolved</option>
                        </select>
                      </td>
                      <td>
                        <div className="row-actions">
                          <button aria-label="Edit feedback" onClick={() => openEdit(item)}><Pencil size={15}/></button>
                          <button aria-label="Delete feedback" onClick={() => deleteFeedback(item.id)}><Trash2 size={15}/></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="table-footer">
              <span>Showing {filtered.length} of {feedback.length} records</span>
              <button onClick={loadFeedback}>Refresh <Activity size={14}/></button>
            </div>
          </div>
        </section>

        <section className="pricing-section section-pad" id="pricing">
          <div className="pricing-card">
            <div className="eyebrow"><Sparkles size={14}/> SIMPLE BUSINESS MODEL</div>
            <h2>Make every insight<br/>count.</h2>
            <p>One organized place for growing teams to turn customer feedback into meaningful action.</p>
            <div className="pricing-points">
              <span><Check size={16}/> Organized customer feedback</span>
              <span><Check size={16}/> Priority and status tracking</span>
              <span><Check size={16}/> Claude MCP connectivity</span>
            </div>
            <a href="#dashboard" className="button button-primary">Explore the workspace <ArrowRight size={16}/></a>
            <small className="pricing-note">Illustrative product pricing can be introduced as the business scales.</small>
          </div>
          <div className="pricing-art">
            <motion.div className="orbit orbit-one" animate={{ rotate: 360 }} transition={{ duration: 30, repeat: Infinity, ease: "linear" }}/>
            <motion.div className="orbit orbit-two" animate={{ rotate: -360 }} transition={{ duration: 24, repeat: Infinity, ease: "linear" }}/>
            <div className="pricing-center"><Command size={50}/><strong>FeedbackOps</strong><span>Listen · Organize · Act</span></div>
            <div className="orbit-chip chip-one"><MessageSquare/> Feedback</div>
            <div className="orbit-chip chip-two"><Zap/> Action</div>
            <div className="orbit-chip chip-three"><ShieldCheck/> Progress</div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <a className="brand" href="#home"><span className="brand-icon"><Command size={19}/></span> Feedback<span>Ops</span></a>
        <p>Listen better. Act smarter. Build trust.</p>
        <span>© 2026 FeedbackOps</span>
      </footer>

      <AnimatePresence>
        {modal && (
          <motion.div className="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setModal(false)}>
            <motion.form
              className="feedback-modal"
              initial={{ opacity: 0, y: 20, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20 }}
              onSubmit={saveFeedback}
              onClick={e => e.stopPropagation()}
            >
              <div className="modal-heading">
                <div><span className="eyebrow">FEEDBACK WORKSPACE</span><h3>{editing ? "Edit feedback" : "Add customer feedback"}</h3></div>
                <button type="button" className="close-button" onClick={() => setModal(false)}><X/></button>
              </div>
              <label>Customer name<input required maxLength={100} value={form.customer_name} onChange={e => setForm({...form, customer_name:e.target.value})} placeholder="e.g. ABC Technologies"/></label>
              <label>Feedback message<textarea required value={form.message} onChange={e => setForm({...form, message:e.target.value})} placeholder="What did the customer say?"/></label>
              <div className="modal-row">
                <label>Category<select value={form.category} onChange={e => setForm({...form, category:e.target.value})}><option>Product</option><option>Billing</option><option>Support</option><option>Feature Request</option><option>General</option></select></label>
                <label>Priority<select value={form.priority} onChange={e => setForm({...form, priority:e.target.value})}><option>Low</option><option>Medium</option><option>High</option></select></label>
              </div>
              <button className="button button-primary modal-submit" disabled={saving}>
                {saving ? "Saving..." : editing ? "Save changes" : "Create feedback"} <ArrowRight size={16}/>
              </button>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {notice && <motion.div className="toast" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }}><CheckCircle2 size={17}/> {notice}</motion.div>}
      </AnimatePresence>
    </div>
  );
}

export default App;
