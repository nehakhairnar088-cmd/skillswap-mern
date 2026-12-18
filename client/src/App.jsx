import { useEffect, useState } from "react";

const API = "http://localhost:5000/api";

const POPULAR_SKILLS = [
  "React",
  "Node.js",
  "Python",
  "UI Design",
  "JavaScript",
  "Java",
  "SQL",
  "Figma",
  "Video Editing",
  "Public Speaking",
  "Excel",
  "Guitar",
];

const styles = {
  page: {
    minHeight: "100vh",
    background: "linear-gradient(135deg, #0f172a 0%, #312e81 50%, #0f766e 100%)",
    padding: "32px 16px",
    fontFamily: "system-ui, -apple-system, sans-serif",
    color: "#0f172a",
  },
  container: {
    maxWidth: 920,
    margin: "0 auto",
    display: "grid",
    gap: 20,
  },
  card: {
    background: "rgba(255, 255, 255, 0.96)",
    borderRadius: 16,
    padding: 24,
    boxShadow: "0 18px 40px rgba(0, 0, 0, 0.25)",
  },
  headerRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 12,
  },
  badgeRow: {
    display: "flex",
    gap: 8,
    flexWrap: "wrap",
    marginTop: 8,
  },
  badge: (bg, color = "#fff") => ({
    background: bg,
    color,
    padding: "5px 12px",
    borderRadius: 999,
    fontSize: 13,
    fontWeight: 600,
  }),
  input: {
    width: "100%",
    padding: "11px 14px",
    borderRadius: 10,
    border: "1.5px solid #cbd5e1",
    fontSize: 14,
    boxSizing: "border-box",
    background: "#f8fafc",
  },
  btn: (bg = "#4f46e5", color = "#fff") => ({
    background: bg,
    color,
    border: "none",
    borderRadius: 10,
    padding: "10px 16px",
    fontWeight: 700,
    cursor: "pointer",
    fontSize: 14,
  }),
  skillSection: {
    background: "#f8fafc",
    border: "1.5px solid #e2e8f0",
    borderRadius: 12,
    padding: 12,
    display: "grid",
    gap: 10,
  },
  chipWrap: {
    display: "flex",
    flexWrap: "wrap",
    gap: 6,
  },
  chip: (active, activeColor) => ({
    padding: "5px 11px",
    borderRadius: 999,
    fontSize: 12.5,
    fontWeight: 600,
    border: active ? "none" : "1px solid #cbd5e1",
    background: active ? activeColor : "#ffffff",
    color: active ? "#ffffff" : "#334155",
    cursor: "pointer",
  }),
  itemCard: {
    background: "#f8fafc",
    border: "1px solid #e2e8f0",
    borderLeft: "5px solid #4f46e5",
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
  },
  chatBox: {
    marginTop: 12,
    padding: 12,
    borderRadius: 10,
    background: "#eef2ff",
    border: "1px solid #c7d2fe",
  },
};

