import { cn } from "@/lib/utils";

/**
 * Decorative 3D-looking gold star used for loyalty points.
 * Rendered as inline SVG with a gold gradient + soft glow so it pops
 * against dark and light surfaces.
 */
export function GoldStar({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "grid shrink-0 place-items-center rounded-full bg-gradient-to-br from-amber-300/30 via-amber-400/20 to-yellow-600/10 ring-1 ring-amber-400/40",
        "shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_4px_10px_-2px_rgba(245,158,11,0.45)]",
        className,
      )}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 24 24"
        className="h-1/2 w-1/2 drop-shadow-[0_2px_3px_rgba(180,83,9,0.55)]"
      >
        <defs>
          <linearGradient id="gold-star-fill" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFF1B8" />
            <stop offset="45%" stopColor="#FBBF24" />
            <stop offset="100%" stopColor="#B45309" />
          </linearGradient>
          <linearGradient id="gold-star-stroke" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FDE68A" />
            <stop offset="100%" stopColor="#92400E" />
          </linearGradient>
        </defs>
        <path
          d="M12 2.5l2.95 5.98 6.6.96-4.78 4.66 1.13 6.57L12 17.6l-5.9 3.07 1.13-6.57L2.45 9.44l6.6-.96L12 2.5z"
          fill="url(#gold-star-fill)"
          stroke="url(#gold-star-stroke)"
          strokeWidth="0.6"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}