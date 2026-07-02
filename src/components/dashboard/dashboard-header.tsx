import { useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { LogOut, ShieldCheck } from "lucide-react";

import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Link } from "@tanstack/react-router";
import { checkIsAdmin } from "@/lib/admin.functions";

export function DashboardHeader() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const fetchIsAdmin = useServerFn(checkIsAdmin);
  const { data: adminCheck } = useQuery({
    queryKey: ["is-admin"],
    queryFn: () => fetchIsAdmin(),
  });

  async function handleSignOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    navigate({ to: "/Conecte-se", replace: true });
  }

  return (
    <header className="border-b border-border bg-card">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-4">
        <h1 className="text-lg font-semibold text-foreground">
          Área do Assinante
        </h1>
        <div className="flex items-center gap-2">
          {adminCheck?.isAdmin && (
            <Button asChild variant="outline" size="sm">
              <Link to="/admin">
                <ShieldCheck className="mr-2 h-4 w-4" />
                Painel Admin
              </Link>
            </Button>
          )}
          <Button variant="outline" size="sm" onClick={handleSignOut}>
            <LogOut className="mr-2 h-4 w-4" />
            Sair
          </Button>
        </div>
      </div>
    </header>
  );
}