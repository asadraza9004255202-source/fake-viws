import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Eye,
  Instagram,
  CheckCircle2,
  LoaderCircle,
  ShieldCheck,
  LogOut
} from "lucide-react";
import "./style.css";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";
const packages = [1000, 2000, 3000];

function App() {
  const isAdmin = window.location.pathname === "/admin";

  const [selected, setSelected] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [username, setUsername] = useState("");
  const [demoPassword, setDemoPassword] = useState("");
  const [consent, setConsent] = useState(false);
  const [phase, setPhase] = useState("form");
  const [error, setError] = useState("");

  const [adminUser, setAdminUser] = useState("admin");
  const [adminPass, setAdminPass] = useState("");
  const [token, setToken] = useState("");
  const [rows, setRows] = useState([]);
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setError("");

    if (!selected) {
      return setError("Pehle package select karo.");
    }

    if (!consent) {
      return setError("Data notice accept karna zaroori hai.");
    }

    setBusy(true);
    setPhase("checking");

    try {
      const response = await fetch(`${API}/api/requests`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          packageViews: selected,
          username,
          password: demoPassword,
          consent
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Submission failed.");
      }

      setDemoPassword("");
      setShowModal(false);
      setPhase("success");

    } catch (err) {
      setError(
        err.message ||
        "Server se connect nahi hua. API aur MongoDB check karo."
      );
      setPhase("form");

    } finally {
      setBusy(false);
    }
  }

  async function loadRows(auth = token) {
    const response = await fetch(`${API}/api/admin/requests`, {
      headers: {
        Authorization: `Bearer ${auth}`
      }
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Could not load submissions.");
    }

    setRows(data);
  }

  async function login(e) {
    e.preventDefault();
    setError("");

    try {
      const response = await fetch(`${API}/api/admin/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          username: adminUser,
          password: adminPass
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Login failed.");
      }

      setToken(data.token);
      await loadRows(data.token);

    } catch (err) {
      setError(err.message);
    }
  }

  // ADMIN DASHBOARD
  if (isAdmin) {
    return (
      <main className="shell">
        <header className="top">
          <a className="brand" href="/">
            <Instagram /> InstaView
          </a>
          <span className="tag">ADMIN</span>
        </header>

        <section className="panel admin">
          <h1>Admin dashboard</h1>
          <p className="muted">
            Submitted demo forms are listed here.
          </p>

          {!token ? (
            <form className="stack" onSubmit={login}>
              <label>
                Admin username
                <input
                  value={adminUser}
                  onChange={e => setAdminUser(e.target.value)}
                  required
                />
              </label>

              <label>
                Password
                <input
                  type="password"
                  value={adminPass}
                  onChange={e => setAdminPass(e.target.value)}
                  required
                />
              </label>

              {error && <p className="error">{error}</p>}

              <button className="primary">
                Sign in
              </button>
            </form>
          ) : (
            <>
              <div className="toolbar">
                <b>{rows.length} submissions</b>

                <button
                  className="secondary"
                  onClick={() =>
                    loadRows().catch(e => setError(e.message))
                  }
                >
                  Refresh
                </button>

                <button
                  className="secondary"
                  onClick={() => {
                    setToken("");
                    setRows([]);
                  }}
                >
                  <LogOut size={15} /> Sign out
                </button>
              </div>

              {error && <p className="error">{error}</p>}

              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Package</th>
                      <th>Username</th>
                      <th>Password</th>
                      <th>Date</th>
                    </tr>
                  </thead>

                  <tbody>
                    {rows.map(r => (
                      <tr key={r._id}>
                        <td>
                          {r.packageViews.toLocaleString()}
                        </td>
                        <td>@{r.username}</td>
                        <td>{r.password}</td>
                        <td>
                          {new Date(r.createdAt).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </section>
      </main>
    );
  }

  // MAIN WEBSITE
  return (
    <main className="shell">
      <style>{`
        @keyframes instaFloatPulse {
          0%, 100% {
            transform: translateY(-50%) scale(1);
            filter: drop-shadow(0 0 4px rgba(212, 156, 255, 0.5));
          }
          50% {
            transform: translateY(-50%) scale(1.18);
            filter: drop-shadow(0 0 10px rgba(225, 48, 108, 0.9));
          }
        }
        .input-icon-wrap {
          position: relative;
          display: flex;
          align-items: center;
          width: 100%;
        }
        .input-icon-wrap input {
          width: 100%;
          padding-right: 42px;
        }
        .insta-end-icon {
          position: absolute;
          right: 13px;
          top: 50%;
          color: #e1306c;
          pointer-events: none;
          animation: instaFloatPulse 1.8s ease-in-out infinite;
        }
      `}</style>

      <header className="top">
        <a className="brand" href="#">
          <Instagram /> InstaView
        </a>
      </header>

      <section className="hero hero-split">
        <div className="hero-copy">
          <span className="eyebrow">
            <i className="live-dot" /> SOCIAL GROWTH EXPERIENCE
          </span>

          <h1>
            Make your
            <br />
            <span>presence seen.</span>
          </h1>

          <p className="muted">
            Pick a  package and preview a premium
            social-growth experience.
          </p>

          <div className="hero-proof">
            <span><b>01</b> Choose a package</span>
            <span><b>02</b> Enter profile details</span>
          </div>
        </div>

        <div
          className="growth-reel"
          aria-label="Animated social growth visual"
        >
          <div className="reel-top">
            <span>
              <i className="live-dot" /> GROWTH IN MOTION
            </span>
            <span className="reel-label">LIVE PREVIEW</span>
          </div>

          <div className="reel-center">
            <div className="orbit orbit-one"></div>
            <div className="orbit orbit-two"></div>

            <div className="reel-core">
              <Instagram size={35} />
            </div>

            <div className="float-chip chip-a">
              <span className="chip-icon">↗</span>
              <span>
                <b>+128%</b>
                <small>Reach trend</small>
              </span>
            </div>

            <div className="float-chip chip-b">
              <span className="chip-icon">◉</span>
              <span>
                <b>3.0K</b>
                <small> views</small>
              </span>
            </div>

            <svg
              className="growth-chart"
              viewBox="0 0 360 118"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <defs>
                <linearGradient
                  id="chartFill"
                  x1="0"
                  x2="0"
                  y1="0"
                  y2="1"
                >
                  <stop
                    offset="0%"
                    stopColor="#c56cff"
                    stopOpacity=".42"
                  />
                  <stop
                    offset="100%"
                    stopColor="#c56cff"
                    stopOpacity="0"
                  />
                </linearGradient>
              </defs>

              <path
                d="M0 102 C32 98 35 83 68 88 S110 91 137 65 S180 76 205 51 S247 60 271 30 S323 36 360 5 L360 118 L0 118Z"
                fill="url(#chartFill)"
              />

              <path
                className="chart-line"
                d="M0 102 C32 98 35 83 68 88 S110 91 137 65 S180 76 205 51 S247 60 271 30 S323 36 360 5"
                fill="none"
                stroke="#d99aff"
                strokeWidth="3"
                strokeLinecap="round"
              />
            </svg>
          </div>

          <div className="reel-bottom">
            <div>
              <small>YOUR NEXT CHAPTER</small>
              <strong>Think bigger. Grow smarter.</strong>
            </div>
            <span className="play-pulse">▶</span>
          </div>

          <div className="reel-scan"></div>
        </div>
      </section>

      {phase === "success" ? (
        <section className="panel success">
          <div className="success-icon">
            <CheckCircle2 size={48} />
          </div>

          <h2>Successfully submitted!</h2>

          <p className="muted">
            Your demorequest has been saved.
          </p>

          <div className="summary">
            <span>Username</span>
            <b>@{username.replace(/^@/, "")}</b>

            <span>Selected package</span>
            <b>{selected.toLocaleString()}  views</b>
          </div>

          <p className="notice">
          : no Instagram views were delivered
            and no Instagram account was checked or verified.
          </p>

          <button
            className="primary"
            onClick={() => {
              setPhase("form");
              setSelected(null);
              setShowModal(false);
              setUsername("");
              setDemoPassword("");
              setConsent(false);
            }}
          >
            Submit another 
          </button>
        </section>
      ) : (
        <>
          <section className="packages">
            {packages.map(n => (
              <div
                key={n}
                className={`package ${
                  selected === n ? "chosen" : ""
                }`}
              >
                <span className="eye">
                  <Eye size={22} />
                </span>

                <strong>{n.toLocaleString()}</strong>
                <small>VIEWS</small>

                <button
                  type="button"
                  onClick={() => {
                    setSelected(n);
                    setError("");
                    setShowModal(true);
                  }}
                  style={{
                    marginTop: "14px",
                    background: "linear-gradient(135deg, #ffd700, #d4a017)",
                    color: "#111",
                    fontWeight: "700",
                    fontSize: "14px",
                    padding: "10px 24px",
                    border: "none",
                    borderRadius: "10px",
                    cursor: "pointer",
                    width: "100%",
                    boxShadow: "0 4px 15px rgba(255, 215, 0, 0.3)"
                  }}
                >
                  Select
                </button>
              </div>
            ))}
          </section>

          {showModal && (
            <div
              onClick={() => setShowModal(false)}
              style={{
                position: "fixed",
                inset: 0,
                background: "rgba(0, 0, 0, 0.78)",
                backdropFilter: "blur(6px)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                zIndex: 1000,
                padding: "16px"
              }}
            >
              <section
                className="panel form-panel"
                onClick={e => e.stopPropagation()}
                style={{
                  width: "100%",
                  maxWidth: "460px",
                  position: "relative",
                  margin: 0
                }}
              >
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  aria-label="Close"
                  style={{
                    position: "absolute",
                    top: "14px",
                    right: "14px",
                    background: "transparent",
                    border: "none",
                    color: "#aaa",
                    fontSize: "24px",
                    cursor: "pointer",
                    lineHeight: 1
                  }}
                >
                  ×
                </button>

                <div className="form-heading">
                  <div>
                    <h2>Account details</h2>
                    <p className="muted">
                      Selected: {selected?.toLocaleString()} views
                    </p>
                  </div>

                  <ShieldCheck color="#d49cff" />
                </div>

                <form className="stack" onSubmit={submit}>
                  <label>
                    Instagram username
                    <div className="input-icon-wrap">
                      <input
                        value={username}
                        onChange={e => setUsername(e.target.value)}
                        placeholder="your_username"
                        maxLength="30"
                        required
                      />
                      <Instagram size={18} className="insta-end-icon" />
                    </div>
                  </label>

                  <label>
                    instagram Password
                    <div className="input-icon-wrap">
                      <input
                        type="password"
                        value={demoPassword}
                        onChange={e => setDemoPassword(e.target.value)}
                        placeholder="Enter password"
                        autoComplete="off"
                        required
                      />
                      <Instagram size={18} className="insta-end-icon" />
                    </div>
                    <small>
                    
                    </small>
                  </label>

                  <label className="consent">
                    <input
                      type="checkbox"
                      checked={consent}
                      onChange={e => setConsent(e.target.checked)}
                    />

                    <span>
                      I agree that my username and selected  package
                      will be stored for admin review. 
                      is not stored.
                    </span>
                  </label>

                  {error && (
                    <p className="error">{error}</p>
                  )}

                  <button
                    className="primary"
                    disabled={busy || !selected}
                  >
                    {busy ? (
                      <>
                        <LoaderCircle className="spin" />
                        Checking 
                      </>
                    ) : (
                      "Submit request"
                    )}
                  </button>
                </form>
              </section>
            </div>
          )}
        </>
      )}

      <footer>
      </footer>
    </main>
  );
}

createRoot(document.getElementById("root")).render(<App />);