"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);

    try {
      const supabase = createClient();
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password
      });

      if (signInError) {
        setError("Email atau kata sandi belum cocok. Periksa kembali data login.");
        return;
      }

      router.replace("/dashboard");
      router.refresh();
    } catch {
      setError("Layanan login belum dikonfigurasi. Coba lagi setelah Supabase disiapkan.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-shell">
      <Link href="/" className="auth-back">← Kembali ke EVERSION</Link>
      <section className="auth-panel">
        <p className="eyebrow auth-eyebrow">EVERSION / MEMBER SPACE</p>
        <h1>Welcome<br /><em>back.</em></h1>
        <p className="auth-intro">Masuk ke ruang bersama angkatan.</p>
        <form onSubmit={handleSubmit} className="auth-form">
          <label htmlFor="email">Email anggota</label>
          <input id="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          <label htmlFor="password">Kata sandi</label>
          <input id="password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
          {error && <p className="auth-error" role="alert">{error}</p>}
          <button type="submit" disabled={busy}>{busy ? "Memeriksa..." : "Masuk ke akun ↗"}</button>
        </form>
        <p className="auth-foot">Akses anggota EVERSION · Intus Solidi, Foris Invicti</p>
      </section>
    </main>
  );
}