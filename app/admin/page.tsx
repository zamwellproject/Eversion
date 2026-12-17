import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function AdminPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: isAdmin } = await supabase.rpc("is_admin");
  if (!isAdmin) redirect("/dashboard");

  const { data: members } = await supabase
    .from("profiles")
    .select("id, display_name, role, is_active, created_at")
    .order("created_at", { ascending: true });

  return (
    <main className="dashboard-shell">
      <header className="dashboard-header">
        <Link className="wordmark" href="/">E<span>/</span>V</Link>
        <span className="dashboard-label">EVERSION / ADMINISTRATION</span>
        <Link className="signout-button" href="/dashboard">Dashboard ↗</Link>
      </header>
      <section className="dashboard-content">
        <p className="eyebrow">CONTROL ROOM / 01</p>
        <h1>Member<br /><em>directory.</em></h1>
        <p className="dashboard-quote">Daftar anggota yang terdaftar di sistem EVERSION.</p>
        <div className="admin-list">
          {(members ?? []).map((member) => (
            <article className="admin-member" key={member.id}>
              <div><strong>{member.display_name}</strong><span>{member.role} · {member.is_active ? "Aktif" : "Nonaktif"}</span></div>
              <small>{new Date(member.created_at).toLocaleDateString("id-ID")}</small>
            </article>
          ))}
          {(!members || members.length === 0) && <p>Belum ada anggota yang terdaftar.</p>}
        </div>
      </section>
    </main>
  );
}