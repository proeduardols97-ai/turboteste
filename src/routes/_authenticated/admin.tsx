import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import {
  ArrowLeft,
  BookOpen,
  Gift,
  KeyRound,
  Loader2,
  Megaphone,
  MessageSquare,
  Pencil,
  Plus,
  Send,
  Smartphone,
  Star,
  Trash2,
  UserPlus,
  Users,
  Film,
  CheckCircle2,
} from "lucide-react";

import {
  adjustPoints,
  adminDashboardStats,
  checkIsAdmin,
  createUser,
  deleteApp,
  deleteNotice,
  deleteRedemption,
  deleteReward,
  deleteTutorial,
  deleteUser,
  getTicketMessages,
  listContentRequests,
  listPointsLedger,
  listRedemptions,
  listRewardsAdmin,
  listTickets,
  listUsers,
  replyTicket,
  resetPassword,
  updateContentRequest,
  updateRedemption,
  updateTicketStatus,
  upsertApp,
  upsertNotice,
  upsertReward,
  upsertTutorial,
} from "@/lib/admin.functions";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({
    meta: [
      { title: "Admin — Turbo Filmes" },
      { name: "robots", content: "noindex,nofollow" },
    ],
  }),
  component: AdminPage,
});

function fmtDateTime(iso: string | null | undefined) {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("pt-BR", {
    day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit",
  });
}

const REQ_STATUS_LABEL: Record<string, string> = {
  pendente: "Pendente",
  em_analise: "Em análise",
  adicionado: "Adicionado",
  recusado: "Recusado",
};
const REQ_TYPE_LABEL: Record<string, string> = { filme: "Filme", serie: "Série", canal: "Canal" };
const TICKET_STATUS_LABEL: Record<string, string> = {
  aberto: "Aberto", em_andamento: "Em andamento", respondido: "Respondido", fechado: "Fechado",
};
const RED_STATUS_LABEL: Record<string, string> = {
  pendente: "Pendente", aprovado: "Aprovado", usado: "Utilizado", cancelado: "Cancelado",
};

function AdminPage() {
  const fetchIsAdmin = useServerFn(checkIsAdmin);
  const { data: adminCheck, isLoading: checkingAdmin } = useQuery({
    queryKey: ["is-admin"],
    queryFn: () => fetchIsAdmin(),
  });

  if (checkingAdmin) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!adminCheck?.isAdmin) {
    return (
      <div className="flex min-h-screen items-center justify-center px-4">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle>Acesso restrito</CardTitle>
            <CardDescription>Você não tem permissão para acessar o painel admin.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild variant="outline">
              <Link to="/dashboard">
                <ArrowLeft className="mr-2 h-4 w-4" /> Voltar
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-4">
          <div>
            <h1 className="text-lg font-semibold">Painel Administrativo</h1>
            <p className="text-xs text-muted-foreground">Central do Assinante — gestão completa</p>
          </div>
          <Button asChild variant="outline" size="sm">
            <Link to="/dashboard">
              <ArrowLeft className="mr-2 h-4 w-4" /> Central do Assinante
            </Link>
          </Button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl px-4 py-8">
        <Tabs defaultValue="overview" className="space-y-6">
          <div className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
            <TabsList className="inline-flex w-max min-w-full flex-nowrap justify-start gap-1 sm:flex sm:w-full sm:flex-wrap">
              <TabsTrigger value="overview" className="shrink-0">Visão Geral</TabsTrigger>
              <TabsTrigger value="users" className="shrink-0">Usuários</TabsTrigger>
              <TabsTrigger value="apps" className="shrink-0">Aplicativos</TabsTrigger>
              <TabsTrigger value="tutorials" className="shrink-0">Tutoriais</TabsTrigger>
              <TabsTrigger value="notices" className="shrink-0">Avisos</TabsTrigger>
              <TabsTrigger value="rewards" className="shrink-0">Central de Resgate</TabsTrigger>
              <TabsTrigger value="redemptions" className="shrink-0">Resgates</TabsTrigger>
              <TabsTrigger value="requests" className="shrink-0">Solicitações</TabsTrigger>
              <TabsTrigger value="tickets" className="shrink-0">Chamados</TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="overview"><AdminOverview /></TabsContent>
          <TabsContent value="users"><UsersAdmin /></TabsContent>
          <TabsContent value="apps"><AppsAdmin /></TabsContent>
          <TabsContent value="tutorials"><TutorialsAdmin /></TabsContent>
          <TabsContent value="notices"><NoticesAdmin /></TabsContent>
          <TabsContent value="rewards"><RewardsAdmin /></TabsContent>
          <TabsContent value="redemptions"><RedemptionsAdmin /></TabsContent>
          <TabsContent value="requests"><RequestsAdmin /></TabsContent>
          <TabsContent value="tickets"><TicketsAdmin /></TabsContent>
        </Tabs>
      </main>
    </div>
  );
}

