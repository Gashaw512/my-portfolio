import React, { useCallback, useEffect, useMemo, useState } from "react";
import collectionConfig from "../../data/collections";
import { useAuth } from "../../contexts/AuthContext";
import { apiRequest } from "../../lib/api";
import { supabase } from "../../lib/supabase";
import MarkdownRenderer from "../writing/MarkdownRenderer";

const collectionFields = collectionConfig.collectionFields;
const collectionLabels = collectionConfig.collectionLabels;
const kinds = Object.keys(collectionFields);
const emptyEntry = (kind) => ({
  id: "",
  kind,
  slug: "",
  title: "",
  payload: Object.fromEntries(collectionFields[kind].map((field) => [
    field.name,
    field.type === "list" || field.type === "urls" || field.type === "images"
      ? []
      : field.type === "checkbox" ? false : field.type === "select" ? (field.options?.[0]?.value || "") : ""
  ])),
  status: "draft",
  featured: false,
  sortOrder: 0
});

function LoginPanel() {
  const { signIn, signInWithPassword, requestPasswordReset, configured } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [mode, setMode] = useState("password");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const authError = params.get("auth_error");
    const messages = {
      expired: "That invitation or recovery link has expired. Request a new sign-in link or password reset below.",
      invalid: "That sign-in link is invalid or has already been used. Request a fresh link or sign in with your password.",
      configuration: "The sign-in link could not be completed. Check the Supabase configuration, then request a new link.",
      callback: "We could not verify that sign-in link. Check your connection and request a new link."
    };
    if (!authError) return;

    setError(messages[authError] || messages.invalid);
    params.delete("auth_error");
    const query = params.toString();
    window.history.replaceState(window.history.state, "", `${window.location.pathname}${query ? `?${query}` : ""}`);
  }, []);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    try {
      if (mode === "reset") {
        await requestPasswordReset(email.trim());
        setMessage("If an administrator account uses this address, a password-reset email has been sent.");
      } else {
        await signInWithPassword(email.trim(), password);
      }
    } catch (signInError) {
      setError(signInError.message);
    } finally {
      setBusy(false);
    }
  }

  async function sendSignInLink() {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await signIn(email.trim());
      setMessage("If this address belongs to an administrator account, a sign-in link has been sent.");
    } catch (signInError) {
      setError(signInError.message);
    } finally {
      setBusy(false);
    }
  }

  function changeMode(nextMode) {
    setMode(nextMode);
    setError("");
    setMessage("");
  }

  return (
    <section className="admin-login-card" aria-labelledby="admin-login-title">
      <span className="section-index">PRIVATE / ADMINISTRATOR ACCESS</span>
      <h1 id="admin-login-title">Portfolio<br /><em>workspace.</em></h1>
      <p>Sign in to manage portfolio content. Administrator permissions are verified securely on the server.</p>
      {!configured && (
        <p className="admin-alert" role="alert">
          Supabase browser authentication is not configured. Add REACT_APP_SUPABASE_URL and REACT_APP_SUPABASE_ANON_KEY to the Vercel project, then redeploy.
        </p>
      )}
      <form onSubmit={submit} className="admin-form">
        <label htmlFor="admin-email">Administrator email</label>
        <input
          id="admin-email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          disabled={!configured || busy}
        />
        {mode !== "reset" && (
          <>
            <label htmlFor="admin-password">Administrator password</label>
            <div className="admin-password-control">
              <input
                id="admin-password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                disabled={!configured || busy}
              />
              <button
                type="button"
                className="admin-password-toggle"
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
                onClick={() => setShowPassword((visible) => !visible)}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </>
        )}
        <button className="button-primary" type="submit" disabled={!configured || busy}>
          {busy ? "Please wait…" : mode === "reset" ? "Send password reset link" : "Sign in"}
        </button>
      </form>
      <div className="admin-login-options">
        {mode === "reset" ? (
          <button type="button" onClick={() => changeMode("password")}>Return to password sign in</button>
        ) : (
          <>
            <button type="button" disabled={!configured || busy} onClick={() => changeMode("reset")}>Forgot password?</button>
            <button type="button" disabled={!configured || busy} onClick={sendSignInLink}>Email a sign-in link</button>
          </>
        )}
      </div>
      {message && <p className="admin-success" role="status">{message}</p>}
      {error && <p className="admin-alert" role="alert">{error}</p>}
    </section>
  );
}

