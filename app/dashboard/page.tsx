import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("display_name, quote, role, is_active")
    .eq("id", user.id)
    .single();

  if (!profile || !profile.is_active) {
    await supabase.auth.signOut();
    redirect("/login");
  }

  return (
    <main className="dashboard-shell">
      <header className="dashboard-header">
        <Link className="wordmark" href="/">E<span>/</span>V</Link>
        <span className="dashboard-label">MEMBER SPACE / {profile.role.toUpperCase()}</span>
        <form action="/auth/signout" method="post"><button className="signout-button">Keluar ↗</button></form>
      </header>
      <section className="dashboard-content">
        <p className="eyebrow">YOUR EVERSION SPACE</p>
        <h1>Halo,<br /><em>{profile.display_name}.</em></h1>
        <p className="dashboard-quote">{profile.quote || "Intus Solidi, Foris Invicti."}</p>
        <div className="dashboard-notice">
          <span>01 / PROFILE</span>
          <p>Ruang profil anggota sedang disiapkan. Pada tahap berikutnya, kamu akan dapat mengubah foto, quote, dan informasi profil yang diizinkan.</p>
        </div>
        {profile.role === "admin" && <Link className="text-link" href="/admin">Buka panel admin ↗</Link>}
      </section>
    </main>
  );
}