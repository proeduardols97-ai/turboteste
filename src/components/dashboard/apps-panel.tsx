import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Check, Copy, Download, ExternalLink, Smartphone } from "lucide-react";
import { toast } from "sonner";

import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";

export function AppsPanel() {
  const { data, isLoading } = useQuery({
    queryKey: ["apps", "active"],
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from("apps")
        .select("id, name, logo_url, compatibility, downloader_code, ntdown_code, download_url, tutorial_url")
        .eq("is_active", true)
        .order("sort_order", { ascending: true })
        .order("name", { ascending: true });
      if (error) throw error;
      return data ?? [];
    },
  });

  if (isLoading) return <Skeleton className="h-64" />;
  if (!data || data.length === 0) {
    return (
      <Card className="border-border/60 bg-card">
        <CardContent className="py-10 text-center text-sm text-muted-foreground">
          Nenhum aplicativo cadastrado ainda.
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      {data.map((app: any) => (
        <AppCard key={app.id} app={app} />
      ))}
    </div>
  );
}

function CopyChip({ label, value }: { label: string; value: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          setCopied(true);
          toast.success(`${label} copiado`);
          setTimeout(() => setCopied(false), 1500);
        } catch {
          toast.error("Não foi possível copiar");
        }
      }}
      className="flex items-center gap-2 rounded-md border border-border bg-muted/40 px-3 py-2 text-left text-xs hover:bg-muted"
    >
      <span className="font-medium text-muted-foreground">{label}:</span>
      <span className="font-mono font-semibold tracking-wider text-foreground">{value}</span>
      {copied ? <Check className="ml-auto h-3 w-3 text-emerald-500" /> : <Copy className="ml-auto h-3 w-3 text-muted-foreground" />}
    </button>
  );
}

function AppCard({ app }: { app: any }) {
  const normalizeUrl = (url: string) => {
    const trimmed = url.trim();
    if (/^https?:\/\//i.test(trimmed)) return trimmed;
    if (/^\/\//.test(trimmed)) return `https:${trimmed}`;
    return `https://${trimmed}`;
  };
  return (
    <Card className="border-border/60 bg-card">
      <CardHeader className="flex flex-row items-center gap-3 pb-3">
        {app.logo_url ? (
          <img
            src={app.logo_url}
            alt={app.name}
            className="h-20 w-20 shrink-0 rounded-xl object-contain bg-muted/40 p-1"
          />
        ) : (
          <div className="grid h-20 w-20 shrink-0 place-items-center rounded-xl bg-primary/10">
            <Smartphone className="h-8 w-8 text-primary" />
          </div>
        )}
        <div className="min-w-0 flex-1">
          <CardTitle className="text-base font-semibold">{app.name}</CardTitle>
          {app.compatibility && (
            <Badge variant="outline" className="mt-1 text-[10px] font-normal">
              {app.compatibility}
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {(app.downloader_code || app.ntdown_code) && (
          <div className="grid gap-2">
            {app.downloader_code && <CopyChip label="Downloader" value={app.downloader_code} />}
            {app.ntdown_code && <CopyChip label="NTDown" value={app.ntdown_code} />}
          </div>
        )}
        <div className="flex flex-wrap gap-2">
          {app.download_url && (
            <Button asChild size="sm" variant="default">
              <a href={normalizeUrl(app.download_url)} target="_blank" rel="noopener noreferrer">
                <Download className="mr-1 h-4 w-4" /> Baixar
              </a>
            </Button>
          )}
          {app.tutorial_url && (
            <Button asChild size="sm" variant="outline">
              <a href={normalizeUrl(app.tutorial_url)} target="_blank" rel="noopener noreferrer">
                <ExternalLink className="mr-1 h-4 w-4" /> Tutorial
              </a>
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}