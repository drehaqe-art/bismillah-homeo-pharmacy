import { useQuery } from "@tanstack/react-query";
import { data } from "@/lib/data-adapter";
import defaultLogo from "@/assets/app-logo-v2.png";

export const BRANDING_QUERY_KEY = ["app-branding"] as const;

const CACHE_KEY = "app-branding-logo-v1";
const LOGIN_CACHE_KEY = "app-branding-login-logo-v1";

interface BrandingRow {
  id?: number | string;
  logo_data_url?: string | null;
  login_logo_data_url?: string | null;
}

function writeCache(key: string, v: string | null) {
  if (typeof window === "undefined") return;
  try {
    if (v) sessionStorage.setItem(key, v);
    else sessionStorage.removeItem(key);
  } catch { /* noop */ }
}

function useBrandingRow() {
  return useQuery({
    queryKey: BRANDING_QUERY_KEY,
    queryFn: async () => {
      const r = await data.get<BrandingRow>("app_branding", "1").catch(() => null);
      writeCache(CACHE_KEY, r?.logo_data_url ?? null);
      writeCache(LOGIN_CACHE_KEY, r?.login_logo_data_url ?? null);
      return {
        logo: r?.logo_data_url ?? null,
        loginLogo: r?.login_logo_data_url ?? null,
      };
    },
    placeholderData: { logo: null, loginLogo: null },
    staleTime: Infinity,
    gcTime: Infinity,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    refetchOnReconnect: false,
  });
}

export function useAppLogo() {
  const { data: row } = useBrandingRow();
  return row?.logo || defaultLogo;
}

export function useLoginLogo() {
  const { data: row } = useBrandingRow();
  return row?.loginLogo || row?.logo || defaultLogo;
}
