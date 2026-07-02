import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

async function assertAdmin(supabase: any, userId: string) {
  const { data, error } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", userId)
    .eq("role", "admin")
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) throw new Error("Forbidden: admin role required");
}

// ─────────────────────────────────────────────────────────────────────────────
// Users
// ─────────────────────────────────────────────────────────────────────────────

export const listUsers = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { data: users, error: usersError } =
      await supabaseAdmin.auth.admin.listUsers({ page: 1, perPage: 1000 });
    if (usersError) throw new Error(usersError.message);

    const { data: profiles } = await supabaseAdmin
      .from("profiles")
      .select("id, full_name, phone");

    const { data: ledger } = await (supabaseAdmin as any)
      .from("points_ledger")
      .select("user_id, delta");
    const balanceByUser = new Map<string, number>();
    (ledger ?? []).forEach((row: any) => {
      balanceByUser.set(row.user_id, (balanceByUser.get(row.user_id) ?? 0) + row.delta);
    });
    const profileMap = new Map((profiles ?? []).map((p: any) => [p.id, p]));

    return users.users.map((u) => ({
      id: u.id,
      email: u.email ?? "",
      created_at: u.created_at,
      email_confirmed_at: u.email_confirmed_at,
      full_name: profileMap.get(u.id)?.full_name ?? null,
      phone: profileMap.get(u.id)?.phone ?? null,
      points: balanceByUser.get(u.id) ?? 0,
    }));
  });

const createSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  full_name: z.string().optional(),
  phone: z.string().optional(),
});

export const createUser = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => createSchema.parse(d))
  .handler(async ({ context, data }) => {
    await assertAdmin(context.supabase, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { data: created, error } = await supabaseAdmin.auth.admin.createUser({
      email: data.email,
      password: data.password,
      email_confirm: true,
      user_metadata: { full_name: data.full_name ?? "", phone: data.phone ?? "" },
    });
    if (error) throw new Error(error.message);
    return { ok: true, userId: created.user!.id };
  });

const passwordSchema = z.object({
  user_id: z.string().uuid(),
  password: z.string().min(6),
});

export const resetPassword = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => passwordSchema.parse(d))
  .handler(async ({ context, data }) => {
    await assertAdmin(context.supabase, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.auth.admin.updateUserById(data.user_id, {
      password: data.password,
    });
    if (error) throw new Error(error.message);
    return { ok: true };
  });

const deleteSchema = z.object({ user_id: z.string().uuid() });

export const deleteUser = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => deleteSchema.parse(d))
  .handler(async ({ context, data }) => {
    await assertAdmin(context.supabase, context.userId);
    if (data.user_id === context.userId) {
      throw new Error("Você não pode excluir sua própria conta.");
    }
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.auth.admin.deleteUser(data.user_id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const checkIsAdmin = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data } = await context.supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", context.userId)
      .eq("role", "admin")
      .maybeSingle();
    return { isAdmin: !!data };
  });

// ─────────────────────────────────────────────────────────────────────────────
// Admin dashboard stats
// ─────────────────────────────────────────────────────────────────────────────

export const adminDashboardStats = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const sb: any = supabaseAdmin;
    const [users, pendingRequests, openTickets, pendingRedemptions, apps, tutorials, notices] = await Promise.all([
      supabaseAdmin.auth.admin.listUsers({ page: 1, perPage: 1 }),
      supabaseAdmin.from("content_requests").select("id", { count: "exact", head: true }).eq("status", "pendente"),
      supabaseAdmin.from("tickets").select("id", { count: "exact", head: true }).in("status", ["aberto", "em_andamento"]),
      sb.from("redemptions").select("id", { count: "exact", head: true }).eq("status", "pendente"),
      sb.from("apps").select("id", { count: "exact", head: true }).eq("is_active", true),
      sb.from("tutorials").select("id", { count: "exact", head: true }).eq("is_active", true),
      sb.from("notices").select("id", { count: "exact", head: true }).eq("is_active", true),
    ]);

    const usersData = users.data as any;
    const totalUsers = usersData?.total ?? usersData?.users?.length ?? 0;
    return {
      totalUsers,
      activeApps: apps.count ?? 0,
      activeTutorials: tutorials.count ?? 0,
      activeNotices: notices.count ?? 0,
      pendingRequests: pendingRequests.count ?? 0,
      openTickets: openTickets.count ?? 0,
      pendingRedemptions: pendingRedemptions.count ?? 0,
    };
  });

