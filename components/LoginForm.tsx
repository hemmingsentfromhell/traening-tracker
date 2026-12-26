"use client";

import { useState, type FormEvent } from "react";

type Step = "password" | "setup" | "totp";

export function LoginForm() {
  const [step, setStep] = useState<Step>("password");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [code, setCode] = useState("");
  const [secret, setSecret] = useState("");
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  async function copySecret() {
    if (!secret) return;
    try {
      await navigator.clipboard.writeText(secret);
      setCopied(true);
    } catch {
      setError("Kunne ikke kopiere nøglen. Markér den og kopiér manuelt.");
    }
  }

  async function submitPassword(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ password, rememberMe }),
      });
      const body = (await response.json().catch(() => ({}))) as {
        error?: string;
        step?: Step;
        secret?: string;
        qrDataUrl?: string;
      };
      if (!response.ok) throw new Error(body.error || "Kunne ikke logge ind");
      if (body.step === "setup") {
        setSecret(body.secret ?? "");
        setQrDataUrl(body.qrDataUrl ?? "");
        setStep("setup");
      } else {
        setStep("totp");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Kunne ikke logge ind");
    } finally {
      setBusy(false);
    }
  }

  async function submitCode(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const response = await fetch("/api/auth/totp", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ code }),
      });
      const body = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) throw new Error(body.error || "Ugyldig kode");
      window.location.href = "/";
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ugyldig kode");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="app-shell login-shell">
      <header className="topbar">
        <div>
          <div className="brand">
            Trænings-
            <span>& vægttracker</span>
          </div>
          <p className="muted">Log ind med adgangskode og Authenticator</p>
        </div>
      </header>

      {step === "password" ? (
        <form className="card form-grid" onSubmit={submitPassword}>
          <h2>Log ind</h2>
          <label>
            Adgangskode
            <input
              className="field"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </label>
          <label className="remember-row">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(event) => setRememberMe(event.target.checked)}
            />
            Husk mig på denne enhed
          </label>
          {error ? <p className="error">{error}</p> : null}
          <button className="primary" type="submit" disabled={busy}>
            {busy ? "Tjekker…" : "Fortsæt"}
          </button>
        </form>
      ) : (
        <form className="card form-grid" onSubmit={submitCode}>
          <h2>{step === "setup" ? "Aktivér Authenticator" : "Authenticator-kode"}</h2>
          {step === "setup" ? (
            <>
              <p className="muted">
                Scan QR-koden i Apple Adgangskoder, Google Authenticator eller 1Password, og indtast
                derefter den 6-cifrede kode for at aktivere 2FA.
              </p>
              {qrDataUrl ? (
                <img className="qr-code" src={qrDataUrl} alt="QR-kode til Authenticator" />
              ) : (
                <p className="error">QR-koden kunne ikke vises. Brug den manuelle nøgle i stedet.</p>
              )}
              <p className="muted">Manuel Base32-nøgle</p>
              <p className="totp-secret">
                {secret.match(/.{1,4}/g)?.map((group, index) => (
                  <span key={`${index}-${group}`}>{group}</span>
                ))}
              </p>
              <button className="secondary" type="button" onClick={() => void copySecret()}>
                {copied ? "Nøgle kopieret" : "Kopiér nøgle"}
              </button>
            </>
          ) : (
            <p className="muted">Indtast den 6-cifrede kode fra din Authenticator-app.</p>
          )}
          <input
            className="field"
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9]{6}"
            maxLength={6}
            placeholder="123456"
            value={code}
            onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))}
            required
          />
          {error ? <p className="error">{error}</p> : null}
          <button className="primary" type="submit" disabled={busy || code.length !== 6}>
            {busy ? "Bekræfter…" : step === "setup" ? "Aktivér og log ind" : "Log ind"}
          </button>
        </form>
      )}
    </div>
  );
}
