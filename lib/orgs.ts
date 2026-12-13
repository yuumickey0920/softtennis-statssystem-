/** 所属（チーム）のカテゴリと都道府県・学連の共通リスト */
export const CATS = ["中学校", "高校", "大学", "実業団", "クラブチーム"] as const
export const PREFS = [
  "北海道", "青森県", "岩手県", "宮城県", "秋田県", "山形県", "福島県",
  "茨城県", "栃木県", "群馬県", "埼玉県", "千葉県", "東京都", "神奈川県",
  "新潟県", "富山県", "石川県", "福井県", "山梨県", "長野県", "岐阜県", "静岡県", "愛知県",
  "三重県", "滋賀県", "京都府", "大阪府", "兵庫県", "奈良県", "和歌山県",
  "鳥取県", "島根県", "岡山県", "広島県", "山口県", "徳島県", "香川県", "愛媛県", "高知県",
  "福岡県", "佐賀県", "長崎県", "熊本県", "大分県", "宮崎県", "鹿児島県", "沖縄県",
]
/** 大学は都道府県ではなく学連で分ける */
export const GAKUREN = [
  "北海道学生連盟", "東北学生連盟", "関東学生連盟", "北信越学生連盟", "東海学生連盟",
  "関西学生連盟", "中国学生連盟", "四国学生連盟", "九州学生連盟",
]

export function orgKey(name: unknown): string {
  return String(name ?? "").normalize("NFKC").replace(/\s+/g, "").toLowerCase().slice(0, 60)
}

/** カテゴリと所属先（都道府県／学連）が正しい組み合わせか */
export function validOrg(cat: unknown, pref: unknown): { cat: string; pref: string } | null {
  const c = String(cat ?? "")
  const p = String(pref ?? "")
  if (!(CATS as readonly string[]).includes(c)) return null
  if (c === "大学") return GAKUREN.includes(p) ? { cat: c, pref: p } : null
  return PREFS.includes(p) ? { cat: c, pref: p } : null
}
