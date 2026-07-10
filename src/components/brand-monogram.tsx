import { useLoginLogo } from "@/hooks/use-app-logo";
import { cn } from "@/lib/utils";

interface BrandMonogramProps {
  size?: "sm" | "md" | "lg";
  showText?: boolean;
  tagline?: string;
  className?: string;
}

const sizeMap = {
  sm: { ring: "h-20 w-20", logo: "h-14 w-14", title: "text-xl", tag: "text-[11px]" },
  md: { ring: "h-28 w-28", logo: "h-20 w-20", title: "text-3xl", tag: "text-sm" },
  lg: { ring: "h-36 w-36", logo: "h-24 w-24", title: "text-4xl md:text-5xl", tag: "text-base" },
};

export function BrandMonogram({
  size = "md",
  showText = true,
  tagline = "আপনার ক্লিনিকের ডিজিটাল সহকারী",
  className,
}: BrandMonogramProps) {
  const appLogo = useLoginLogo();
  const s = sizeMap[size];

  return (
    <div className={cn("flex flex-col items-center text-center", className)}>
      {/* Monogram medallion */}
      <div className="relative inline-flex items-center justify-center">
        {/* Outer soft glow */}
        <div className={cn("absolute inset-0 rounded-full blur-2xl opacity-70 bg-gradient-to-br from-primary/40 via-chart-2/40 to-chart-3/40 animate-pulse", s.ring)} />
        {/* Rotating conic ring */}
        <div
          className={cn("absolute rounded-full", s.ring)}
          style={{
            background:
              "conic-gradient(from 0deg, oklch(0.7 0.15 185), oklch(0.75 0.13 165), oklch(0.65 0.15 210), oklch(0.75 0.13 95), oklch(0.7 0.15 185))",
            animation: "brand-spin 12s linear infinite",
            padding: "2px",
            mask: "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
            WebkitMask: "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
            maskComposite: "exclude",
            WebkitMaskComposite: "xor",
          }}
        />
        {/* Ornamental dots */}
        <span className="absolute -top-1 left-1/2 -translate-x-1/2 h-1.5 w-1.5 rounded-full bg-primary shadow-[0_0_8px_oklch(0.7_0.15_185)]" />
        <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 h-1.5 w-1.5 rounded-full bg-chart-3 shadow-[0_0_8px_oklch(0.65_0.15_210)]" />
        <span className="absolute top-1/2 -left-1 -translate-y-1/2 h-1.5 w-1.5 rounded-full bg-chart-2 shadow-[0_0_8px_oklch(0.7_0.13_165)]" />
        <span className="absolute top-1/2 -right-1 -translate-y-1/2 h-1.5 w-1.5 rounded-full bg-chart-4 shadow-[0_0_8px_oklch(0.75_0.13_95)]" />

        {/* Inner medallion */}
        <div
          className={cn(
            "relative rounded-full flex items-center justify-center bg-gradient-to-br from-background via-primary-soft/40 to-accent/40 ring-1 ring-primary/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.6),0_10px_30px_-10px_oklch(0.55_0.1_185/0.6)]",
            s.ring
          )}
        >
          <img
            src={appLogo}
            alt="বিসমিল্লাহ হোমিও ফার্মেসী"
            className={cn("object-contain drop-shadow-[0_4px_10px_oklch(0.55_0.1_185/0.35)]", s.logo)}
          />
        </div>
      </div>

      {showText && (
        <div className="mt-5 space-y-1.5">
          <div className="flex items-center justify-center gap-2 text-primary/70">
            <span className="h-px w-8 bg-gradient-to-r from-transparent to-primary/50" />
            <span className="text-[10px] tracking-[0.35em] uppercase">Bismillah</span>
            <span className="h-px w-8 bg-gradient-to-l from-transparent to-primary/50" />
          </div>
          <h1
            className={cn(
              "font-bold leading-tight bg-gradient-to-r from-primary via-chart-3 to-chart-2 bg-clip-text text-transparent drop-shadow-sm",
              s.title
            )}
          >
            বিসমিল্লাহ হোমিও ফার্মেসী
          </h1>
          {tagline && (
            <p className={cn("text-muted-foreground", s.tag)}>{tagline}</p>
          )}
        </div>
      )}

      <style>{`
        @keyframes brand-spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
