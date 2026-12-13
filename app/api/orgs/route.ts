import { pool } from "@/lib/db"
import { ensureSchema, getSession, noStore } from "@/lib/auth"
import { orgKey, validOrg } from "@/lib/orgs"

export const dynamic = "force-dynamic"

function err(msg: string, status = 400) {
  return Response.json({ error: msg }, { status, headers: noStore })
}

/** 全チーム共通の所属一覧（カテゴリ・都道府県/学連）と、自チームの設定 */
export async function GET(req: Request) {
  await ensureSchema()
  const s = await getSession(req)
  if (!s) return err("unauthorized", 401)
  const rows = (await pool.query("SELECT name, cat, pref FROM st_orgs ORDER BY name LIMIT 20000")).rows
  let me = null
  if (s.tid) {
    const t = (await pool.query("SELECT cat, pref FROM st_teams WHERE id = $1", [s.tid])).rows[0]
    me = t && t.cat ? { cat: t.cat, pref: t.pref } : { cat: null, pref: null }
  }
  return Response.json({ orgs: rows.map((r: any) => ({ n: r.name, c: r.cat, p: r.pref })), me }, { headers: noStore })
}

/** 所属の登録・変更。未登録の名前は誰でも登録でき、登録済みの名前を変えられるのは、その名前のチーム自身と管理者だけ */
export async function POST(req: Request) {
  await ensureSchema()
  const s = await getSession(req)
  if (!s) return err("unauthorized", 401)
  if (s.k === "v") return err("閲覧専用です", 403)
  const b: any = await req.json().catch(() => null)
  const name = String(b?.name ?? "").normalize("NFKC").trim().slice(0, 40)
  const k = orgKey(name)
  if (!k) return err("チーム名を入力してください")
  const org = validOrg(b?.cat, b?.pref)
  if (!org) return err("カテゴリと、都道府県（大学は学連）を選んでください")
  const own = !!s.team && orgKey(s.team.name) === k
  const admin = s.k === "A"
  const ex = (await pool.query("SELECT cat, pref FROM st_orgs WHERE k = $1", [k])).rows[0]
  if (ex && !own && !admin) {
    return Response.json(
      { error: "すでに登録されています（登録後は、そのチーム自身だけが変更できます）", org: { c: ex.cat, p: ex.pref } },
      { status: 409, headers: noStore },
    )
  }
  await pool.query(
    `INSERT INTO st_orgs (k, name, cat, pref, by) VALUES ($1, $2, $3, $4, $5)
     ON CONFLICT (k) DO UPDATE SET cat = EXCLUDED.cat, pref = EXCLUDED.pref, by = EXCLUDED.by, updated_at = now()`,
    [k, name, org.cat, org.pref, s.tid ?? "admin"],
  )
  const teams = await pool.query("SELECT id FROM st_teams WHERE lower(regexp_replace(normalize(name, NFKC), '\\s+', '', 'g')) = $1", [k])
  for (const t of teams.rows) {
    if (own || admin) await pool.query("UPDATE st_teams SET cat = $2, pref = $3 WHERE id = $1", [t.id, org.cat, org.pref])
  }
  return Response.json({ ok: true, org: { n: name, c: org.cat, p: org.pref } }, { headers: noStore })
}
