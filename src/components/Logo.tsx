import logo from "@/assets/logo.png";
import { cn } from "@/lib/utils";

export function Logo({
  className,
  size = 40,
  showText = true,
  tone = "default",
}: {
  className?: string;
  size?: number;
  showText?: boolean;
  tone?: "default" | "inverse";
}) {
  return (
    <span className={cn("flex items-center gap-3", className)}>
      <img
        src={logo}
        alt="AyurSetu Ayurvedic care logo"
        width={size}
        height={size}
        style={{ width: size, height: size }}
        className={cn("object-contain", tone === "inverse" && "brightness-0 invert")}
      />
      {showText && (
        <span className="flex flex-col leading-none">
          <span
            className={cn(
              "font-display text-lg font-semibold tracking-tight",
              tone === "inverse" ? "text-primary-foreground" : "text-foreground",
            )}
          >
            AyurSetu
          </span>
          <span
            className={cn(
              "text-[0.65rem] uppercase tracking-[0.22em]",
              tone === "inverse" ? "text-primary-foreground/70" : "text-muted-foreground",
            )}
          >
            Ayurvedic Care
          </span>
        </span>
      )}
    </span>
  );
}