function SkillPicker({ title, subtitle, selected, onChange, accentColor }) {
  const [customSkill, setCustomSkill] = useState("");

  function toggleSkill(skill) {
    const exists = selected.some((s) => s.toLowerCase() === skill.toLowerCase());
    if (exists) {
      onChange(selected.filter((s) => s.toLowerCase() !== skill.toLowerCase()));
    } else {
      onChange([...selected, skill]);
    }
  }

  function addCustom() {
    const trimmed = customSkill.trim();
    if (!trimmed) return;
    if (!selected.some((s) => s.toLowerCase() === trimmed.toLowerCase())) {
      onChange([...selected, trimmed]);
    }
    setCustomSkill("");
  }

  return (
    <div style={styles.skillSection}>
      <div>
        <div style={{ fontWeight: 700, fontSize: 14, color: "#1e293b" }}>{title}</div>
        <div style={{ fontSize: 12, color: "#64748b" }}>{subtitle}</div>
      </div>

      {selected.length > 0 && (
        <div style={styles.chipWrap}>
          {selected.map((skill) => (
            <button
              key={skill}
              type="button"
              onClick={() => toggleSkill(skill)}
              style={styles.chip(true, accentColor)}
              title="Click to remove"
            >
              {skill} ×
            </button>
          ))}
        </div>
      )}

      <div style={{ display: "flex", gap: 8 }}>
        <input
          style={styles.input}
          placeholder="Add a custom skill and press Enter"
          value={customSkill}
          onChange={(e) => setCustomSkill(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              addCustom();
            }
          }}
        />
        <button type="button" style={styles.btn(accentColor)} onClick={addCustom}>
          + Add
        </button>
      </div>

      <div style={styles.chipWrap}>
        {POPULAR_SKILLS.map((skill) => {
          const isSelected = selected.some((s) => s.toLowerCase() === skill.toLowerCase());
          if (isSelected) return null;
          return (
            <button
              key={skill}
              type="button"
              onClick={() => toggleSkill(skill)}
              style={styles.chip(false, accentColor)}
            >
              + {skill}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function App() {
  const [health, setHealth] = useState(null);
  const [user, setUser] = useState(null);
  const [mode, setMode] = useState("register");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [offered, setOffered] = useState(["React", "Node.js"]);
  const [wanted, setWanted] = useState(["UI Design", "Python"]);

  const [matches, setMatches] = useState([]);
  const [requests, setRequests] = useState([]);
  const [sessionTimes, setSessionTimes] = useState({});
  const [chatDrafts, setChatDrafts] = useState({});
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetch(`${API}/health`)
      .then((r) => r.json())
      .then(setHealth)
      .catch(() => setHealth({ ok: false, dbConnected: false }));
  }, []);

  async function loadDashboard(currentUser) {
    const [mRes, rRes] = await Promise.all([
      fetch(`${API}/users/${currentUser._id}/matches`),
      fetch(`${API}/requests`),
    ]);
    if (mRes.ok) setMatches(await mRes.json());
    if (rRes.ok) setRequests(await rRes.json());
  }

  function handleLogout() {
    setUser(null);
    setMatches([]);
    setRequests([]);
    setPassword("");
    setMessage("Logged out.");
  }

  async function handleAuth(e) {
    e.preventDefault();
    setMessage("");
    const endpoint = mode === "register" ? "auth/register" : "auth/login";
    const payload =
      mode === "register"
        ? {
            name,
            email,
            password,
            offeredSkills: offered,
            wantedSkills: wanted,
          }
        : { email, password };

    const res = await fetch(`${API}/${endpoint}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      setMessage(data.error || "Authentication failed");
      return;
    }
    setUser(data);
    setOffered(data.offeredSkills || []);
    setWanted(data.wantedSkills || []);
    setMessage(`Welcome, ${data.name}!`);
    await loadDashboard(data);
  }

  async function saveSkills(e) {
    e.preventDefault();
    if (!user) return;
    const res = await fetch(`${API}/users/${user._id}/skills`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        offeredSkills: offered,
        wantedSkills: wanted,
      }),
    });
    const updated = await res.json();
    setUser(updated);
    setMessage("Skills saved to MongoDB!");
    await loadDashboard(updated);
  }

  async function sendSwapRequest(targetUser) {
    if (!user) return;
    const chosenTime = (sessionTimes[targetUser._id] || "Sat 5:00 PM").trim();
    await fetch(`${API}/requests`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fromUser: user._id,
        toUser: targetUser._id,
        skillOffered: user.offeredSkills?.[0] || "Skill",
        skillRequested: targetUser.offeredSkills?.[0] || "Skill",
        sessionTime: chosenTime,
      }),
    });
    setMessage(`Swap request sent to ${targetUser.name} (${chosenTime})`);
    await loadDashboard(user);
  }

  async function updateRequestStatus(id, status) {
    await fetch(`${API}/requests/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (user) await loadDashboard(user);
  }

  async function sendChatMessage(requestId) {
    const text = (chatDrafts[requestId] || "").trim();
    if (!text || !user) return;
    const res = await fetch(`${API}/requests/${requestId}/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        senderId: user._id,
        senderName: user.name,
        text,
      }),
    });
    if (res.ok) {
      const updated = await res.json();
      setRequests((prev) => prev.map((r) => (r._id === requestId ? updated : r)));
      setChatDrafts((prev) => ({ ...prev, [requestId]: "" }));
    }
  }

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <div style={styles.card}>
          <div style={styles.headerRow}>
            <div>
              <h1 style={{ margin: 0, fontSize: 30, color: "#312e81" }}>SkillSwap</h1>
              <div style={styles.badgeRow}>
                <span style={styles.badge(health?.ok ? "#059669" : "#dc2626")}>
                  API: {health?.ok ? "Online" : "Offline"}
                </span>
                <span style={styles.badge(health?.dbConnected ? "#0284c7" : "#dc2626")}>
                  MongoDB: {health?.dbConnected ? "Connected" : "Disconnected"}
                </span>
                {user && <span style={styles.badge("#7c3aed")}>User: {user.name}</span>}
              </div>
            </div>
            {user && (
              <div style={{ display: "flex", gap: 8 }}>
                <button style={styles.btn("#0f766e")} onClick={() => loadDashboard(user)}>
                  Refresh
                </button>
                <button style={styles.btn("#e11d48")} onClick={handleLogout}>
                  Logout
                </button>
              </div>
            )}
          </div>
          {message && (
            <p style={{ marginTop: 12, marginBottom: 0, fontWeight: 700, color: "#047857" }}>
              {message}
            </p>
          )}
        </div>

        {!user ? (
          <form onSubmit={handleAuth} style={{ ...styles.card, display: "grid", gap: 14, maxWidth: 640, width: "100%", boxSizing: "border-box" }}>
            <div style={{ display: "flex", gap: 10 }}>
              <button
                type="button"
                style={styles.btn(mode === "register" ? "#4f46e5" : "#e2e8f0", mode === "register" ? "#fff" : "#0f172a")}
                onClick={() => setMode("register")}
              >
                Register
              </button>
              <button
                type="button"
                style={styles.btn(mode === "login" ? "#4f46e5" : "#e2e8f0", mode === "login" ? "#fff" : "#0f172a")}
                onClick={() => setMode("login")}
              >
                Login
              </button>
            </div>

            {mode === "register" && (
              <input
                style={styles.input}
                placeholder="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            )}

            <input
              style={styles.input}
              type="email"
              placeholder="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <input
              style={styles.input}
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            {mode === "register" && (
              <>
                <SkillPicker
                  title="Skills You Can Teach"
                  subtitle="Click skills below or type your own"
                  selected={offered}
                  onChange={setOffered}
                  accentColor="#059669"
                />
                <SkillPicker
                  title="Skills You Want to Learn"
                  subtitle="Pick what you're looking to swap for"
                  selected={wanted}
                  onChange={setWanted}
                  accentColor="#4f46e5"
                />
              </>
            )}

            <button type="submit" style={styles.btn("#4f46e5")}>
              {mode === "register" ? "Create Account" : "Sign In"}
            </button>
          </form>
        ) : (
          <>
            <form onSubmit={saveSkills} style={{ ...styles.card, display: "grid", gap: 14 }}>
              <h2 style={{ margin: 0, color: "#1e293b" }}>Your Skills</h2>
              <SkillPicker
                title="Skills You Can Teach"
                subtitle="Click to add or remove skills"
                selected={offered}
                onChange={setOffered}
                accentColor="#059669"
              />
              <SkillPicker
                title="Skills You Want to Learn"
                subtitle="Click to add or remove skills"
                selected={wanted}
                onChange={setWanted}
                accentColor="#4f46e5"
              />
              <div>
                <button type="submit" style={styles.btn("#059669")}>
                  Save Skills
                </button>
              </div>
            </form>

            <div style={styles.card}>
              <h2 style={{ marginTop: 0, color: "#1e293b" }}>Skill Matches</h2>
              {matches.length === 0 ? (
                <p style={{ color: "#64748b" }}>No matches yet. Register another account with overlapping skills.</p>
              ) : (
                matches.map((m) => (
                  <div key={m._id} style={styles.itemCard}>
                    <div style={{ fontWeight: 700, fontSize: 16 }}>
                      {m.name}
                    </div>
                    <div style={{ ...styles.chipWrap, marginTop: 6 }}>
                      {(m.offeredSkills || []).map((s) => (
                        <span key={s} style={styles.badge("#059669")}>{s}</span>
                      ))}
                    </div>
                    <div style={{ display: "flex", gap: 10, marginTop: 10, flexWrap: "wrap" }}>
                      <input
                        style={{ ...styles.input, maxWidth: 260 }}
                        placeholder="Session time (e.g. Sun 4:00 PM)"
                        value={sessionTimes[m._id] || ""}
                        onChange={(e) =>
                          setSessionTimes((prev) => ({ ...prev, [m._id]: e.target.value }))
                        }
                      />
                      <button style={styles.btn("#4f46e5")} onClick={() => sendSwapRequest(m)}>
                        Request Swap
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div style={styles.card}>
              <h2 style={{ marginTop: 0, color: "#1e293b" }}>Swap Requests & Chat</h2>
              {requests.length === 0 ? (
                <p style={{ color: "#64748b" }}>No swap requests yet.</p>
              ) : (
                requests.map((r) => {
                  const isRecipient = r.toUser?._id === user._id;
                  const statusColor =
                    r.status === "accepted" ? "#059669" : r.status === "declined" ? "#dc2626" : "#d97706";

                  return (
                    <div key={r._id} style={{ ...styles.itemCard, borderLeftColor: statusColor }}>
                      <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
                        <div>
                          <strong>{r.fromUser?.name || "User"}</strong> → <strong>{r.toUser?.name || "User"}</strong>{" "}
                          ({r.skillOffered} ↔ {r.skillRequested})
                          <div style={{ fontSize: 13, color: "#475569", marginTop: 4 }}>
                            Session: <strong>{r.sessionTime || "Weekend 10:00 AM"}</strong>
                          </div>
                        </div>
                        <span style={styles.badge(statusColor)}>{r.status}</span>
                      </div>

                      {r.status === "pending" && isRecipient && (
                        <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
                          <button style={styles.btn("#059669")} onClick={() => updateRequestStatus(r._id, "accepted")}>
                            Accept
                          </button>
                          <button style={styles.btn("#dc2626")} onClick={() => updateRequestStatus(r._id, "declined")}>
                            Decline
                          </button>
                        </div>
                      )}

                      {r.status === "accepted" && (
                        <div style={styles.chatBox}>
                          <div style={{ fontWeight: 700, marginBottom: 8, color: "#312e81" }}>Swap Chat</div>
                          {(r.messages || []).length === 0 ? (
                            <div style={{ fontSize: 13, color: "#475569", marginBottom: 8 }}>
                              No messages yet. Say hi to coordinate your session!
                            </div>
                          ) : (
                            (r.messages || []).map((msg, idx) => (
                              <div key={idx} style={{ fontSize: 14, marginBottom: 6 }}>
                                <strong>{msg.senderName}:</strong> {msg.text}
                              </div>
                            ))
                          )}
                          <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
                            <input
                              style={styles.input}
                              placeholder="Type a message..."
                              value={chatDrafts[r._id] || ""}
                              onChange={(e) =>
                                setChatDrafts((prev) => ({ ...prev, [r._id]: e.target.value }))
                              }
                            />
                            <button style={styles.btn("#312e81")} onClick={() => sendChatMessage(r._id)}>
                              Send
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}