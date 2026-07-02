import { useEffect, useRef, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  BookOpen,
  Gift,
  HelpCircle,
  Home,
  LogOut,
  Megaphone,
  Menu,
  MessageSquare,
  ShieldCheck,
  Smartphone,
} from "lucide-react";

import { supabase } from "@/integrations/supabase/client";
import { checkIsAdmin } from "@/lib/admin.functions";
import logoAsset from "@/assets/turbofilmes.png.asset.json";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { Link } from "@tanstack/react-router";
import { TicketPanel } from "./ticket-panel";
import { AppsPanel } from "./apps-panel";
import { TutorialsPanel } from "./tutorials-panel";
import { RewardsPanel } from "./rewards-panel";
import { NoticesPanel } from "./notices-panel";
import { GoldStar } from "./gold-star";
import { CelebrationModal, type CelebrationKind } from "./celebration-modal";

const navItems = [
  { id: "painel",    label: "Painel Inicial",     icon: Home,          color: "text-primary" },
  { id: "avisos",    label: "Avisos",             icon: Megaphone,     color: "text-rose-400" },
  { id: "apps",      label: "Aplicativos",        icon: Smartphone,    color: "text-sky-400" },
  { id: "tutoriais", label: "Tutoriais",          icon: BookOpen,      color: "text-violet-400" },
  { id: "resgate",   label: "Central de Resgate", icon: Gift,          color: "text-amber-400" },
  { id: "suporte",   label: "Suporte",            icon: MessageSquare, color: "text-emerald-400" },
] as const;

type NavId = (typeof navItems)[number]["id"];

