import { useState, useCallback, useMemo, useEffect } from "react";

/* ═══════════════════════════════════════════════════════════════
   InstaScope — Analyseur d'abonnés Instagram
   Aesthetic: Moody editorial — dark charcoal + warm amber accents
   ═══════════════════════════════════════════════════════════════ */

const C = {
  bg: "#111110",
  surface: "#1a1a18",
  surfaceHover: "#222220",
  border: "rgba(255,248,230,0.07)",
  borderHover: "rgba(255,248,230,0.14)",
  text: "#f5f0e8",
  textMuted: "rgba(245,240,232,0.45)",
  textDim: "rgba(245,240,232,0.28)",
  accent: "#e8a838",
  accentSoft: "rgba(232,168,56,0.12)",
  danger: "#e85454",
  dangerSoft: "rgba(232,84,84,0.10)",
  success: "#5cc98e",
  successSoft: "rgba(92,201,142,0.10)",
  purple: "#b07ce8",
  purpleSoft: "rgba(176,124,232,0.10)",
  blue: "#5ca8e8",
};

const font = `'Instrument Sans', 'Avenir', 'Segoe UI', sans-serif`;
const fontMono = `'JetBrains Mono', 'Fira Code', monospace`;

// Recursively find all user entries anywhere in the JSON
function deepFindUsers(obj, results = []) {
  if (!obj || typeof obj !== "object") return results;

  // If this object has string_list_data, extract the user
  if (obj.string_list_data && Array.isArray(obj.string_list_data)) {
    const s = obj.string_list_data[0] || {};
    // Username can be in: obj.title, s.value, or extracted from href
    const username = (obj.title || s.value || "").trim();
    if (username) {
      results.push({ username, href: s.href || "", ts: s.timestamp || 0 });
    }
    return results;
  }

  // If it's an array, recurse into each element
  if (Array.isArray(obj)) {
    for (const item of obj) {
      deepFindUsers(item, results);
    }
    return results;
  }

  // If it's an object, recurse into each value
  for (const key of Object.keys(obj)) {
    deepFindUsers(obj[key], results);
  }
  return results;
}

function parseIG(raw) {
  try {
    const d = JSON.parse(raw);
    const users = deepFindUsers(d);
    if (users.length > 0) return users;
    return [];
  } catch {
    return raw.split("\n").filter((l) => l.trim()).map((l) => ({ username: l.trim(), href: "", ts: 0 }));
  }
}

// Describe the top-level JSON structure for debugging
function describeJSON(raw) {
  try {
    const d = JSON.parse(raw);
    if (Array.isArray(d)) return `Tableau de ${d.length} éléments`;
    if (typeof d === "object" && d !== null) {
      const keys = Object.keys(d);
      return `Objet avec clés: ${keys.join(", ")}`;
    }
    return typeof d;
  } catch {
    return "Format non-JSON (texte brut)";
  }
}

function hashColor(s) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = s.charCodeAt(i) + ((h << 5) - h);
  return `hsl(${Math.abs(h) % 360}, 55%, 45%)`;
}

function Avatar({ username, size = 36 }) {
  const c1 = hashColor(username);
  const c2 = hashColor(username + "_");
  return (
    <div style={{
      width: size, height: size, borderRadius: "50%", flexShrink: 0,
      background: `linear-gradient(135deg, ${c1}, ${c2})`,
      display: "flex", alignItems: "center", justifyContent: "center",
      fontSize: size * 0.4, fontWeight: 800, color: "#fff",
      textTransform: "uppercase", letterSpacing: -0.5,
      boxShadow: `0 0 0 1.5px ${C.bg}, 0 0 0 2.5px ${c1}44`,
    }}>
      {username.charAt(0)}
    </div>
  );
}

function Badge({ children, color, bg }) {
  return (
    <span style={{
      fontSize: 10, fontWeight: 700, letterSpacing: 0.8, textTransform: "uppercase",
      color, background: bg, padding: "3px 8px", borderRadius: 6, lineHeight: 1,
    }}>{children}</span>
  );
}

