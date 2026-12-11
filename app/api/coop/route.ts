import crypto from "node:crypto"
import { pool } from "@/lib/db"
import { ensureSchema, getSession, noStore, normCode, clientIp, isLimited, addFail, clearFail } from "@/lib/auth"
import { applyOps } from "@/lib/coopcore"

export const dynamic = "force-dynamic"

const MAX_DOC = 1_500_000
const SID = /^[a-f0-9]{16}$/

function err(msg: string, status = 400) {
  return Response.json({ error: msg }, { status, headers: noStore })
}

async function who(req: Request, write: boolean) {
  await ensureSchema()
  const s = await getSession(req)
  if (!s || !s.tid) return { e: err("unauthorized", 401) }
  if (write && s.k !== "t" && s.k !== "a") return { e: err("閲覧専用です", 403) }
  return { tid: s.tid, name: s.team!.name }
}

async function isMember(sid: string, tid: string) {
  const r = await pool.query("SELECT 1 FROM st_coop_m WHERE sid = $1 AND tid = $2", [sid, tid])
  return r.rowCount! > 0
}

async function members(sid: string) {
  const r = await pool.query(
    "SELECT m.tid AS id, t.name FROM st_coop_m m JOIN st_teams t ON t.id = m.tid WHERE m.sid = $1 ORDER BY m.joined_at",
    [sid],
  )
  return r.rows
}

async function pair(a: string, b: string) {
  if (a === b) return
  await pool.query("INSERT INTO st_coop_p (a, b) VALUES ($1, $2), ($2, $1) ON CONFLICT DO NOTHING", [a, b])
}

/* 一覧（自分が参加している共有イベントと、共有したことのあるチームの履歴） */
export async function GET(req: Request) {
  const w = await who(req, false)
  if (w.e) return w.e
  const u = new URL(req.url)
  const a = u.searchParams.get("a") || "list"
  if (a === "get") {
    const sid = u.searchParams.get("sid") || ""
    if (!SID.test(sid) || !(await isMember(sid, w.tid!))) return err("not found", 404)
    const since = Number(u.searchParams.get("since") || 0)
    const r = await pool.query("SELECT rev::text AS rev, j FROM st_coop WHERE sid = $1", [sid])
    if (!r.rows[0]) return err("not found", 404)
    const rev = Number(r.rows[0].rev)
    if (since === rev) return Response.json({ rev }, { headers: noStore })
    return Response.json({ rev, doc: JSON.parse(r.rows[0].j) }, { headers: noStore })
  }
  const mine = await pool.query(
    `SELECT c.sid, c.name, c.owner, c.rev::text AS rev, c.code, o.name AS owner_name
       FROM st_coop c JOIN st_coop_m m ON m.sid = c.sid AND m.tid = $1 JOIN st_teams o ON o.id = c.owner
      ORDER BY c.updated_at DESC LIMIT 100`,
    [w.tid],
  )
  const list = []
  for (const c of mine.rows) {
    list.push({
      sid: c.sid,
      name: c.name,
      rev: Number(c.rev),
      role: c.owner === w.tid ? "owner" : "member",
      owner: c.owner_name,
      code: c.owner === w.tid ? c.code : null,
      members: await members(c.sid),
    })
  }
  const pr = await pool.query(
    "SELECT p.b AS id, t.name FROM st_coop_p p JOIN st_teams t ON t.id = p.b WHERE p.a = $1 ORDER BY p.at DESC LIMIT 200",
    [w.tid],
  )
  return Response.json({ mine: list, partners: pr.rows, me: { id: w.tid, name: w.name } }, { headers: noStore })
}

