import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { BookOpen, Play } from "lucide-react";

import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export function TutorialsPanel() {
  const [selected, setSelected] = useState<any>(null);
  const { data, isLoading } = useQuery({
    queryKey: ["tutorials", "active"],
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from("tutorials")
        .select("id, title, description, media_url, media_type, category")
        .eq("is_active", true)
        .order("sort_order", { ascending: true });
      if (error) throw error;
      return data ?? [];
    },
  });

  if (isLoading) return <Skeleton className="h-64" />;
  if (!data || data.length === 0) {
    return (
      <Card className="border-border/60 bg-card">
        <CardContent className="py-10 text-center text-sm text-muted-foreground">
          Nenhum tutorial cadastrado.
        </CardContent>
      </Card>
    );
  }

  const categories = Array.from(new Set((data as any[]).map((t) => t.category)));

  return (
    <>
      <Tabs defaultValue={categories[0] ?? "geral"} className="space-y-4">
        <TabsList>
          {categories.map((c) => (
            <TabsTrigger key={c} value={c} className="capitalize">{c}</TabsTrigger>
          ))}
        </TabsList>
        {categories.map((c) => (
          <TabsContent key={c} value={c} className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {(data as any[]).filter((t) => t.category === c).map((t) => (
              <button
                key={t.id}
                onClick={() => setSelected(t)}
                className="group overflow-hidden rounded-lg border border-border bg-card text-left transition-all hover:border-primary/50 hover:shadow-lg"
              >
                <div className="relative aspect-video bg-muted">
                  {t.media_type === "image" && t.media_url ? (
                    <img src={t.media_url} alt={t.title} className="h-full w-full object-cover" />
                  ) : (
                    <div className="grid h-full w-full place-items-center bg-gradient-to-br from-primary/20 to-primary/5">
                      <Play className="h-10 w-10 text-primary" />
                    </div>
                  )}
                </div>
                <div className="p-3">
                  <p className="flex items-center gap-2 text-sm font-semibold text-foreground">
                    <BookOpen className="h-3 w-3 text-primary" /> {t.title}
                  </p>
                  {t.description && (
                    <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{t.description}</p>
                  )}
                </div>
              </button>
            ))}
          </TabsContent>
        ))}
      </Tabs>

      <Dialog open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>{selected?.title}</DialogTitle>
          </DialogHeader>
          {selected?.media_type === "video" && selected.media_url ? (
            <div className="aspect-video">
              {/^https?:\/\/(www\.)?(youtube\.com|youtu\.be)/.test(selected.media_url) ? (
                <iframe
                  src={toEmbedUrl(selected.media_url)}
                  className="h-full w-full rounded-md"
                  allow="autoplay; encrypted-media; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <video src={selected.media_url} controls className="h-full w-full rounded-md bg-black" />
              )}
            </div>
          ) : selected?.media_url ? (
            <img src={selected.media_url} alt={selected.title} className="w-full rounded-md" />
          ) : null}
          {selected?.description && (
            <p className="whitespace-pre-wrap text-sm text-muted-foreground">{selected.description}</p>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

function toEmbedUrl(url: string) {
  try {
    const u = new URL(url);
    if (u.hostname.includes("youtu.be")) return `https://www.youtube.com/embed${u.pathname}`;
    if (u.searchParams.get("v")) return `https://www.youtube.com/embed/${u.searchParams.get("v")}`;
    return url;
  } catch {
    return url;
  }
}