function StatCard({ icon, value, label, accent, delay = 0 }) {
  const [show, setShow] = useState(false);
  useEffect(() => { const t = setTimeout(() => setShow(true), delay); return () => clearTimeout(t); }, [delay]);
  return (
    <div style={{
      background: C.surface, border: `1px solid ${C.border}`,
      borderRadius: 14, padding: "22px 18px", flex: "1 1 140px", minWidth: 130,
      position: "relative", overflow: "hidden",
      opacity: show ? 1 : 0, transform: show ? "translateY(0)" : "translateY(12px)",
      transition: "all 0.5s cubic-bezier(.23,1,.32,1)",
    }}>
      <div style={{
        position: "absolute", top: -30, right: -30, width: 90, height: 90,
        borderRadius: "50%", background: accent, opacity: 0.06, filter: "blur(24px)",
      }} />
      <div style={{ fontSize: 26, marginBottom: 6 }}>{icon}</div>
      <div style={{
        fontSize: 30, fontWeight: 900, color: C.text, letterSpacing: -1.5,
        fontFamily: font, lineHeight: 1,
      }}>{typeof value === "number" ? value.toLocaleString() : value}</div>
      <div style={{
        fontSize: 10.5, color: C.textMuted, marginTop: 6,
        letterSpacing: 1.2, textTransform: "uppercase", fontWeight: 600,
      }}>{label}</div>
    </div>
  );
}

function SearchInput({ value, onChange, count, total }) {
  return (
    <div style={{ position: "relative", marginBottom: 14 }}>
      <div style={{
        position: "absolute", left: 13, top: "50%", transform: "translateY(-50%)",
        fontSize: 13, opacity: 0.3, pointerEvents: "none",
      }}>⌕</div>
      <input
        value={value} onChange={(e) => onChange(e.target.value)}
        placeholder="Rechercher @utilisateur…"
        style={{
          width: "100%", padding: "10px 14px 10px 34px", borderRadius: 10,
          border: `1px solid ${C.border}`, background: "rgba(255,248,230,0.02)",
          color: C.text, fontSize: 13, outline: "none", boxSizing: "border-box",
          fontFamily: font, transition: "border-color 0.2s",
        }}
        onFocus={(e) => (e.target.style.borderColor = C.accent + "55")}
        onBlur={(e) => (e.target.style.borderColor = C.border)}
      />
      <div style={{
        position: "absolute", right: 13, top: "50%", transform: "translateY(-50%)",
        fontSize: 10.5, color: C.textDim, fontFamily: fontMono,
      }}>{count}/{total}</div>
    </div>
  );
}

function UserRow({ user, badge, badgeColor, badgeBg }) {
  const [hovered, setHovered] = useState(false);
  const date = user.ts ? new Date(user.ts * 1000) : null;
  return (
    <div
      onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
      style={{
        display: "flex", alignItems: "center", gap: 12,
        padding: "10px 14px", borderRadius: 11,
        background: hovered ? C.surfaceHover : "transparent",
        border: `1px solid ${hovered ? C.borderHover : "transparent"}`,
        transition: "all 0.18s", cursor: "default",
      }}
    >
      <Avatar username={user.username} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{
          fontSize: 13.5, fontWeight: 650, color: C.text,
          overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
        }}>@{user.username}</div>
        {date && (
          <div style={{ fontSize: 10.5, color: C.textDim, marginTop: 1, fontFamily: fontMono }}>
            {date.toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric" })}
          </div>
        )}
      </div>
      {badge && <Badge color={badgeColor} bg={badgeBg}>{badge}</Badge>}
      {user.href && (
        <a href={user.href} target="_blank" rel="noopener noreferrer"
          style={{
            fontSize: 10.5, color: C.accent, textDecoration: "none",
            padding: "3px 9px", borderRadius: 6,
            border: `1px solid ${C.accent}22`, fontWeight: 600,
            opacity: hovered ? 1 : 0.5, transition: "opacity 0.2s",
          }}>↗ Profil</a>
      )}
    </div>
  );
}

