import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, Copy, Gift, Loader2, Sparkles, Ticket, Wrench, type LucideIcon } from "lucide-react";
import { toast } from "sonner";

import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { GoldStar } from "@/components/dashboard/gold-star";

const ICON_MAP: Record<string, { icon: LucideIcon; color: string }> = {
  ticket:   { icon: Ticket,   color: "text-emerald-500" },
  wrench:   { icon: Wrench,   color: "text-sky-500" },
  gift:     { icon: Gift,     color: "text-primary" },
  sparkles: { icon: Sparkles, color: "text-amber-500" },
};

const STATUS_LABEL: Record<string, string> = {
  pendente: "Pendente",
  aprovado: "Aprovado",
  usado: "Utilizado",
  cancelado: "Cancelado",
};

function fmt(iso: string) {
  return new Date(iso).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" });
}

export function RewardsPanel() {
  const qc = useQueryClient();
  const [pendingKey, setPendingKey] = useState<string | null>(null);

  const { data: balance, isLoading: loadingBal } = useQuery({
    queryKey: ["points", "me"],
    queryFn: async () => {
      const { data: u } = await supabase.auth.getUser();
      if (!u.user) return 0;
      const { data, error } = await (supabase as any).rpc("current_points", { _user_id: u.user.id });
      if (error) throw error;
      return (data as number) ?? 0;
    },
  });

  const { data: rewards, isLoading: loadingRewards } = useQuery({
    queryKey: ["rewards", "active"],
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from("rewards")
        .select("id, key, label, description, points_cost, generates_coupon, icon")
        .eq("is_active", true)
        .order("sort_order")
        .order("label");
      if (error) throw error;
      return data ?? [];
    },
  });

  const { data: redemptions, isLoading: loadingRed } = useQuery({
    queryKey: ["redemptions", "me"],
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from("redemptions")
        .select("id, reward_label, points_cost, coupon_code, status, admin_note, created_at")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });

  const redeemMut = useMutation({
    mutationFn: async (rewardKey: string) => {
      const { data, error } = await (supabase as any).rpc("redeem_reward", {
        _reward_key: rewardKey,
      });
      if (error) throw error;
      return data;
    },
    onSuccess: (data: any) => {
      const reward = rewards?.find((r: any) => r.key === pendingKey);
      const couponCode: string | undefined =
        data?.coupon_code ?? data?.couponCode ?? data?.code ?? undefined;
      window.dispatchEvent(
        new CustomEvent("celebrate", {
          detail: {
            kind: "redeem",
            rewardLabel: reward?.label,
            couponCode,
          },
        }),
      );
      qc.invalidateQueries({ queryKey: ["points", "me"] });
      qc.invalidateQueries({ queryKey: ["redemptions", "me"] });
    },
    onError: (e: any) => toast.error(e.message ?? "Erro ao resgatar"),
    onSettled: () => setPendingKey(null),
  });

  return (
    <div className="space-y-6">
      <Card className="border-amber-400/40 bg-gradient-to-br from-amber-400/10 to-card">
        <CardContent className="flex items-center gap-4 p-6">
          <GoldStar className="h-14 w-14" />
          <div className="flex-1">
            <p className="text-xs uppercase tracking-wide text-muted-foreground">Seu saldo</p>
            {loadingBal ? <Skeleton className="mt-1 h-8 w-24" /> : (
              <p className="text-3xl font-bold text-foreground">{balance} <span className="text-base font-medium text-muted-foreground">pontos</span></p>
            )}
          </div>
        </CardContent>
      </Card>

      {loadingRewards ? (
        <Skeleton className="h-40" />
      ) : !rewards || rewards.length === 0 ? (
        <Card className="border-border/60 bg-card">
          <CardContent className="py-8 text-center text-sm text-muted-foreground">
            Nenhuma recompensa disponível no momento.
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {rewards.map((r: any) => {
            const meta = ICON_MAP[r.icon] ?? ICON_MAP.gift;
            const Icon = meta.icon;
            const canAfford = (balance ?? 0) >= r.points_cost;
            return (
              <Card key={r.id} className={cn("border-border/60 bg-card", !canAfford && "opacity-60")}>
                <CardHeader className="flex flex-row items-start gap-3 pb-3">
                  <div className="grid h-10 w-10 place-items-center rounded-full bg-muted">
                    <Icon className={cn("h-5 w-5", meta.color)} />
                  </div>
                  <div className="flex-1">
                    <CardTitle className="text-base font-semibold">{r.label}</CardTitle>
                    <p className="text-xs text-muted-foreground">{r.points_cost} pontos</p>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  {r.description && (
                    <p className="text-sm text-muted-foreground">{r.description}</p>
                  )}
                  <Button
                    className="w-full"
                    disabled={!canAfford || redeemMut.isPending}
                    onClick={() => { setPendingKey(r.key); redeemMut.mutate(r.key); }}
                  >
                    {redeemMut.isPending && pendingKey === r.key && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    {canAfford ? "Resgatar" : "Saldo insuficiente"}
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <Card className="border-border/60 bg-card">
        <CardHeader className="pb-2"><CardTitle className="text-base font-semibold">Meus resgates</CardTitle></CardHeader>
        <CardContent>
          {loadingRed ? <Skeleton className="h-24" /> : !redemptions || redemptions.length === 0 ? (
            <p className="text-sm text-muted-foreground">Você ainda não resgatou nenhuma recompensa.</p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Data</TableHead>
                    <TableHead>Recompensa</TableHead>
                    <TableHead>Pontos</TableHead>
                    <TableHead>Cupom</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {redemptions.map((r: any) => (
                    <TableRow key={r.id}>
                      <TableCell className="whitespace-nowrap text-muted-foreground">{fmt(r.created_at)}</TableCell>
                      <TableCell className="font-medium">{r.reward_label}</TableCell>
                      <TableCell>-{r.points_cost}</TableCell>
                      <TableCell>{r.coupon_code ? <CouponDisplay code={r.coupon_code} status={r.status} /> : "—"}</TableCell>
                      <TableCell><Badge variant="outline">{STATUS_LABEL[r.status] ?? r.status}</Badge></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function CouponDisplay({ code, status }: { code: string; status?: string }) {
  const [copied, setCopied] = useState(false);
  const isUsed = status === "aprovado" || status === "usado";
  const tone = isUsed
    ? "border-red-500/40 bg-red-500/10 text-red-400"
    : "border-emerald-500/40 bg-emerald-500/10 text-emerald-400";
  return (
    <button
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(code);
          setCopied(true);
          toast.success("Cupom copiado");
          setTimeout(() => setCopied(false), 1500);
        } catch {}
      }}
      className={cn(
        "inline-flex items-center gap-1.5 rounded border px-2 py-1 font-mono text-xs font-semibold",
        tone,
        isUsed && "line-through opacity-90",
      )}
      title={isUsed ? "Cupom utilizado" : "Cupom disponível"}
    >
      {code}
      {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
    </button>
  );
}