import { useEffect, useRef } from "react";
import confetti from "canvas-confetti";
import { Sparkles, Ticket, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { GoldStar } from "./gold-star";
import { cn } from "@/lib/utils";

export type CelebrationKind =
  | { kind: "points"; amount: number }
  | { kind: "redeem"; rewardLabel?: string; couponCode?: string };

interface Props {
  open: boolean;
  data: CelebrationKind | null;
  onClose: () => void;
  onOpenSupport?: () => void;
}

function fireConfetti() {
  const end = Date.now() + 1200;
  const colors = ["#fbbf24", "#f59e0b", "#fde68a", "#ffffff", "#facc15"];
  (function frame() {
    confetti({
      particleCount: 4,
      angle: 60,
      spread: 70,
      origin: { x: 0, y: 0.7 },
      colors,
    });
    confetti({
      particleCount: 4,
      angle: 120,
      spread: 70,
      origin: { x: 1, y: 0.7 },
      colors,
    });
    if (Date.now() < end) requestAnimationFrame(frame);
  })();
  confetti({
    particleCount: 120,
    spread: 100,
    startVelocity: 45,
    origin: { y: 0.5 },
    colors,
  });
}

export function CelebrationModal({ open, data, onClose, onOpenSupport }: Props) {
  const fired = useRef(false);
  useEffect(() => {
    if (open && !fired.current) {
      fired.current = true;
      fireConfetti();
    }
    if (!open) fired.current = false;
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open || !data) return null;

  const isPoints = data.kind === "points";

  return (
    <div
      className="fixed inset-0 z-[100] grid place-items-center bg-background/70 px-4 backdrop-blur-md animate-fade-in"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={cn(
          "relative w-full max-w-md overflow-hidden rounded-2xl border bg-card/95 p-7 text-center shadow-2xl animate-scale-in",
          isPoints ? "border-amber-400/50" : "border-emerald-500/40",
        )}
      >
        <button
          onClick={onClose}
          aria-label="Fechar"
          className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <X className="h-4 w-4" />
        </button>

        <div
          className={cn(
            "pointer-events-none absolute inset-0 -z-10 opacity-60",
            isPoints
              ? "bg-[radial-gradient(circle_at_center,theme(colors.amber.400/30),transparent_60%)]"
              : "bg-[radial-gradient(circle_at_center,theme(colors.emerald.500/25),transparent_60%)]",
          )}
        />

        <div className="mx-auto mb-4 grid h-20 w-20 place-items-center">
          {isPoints ? (
            <GoldStar className="h-20 w-20 drop-shadow-[0_0_20px_rgba(251,191,36,0.6)]" />
          ) : (
            <div className="grid h-20 w-20 place-items-center rounded-full bg-emerald-500/15 ring-2 ring-emerald-500/40">
              <Ticket className="h-10 w-10 text-emerald-400" />
            </div>
          )}
        </div>

        {isPoints ? (
          <>
            <h2 className="text-xl font-bold text-foreground sm:text-2xl">
              Parabéns! 🎉
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">Você acabou de ganhar</p>
            <p className="mt-1 text-4xl font-extrabold text-amber-400">
              +{data.amount}{" "}
              <span className="text-base font-semibold text-amber-300/80">
                pontos de fidelidade
              </span>
            </p>
            <Button className="mt-6 w-full" onClick={onClose}>
              <Sparkles className="mr-2 h-4 w-4" /> Continuar
            </Button>
          </>
        ) : (
          <>
            <h2 className="text-xl font-bold text-foreground sm:text-2xl">
              Resgate realizado! 🎟️
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Seu cupom foi gerado com sucesso. Agora, basta entrar em contato com o nosso
              suporte para ativar o seu benefício.
            </p>
            {data.couponCode && (
              <div className="mx-auto mt-4 inline-block rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-4 py-2 font-mono text-base font-bold tracking-wider text-emerald-300">
                {data.couponCode}
              </div>
            )}
            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row">
              <Button variant="outline" className="flex-1" onClick={onClose}>
                Fechar
              </Button>
              <Button
                className="flex-1 bg-emerald-500 text-white hover:bg-emerald-600"
                onClick={() => {
                  onOpenSupport?.();
                  onClose();
                }}
              >
                Falar com o suporte
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}