function UserList({ users, title, subtitle, icon, badge, badgeColor, badgeBg, emptyMsg }) {
  const [search, setSearch] = useState("");
  const [showCount, setShowCount] = useState(60);
  const filtered = useMemo(
    () => users.filter((u) => u.username.toLowerCase().includes(search.toLowerCase())),
    [users, search]
  );
  const visible = filtered.slice(0, showCount);

  return (
    <div>
      <div style={{ marginBottom: 18 }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 10, flexWrap: "wrap" }}>
          <h2 style={{
            fontSize: 21, fontWeight: 850, color: C.text, margin: 0,
            letterSpacing: -0.4, fontFamily: font,
          }}>{icon} {title}</h2>
          <span style={{
            fontSize: 11, fontWeight: 700, color: C.accent,
            background: C.accentSoft, padding: "2px 9px", borderRadius: 6,
            fontFamily: fontMono,
          }}>{users.length}</span>
        </div>
        {subtitle && (
          <p style={{ fontSize: 12.5, color: C.textMuted, margin: "5px 0 0", lineHeight: 1.5 }}>{subtitle}</p>
        )}
      </div>
      <SearchInput value={search} onChange={(v) => { setSearch(v); setShowCount(60); }} count={filtered.length} total={users.length} />
      {visible.length === 0 ? (
        <div style={{
          textAlign: "center", padding: "52px 20px", color: C.textDim,
          fontSize: 13, fontStyle: "italic",
        }}>{users.length === 0 ? (emptyMsg || "Aucune donnée") : "Aucun résultat"}</div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 2, maxHeight: "58vh", overflowY: "auto" }}>
          {visible.map((u, i) => (
            <UserRow key={u.username + i} user={u} badge={badge} badgeColor={badgeColor} badgeBg={badgeBg} />
          ))}
          {filtered.length > showCount && (
            <button onClick={() => setShowCount((c) => c + 60)} style={{
              margin: "12px auto", padding: "8px 20px", borderRadius: 8,
              background: C.accentSoft, border: `1px solid ${C.accent}22`,
              color: C.accent, fontSize: 12, fontWeight: 650, cursor: "pointer",
              fontFamily: font,
            }}>Charger {Math.min(60, filtered.length - showCount)} de plus…</button>
          )}
        </div>
      )}
    </div>
  );
}

function DropZone({ label, hint, onLoad, loaded, count, accentColor }) {
  const [drag, setDrag] = useState(false);
  const ac = accentColor || C.accent;
  const handle = (file) => {
    const r = new FileReader();
    r.onload = (e) => onLoad(e.target.result);
    r.readAsText(file);
  };
  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
      onDragLeave={() => setDrag(false)}
      onDrop={(e) => { e.preventDefault(); setDrag(false); if (e.dataTransfer.files[0]) handle(e.dataTransfer.files[0]); }}
      onClick={() => {
        const inp = document.createElement("input");
        inp.type = "file"; inp.accept = ".json,.txt,.csv";
        inp.onchange = (ev) => handle(ev.target.files[0]);
        inp.click();
      }}
      style={{
        border: `1.5px dashed ${loaded ? C.success + "66" : drag ? ac + "88" : C.border}`,
        borderRadius: 14, padding: "28px 20px", textAlign: "center",
        cursor: "pointer", transition: "all 0.25s ease",
        background: loaded ? C.successSoft : drag ? ac + "08" : "rgba(255,248,230,0.015)",
      }}
    >
      <div style={{ fontSize: 30, marginBottom: 6, filter: loaded ? "none" : "grayscale(0.5)" }}>
        {loaded ? "✓" : "📄"}
      </div>
      <div style={{
        fontSize: 13.5, fontWeight: 700, color: loaded ? C.success : C.text,
        marginBottom: 3,
      }}>{label}</div>
      {loaded
        ? <div style={{ fontSize: 11, color: C.textMuted, fontFamily: fontMono }}>{count} comptes importés</div>
        : <div style={{ fontSize: 11, color: C.textDim }}>{hint || "JSON · TXT · CSV — glisser ou cliquer"}</div>
      }
    </div>
  );
}

function PercentBar({ segments }) {
  return (
    <div style={{ display: "flex", borderRadius: 7, overflow: "hidden", height: 22, background: C.surface }}>
      {segments.map((s, i) => s.pct > 0 && (
        <div key={i} style={{
          width: `${s.pct}%`, background: s.color,
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 9.5, fontWeight: 800, color: "#000", minWidth: s.pct > 5 ? 36 : 0,
          transition: "width 0.6s cubic-bezier(.23,1,.32,1)",
        }}>{s.pct > 8 ? `${s.pct}%` : ""}</div>
      ))}
    </div>
  );
}

function LegendItem({ color, label, value }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
      <div style={{ width: 8, height: 8, borderRadius: 3, background: color }} />
      <span style={{ fontSize: 11, color: C.textMuted }}>{label}</span>
      <span style={{ fontSize: 11, fontWeight: 700, color: C.text, fontFamily: fontMono }}>{value}</span>
    </div>
  );
}

function InsightCard({ emoji, title, value, suffix, desc, color }) {
  return (
    <div style={{
      background: C.surface, border: `1px solid ${C.border}`,
      borderRadius: 13, padding: "18px 16px",
    }}>
      <div style={{ fontSize: 20, marginBottom: 6 }}>{emoji}</div>
      <div style={{ fontSize: 10, color: C.textDim, textTransform: "uppercase", letterSpacing: 1, fontWeight: 650, marginBottom: 4 }}>{title}</div>
      <div style={{ fontSize: 26, fontWeight: 900, color, letterSpacing: -1, fontFamily: font }}>
        {value}{suffix}
      </div>
      <div style={{ fontSize: 11, color: C.textMuted, marginTop: 3 }}>{desc}</div>
    </div>
  );
}

