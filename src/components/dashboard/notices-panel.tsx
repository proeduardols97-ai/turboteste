import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Megaphone } from "lucide-react";

import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

function fmt(iso: string) {
  return new Date(iso).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" });
}

export function NoticesPanel({ compact = false }: { compact?: boolean }) {
  const { data, isLoading } = useQuery({
    queryKey: ["notices", "active"],
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from("notices")
        .select("id, title, body, published_at")
        .eq("is_active", true)
        .order("published_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });

  if (isLoading) return <Skeleton className="h-32" />;
  if (!data || data.length === 0) {
    return (
      <Card className="border-border/60 bg-card">
        <CardContent className="py-8 text-center text-sm text-muted-foreground">
          Nenhum aviso no momento.
        </CardContent>
      </Card>
    );
  }

  const items = compact ? data.slice(0, 3) : data;
  return (
    <div className="space-y-4">
      {items.map((n: any) => (
        <Card key={n.id} className="overflow-hidden border-primary/30 bg-card">
          <CardHeader className="flex flex-row items-start gap-3 pb-2">
            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary/15">
              <Megaphone className="h-4 w-4 text-primary" />
            </div>
            <div className="min-w-0 flex-1">
              <CardTitle className="break-words text-base font-semibold [overflow-wrap:anywhere]">
                {n.title}
              </CardTitle>
              <p className="text-xs text-muted-foreground">{fmt(n.published_at)}</p>
            </div>
          </CardHeader>
          <CardContent className="min-w-0">
            <NoticeBody body={n.body} />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function NoticeBody({ body }: { body: string }) {
  const [expanded, setExpanded] = useState(false);
  // Heuristic: only show "Ler mais" toggle when the content is long enough
  // to overflow ~3 lines (~280 chars) or contains more than 3 line breaks.
  const lineBreaks = (body.match(/\n/g) ?? []).length;
  const isLong = body.length > 280 || lineBreaks > 1;

  return (
    <div className="min-w-0 max-w-full">
      <p
        className={
          expanded
            ? "whitespace-pre-wrap break-words text-sm text-foreground [overflow-wrap:anywhere]"
            : "whitespace-pre-wrap break-words text-sm text-foreground line-clamp-2 [overflow-wrap:anywhere]"
        }
      >
        {body}
      </p>
      {isLong && (
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="mt-2 block text-left text-xs font-semibold text-primary hover:underline"
        >
          {expanded ? "Mostrar menos" : "Ler mais"}
        </button>
      )}
    </div>
  );
}
