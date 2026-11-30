"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LockKeyhole } from "lucide-react";
import { detectedLocale, languageNames, t, type Locale } from "@/lib/i18n";

export default function ResetPassword() {
  const [password, setPassword] = useState(""),
    [confirm, setConfirm] = useState(""),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [locale, setLocale] = useState<Locale>("vi");
  const router = useRouter();
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      try {
        const saved = localStorage.getItem("cv-locale");
        if (saved && saved in languageNames) {
          setLocale(saved as Locale);
          return;
        }
      } catch {}
      setLocale(detectedLocale());
    });
    return () => cancelAnimationFrame(frame);
  }, []);
  const tr = (key: string) => t(locale, key);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (password !== confirm) {
      setError(tr("passwordMismatch"));
      return;
    }
    setBusy(true);
    try {
      const r = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "update-password", password }),
      });
      if (!r.ok) throw new Error();
      router.replace("/");
    } catch {
      setError(tr("passwordUpdateFailed"));
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="app-frame">
      <div className="auth-wrap">
        <label className="field" style={{ maxWidth: 210, marginLeft: "auto" }}>
          <span>{tr("language")}</span>
          <select
            aria-label={tr("language")}
            value={locale}
            onChange={(e) => {
              const next = e.target.value as Locale;
              setLocale(next);
              try {
                localStorage.setItem("cv-locale", next);
              } catch {}
            }}
          >
            {(Object.keys(languageNames) as Locale[]).map((code) => (
              <option key={code} value={code}>
                {languageNames[code]}
              </option>
            ))}
          </select>
        </label>
        <div className="auth-mark">
          <LockKeyhole size={40} />
        </div>
        <h1>{tr("newPasswordTitle")}</h1>
        <p className="subtle">{tr("newPasswordDescription")}</p>
        <form className="form-stack" onSubmit={submit}>
          <label className="field">
            <span>{tr("newPassword")}</span>
            <input
              type="password"
              minLength={8}
              maxLength={128}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="new-password"
            />
          </label>
          <label className="field">
            <span>{tr("confirmPassword")}</span>
            <input
              type="password"
              minLength={8}
              maxLength={128}
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              required
              autoComplete="new-password"
            />
          </label>
          <button className="btn-primary" disabled={busy}>
            {busy ? tr("savingPassword") : tr("savePassword")}
          </button>
        </form>
        {error && (
          <div className="notice" role="alert">
            {error}
          </div>
        )}
      </div>
    </main>
  );
}
