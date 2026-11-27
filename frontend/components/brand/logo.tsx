import { cn } from "@/lib/utils";

/**
 * The mark: a rounded square holding a stylised flight path.
 *
 * Inline SVG rather than an image file so it inherits colour from CSS, stays
 * crisp at any size, and costs no network request. Branding lives in this one
 * component, which is also what makes renaming the product a contained change.
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      className={cn("size-7", className)}
      role="presentation"
      aria-hidden="true"
    >
      <rect width="32" height="32" rx="8" fill="#18181b" />
      <path
        d="M8 20 C12 12, 20 12, 24 20"
        stroke="#10b981"
        strokeWidth="2.5"
        strokeLinecap="round"
        fill="none"
      />
      <circle cx="16" cy="11" r="3" fill="#ffffff" />
    </svg>
  );
}

export function Logo({ className, subtitle }: { className?: string; subtitle?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark />
      <span className="flex flex-col">
        <span className="text-[16px] font-bold tracking-tight text-ink-900 leading-tight">
          GROVYN
        </span>
        {subtitle && (
          <span className="text-[10px] tracking-wider uppercase font-medium text-ink-500 leading-none">
            {subtitle}
          </span>
        )}
      </span>
    </span>
  );
}