// ═══════════════════════════════════════════
//  TRIAGE PANEL
// ═══════════════════════════════════════════

function TriagePanel({ users, checked, setChecked }) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all"); // all | pending | done
  const [showCount, setShowCount] = useState(60);

  const toggle = (username) => {
    setChecked((prev) => ({ ...prev, [username.toLowerCase()]: !prev[username.toLowerCase()] }));
  };

  const checkedCount = users.filter((u) => checked[u.username.toLowerCase()]).length;
  const pendingCount = users.length - checkedCount;
  const pct = users.length > 0 ? Math.round((checkedCount / users.length) * 100) : 0;

  const filtered = useMemo(() => {
    return users.filter((u) => {
      const isChecked = !!checked[u.username.toLowerCase()];
      if (filter === "pending" && isChecked) return false;
      if (filter === "done" && !isChecked) return false;
      if (search && !u.username.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  }, [users, checked, filter, search]);

  const visible = filtered.slice(0, showCount);

  const markAll = () => {
    const next = { ...checked };
    users.forEach((u) => { next[u.username.toLowerCase()] = true; });
    setChecked(next);
  };
  const clearAll = () => {
    const next = { ...checked };
    users.forEach((u) => { delete next[u.username.toLowerCase()]; });
    setChecked(next);
  };

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: 18 }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 10, flexWrap: "wrap" }}>
          <h2 style={{
            fontSize: 21, fontWeight: 850, color: C.text, margin: 0,
            letterSpacing: -0.4, fontFamily: font,
          }}>☑ Triage</h2>
          <span style={{
            fontSize: 11, fontWeight: 700, color: C.accent,
            background: C.accentSoft, padding: "2px 9px", borderRadius: 6,
            fontFamily: fontMono,
          }}>{checkedCount}/{users.length}</span>
        </div>
        <p style={{ fontSize: 12.5, color: C.textMuted, margin: "5px 0 0", lineHeight: 1.5 }}>
          Passez en revue chaque compte non réciproque. Cochez ceux que vous avez vérifiés.
        </p>
      </div>

      {/* Progress bar */}
      <div style={{
        background: C.surface, borderRadius: 12, border: `1px solid ${C.border}`,
        padding: "16px 18px", marginBottom: 16,
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
          <div style={{ fontSize: 12, color: C.textMuted }}>
            <span style={{ color: C.success, fontWeight: 700 }}>{checkedCount}</span> vérifiés · <span style={{ color: C.accent, fontWeight: 700 }}>{pendingCount}</span> restants
          </div>
          <div style={{ fontSize: 13, fontWeight: 800, color: C.text, fontFamily: fontMono }}>{pct}%</div>
        </div>
        <div style={{ height: 8, borderRadius: 4, background: "rgba(255,248,230,0.06)", overflow: "hidden" }}>
          <div style={{
            height: "100%", borderRadius: 4,
            background: pct === 100 ? C.success : `linear-gradient(90deg, ${C.accent}, ${C.success})`,
            width: `${pct}%`, transition: "width 0.4s cubic-bezier(.23,1,.32,1)",
          }} />
        </div>
      </div>

      {/* Filter tabs + actions */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12, flexWrap: "wrap", gap: 8 }}>
        <div style={{ display: "flex", gap: 4 }}>
          {[
            { id: "all", label: `Tous (${users.length})` },
            { id: "pending", label: `À vérifier (${pendingCount})` },
            { id: "done", label: `Vérifiés (${checkedCount})` },
          ].map((f) => (
            <button key={f.id} onClick={() => { setFilter(f.id); setShowCount(60); }} style={{
              padding: "5px 12px", fontSize: 11, fontWeight: 650,
              color: filter === f.id ? C.text : C.textDim,
              background: filter === f.id ? "rgba(255,248,230,0.06)" : "transparent",
              border: `1px solid ${filter === f.id ? C.borderHover : "transparent"}`,
              borderRadius: 7, cursor: "pointer", fontFamily: font, transition: "all 0.15s",
            }}>{f.label}</button>
          ))}
        </div>
        <div style={{ display: "flex", gap: 6 }}>
          <button onClick={markAll} style={{
            padding: "4px 10px", fontSize: 10, fontWeight: 650,
            color: C.success, background: C.successSoft, border: `1px solid ${C.success}22`,
            borderRadius: 6, cursor: "pointer", fontFamily: font,
          }}>Tout cocher</button>
          <button onClick={clearAll} style={{
            padding: "4px 10px", fontSize: 10, fontWeight: 650,
            color: C.textDim, background: "rgba(255,248,230,0.03)", border: `1px solid ${C.border}`,
            borderRadius: 6, cursor: "pointer", fontFamily: font,
          }}>Tout décocher</button>
        </div>
      </div>

      <SearchInput value={search} onChange={(v) => { setSearch(v); setShowCount(60); }} count={filtered.length} total={users.length} />

      {/* List */}
      {visible.length === 0 ? (
        <div style={{
          textAlign: "center", padding: "52px 20px", color: C.textDim,
          fontSize: 13, fontStyle: "italic",
        }}>{pct === 100 ? "Tout est vérifié ✨" : "Aucun résultat"}</div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 3, maxHeight: "58vh", overflowY: "auto" }}>
          {visible.map((u, i) => {
            const isChecked = !!checked[u.username.toLowerCase()];
            return (
              <div key={u.username + i}
                onClick={() => toggle(u.username)}
                style={{
                  display: "flex", alignItems: "center", gap: 12,
                  padding: "10px 14px", borderRadius: 11, cursor: "pointer",
                  background: isChecked ? "rgba(92,201,142,0.04)" : "transparent",
                  border: `1px solid ${isChecked ? C.success + "22" : "transparent"}`,
                  opacity: isChecked ? 0.55 : 1,
                  transition: "all 0.2s",
                }}
              >
                {/* Checkbox */}
                <div style={{
                  width: 22, height: 22, borderRadius: 6, flexShrink: 0,
                  border: `2px solid ${isChecked ? C.success : C.border}`,
                  background: isChecked ? C.success : "transparent",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  transition: "all 0.15s",
                }}>
                  {isChecked && (
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                      <path d="M2 6L5 9L10 3" stroke="#111110" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  )}
                </div>

                <Avatar username={u.username} size={32} />

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{
                    fontSize: 13.5, fontWeight: 650, color: C.text,
                    overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                    textDecoration: isChecked ? "line-through" : "none",
                    textDecorationColor: C.success + "66",
                  }}>@{u.username}</div>
                </div>

                {/* Profile link — stop propagation so click doesn't toggle checkbox */}
                {u.href && (
                  <a href={u.href} target="_blank" rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    style={{
                      fontSize: 10.5, color: C.accent, textDecoration: "none",
                      padding: "4px 10px", borderRadius: 6,
                      border: `1px solid ${C.accent}33`, fontWeight: 650,
                      transition: "all 0.15s",
                    }}
                    onMouseEnter={(e) => { e.target.style.background = C.accentSoft; }}
                    onMouseLeave={(e) => { e.target.style.background = "transparent"; }}
                  >↗ Voir le profil</a>
                )}
              </div>
            );
          })}
          {filtered.length > showCount && (
            <button onClick={() => setShowCount((c) => c + 60)} style={{
              margin: "12px auto", padding: "8px 20px", borderRadius: 8,
              background: C.accentSoft, border: `1px solid ${C.accent}22`,
              color: C.accent, fontSize: 12, fontWeight: 650, cursor: "pointer",
              fontFamily: font,
            }}>Charger {Math.min(60, filtered.length - showCount)} de plus…</button>
          )}
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════
//  MAIN APP
// ═══════════════════════════════════════════

