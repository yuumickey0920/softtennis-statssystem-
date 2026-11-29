import crypto from "node:crypto"
import { del, get, put } from "@vercel/blob"
import { pool } from "@/lib/db"
import { ensureSchema, getSession, noStore } from "@/lib/auth"

export const dynamic = "force-dynamic"

/* 大会アルバム。写真の本体は非公開の Vercel Blob、一覧と小さな見本画像は Postgres に保存する。
   すべての操作でログイン中のチーム ID を条件にするため、他チームの写真は読めない。 */
const MAX_FULL = 2_500_000
const MAX_THUMB = 100_000
const MAX_PER_TEAM = 3000
const PAGE = 48
const ID = /^[a-f0-9]{32}$/

const fail = (error: string, status = 400) => Response.json({ error }, { status, headers: noStore })
const token = () => process.env.BLOB_READ_WRITE_TOKEN || ""

let ready: Promise<unknown> | null = null
function ensurePhotos() {
  if (!ready) {
    ready = (async () => {
      await ensureSchema()
      await pool.query(
        "CREATE TABLE IF NOT EXISTS st_photos (id text PRIMARY KEY, tid text NOT NULL, ev text NOT NULL, path text NOT NULL, thumb text NOT NULL, bytes integer NOT NULL, created_at timestamptz NOT NULL DEFAULT now())",
      )
      await pool.query("CREATE INDEX IF NOT EXISTS st_photos_ev_idx ON st_photos (tid, ev, created_at DESC)")
    })().catch((e) => {
      ready = null
      throw e
    })
  }
  return ready
}

async function open(req: Request, write: boolean) {
  await ensurePhotos()
  const s = await getSession(req)
  if (!s || !s.tid) return { err: fail("ログインが必要です", 401) }
  if (write && s.k !== "t" && s.k !== "a") return { err: fail("閲覧専用です", 403) }
  if (!token()) return { err: fail("写真の保存場所が設定されていません", 503) }
  return { tid: s.tid }
}

const view = (r: any) => ({ id: r.id as string, thumb: r.thumb as string, t: new Date(r.created_at).getTime() })

export async function GET(req: Request) {
  const a = await open(req, false)
  if (a.err) return a.err
  const q = new URL(req.url).searchParams
  const id = q.get("id")
  if (id !== null) {
    if (!ID.test(id)) return fail("invalid")
    const row = (await pool.query("SELECT path FROM st_photos WHERE id = $1 AND tid = $2", [id, a.tid])).rows[0]
    if (!row) return fail("写真が見つかりません", 404)
    const file = await get(row.path, { access: "private", token: token() })
    if (!file || file.statusCode !== 200) return fail("写真が見つかりません", 404)
    return new Response(file.stream, {
      headers: { "Content-Type": "image/jpeg", "X-Content-Type-Options": "nosniff", "Cache-Control": "private, no-store" },
    })
  }
  const ev = q.get("ev") || ""
  if (!ev || ev.length > 100) return fail("invalid")
  const b = q.get("before") || ""
  const before = /^\d{1,15}$/.test(b) ? new Date(Number(b)) : null
  const { rows } = await pool.query(
    "SELECT id, thumb, created_at FROM st_photos WHERE tid = $1 AND ev = $2 AND ($3::timestamptz IS NULL OR date_trunc('milliseconds', created_at) < $3) ORDER BY created_at DESC LIMIT $4",
    [a.tid, ev, before, PAGE + 1],
  )
  return Response.json({ photos: rows.slice(0, PAGE).map(view), more: rows.length > PAGE }, { headers: noStore })
}

export async function POST(req: Request) {
  const a = await open(req, true)
  if (a.err) return a.err
  const body = await req.json().catch(() => null)
  const ev = body?.ev
  const full = body?.full
  const thumb = body?.thumb
  if (typeof ev !== "string" || !ev || ev.length > 100 || typeof full !== "string" || typeof thumb !== "string") {
    return fail("invalid")
  }
  if (full.length > Math.ceil(MAX_FULL / 3) * 4 || thumb.length > MAX_THUMB) return fail("写真が大きすぎます", 413)
  if (!/^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(thumb)) return fail("invalid")
  const data = Buffer.from(full, "base64")
  if (data.length < 4 || data[0] !== 0xff || data[1] !== 0xd8 || data[2] !== 0xff) return fail("JPEG画像ではありません")
  const n = (await pool.query("SELECT count(*)::int AS n FROM st_photos WHERE tid = $1", [a.tid])).rows[0].n
  if (n >= MAX_PER_TEAM) return fail("写真の保存枚数が上限に達しました。古い写真を削除してください", 409)
  const id = crypto.randomBytes(16).toString("hex")
  const path = `album/${a.tid}/${id}.jpg`
  const saved = await put(path, data, { access: "private", contentType: "image/jpeg", addRandomSuffix: false, token: token() })
  try {
    const { rows } = await pool.query(
      "INSERT INTO st_photos (id, tid, ev, path, thumb, bytes) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id, thumb, created_at",
      [id, a.tid, ev, saved.pathname, thumb, data.length],
    )
    return Response.json({ photo: view(rows[0]) }, { headers: noStore })
  } catch (e) {
    await del(saved.pathname, { token: token() }).catch(() => {})
    throw e
  }
}

export async function DELETE(req: Request) {
  const a = await open(req, true)
  if (a.err) return a.err
  const body = await req.json().catch(() => null)
  const id = body?.id
  if (typeof id !== "string" || !ID.test(id)) return fail("invalid")
  const row = (await pool.query("SELECT path FROM st_photos WHERE id = $1 AND tid = $2", [id, a.tid])).rows[0]
  if (row) {
    await del(row.path, { token: token() })
    await pool.query("DELETE FROM st_photos WHERE id = $1 AND tid = $2", [id, a.tid])
  }
  return Response.json({ ok: true }, { headers: noStore })
}