export function SubscriberDashboard() {
  const [active, setActive] = useState<NavId>("painel");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [celebration, setCelebration] = useState<CelebrationKind | null>(null);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const fetchIsAdmin = useServerFn(checkIsAdmin);
  const { data: adminCheck } = useQuery({
    queryKey: ["is-admin"],
    queryFn: () => fetchIsAdmin(),
  });

  const { data: account } = useQuery({
    queryKey: ["account", "me"],
    queryFn: async () => {
      const { data: u } = await supabase.auth.getUser();
      const user = u.user;
      let full_name: string | null = null;
      if (user) {
        const { data } = await supabase
          .from("profiles")
          .select("full_name")
          .eq("id", user.id)
          .maybeSingle();
        full_name = data?.full_name ?? null;
      }
      return {
        id: user?.id ?? null,
        email: user?.email ?? null,
        full_name,
        first_name:
          (full_name ?? user?.email ?? "Assinante").trim().split(/\s+/)[0] ?? "Assinante",
      };
    },
  });

  const { data: points } = useQuery({
    queryKey: ["points", "me"],
    queryFn: async () => {
      const { data: u } = await supabase.auth.getUser();
      if (!u.user) return 0;
      const { data, error } = await (supabase as any).rpc("current_points", { _user_id: u.user.id });
      if (error) throw error;
      return (data as number) ?? 0;
    },
    refetchInterval: 20000,
  });

  // Detect external credits (admin granted points) and celebrate the delta.
  const prevPointsRef = useRef<number | null>(null);
  const suppressNextDeltaRef = useRef(false);
  useEffect(() => {
    if (typeof points !== "number") return;
    const userId = account?.id ?? null;
    // Wait until we know which user is logged in before comparing/persisting,
    // otherwise we'd seed prevPointsRef without ever checking localStorage.
    if (!userId) return;
    const storageKey = `lastSeenPoints:${userId}`;
    if (prevPointsRef.current === null) {
      prevPointsRef.current = points;
      // First load after login: compare to last seen across sessions
      if (typeof window !== "undefined") {
        const raw = window.localStorage.getItem(storageKey);
        const lastSeen = raw === null ? null : Number(raw);
        if (lastSeen !== null && Number.isFinite(lastSeen) && points > lastSeen) {
          setCelebration({ kind: "points", amount: points - lastSeen });
        }
        window.localStorage.setItem(storageKey, String(points));
      }
      return;
    }
    const delta = points - prevPointsRef.current;
    prevPointsRef.current = points;
    if (typeof window !== "undefined") {
      window.localStorage.setItem(storageKey, String(points));
    }
    if (suppressNextDeltaRef.current) {
      suppressNextDeltaRef.current = false;
      return;
    }
    if (delta > 0) setCelebration({ kind: "points", amount: delta });
  }, [points, account?.id]);

  useEffect(() => {
    function onCelebrate(e: Event) {
      const detail = (e as CustomEvent<CelebrationKind & { suppressPointsDelta?: boolean }>).detail;
      if (!detail) return;
      if (detail.kind === "redeem") suppressNextDeltaRef.current = true;
      setCelebration(detail);
    }
    window.addEventListener("celebrate", onCelebrate as EventListener);
    return () => window.removeEventListener("celebrate", onCelebrate as EventListener);
  }, []);

  async function handleSignOut() {
    setCelebration(null);
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    navigate({ to: "/Conecte-se", replace: true });
  }

  function handleNav(id: NavId) {
    setActive(id);
    setMobileOpen(false);
  }

  const SidebarContent = (
    <div className="flex h-full flex-col gap-6 p-4">
      <div className="flex items-center justify-center pt-2">
        <img src={logoAsset.url} alt="Turbo Filmes" className="h-24 w-auto" />
      </div>
      <nav className="flex flex-1 flex-col gap-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = active === item.id;
          const isResgate = item.id === "resgate";
          return (
            <button
              key={item.id}
              onClick={() => handleNav(item.id)}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                isActive
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              {isResgate ? (
                <GoldStar className="h-5 w-5" />
              ) : (
                <Icon className={cn("h-4 w-4 shrink-0", !isActive && item.color)} />
              )}
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
        {adminCheck?.isAdmin && (
          <>
            <div className="my-2 border-t border-border/60" />
            <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/70">
              Administração
            </p>
            <Link
              to="/admin"
              className="flex items-center gap-3 rounded-lg border border-primary/30 bg-primary/5 px-3 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-primary/10"
            >
              <ShieldCheck className="h-4 w-4 shrink-0" />
              <span className="truncate">Painel Admin</span>
            </Link>
            <div className="my-2 border-t border-border/60" />
          </>
        )}
        <button
          onClick={handleSignOut}
          className="mt-1 flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <LogOut className="h-4 w-4 shrink-0" />
          <span className="truncate">Sair</span>
        </button>
      </nav>
      <div className="rounded-xl border border-border bg-muted/30 p-4">
        <div className="mb-2 flex items-center gap-2">
          <HelpCircle className="h-4 w-4 text-primary" />
          <p className="text-sm font-semibold">Precisa de ajuda?</p>
        </div>
        <p className="text-xs text-muted-foreground">
          Estamos aqui para te ajudar sempre que precisar.
        </p>
        <Button
          variant="outline"
          size="sm"
          className="mt-3 w-full border-primary/40 text-primary hover:bg-primary/10 hover:text-primary"
          onClick={() => handleNav("suporte")}
        >
          Abrir Ticket
        </Button>
      </div>
    </div>
  );

  const titles: Record<NavId, string> = {
    painel: "Painel Inicial",
    apps: "Aplicativos",
    tutoriais: "Tutoriais",
    resgate: "Central de Resgate",
    suporte: "Suporte",
    avisos: "Avisos",
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="flex min-h-screen">
        {/* Desktop sidebar */}
        <aside className="hidden w-64 shrink-0 border-r border-border bg-card lg:block">
          {SidebarContent}
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          {/* Top bar */}
          <header className="flex items-center justify-between gap-3 border-b border-border bg-card/60 px-4 py-3 lg:px-8">
            <div className="flex items-center gap-2">
              <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
                <SheetTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="lg:hidden"
                    aria-label="Abrir menu"
                  >
                    <Menu className="h-5 w-5" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="w-72 p-0">
                  <SheetHeader className="sr-only">
                    <SheetTitle>Menu</SheetTitle>
                  </SheetHeader>
                  {SidebarContent}
                </SheetContent>
              </Sheet>
              <span className="text-sm font-semibold text-foreground lg:hidden">
                Central do Assinante
              </span>
            </div>
            <div className="flex items-center gap-3">
              <div className="hidden items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary sm:flex">
              <GoldStar className="h-4 w-4" /> {points ?? 0} pts
              </div>
              <div className="hidden text-right sm:block">
                <p className="text-xs text-muted-foreground">Bem-vindo</p>
                <p className="text-sm font-medium text-foreground">
                  {account?.full_name ?? account?.email ?? "Assinante"}
                </p>
              </div>
              <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
                {(account?.first_name ?? "A").slice(0, 1).toUpperCase()}
              </div>
            </div>
          </header>

          {/* Main */}
          <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 lg:px-8 lg:py-8">
            <div className="mb-6">
              {active === "painel" ? (
                <>
                  <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                    Olá, {account?.first_name ?? "Cliente"}!
                  </h1>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Bem-vindo à sua Central do Assinante.
                  </p>
                </>
              ) : (
                <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                  {titles[active]}
                </h1>
              )}
            </div>

            {active === "apps" ? (
              <AppsPanel />
            ) : active === "tutoriais" ? (
              <TutorialsPanel />
            ) : active === "resgate" ? (
              <RewardsPanel />
            ) : active === "suporte" ? (
              <TicketPanel />
            ) : active === "avisos" ? (
              <NoticesPanel />
            ) : (
              <HomePanel points={points ?? 0} onNav={handleNav} />
            )}
          </main>
        </div>
      </div>
      <CelebrationModal
        open={celebration !== null && !!account?.id}
        data={celebration}
        onClose={() => setCelebration(null)}
        onOpenSupport={() => handleNav("suporte")}
      />
    </div>
  );
}

function HomePanel({ points, onNav }: { points: number; onNav: (id: NavId) => void }) {
  const quick = [
    { id: "apps" as NavId, label: "Aplicativos", icon: Smartphone, desc: "Veja todos os apps disponíveis",
      iconColor: "text-sky-400", bg: "bg-sky-400/10" },
    { id: "tutoriais" as NavId, label: "Tutoriais", icon: BookOpen, desc: "Aprenda a usar a plataforma",
      iconColor: "text-violet-400", bg: "bg-violet-400/10" },
    { id: "resgate" as NavId, label: "Central de Resgate", icon: Gift, desc: "Troque seus pontos",
      iconColor: "text-amber-400", bg: "bg-amber-400/10" },
    { id: "suporte" as NavId, label: "Suporte", icon: MessageSquare, desc: "Fale com nossa equipe",
      iconColor: "text-emerald-400", bg: "bg-emerald-400/10" },
  ];
  return (
    <div className="space-y-6">
      <Card className="border-amber-400/40 bg-gradient-to-br from-amber-400/10 to-card">
        <CardContent className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center">
          <GoldStar className="h-14 w-14" />
          <div className="flex-1">
            <p className="text-xs uppercase tracking-wide text-muted-foreground">Seus pontos de fidelidade</p>
            <p className="text-3xl font-bold text-foreground">
              {points} <span className="text-base font-medium text-muted-foreground">pontos</span>
            </p>
          </div>
          <Button onClick={() => onNav("resgate")} className="shrink-0">
            <Gift className="mr-2 h-4 w-4" /> Resgatar
          </Button>
        </CardContent>
      </Card>

      <div>
        <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-foreground">
          <Megaphone className="h-4 w-4 text-primary" /> Últimos avisos
        </h2>
        <NoticesPanel compact />
      </div>

      <div>
        <h2 className="mb-3 text-sm font-semibold text-foreground">Acesso rápido</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {quick.map((q) => {
            const Icon = q.icon;
            return (
              <button
                key={q.id}
                onClick={() => onNav(q.id)}
                className="flex flex-col items-start gap-2 rounded-xl border border-border bg-card p-4 text-left transition-colors hover:border-primary/50 hover:bg-muted/40"
              >
                <div className={cn("grid h-10 w-10 place-items-center rounded-full", q.bg)}>
                  <Icon className={cn("h-5 w-5", q.iconColor)} />
                </div>
                <p className="text-sm font-semibold text-foreground">{q.label}</p>
                <p className="text-xs text-muted-foreground">{q.desc}</p>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
