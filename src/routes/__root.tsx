import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import faviconUrl from "../assets/favicon-v2.png";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { Toaster } from "@/components/ui/sonner";
import { supabase } from "@/integrations/supabase/client";
import { SettingsApplier } from "@/components/settings-applier";
import { DebugPanel } from "@/components/debug-panel";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">৪০৪</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">পৃষ্ঠা পাওয়া যায়নি</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          আপনি যে পৃষ্ঠাটি খুঁজছেন সেটি নেই বা সরিয়ে নেওয়া হয়েছে।
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            হোমে ফিরুন
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          পৃষ্ঠাটি লোড হয়নি
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          একটি সমস্যা হয়েছে। আবার চেষ্টা করুন অথবা হোমে ফিরুন।
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => { router.invalidate(); reset(); }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            আবার চেষ্টা করুন
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            হোম
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "বিসমিল্লাহ হোমিও ফার্মেসী" },
      { name: "description", content: "বাংলা হোমিওপ্যাথিক রোগী ও প্রেসক্রিপশন ব্যবস্থাপনা সফটওয়্যার" },
      { property: "og:title", content: "বিসমিল্লাহ হোমিও ফার্মেসী" },
      { property: "og:description", content: "বাংলা হোমিওপ্যাথিক রোগী ও প্রেসক্রিপশন ব্যবস্থাপনা সফটওয়্যার" },
      { property: "og:type", content: "website" },
      { name: "twitter:title", content: "বিসমিল্লাহ হোমিও ফার্মেসী" },
      { name: "twitter:description", content: "বাংলা হোমিওপ্যাথিক রোগী ও প্রেসক্রিপশন ব্যবস্থাপনা সফটওয়্যার" },
      { property: "og:image", content: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/09818467-bf3a-4033-9054-1d19226b7233/id-preview-d9ffd8b0--ec189cd5-4564-4f44-888e-055b69e44ec8.lovable.app-1782748874610.png" },
      { name: "twitter:image", content: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/09818467-bf3a-4033-9054-1d19226b7233/id-preview-d9ffd8b0--ec189cd5-4564-4f44-888e-055b69e44ec8.lovable.app-1782748874610.png" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "icon", type: "image/png", href: faviconUrl },
      { rel: "apple-touch-icon", href: faviconUrl },
      { rel: "stylesheet", href: appCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@500;600;700&family=Noto+Sans+Bengali:wght@400;500;600;700&family=Noto+Serif+Bengali:wght@500;700&family=Hind+Siliguri:wght@400;500;600;700&family=Tiro+Bangla:ital@0;1&family=Baloo+Da+2:wght@400;500;600;700&family=Mina:wght@400;700&family=Atma:wght@400;500;600;700&family=Galada&family=Anek+Bangla:wght@400;500;600;700&display=swap",
      },
      // Individual Bangla Unicode font stylesheets from maateen/bangla-web-fonts
      ...[
        "kalpurush", "solaiman-lipi", "siyam-rupali", "nikosh", "mukti",
        "adorsho-lipi", "charu-chandan", "charu-chandan-3d", "charu-chandan-hard-stroke",
        "charukola-ultra-light", "apona-lohit", "vrinda", "bensen", "bensen-handwriting",
        "bangla", "ekushey-lohit", "lohit-bengali",
      ].map((slug) => ({
        rel: "stylesheet" as const,
        href: `https://cdn.jsdelivr.net/gh/maateen/bangla-web-fonts@main/fonts/${slug}/font.css`,
      })),
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="bn">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const router = useRouter();

  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((event) => {
      if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
      router.invalidate();
      if (event !== "SIGNED_OUT") queryClient.invalidateQueries();
    });
    return () => sub.subscription.unsubscribe();
  }, [router, queryClient]);

  return (
    <QueryClientProvider client={queryClient}>
      <SettingsApplier />
      <Outlet />
      <Toaster richColors position="top-right" />
      <DebugPanel />
    </QueryClientProvider>
  );
}
