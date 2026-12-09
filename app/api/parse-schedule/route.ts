import { NextResponse } from "next/server"
import { ensureSchema, getSession } from "@/lib/auth"

// 組み合わせ表・進行表の写真を AI(Claude) で読み取る API。
// Vercel の環境変数に ANTHROPIC_API_KEY を設定してください（任意: ANTHROPIC_MODEL）。
export const maxDuration = 60
export const dynamic = "force-dynamic"

const PROMPT = "この画像は日本のソフトテニス大会の『進行表』（コート別・時間帯別の対戦表）です。表の形をそのまま読み取り、次のJSONだけを返してください（説明やコードフェンス不要）。\n{\"title\":\"大会名\",\"date\":\"日付\",\"groups\":[{\"name\":\"男子\",\"cols\":[{\"c\":\"コート番号\"}]}],\"rows\":[{\"label\":\"左端の試合順番号\",\"hd\":false,\"brk\":false,\"cells\":[{\"l\":[\"番号\"],\"r\":[\"番号\"]}]}]}\nルール:\n- cells は groups の cols を左から順に全て並べた配列（男子のコート→女子のコートの順）。空欄は null。\n- 各セルは左側(l)と右側(r)のエントリー番号。1つの側に番号が縦に複数積まれている場合（例 25 と 26）は l/r に ['25','26'] のように上から順に全て入れる。\n- 表の最上段にある『第1試合』見出し行（番号と学校名など）は hd を true にし、l に番号、r に学校名など文字を入れる。\n- 太線で区切られた午前/午後の境目の直後の行は brk を true にする。\n- 読み取れない文字は推測せず空にする。番号は半角数字の文字列。"

export async function POST(req: Request) {
  const key = process.env.ANTHROPIC_API_KEY
  if (!key) {
    return NextResponse.json(
      { error: "AI読み取りが未設定です。Vercelの環境変数 ANTHROPIC_API_KEY を設定してください。" },
      { status: 501 },
    )
  }
  await ensureSchema()
  const s = await getSession(req)
  if (!s || !s.tid || (s.k !== "t" && s.k !== "a")) {
    return NextResponse.json({ error: "ログインが必要です" }, { status: 401 })
  }
  let image = ""
  try {
    image = String((await req.json())?.image || "")
  } catch {
    return NextResponse.json({ error: "invalid request" }, { status: 400 })
  }
  const m = /^data:(image\/(?:jpeg|png|webp|gif));base64,([A-Za-z0-9+/=]+)$/.exec(image)
  if (!m || image.length > 6_000_000) {
    return NextResponse.json({ error: "画像が不正、または大きすぎます" }, { status: 400 })
  }
  const r = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json" },
    body: JSON.stringify({
      model: process.env.ANTHROPIC_MODEL || "claude-sonnet-5-5",
      max_tokens: 12000,
      messages: [
        {
          role: "user",
          content: [
            { type: "image", source: { type: "base64", media_type: m[1], data: m[2] } },
            { type: "text", text: PROMPT },
          ],
        },
      ],
    }),
  })
  const j: any = await r.json().catch(() => ({}))
  if (!r.ok) {
    return NextResponse.json({ error: j?.error?.message || "AIの呼び出しに失敗しました" }, { status: 502 })
  }
  const text = (j.content || []).map((c: any) => (c.type === "text" ? c.text : "")).join("")
  return NextResponse.json({ text })
}
