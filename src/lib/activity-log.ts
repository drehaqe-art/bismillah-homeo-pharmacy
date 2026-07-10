// Activity / audit log — fire-and-forget writes to Supabase `activity_logs`.
// Silently no-ops on Electron backend (local SQLite build).
import { supabase } from "@/integrations/supabase/client";
import { isElectron } from "./clinic-bridge";

export type ActivityAction =
  | "login_success"
  | "login_failed"
  | "logout"
  | "signup"
  | "create"
  | "update"
  | "delete"
  | "backup_export"
  | "backup_restore"
  | "settings_update";

export interface LogInput {
  action: ActivityAction | string;
  entity?: string;
  entity_id?: string;
  details?: Record<string, unknown>;
  /** Set when logging while unauthenticated (e.g. failed login). */
  anonymousEmail?: string;
}

/** Fire-and-forget. Never throws — logging must not break UX. */
export function logActivity(input: LogInput): void {
  if (isElectron) return;
  void (async () => {
    try {
      const { data: u } = await supabase.auth.getUser();
      const user_id = u.user?.id ?? null;
      const user_email = u.user?.email ?? input.anonymousEmail ?? null;
      await supabase.from("activity_logs").insert({
        user_id,
        user_email,
        action: input.action,
        entity: input.entity ?? null,
        entity_id: input.entity_id ?? null,
        details: (input.details ?? null) as never,
      } as never);
    } catch {
      /* swallow — audit log failure must not surface */
    }
  })();
}