function PasswordRecoveryPanel({ completed, onComplete, onContinue }) {
  const { updatePassword } = useAuth();
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event) {
    event.preventDefault();
    setError("");
    if (password.length < 8) {
      setError("Choose a password with at least 8 characters.");
      return;
    }
    if (password !== confirmation) {
      setError("The password confirmation does not match.");
      return;
    }

    setBusy(true);
    try {
      await updatePassword(password);
      window.history.replaceState(window.history.state, "", window.location.pathname);
      onComplete();
    } catch (updateError) {
      setError(updateError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="admin-login-card" aria-labelledby="password-recovery-title">
      <span className="section-index">ACCOUNT / PASSWORD RECOVERY</span>
      <h1 id="password-recovery-title">Update your<br /><em>password.</em></h1>
      {completed ? (
        <>
          <p className="admin-success" role="status">Your password has been updated.</p>
          <button type="button" className="button-primary" onClick={onContinue}>Continue to workspace</button>
        </>
      ) : (
        <>
          <p>Choose a new password for your administrator account.</p>
          <form onSubmit={submit} className="admin-form">
            <label htmlFor="new-admin-password">New password</label>
            <div className="admin-password-control">
              <input
                id="new-admin-password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                minLength={8}
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                disabled={busy}
              />
              <button
                type="button"
                className="admin-password-toggle"
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
                onClick={() => setShowPassword((visible) => !visible)}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
            <label htmlFor="confirm-admin-password">Confirm new password</label>
            <input
              id="confirm-admin-password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              minLength={8}
              required
              value={confirmation}
              onChange={(event) => setConfirmation(event.target.value)}
              disabled={busy}
            />
            <button className="button-primary" type="submit" disabled={busy}>
              {busy ? "Updating…" : "Update password"}
            </button>
          </form>
          {error && <p className="admin-alert" role="alert">{error}</p>}
        </>
      )}
    </section>
  );
}

function FieldInput({ field, value, onChange, onUpload, disabled }) {
  const isList = field.type === "list" || field.type === "urls" || field.type === "images";
  const textValue = isList ? (Array.isArray(value) ? value.join("\n") : "") : value || "";
  const uploadType = field.type === "asset"
    ? "application/pdf,image/jpeg,image/png,image/webp,image/avif"
    : "image/jpeg,image/png,image/webp,image/avif";

  if (field.type === "checkbox") {
    return (
      <label className="admin-check">
        <input type="checkbox" checked={Boolean(value)} onChange={(event) => onChange(event.target.checked)} disabled={disabled} />
        <span>{field.label}</span>
      </label>
    );
  }

  if (field.type === "image" || field.type === "asset") {
    return (
      <>
        <input type="url" maxLength={2048} value={textValue} onChange={(event) => onChange(event.target.value)} disabled={disabled} />
        <label className="admin-upload">
          Upload {field.type === "asset" ? "certificate (PDF or image; max 10 MB)" : "image (max 5 MB)"}
          <input type="file" accept={uploadType} disabled={disabled} onChange={(event) => {
            const file = event.target.files && event.target.files[0];
            if (file) onUpload(file);
            event.target.value = "";
          }} />
        </label>
      </>
    );
  }

  if (field.type === "select") { return <select value={textValue} onChange={(event) => onChange(event.target.value)} disabled={disabled}>{(field.options || []).map((option) => <option value={option.value} key={option.value}>{option.label}</option>)}</select>; }

  if (field.type === "textarea" || field.type === "markdown" || isList) {
    return (
      <>
        <textarea
          rows={field.type === "markdown" ? 18 : field.type === "textarea" ? 5 : 4}
          maxLength={field.type === "markdown" ? 50000 : field.type === "textarea" ? 20000 : 2048}
          value={textValue}
          onChange={(event) => onChange(isList ? event.target.value.split(/\r?\n/).map((item) => item.trim()).filter(Boolean) : event.target.value)}
          disabled={disabled}
          required={Boolean(field.required)}
          placeholder={isList ? "One item per line" : ""}
        />
        {field.type === "images" && (
          <label className="admin-upload">
            Upload image (JPEG, PNG, WebP or AVIF; max 5 MB)
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              disabled={disabled}
              onChange={(event) => {
                const file = event.target.files && event.target.files[0];
                if (file) onUpload(file);
                event.target.value = "";
              }}
            />
          </label>
        )}
      </>
    );
  }

  return (
    <input
      type={field.type === "date" ? "date" : field.type === "url" ? "url" : "text"}
      value={textValue}
      onChange={(event) => onChange(event.target.value)}
      disabled={disabled}
      required={Boolean(field.required)}
      maxLength={field.type === "url" || field.type === "image" ? 2048 : 500}
    />
  );
}

function EntryEditor({ entry, kind, busy, onCancel, onSave, onDelete, onUpload }) {
  const [draft, setDraft] = useState(entry || emptyEntry(kind));
  const [error, setError] = useState("");

  useEffect(() => {
    setDraft(entry || emptyEntry(kind));
    setError("");
  }, [entry, kind]);

  function updateField(key, value) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  function updatePayload(name, value) {
    setDraft((current) => ({ ...current, payload: { ...current.payload, [name]: value } }));
  }

  const isDirty = JSON.stringify(draft) !== JSON.stringify(entry || emptyEntry(kind));

  function requestClose() {
    if (isDirty && !window.confirm("Discard unsaved changes to this entry?")) return;
    onCancel();
  }

  useEffect(() => {
    if (!isDirty || busy) return undefined;
    const warnBeforeExit = (event) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", warnBeforeExit);
    return () => window.removeEventListener("beforeunload", warnBeforeExit);
  }, [isDirty, busy]);

  async function submit(event) {
    event.preventDefault();
    setError("");
    try {
      await onSave(draft);
    } catch (saveError) {
      setError(saveError.message);
    }
  }

  return (
    <form className="admin-entry-form" onSubmit={submit}>
      <div className="admin-form-heading">
        <div>
          <span className="section-index">{entry ? "EDIT ENTRY" : "NEW ENTRY"}</span>
          <h2>{entry ? entry.title : `Add ${collectionLabels[kind].toLowerCase().replace(/s$/, "")}`}</h2>
        </div>
        <button className="admin-quiet-button" type="button" onClick={requestClose}>Close editor</button>
      </div>
      <div className="admin-form-grid">
        <label className="admin-field">
          <span>Title <b aria-hidden="true">*</b></span>
          <input required maxLength={180} value={draft.title} onChange={(event) => updateField("title", event.target.value)} disabled={busy} />
        </label>
        <label className="admin-field">
          <span>URL slug</span>
          <input maxLength={120} value={draft.slug} onChange={(event) => updateField("slug", event.target.value)} disabled={busy} placeholder="Generated from title if empty" />
        </label>
        <label className="admin-field">
          <span>Publication</span>
          <select value={draft.status} onChange={(event) => updateField("status", event.target.value)} disabled={busy}>
            <option value="draft">Draft — private</option>
            <option value="published">Published — public</option>
          </select>
        </label>
        <label className="admin-field">
          <span>Display order</span>
          <input type="number" min="-100000" max="100000" value={draft.sortOrder} onChange={(event) => updateField("sortOrder", Number(event.target.value))} disabled={busy} />
        </label>
        <label className="admin-check">
          <input type="checkbox" checked={Boolean(draft.featured)} onChange={(event) => updateField("featured", event.target.checked)} disabled={busy} />
          <span>Feature this entry</span>
        </label>
      </div>
      <div className="admin-form-grid admin-payload-grid">
        {collectionFields[kind].map((field) => (
          <React.Fragment key={field.name}>
            <label className={`admin-field ${field.type === "textarea" || field.type === "markdown" || ["list", "urls", "images"].includes(field.type) ? "admin-field-wide" : ""}`}>
              <span>{field.label}{field.required && <b aria-hidden="true"> *</b>}</span>
              {field.type === "markdown" && <small>Supports headings, paragraphs, lists, tables, links, images, blockquotes and fenced code. Raw HTML is not rendered.</small>}
              <FieldInput
                field={field}
                value={draft.payload[field.name]}
                disabled={busy}
                onChange={(value) => updatePayload(field.name, value)}
                onUpload={(file) => onUpload(file, field, (url) => {
                  const current = draft.payload[field.name];
                  updatePayload(field.name, field.type === "images" ? [...(Array.isArray(current) ? current : []), url] : url);
                }).catch((uploadError) => setError(uploadError.message))}
              />
            </label>
            {field.type === "markdown" && <div className="admin-markdown-preview-wrap"><span className="section-index">LIVE PREVIEW / SAFE MARKDOWN</span><div className="admin-markdown-preview"><MarkdownRenderer content={draft.payload[field.name] || ""} /></div></div>}
          </React.Fragment>
        ))}
      </div>
      {error && <p className="admin-alert" role="alert">{error}</p>}
      <div className="admin-form-actions">
        <button className="button-primary" type="submit" disabled={busy}>{busy ? "Saving…" : "Save entry"}</button>
        {entry && <button className="admin-delete-button" type="button" onClick={() => onDelete(entry)} disabled={busy}>Delete entry</button>}
        <button className="admin-quiet-button" type="button" onClick={requestClose} disabled={busy}>Cancel</button>
      </div>
    </form>
  );
}

async function hasValidFileSignature(file) {
  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  if (file.type === "application/pdf") return String.fromCharCode(...bytes.slice(0, 5)) === "%PDF-";
  if (file.type === "image/jpeg") return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (file.type === "image/png") return [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a].every((byte, index) => bytes[index] === byte);
  if (file.type === "image/webp") {
    return String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" && String.fromCharCode(...bytes.slice(8, 12)) === "WEBP";
  }
  if (file.type === "image/avif") {
    const header = String.fromCharCode(...bytes);
    return header.includes("ftypavif") || header.includes("ftypavis");
  }
  return false;
}

function Dashboard({ items, lastUpdated, onSelect }) {
  const values = [
    ["Projects", items.filter((item) => item.kind === "projects").length, "projects"],
    ["Security case studies", items.filter((item) => item.kind === "security_case_studies").length, "security_case_studies"],
    ["Featured projects", items.filter((item) => item.kind === "projects" && item.featured).length, "projects"],
    ["Experience entries", items.filter((item) => item.kind === "experience").length, "experience"],
    ["Certifications", items.filter((item) => item.kind === "certifications").length, "certifications"],
    ["Skill categories", items.filter((item) => item.kind === "skills").length, "skills"],
    ["Writing and publications", items.filter((item) => item.kind === "publications").length, "publications"]
  ];

  return (
    <section className="admin-dashboard" aria-labelledby="dashboard-title">
      <header className="admin-section-heading">
        <div><span className="section-index">CONTENT / OVERVIEW</span><h1 id="dashboard-title">Your portfolio,<br /><em>at a glance.</em></h1></div>
        <p>Published content updates are available after the short public cache refresh.</p>
      </header>
      <div className="admin-stat-grid">
        {values.map(([label, count, kind]) => (
          <button type="button" className="admin-stat" key={label} onClick={() => onSelect(kind)}>
            <strong>{count}</strong><span>{label}</span><small>Manage ↗</small>
          </button>
        ))}
      </div>
      <div className="admin-dashboard-bottom">
        <div className="admin-last-updated"><span className="section-index">LAST CONTENT UPDATE</span><strong>{lastUpdated ? new Date(lastUpdated).toLocaleString() : "No content entries yet"}</strong></div>
        <div className="admin-quick-links">
          {kinds.map((kind) => <button key={kind} type="button" onClick={() => onSelect(kind)}>{collectionLabels[kind]} <span aria-hidden="true">↗</span></button>)}
          <button type="button" onClick={() => onSelect("cv")}>CV and resume <span aria-hidden="true">↗</span></button>
        </div>
      </div>
    </section>
  );
}

function CvManager({ accessToken }) {
  const [versions, setVersions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const refresh = useCallback(async () => {
    const result = await apiRequest("/api/admin/cv", { authenticated: true });
    setVersions(result.versions || []);
  }, []);

  useEffect(() => {
    let active = true;
    apiRequest("/api/admin/cv", { authenticated: true })
      .then((result) => { if (active) setVersions(result.versions || []); })
      .catch((requestError) => { if (active) setError(requestError.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [accessToken]);

  async function uploadCv(file) {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      if (file.type !== "application/pdf" || file.size < 1 || file.size > 10 * 1024 * 1024) {
        throw new Error("Choose a PDF file no larger than 10 MB.");
      }
      const signature = await file.slice(0, 5).text();
      if (signature !== "%PDF-") throw new Error("The selected file is not a valid PDF.");
      if (!supabase) throw new Error("Supabase storage is not configured.");
      const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
      if (sessionError || !sessionData.session) throw new Error("Sign in again before uploading a CV.");
      const path = `${sessionData.session.user.id}/${window.crypto.randomUUID()}.pdf`;
      const { error: uploadError } = await supabase.storage
        .from("portfolio-cv")
        .upload(path, file, { contentType: "application/pdf", cacheControl: "0", upsert: false });
      if (uploadError) throw new Error(uploadError.message);
      await apiRequest("/api/admin/cv", {
        method: "POST",
        authenticated: true,
        body: JSON.stringify({ storagePath: path })
      });
      await refresh();
      setMessage("The new CV is published. Previous versions remain private.");
    } catch (uploadError) {
      setError(uploadError.message);
    } finally {
      setBusy(false);
    }
  }

  async function deleteVersion(version) {
    if (version.is_active || !window.confirm("Permanently delete this archived CV version?")) return;
    setBusy(true);
    setError("");
    try {
      await apiRequest("/api/admin/cv", {
        method: "DELETE",
        authenticated: true,
        body: JSON.stringify({ id: version.id })
      });
      await refresh();
    } catch (deleteError) {
      setError(deleteError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="admin-cv-manager">
      <header className="admin-form-heading">
        <div><span className="section-index">DOCUMENTS / PRIVATE STORAGE</span><h1>CV and resume</h1></div>
      </header>
      <p>Only the current version is made available through the public CV link. Previous versions stay in private storage.</p>
      <label className="admin-upload admin-cv-upload">
        {busy ? "Uploading and publishing…" : "Upload and publish a new CV (PDF, max 10 MB)"}
        <input type="file" accept="application/pdf,.pdf" disabled={busy} onChange={(event) => {
          const file = event.target.files && event.target.files[0];
          if (file) uploadCv(file);
          event.target.value = "";
        }} />
      </label>
      {error && <p className="admin-alert" role="alert">{error}</p>}
      {message && <p className="admin-success" role="status">{message}</p>}
      {loading ? <p role="status">Loading CV versions…</p> : (
        <div className="admin-cv-list">
          {versions.length === 0 && <p>No CV has been uploaded to private storage yet.</p>}
          {versions.map((version) => (
            <article className="admin-cv-row" key={version.id}>
              <div>
                <strong>{version.is_active ? "Current published CV" : "Archived version"}</strong>
                <span>{new Date(version.created_at).toLocaleString()} · {(version.file_size / 1024).toFixed(0)} KB</span>
              </div>
              {version.is_active
                ? <a href="/api/cv" target="_blank" rel="noreferrer">Preview ↗</a>
                : <button type="button" className="admin-delete-button" disabled={busy} onClick={() => deleteVersion(version)}>Delete private version</button>}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default function AdminPage() {
  const { session, ready, signOut, recoveryPending } = useAuth();
  const [verified, setVerified] = useState(false);
  const [checking, setChecking] = useState(false);
  const [verificationError, setVerificationError] = useState("");
  const [verificationAttempt, setVerificationAttempt] = useState(0);
  const [section, setSection] = useState("dashboard");
  const [items, setItems] = useState([]);
  const [kind, setKind] = useState("projects");
  const [contentSearch, setContentSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [featuredFilter, setFeaturedFilter] = useState("all");
  const [editor, setEditor] = useState(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [passwordUpdated, setPasswordUpdated] = useState(false);

  const collectionItems = useMemo(() => items.filter((item) => item.kind === kind), [items, kind]);
  const filteredItems = useMemo(() => collectionItems.filter((item) => {
    const matchesStatus = statusFilter === "all" || item.status === statusFilter;
    const matchesFeatured = featuredFilter === "all" || (featuredFilter === "featured" ? item.featured : !item.featured);
    const term = contentSearch.trim().toLowerCase();
    const matchesSearch = !term || [item.title, item.slug, item.payload?.summary, item.payload?.category, ...(item.payload?.tags || [])].filter(Boolean).join(" ").toLowerCase().includes(term);
    return matchesStatus && matchesFeatured && matchesSearch;
  }), [collectionItems, contentSearch, statusFilter, featuredFilter]);
  const lastUpdated = useMemo(() => items.reduce((latest, item) => {
    if (!item.updated_at) return latest;
    return !latest || new Date(item.updated_at) > new Date(latest) ? item.updated_at : latest;
  }, ""), [items]);

  const refreshItems = useCallback(async () => {
    const result = await apiRequest("/api/admin/content", { authenticated: true });
    setItems(result.items || []);
  }, []);

  useEffect(() => {
    if (!session) {
      setVerified(false);
      setVerificationError("");
      return;
    }
    let active = true;
    setChecking(true);
    setVerificationError("");
    setError("");
    setVerified(false);
    apiRequest("/api/admin/session", { authenticated: true })
      .then(async () => {
        if (!active) return;
        setVerified(true);
        try {
          await refreshItems();
        } catch (loadError) {
          if (active) setError(loadError.message);
        }
      })
      .catch((requestError) => {
        if (active) {
          setVerified(false);
          setVerificationError(requestError.message);
        }
      })
      .finally(() => { if (active) setChecking(false); });
    return () => { active = false; };
  }, [session, refreshItems, verificationAttempt]);

  async function saveEntry(draft) {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const { id, kind: entryKind, slug, title, payload, status, featured, sortOrder } = draft;
      const result = await apiRequest("/api/admin/content", {
        method: id ? "PATCH" : "POST",
        authenticated: true,
        body: JSON.stringify({ ...(id ? { id } : {}), kind: entryKind, slug, title, payload, status, featured, sortOrder })
      });
      await refreshItems();
      setEditor(null);
      setMessage(`${result.item.title} saved${result.item.status === "published" ? " and published" : " as a draft"}.`);
    } finally {
      setBusy(false);
    }
  }

  async function deleteEntry(entry) {
    if (!window.confirm(`Permanently delete “${entry.title}”?`)) return;
    setBusy(true);
    setError("");
    try {
      await apiRequest("/api/admin/content", {
        method: "DELETE",
        authenticated: true,
        body: JSON.stringify({ id: entry.id })
      });
      await refreshItems();
      setEditor(null);
      setMessage(`${entry.title} deleted.`);
    } catch (deleteError) {
      setError(deleteError.message);
    } finally {
      setBusy(false);
    }
  }

  async function uploadMedia(file, field, setUrl) {
    const isCertificate = field.type === "asset";
    const allowedImages = ["image/jpeg", "image/png", "image/webp", "image/avif"];
    const allowedTypes = isCertificate ? [...allowedImages, "application/pdf"] : allowedImages;
    const maxSize = isCertificate ? 10 * 1024 * 1024 : 5 * 1024 * 1024;
    if (!allowedTypes.includes(file.type) || file.size > maxSize) {
      throw new Error(isCertificate
        ? "Choose a PDF or supported image no larger than 10 MB."
        : "Choose a JPEG, PNG, WebP or AVIF image no larger than 5 MB.");
    }
    if (!await hasValidFileSignature(file)) throw new Error("The file contents do not match the selected file type.");
    if (!supabase) throw new Error("Supabase media storage is not configured.");
    const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
    if (sessionError || !sessionData.session) throw new Error("Sign in again before uploading media.");
    const extension = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/avif": "avif", "application/pdf": "pdf" }[file.type];
    const path = `${sessionData.session.user.id}/${window.crypto.randomUUID()}.${extension}`;
    const { error: uploadError } = await supabase.storage.from("portfolio-upload-staging").upload(path, file, {
      contentType: file.type,
      cacheControl: "0",
      upsert: false
    });
    if (uploadError) throw new Error(uploadError.message);
    const result = await apiRequest("/api/admin/media", {
      method: "POST",
      authenticated: true,
      body: JSON.stringify({ storagePath: path, mediaType: isCertificate ? "certificate" : "image" })
    });
    setUrl(result.url);
    return result.url;
  }

  async function handleSignOut() {
    try {
      await signOut();
      setVerified(false);
      setItems([]);
    } catch (signOutError) {
      setError(signOutError.message);
    }
  }

  if (!ready) return <main className="admin-shell"><p role="status">Checking administrator session…</p></main>;
  if (!session) return <main className="admin-shell"><LoginPanel /></main>;
  if (checking) return <main className="admin-shell"><p role="status">Verifying administrator access…</p></main>;
  if (!verified) {
    return (
      <main className="admin-shell">
        <section className="admin-login-card">
          <span className="section-index">ACCESS / RESTRICTED</span>
          <h1>Administrator<br /><em>verification required.</em></h1>
          <p>{verificationError || "This account does not have permission to manage portfolio content."}</p>
          <div className="admin-verification-actions">
            <button type="button" className="admin-quiet-button" onClick={() => setVerificationAttempt((attempt) => attempt + 1)}>Try verification again</button>
            <button type="button" className="admin-quiet-button" onClick={handleSignOut}>Sign out</button>
          </div>
        </section>
      </main>
    );
  }

  if (recoveryPending || new URLSearchParams(window.location.search).get("recovery") === "1" || passwordUpdated) {
    return (
      <main className="admin-shell">
        <PasswordRecoveryPanel
          completed={passwordUpdated}
          onComplete={() => setPasswordUpdated(true)}
          onContinue={() => setPasswordUpdated(false)}
        />
      </main>
    );
  }

  return (
    <main className="admin-shell">
      <header className="admin-topbar">
        <a className="admin-brand" href="/">GK<span>.</span> / CONTENT STUDIO</a>
        <div><span>{session.user.email}</span><button type="button" onClick={handleSignOut}>Sign out</button></div>
      </header>
      <div className="admin-workspace">
        <nav className="admin-sidebar" aria-label="Administration sections">
          <button className={section === "dashboard" ? "is-active" : ""} onClick={() => { setSection("dashboard"); setEditor(null); }}>Overview</button>
          {kinds.map((itemKind) => (
            <button key={itemKind} className={section === itemKind ? "is-active" : ""} onClick={() => {
              setSection(itemKind);
              setKind(itemKind);
              setEditor(null);
              setError("");
              setMessage("");
            }}>{collectionLabels[itemKind]}</button>
          ))}
          <button className={section === "cv" ? "is-active" : ""} onClick={() => { setSection("cv"); setEditor(null); setError(""); setMessage(""); }}>CV and resume</button>
        </nav>
        <div className="admin-main">
          {error && <p className="admin-alert" role="alert">{error}</p>}
          {message && <p className="admin-success" role="status">{message}</p>}
          {section === "dashboard" && <Dashboard items={items} lastUpdated={lastUpdated} onSelect={(next) => {
            setSection(next);
            if (next !== "cv") setKind(next);
            setEditor(null);
          }} />}
          {section === "cv" && <CvManager accessToken={session.access_token} />}
          {kinds.includes(section) && (
            <section className="admin-collection">
              <header className="admin-collection-heading">
                <div><span className="section-index">MANAGE / {kind.toUpperCase()}</span><h1>{collectionLabels[kind]}</h1><p>{collectionItems.length} total · {collectionItems.filter((item) => item.status === "published").length} published</p></div>
                <button className="button-primary" type="button" onClick={() => setEditor(emptyEntry(kind))}>Add entry <span aria-hidden="true">＋</span></button>
              </header>
              <div className="admin-content-filters">
                <label><span className="section-index">SEARCH ENTRIES</span><input type="search" value={contentSearch} onChange={(event) => setContentSearch(event.target.value)} placeholder="Search title, slug, summary or tags" /></label>
                <label><span className="section-index">PUBLICATION STATUS</span><select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}><option value="all">All entries</option><option value="draft">Drafts</option><option value="published">Published</option></select></label>
                <label><span className="section-index">FEATURED</span><select value={featuredFilter} onChange={(event) => setFeaturedFilter(event.target.value)}><option value="all">All entries</option><option value="featured">Featured only</option><option value="standard">Not featured</option></select></label>
              </div>
              {editor && (
                <EntryEditor
                  entry={editor.id ? editor : null}
                  kind={kind}
                  busy={busy}
                  onCancel={() => setEditor(null)}
                  onSave={saveEntry}
                  onDelete={deleteEntry}
                  onUpload={uploadMedia}
                />
              )}
              {filteredItems.length === 0 && !editor ? <p className="admin-empty">{collectionItems.length ? "No entries match these filters." : "No entries here yet. Add the first one when you are ready."}</p> : (
                <div className="admin-entry-list">
                  {filteredItems.map((item) => (
                    <article className="admin-entry-row" key={item.id}>
                      <div className="admin-entry-order">{String(item.sort_order + 1).padStart(2, "0")}</div>
                      <div className="admin-entry-title"><strong>{item.title}</strong><span>{item.slug}</span></div>
                      <span className={`admin-status admin-status-${item.status}`}>{item.status}</span>
                      {item.kind === "publications" && item.status === "published" && <a className="admin-quiet-button" href={`/writing/${encodeURIComponent(item.slug)}`} target="_blank" rel="noopener noreferrer">Preview ↗</a>}
                      {item.featured && <span className="admin-featured-label">Featured</span>}
                      <button type="button" className="admin-quiet-button" onClick={() => setEditor({
                        ...item,
                        sortOrder: item.sort_order,
                        payload: { ...emptyEntry(item.kind).payload, ...item.payload }
                      })}>Edit</button>
                    </article>
                  ))}
                </div>
              )}
            </section>
          )}
        </div>
      </div>
    </main>
  );
}
