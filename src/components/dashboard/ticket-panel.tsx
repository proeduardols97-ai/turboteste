import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Loader2, MessageSquare, Plus } from "lucide-react";
import { toast } from "sonner";

import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

const STATUS_LABEL: Record<string, string> = {
  aberto: "Aberto",
  em_andamento: "Em andamento",
  respondido: "Respondido",
  fechado: "Fechado",
};

const STATUS_VARIANT: Record<string, string> = {
  aberto: "bg-amber-500/15 text-amber-500 border-amber-500/40",
  em_andamento: "bg-sky-500/15 text-sky-500 border-sky-500/40",
  respondido: "bg-emerald-500/15 text-emerald-500 border-emerald-500/40",
  fechado: "bg-muted text-muted-foreground border-border",
};

function fmt(iso: string) {
  return new Date(iso).toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function TicketPanel() {
  const qc = useQueryClient();
  const [selected, setSelected] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ subject: "", message: "" });

  const { data: tickets, isLoading } = useQuery({
    queryKey: ["tickets", "me"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("tickets")
        .select("id, ticket_number, subject, status, last_message_at, created_at")
        .order("last_message_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });

  const createMut = useMutation({
    mutationFn: async (payload: { subject: string; message: string }) => {
      const { data: u } = await supabase.auth.getUser();
      if (!u.user) throw new Error("Sessão expirada");
      const { data: t, error } = await supabase
        .from("tickets")
        .insert({ user_id: u.user.id, subject: payload.subject.trim() })
        .select("id")
        .single();
      if (error) throw error;
      const { error: mErr } = await supabase.from("ticket_messages").insert({
        ticket_id: t.id,
        sender_user_id: u.user.id,
        sender_role: "user",
        message: payload.message.trim(),
      });
      if (mErr) throw mErr;
      return t.id;
    },
    onSuccess: (id) => {
      toast.success("Chamado aberto com sucesso");
      qc.invalidateQueries({ queryKey: ["tickets", "me"] });
      setForm({ subject: "", message: "" });
      setShowForm(false);
      setSelected(id);
    },
    onError: (e: any) => toast.error(e.message ?? "Erro ao abrir chamado"),
  });

  if (selected) {
    return <TicketThread ticketId={selected} onBack={() => setSelected(null)} />;
  }

  return (
    <div className="space-y-6">
      <Card className="border-border/60 bg-card">
        <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3">
          <div className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5 text-primary" />
            <CardTitle className="text-base font-semibold">Ticket / Chamados</CardTitle>
          </div>
          <Button size="sm" onClick={() => setShowForm((v) => !v)}>
            <Plus className="mr-1 h-4 w-4" />
            Abrir chamado
          </Button>
        </CardHeader>
        {showForm && (
          <CardContent>
            <form
              className="space-y-4"
              onSubmit={(e) => {
                e.preventDefault();
                if (!form.subject.trim() || !form.message.trim()) {
                  toast.error("Preencha assunto e mensagem");
                  return;
                }
                createMut.mutate(form);
              }}
            >
              <div className="space-y-2">
                <Label>Assunto</Label>
                <Input
                  required
                  maxLength={200}
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  placeholder="Resumo do problema ou dúvida"
                />
              </div>
              <div className="space-y-2">
                <Label>Mensagem</Label>
                <Textarea
                  required
                  maxLength={2000}
                  rows={4}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="Descreva sua solicitação com detalhes"
                />
              </div>
              <Button type="submit" disabled={createMut.isPending}>
                {createMut.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Enviar chamado
              </Button>
            </form>
          </CardContent>
        )}
      </Card>

      <Card className="border-border/60 bg-card">
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-semibold">Meus chamados</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <Skeleton className="h-32" />
          ) : !tickets || tickets.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Você ainda não abriu nenhum chamado.
            </p>
          ) : (
            <ul className="divide-y divide-border">
              {tickets.map((t) => (
                <li key={t.id}>
                  <button
                    onClick={() => setSelected(t.id)}
                    className="flex w-full items-center justify-between gap-4 py-3 text-left transition-colors hover:bg-muted/40"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="flex items-center gap-2 text-sm font-medium text-foreground">
                        <span className="text-xs text-muted-foreground">#{t.ticket_number}</span>
                        <span className="truncate">{t.subject}</span>
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        Última atualização: {fmt(t.last_message_at)}
                      </p>
                    </div>
                    <Badge variant="outline" className={STATUS_VARIANT[t.status] ?? ""}>
                      {STATUS_LABEL[t.status] ?? t.status}
                    </Badge>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function TicketThread({ ticketId, onBack }: { ticketId: string; onBack: () => void }) {
  const qc = useQueryClient();
  const [reply, setReply] = useState("");

  const { data: ticket } = useQuery({
    queryKey: ["tickets", ticketId, "meta"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("tickets")
        .select("id, ticket_number, subject, status, created_at")
        .eq("id", ticketId)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });

  const { data: messages, isLoading } = useQuery({
    queryKey: ["tickets", ticketId, "messages"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("ticket_messages")
        .select("id, sender_role, message, created_at")
        .eq("ticket_id", ticketId)
        .order("created_at", { ascending: true });
      if (error) throw error;
      return data ?? [];
    },
    refetchInterval: 15000,
  });

  const sendMut = useMutation({
    mutationFn: async (message: string) => {
      const { data: u } = await supabase.auth.getUser();
      if (!u.user) throw new Error("Sessão expirada");
      const { error } = await supabase.from("ticket_messages").insert({
        ticket_id: ticketId,
        sender_user_id: u.user.id,
        sender_role: "user",
        message: message.trim(),
      });
      if (error) throw error;
    },
    onSuccess: () => {
      setReply("");
      qc.invalidateQueries({ queryKey: ["tickets", ticketId, "messages"] });
      qc.invalidateQueries({ queryKey: ["tickets", "me"] });
    },
    onError: (e: any) => toast.error(e.message ?? "Erro ao enviar"),
  });

  return (
    <Card className="border-border/60 bg-card">
      <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3">
        <div className="min-w-0">
          <button
            onClick={onBack}
            className="mb-1 inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-3 w-3" /> Voltar
          </button>
          <CardTitle className="truncate text-base font-semibold">
            {ticket ? `#${ticket.ticket_number} — ${ticket.subject}` : "Carregando..."}
          </CardTitle>
        </div>
        {ticket && (
          <Badge variant="outline" className={STATUS_VARIANT[ticket.status] ?? ""}>
            {STATUS_LABEL[ticket.status] ?? ticket.status}
          </Badge>
        )}
      </CardHeader>
      <CardContent className="space-y-4">
        {isLoading ? (
          <Skeleton className="h-40" />
        ) : (
          <div className="space-y-3">
            {(messages ?? []).map((m) => (
              <div
                key={m.id}
                className={cn(
                  "flex",
                  m.sender_role === "admin" ? "justify-start" : "justify-end",
                )}
              >
                <div
                  className={cn(
                    "max-w-[80%] rounded-2xl px-4 py-2 text-sm",
                    m.sender_role === "admin"
                      ? "bg-muted text-foreground"
                      : "bg-primary text-primary-foreground",
                  )}
                >
                  <p className="whitespace-pre-wrap">{m.message}</p>
                  <p
                    className={cn(
                      "mt-1 text-[10px] opacity-70",
                      m.sender_role === "admin" ? "text-muted-foreground" : "",
                    )}
                  >
                    {m.sender_role === "admin" ? "Suporte" : "Você"} · {fmt(m.created_at)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}

        {ticket?.status !== "fechado" && (
          <form
            className="space-y-2 border-t border-border pt-4"
            onSubmit={(e) => {
              e.preventDefault();
              if (!reply.trim()) return;
              sendMut.mutate(reply);
            }}
          >
            <Textarea
              value={reply}
              onChange={(e) => setReply(e.target.value)}
              rows={3}
              maxLength={2000}
              placeholder="Escreva sua resposta..."
            />
            <Button type="submit" size="sm" disabled={sendMut.isPending || !reply.trim()}>
              {sendMut.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Enviar
            </Button>
          </form>
        )}
      </CardContent>
    </Card>
  );
}