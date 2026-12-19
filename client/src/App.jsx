import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Copy,
  Check,
  RefreshCw,
  ShieldCheck,
  History,
  Trash2,
  Eye,
  EyeOff,
  Search,
  LockKeyhole,
  Sparkles,
  KeyRound,
  SlidersHorizontal,
  AlertCircle,
} from "lucide-react";
import { decryptPassword, encryptPassword, getVaultId } from "./crypto.js";
const API = "/api/history",
  SETS = {
    uppercase: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
    lowercase: "abcdefghijklmnopqrstuvwxyz",
    numbers: "0123456789",
    symbols: "!@#$%^&*()_+-=[]{}|;:,.<>?",
  };
function rand(max) {
  const a = new Uint32Array(1),
    limit = Math.floor(0x100000000 / max) * max;
  do {
    crypto.getRandomValues(a);
  } while (a[0] >= limit);
  return a[0] % max;
}
function generate(len, opt) {
  const keys = Object.keys(SETS).filter((k) => opt[k]);
  if (!keys.length) throw Error("Select at least one character type.");
  if (len < keys.length)
    throw Error(
      `Length must be at least ${keys.length} for the selected character types.`,
    );
  const pool = keys.map((k) => SETS[k]).join(""),
    out = keys.map((k) => SETS[k][rand(SETS[k].length)]);
  while (out.length < len) out.push(pool[rand(pool.length)]);
  for (let i = out.length - 1; i > 0; i--) {
    const j = rand(i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out.join("");
}
function strength(p) {
  if (!p) return { label: "Not generated", score: 0 };
  let s = 0;
  if (p.length >= 12) s++;
  if (p.length >= 16) s++;
  if (/[a-z]/.test(p) && /[A-Z]/.test(p)) s++;
  if (/\d/.test(p)) s++;
  if (/[^a-zA-Z0-9]/.test(p)) s++;
  return {
    label: ["Very weak", "Weak", "Fair", "Good", "Strong", "Excellent"][s],
    score: s,
  };
}
const date = (d) =>
  new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(d));
export default function App() {
  const [length, setLength] = useState(16),
    [options, setOptions] = useState({
      uppercase: true,
      lowercase: true,
      numbers: true,
      symbols: true,
    });
  const [password, setPassword] = useState(""),
    [history, setHistory] = useState([]),
    [revealed, setRevealed] = useState({});
  const [search, setSearch] = useState(""),
    [copied, setCopied] = useState(false),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const vaultId = useMemo(() => getVaultId(), []),
    count = Object.values(options).filter(Boolean).length,
    meter = strength(password);
  const load = useCallback(async () => {
    try {
      const r = await fetch(`${API}?vaultId=${encodeURIComponent(vaultId)}`);
      if (!r.ok) throw Error("Could not load history. Is the server running?");
      const rows = await r.json();
      setHistory(
        await Promise.all(
          rows.map(async (x) => {
            try {
              return { ...x, plain: await decryptPassword(x) };
            } catch {
              return { ...x, plain: null };
            }
          }),
        ),
      );
    } catch (e) {
      setError(e.message);
    }
  }, [vaultId]);
  useEffect(() => {
    load();
  }, [load]);
  async function create() {
    setError("");
    try {
      const p = generate(length, options);
      setPassword(p);
      setBusy(true);
      const encrypted = await encryptPassword(p),
        r = await fetch(API, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ vaultId, ...encrypted, length, options }),
        });
      if (!r.ok) {
        const b = await r.json().catch(() => ({}));
        throw Error(b.message || "Could not save password.");
      }
      await load();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  async function copy(value) {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      setError("Clipboard access failed. Copy the password manually.");
    }
  }
  async function remove(id) {
    try {
      const r = await fetch(
        `${API}/${id}?vaultId=${encodeURIComponent(vaultId)}`,
        { method: "DELETE" },
      );
      if (!r.ok) throw Error("Could not delete entry.");
      setHistory((h) => h.filter((x) => x._id !== id));
    } catch (e) {
      setError(e.message);
    }
  }
  async function clear() {
    if (
      !history.length ||
      !confirm("Delete all password history in this browser vault?")
    )
      return;
    try {
      const r = await fetch(`${API}?vaultId=${encodeURIComponent(vaultId)}`, {
        method: "DELETE",
      });
      if (!r.ok) throw Error("Could not clear history.");
      setHistory([]);
    } catch (e) {
      setError(e.message);
    }
  }
  const shown = history.filter((x) =>
    (x.plain || "").toLowerCase().includes(search.toLowerCase()),
  );
  return (
    <main className="shell">
      <header className="topbar">
        <a className="brand" href="#">
          <span className="brandmark">
            <KeyRound size={20} />
          </span>
          keysmith<span className="dot">.</span>
        </a>
        <div className="topnote">
          <i />
          Encrypted browser vault
        </div>
      </header>
      <section className="hero">
        <div className="eyebrow">
          <Sparkles size={14} /> YOUR PERSONAL PASSWORD TOOLKIT
        </div>
        <h1>
          Stronger passwords.
          <br />
          <em>Less to remember.</em>
        </h1>
        <p>
          Generate secure, random passwords and keep a private history in your
          encrypted browser vault.
        </p>
      </section>
      {error && (
        <div className="error">
          <AlertCircle size={17} />
          <span>{error}</span>
          <button onClick={() => setError("")}>Dismiss</button>
        </div>
      )}
      <section className="workspace">
        <div className="panel generator">
          <div className="panelhead">
            <div>
              <small>PASSWORD GENERATOR</small>
              <h2>Create a password</h2>
            </div>
            <span className="panelicon">
              <SlidersHorizontal size={19} />
            </span>
          </div>
          <div className="passwordbox">
            <div className="password">
              {password || (
                <span className="placeholder">
                  Your password will appear here
                </span>
              )}
            </div>
            <button
              className="copy maincopy"
              disabled={!password}
              onClick={() => copy(password)}
              aria-label="Copy password"
            >
              {copied ? <Check size={18} /> : <Copy size={18} />}
            </button>
          </div>
          <div className="strength">
            <div className="bars">
              {[1, 2, 3, 4, 5].map((n) => (
                <i
                  key={n}
                  className={n <= meter.score ? `on level${meter.score}` : ""}
                />
              ))}
            </div>
            <span>{meter.label}</span>
          </div>
          <div className="block">
            <div className="controltitle">
              <label htmlFor="length">Password length</label>
              <b>
                {length} <small>characters</small>
              </b>
            </div>
            <input
              id="length"
              type="range"
              min="4"
              max="64"
              value={length}
              onChange={(e) => setLength(+e.target.value)}
            />
            <div className="ends">
              <span>4</span>
              <span>64</span>
            </div>
          </div>
          <div className="block">
            <div className="controltitle">
              <span>Character types</span>
              <small>{count} selected</small>
            </div>
            <div className="options">
              {[
                ["uppercase", "ABC", "Uppercase"],
                ["lowercase", "abc", "Lowercase"],
                ["numbers", "123", "Numbers"],
                ["symbols", "#$&", "Symbols"],
              ].map(([k, s, l]) => (
                <button
                  key={k}
                  className={`option ${options[k] ? "active" : ""}`}
                  onClick={() => setOptions((o) => ({ ...o, [k]: !o[k] }))}
                >
                  <strong>{s}</strong>
                  <span>{l}</span>
                  {options[k] && (
                    <i>
                      <Check size={11} />
                    </i>
                  )}
                </button>
              ))}
            </div>
          </div>
          <button
            className="generate"
            disabled={busy || !count || length < count}
            onClick={create}
          >
            <RefreshCw size={17} className={busy ? "spin" : ""} />
            {busy ? "Generating..." : "Generate password"}
          </button>
          <div className="privacy">
            <ShieldCheck size={15} /> Generated in your browser. Encrypted
            before saving.
          </div>
        </div>
        <aside className="side">
          <div className="info">
            <div className="infoicon">
              <LockKeyhole size={20} />
            </div>
            <h3>Your passwords stay private</h3>
            <p>
              Passwords are encrypted in your browser before they reach the
              database. Only this browser's vault can decrypt its history.
            </p>
            <div className="infofoot">
              <i />
              AES-GCM encryption
            </div>
          </div>
          <div className="tip">
            <small>
              <Sparkles size={14} /> QUICK TIP
            </small>
            <p>
              Use at least 16 characters and include a mix of letters, numbers,
              and symbols for a stronger password.
            </p>
          </div>
        </aside>
      </section>
      <section className="history panel">
        <div className="historyhead">
          <div>
            <small>YOUR SAVED PASSWORDS</small>
            <h2>
              <History size={21} /> Password history <b>{history.length}</b>
            </h2>
          </div>
          <button className="clear" disabled={!history.length} onClick={clear}>
            <Trash2 size={15} />
            Clear history
          </button>
        </div>
        <div className="toolbar">
          <div className="search">
            <Search size={16} />
            <input
              placeholder="Search passwords..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <span>Latest 100 entries</span>
        </div>
        <div className="list">
          {!shown.length ? (
            <div className="empty">
              <div>
                <History size={23} />
              </div>
              <strong>
                {search ? "No matching passwords" : "No passwords yet"}
              </strong>
              <p>
                {search
                  ? "Try a different search term."
                  : "Your generated passwords will show up here."}
              </p>
            </div>
          ) : (
            shown.map((x) => (
              <div className="entry" key={x._id}>
                <div className="entryleft">
                  <span className="keymini">
                    <KeyRound size={16} />
                  </span>
                  <div>
                    <strong>
                      {x.plain === null
                        ? "Unable to decrypt"
                        : revealed[x._id]
                          ? x.plain
                          : "•".repeat(Math.min(x.length, 22))}
                    </strong>
                    <small>
                      {x.length} characters <i /> {date(x.createdAt)}
                    </small>
                  </div>
                </div>
                <div className="actions">
                  <button
                    title="Reveal / hide"
                    onClick={() =>
                      setRevealed((v) => ({ ...v, [x._id]: !v[x._id] }))
                    }
                  >
                    {revealed[x._id] ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                  <button
                    title="Copy"
                    disabled={!x.plain}
                    onClick={() => copy(x.plain)}
                  >
                    <Copy size={17} />
                  </button>
                  <button
                    title="Delete"
                    className="delete"
                    onClick={() => remove(x._id)}
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
        <div className="historyfoot">
          <span>
            <ShieldCheck size={14} /> Encrypted history
          </span>
          <span>{shown.length} shown</span>
        </div>
      </section>
      <footer>
        <span>© {new Date().getFullYear()} Keysmith</span>
        <span>
          Made for better digital security <b>♥</b>
        </span>
      </footer>
    </main>
  );
}