// ─────────────────────────────────────────────────────────────────────────────
// Points
// ─────────────────────────────────────────────────────────────────────────────

const pointsAdjustSchema = z.object({
  user_id: z.string().uuid(),
  delta: z.number().int(),
  reason: z.string().trim().min(1).max(200),
});

export const adjustPoints = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => pointsAdjustSchema.parse(d))
  .handler(async ({ context, data }) => {
    await assertAdmin(context.supabase, context.userId);
    if (data.delta === 0) throw new Error("Valor deve ser diferente de zero");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await (supabaseAdmin as any).from("points_ledger").insert({
      user_id: data.user_id,
      delta: data.delta,
      reason: data.reason,
      admin_user_id: context.userId,
    });
    if (error) throw new Error(error.message);
    return { ok: true };
  });

const userIdSchema = z.object({ user_id: z.string().uuid() });

export const listPointsLedger = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => userIdSchema.parse(d))
  .handler(async ({ context, data }) => {
    await assertAdmin(context.supabase, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: rows, error } = await (supabaseAdmin as any)
      .from("points_ledger")
      .select("id, delta, reason, created_at, admin_user_id, redemption_id")
      .eq("user_id", data.user_id)
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return rows ?? [];
  });

// ─────────────────────────────────────────────────────────────────────────────
// Apps
// ─────────────────────────────────────────────────────────────────────────────

const appSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(1).max(120),
  logo_url: z.string().trim().max(500).optional().nullable(),
  compatibility: z.string().trim().max(200).default(""),
  downloader_code: z.string().trim().max(50).optional().nullable(),
  ntdown_code: z.string().trim().max(50).optional().nullable(),
  download_url: z.string().trim().max(500).optional().nullable(),
  tutorial_url: z.string().trim().max(500).optional().nullable(),
  is_active: z.boolean().default(true),
  sort_order: z.number().int().default(0),
});

