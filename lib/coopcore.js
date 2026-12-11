// チーム間共有イベントの差分適用（サーバーとテストで共通）
// ops: [{p:[パス...], v:値} | {p:[...], d:1}]  p=[] は全体の置き換え
const BAD = { __proto__: 1, constructor: 1, prototype: 1 }
function okSeg(s) {
  return (typeof s === "string" && !BAD[s] && s.length <= 80) || (typeof s === "number" && Number.isInteger(s) && s >= 0 && s < 100000)
}
function applyOps(doc, ops) {
  if (!Array.isArray(ops)) throw new Error("ops")
  if (ops.length > 20000) throw new Error("too many ops")
  for (const op of ops) {
    if (!op || !Array.isArray(op.p) || op.p.length > 16) throw new Error("bad op")
    if (op.p.length === 0) {
      if (op.d || !op.v || typeof op.v !== "object" || Array.isArray(op.v)) throw new Error("bad root")
      doc = op.v
      continue
    }
    for (const s of op.p) if (!okSeg(s)) throw new Error("bad path")
    let cur = doc
    for (let i = 0; i < op.p.length - 1; i++) {
      const s = op.p[i]
      if (cur[s] === null || typeof cur[s] !== "object") cur[s] = typeof op.p[i + 1] === "number" ? [] : {}
      cur = cur[s]
    }
    const last = op.p[op.p.length - 1]
    if (op.d) {
      if (Array.isArray(cur)) cur[last] = null
      else delete cur[last]
    } else cur[last] = op.v
  }
  return doc
}
module.exports = { applyOps }
