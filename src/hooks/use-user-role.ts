import { useQuery } from "@tanstack/react-query";
import { data } from "@/lib/data-adapter";

export type AppRole = "admin" | "pharmacist" | "accountant";

export function useUserRoles() {
  return useQuery({
    queryKey: ["user-roles"],
    queryFn: async (): Promise<AppRole[]> => {
      const roles = await data.currentUserRoles();
      return roles as AppRole[];
    },
  });
}

export function useHasRole(role: AppRole) {
  const { data: roles } = useUserRoles();
  return (roles ?? []).includes(role);
}

export function useCanAccess(allowed: AppRole[]) {
  const { data: roles } = useUserRoles();
  if (!roles) return false;
  if (roles.includes("admin")) return true;
  return allowed.some((r) => roles.includes(r));
}
