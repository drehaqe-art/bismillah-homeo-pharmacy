import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

type AppRole = "admin" | "pharmacist" | "accountant";

export type AdminUser = {
  id: string;
  email: string | null;
  display_name: string | null;
  created_at: string;
  last_sign_in_at: string | null;
  roles: AppRole[];
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function assertAdmin(context: { supabase: any; userId: string }) {
  const { data, error } = await context.supabase.rpc("has_role", {
    _user_id: context.userId,
    _role: "admin",
  });
  if (error) throw new Error("Permission check failed");
  if (!data) throw new Error("Forbidden: admin only");
}

export const listAdminUsers = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<AdminUser[]> => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: usersRes, error: uErr } = await supabaseAdmin.auth.admin.listUsers({ page: 1, perPage: 200 });
    if (uErr) throw new Error(uErr.message);
    const { data: roles, error: rErr } = await supabaseAdmin.from("user_roles").select("user_id, role");
    if (rErr) throw new Error(rErr.message);
    const byUser = new Map<string, AppRole[]>();
    for (const r of roles ?? []) {
      const arr = byUser.get(r.user_id) ?? [];
      arr.push(r.role as AppRole);
      byUser.set(r.user_id, arr);
    }
    return (usersRes.users ?? []).map((u) => ({
      id: u.id,
      email: u.email ?? null,
      display_name: (u.user_metadata?.display_name as string) ?? null,
      created_at: u.created_at,
      last_sign_in_at: u.last_sign_in_at ?? null,
      roles: byUser.get(u.id) ?? [],
    }));
  });

export const createAdminUser = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { email: string; password: string; display_name?: string; roles: AppRole[] }) => {
    if (!d.email || !d.password) throw new Error("ইমেইল ও পাসওয়ার্ড দিন");
    if (d.password.length < 6) throw new Error("পাসওয়ার্ড কমপক্ষে ৬ অক্ষর");
    return d;
  })
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: created, error } = await supabaseAdmin.auth.admin.createUser({
      email: data.email,
      password: data.password,
      email_confirm: true,
      user_metadata: data.display_name ? { display_name: data.display_name } : undefined,
    });
    if (error || !created.user) throw new Error(error?.message ?? "তৈরি করা যায়নি");
    const uid = created.user.id;
    // Roles: replace whatever auto-trigger inserted with the requested set
    await supabaseAdmin.from("user_roles").delete().eq("user_id", uid);
    if (data.roles.length) {
      const rows = data.roles.map((r) => ({ user_id: uid, role: r }));
      const { error: rErr } = await supabaseAdmin.from("user_roles").insert(rows);
      if (rErr) throw new Error(rErr.message);
    }
    return { ok: true, id: uid };
  });

export const updateAdminUser = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { id: string; email?: string; password?: string; display_name?: string; roles?: AppRole[] }) => {
    if (!d.id) throw new Error("ইউজার আইডি নেই");
    if (d.password && d.password.length < 6) throw new Error("পাসওয়ার্ড কমপক্ষে ৬ অক্ষর");
    return d;
  })
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const attrs: Record<string, unknown> = {};
    if (data.email) attrs.email = data.email;
    if (data.password) attrs.password = data.password;
    if (data.display_name !== undefined) attrs.user_metadata = { display_name: data.display_name };
    if (Object.keys(attrs).length) {
      const { error } = await supabaseAdmin.auth.admin.updateUserById(data.id, attrs);
      if (error) throw new Error(error.message);
    }
    if (data.roles) {
      await supabaseAdmin.from("user_roles").delete().eq("user_id", data.id);
      if (data.roles.length) {
        const rows = data.roles.map((r) => ({ user_id: data.id, role: r }));
        const { error } = await supabaseAdmin.from("user_roles").insert(rows);
        if (error) throw new Error(error.message);
      }
    }
    return { ok: true };
  });

export const deleteAdminUser = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { id: string }) => {
    if (!d.id) throw new Error("ইউজার আইডি নেই");
    return d;
  })
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    if (data.id === context.userId) throw new Error("নিজেকে মুছে ফেলা যাবে না");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.auth.admin.deleteUser(data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });
