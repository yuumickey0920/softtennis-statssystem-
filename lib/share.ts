/** 管理者用: 複数チームにいる同名の選手を見つけて、スタッツ（試合・大会の記録）を別チームにコピーして共有する */
export const nn = (s: unknown): string => String(s ?? "").normalize("NFKC").replace(/\s+/g, "")

const ORIGIN = ["jh", "hs", "un", "cb"]

function okName(n: unknown): boolean {
  const s = nn(n)
  return !!s && !/未入力/.test(s)
}

/** その試合の、チームの側（自チーム側）の選手名 */
export function ownSideNames(team: string, m: any): string[] {
  const out: string[] = []
  ;[0, 1].forEach((t) => {
    const school = t ? m.sb : m.sa || team
    if (nn(school) !== nn(team)) return
    ;((t ? m.b : m.a) || []).forEach((n: unknown) => {
      if (okName(n)) out.push(nn(n))
    })
  })
  return out
}

/** 画面に入力されたままの名前（空白を含む）で、その選手の自チーム側の名前を集める */
export function rawNames(team: string, ms: any[], name: string): string[] {
  const out = new Set<string>()
  ms.forEach((m) => {
    if (!m || m.cp) return
    ;[0, 1].forEach((t) => {
      const school = t ? m.sb : m.sa || team
      if (nn(school) !== nn(team)) return
      ;((t ? m.b : m.a) || []).forEach((n: unknown) => {
        if (okName(n) && nn(n) === nn(name)) out.add(String(n).trim())
      })
    })
  })
  return [...out]
}

/** チームの選手名の集まり（自チームの側の選手＋プロフィールの所属／出身が自チームの選手） */
export function teamNames(team: string, ms: any[], pf: any): Set<string> {
  const set = new Set<string>()
  ms.forEach((m) => {
    if (m && !m.cp) ownSideNames(team, m).forEach((n) => set.add(n))
  })
  Object.keys(pf || {}).forEach((k) => {
    const i = k.indexOf("|")
    if (i < 0) return
    const school = k.slice(0, i)
    const name = k.slice(i + 1)
    if (!okName(name)) return
    const o = pf[k] || {}
    const origin = ORIGIN.some((f) =>
      String(o[f] ?? "")
        .split(/[\/／]/)
        .some((v) => nn(v) && nn(v) === nn(team)),
    )
    if (nn(school) === nn(team) || origin) set.add(nn(name))
  })
  return set
}

/** 名前の選手が自チーム側にいる試合 */
export function matchesOf(team: string, ms: any[], name: string): any[] {
  return ms.filter((m) => m && !m.cp && ownSideNames(team, m).includes(nn(name)))
}

export const newId = (from: string, id: string): string => "x" + from.slice(0, 6) + "-" + id

/** コピー先に入れる試合・大会（元のデータは変えない）。from=コピー元のチームID */
export function copyDocs(from: string, fromName: string, name: string, ms: any[], evs: any[]): { ms: any[]; ev: any[] } {
  const evIds = new Set(ms.map((m) => m.ev))
  const outEv = evs
    .filter((e) => e && evIds.has(e.id))
    .map((e) => ({ ...e, id: newId(from, e.id), cp: { t: from, n: name } }))
  const outMs = ms.map((m) => ({ ...m, sa: m.sa || fromName, id: newId(from, m.id), ev: m.ev ? newId(from, m.ev) : m.ev, cp: { t: from, n: name } }))
  return { ms: outMs, ev: outEv }
}
