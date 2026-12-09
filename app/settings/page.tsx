import { redirect } from "next/navigation";

import { ProfileForm } from "@/components/settings/profile-form";
import { createClient } from "@/lib/supabase/server";

export default async function SettingsPage() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) redirect("/auth/login?next=/settings");

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, email, display_name, updated_at")
    .eq("id", userId)
    .single();
  if (!profile) redirect("/auth/login?next=/settings");

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 py-8 sm:px-6">
      <h1 className="font-heading text-lg font-semibold tracking-tight">설정</h1>
      <ProfileForm
        id={profile.id}
        email={profile.email ?? ""}
        displayName={profile.display_name ?? ""}
        updatedAt={profile.updated_at}
      />
    </main>
  );
}
