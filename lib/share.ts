/** 管理者用: 複数チームにいる同名の選手を見つけて、スタッツ（試合・大会の記録）を別チームにコピーして共有する */
export const nn = (s: unknown): string => String(s ?? "").normalize("NFKC").replace(/\s+/g, "")

const ORIGIN = ["jh", "hs", "un", "cb"]

function okName(n: unknown): boolean {
  const s = nn(n)
  return !!s && !/未入力/.test(s)
}

/** その側が自チームか。自チームの試合(mine!==false)のA側は、学校名が前の学校(中学校など)でも自チーム扱い */
function isOwn(team: string, m: any, t: number): boolean {
  if (!t && m.mine !== false) return true
  const school = t ? m.sb : m.sa || team
  return nn(school) === nn(team)
}

/** その試合の、チームの側（自チーム側）の選手名 */
export function ownSideNames(team: string, m: any): string[] {
  const out: string[] = []
  ;[0, 1].forEach((t) => {
    if (!isOwn(team, m, t)) return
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
      if (!isOwn(team, m, t)) return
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

/** 同じ人としてまとめた名前（チームの「同じ選手にする」設定）。name と同じ人の名前を全部返す */
export function aliasNames(team: string, al: any, name: string): Set<string> {
  const set = new Set<string>([nn(name)])
  const map: Record<string, string> = al && typeof al === "object" ? al : {}
  const canon = (k: string): string => {
    let c = k
    for (let i = 0; i < 5 && map[c]; i++) c = map[c]
    return c
  }
  const roots = new Set<string>()
  Object.keys(map).forEach((k) => {
    const i = k.indexOf("|")
    if (i >= 0 && nn(k.slice(i + 1)) === nn(name)) roots.add(canon(k))
    const v = map[k]
    const j = typeof v === "string" ? v.indexOf("|") : -1
    if (j >= 0 && nn(v.slice(j + 1)) === nn(name)) roots.add(canon(v))
  })
  Object.keys(map).forEach((k) => {
    if (roots.has(canon(k))) {
      const i = k.indexOf("|")
      if (i >= 0) set.add(nn(k.slice(i + 1)))
    }
  })
  roots.forEach((r) => {
    const i = r.indexOf("|")
    if (i >= 0) set.add(nn(r.slice(i + 1)))
  })
  return set
}

/** 名前の選手が自チーム側にいる試合（同じ人としてまとめた名前も含む）。団体戦は同じ団体戦の全対戦も入れる */
export function matchesOf(team: string, ms: any[], name: string, names?: Set<string>): any[] {
  const set = names || new Set<string>([nn(name)])
  const hit = ms.filter((m) => m && !m.cp && ownSideNames(team, m).some((n) => set.has(n)))
  const ties = new Set(hit.filter((m) => m.tz && m.tz.id).map((m) => m.tz.id))
  if (!ties.size) return hit
  const ids = new Set(hit.map((m) => m.id))
  return hit.concat(ms.filter((m) => m && !m.cp && m.tz && ties.has(m.tz.id) && !ids.has(m.id)))
}

export const newId = (from: string, id: string): string => "x" + from.slice(0, 6) + "-" + id

/** コピー先に入れる試合・大会（元のデータは変えない）。from=コピー元のチームID */
export function copyDocs(from: string, fromName: string, name: string, ms: any[], evs: any[], names?: Set<string>): { ms: any[]; ev: any[] } {
  const evIds = new Set(ms.map((m) => m.ev))
  const set = names || new Set<string>([nn(name)])
  // 試合がなくても、その選手の名前が書かれているイベント（進行表・参加者など）も抜けなくコピーする
  const outEv = evs
    .filter((e) => {
      if (!e) return false
      if (evIds.has(e.id)) return true
      const t = nn(JSON.stringify({ ...e, cp: undefined }))
      return [...set].some((n) => n.length >= 2 && t.includes(n))
    })
    .map((e) => ({ ...e, id: newId(from, e.id), cp: { t: from, n: name } }))
  const outMs = ms.map((m) => ({ ...m, sa: m.sa || fromName, id: newId(from, m.id), ev: m.ev ? newId(from, m.ev) : m.ev, cp: { t: from, n: name } }))
  return { ms: outMs, ev: outEv }
}
