import React, { useMemo, useState } from "react";
import { apiGet, apiPost, TokenResponse } from "./lib/api";
import { ResponsiveContainer, PieChart, Pie, Tooltip } from "recharts";

type AnalyzeResponse = { emotion: string; confidence: number };
type MoodEntry = { id: number; text: string; emotion: string; confidence: number; note?: string | null; created_at: string };
type AnalyticsPoint = { emotion: string; count: number };
type AnalyticsResponse = { totals: AnalyticsPoint[]; last7days: MoodEntry[] };

type Tab = "Analyze" | "Analytics" | "History";

function emojiFor(emotion: string) {
  const e = emotion.toLowerCase();
  if (e.includes("joy")) return "😄";
  if (e.includes("sad")) return "😢";
  if (e.includes("anger")) return "😠";
  if (e.includes("fear")) return "😨";
  if (e.includes("disgust")) return "🤢";
  if (e.includes("surprise")) return "😮";
  if (e.includes("neutral")) return "😐";
  return "🙂";
}

export default function App() {
  const [tab, setTab] = useState<Tab>("Analyze");

  // auth
  const [token, setToken] = useState<string>(() => localStorage.getItem("mf_token") || "");
  const [profile, setProfile] = useState<{ email: string; full_name: string } | null>(() => {
    const raw = localStorage.getItem("mf_profile");
    return raw ? JSON.parse(raw) : null;
  });

  // forms
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [password, setPassword] = useState("");

  // analyze
  const [text, setText] = useState("");
  const [note, setNote] = useState("");
  const [result, setResult] = useState<AnalyzeResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string>("");

  // data
  const [history, setHistory] = useState<MoodEntry[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsResponse | null>(null);

  const isAuthed = Boolean(token);

  async function doRegister() {
    setErr("");
    const t = await apiPost<TokenResponse>("/api/auth/register", { email, full_name: fullName, password });
    setAuth(t);
  }

  async function doLogin() {
    setErr("");
    const t = await apiPost<TokenResponse>("/api/auth/login", { email, password });
    setAuth(t);
  }

  function setAuth(t: TokenResponse) {
    setToken(t.access_token);
    setProfile({ email: t.user_email, full_name: t.full_name });
    localStorage.setItem("mf_token", t.access_token);
    localStorage.setItem("mf_profile", JSON.stringify({ email: t.user_email, full_name: t.full_name }));
  }

  function logout() {
    setToken("");
    setProfile(null);
    localStorage.removeItem("mf_token");
    localStorage.removeItem("mf_profile");
    setHistory([]);
    setAnalytics(null);
    setResult(null);
  }

  async function analyzeAndSave() {
    setLoading(true);
    setErr("");
    try {
      const r = await apiPost<AnalyzeResponse>("/api/mood/analyze", { text, note, save: true }, token);
      setResult(r);
      // refresh small
      await loadHistory();
      await loadAnalytics();
    } catch (e: any) {
      setErr(e?.message || "Failed");
    } finally {
      setLoading(false);
    }
  }

  async function loadHistory() {
    if (!token) return;
    const rows = await apiGet<MoodEntry[]>(`/api/mood/entries?limit=80`, token);
    setHistory(rows);
  }

  async function loadAnalytics() {
    if (!token) return;
    const a = await apiGet<AnalyticsResponse>(`/api/mood/analytics`, token);
    setAnalytics(a);
  }

  const pieData = useMemo(() => {
    if (!analytics) return [];
    return analytics.totals.map((x) => ({ name: `${emojiFor(x.emotion)} ${x.emotion}`, value: x.count }));
  }, [analytics]);

  return (
    <div className="container">
      <div className="card">
        <h1>Mood Fusion</h1>
        <div className="muted">Live emotion recognition from text + mood tracker with SQLite database.</div>

        {!isAuthed ? (
          <div style={{ marginTop: 16 }} className="row">
            <div className="card">
              <h3 style={{ marginTop: 0 }}>Login</h3>
              <label>Email</label>
              <input className="input" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@liu.edu" />
              <div style={{ height: 10 }} />
              <label>Password</label>
              <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
              <div style={{ height: 12 }} />
              <button className="btn" onClick={doLogin}>Login</button>
              {err && <div style={{ marginTop: 10, color: "#ffb4b4" }}>{err}</div>}
            </div>

            <div className="card">
              <h3 style={{ marginTop: 0 }}>Register</h3>
              <label>Full Name</label>
              <input className="input" value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Dhyani Snehal Patel" />
              <div style={{ height: 10 }} />
              <label>Email</label>
              <input className="input" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@liu.edu" />
              <div style={{ height: 10 }} />
              <label>Password</label>
              <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
              <div style={{ height: 12 }} />
              <button className="btn" onClick={doRegister}>Create Account</button>
              <div className="small" style={{ marginTop: 10 }}>
                Tip: Use a simple password for demo.
              </div>
            </div>
          </div>
        ) : (
          <>
            <div style={{ marginTop: 14, display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
              <div className="badge">
                <b>{profile?.full_name}</b>
                <span className="muted">({profile?.email})</span>
              </div>
              <div style={{ display: "flex", gap: 10 }}>
                <button className="btn" onClick={() => { loadHistory(); loadAnalytics(); }}>Refresh</button>
                <button className="btn" onClick={logout}>Logout</button>
              </div>
            </div>

            <div className="tabs">
              {(["Analyze", "Analytics", "History"] as Tab[]).map((t) => (
                <div key={t} className={"tab " + (tab === t ? "active" : "")} onClick={() => setTab(t)}>
                  {t}
                </div>
              ))}
            </div>

            <hr />

            {tab === "Analyze" && (
              <div className="row">
                <div className="card">
                  <h3 style={{ marginTop: 0 }}>Live Emotion Analyzer</h3>
                  <label>Text (type your feeling)</label>
                  <textarea className="input" rows={5} value={text} onChange={(e) => setText(e.target.value)} placeholder="Example: I feel anxious about my final project..." />
                  <div style={{ height: 10 }} />
                  <label>Optional note</label>
                  <textarea className="input" rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder="What caused this mood? Any context?" />
                  <div style={{ height: 12 }} />
                  <button className="btn" onClick={analyzeAndSave} disabled={loading || !text.trim()}>
                    {loading ? "Analyzing..." : "Analyze & Save"}
                  </button>
                  {err && <div style={{ marginTop: 10, color: "#ffb4b4" }}>{err}</div>}
                </div>

                <div className="card">
                  <h3 style={{ marginTop: 0 }}>Result</h3>
                  {result ? (
                    <>
                      <div className="badge" style={{ fontSize: 18 }}>
                        <span style={{ fontSize: 22 }}>{emojiFor(result.emotion)}</span>
                        <span><b>{result.emotion}</b></span>
                        <span className="muted">{Math.round(result.confidence * 100)}%</span>
                      </div>
                      <div className="small" style={{ marginTop: 10 }}>
                        Confidence is model probability (higher = stronger prediction).
                      </div>
                      <div style={{ marginTop: 14 }}>
                        <button className="btn" onClick={() => setResult(null)}>Clear</button>
                      </div>
                    </>
                  ) : (
                    <div className="muted">Analyze some text to see the detected emotion.</div>
                  )}
                </div>
              </div>
            )}

            {tab === "Analytics" && (
              <div className="row">
                <div className="card">
                  <h3 style={{ marginTop: 0 }}>Emotion Distribution</h3>
                  {analytics && analytics.totals.length > 0 ? (
                    <div style={{ width: "100%", height: 320 }}>
                      <ResponsiveContainer>
                        <PieChart>
                          <Pie data={pieData} dataKey="value" nameKey="name" outerRadius={120} />
                          <Tooltip />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  ) : (
                    <div className="muted">No data yet. Analyze & save some moods first.</div>
                  )}
                </div>

                <div className="card">
                  <h3 style={{ marginTop: 0 }}>Last 7 Days</h3>
                  {analytics && analytics.last7days.length > 0 ? (
                    <div style={{ display: "grid", gap: 10 }}>
                      {analytics.last7days.slice(0, 10).map((x) => (
                        <div key={x.id} className="card">
                          <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
                            <div className="badge">
                              <span style={{ fontSize: 18 }}>{emojiFor(x.emotion)}</span>
                              <b>{x.emotion}</b>
                              <span className="muted">{Math.round(x.confidence * 100)}%</span>
                            </div>
                            <div className="small">{new Date(x.created_at).toLocaleString()}</div>
                          </div>
                          <div style={{ marginTop: 8 }} className="muted">{x.text}</div>
                          {x.note && <div className="small" style={{ marginTop: 6 }}>Note: {x.note}</div>}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="muted">No entries in last 7 days.</div>
                  )}
                </div>
              </div>
            )}

            {tab === "History" && (
              <div className="card">
                <h3 style={{ marginTop: 0 }}>Saved Mood Entries</h3>
                <button className="btn" onClick={loadHistory}>Load / Refresh</button>
                <div style={{ height: 12 }} />
                {history.length === 0 ? (
                  <div className="muted">No saved entries yet.</div>
                ) : (
                  <div style={{ display: "grid", gap: 10 }}>
                    {history.map((x) => (
                      <div key={x.id} className="card">
                        <div style={{ display: "flex", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
                          <div className="badge">
                            <span style={{ fontSize: 18 }}>{emojiFor(x.emotion)}</span>
                            <b>{x.emotion}</b>
                            <span className="muted">{Math.round(x.confidence * 100)}%</span>
                          </div>
                          <div className="small">{new Date(x.created_at).toLocaleString()}</div>
                        </div>
                        <div style={{ marginTop: 8 }}>{x.text}</div>
                        {x.note && <div className="small" style={{ marginTop: 6 }}>Note: {x.note}</div>}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>

      <div className="small muted" style={{ marginTop: 16 }}>
        Tip: If backend model download is slow the first time, wait 10–60 seconds then try again.
      </div>
    </div>
  );
}
