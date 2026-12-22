// 🔗 account-tools — akkaunt yordamchilari (account.js / sync2.js):
//   link_create  (kirgan foydalanuvchi) → bir martalik kod, 2 daqiqa (QR ichida)
//   link_redeem  (hali kirmagan qurilma) → kod to'g'ri bo'lsa magiclink token_hash
//   tg_backup    (kirgan foydalanuvchi) → zaxira JSON fayli o'zining ulangan Telegram chatiga
// JWT tekshiruvi funksiya ichida (link_redeem sessiyasiz ishlaydi).
import { createClient } from "npm:@supabase/supabase-js@2.45.4";

const SB_URL = Deno.env.get("SUPABASE_URL")!;
const SB_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const BOT_TOKEN = Deno.env.get("TELEGRAM_BOT_TOKEN") || "";
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...CORS, "Content-Type": "application/json" } });
const hex = (b: ArrayBuffer | Uint8Array) => [...new Uint8Array(b as ArrayBuffer)].map((x) => x.toString(16).padStart(2, "0")).join("");
const sha = async (s: string) => hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)));

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "method_not_allowed" }, 405);
  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return json({ error: "bad_json" }, 400); }
  const sb = createClient(SB_URL, SB_KEY, { auth: { autoRefreshToken: false, persistSession: false } });

  if (body.action === "link_redeem") {
    const code = String(body.code || "");
    if (!/^[0-9a-f]{40}$/.test(code)) return json({ error: "bad_code" }, 400);
    // O'qish va o'chirish bitta amalda — kod ikki marta ishlamaydi
    const { data } = await sb.from("device_link_codes").delete().eq("code_hash", await sha(code)).select("user_id,expires_at").maybeSingle();
    if (!data || Date.parse(data.expires_at) < Date.now()) return json({ error: "expired" }, 410);
    const u = await sb.auth.admin.getUserById(data.user_id);
    const email = u.data?.user?.email;
    if (!email) return json({ error: "no_user" }, 404);
    const link = await sb.auth.admin.generateLink({ type: "magiclink", email });
    const token_hash = link.data?.properties?.hashed_token;
    if (link.error || !token_hash) return json({ error: "link_failed" }, 500);
    return json({ token_hash });
  }

  const jwt = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
  const { data: au } = await sb.auth.getUser(jwt);
  const user = au?.user;
  if (!user) return json({ error: "unauthorized" }, 401);
  // 2FA yoqilgan akkauntda faqat kod kiritilgan (aal2) sessiya
  let aal = "aal1";
  try { aal = JSON.parse(atob(jwt.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))).aal || "aal1"; } catch { /* */ }
  if (aal !== "aal2" && (user.factors || []).some((f) => f.status === "verified")) return json({ error: "mfa_required" }, 403);

  if (body.action === "link_create") {
    const code = hex(crypto.getRandomValues(new Uint8Array(20)));
    await sb.from("device_link_codes").delete().eq("user_id", user.id);
    const ins = await sb.from("device_link_codes").insert({ code_hash: await sha(code), user_id: user.id, expires_at: new Date(Date.now() + 120000).toISOString() });
    if (ins.error) return json({ error: "db" }, 500);
    return json({ code, ttl: 120 });
  }

  if (body.action === "tg_backup") {
    if (!BOT_TOKEN) return json({ error: "not_configured" }, 500);
    const { data: tg } = await sb.from("telegram_links").select("chat_id").eq("user_id", user.id).maybeSingle();
    if (!tg?.chat_id) return json({ error: "no_telegram" }, 409);
    const text = typeof body.file === "string" ? body.file : "";
    if (!text || text.length > 5_000_000) return json({ error: "bad_file" }, 400);
    try { JSON.parse(text); } catch { return json({ error: "bad_file" }, 400); }
    const fd = new FormData();
    fd.append("chat_id", String(tg.chat_id));
    fd.append("caption", String(body.caption || "LevelUpDay backup").slice(0, 300));
    fd.append("document", new Blob([text], { type: "application/json" }), `LevelUpDay-${new Date().toISOString().slice(0, 10)}.json`);
    const r = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendDocument`, { method: "POST", body: fd });
    const d = await r.json().catch(() => ({}));
    return d.ok ? json({ ok: true }) : json({ error: "telegram", detail: String(d.description || "").slice(0, 120) }, 502);
  }
  return json({ error: "bad_action" }, 400);
});
