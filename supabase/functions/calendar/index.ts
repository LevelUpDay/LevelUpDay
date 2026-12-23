// 📅 calendar — vazifalarni kalendar ilovalariga beradigan obuna havolasi (Google/Apple/Outlook o'zi yangilab turadi).
//   GET /functions/v1/calendar/levelupday.ics?t=<64 belgili maxfiy kalit>
// Kalendar ilovalari JWT yubora olmaydi, shuning uchun verify_jwt o'chiq: himoya — calendar_feeds.token (egasi istalgan payt yangilaydi/o'chiradi).
import { createClient } from "npm:@supabase/supabase-js@2.45.4";
import "./ics.js";

const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { autoRefreshToken: false, persistSession: false } });
const text = (b: string, status: number) => new Response(b, { status, headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } });

Deno.serve(async (req) => {
  if (req.method !== "GET" && req.method !== "HEAD") return text("method not allowed", 405);
  const tk = new URL(req.url).searchParams.get("t") || "";
  if (!/^[0-9a-f]{64}$/.test(tk)) return text("not found", 404);
  const f = await sb.from("calendar_feeds").select("user_id,tz").eq("token", tk).maybeSingle();
  if (f.error) return text("error", 500);
  if (!f.data) return text("not found", 404);
  const r = await sb.from("todos").select("task_id,task_data").eq("user_id", f.data.user_id).order("order_index").limit(1000);
  if (r.error) return text("error", 500);
  const tasks = (r.data || []).map((x) => ({ ...(x.task_data || {}), id: x.task_id }));
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: f.data.tz, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
  // deno-lint-ignore no-explicit-any
  const body = (globalThis as any).LUIcs.build(tasks, { tz: f.data.tz, today });
  return new Response(req.method === "HEAD" ? null : body, { headers: { "Content-Type": "text/calendar; charset=utf-8", "Content-Disposition": 'inline; filename="levelupday.ics"', "Cache-Control": "private, max-age=300" } });
});
