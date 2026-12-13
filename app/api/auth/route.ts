import crypto from "node:crypto"
import { pool } from "@/lib/db"
import { orgKey, validOrg } from "@/lib/orgs"
import { addFail, adminCode, clearFail, clientIp, ensureSchema, isLimited, mint, noStore, normCode, same } from "@/lib/auth"

export const dynamic = "force-dynamic"

/** チームコード（または管理者コード）でログインしてトークンを受け取る */
/** チームの新規作成（誰でも可）。チーム名とコードを自分たちで決めて、そのままログインする */
async function register(req: Request, body: any) {
  const ip = clientIp(req)
  if (isLimited(ip)) {
    return Response.json({ error: "試行回数が多すぎます。10分ほど待ってからお試しください" }, { status: 429, headers: noStore })
  }
  const name = String(body?.name ?? "").normalize("NFKC").trim().slice(0, 40)
  if (!name) return Response.json({ error: "チーム名を入力してください" }, { status: 400, headers: noStore })
  let code = normCode(body?.code)
  if (!code) {
    const A = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"
    const b = crypto.randomBytes(6)
    code = Array.from(b, (x: number) => A[x % A.length]).join("")
  }
  if (!/^[A-Z0-9_-]{4,32}$/.test(code)) {
    return Response.json({ error: "コードは英数字・-・_ の4〜32文字で入力してください" }, { status: 400, headers: noStore })
  }
  await ensureSchema()
  if (code === normCode(adminCode())) {
    addFail(ip)
    return Response.json({ error: "そのコードは使えません" }, { status: 400, headers: noStore })
  }
  if ((await pool.query("SELECT 1 FROM st_teams WHERE code = $1", [code])).rowCount) {
    addFail(ip)
    return Response.json({ error: "そのコードは他のチームで使われています。別のコードにしてください" }, { status: 409, headers: noStore })
  }
  const org = validOrg(body?.cat, body?.pref)
  if (!org) return Response.json({ error: "カテゴリと、都道府県（大学は学連）を選んでください" }, { status: 400, headers: noStore })
  const id = crypto.randomBytes(5).toString("hex")
  await pool.query("INSERT INTO st_teams (id, name, code, cat, pref) VALUES ($1, $2, $3, $4, $5)", [id, name, code, org.cat, org.pref])
  await pool.query(
    "INSERT INTO st_orgs (k, name, cat, pref, by) VALUES ($1, $2, $3, $4, $5) ON CONFLICT (k) DO NOTHING",
    [orgKey(name), name, org.cat, org.pref, id],
  )
  addFail(ip) // 作成回数も同じ上限（10分に10回）で制限する
  return Response.json(
    { role: "team", token: mint("t", id, code, body?.keep !== false), team: { id, name }, code },
    { headers: noStore },
  )
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => null)
  if (body?.register === true) return register(req, body)
  const raw = String(body?.code ?? "").normalize("NFKC").trim()
  if (!raw || raw.length > 64) return Response.json({ error: "コードを入力してください" }, { status: 400, headers: noStore })
  const ip = clientIp(req)
  if (isLimited(ip)) {
    return Response.json({ error: "試行回数が多すぎます。10分ほど待ってからお試しください" }, { status: 429, headers: noStore })
  }
  await ensureSchema()
  const keep = body?.keep !== false
  const ac = adminCode()
  if (ac && same(raw, ac)) {
    clearFail(ip)
    return Response.json({ role: "admin", token: mint("A", undefined, undefined, keep) }, { headers: noStore })
  }
  const r = await pool.query("SELECT id, name, code FROM st_teams WHERE code = $1", [normCode(raw)])
  const t = r.rows[0]
  if (!t) {
    addFail(ip)
    return Response.json({ error: "チームコードが正しくありません" }, { status: 401, headers: noStore })
  }
  clearFail(ip)
  const view = body?.view === true
  return Response.json(
    { role: view ? "view" : "team", token: mint(view ? "v" : "t", t.id, t.code, keep), team: { id: t.id, name: t.name } },
    { headers: noStore },
  )
}