const SECTIONS = [
  { id: "import", label: "Importer", icon: "◎" },
  { id: "dashboard", label: "Dashboard", icon: "◫" },
  { id: "ghosts", label: "Non réciproques", icon: "◌" },
  { id: "triage", label: "Triage", icon: "☑" },
  { id: "fans", label: "Fans", icon: "♡" },
  { id: "lost", label: "Désabonnés", icon: "↯" },
  { id: "phantoms", label: "Fantômes", icon: "⊘" },
];

export default function App() {
  const [followers, setFollowers] = useState(null);
  const [following, setFollowing] = useState(null);
  const [oldFollowers, setOldFollowers] = useState(null);
  const [section, setSection] = useState("import");
  const [rawInfo, setRawInfo] = useState({ followers: null, following: null });
  const [checked, setChecked] = useState({});

  const handleLoadFollowers = useCallback((raw) => {
    setFollowers(parseIG(raw));
    setRawInfo((p) => ({ ...p, followers: describeJSON(raw) }));
  }, []);
  const handleLoadFollowing = useCallback((raw) => {
    setFollowing(parseIG(raw));
    setRawInfo((p) => ({ ...p, following: describeJSON(raw) }));
  }, []);

  const data = useMemo(() => {
    if (!followers || !following) return null;
    const fSet = new Set(followers.map((f) => f.username.toLowerCase()));
    const gSet = new Set(following.map((f) => f.username.toLowerCase()));

    const notBack = following.filter((f) => !fSet.has(f.username.toLowerCase()));
    const fans = followers.filter((f) => !gSet.has(f.username.toLowerCase()));
    const mutual = followers.filter((f) => gSet.has(f.username.toLowerCase()));

    let lost = [];
    if (oldFollowers) {
      const cur = new Set(followers.map((f) => f.username.toLowerCase()));
      lost = oldFollowers.filter((f) => !cur.has(f.username.toLowerCase()));
    }

    const mSorted = [...mutual].filter((m) => m.ts > 0).sort((a, b) => a.ts - b.ts);
    const phantoms = mSorted.slice(0, Math.ceil(mSorted.length * 0.15));

    return { notBack, fans, mutual, lost, phantoms };
  }, [followers, following, oldFollowers]);

  const ready = !!data;
  const visibleSections = SECTIONS.filter((s) => {
    if (s.id === "import") return true;
    if (s.id === "lost") return !!oldFollowers && ready;
    return ready;
  });

  useEffect(() => {
    if (ready && section === "import") setSection("dashboard");
  }, [ready]);

  return (
    <div style={{ minHeight: "100vh", background: C.bg, color: C.text, fontFamily: font }}>
      <link href="https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />

      {/* HEADER */}
      <header style={{
        padding: "28px 24px 20px",
        borderBottom: `1px solid ${C.border}`,
        background: `linear-gradient(180deg, ${C.accent}08 0%, transparent 100%)`,
      }}>
        <div style={{ maxWidth: 860, margin: "0 auto", display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{
            width: 40, height: 40, borderRadius: 11,
            background: `linear-gradient(135deg, #e8a838, #e85454, #b07ce8)`,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 18, boxShadow: "0 4px 20px rgba(232,168,56,0.2)",
          }}>📸</div>
          <div>
            <h1 style={{
              fontSize: 20, fontWeight: 850, margin: 0, letterSpacing: -0.6,
              background: `linear-gradient(90deg, ${C.text}, ${C.accent})`,
              WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
            }}>InstaScope</h1>
            <div style={{
              fontSize: 9.5, color: C.textDim, letterSpacing: 2.5,
              textTransform: "uppercase", fontWeight: 600, marginTop: 1,
            }}>Analyseur d'abonnés</div>
          </div>
        </div>
      </header>

      {/* NAV */}
      <nav style={{
        borderBottom: `1px solid ${C.border}`, padding: "0 24px",
        overflowX: "auto", background: C.bg,
        position: "sticky", top: 0, zIndex: 10,
      }}>
        <div style={{ maxWidth: 860, margin: "0 auto", display: "flex", gap: 2 }}>
          {visibleSections.map((s) => (
            <button key={s.id} onClick={() => setSection(s.id)} style={{
              padding: "11px 15px", fontSize: 11.5, fontWeight: 650,
              color: section === s.id ? C.text : C.textDim,
              background: section === s.id ? "rgba(255,248,230,0.04)" : "none",
              border: "none",
              borderBottom: section === s.id ? `2px solid ${C.accent}` : "2px solid transparent",
              cursor: "pointer", transition: "all 0.2s", whiteSpace: "nowrap",
              fontFamily: font, borderRadius: "8px 8px 0 0", letterSpacing: 0.3,
            }}>
              <span style={{ marginRight: 5, opacity: 0.6 }}>{s.icon}</span>{s.label}
            </button>
          ))}
        </div>
      </nav>

      {/* CONTENT */}
      <main style={{ maxWidth: 860, margin: "0 auto", padding: "28px 24px 60px" }}>

        {section === "import" && (
          <div>
            <div style={{ marginBottom: 24 }}>
              <h2 style={{ fontSize: 19, fontWeight: 850, margin: "0 0 8px", letterSpacing: -0.3 }}>
                Importer vos données Instagram
              </h2>
              <p style={{ fontSize: 12.5, color: C.textMuted, margin: 0, lineHeight: 1.7 }}>
                Téléchargez votre export Instagram au format JSON, puis importez les fichiers ci-dessous.
              </p>
            </div>
            <div style={{ display: "grid", gap: 10, gridTemplateColumns: "1fr 1fr", marginBottom: 16 }}>
              <DropZone label="Abonnés (followers)" hint="followers_1.json" onLoad={handleLoadFollowers} loaded={!!followers} count={followers?.length} accentColor={C.success} />
              <DropZone label="Abonnements (following)" hint="following.json" onLoad={handleLoadFollowing} loaded={!!following} count={following?.length} accentColor={C.blue} />
            </div>
            <DropZone label="Anciens abonnés — optionnel" hint="Pour détecter les désabonnements, importez un export précédent" onLoad={(t) => setOldFollowers(parseIG(t))} loaded={!!oldFollowers} count={oldFollowers?.length} accentColor={C.purple} />

            {/* Data preview to verify parsing */}
            {(followers || following) && (
              <div style={{
                marginTop: 16, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10,
              }}>
                {followers && (
                  <div style={{
                    padding: "14px 16px", borderRadius: 11,
                    background: C.surface, border: `1px solid ${C.border}`,
                  }}>
                    <div style={{ fontSize: 10.5, fontWeight: 700, color: C.success, textTransform: "uppercase", letterSpacing: 1, marginBottom: 4 }}>
                      ✓ Abonnés — {followers.length} comptes
                    </div>
                    {rawInfo.followers && (
                      <div style={{ fontSize: 9.5, color: C.textDim, fontFamily: fontMono, marginBottom: 6 }}>
                        Structure: {rawInfo.followers}
                      </div>
                    )}
                    <div style={{ fontSize: 11, color: C.textMuted, fontFamily: fontMono, lineHeight: 1.8 }}>
                      {followers.slice(0, 5).map((u) => `@${u.username}`).join(", ")}
                      {followers.length > 5 && ` …+${followers.length - 5}`}
                    </div>
                  </div>
                )}
                {following && (
                  <div style={{
                    padding: "14px 16px", borderRadius: 11,
                    background: C.surface, border: `1px solid ${C.border}`,
                  }}>
                    <div style={{ fontSize: 10.5, fontWeight: 700, color: C.blue, textTransform: "uppercase", letterSpacing: 1, marginBottom: 4 }}>
                      ✓ Abonnements — {following.length} comptes
                    </div>
                    {rawInfo.following && (
                      <div style={{ fontSize: 9.5, color: C.textDim, fontFamily: fontMono, marginBottom: 6 }}>
                        Structure: {rawInfo.following}
                      </div>
                    )}
                    <div style={{ fontSize: 11, color: C.textMuted, fontFamily: fontMono, lineHeight: 1.8 }}>
                      {following.slice(0, 5).map((u) => `@${u.username}`).join(", ")}
                      {following.length > 5 && ` …+${following.length - 5}`}
                    </div>
                  </div>
                )}
                {followers && following && following.length === 0 && (
                  <div style={{
                    gridColumn: "1 / -1", padding: "12px 16px", borderRadius: 11,
                    background: C.dangerSoft, border: `1px solid ${C.danger}22`,
                    fontSize: 12, color: C.danger,
                  }}>
                    ⚠ Le fichier abonnements n'a retourné aucun compte. Le format du fichier n'est peut-être pas reconnu. Envoyez-moi le fichier pour que j'analyse sa structure.
                  </div>
                )}
              </div>
            )}

            {ready && (
              <div style={{
                marginTop: 20, padding: "14px 18px", borderRadius: 12,
                background: C.successSoft, border: `1px solid ${C.success}22`,
                display: "flex", alignItems: "center", gap: 10,
              }}>
                <span style={{ fontSize: 18 }}>✓</span>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: C.success }}>Analyse prête</div>
                  <div style={{ fontSize: 11, color: C.textMuted }}>Utilisez les onglets pour explorer</div>
                </div>
              </div>
            )}

            <div style={{
              marginTop: 24, padding: "18px 20px", borderRadius: 13,
              background: C.surface, border: `1px solid ${C.border}`,
            }}>
              <h3 style={{ fontSize: 13, fontWeight: 750, margin: "0 0 12px", color: C.textMuted }}>
                ◎ Comment exporter vos données
              </h3>
              <div style={{ fontSize: 11.5, color: C.textDim, lineHeight: 2.2 }}>
                {["Instagram → Paramètres → Centre de comptes → Vos informations",
                  "Télécharger vos informations → Format JSON",
                  "Décompresser l'archive → dossier followers_and_following/",
                  "Importer followers_1.json et following.json"
                ].map((step, i) => (
                  <p key={i} style={{ margin: 0 }}>
                    <span style={{ color: C.accent, fontWeight: 700, marginRight: 8, fontFamily: fontMono, fontSize: 10 }}>{i + 1}.</span>
                    {step}
                  </p>
                ))}
              </div>
            </div>
          </div>
        )}

        {section === "dashboard" && data && (
          <div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginBottom: 28 }}>
              <StatCard icon="👥" value={followers.length} label="Abonnés" accent={C.accent} delay={0} />
              <StatCard icon="➜" value={following.length} label="Abonnements" accent={C.blue} delay={80} />
              <StatCard icon="⇄" value={data.mutual.length} label="Mutuels" accent={C.success} delay={160} />
              <StatCard icon="◌" value={data.notBack.length} label="Non récipr." accent={C.danger} delay={240} />
              {oldFollowers && <StatCard icon="↯" value={data.lost.length} label="Désabonnés" accent={C.purple} delay={320} />}
            </div>

            <div style={{
              background: C.surface, borderRadius: 14, border: `1px solid ${C.border}`, padding: "20px 22px",
            }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: C.textMuted, marginBottom: 12, letterSpacing: 0.8, textTransform: "uppercase" }}>
                Répartition de vos abonnements
              </div>
              <PercentBar segments={[
                { pct: Math.round(data.mutual.length / Math.max(following.length, 1) * 100), color: C.success },
                { pct: Math.round(data.notBack.length / Math.max(following.length, 1) * 100), color: C.danger },
              ]} />
              <div style={{ display: "flex", gap: 20, marginTop: 14, flexWrap: "wrap" }}>
                <LegendItem color={C.success} label="Mutuels" value={`${Math.round(data.mutual.length / Math.max(following.length, 1) * 100)}%`} />
                <LegendItem color={C.danger} label="Non réciproques" value={`${Math.round(data.notBack.length / Math.max(following.length, 1) * 100)}%`} />
                <LegendItem color={C.accent} label="Ratio F/A" value={(followers.length / Math.max(following.length, 1)).toFixed(2)} />
                <LegendItem color={C.purple} label="Fans exclusifs" value={data.fans.length} />
              </div>
            </div>

            <div style={{ marginTop: 16, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              <InsightCard
                emoji="🎯" title="Taux de réciprocité"
                value={`${Math.round(data.mutual.length / Math.max(following.length, 1) * 100)}%`}
                desc="de vos abonnements vous suivent en retour" color={C.success}
              />
              <InsightCard
                emoji="📈" title="Popularité nette"
                value={followers.length >= following.length ? "+" : ""}
                suffix={`${Math.abs(followers.length - following.length)}`}
                desc={followers.length >= following.length ? "plus d'abonnés que d'abonnements" : "plus d'abonnements que d'abonnés"}
                color={followers.length >= following.length ? C.success : C.danger}
              />
            </div>
          </div>
        )}

        {section === "ghosts" && data && (
          <UserList
            users={data.notBack} title="Non réciproques" icon="◌"
            subtitle="Vous les suivez, mais ils ne vous suivent pas en retour"
            badge="pas de follow back" badgeColor={C.danger} badgeBg={C.dangerSoft}
            emptyMsg="Tous vos abonnements sont réciproques ✨"
          />
        )}

        {section === "triage" && data && (
          <TriagePanel users={data.notBack} checked={checked} setChecked={setChecked} />
        )}

        {section === "fans" && data && (
          <UserList
            users={data.fans} title="Vos fans" icon="♡"
            subtitle="Ils vous suivent mais vous ne les suivez pas"
            badge="fan" badgeColor={C.purple} badgeBg={C.purpleSoft}
            emptyMsg="Vous suivez déjà tous vos abonnés"
          />
        )}

        {section === "lost" && data && (
          <UserList
            users={data.lost} title="Désabonnés" icon="↯"
            subtitle="Comptes présents dans votre ancien export mais absents du nouveau"
            badge="perdu" badgeColor={C.accent} badgeBg={C.accentSoft}
            emptyMsg="Aucun désabonnement détecté"
          />
        )}

        {section === "phantoms" && data && (
          <div>
            <UserList
              users={data.phantoms} title="Fantômes" icon="⊘"
              subtitle="Abonnés mutuels les plus anciens — potentiellement inactifs (estimation par ancienneté)"
              badge="inactif ?" badgeColor={C.textDim} badgeBg="rgba(255,248,230,0.04)"
              emptyMsg="Pas assez de données temporelles"
            />
            <div style={{
              marginTop: 16, padding: "14px 18px", borderRadius: 12,
              background: C.accentSoft, border: `1px solid ${C.accent}22`,
              fontSize: 11.5, color: C.textMuted, lineHeight: 1.7,
            }}>
              <strong style={{ color: C.accent }}>Note :</strong> L'export Instagram ne contient pas de données d'engagement.
              Cette liste estime les « fantômes » par ancienneté du follow mutuel.
              Pour une analyse précise, il faudrait l'API Instagram Business.
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