// ─── Overview ───────────────────────────────────────────────────────────
function AdminOverview() {
  const fn = useServerFn(adminDashboardStats);
  const { data, isLoading } = useQuery({
    queryKey: ["admin", "overview"],
    queryFn: () => fn(),
    refetchInterval: 30000,
  });
  if (isLoading || !data) return <Skeleton className="h-40" />;

  const stats = [
    { label: "Total de Usuários", value: data.totalUsers, icon: Users, tone: "text-primary" },
    { label: "Aplicativos Ativos", value: data.activeApps, icon: Smartphone, tone: "text-emerald-500" },
    { label: "Tutoriais Ativos", value: data.activeTutorials, icon: BookOpen, tone: "text-sky-500" },
    { label: "Avisos Ativos", value: data.activeNotices, icon: Megaphone, tone: "text-amber-500" },
    { label: "Resgates Pendentes", value: data.pendingRedemptions, icon: Gift, tone: "text-fuchsia-500" },
    { label: "Solicitações Pendentes", value: data.pendingRequests, icon: Film, tone: "text-orange-500" },
    { label: "Chamados Abertos", value: data.openTickets, icon: MessageSquare, tone: "text-rose-500" },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((s) => (
        <Card key={s.label}>
          <CardContent className="flex items-center gap-3 p-4">
            <div className="grid h-10 w-10 place-items-center rounded-full bg-muted">
              <s.icon className={cn("h-5 w-5", s.tone)} />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">{s.label}</p>
              <p className="text-2xl font-bold">{s.value}</p>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

// ─── Users + Points ─────────────────────────────────────────────────────
function UsersAdmin() {
  const qc = useQueryClient();
  const fnList = useServerFn(listUsers);
  const fnCreate = useServerFn(createUser);
  const fnReset = useServerFn(resetPassword);
  const fnDelete = useServerFn(deleteUser);
  const fnAdjust = useServerFn(adjustPoints);

  const { data: list, isLoading } = useQuery({
    queryKey: ["admin", "users"],
    queryFn: () => fnList(),
  });

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ["admin", "users"] });
    qc.invalidateQueries({ queryKey: ["admin", "overview"] });
  };

  const createMut = useMutation({
    mutationFn: (d: any) => fnCreate({ data: d }),
    onSuccess: () => { toast.success("Usuário criado"); invalidate(); },
    onError: (e: any) => toast.error(e.message ?? "Erro"),
  });
  const resetMut = useMutation({
    mutationFn: (d: any) => fnReset({ data: d }),
    onSuccess: () => toast.success("Senha atualizada"),
    onError: (e: any) => toast.error(e.message ?? "Erro"),
  });
  const deleteMut = useMutation({
    mutationFn: (d: any) => fnDelete({ data: d }),
    onSuccess: () => { toast.success("Usuário removido"); invalidate(); },
    onError: (e: any) => toast.error(e.message ?? "Erro"),
  });
  const adjustMut = useMutation({
    mutationFn: (d: any) => fnAdjust({ data: d }),
    onSuccess: () => { toast.success("Pontos atualizados"); invalidate(); },
    onError: (e: any) => toast.error(e.message ?? "Erro"),
  });

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-2">
        <div>
          <CardTitle>Usuários</CardTitle>
          <CardDescription>{list?.length ?? 0} cadastrados</CardDescription>
        </div>
        <CreateUserDialog onSubmit={(d) => createMut.mutateAsync(d)} pending={createMut.isPending} />
      </CardHeader>
      <CardContent>
        {isLoading ? <Skeleton className="h-40" /> : !list || list.length === 0 ? (
          <p className="text-sm text-muted-foreground">Nenhum usuário cadastrado.</p>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>E-mail</TableHead>
                  <TableHead>Nome</TableHead>
                  <TableHead>Pontos</TableHead>
                  <TableHead>Cadastro</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {list.map((u: any) => (
                  <TableRow key={u.id}>
                    <TableCell className="font-medium">{u.email}</TableCell>
                    <TableCell className="text-muted-foreground">{u.full_name ?? "—"}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="border-primary/40 text-primary">
                        <Star className="mr-1 h-3 w-3" /> {u.points}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{fmtDateTime(u.created_at)}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <PointsDialog email={u.email} userId={u.id} balance={u.points}
                          onSubmit={(d) => adjustMut.mutateAsync(d)} pending={adjustMut.isPending} />
                        <ResetPasswordDialog email={u.email}
                          onSubmit={(pwd) => resetMut.mutateAsync({ user_id: u.id, password: pwd })} pending={resetMut.isPending} />
                        <DeleteDialog email={u.email}
                          onConfirm={() => deleteMut.mutateAsync({ user_id: u.id })} pending={deleteMut.isPending} />
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function CreateUserDialog({ onSubmit, pending }: { onSubmit: (d: any) => Promise<any>; pending: boolean }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ email: "", password: "", full_name: "", phone: "" });
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm"><UserPlus className="mr-2 h-4 w-4" /> Novo usuário</Button>
      </DialogTrigger>
      <DialogContent>
        <form onSubmit={async (e: FormEvent) => {
          e.preventDefault();
          try { await onSubmit(form); setOpen(false); setForm({ email: "", password: "", full_name: "", phone: "" }); } catch {}
        }} className="space-y-4">
          <DialogHeader>
            <DialogTitle>Criar novo usuário</DialogTitle>
            <DialogDescription>O usuário será criado já confirmado.</DialogDescription>
          </DialogHeader>
          <div className="space-y-2"><Label>E-mail</Label>
            <Input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
          <div className="space-y-2"><Label>Senha</Label>
            <Input type="text" required minLength={6} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2"><Label>Nome</Label>
              <Input value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} /></div>
            <div className="space-y-2"><Label>Telefone</Label>
              <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
          </div>
          <DialogFooter>
            <Button type="submit" disabled={pending}>{pending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Criar</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function PointsDialog({ email, userId, balance, onSubmit, pending }: { email: string; userId: string; balance: number; onSubmit: (d: any) => Promise<any>; pending: boolean }) {
  const [open, setOpen] = useState(false);
  const [delta, setDelta] = useState(10);
  const [reason, setReason] = useState("");
  const fnLedger = useServerFn(listPointsLedger);
  const { data: history } = useQuery({
    queryKey: ["admin", "points", userId],
    queryFn: () => fnLedger({ data: { user_id: userId } }),
    enabled: open,
  });
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" title="Gerenciar pontos"><Star className="h-4 w-4" /></Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Pontos de {email}</DialogTitle>
          <DialogDescription>Saldo atual: <strong>{balance}</strong> pontos</DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2"><Label>Variação (use - para remover)</Label>
            <Input type="number" value={delta} onChange={(e) => setDelta(parseInt(e.target.value || "0", 10))} /></div>
          <div className="space-y-2"><Label>Motivo</Label>
            <Input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Ex: Bônus de fidelidade" /></div>
        </div>
        <Button disabled={pending || !reason.trim() || delta === 0}
          onClick={async () => {
            try { await onSubmit({ user_id: userId, delta, reason }); setReason(""); setDelta(10); } catch {}
          }}>
          {pending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Aplicar
        </Button>
        <div className="mt-4 max-h-64 overflow-y-auto">
          <p className="mb-2 text-xs font-semibold uppercase text-muted-foreground">Histórico</p>
          {!history || history.length === 0 ? (
            <p className="text-sm text-muted-foreground">Sem movimentações.</p>
          ) : (
            <ul className="divide-y divide-border text-sm">
              {history.map((h: any) => (
                <li key={h.id} className="flex items-center justify-between py-2">
                  <div>
                    <p className="font-medium">{h.reason}</p>
                    <p className="text-xs text-muted-foreground">{fmtDateTime(h.created_at)}</p>
                  </div>
                  <Badge variant={h.delta > 0 ? "default" : "destructive"}>
                    {h.delta > 0 ? "+" : ""}{h.delta}
                  </Badge>
                </li>
              ))}
            </ul>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

function ResetPasswordDialog({ email, onSubmit, pending }: { email: string; onSubmit: (pwd: string) => Promise<any>; pending: boolean }) {
  const [open, setOpen] = useState(false);
  const [pwd, setPwd] = useState("");
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" title="Redefinir senha"><KeyRound className="h-4 w-4" /></Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Redefinir senha</DialogTitle>
          <DialogDescription>{email}</DialogDescription>
        </DialogHeader>
        <div className="space-y-2"><Label>Nova senha</Label>
          <Input type="text" minLength={6} value={pwd} onChange={(e) => setPwd(e.target.value)} /></div>
        <DialogFooter>
          <Button disabled={pending || pwd.length < 6}
            onClick={async () => { try { await onSubmit(pwd); setOpen(false); setPwd(""); } catch {} }}>
            {pending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Salvar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function DeleteDialog({ email, onConfirm, pending }: { email: string; onConfirm: () => Promise<any>; pending: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" title="Excluir" className="text-destructive"><Trash2 className="h-4 w-4" /></Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Excluir usuário?</DialogTitle>
          <DialogDescription>Esta ação remove permanentemente <strong>{email}</strong>.</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>Cancelar</Button>
          <Button variant="destructive" disabled={pending}
            onClick={async () => { try { await onConfirm(); setOpen(false); } catch {} }}>
            {pending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Excluir
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── Apps ───────────────────────────────────────────────────────────────
function AppsAdmin() {
  const qc = useQueryClient();
  const fnUpsert = useServerFn(upsertApp);
  const fnDelete = useServerFn(deleteApp);
  const [editing, setEditing] = useState<any | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["admin", "apps"],
    queryFn: async () => {
      const { data, error } = await (supabase as any).from("apps")
        .select("*").order("sort_order").order("name");
      if (error) throw error;
      return data ?? [];
    },
  });

  const upMut = useMutation({
    mutationFn: (d: any) => fnUpsert({ data: d }),
    onSuccess: () => { toast.success("Aplicativo salvo"); qc.invalidateQueries({ queryKey: ["admin", "apps"] }); qc.invalidateQueries({ queryKey: ["apps", "active"] }); setEditing(null); },
    onError: (e: any) => toast.error(e.message ?? "Erro"),
  });
  const delMut = useMutation({
    mutationFn: (d: any) => fnDelete({ data: d }),
    onSuccess: () => { toast.success("Removido"); qc.invalidateQueries({ queryKey: ["admin", "apps"] }); qc.invalidateQueries({ queryKey: ["apps", "active"] }); },
    onError: (e: any) => toast.error(e.message ?? "Erro"),
  });

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div><CardTitle>Aplicativos</CardTitle><CardDescription>{data?.length ?? 0} cadastrados</CardDescription></div>
        <Button size="sm" onClick={() => setEditing({})}><Plus className="mr-1 h-4 w-4" /> Novo</Button>
      </CardHeader>
      <CardContent>
        {isLoading ? <Skeleton className="h-40" /> : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow><TableHead>Nome</TableHead><TableHead>Compatibilidade</TableHead><TableHead>Códigos</TableHead><TableHead>Ativo</TableHead><TableHead className="text-right">Ações</TableHead></TableRow>
              </TableHeader>
              <TableBody>
                {(data ?? []).map((a: any) => (
                  <TableRow key={a.id}>
                    <TableCell className="font-medium">{a.name}</TableCell>
                    <TableCell className="text-muted-foreground">{a.compatibility || "—"}</TableCell>
                    <TableCell className="font-mono text-xs">{[a.downloader_code && `D:${a.downloader_code}`, a.ntdown_code && `N:${a.ntdown_code}`].filter(Boolean).join(" ") || "—"}</TableCell>
                    <TableCell>{a.is_active ? <Badge>Ativo</Badge> : <Badge variant="outline">Inativo</Badge>}</TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="icon" onClick={() => setEditing(a)}><Pencil className="h-4 w-4" /></Button>
                      <Button variant="ghost" size="icon" className="text-destructive" onClick={() => { if (confirm("Remover este aplicativo?")) delMut.mutate({ id: a.id }); }}><Trash2 className="h-4 w-4" /></Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
      {editing !== null && (
        <AppFormDialog initial={editing} onClose={() => setEditing(null)} onSubmit={(d) => upMut.mutateAsync(d)} pending={upMut.isPending} />
      )}
    </Card>
  );
}

function AppFormDialog({ initial, onClose, onSubmit, pending }: { initial: any; onClose: () => void; onSubmit: (d: any) => Promise<any>; pending: boolean }) {
  const [form, setForm] = useState({
    id: initial.id, name: initial.name ?? "", logo_url: initial.logo_url ?? "",
    compatibility: initial.compatibility ?? "", downloader_code: initial.downloader_code ?? "",
    ntdown_code: initial.ntdown_code ?? "", download_url: initial.download_url ?? "",
    tutorial_url: initial.tutorial_url ?? "", is_active: initial.is_active ?? true,
    sort_order: initial.sort_order ?? 0,
  });
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader><DialogTitle>{form.id ? "Editar" : "Novo"} aplicativo</DialogTitle></DialogHeader>
        <div className="grid grid-cols-2 gap-3">
          <div className="col-span-2 space-y-1"><Label>Nome</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
          <div className="col-span-2 space-y-1"><Label>URL do logo</Label><Input value={form.logo_url ?? ""} onChange={(e) => setForm({ ...form, logo_url: e.target.value })} placeholder="https://..." /></div>
          <div className="col-span-2 space-y-1"><Label>Compatibilidade</Label><Input value={form.compatibility} onChange={(e) => setForm({ ...form, compatibility: e.target.value })} placeholder="Android, TV Box, Fire Stick" /></div>
          <div className="space-y-1"><Label>Código Downloader</Label><Input value={form.downloader_code ?? ""} onChange={(e) => setForm({ ...form, downloader_code: e.target.value })} /></div>
          <div className="space-y-1"><Label>Código NTDown</Label><Input value={form.ntdown_code ?? ""} onChange={(e) => setForm({ ...form, ntdown_code: e.target.value })} /></div>
          <div className="col-span-2 space-y-1"><Label>Link de download</Label><Input value={form.download_url ?? ""} onChange={(e) => setForm({ ...form, download_url: e.target.value })} /></div>
          <div className="col-span-2 space-y-1"><Label>Link de tutorial</Label><Input value={form.tutorial_url ?? ""} onChange={(e) => setForm({ ...form, tutorial_url: e.target.value })} /></div>
          <div className="space-y-1"><Label>Ordem</Label><Input type="number" value={form.sort_order} onChange={(e) => setForm({ ...form, sort_order: parseInt(e.target.value || "0", 10) })} /></div>
          <div className="flex items-center gap-2 pt-6"><Switch checked={form.is_active} onCheckedChange={(c) => setForm({ ...form, is_active: c })} /><Label>Ativo</Label></div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancelar</Button>
          <Button disabled={pending || !form.name.trim()} onClick={() => onSubmit(form)}>
            {pending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Salvar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── Tutorials ──────────────────────────────────────────────────────────
function TutorialsAdmin() {
  const qc = useQueryClient();
  const fnUpsert = useServerFn(upsertTutorial);
  const fnDelete = useServerFn(deleteTutorial);
  const [editing, setEditing] = useState<any | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["admin", "tutorials"],
    queryFn: async () => {
      const { data, error } = await (supabase as any).from("tutorials")
        .select("*").order("sort_order");
      if (error) throw error;
      return data ?? [];
    },
  });

  const upMut = useMutation({
    mutationFn: (d: any) => fnUpsert({ data: d }),
    onSuccess: () => { toast.success("Tutorial salvo"); qc.invalidateQueries({ queryKey: ["admin", "tutorials"] }); qc.invalidateQueries({ queryKey: ["tutorials", "active"] }); setEditing(null); },
    onError: (e: any) => toast.error(e.message ?? "Erro"),
  });
  const delMut = useMutation({
    mutationFn: (d: any) => fnDelete({ data: d }),
    onSuccess: () => { toast.success("Removido"); qc.invalidateQueries({ queryKey: ["admin", "tutorials"] }); qc.invalidateQueries({ queryKey: ["tutorials", "active"] }); },
    onError: (e: any) => toast.error(e.message ?? "Erro"),
  });

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div><CardTitle>Tutoriais</CardTitle><CardDescription>{data?.length ?? 0} cadastrados</CardDescription></div>
        <Button size="sm" onClick={() => setEditing({})}><Plus className="mr-1 h-4 w-4" /> Novo</Button>
      </CardHeader>
      <CardContent>
        {isLoading ? <Skeleton className="h-40" /> : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader><TableRow><TableHead>Título</TableHead><TableHead>Categoria</TableHead><TableHead>Tipo</TableHead><TableHead>Ativo</TableHead><TableHead className="text-right">Ações</TableHead></TableRow></TableHeader>
              <TableBody>
                {(data ?? []).map((t: any) => (
                  <TableRow key={t.id}>
                    <TableCell className="font-medium">{t.title}</TableCell>
                    <TableCell className="text-muted-foreground capitalize">{t.category}</TableCell>
                    <TableCell>{t.media_type}</TableCell>
                    <TableCell>{t.is_active ? <Badge>Ativo</Badge> : <Badge variant="outline">Inativo</Badge>}</TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="icon" onClick={() => setEditing(t)}><Pencil className="h-4 w-4" /></Button>
                      <Button variant="ghost" size="icon" className="text-destructive" onClick={() => { if (confirm("Remover?")) delMut.mutate({ id: t.id }); }}><Trash2 className="h-4 w-4" /></Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
      {editing !== null && (
        <TutorialFormDialog initial={editing} onClose={() => setEditing(null)} onSubmit={(d) => upMut.mutateAsync(d)} pending={upMut.isPending} />
      )}
    </Card>
  );
}

function TutorialFormDialog({ initial, onClose, onSubmit, pending }: { initial: any; onClose: () => void; onSubmit: (d: any) => Promise<any>; pending: boolean }) {
  const [form, setForm] = useState({
    id: initial.id, title: initial.title ?? "", description: initial.description ?? "",
    media_url: initial.media_url ?? "", media_type: initial.media_type ?? "video",
    category: initial.category ?? "geral", is_active: initial.is_active ?? true,
    sort_order: initial.sort_order ?? 0,
  });
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader><DialogTitle>{form.id ? "Editar" : "Novo"} tutorial</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <div className="space-y-1"><Label>Título</Label><Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></div>
          <div className="space-y-1"><Label>Descrição</Label><Textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1"><Label>Categoria</Label><Input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="android, tv, geral..." /></div>
            <div className="space-y-1"><Label>Tipo</Label>
              <Select value={form.media_type} onValueChange={(v) => setForm({ ...form, media_type: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="video">Vídeo</SelectItem>
                  <SelectItem value="image">Imagem</SelectItem>
                </SelectContent>
              </Select></div>
          </div>
          <div className="space-y-1"><Label>URL do conteúdo (YouTube, vídeo, imagem)</Label><Input value={form.media_url} onChange={(e) => setForm({ ...form, media_url: e.target.value })} /></div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1"><Label>Ordem</Label><Input type="number" value={form.sort_order} onChange={(e) => setForm({ ...form, sort_order: parseInt(e.target.value || "0", 10) })} /></div>
            <div className="flex items-center gap-2 pt-6"><Switch checked={form.is_active} onCheckedChange={(c) => setForm({ ...form, is_active: c })} /><Label>Ativo</Label></div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancelar</Button>
          <Button disabled={pending || !form.title.trim()} onClick={() => onSubmit(form)}>
            {pending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Salvar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── Notices ────────────────────────────────────────────────────────────
function NoticesAdmin() {
  const qc = useQueryClient();
  const fnUpsert = useServerFn(upsertNotice);
  const fnDelete = useServerFn(deleteNotice);
  const [editing, setEditing] = useState<any | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["admin", "notices"],
    queryFn: async () => {
      const { data, error } = await (supabase as any).from("notices")
        .select("*").order("published_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });

  const upMut = useMutation({
    mutationFn: (d: any) => fnUpsert({ data: d }),
    onSuccess: () => { toast.success("Aviso salvo"); qc.invalidateQueries({ queryKey: ["admin", "notices"] }); qc.invalidateQueries({ queryKey: ["notices", "active"] }); setEditing(null); },
    onError: (e: any) => toast.error(e.message ?? "Erro"),
  });
  const delMut = useMutation({
    mutationFn: (d: any) => fnDelete({ data: d }),
    onSuccess: () => { toast.success("Removido"); qc.invalidateQueries({ queryKey: ["admin", "notices"] }); qc.invalidateQueries({ queryKey: ["notices", "active"] }); },
    onError: (e: any) => toast.error(e.message ?? "Erro"),
  });

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div><CardTitle>Avisos</CardTitle><CardDescription>{data?.length ?? 0} avisos</CardDescription></div>
        <Button size="sm" onClick={() => setEditing({})}><Plus className="mr-1 h-4 w-4" /> Novo</Button>
      </CardHeader>
      <CardContent>
        {isLoading ? <Skeleton className="h-40" /> : (
          <ul className="divide-y divide-border">
            {(data ?? []).map((n: any) => (
              <li key={n.id} className="flex items-start gap-3 py-3">
                <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-primary/10">
                  <Megaphone className="h-4 w-4 text-primary" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">{n.title}</p>
                  <p className="line-clamp-2 text-sm text-muted-foreground">{n.body}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{fmtDateTime(n.published_at)} {!n.is_active && "· (inativo)"}</p>
                </div>
                <Button variant="ghost" size="icon" onClick={() => setEditing(n)}><Pencil className="h-4 w-4" /></Button>
                <Button variant="ghost" size="icon" className="text-destructive" onClick={() => { if (confirm("Remover?")) delMut.mutate({ id: n.id }); }}><Trash2 className="h-4 w-4" /></Button>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
      {editing !== null && (
        <NoticeFormDialog initial={editing} onClose={() => setEditing(null)} onSubmit={(d) => upMut.mutateAsync(d)} pending={upMut.isPending} />
      )}
    </Card>
  );
}

function NoticeFormDialog({ initial, onClose, onSubmit, pending }: { initial: any; onClose: () => void; onSubmit: (d: any) => Promise<any>; pending: boolean }) {
  const [form, setForm] = useState({
    id: initial.id, title: initial.title ?? "", body: initial.body ?? "", is_active: initial.is_active ?? true,
  });
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader><DialogTitle>{form.id ? "Editar" : "Novo"} aviso</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <div className="space-y-1"><Label>Título</Label><Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></div>
          <div className="space-y-1"><Label>Conteúdo</Label><Textarea rows={6} value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} /></div>
          <div className="flex items-center gap-2"><Switch checked={form.is_active} onCheckedChange={(c) => setForm({ ...form, is_active: c })} /><Label>Ativo</Label></div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancelar</Button>
          <Button disabled={pending || !form.title.trim() || !form.body.trim()} onClick={() => onSubmit(form)}>
            {pending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Salvar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── Rewards (catálogo da Central de Resgate) ───────────────────────────
function RewardsAdmin() {
  const qc = useQueryClient();
  const fnList = useServerFn(listRewardsAdmin);
  const fnUpsert = useServerFn(upsertReward);
  const fnDelete = useServerFn(deleteReward);
  const [editing, setEditing] = useState<any | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["admin", "rewards"],
    queryFn: () => fnList(),
  });

  const upMut = useMutation({
    mutationFn: (d: any) => fnUpsert({ data: d }),
    onSuccess: () => {
      toast.success("Recompensa salva");
      qc.invalidateQueries({ queryKey: ["admin", "rewards"] });
      qc.invalidateQueries({ queryKey: ["rewards", "active"] });
      setEditing(null);
    },
    onError: (e: any) => toast.error(e.message ?? "Erro"),
  });
  const delMut = useMutation({
    mutationFn: (d: any) => fnDelete({ data: d }),
    onSuccess: () => {
      toast.success("Removida");
      qc.invalidateQueries({ queryKey: ["admin", "rewards"] });
      qc.invalidateQueries({ queryKey: ["rewards", "active"] });
    },
    onError: (e: any) => toast.error(e.message ?? "Erro"),
  });

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Central de Resgate</CardTitle>
          <CardDescription>
            {data?.length ?? 0} recompensas — edite prêmios, pontos e descrição.
          </CardDescription>
        </div>
        <Button size="sm" onClick={() => setEditing({})}>
          <Plus className="mr-1 h-4 w-4" /> Nova recompensa
        </Button>
      </CardHeader>
      <CardContent>
        {isLoading ? <Skeleton className="h-40" /> : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Recompensa</TableHead>
                  <TableHead>Chave</TableHead>
                  <TableHead>Pontos</TableHead>
                  <TableHead>Cupom</TableHead>
                  <TableHead>Ativo</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {(data ?? []).map((r: any) => (
                  <TableRow key={r.id}>
                    <TableCell>
                      <div className="font-medium">{r.label}</div>
                      {r.description && (
                        <div className="line-clamp-2 max-w-md text-xs text-muted-foreground">
                          {r.description}
                        </div>
                      )}
                    </TableCell>
                    <TableCell className="font-mono text-xs text-muted-foreground">{r.key}</TableCell>
                    <TableCell className="font-semibold">{r.points_cost}</TableCell>
                    <TableCell>{r.generates_coupon ? <Badge>Sim</Badge> : <Badge variant="outline">Não</Badge>}</TableCell>
                    <TableCell>{r.is_active ? <Badge>Ativo</Badge> : <Badge variant="outline">Inativo</Badge>}</TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="icon" onClick={() => setEditing(r)}><Pencil className="h-4 w-4" /></Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-destructive"
                        onClick={() => { if (confirm("Remover esta recompensa?")) delMut.mutate({ id: r.id }); }}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
      {editing !== null && (
        <RewardFormDialog
          initial={editing}
          onClose={() => setEditing(null)}
          onSubmit={(d) => upMut.mutateAsync(d)}
          pending={upMut.isPending}
        />
      )}
    </Card>
  );
}

function RewardFormDialog({
  initial, onClose, onSubmit, pending,
}: { initial: any; onClose: () => void; onSubmit: (d: any) => Promise<any>; pending: boolean }) {
  const [form, setForm] = useState({
    id: initial.id,
    key: initial.key ?? "",
    label: initial.label ?? "",
    description: initial.description ?? "",
    points_cost: initial.points_cost ?? 100,
    generates_coupon: initial.generates_coupon ?? false,
    icon: initial.icon ?? "gift",
    is_active: initial.is_active ?? true,
    sort_order: initial.sort_order ?? 0,
  });
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{form.id ? "Editar" : "Nova"} recompensa</DialogTitle>
          <DialogDescription>Configure prêmio, custo em pontos e descrição visível ao cliente.</DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-2 gap-3">
          <div className="col-span-2 space-y-1">
            <Label>Nome do prêmio</Label>
            <Input value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })} placeholder="R$ 5,00 de desconto" />
          </div>
          <div className="col-span-2 space-y-1">
            <Label>Descrição (o que o cliente ganha)</Label>
            <Textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Explique o benefício que o cliente recebe ao resgatar."
            />
          </div>
          <div className="space-y-1">
            <Label>Custo em pontos</Label>
            <Input
              type="number"
              min={1}
              value={form.points_cost}
              onChange={(e) => setForm({ ...form, points_cost: parseInt(e.target.value || "0", 10) })}
            />
          </div>
          <div className="space-y-1">
            <Label>Ícone</Label>
            <Select value={form.icon} onValueChange={(v) => setForm({ ...form, icon: v })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="gift">Presente</SelectItem>
                <SelectItem value="ticket">Cupom</SelectItem>
                <SelectItem value="wrench">Suporte</SelectItem>
                <SelectItem value="sparkles">VIP / Brilho</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <Label>Chave interna</Label>
            <Input
              value={form.key}
              onChange={(e) => setForm({ ...form, key: e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, "_") })}
              placeholder="ex: desconto_5"
              disabled={!!form.id}
            />
          </div>
          <div className="space-y-1">
            <Label>Ordem</Label>
            <Input
              type="number"
              value={form.sort_order}
              onChange={(e) => setForm({ ...form, sort_order: parseInt(e.target.value || "0", 10) })}
            />
          </div>
          <div className="col-span-2 flex flex-wrap items-center gap-6 pt-2">
            <div className="flex items-center gap-2">
              <Switch checked={form.generates_coupon} onCheckedChange={(c) => setForm({ ...form, generates_coupon: c })} />
              <Label>Gera cupom de desconto</Label>
            </div>
            <div className="flex items-center gap-2">
              <Switch checked={form.is_active} onCheckedChange={(c) => setForm({ ...form, is_active: c })} />
              <Label>Ativo</Label>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancelar</Button>
          <Button
            disabled={pending || !form.label.trim() || !form.key.trim() || form.points_cost < 1}
            onClick={() => onSubmit(form)}
          >
            {pending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Salvar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── Redemptions ────────────────────────────────────────────────────────
function RedemptionsAdmin() {
  const qc = useQueryClient();
  const fnList = useServerFn(listRedemptions);
  const fnUpdate = useServerFn(updateRedemption);
  const fnDelete = useServerFn(deleteRedemption);
  const { data, isLoading } = useQuery({
    queryKey: ["admin", "redemptions"],
    queryFn: () => fnList(),
    refetchInterval: 30000,
  });
  const updateMut = useMutation({
    mutationFn: (d: any) => fnUpdate({ data: d }),
    onSuccess: () => { toast.success("Resgate atualizado"); qc.invalidateQueries({ queryKey: ["admin", "redemptions"] }); qc.invalidateQueries({ queryKey: ["admin", "overview"] }); },
    onError: (e: any) => toast.error(e.message ?? "Erro"),
  });
  const deleteMut = useMutation({
    mutationFn: (d: any) => fnDelete({ data: d }),
    onSuccess: () => { toast.success("Cupom removido"); qc.invalidateQueries({ queryKey: ["admin", "redemptions"] }); qc.invalidateQueries({ queryKey: ["admin", "overview"] }); },
    onError: (e: any) => toast.error(e.message ?? "Erro"),
  });
  return (
    <Card>
      <CardHeader><CardTitle>Resgates</CardTitle><CardDescription>{data?.length ?? 0} resgates</CardDescription></CardHeader>
      <CardContent>
        {isLoading ? <Skeleton className="h-40" /> : !data || data.length === 0 ? (
          <p className="text-sm text-muted-foreground">Nenhum resgate.</p>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader><TableRow><TableHead>Data</TableHead><TableHead>Cliente</TableHead><TableHead>Recompensa</TableHead><TableHead>Cupom</TableHead><TableHead>Pontos</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Ações</TableHead></TableRow></TableHeader>
              <TableBody>
                {data.map((r: any) => (
                  <RedemptionRow key={r.id} r={r} onUpdate={(p) => updateMut.mutateAsync(p)} onDelete={(id) => deleteMut.mutateAsync({ id })} deleting={deleteMut.isPending} />
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function RedemptionRow({ r, onUpdate, onDelete, deleting }: { r: any; onUpdate: (d: any) => Promise<any>; onDelete: (id: string) => Promise<any>; deleting: boolean }) {
  const [status, setStatus] = useState(r.status);
  const dirty = status !== r.status;
  const canDelete = r.status === "aprovado" || r.status === "usado";
  return (
    <TableRow>
      <TableCell className="whitespace-nowrap text-muted-foreground">{fmtDateTime(r.created_at)}</TableCell>
      <TableCell><div className="text-sm font-medium">{r.full_name ?? "—"}</div><div className="text-xs text-muted-foreground">{r.email}</div></TableCell>
      <TableCell className="font-medium">{r.reward_label}</TableCell>
      <TableCell className="font-mono text-xs">{r.coupon_code ?? "—"}</TableCell>
      <TableCell>-{r.points_cost}</TableCell>
      <TableCell>
        <div className="flex items-center gap-2">
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger className="h-8 w-[130px]"><SelectValue /></SelectTrigger>
            <SelectContent>
              {["pendente", "aprovado", "usado", "cancelado"].map((s) => (
                <SelectItem key={s} value={s}>{RED_STATUS_LABEL[s]}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          {dirty && (
            <Button size="sm" onClick={() => onUpdate({ id: r.id, status })}><CheckCircle2 className="h-4 w-4" /></Button>
          )}
        </div>
      </TableCell>
      <TableCell className="text-right">
        {canDelete && (
          <DeleteRedemptionDialog
            label={r.reward_label}
            code={r.coupon_code}
            onConfirm={() => onDelete(r.id)}
            pending={deleting}
          />
        )}
      </TableCell>
    </TableRow>
  );
}

function DeleteRedemptionDialog({ label, code, onConfirm, pending }: { label: string; code: string | null; onConfirm: () => Promise<any>; pending: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" title="Excluir cupom" className="text-destructive hover:text-destructive">
          <Trash2 className="h-4 w-4" />
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Excluir cupom</DialogTitle>
          <DialogDescription>
            Remover permanentemente o cupom <strong>{code ?? "—"}</strong> ({label})? Esta ação não pode ser desfeita.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>Cancelar</Button>
          <Button
            variant="destructive"
            disabled={pending}
            onClick={async () => { try { await onConfirm(); setOpen(false); } catch {} }}
          >
            {pending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Excluir
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── Requests ──────────────────────────────────────────────────────────
function RequestsAdmin() {
  const qc = useQueryClient();
  const fnList = useServerFn(listContentRequests);
  const fnUpdate = useServerFn(updateContentRequest);
  const { data, isLoading } = useQuery({
    queryKey: ["admin", "requests"],
    queryFn: () => fnList(),
  });
  const updateMut = useMutation({
    mutationFn: (d: any) => fnUpdate({ data: d }),
    onSuccess: () => { toast.success("Atualizado"); qc.invalidateQueries({ queryKey: ["admin", "requests"] }); qc.invalidateQueries({ queryKey: ["admin", "overview"] }); },
    onError: (e: any) => toast.error(e.message ?? "Erro"),
  });
  return (
    <Card>
      <CardHeader><CardTitle>Solicitações de conteúdo</CardTitle><CardDescription>{data?.length ?? 0} solicitações</CardDescription></CardHeader>
      <CardContent>
        {isLoading ? <Skeleton className="h-40" /> : !data || data.length === 0 ? (
          <p className="text-sm text-muted-foreground">Nenhuma solicitação.</p>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader><TableRow><TableHead>Data</TableHead><TableHead>Cliente</TableHead><TableHead>Tipo</TableHead><TableHead>Título</TableHead><TableHead>Status</TableHead><TableHead>Resposta</TableHead></TableRow></TableHeader>
              <TableBody>
                {data.map((r: any) => <RequestRow key={r.id} request={r} onSave={(p) => updateMut.mutateAsync(p)} />)}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function RequestRow({ request, onSave }: { request: any; onSave: (d: any) => Promise<any> }) {
  const [status, setStatus] = useState(request.status);
  const [note, setNote] = useState(request.admin_note ?? "");
  const dirty = status !== request.status || (note ?? "") !== (request.admin_note ?? "");
  return (
    <TableRow>
      <TableCell className="whitespace-nowrap text-muted-foreground">{fmtDateTime(request.created_at)}</TableCell>
      <TableCell><div className="text-sm font-medium">{request.full_name ?? "—"}</div><div className="text-xs text-muted-foreground">{request.email}</div></TableCell>
      <TableCell>{REQ_TYPE_LABEL[request.type] ?? request.type}</TableCell>
      <TableCell className="font-medium">{request.title}</TableCell>
      <TableCell>
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger className="h-9 w-[160px]"><SelectValue /></SelectTrigger>
          <SelectContent>
            {["pendente", "em_analise", "adicionado", "recusado"].map((s) => (
              <SelectItem key={s} value={s}>{REQ_STATUS_LABEL[s]}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </TableCell>
      <TableCell>
        <div className="flex items-center gap-2">
          <Input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Resposta" className="h-9 w-[200px]" />
          <Button size="sm" disabled={!dirty} onClick={() => onSave({ id: request.id, status, admin_note: note || undefined })}>Salvar</Button>
        </div>
      </TableCell>
    </TableRow>
  );
}

// ─── Tickets ───────────────────────────────────────────────────────────
function TicketsAdmin() {
  const fnList = useServerFn(listTickets);
  const [selected, setSelected] = useState<string | null>(null);
  const { data, isLoading } = useQuery({
    queryKey: ["admin", "tickets"],
    queryFn: () => fnList(),
    refetchInterval: 30000,
  });

  if (selected) {
    return <AdminTicketThread ticketId={selected} ticket={data?.find((t: any) => t.id === selected)} onBack={() => setSelected(null)} />;
  }

  return (
    <Card>
      <CardHeader><CardTitle>Tickets e Chamados</CardTitle><CardDescription>{data?.length ?? 0} chamados</CardDescription></CardHeader>
      <CardContent>
        {isLoading ? <Skeleton className="h-40" /> : !data || data.length === 0 ? (
          <p className="text-sm text-muted-foreground">Nenhum chamado.</p>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader><TableRow><TableHead>#</TableHead><TableHead>Cliente</TableHead><TableHead>Assunto</TableHead><TableHead>Status</TableHead><TableHead>Atualizado</TableHead><TableHead className="text-right">Ações</TableHead></TableRow></TableHeader>
              <TableBody>
                {data.map((t: any) => (
                  <TableRow key={t.id}>
                    <TableCell className="font-mono text-xs">#{t.ticket_number}</TableCell>
                    <TableCell><div className="text-sm font-medium">{t.full_name ?? "—"}</div><div className="text-xs text-muted-foreground">{t.email}</div></TableCell>
                    <TableCell className="max-w-[260px] truncate">{t.subject}</TableCell>
                    <TableCell><Badge variant="outline">{TICKET_STATUS_LABEL[t.status] ?? t.status}</Badge></TableCell>
                    <TableCell className="whitespace-nowrap text-muted-foreground">{fmtDateTime(t.last_message_at)}</TableCell>
                    <TableCell className="text-right">
                      <Button size="sm" variant="outline" onClick={() => setSelected(t.id)}><MessageSquare className="mr-1 h-4 w-4" /> Abrir</Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function AdminTicketThread({ ticketId, ticket, onBack }: { ticketId: string; ticket: any; onBack: () => void }) {
  const qc = useQueryClient();
  const fnMsgs = useServerFn(getTicketMessages);
  const fnReply = useServerFn(replyTicket);
  const fnStatus = useServerFn(updateTicketStatus);
  const [reply, setReply] = useState("");

  const { data: messages, isLoading } = useQuery({
    queryKey: ["admin", "tickets", ticketId, "messages"],
    queryFn: () => fnMsgs({ data: { ticket_id: ticketId } }),
    refetchInterval: 15000,
  });

  const replyMut = useMutation({
    mutationFn: (m: string) => fnReply({ data: { ticket_id: ticketId, message: m } }),
    onSuccess: () => {
      setReply("");
      qc.invalidateQueries({ queryKey: ["admin", "tickets", ticketId, "messages"] });
      qc.invalidateQueries({ queryKey: ["admin", "tickets"] });
    },
    onError: (e: any) => toast.error(e.message ?? "Erro"),
  });

  const statusMut = useMutation({
    mutationFn: (s: string) => fnStatus({ data: { ticket_id: ticketId, status: s as any } }),
    onSuccess: () => { toast.success("Status atualizado"); qc.invalidateQueries({ queryKey: ["admin", "tickets"] }); },
    onError: (e: any) => toast.error(e.message ?? "Erro"),
  });

  // suppress unused-var warning for effect-less imports
  useEffect(() => {}, []);

  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between gap-4">
        <div className="min-w-0">
          <button onClick={onBack} className="mb-2 inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-3 w-3" /> Voltar
          </button>
          <CardTitle className="truncate">{ticket ? `#${ticket.ticket_number} — ${ticket.subject}` : "Chamado"}</CardTitle>
          {ticket && <CardDescription>{ticket.full_name ?? ticket.email}</CardDescription>}
        </div>
        {ticket && (
          <Select value={ticket.status} onValueChange={(v) => statusMut.mutate(v)}>
            <SelectTrigger className="h-9 w-[180px]"><SelectValue /></SelectTrigger>
            <SelectContent>
              {["aberto", "em_andamento", "respondido", "fechado"].map((s) => (
                <SelectItem key={s} value={s}>{TICKET_STATUS_LABEL[s]}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </CardHeader>
      <CardContent className="space-y-4">
        {isLoading ? <Skeleton className="h-40" /> : (
          <div className="space-y-3">
            {(messages ?? []).map((m: any) => (
              <div key={m.id} className={cn("flex", m.sender_role === "admin" ? "justify-end" : "justify-start")}>
                <div className={cn("max-w-[80%] rounded-2xl px-4 py-2 text-sm",
                  m.sender_role === "admin" ? "bg-primary text-primary-foreground" : "bg-muted text-foreground")}>
                  <p className="whitespace-pre-wrap">{m.message}</p>
                  <p className="mt-1 text-[10px] opacity-70">
                    {m.sender_role === "admin" ? "Suporte" : "Cliente"} · {fmtDateTime(m.created_at)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
        <form className="space-y-2 border-t border-border pt-4" onSubmit={(e) => {
          e.preventDefault();
          if (!reply.trim()) return;
          replyMut.mutate(reply);
        }}>
          <Textarea value={reply} onChange={(e) => setReply(e.target.value)} rows={3} maxLength={2000} placeholder="Digite sua resposta..." />
          <Button type="submit" size="sm" disabled={replyMut.isPending || !reply.trim()}>
            {replyMut.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
            Responder
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}