export async function POST(req: Request) {
  const w = await who(req, true)
  if (w.e) return w.e
  const tid = w.tid!
  const b = await req.json().catch(() => null)
  if (!b || typeof b.a !== "string") return err("invalid")

  if (b.a === "create") {
    const name = String(b.name || "").slice(0, 100)
    if (!name || typeof b.doc !== "string" || b.doc.length > MAX_DOC) return err("invalid")
    try {
      const d = JSON.parse(b.doc)
      if (!d || typeof d !== "object" || Array.isArray(d)) return err("invalid")
    } catch {
      return err("invalid json")
    }
    let code = normCode(b.code)
    if (code && !/^[A-Z0-9_-]{4,32}$/.test(code)) return err("コードは英数字・-・_ の4〜32文字で入力してください")
    if (!code) code = Array.from(crypto.randomBytes(6)).map((x) => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[x % 32]).join("")
    const sid = crypto.randomBytes(8).toString("hex")
    try {
      await pool.query("INSERT INTO st_coop (sid, owner, name, code, j) VALUES ($1, $2, $3, $4, $5)", [sid, tid, name, code, b.doc])
    } catch (e: any) {
      if (e && e.code === "23505") return err("このコードはすでに使われています。別のコードにしてください", 409)
      throw e
    }
    await pool.query("INSERT INTO st_coop_m (sid, tid) VALUES ($1, $2)", [sid, tid])
    return Response.json({ sid, code, rev: 1 }, { headers: noStore })
  }

  if (b.a === "join") {
    const ip = clientIp(req)
    if (isLimited(ip)) return err("試行回数が多すぎます。しばらくしてからやり直してください", 429)
    const code = normCode(b.code)
    const r = await pool.query("SELECT sid, owner, name, rev::text AS rev, j FROM st_coop WHERE code = $1", [code])
    const c = r.rows[0]
    if (!c) {
      addFail(ip)
      return err("コードが見つかりません", 404)
    }
    clearFail(ip)
    await pool.query("INSERT INTO st_coop_m (sid, tid) VALUES ($1, $2) ON CONFLICT DO NOTHING", [c.sid, tid])
    await pair(tid, c.owner)
    const ms = await members(c.sid)
    for (const m of ms) await pair(tid, m.id)
    return Response.json({ sid: c.sid, name: c.name, rev: Number(c.rev), doc: JSON.parse(c.j) }, { headers: noStore })
  }

  const sid = String(b.sid || "")
  if (!SID.test(sid)) return err("invalid")

  if (b.a === "assign") {
    const c = (await pool.query("SELECT owner FROM st_coop WHERE sid = $1", [sid])).rows[0]
    if (!c || c.owner !== tid) return err("共有を始めたチームだけが追加できます", 403)
    const ids: string[] = Array.isArray(b.tids) ? b.tids.map(String).slice(0, 100) : []
    const ok = await pool.query("SELECT b FROM st_coop_p WHERE a = $1 AND b = ANY($2::text[])", [tid, ids])
    for (const row of ok.rows) {
      await pool.query("INSERT INTO st_coop_m (sid, tid) VALUES ($1, $2) ON CONFLICT DO NOTHING", [sid, row.b])
    }
    return Response.json({ members: await members(sid) }, { headers: noStore })
  }

  if (b.a === "leave") {
    const c = (await pool.query("SELECT owner FROM st_coop WHERE sid = $1", [sid])).rows[0]
    if (!c) return Response.json({ ok: true }, { headers: noStore })
    if (c.owner === tid) {
      await pool.query("DELETE FROM st_coop_m WHERE sid = $1", [sid])
      await pool.query("DELETE FROM st_coop WHERE sid = $1", [sid])
    } else await pool.query("DELETE FROM st_coop_m WHERE sid = $1 AND tid = $2", [sid, tid])
    return Response.json({ ok: true }, { headers: noStore })
  }

  if (b.a === "put") {
    if (!(await isMember(sid, tid))) return err("not found", 404)
    if (!Array.isArray(b.ops)) return err("invalid")
    const cl = await pool.connect()
    try {
      await cl.query("BEGIN")
      const r = await cl.query("SELECT rev::text AS rev, j FROM st_coop WHERE sid = $1 FOR UPDATE", [sid])
      if (!r.rows[0]) {
        await cl.query("ROLLBACK")
        return err("not found", 404)
      }
      let doc = JSON.parse(r.rows[0].j)
      let rev = Number(r.rows[0].rev)
      if (b.ops.length) {
        try {
          doc = applyOps(doc, b.ops)
        } catch {
          await cl.query("ROLLBACK")
          return err("invalid ops")
        }
        const j = JSON.stringify(doc)
        if (j.length > MAX_DOC) {
          await cl.query("ROLLBACK")
          return err("too large", 413)
        }
        if (j !== r.rows[0].j) {
          rev += 1
          await cl.query("UPDATE st_coop SET j = $2, rev = $3, updated_at = now() WHERE sid = $1", [sid, j, rev])
        }
      }
      await cl.query("COMMIT")
      return Response.json({ rev, doc }, { headers: noStore })
    } catch (e) {
      try {
        await cl.query("ROLLBACK")
      } catch {}
      throw e
    } finally {
      cl.release()
    }
  }
  return err("invalid")
}