export const upsertApp = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => appSchema.parse(d))
  .handler(async ({ context, data }) => {
    await assertAdmin(context.supabase, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await (supabaseAdmin as any).from("apps").upsert(data);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

const idSchema = z.object({ id: z.string().uuid() });

export const deleteApp = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => idSchema.parse(d))
  .handler(async ({ context, data }) => {
    await assertAdmin(context.supabase, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await (supabaseAdmin as any).from("apps").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

// ─────────────────────────────────────────────────────────────────────────────
// Tutorials
// ─────────────────────────────────────────────────────────────────────────────

const tutorialSchema = z.object({
  id: z.string().uuid().optional(),
  title: z.string().trim().min(1).max(200),
  description: z.string().trim().max(2000).optional().nullable(),
  media_url: z.string().trim().max(500).optional().nullable(),
  media_type: z.enum(["video", "image"]).default("video"),
  category: z.string().trim().max(50).default("geral"),
  is_active: z.boolean().default(true),
  sort_order: z.number().int().default(0),
});

export const upsertTutorial = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => tutorialSchema.parse(d))
  .handler(async ({ context, data }) => {
    await assertAdmin(context.supabase, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await (supabaseAdmin as any).from("tutorials").upsert(data);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const deleteTutorial = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => idSchema.parse(d))
  .handler(async ({ context, data }) => {
    await assertAdmin(context.supabase, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await (supabaseAdmin as any).from("tutorials").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

// ─────────────────────────────────────────────────────────────────────────────
// Notices
// ─────────────────────────────────────────────────────────────────────────────

const noticeSchema = z.object({
  id: z.string().uuid().optional(),
  title: z.string().trim().min(1).max(200),
  body: z.string().trim().min(1).max(2000),
  is_active: z.boolean().default(true),
});

export const upsertNotice = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => noticeSchema.parse(d))
  .handler(async ({ context, data }) => {
    await assertAdmin(context.supabase, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await (supabaseAdmin as any).from("notices").upsert(data);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const deleteNotice = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => idSchema.parse(d))
  .handler(async ({ context, data }) => {
    await assertAdmin(context.supabase, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await (supabaseAdmin as any).from("notices").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

// ─────────────────────────────────────────────────────────────────────────────
// Rewards (catálogo da Central de Resgate)
// ─────────────────────────────────────────────────────────────────────────────

export const listRewardsAdmin = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await (supabaseAdmin as any)
      .from("rewards")
      .select("*")
      .order("sort_order")
      .order("label");
    if (error) throw new Error(error.message);
    return data ?? [];
  });

const rewardSchema = z.object({
  id: z.string().uuid().optional(),
  key: z.string().trim().min(2).max(40).regex(/^[a-z0-9_]+$/i, "Use apenas letras, números e _"),
  label: z.string().trim().min(1).max(120),
  description: z.string().trim().max(500).optional().nullable(),
  points_cost: z.number().int().positive().max(100000),
  generates_coupon: z.boolean().default(false),
  icon: z.enum(["ticket", "wrench", "gift", "sparkles", "star"]).default("gift"),
  is_active: z.boolean().default(true),
  sort_order: z.number().int().default(0),
});

export const upsertReward = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => rewardSchema.parse(d))
  .handler(async ({ context, data }) => {
    await assertAdmin(context.supabase, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await (supabaseAdmin as any).from("rewards").upsert(data);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const deleteReward = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => idSchema.parse(d))
  .handler(async ({ context, data }) => {
    await assertAdmin(context.supabase, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await (supabaseAdmin as any).from("rewards").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

// ─────────────────────────────────────────────────────────────────────────────
// Redemptions
// ─────────────────────────────────────────────────────────────────────────────

export const listRedemptions = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: rows, error } = await (supabaseAdmin as any)
      .from("redemptions")
      .select("id, user_id, reward_key, reward_label, points_cost, coupon_code, status, admin_note, created_at, used_at")
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    const ids: string[] = Array.from(new Set((rows ?? []).map((r: any) => r.user_id as string)));
    const [{ data: users }, { data: profiles }] = await Promise.all([
      supabaseAdmin.auth.admin.listUsers({ page: 1, perPage: 1000 }),
      supabaseAdmin.from("profiles").select("id, full_name").in("id", ids.length ? ids : ["00000000-0000-0000-0000-000000000000"]),
    ]);
    const emailMap = new Map((users?.users ?? []).map((u) => [u.id, u.email ?? ""]));
    const nameMap = new Map((profiles ?? []).map((p: any) => [p.id, p.full_name]));
    return (rows ?? []).map((r: any) => ({
      ...r,
      email: emailMap.get(r.user_id) ?? "",
      full_name: nameMap.get(r.user_id) ?? null,
    }));
  });

const redemptionUpdateSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(["pendente", "aprovado", "usado", "cancelado"]),
  admin_note: z.string().max(500).optional(),
});

export const updateRedemption = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => redemptionUpdateSchema.parse(d))
  .handler(async ({ context, data }) => {
    await assertAdmin(context.supabase, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const patch: any = { status: data.status, admin_note: data.admin_note ?? null };
    if (data.status === "usado") patch.used_at = new Date().toISOString();
    const { error } = await (supabaseAdmin as any).from("redemptions").update(patch).eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const deleteRedemption = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ context, data }) => {
    await assertAdmin(context.supabase, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await (supabaseAdmin as any).from("redemptions").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

// ─────────────────────────────────────────────────────────────────────────────
// Content requests (admin)
// ─────────────────────────────────────────────────────────────────────────────

export const listContentRequests = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { data: requests, error } = await supabaseAdmin
      .from("content_requests")
      .select("id, user_id, type, title, description, status, admin_note, created_at, updated_at")
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);

    const userIds = Array.from(new Set((requests ?? []).map((r: any) => r.user_id)));
    const [{ data: users }, { data: profiles }] = await Promise.all([
      supabaseAdmin.auth.admin.listUsers({ page: 1, perPage: 1000 }),
      supabaseAdmin.from("profiles").select("id, full_name").in("id", userIds.length ? userIds : ["00000000-0000-0000-0000-000000000000"]),
    ]);
    const emailMap = new Map((users?.users ?? []).map((u) => [u.id, u.email ?? ""]));
    const nameMap = new Map((profiles ?? []).map((p: any) => [p.id, p.full_name]));

    return (requests ?? []).map((r: any) => ({
      ...r,
      email: emailMap.get(r.user_id) ?? "",
      full_name: nameMap.get(r.user_id) ?? null,
    }));
  });

const updateRequestSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(["pendente", "em_analise", "adicionado", "recusado"]),
  admin_note: z.string().max(1000).optional(),
});

export const updateContentRequest = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => updateRequestSchema.parse(d))
  .handler(async ({ context, data }) => {
    await assertAdmin(context.supabase, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin
      .from("content_requests")
      .update({ status: data.status, admin_note: data.admin_note ?? null })
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

// ─────────────────────────────────────────────────────────────────────────────
// Tickets (admin)
// ─────────────────────────────────────────────────────────────────────────────

export const listTickets = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { data: tickets, error } = await supabaseAdmin
      .from("tickets")
      .select("id, ticket_number, user_id, subject, status, last_message_at, created_at")
      .order("last_message_at", { ascending: false });
    if (error) throw new Error(error.message);

    const userIds = Array.from(new Set((tickets ?? []).map((t: any) => t.user_id)));
    const [{ data: users }, { data: profiles }] = await Promise.all([
      supabaseAdmin.auth.admin.listUsers({ page: 1, perPage: 1000 }),
      supabaseAdmin.from("profiles").select("id, full_name").in("id", userIds.length ? userIds : ["00000000-0000-0000-0000-000000000000"]),
    ]);
    const emailMap = new Map((users?.users ?? []).map((u) => [u.id, u.email ?? ""]));
    const nameMap = new Map((profiles ?? []).map((p: any) => [p.id, p.full_name]));

    return (tickets ?? []).map((t: any) => ({
      ...t,
      email: emailMap.get(t.user_id) ?? "",
      full_name: nameMap.get(t.user_id) ?? null,
    }));
  });

const ticketIdSchema = z.object({ ticket_id: z.string().uuid() });

export const getTicketMessages = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => ticketIdSchema.parse(d))
  .handler(async ({ context, data }) => {
    await assertAdmin(context.supabase, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: msgs, error } = await supabaseAdmin
      .from("ticket_messages")
      .select("id, sender_role, sender_user_id, message, created_at")
      .eq("ticket_id", data.ticket_id)
      .order("created_at", { ascending: true });
    if (error) throw new Error(error.message);
    return msgs ?? [];
  });

const ticketReplySchema = z.object({
  ticket_id: z.string().uuid(),
  message: z.string().trim().min(1).max(2000),
});

export const replyTicket = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => ticketReplySchema.parse(d))
  .handler(async ({ context, data }) => {
    await assertAdmin(context.supabase, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("ticket_messages").insert({
      ticket_id: data.ticket_id,
      sender_user_id: context.userId,
      sender_role: "admin",
      message: data.message,
    });
    if (error) throw new Error(error.message);
    return { ok: true };
  });

const ticketStatusSchema = z.object({
  ticket_id: z.string().uuid(),
  status: z.enum(["aberto", "em_andamento", "respondido", "fechado"]),
});

export const updateTicketStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => ticketStatusSchema.parse(d))
  .handler(async ({ context, data }) => {
    await assertAdmin(context.supabase, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin
      .from("tickets")
      .update({ status: data.status })
      .eq("id", data.ticket_id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });